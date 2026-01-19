import { z } from "zod";

export const initiateRefundZodSchema = {
     body: z.object({
        orderId:z.string(),
         reason: z.string().optional()
     }).strict(),
}
