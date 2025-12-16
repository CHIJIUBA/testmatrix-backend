export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: any;
}

export interface AuthPayload {
  userId: string;
  email: string;
  role: 'ADMIN' | 'RECRUITER' | 'PROCTOR' | 'CANDIDATE';
  organizationId?: string;
}

export interface ReqQueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
