import { DeliveryStatus, TransitionTypeEnums } from "../../api/v1/modules/order/order.enums"
import { updateOrderWithStatus } from "../../api/v1/modules/order/order.service"
import { RiderAssignedDTO } from "../Interfaces/MessageType"

export const handelDeliveryRiderAssigned = async (data:RiderAssignedDTO
) => {
    const assigned = data.data
    const rider = assigned.rider
    await updateOrderWithStatus(assigned.orderId,{
        deliveryMetadata:rider
    },TransitionTypeEnums.DELIVERY,DeliveryStatus.DELIVERY_ASSIGNED)
}
