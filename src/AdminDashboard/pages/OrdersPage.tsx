import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Download, Eye, Search, ShoppingBag, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  type AdminStoreOrder,
  useConfirmOrderCallMutation,
  useConfirmOrderPaymentMutation,
  useGetAdminOrderByIdQuery,
  useGetAdminOrderSummaryQuery,
  useGetAdminOrdersQuery,
  useRejectOrderPaymentMutation,
  useStartConfirmedOrderMutation,
} from "@/redux/features/admin/ordersApi";

const ORDERS_PER_PAGE_LIMIT = 10;

type OrderStatus = "PENDING_PAYMENT" | "PAYMENT_REVIEW" | "PAYMENT_CONFIRMED" | "DELIVERY_CONFIRMED" | "CANCELLED";
type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  addressLine: string;
  items: { name: string; qty: number; lineTotal: number }[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  createdAt: string;
};

const STATUS_FILTERS: { label: string; value?: OrderStatus }[] = [
  { label: "All" },
  { label: "Awaiting payment", value: "PENDING_PAYMENT" },
  { label: "Payment review", value: "PAYMENT_REVIEW" },
  { label: "Confirmed", value: "PAYMENT_CONFIRMED" },
  { label: "Delivery ready", value: "DELIVERY_CONFIRMED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAYMENT_REVIEW: "Payment review",
  PAYMENT_CONFIRMED: "Confirmed",
  DELIVERY_CONFIRMED: "Delivery ready",
  CANCELLED: "Cancelled",
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PAYMENT_REVIEW: "bg-orange-50 text-orange-700",
  PAYMENT_CONFIRMED: "bg-emerald-50 text-emerald-700",
  DELIVERY_CONFIRMED: "bg-blue-50 text-blue-700",
  CANCELLED: "bg-rose-50 text-rose-700",
};

function toAdminOrder(order: AdminStoreOrder): AdminOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.recipientName,
    customerEmail: order.recipientEmail || order.user?.email || "—",
    customerPhone: order.recipientPhone,
    city: order.city,
    addressLine: order.addressLine,
    items: order.items.map((item) => ({
      name: item.productName,
      qty: item.quantity,
      lineTotal: Number(item.lineTotal),
    })),
    totalAmount: Number(order.total),
    paymentMethod: order.paymentMethod.replace(/_/g, " "),
    paymentStatus: order.paymentStatus,
    status: order.status as OrderStatus,
    createdAt: new Date(order.createdAt).toLocaleString(),
  };
}

function paymentStatusLabel(status: string) {
  if (status === "CONFIRMED") return "Paid";
  if (status === "SUBMITTED") return "Submitted";
  if (status === "REJECTED") return "Rejected";
  return "Pending";
}

const OrdersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>();
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const {
    data: ordersResponse,
    isLoading: loadingOrders,
    isError: ordersError,
    refetch: refetchOrders,
  } = useGetAdminOrdersQuery({
    page,
    limit: ORDERS_PER_PAGE_LIMIT,
    status: statusFilter,
    search: debouncedSearch || undefined,
  });
  const {
    data: summaryResponse,
    isLoading: loadingSummary,
    isError: summaryError,
    refetch: refetchSummary,
  } = useGetAdminOrderSummaryQuery();
  const { data: phoneQueueResponse, isLoading: loadingPhoneQueue } = useGetAdminOrdersQuery({
    page: 1,
    limit: ORDERS_PER_PAGE_LIMIT,
    status: "PENDING_PAYMENT",
  });
  const { data: reviewQueueResponse } = useGetAdminOrdersQuery({
    page: 1,
    limit: ORDERS_PER_PAGE_LIMIT,
    status: "PAYMENT_REVIEW",
  });
  const { data: confirmedQueueResponse } = useGetAdminOrdersQuery({
    page: 1,
    limit: ORDERS_PER_PAGE_LIMIT,
    status: "PAYMENT_CONFIRMED",
  });
  const { data: selectedOrderDetailResponse, isFetching: loadingOrderDetail } = useGetAdminOrderByIdQuery(
    selectedOrder?.id ?? "",
    { skip: !selectedOrder },
  );
  const [confirmOrderCall, { isLoading: confirmingCall }] = useConfirmOrderCallMutation();
  const [confirmOrderPayment, { isLoading: approvingPayment }] = useConfirmOrderPaymentMutation();
  const [rejectOrderPayment, { isLoading: rejectingPayment }] = useRejectOrderPaymentMutation();
  const [startConfirmedOrder, { isLoading: startingOrder }] = useStartConfirmedOrderMutation();

  const orders = (ordersResponse?.data ?? []).map(toAdminOrder);
  const summary = summaryResponse?.data;
  const pageMeta = ordersResponse?.meta;
  const phoneOrders = (phoneQueueResponse?.data ?? []).filter((order) => order.paymentMethod === "CALL_CONFIRMATION");
  const paymentReviewOrders = reviewQueueResponse?.data ?? [];
  const confirmedReadyOrders = confirmedQueueResponse?.data ?? [];
  const selectedDetail = selectedOrderDetailResponse?.data;

  const openOrderModal = (order: AdminOrder) => {
    setSelectedOrder(order);
    setReviewNote("");
    setDeliveryNote("");
  };

  const handleConfirmCall = async (orderId: string) => {
    try {
      await confirmOrderCall(orderId).unwrap();
      toast.success("Call confirmed. This order is ready to process.");
    } catch {
      toast.error("Could not confirm this order. Refresh and try again.");
    }
  };

  const handleReviewPayment = async (orderId: string, paymentId: string, approved: boolean) => {
    try {
      if (approved) {
        await confirmOrderPayment({ orderId, paymentId, note: reviewNote }).unwrap();
        toast.success("Payment confirmed. The order is ready for delivery preparation.");
      } else {
        await rejectOrderPayment({ orderId, paymentId, note: reviewNote }).unwrap();
        toast.success("Payment rejected. The customer may submit corrected details.");
      }
      setReviewNote("");
    } catch {
      toast.error("Could not review this payment. Refresh and try again.");
    }
  };

  const handleStartProcessing = async (orderId: string, note?: string) => {
    try {
      await startConfirmedOrder(note?.trim() ? { orderId, note } : orderId).unwrap();
      toast.success("Order marked ready for delivery.");
      setDeliveryNote("");
    } catch {
      toast.error("Could not update this order. Refresh and try again.");
    }
  };

  const exportOrders = () => {
    if (!orders.length) {
      toast.info("There are no orders on this page to export.");
      return;
    }
    const rows = [
      ["Order ID", "Customer", "Phone", "Email", "City", "Total", "Payment method", "Payment status", "Order status", "Created at"],
      ...orders.map((order) => [
        order.orderNumber,
        order.customerName,
        order.customerPhone,
        order.customerEmail,
        order.city,
        String(order.totalAmount),
        order.paymentMethod,
        paymentStatusLabel(order.paymentStatus),
        STATUS_LABELS[order.status],
        order.createdAt,
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shobnow-orders-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatSummaryCount = (value: number | undefined) => {
    if (loadingSummary) return "…";
    if (summaryError || value === undefined) return "—";
    return value.toLocaleString();
  };

  const formattedPaidRevenue = loadingSummary
    ? "Loading…"
    : summaryError || summary?.paidRevenue === undefined
      ? "Unavailable"
      : `৳${Number(summary.paidRevenue).toLocaleString()}`;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Phone confirmation orders</h2>
            <p className="mt-1 text-xs text-gray-600">Call the customer, confirm the address and order, then mark the call as confirmed.</p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800">{phoneOrders.length} pending</span>
        </div>
        {loadingPhoneQueue ? <p className="text-sm text-gray-500">Loading orders…</p> : phoneOrders.length === 0 ? <p className="rounded-xl bg-white p-4 text-sm text-gray-500">No phone confirmation orders are waiting.</p> : <div className="space-y-3">{phoneOrders.map((order) => <article key={order.id} className="flex flex-col gap-3 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold text-gray-900">#{order.orderNumber} · {order.recipientName}</p><p className="mt-1 text-sm text-gray-600"><a className="font-semibold text-primary underline" href={`tel:${order.recipientPhone}`}>{order.recipientPhone}</a> · {order.city} · {order.addressLine}</p><p className="mt-1 text-xs text-gray-500">{order.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")} · ৳{Number(order.total).toLocaleString()}</p></div><button type="button" disabled={confirmingCall} onClick={() => void handleConfirmCall(order.id)} className="shrink-0 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{confirmingCall ? "Saving…" : "Mark call confirmed"}</button></article>)}</div>}
        {paymentReviewOrders.length > 0 && (
          <div className="mt-5 border-t border-amber-200 pt-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-orange-900">Submitted payments awaiting review</h3>
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800">{paymentReviewOrders.length} to review</span>
            </div>
            <div className="space-y-2">
              {paymentReviewOrders.map((order) => (
                <div key={order.id} className="flex flex-col gap-2 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">#{order.orderNumber} · {order.recipientName}</p>
                    <p className="mt-1 text-xs text-gray-600">{order.paymentMethod.replace(/_/g, " ")} · ৳{Number(order.total).toLocaleString()} · {order.recipientPhone}</p>
                  </div>
                  <button type="button" onClick={() => openOrderModal(toAdminOrder(order))} className="shrink-0 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700">Review payment</button>
                </div>
              ))}
            </div>
          </div>
        )}
        {confirmedReadyOrders.length > 0 && <div className="mt-5 border-t border-amber-200 pt-4"><h3 className="mb-3 text-sm font-bold text-gray-800">Confirmed orders · Ready for delivery</h3><div className="space-y-2">{confirmedReadyOrders.map((order) => <div key={order.id} className="flex flex-col gap-2 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-gray-900">#{order.orderNumber} · {order.recipientName}</p><p className="mt-1 text-xs text-gray-600">{order.recipientPhone} · {order.city} · {order.paymentMethod.replace(/_/g, " ")}</p></div><button type="button" disabled={startingOrder} onClick={() => void handleStartProcessing(order.id)} className="shrink-0 rounded-lg border border-primary px-4 py-2.5 text-xs font-bold text-primary disabled:opacity-50">{startingOrder ? "Saving…" : "Mark delivery ready"}</button></div>)}</div></div>}
      </section>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl"><ShoppingBag className="h-7 w-7 text-primary"/>Orders Management</h1>
          <p className="mt-1 text-sm text-gray-500">Live orders from the store database, including guest checkouts.</p>
        </div>
        <button onClick={exportOrders} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-xs transition-all hover:border-primary/50 hover:text-primary sm:w-auto"><Download className="h-4 w-4"/><span>Export visible orders</span></button>
      </div>

      {summaryError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>Could not load order summary metrics from the server.</span>
          <button
            type="button"
            onClick={() => void refetchSummary()}
            className="rounded-lg bg-rose-600 px-3 py-1 font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="col-span-2 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase text-gray-500">Total revenue (paid)</span>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{formattedPaidRevenue}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-gray-500"><ShoppingBag className="h-3.5 w-3.5 text-primary"/> Total orders</span>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{formatSummaryCount(summary?.totalOrders)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-amber-600"><Clock className="h-3.5 w-3.5"/> Awaiting payment</span>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{formatSummaryCount(summary?.awaitingConfirmation)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-orange-600"><Clock className="h-3.5 w-3.5"/> Payment review</span>
          <p className="mt-1 text-2xl font-extrabold text-orange-600">{formatSummaryCount(summary?.paymentReview)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-indigo-600"><CheckCircle2 className="h-3.5 w-3.5"/> Payment confirmed</span>
          <p className="mt-1 text-2xl font-extrabold text-indigo-600">{formatSummaryCount(summary?.paymentConfirmed)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-emerald-600"><Truck className="h-3.5 w-3.5"/> Delivery ready</span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{formatSummaryCount(summary?.readyForDelivery)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase text-rose-600"><XCircle className="h-3.5 w-3.5"/> Cancelled</span>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">{formatSummaryCount(summary?.cancelled)}</p>
        </div>
      </div>

      <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"/>
          <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search order ID, customer, phone, email, or address…" className="w-full rounded-xl border border-pink-100 bg-[#fffafd] py-2 pl-10 pr-4 text-sm outline-none focus:border-primary"/>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#fff5fa] p-1 text-xs font-semibold">
          {STATUS_FILTERS.map((filter) => <button key={filter.label} onClick={() => { setStatusFilter(filter.value); setPage(1); }} className={`cursor-pointer rounded-lg px-3 py-1.5 transition-all ${statusFilter === filter.value ? "bg-primary font-bold text-white shadow-xs" : "text-gray-600 hover:text-gray-900"}`}>{filter.label}</button>)}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
        {/* Mobile & Small Tablet Card View */}
        <div className="divide-y divide-gray-100 md:hidden">
          {loadingOrders ? (
            <p className="px-4 py-10 text-center text-sm text-gray-500">Loading live orders…</p>
          ) : ordersError ? (
            <div className="px-4 py-10 text-center">
              <p className="font-semibold text-rose-700">Could not load orders from the server.</p>
              <button onClick={() => void refetchOrders()} className="mt-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white">Retry</button>
            </div>
          ) : orders.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-gray-500">No orders match this search or status.</p>
          ) : (
            orders.map((order) => (
              <article key={order.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900">#{order.orderNumber}</p>
                    <p className="truncate text-sm font-semibold text-gray-800">{order.customerName}</p>
                    <p className="text-xs text-gray-500">{order.customerPhone} · {order.city}</p>
                  </div>
                  <span className={`shrink-0 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs">
                  <div>
                    <span className="font-semibold text-gray-700">{order.paymentMethod}</span>
                    <span className={`ml-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${order.paymentStatus === "CONFIRMED" ? "bg-emerald-50 text-emerald-600" : order.paymentStatus === "REJECTED" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>
                      {paymentStatusLabel(order.paymentStatus)}
                    </span>
                  </div>
                  <span className="text-sm font-extrabold text-gray-900">৳{order.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                  <span className="truncate">{order.createdAt}</span>
                  <button
                    onClick={() => openOrderModal(order)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Invoice</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Tablet & Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead><tr className="border-b border-gray-200/80 bg-gray-50/70 text-xs font-semibold uppercase tracking-wider text-gray-500"><th className="px-4 py-3.5">Order ID</th><th className="px-4 py-3.5">Customer</th><th className="px-4 py-3.5">Date</th><th className="px-4 py-3.5">Total</th><th className="px-4 py-3.5">Payment</th><th className="px-4 py-3.5">Order status</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {loadingOrders ? <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-500">Loading live orders…</td></tr>
                : ordersError ? <tr><td colSpan={7} className="px-4 py-12 text-center"><p className="font-semibold text-rose-700">Could not load orders from the server.</p><button onClick={() => void refetchOrders()} className="mt-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white">Retry</button></td></tr>
                  : orders.length === 0 ? <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-500">No orders match this search or status.</td></tr>
                    : orders.map((order) => <tr key={order.id} className="transition-colors hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-bold text-gray-900">#{order.orderNumber}</td>
                      <td className="px-4 py-3"><p className="font-semibold text-gray-900">{order.customerName}</p><p className="text-xs text-gray-500">{order.customerPhone} · {order.city}</p></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{order.createdAt}</td>
                      <td className="px-4 py-3 font-bold text-gray-900">৳{order.totalAmount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs"><p className="font-semibold text-gray-700">{order.paymentMethod}</p><span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${order.paymentStatus === "CONFIRMED" ? "bg-emerald-50 text-emerald-600" : order.paymentStatus === "REJECTED" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>{paymentStatusLabel(order.paymentStatus)}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[order.status]}`}>{STATUS_LABELS[order.status]}</span></td>
                      <td className="px-4 py-3 text-right"><button onClick={() => openOrderModal(order)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"><Eye className="h-3.5 w-3.5"/><span>Invoice</span></button></td>
                    </tr>)}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <span>{pageMeta ? `Page ${pageMeta.page} of ${Math.max(1, pageMeta.totalPages)} · ${pageMeta.total} orders` : ""}</span>
          <div className="flex gap-2"><button disabled={!pageMeta?.hasPreviousPage} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40">Previous</button><button disabled={!pageMeta?.hasNextPage} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40">Next</button></div>
        </div>
      </div>

      {selectedOrder && (() => {
        const liveStatus = (selectedDetail?.status as OrderStatus | undefined) ?? selectedOrder.status;
        const liveMethod = (selectedDetail?.paymentMethod ?? selectedOrder.paymentMethod).replace(/\s+/g, "_");
        const detailItems = selectedDetail?.items;
        const submittedPayment = selectedDetail?.payments?.find((payment) => payment.status === "SUBMITTED");

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-4 backdrop-blur-xs" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedOrder(null); }}>
            <section role="dialog" aria-modal="true" aria-labelledby="admin-order-title" className="my-auto max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase text-primary">Invoice & Order Actions</span>
                  <h2 id="admin-order-title" className="text-lg font-bold text-gray-900">Order #{selectedOrder.orderNumber}</h2>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="text-lg text-gray-400 hover:text-gray-600">×</button>
              </div>

              <div className="space-y-1 rounded-xl bg-gray-50 p-3 text-xs text-gray-700">
                <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
                <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                <p><strong>Delivery:</strong> {selectedOrder.addressLine}, {selectedOrder.city}{selectedDetail?.area ? ` (${selectedDetail.area})` : ""}</p>
                <p><strong>Payment method:</strong> {liveMethod.replace(/_/g, " ")}</p>
                <p><strong>Status:</strong> {STATUS_LABELS[liveStatus] || liveStatus}</p>
                {selectedDetail?.customerNote && <p><strong>Customer note:</strong> {selectedDetail.customerNote}</p>}
              </div>

              <div>
                <p className="mb-2 font-bold text-gray-900 text-sm">Ordered items</p>
                <div className="divide-y divide-gray-100">
                  {detailItems ? detailItems.map((item, index) => (
                    <div key={`${item.productName}-${index}`} className="flex items-center justify-between py-2 text-xs">
                      <span>{item.quantity} × {item.productName}{item.variantName ? ` (${item.variantName})` : ""}</span>
                      <span className="font-bold">৳{Number(item.lineTotal).toLocaleString()}</span>
                    </div>
                  )) : selectedOrder.items.map((item, index) => (
                    <div key={`${item.name}-${index}`} className="flex items-center justify-between py-2 text-xs">
                      <span>{item.qty} × {item.name}</span>
                      <span className="font-bold">৳{item.lineTotal.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedDetail && (
                <div className="space-y-1 rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                  <div className="flex justify-between"><span>Subtotal</span><span>৳{Number(selectedDetail.subtotal).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>Delivery fee</span><span>{Number(selectedDetail.deliveryFee) === 0 ? "FREE" : `৳${Number(selectedDetail.deliveryFee).toLocaleString()}`}</span></div>
                  {Number(selectedDetail.discountAmount) > 0 && <div className="flex justify-between text-emerald-700"><span>Discount{selectedDetail.couponCode ? ` (${selectedDetail.couponCode})` : ""}</span><span>−৳{Number(selectedDetail.discountAmount).toLocaleString()}</span></div>}
                </div>
              )}

              <div className="flex justify-between border-t border-gray-200 pt-3 text-sm font-bold text-gray-900">
                <span>Total amount</span>
                <span className="text-primary">৳{selectedOrder.totalAmount.toLocaleString()}</span>
              </div>

              {loadingOrderDetail && <p className="text-xs text-gray-500">Loading payment submissions & timeline…</p>}

              {selectedDetail?.payments && selectedDetail.payments.length > 0 && (
                <div className="space-y-2 rounded-xl border border-gray-200 p-3 text-xs">
                  <p className="font-bold text-gray-900">Payment Submissions</p>
                  {selectedDetail.payments.map((payment) => (
                    <div key={payment.id} className="rounded-lg bg-gray-50 p-2.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">TXN: {payment.transactionId}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${payment.status === "CONFIRMED" ? "bg-emerald-100 text-emerald-700" : payment.status === "REJECTED" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>{payment.status}</span>
                      </div>
                      <p className="text-gray-600">Payer: {payment.payerPhone} · Amount: ৳{Number(payment.amount).toLocaleString()}</p>
                      {payment.reviewNote && <p className="text-gray-500 italic">Note: {payment.reviewNote}</p>}
                    </div>
                  ))}
                </div>
              )}

              {liveStatus === "PENDING_PAYMENT" && liveMethod === "CALL_CONFIRMATION" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <button type="button" disabled={confirmingCall} onClick={() => void handleConfirmCall(selectedOrder.id)} className="w-full rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">
                    {confirmingCall ? "Confirming call…" : "Mark call confirmed"}
                  </button>
                </div>
              )}

              {liveStatus === "PAYMENT_REVIEW" && submittedPayment && (
                <div className="space-y-2.5 rounded-xl border border-orange-200 bg-orange-50 p-3">
                  <p className="text-xs font-bold text-orange-900">Verify Submitted Payment</p>
                  <input value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder="Optional review note (e.g. Verified in bKash)" className="w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary" />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" disabled={approvingPayment || rejectingPayment} onClick={() => void handleReviewPayment(selectedOrder.id, submittedPayment.id, true)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                      {approvingPayment ? "Approving…" : "Approve Payment"}
                    </button>
                    <button type="button" disabled={approvingPayment || rejectingPayment} onClick={() => void handleReviewPayment(selectedOrder.id, submittedPayment.id, false)} className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50">
                      {rejectingPayment ? "Rejecting…" : "Reject Payment"}
                    </button>
                  </div>
                </div>
              )}

              {liveStatus === "PAYMENT_CONFIRMED" && (
                <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-xs font-bold text-emerald-900">Prepare for Delivery</p>
                  <input value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} placeholder="Optional note (e.g. Packed for Pathao dispatch)" className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary" />
                  <button type="button" disabled={startingOrder} onClick={() => void handleStartProcessing(selectedOrder.id, deliveryNote)} className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                    {startingOrder ? "Updating…" : "Mark delivery ready"}
                  </button>
                </div>
              )}

              {selectedDetail?.events && selectedDetail.events.length > 0 && (
                <div className="space-y-1.5 border-t border-gray-100 pt-3 text-xs">
                  <p className="font-bold text-gray-800">Timeline</p>
                  {selectedDetail.events.map((eventItem) => (
                    <div key={eventItem.id} className="text-gray-600">
                      <span className="font-semibold text-gray-800">{STATUS_LABELS[eventItem.status as OrderStatus] || eventItem.status}</span>
                      <span className="ml-2 text-[10px] text-gray-400">{new Date(eventItem.createdAt).toLocaleString()}</span>
                      <p className="text-gray-500">{eventItem.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        );
      })()}
    </div>
  );
};

export default OrdersPage;
