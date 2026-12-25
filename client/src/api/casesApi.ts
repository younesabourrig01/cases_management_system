import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Phone,
  Case,
  ApiResponse,
  PaginatedResponse,
  StatsData,
  CreatePhoneInput,
  UpdatePhoneInput,
  CreateCaseInput,
  UpdateCaseInput,
} from '../types';

const getBaseUrl = (): string => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'http://localhost:5000/api';
  }
  return '/api';
};

export const casesApi = createApi({
  reducerPath: 'casesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: getBaseUrl(),
  }),
  tagTypes: ['Phone', 'Case', 'Stats'],
  endpoints: (builder) => ({
    // Overall Stats
    getStats: builder.query<StatsData, void>({
      query: () => '/stats',
      transformResponse: (response: ApiResponse<StatsData>) => response.data,
      providesTags: ['Stats'],
    }),

    // Paginated & Searchable Phones (Database-level search)
    getPhones: builder.query<
      PaginatedResponse<Phone>,
      { search?: string; brand?: string; page?: number; limit?: number } | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.search) params.append('search', args.search);
        if (args?.brand && args.brand !== 'ALL') params.append('brand', args.brand);
        if (args?.page) params.append('page', String(args.page));
        if (args?.limit) params.append('limit', String(args.limit));
        const queryStr = params.toString();
        return queryStr ? `/phones?${queryStr}` : '/phones';
      },
      providesTags: ['Phone'],
    }),

    // Simple all phones list (for selects/modals)
    getAllPhonesList: builder.query<Phone[], void>({
      query: () => '/phones?limit=1000',
      transformResponse: (response: PaginatedResponse<Phone>) => response.data,
      providesTags: ['Phone'],
    }),

    getPhoneById: builder.query<Phone, string>({
      query: (id) => `/phones/${id}`,
      transformResponse: (response: ApiResponse<Phone>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Phone', id }],
    }),

    createPhone: builder.mutation<Phone, CreatePhoneInput>({
      query: (body) => ({
        url: '/phones',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<Phone>) => response.data,
      invalidatesTags: ['Phone', 'Stats'],
    }),

    updatePhone: builder.mutation<Phone, { id: string; body: UpdatePhoneInput }>({
      query: ({ id, body }) => ({
        url: `/phones/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<Phone>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Phone', id },
        'Phone',
        'Case',
        'Stats',
      ],
    }),

    deletePhone: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/phones/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Phone', 'Case', 'Stats'],
    }),

    // Paginated & Searchable Cases (Database-level search)
    getCases: builder.query<
      PaginatedResponse<Case>,
      { search?: string; phoneId?: string; lowStock?: boolean; page?: number; limit?: number } | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.search) params.append('search', args.search);
        if (args?.phoneId) params.append('phoneId', args.phoneId);
        if (args?.lowStock) params.append('lowStock', 'true');
        if (args?.page) params.append('page', String(args.page));
        if (args?.limit) params.append('limit', String(args.limit));
        const queryStr = params.toString();
        return queryStr ? `/cases?${queryStr}` : '/cases';
      },
      providesTags: ['Case'],
    }),

    getCaseById: builder.query<Case, string>({
      query: (id) => `/cases/${id}`,
      transformResponse: (response: ApiResponse<Case>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Case', id }],
    }),

    createCase: builder.mutation<Case, CreateCaseInput>({
      query: (body) => ({
        url: '/cases',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<Case>) => response.data,
      invalidatesTags: ['Case', 'Phone', 'Stats'],
    }),

    updateCase: builder.mutation<Case, { id: string; body: UpdateCaseInput }>({
      query: ({ id, body }) => ({
        url: `/cases/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<Case>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Case', id },
        'Case',
        'Phone',
        'Stats',
      ],
    }),

    adjustCaseStock: builder.mutation<Case, { id: string; delta: number }>({
      query: ({ id, delta }) => ({
        url: `/cases/${id}/stock`,
        method: 'PATCH',
        body: { delta },
      }),
      transformResponse: (response: ApiResponse<Case>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Case', id },
        'Case',
        'Phone',
        'Stats',
      ],
    }),

    deleteCase: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/cases/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Case', 'Phone', 'Stats'],
    }),
  }),
});

export const {
  useGetStatsQuery,
  useGetPhonesQuery,
  useGetAllPhonesListQuery,
  useGetPhoneByIdQuery,
  useCreatePhoneMutation,
  useUpdatePhoneMutation,
  useDeletePhoneMutation,
  useGetCasesQuery,
  useGetCaseByIdQuery,
  useCreateCaseMutation,
  useUpdateCaseMutation,
  useAdjustCaseStockMutation,
  useDeleteCaseMutation,
} = casesApi;
