
import { httpStatusCode } from '../../../../../constants/common.constants';
import { cartMessages, messageConstants } from '../../../../../constants/order.constants';
import { AppError } from '../../../../../error/AppError';
import { checkInventoryAvailabilityAndProductDetails, deductStock, } from '../../../../../integrations/inventory/inventory.service';
import { deleteOfflineCart, verifyCartAndGetCartItems } from '../../../../../integrations/userShop/userShop.service';
import logger from '../../../../../logger';
import { PaymentMode } from '../../../../../models/offlineOrder.model';
import { OrderOverAllStatus, PaymentStatus } from '../order.enums';
import { createOfflineOrderService, updateOfflineOrderService } from '../order.service';

/**
 * Handles the full lifecycle of creating an offline order
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createOfflineOrderSaga = async (body: any) => {
    // Verify offline cart and get product items
    const { cartData, items } = await verifyCartAndGetCartItems(
        body.cartId,
        null,
        true
    );

    body.items = items;
    const cartSummary = cartData.cartSummary;

    //  Validate bill total
    if (body.totalAmount && body.totalAmount !== cartSummary.billTotal) {
        throw new AppError(
            httpStatusCode.BAD_REQUEST,
            `Mismatch in bill total. Expected ${cartSummary.billTotal}, got ${body.billTotal}`
        );
    }

    //  Validate shop details
    if (!cartData.cart.shop) {
        throw new AppError(
            httpStatusCode.BAD_REQUEST,
            cartMessages.SHOP_DETAILS_MISSING
        );
    }

    const shop = cartData.cart.shop;

    // Build Offline Order Payload
    body.shopId = shop._id || shop.id;
    body.totalItems = cartSummary.totalItems || items.length;
    body.totalPrice = cartSummary.totalPrice;
    body.discountAmount = cartSummary.discountAmount || 0;
    body.billTotal = cartSummary.billTotal;
    body.couponCode = cartSummary.couponCode || null;

    // If payment details are missing (POS cash mode)
    body.paymentMode = body.paymentMode || PaymentMode.CASH;
    body.paymentStatus = body.paymentStatus || PaymentStatus.COMPLETED;

    body.posMetadata = {
        cashierId: body.cashierId ?? null,
        terminalId: body.terminalId ?? null,
        walkInCustomerName: body.walkInCustomerName ?? null,
        invoiceNumber: body.invoiceNumber ?? null,
        remarks: body.remarks ?? null,
    };

    // Validate inventory
    const availableOrder = await checkInventoryAvailabilityAndProductDetails(body);

    // Create the Offline Order
    const order = await createOfflineOrderService(availableOrder);
    const deductionPayload = {
        storeId: order.shopId?.toString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        items: order.items.map((item: any) => ({
            productId: item.productId.toString(),
            quantity: Number(item.quantity),
            variantId: item.variantId?.toString(),
        })),
    };

    try {
        // Reserve stock
        await deductStock(deductionPayload);
        logger.info(`Offline order created successfully`, {
            orderId: order._id,
            shopId: order.shopId,
            paymentMode: body.paymentMode,
        });

        //Delete cart
        deleteOfflineCart(body.cartId)   // Using .then and catch so that even if deletion fails, order creation procceds(non blocking), We have expiry timer on offline cart of 1 hour
            .then(() => {
                logger.info(`Offline cart deleted successfully after order creation`, {
                    cartId: body.cartId,
                });
            })
            .catch((error) => {
                logger.warn(`Offline cart deletion failed`, {
                    cartId: body.cartId,
                    error: error?.message,
                });
            });

        return order;
    } catch (error) {
        logger.warn(`Error during offline order saga. Marking as cancelled...`, { error });

        await updateOfflineOrderService(order._id, {
            orderStatus: OrderOverAllStatus.CANCELLED,
        });

        const statusCode =
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (error as any)?.statusCode || httpStatusCode.INTERNAL_SERVER_ERROR;

        const message =
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (error as any)?.response?.data?.message || (error as any)?.message ||
            messageConstants.ORDER_CREATION_FAILED_ROLLED_BACK_CHANGES;

        throw new AppError(statusCode, message);
    }
};
