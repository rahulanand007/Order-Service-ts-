import { z } from "zod";
import { OrderOverAllStatus, PaymentStatus } from "../order/order.enums";
import { cartMessages } from "../../../../constants/order.constants";
import { isValidObjectId } from "mongoose";
import { PaymentMode } from "../../../../models/offlineOrder.model";

export const orderStatusEnumZod = z.enum([
    OrderOverAllStatus.ORDER_PLACED,
    OrderOverAllStatus.CANCELLED,
    OrderOverAllStatus.DELIVERED,
]);

export const paymentStatusEnumZod = z.enum([
    PaymentStatus.PENDING,
    PaymentStatus.COMPLETED,
]);

export const sortOrderEnumZod = z.enum(["asc", "desc"]);

export const getAllOfflineOrdersQuerySchema = {
    query: z
        .object({
            page: z.string().optional(),
            limit: z.string().optional(),
            shopId: z.string().optional(),
            userId: z.string().optional(),
            orderStatus: orderStatusEnumZod.optional(),
            paymentStatus: paymentStatusEnumZod.optional(),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
            sortBy: z.string().optional(),
            sortOrder: sortOrderEnumZod.optional().default("desc"),
            fields: z.string().optional(),
        })
        .strict()
}

export const createOfflineOrderZodSchema = {
    body: z.object({
        correlationId: z.string().min(1, "correlationId is required"),
        userId: z.string().min(1, "userId is required"),
        cartId: z
            .string({ message: cartMessages.CART_ID_REQUIRED })
            .min(1)
            .refine(isValidObjectId, { message: cartMessages.INVALID_CART_ID }),

        totalAmount: z.number({
            required_error: "Bill total is required",
            invalid_type_error: "Bill total must be a number",
        }),

        paymentMode: z.nativeEnum(PaymentMode).optional(),
        paymentStatus: z.nativeEnum(PaymentStatus).optional(),

        cashierId: z.string().optional(),
        terminalId: z.string().optional(),
        walkInCustomerName: z.string().optional(),
        invoiceNumber: z.string().optional(),
        remarks: z.string().optional(),
    })
}
