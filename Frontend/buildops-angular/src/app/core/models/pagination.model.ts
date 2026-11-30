export interface PaginationRequest {
  pageNumber: number;
  pageSize: number;
  search?: string;
  sortBy: string;
  sortDirection: 'asc' | 'desc';
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}