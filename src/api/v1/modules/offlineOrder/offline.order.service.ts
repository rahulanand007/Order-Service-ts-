import { getPaginationOptions, getTotalPages } from "../../../../utils/pagination.util";
import { OfflineOrderRepository } from "./offline.order.repository";
import { OfflineOrderFilters } from "./offline.order.types";


export class OfflineOrderService {
    static async getAllOfflineOrders(query: Record<string, any>) {
        const { page, limit, sort, skip } = getPaginationOptions(query);

        const filters: OfflineOrderFilters = {};

        if (query.shopId) filters.shopId = query.shopId;
        if (query.userId) filters.userId = query.userId;
        if (query.orderStatus) filters.orderStatus = query.orderStatus;
        if (query.paymentStatus) filters.paymentStatus = query.paymentStatus;

        if (query.startDate || query.endDate) {
            filters.createdAt = {};
            if (query.startDate) {
                filters.createdAt.$gte = new Date(query.startDate);
            }
            if (query.endDate) {
                filters.createdAt.$lte = new Date(query.endDate);
            }
        }

        // ✅ Projection support (only requested fields)
        const projection: Record<string, 1> = {};
        if (query.fields) {
            const requestedFields = query.fields.split(",").map((f: string) => f.trim());
            requestedFields.forEach((field:string) => {
                if (field) projection[field] = 1;
            });
        }

        const result = await OfflineOrderRepository.getOrdersWithMeta(
            filters,
            skip,
            limit,
            sort,
            projection
        );

        const { data, meta } = result[0] || {};

        return {
            result: data || [],
            count: meta?.total || 0,
            page,
            limit,
            totalPages: getTotalPages(meta?.total || 0, limit),
        };
    }
}

