import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Phone,
  Case,
  ApiResponse,
  CreatePhoneInput,
  UpdatePhoneInput,
  CreateCaseInput,
  UpdateCaseInput,
} from '../types';

export const casesApi = createApi({
  reducerPath: 'casesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: ['Phone', 'Case'],
  endpoints: (builder) => ({
    // Phone endpoints
    getPhones: builder.query<Phone[], void>({
      query: () => '/phones',
      transformResponse: (response: ApiResponse<Phone[]>) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Phone' as const, id })),
              { type: 'Phone', id: 'LIST' },
            ]
          : [{ type: 'Phone', id: 'LIST' }],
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
      invalidatesTags: [{ type: 'Phone', id: 'LIST' }],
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
        { type: 'Phone', id: 'LIST' },
        { type: 'Case', id: 'LIST' },
      ],
    }),

    deletePhone: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/phones/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Phone', id: 'LIST' },
        { type: 'Case', id: 'LIST' },
      ],
    }),

    // Case endpoints
    getCases: builder.query<Case[], { phoneId?: string } | void>({
      query: (args) => {
        if (args && args.phoneId) {
          return `/cases?phoneId=${args.phoneId}`;
        }
        return '/cases';
      },
      transformResponse: (response: ApiResponse<Case[]>) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Case' as const, id })),
              { type: 'Case', id: 'LIST' },
            ]
          : [{ type: 'Case', id: 'LIST' }],
    }),

    getCasesByPhone: builder.query<Case[], string>({
      query: (phoneId) => `/cases/phone/${phoneId}`,
      transformResponse: (response: ApiResponse<Case[]>) => response.data,
      providesTags: [{ type: 'Case', id: 'LIST' }],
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
      invalidatesTags: [
        { type: 'Case', id: 'LIST' },
        { type: 'Phone', id: 'LIST' },
      ],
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
        { type: 'Case', id: 'LIST' },
      ],
    }),

    deleteCase: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/cases/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Case', id: 'LIST' },
        { type: 'Phone', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetPhonesQuery,
  useGetPhoneByIdQuery,
  useCreatePhoneMutation,
  useUpdatePhoneMutation,
  useDeletePhoneMutation,
  useGetCasesQuery,
  useGetCasesByPhoneQuery,
  useGetCaseByIdQuery,
  useCreateCaseMutation,
  useUpdateCaseMutation,
  useDeleteCaseMutation,
} = casesApi;
