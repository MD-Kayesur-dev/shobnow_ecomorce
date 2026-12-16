import { baseApi } from "@/redux/hooks/baseApi";

export type AdminStoreOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: string | number;
  currencyCode: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string | null;
  createdAt: string;
  city: string;
  addressLine: string;
  user: { id: string; name: string; email: string } | null;
  items: Array<{ productName: string; quantity: number; lineTotal: string | number }>;
};
export type AdminOrderPayment = {
  id: string;
  method: string;
  status: string;
  transactionId: string;
  payerPhone: string;
  amount: string | number;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewNote?: string | null;
};
export type AdminOrderEvent = {
  id: string;
  status: string;
  message: string;
  createdAt: string;
};
export type AdminOrderDetail = Omit<AdminStoreOrder, "items"> & {
  subtotal: string | number;
  discountAmount: string | number;
  couponCode?: string | null;
  deliveryFee: string | number;
  area?: string | null;
  postalCode?: string | null;
  customerNote?: string | null;
  items: Array<{ id?: string; productName: string; variantName?: string | null; quantity: number; unitPrice?: string | number; lineTotal: string | number }>;
  payments: AdminOrderPayment[];
  events: AdminOrderEvent[];
};
export type AdminOrdersQuery = { status?: string; search?: string; page?: number; limit?: number };
export type AdminOrderSummary = {
  totalOrders: number;
  paidRevenue: number;
  awaitingConfirmation: number;
  paymentReview: number;
  paymentConfirmed: number;
  readyForDelivery: number;
  cancelled: number;
};
type OrdersPage = { data: AdminStoreOrder[]; meta: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean } };
type ApiResponse<T> = { data: T; message?: string };

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminOrders: build.query<OrdersPage, AdminOrdersQuery>({
      query: (params) => ({ url: "/admin/orders", params }),
      providesTags: ["Orders"],
    }),
    getAdminOrderSummary: build.query<ApiResponse<AdminOrderSummary>, void>({
      query: () => "/admin/orders/summary",
      providesTags: ["Orders"],
    }),
    getAdminOrderById: build.query<ApiResponse<AdminOrderDetail>, string>({
      query: (orderId) => `/admin/orders/${orderId}`,
      providesTags: ["Orders"],
    }),
    confirmOrderCall: build.mutation<ApiResponse<AdminStoreOrder>, string>({
      query: (orderId) => ({ url: `/admin/orders/${orderId}/confirm-call`, method: "POST" }),
      invalidatesTags: ["Orders", "Products"],
    }),
    confirmOrderPayment: build.mutation<ApiResponse<unknown>, { orderId: string; paymentId: string; note?: string }>({
      query: ({ orderId, paymentId, note }) => ({
        url: `/admin/orders/${orderId}/confirm-payment`,
        method: "POST",
        body: { paymentId, ...(note?.trim() ? { note: note.trim() } : {}) },
      }),
      invalidatesTags: ["Orders", "Products"],
    }),
    rejectOrderPayment: build.mutation<ApiResponse<unknown>, { orderId: string; paymentId: string; note?: string }>({
      query: ({ orderId, paymentId, note }) => ({
        url: `/admin/orders/${orderId}/reject-payment`,
        method: "POST",
        body: { paymentId, ...(note?.trim() ? { note: note.trim() } : {}) },
      }),
      invalidatesTags: ["Orders"],
    }),
    startConfirmedOrder: build.mutation<ApiResponse<AdminStoreOrder>, string | { orderId: string; note?: string }>({
      query: (arg) => {
        const orderId = typeof arg === "string" ? arg : arg.orderId;
        const note = typeof arg === "string" ? undefined : arg.note;
        return {
          url: `/admin/orders/${orderId}/confirm-delivery`,
          method: "POST",
          body: note?.trim() ? { note: note.trim() } : {},
        };
      },
      invalidatesTags: ["Orders", "Products"],
    }),
  }),
});

export const { useGetAdminOrdersQuery, useGetAdminOrderSummaryQuery, useGetAdminOrderByIdQuery, useConfirmOrderCallMutation, useConfirmOrderPaymentMutation, useRejectOrderPaymentMutation, useStartConfirmedOrderMutation } = ordersApi;
