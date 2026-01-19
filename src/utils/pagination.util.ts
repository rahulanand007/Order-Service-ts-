export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sort: Record<string, 1 | -1>;
  skip: number;
}

export const getPaginationOptions = (query: PaginationQuery): PaginationOptions => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 10);
  const skip = (page - 1) * limit;

  const sortField = query.sortBy || 'createdAt';
  const sortOrder: 1 | -1 = query.sortOrder === 'asc' ? 1 : -1;

  return {
    page,
    limit,
    skip,
    sort: { [sortField]: sortOrder },
  };
};


export const getTotalPages=(totalCount:number,limit:number):number=>{
  return Math.ceil(totalCount / limit)
}