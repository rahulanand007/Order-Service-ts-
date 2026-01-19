import { addressMetadataType } from "../../models/order.model";

export interface IHandelOrderConfirmed {
  data: {
    orderId: string;
    storeId: string;
    userId: string;
    itemCount: number;
    customerName: string;
    storeName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderDeliveredToDelivery {
  data: {
    orderId: string;
    storeId: string;
    userId: string;
  };
  corelationId?: string;
}
export interface IHandelDeliveryAccepted {
  data: {
    orderId: string;
    shopId: string;
    userId: string;
    riderId: string | null;
    deliveryPartnerName: string;
    shopName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderReadyForPickup {
  data: {
    orderId: string;
    riderId: string | null;
    shopName: string;
    deliveryPartnerName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderDeliveryPicked {
  data: {
    orderId: string;
    userId: string;
    shopId: string;
    riderId: string | null;
    userName: string;
    shopName: string;
    deliveryPartnerName: string;
  };
  corelationId?: string;
}

export interface IOrderPickedToInventory{
  data:{
    orderId: string;
  },
  corelationId?: string;
}

export interface IHandelDeliveryArrivedStore {
  data: {
    orderId: string;
    userId: string;
    riderId: string | null;
    shopId: string;
    shopName: string;
    deliveryPartnerName: string;
  };
  corelationId?: string;
}

export interface IHandelDeliveryArrivedUser {
  data: {
    orderId: string;
    userId: string;
    riderId: string | null;
    userName: string;
    deliveryPartnerName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderDelivered {
  data: {
    orderId: string;
    userId: string;
    shopId: string;
    riderId: string | null;
    deliveryPartnerName: string;
    userName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderStoreCancelledCommunication{
  data: {
    orderId: string;
    userId: string;
    shopId: string;
    shopName: string;
    userName: string;
  };
  corelationId?: string;
}

export interface IHandelOrderUserCancelledCommunication{
  data:{
    orderId: string;
    shopId: string;
    userName: string;
    riderId: string | null;
  };
  corelationId?: string;
}

export interface IHandelOrderStoreCancelledDelivery{
  data: {
    orderId: string;
    riderId: string | null;
  };
  corelationId?: string;
}

export interface IHandelOrderAcceptedStore {
  data: {
    orderId: string;
    storeId: string;
    userId: string;
    storeName: string;
    userName: string
  };
  corelationId?: string;
}

export interface IHandleShopRating {
  data: {
    orderId: string;
    shopId: string;
    userId: string;
    rating: number;
    review?: string;
  };
  corelationId?: string;
}

export interface IHandleRiderRating {
  data: {
    orderId: string;
    riderId: string;
    userId: string;
    rating: number;
    review?: string;
  };
  corelationId?: string;
}

export interface IHandelShopAcceptedOrder {
  data: {
    orderId: string;
    orderMetadata: {
      deliveryAddressMetadata?: addressMetadataType | null;
      shopMetadata: {
        shopName: string;
        location: {
          coordinates: [number, number];
        };
        shopAddress: {
          houseNo: string;
          buildingBlock: string;
          landmark: string;
          area: string;
          city: string;
          state: string;
          pincode: string;
        };
      };

      shopId: string;
      totalAmount: number;
      totalItems: number;
      paymentStatus: string;
    };
  };
  corelationId?: string;
}


export interface RiderAssignedDTO{
  data: {
    orderId: string;
    rider: {
      riderId: string | null;
      name: string | null;
      profilePhoto: string | null;
    };
  };
  corelationId?: string;
}

export interface IUserFirstOrder{
  data:{
    userId: string;
    orderId: string;
  };
  corelationId?: string;
}


export interface IHandleorderCouponRecordRedemption{
  data:{
    userId: string;
    orderId: string;
    shopId: string;
    coupon: {
      couponCode: string;
      discountValue?: number;
      source?:string;
      couponType?:string;
    }
  }
  corelationId?: string;
}
