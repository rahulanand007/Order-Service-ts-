// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type recordAnyType<T = any> = Record<string, T>;

export interface PaginatedResponse<T> {
    result: T[];
    count: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}
