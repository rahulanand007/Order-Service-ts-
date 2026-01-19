import { OfflineOrder } from "../../../../models/offlineOrder.model";

export const OfflineOrderRepository = {
    getOrdersWithMeta: async (
        filters: Record<string, unknown>,
        skip: number,
        limit: number,
        sort: Record<string, 1 | -1>,
        projection?: Record<string, 1>
    ) => {
        const pipeline = [
            { $match: filters },
            {
                $facet: {
                    data: [
                        { $sort: sort },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project:
                                projection && Object.keys(projection).length > 0
                                    ? projection
                                    : { __v: 0 },
                        },
                    ],
                    meta: [{ $count: "total" }],
                },
            },
            {
                $project: {
                    data: 1,
                    meta: {
                        $ifNull: [{ $arrayElemAt: ["$meta", 0] }, { total: 0 }],
                    },
                },
            },
        ];

        const result = await OfflineOrder.aggregate(pipeline);
        return result;
    },
};
