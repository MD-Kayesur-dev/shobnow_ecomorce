import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Clock, CreditCard, LoaderCircle, MapPin, ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  type MyOrderSummary,
  useCancelMyOrderMutation,
  useGetMyOrderByIdQuery,
  useGetMyOrdersQuery,
  useSubmitOrderPaymentMutation,
} from "@/redux/features/storefront/storefrontApi";

const statusLabel = (status: string) => status.replace(/_/g, " ").toLowerCase().replace(/(^|\s)\w/g, (value: string) => value.toUpperCase());

const STATUS_BADGE: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  PAYMENT_REVIEW: "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300",
  PAYMENT_CONFIRMED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300",
  DELIVERY_CONFIRMED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300",
};

const apiErrorMessage = (error: unknown, fallback: string) => {
  const msg = (error as { data?: { message?: string | string[] } })?.data?.message;
  return Array.isArray(msg) ? msg.join(" ") : msg || fallback;
};

const ExpandedOrderDetails = ({ orderSummary }: { orderSummary: MyOrderSummary }) => {
  const { data: detailResponse, isLoading: loadingDetail } = useGetMyOrderByIdQuery(orderSummary.id);
  const [cancelOrder, { isLoading: cancelling }] = useCancelMyOrderMutation();
  const [submitPayment, { isLoading: submittingPayment }] = useSubmitOrderPaymentMutation();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [payerPhone, setPayerPhone] = useState<string | null>(null);

  const detail = detailResponse?.data;
  const activeStatus = detail?.status ?? orderSummary.status;
  const activePaymentMethod = detail?.paymentMethod ?? orderSummary.paymentMethod;
  const activePaymentStatus = detail?.paymentStatus ?? orderSummary.paymentStatus;
  const payments = detail?.payments ?? [];
  const events = detail?.events ?? [];
  const hasBlockingPayment = payments.some((payment) => payment.status === "SUBMITTED" || payment.status === "CONFIRMED");
  const canCancel = activeStatus === "PENDING_PAYMENT" && !hasBlockingPayment;
  const canSubmitPayment = activeStatus === "PENDING_PAYMENT" && activePaymentMethod !== "CALL_CONFIRMATION" && !hasBlockingPayment;

  const handleCancelOrder = async () => {
    try {
      await cancelOrder(orderSummary.id).unwrap();
      toast.success("Order cancelled and reserved stock released.");
      setConfirmingCancel(false);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not cancel this order."));
    }
  };

  const handleSubmitPayment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (transactionId.trim().length < 4) {
      toast.error("Transaction ID must be at least 4 characters.");
      return;
    }
    const phone = (payerPhone ?? detail?.recipientPhone ?? "").trim();
    if (phone.length < 7) {
      toast.error("Enter a valid payer phone number (at least 7 digits).");
      return;
    }
    try {
      await submitPayment({
        orderId: orderSummary.id,
        transactionId: transactionId.trim(),
        payerPhone: phone,
        amount: Number(detail?.total ?? orderSummary.total),
      }).unwrap();
      toast.success("Payment details submitted for admin review.");
      setTransactionId("");
      setPayerPhone(null);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not submit payment details."));
    }
  };

  return (
    <div className="border-t border-gray-100 dark:border-gray-800 p-4 sm:p-6 space-y-4">
      <div className="divide-y divide-gray-100 dark:divide-gray-800 rounded-xl border border-gray-200/60 dark:border-gray-800">
        {orderSummary.items.map((item, index) => (
          <div key={`${orderSummary.id}-${index}`} className="flex items-center justify-between gap-3 p-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-bold text-gray-900 dark:text-white break-words">{item.productName}</p>
              <p className="text-xs text-gray-500">
                {item.variantName ? `${item.variantName} · ` : ""}Qty: {item.quantity}
              </p>
            </div>
            <strong className="shrink-0">৳{Number(item.lineTotal).toLocaleString("en-BD")}</strong>
          </div>
        ))}
      </div>

      {loadingDetail ? (
        <div className="flex items-center gap-2 text-xs text-gray-500"><LoaderCircle className="h-4 w-4 animate-spin" />Loading order details…</div>
      ) : detail && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3.5 text-xs space-y-1.5">
            <p className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" />Delivery Details</p>
            <p className="text-gray-600 dark:text-gray-300">{detail.recipientName} · {detail.recipientPhone}</p>
            <p className="text-gray-500">{detail.addressLine}, {detail.city}{detail.area ? ` (${detail.area})` : ""}</p>
            {detail.customerNote && <p className="text-gray-500 italic">Note: {detail.customerNote}</p>}
          </div>
          <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3.5 text-xs space-y-1">
            <p className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-primary" />Amount Breakdown</p>
            <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Subtotal</span><span>৳{Number(detail.subtotal).toLocaleString("en-BD")}</span></div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Delivery fee</span><span>{Number(detail.deliveryFee) === 0 ? "FREE" : `৳${Number(detail.deliveryFee).toLocaleString("en-BD")}`}</span></div>
            {Number(detail.discountAmount) > 0 && <div className="flex justify-between text-emerald-600"><span>Discount{detail.couponCode ? ` (${detail.couponCode})` : ""}</span><span>−৳{Number(detail.discountAmount).toLocaleString("en-BD")}</span></div>}
            <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-1.5 font-bold text-gray-900 dark:text-white"><span>Total</span><span className="text-primary">৳{Number(detail.total).toLocaleString("en-BD")}</span></div>
          </div>
        </div>
      )}

      {payments.length > 0 && (
        <div className="rounded-xl border border-gray-200/70 dark:border-gray-800 p-3.5 space-y-2 text-xs">
          <p className="font-bold text-gray-800 dark:text-gray-200">Payment Submissions</p>
          {payments.map((payment) => (
            <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 dark:bg-gray-900/50 px-3 py-2">
              <div>
                <span className="font-semibold text-gray-800 dark:text-gray-200">TXN: {payment.transactionId}</span>
                <span className="ml-2 text-gray-500">({payment.payerPhone}) · ৳{Number(payment.amount).toLocaleString("en-BD")}</span>
                {payment.reviewNote && <p className="mt-0.5 text-rose-600 dark:text-rose-400">Admin note: {payment.reviewNote}</p>}
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${payment.status === "CONFIRMED" ? "bg-emerald-100 text-emerald-700" : payment.status === "REJECTED" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>
                {statusLabel(payment.status)}
              </span>
            </div>
          ))}
        </div>
      )}

      {events.length > 0 && (
        <div className="rounded-xl border border-gray-200/70 dark:border-gray-800 p-3.5 space-y-2 text-xs">
          <p className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" />Order Timeline</p>
          <div className="space-y-2">
            {events.map((eventItem) => (
              <div key={eventItem.id} className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{statusLabel(eventItem.status)}</span>
                  <span className="ml-2 text-[11px] text-gray-400">{new Date(eventItem.createdAt).toLocaleString()}</span>
                  <p className="text-gray-500">{eventItem.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canSubmitPayment && (
        <form onSubmit={(event) => void handleSubmitPayment(event)} className="rounded-xl border border-pink-200/70 bg-pink-50/40 dark:border-pink-900/40 dark:bg-pink-950/15 p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5 text-primary" />Submit {statusLabel(activePaymentMethod)} Payment Details</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <input required minLength={4} maxLength={100} value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="Transaction ID" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 outline-none focus:border-primary dark:border-gray-700 dark:bg-gray-900 dark:text-white" />
            <input minLength={7} maxLength={20} value={payerPhone ?? detail?.recipientPhone ?? ""} onChange={(e) => setPayerPhone(e.target.value)} placeholder="Payer phone number" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 outline-none focus:border-primary dark:border-gray-700 dark:bg-gray-900 dark:text-white" />
            <button type="submit" disabled={submittingPayment} className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white transition hover:brightness-95 disabled:opacity-50">
              {submittingPayment ? "Submitting…" : `Submit ৳${Number(detail?.total ?? orderSummary.total).toLocaleString("en-BD")}`}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-gray-500">
        <span>Payment: {statusLabel(activePaymentMethod)} ({statusLabel(activePaymentStatus)})</span>
        <div className="flex flex-wrap items-center gap-3">
          {canCancel && (!confirmingCancel ? (
            <button type="button" onClick={() => setConfirmingCancel(true)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100">
              <XCircle className="h-3.5 w-3.5" />Cancel Order
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1">
              <span className="font-semibold text-rose-700">Cancel this order?</span>
              <button type="button" disabled={cancelling} onClick={() => void handleCancelOrder()} className="rounded bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700 disabled:opacity-50">
                {cancelling ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button type="button" disabled={cancelling} onClick={() => setConfirmingCancel(false)} className="rounded border border-gray-300 bg-white px-2.5 py-1 font-semibold text-gray-700 hover:bg-gray-50">
                Keep
              </button>
            </div>
          ))}
          <strong className="text-primary">Total: ৳{Number(orderSummary.total).toLocaleString("en-BD")}</strong>
        </div>
      </div>
    </div>
  );
};

const UserOrdersPage = () => {
  const { data, isLoading, isError } = useGetMyOrdersQuery();
  const [activeTab, setActiveTab] = useState<"all" | "active" | "delivered" | "cancelled">("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const orders = useMemo(() => data?.data ?? [], [data]);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    if (activeTab === "delivered") return order.status === "DELIVERY_CONFIRMED";
    if (activeTab === "cancelled") return order.status === "CANCELLED";
    if (activeTab === "active") return order.status !== "DELIVERY_CONFIRMED" && order.status !== "CANCELLED";
    return true;
  }), [orders, activeTab]);

  const deliveredCount = orders.filter((order) => order.status === "DELIVERY_CONFIRMED").length;
  const cancelledCount = orders.filter((order) => order.status === "CANCELLED").length;
  const activeCount = orders.filter((order) => order.status !== "DELIVERY_CONFIRMED" && order.status !== "CANCELLED").length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2.5">
            <ShoppingBag className="w-7 h-7 text-primary" /> My Orders
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Live orders, payment submissions, and delivery updates from your account.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl text-xs font-bold w-full sm:w-auto">
          {(["all", "active", "delivered", "cancelled"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg whitespace-nowrap ${activeTab === tab ? "bg-primary text-white" : "text-gray-600 dark:text-gray-300"}`}>
              {tab === "all" ? `All (${orders.length})` : tab === "active" ? `Active (${activeCount})` : tab === "delivered" ? `Delivery Ready (${deliveredCount})` : `Cancelled (${cancelledCount})`}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-gray-500"><LoaderCircle className="mx-auto mb-2 h-6 w-6 animate-spin" />Loading orders...</div>
      ) : isError ? (
        <div className="p-12 text-center text-red-600 bg-white dark:bg-[#141A24] rounded-2xl">Could not load your orders.</div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200 dark:border-gray-800">
          <ShoppingBag className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 font-bold text-gray-900 dark:text-white">No {activeTab === "all" ? "" : activeTab} orders</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const expanded = expandedOrder === order.id;
            const date = new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
            return (
              <article key={order.id} className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-[#141A24] overflow-hidden">
                <button type="button" onClick={() => setExpandedOrder(expanded ? null : order.id)} className="w-full p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-left">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-base sm:text-lg text-gray-900 dark:text-white break-words">Order #{order.orderNumber}</strong>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[order.status] || "bg-pink-100 text-primary"}`}>{statusLabel(order.status)}</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{date} · {order.items.length} product(s) · {statusLabel(order.paymentMethod)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 ml-auto">
                    <div className="text-right"><span className="block text-xs text-gray-400">Total</span><strong className="text-gray-900 dark:text-white">৳{Number(order.total).toLocaleString("en-BD")}</strong></div>
                    {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </div>
                </button>
                {expanded && <ExpandedOrderDetails orderSummary={order} />}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserOrdersPage;
