import { httpStatusCode } from "../../../../../constants/common.constants";
import {
  cartMessages,
  messageConstants,
} from "../../../../../constants/order.constants";
import { AppError } from "../../../../../error/AppError";
import {
  checkInventoryAvailabilityAndProductDetails,
  releaseStock,
  reserveStock,
} from "../../../../../integrations/inventory/inventory.service";
import { verifyCartAndGetCartItems } from "../../../../../integrations/userShop/userShop.service";
import logger from "../../../../../logger";
import { publishOrderCreatedToPayment } from "../../../../../messageBrokers/producers/publishOrderCreatedPayment";
import { CouponSourceEnum, OrderStatusEnum } from "../order.enums";
import { createOrderService, updateOrderService } from "../order.service";
import { CreateOrderInput } from "../order.types";

export const createOrderSaga = async (body: CreateOrderInput) => {
  const { cartData, items } = await verifyCartAndGetCartItems(
    body.cartId,
    body.addressId
  ); //verifying cart and getting products from cart

  body.items = items;
  const cartSummary = cartData.cartSummary;
  if (body.totalAmount && body.totalAmount !== cartSummary.billTotal) {
    //verifying billTotal
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      `Mismatch in bill total. Expected ${cartSummary.billTotal}, got ${body.totalAmount}`
    );
  }

  if (!cartData.cart.userAddress) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      cartMessages.USER_ADDRESS_NOT_FOUND
    );
  }

  if (!cartData.cart.shop) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      cartMessages.SHOP_DETAILS_MISSING
    );
  }

  const userAddress = cartData.cart.userAddress;
  const addressMetaData = {
    phone: userAddress.phoneNumber ?? null,
    userName: userAddress.userName ?? null,
    belongsTo: userAddress.belongsTo ?? null,
    shopOrBuildingNo: userAddress.shopOrBuildingNo ?? null,
    floor: userAddress.floor ?? null,
    locality: userAddress.locality ?? null,
    city: userAddress.city ?? null,
    state: userAddress.state ?? null,
    pincode: userAddress.pincode ?? null,
    country: userAddress.country ?? null,
    landmark: userAddress.landmark ?? null,
    addressType: userAddress.addressType ?? null,
    location: {
      coordinates: userAddress.location.coordinates ?? []
    },
    user: userAddress.user ?? null
  };
  body.addressMetadata = addressMetaData;

  const shop = cartData?.cart?.shop;
  const location = shop.location;

  body.shopMetadata = {
    shopName: shop.name,
    phone:shop.phone,
    location: location,
    image: shop.shopImage ?? '',
    shopAddress: {
      houseNo: location.houseNo ?? null,
      buildingBlock: location.buildingBlock ?? null,
      landmark: location.landmark ?? null,
      area: location.area ?? null,
      city: location.city ?? null,
      state: location.state ?? null,
      pincode: location.pincode ?? null
    }
  };

  body.totalAmount = cartSummary.billTotal;
  body.subTotal = cartSummary.totalPrice;
  body.deliveryFee = cartSummary.deliveryPartnerFee;
  body.platformFee = cartSummary.platformCharges;
  body.creditsUsed = cartSummary.creditsUsed || 0;
  body.taxes = {
    taxPercentage:
      (cartSummary.gstAndCharges / (cartSummary.totalPrice || 1)) * 100,
    taxAmount: cartSummary.gstAndCharges,
    taxBreakup: cartData.gstSummary || {}
  };
  body.couponDiscount = cartSummary.discountAmount || 0;
  if (cartSummary.couponCode) {
    body.coupon = {
      couponCode: cartSummary.couponCode,
      discountValue: cartSummary.discountAmount,
      source: cartSummary?.coupon?.source ?? CouponSourceEnum.Shop,
      couponType: cartSummary?.coupon?.couponType,
      couponId: cartSummary?.coupon?.couponId };
  }
  body.productDiscount = 0; //FIXME - Need to loop through individual product discounts and calculate totalProductDiscount
  body.totalDiscount = cartSummary.discountAmount + body.productDiscount;
  body.riderTip = cartSummary.riderTip || 0;
  body.paymentMetadata = {
    //NOTE - Will be dynamic in future
    gateway: "razorpay",
    currency: "INR",
  };
  body.prescriptionImage = cartSummary.prescriptionImage;

  const availabileOrder =
    await checkInventoryAvailabilityAndProductDetails(body); //Getting productDetails from inventory

  const order = await createOrderService(availabileOrder);

  const reservationPayload = {
    storeId: order.shopId?.toString(),
    orderId: order._id.toString(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    items: order.items.map((item: any) => {
      const obj: { productId: string; quantity: number; variantId?: string } = {
        productId: item.productId.toString(),
        quantity: Number(item.quantity),
      };
      if (item.variantId) {
        obj.variantId = item.variantId.toString();
      }
      return obj;
    }),
  };

  let stockReserved = false;

  try {
    await reserveStock(reservationPayload); //reserving stock
    stockReserved = true;

    await publishOrderCreatedToPayment({
      data: {
        orderId: order._id.toString(),
        userId: order.userId.toString(),
        shopId: order.shopId?.toString(),
        cartId: order.cartId?.toString(),
        amount: order.totalAmount,
        correlationId: order.correlationId,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        taxes: order.taxes || {},
        deliveryFee: order.deliveryFee || 0,
        platformFee: order.platformFee || 0,
        cartHandlingFee: order.cartHandlingFee || 0,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        items: order.items.map((item: any) => ({
          productId: item.productId?.toString(),
          productName: item.productName,
          productImage: item.productImage,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          productDiscount: item.productDiscount ?? 0,
          variantId: item.variantId?.toString(),
        })),
        paymentMetadata: {
          gateway: order.paymentMetadata?.gateway ?? undefined,
          currency: order.paymentMetadata?.currency ?? undefined,
        },
      },
      corelationId: order.correlationId,
    });
    return order;
  } catch (error) {
    logger.warn(
      `Error during order saga. Attempting rollback for order: ${order._id}`,
      { error }
    );

    if (stockReserved) {
      try {
        await releaseStock(order._id.toString());
      } catch (releaseErr) {
        logger.error(`Failed to release stock for order: ${order._id}`, {
          releaseErr,
        });
      }
    }

    await updateOrderService(order._id, {
      orderStatus: OrderStatusEnum.Failed,
    });

    const statusCode =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (error as any)?.statusCode || httpStatusCode.INTERNAL_SERVER_ERROR;

    const message =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (error as any)?.response.data?.message || (error as any)?.message ||
      messageConstants.ORDER_CREATION_FAILED_ROLLED_BACK_CHANGES;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const serviceName = (error as any)?.serviceName;

    const finalMessage = serviceName ? `[${serviceName}]: ${message}` : message;

    throw new AppError(statusCode, finalMessage);
  }
};
