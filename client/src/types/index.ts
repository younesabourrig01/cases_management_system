export interface Phone {
  id: string;
  name: string;
  brand: string;
  image: string;
  is_deleted: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  sync_status: string;
  cases_count?: number;
  total_stock?: number;
}

export interface Case {
  id: string;
  phone_id: string;
  phone_name?: string;
  name: string;
  image: string;
  quantity: number;
  is_deleted: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  sync_status: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface StatsData {
  totalPhones: number;
  totalCases: number;
  totalStock?: number;
  lowStockCount?: number;
  brands: string[];
}

export interface CreatePhoneInput {
  name: string;
  brand?: string;
  image?: string;
}

export interface UpdatePhoneInput {
  name?: string;
  brand?: string;
  image?: string;
}

export interface CreateCaseInput {
  phoneId: string;
  name: string;
  image?: string;
  quantity?: number;
}

export interface UpdateCaseInput {
  name?: string;
  image?: string;
  quantity?: number;
}
