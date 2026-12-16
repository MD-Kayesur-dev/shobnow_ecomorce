import { useMemo, useState } from "react";
import { CheckCircle2, Clock, LoaderCircle, Search } from "lucide-react";
import { useGetMyOrdersQuery } from "@/redux/features/storefront/storefrontApi";

const UserPurchaseHistoryPage = () => {
  const { data, isLoading, isError } = useGetMyOrdersQuery();
  const [searchTerm, setSearchTerm] = useState("");
  const orders = data?.data || [];
  const delivered = useMemo(() => orders.filter((order) => order.status === "DELIVERY_CONFIRMED"), [orders]);
  const filtered = delivered.filter((order) =>
    `${order.orderNumber} ${order.items.map((item) => item.productName).join(" ")}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );
  const lifetimeSpend = delivered.reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2.5">
            <Clock className="w-7 h-7 text-primary" /> Purchase History
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Your delivered orders and totals.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search order or product..." className="w-full pl-9 pr-3.5 py-2 rounded-xl text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800">
          <span className="text-xs text-gray-400 font-semibold">Delivered Orders</span>
          <div className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{delivered.length}</div>
        </div>
        <div className="p-4 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800">
          <span className="text-xs text-gray-400 font-semibold">Lifetime Spend</span>
          <div className="mt-1 text-2xl font-bold text-primary">৳{lifetimeSpend.toLocaleString("en-BD")}</div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-gray-500"><LoaderCircle className="mx-auto mb-2 h-6 w-6 animate-spin" />Loading purchase history...</div>
      ) : isError ? (
        <div className="p-12 text-center text-red-600 rounded-2xl border border-red-200">Could not load purchase history.</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-gray-200 dark:border-gray-800"><p className="font-bold">No delivered purchases found</p></div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((order) => {
            const date = new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
            return (
              <article key={order.id} className="p-4 sm:p-5 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>Order #{order.orderNumber}</strong>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800"><CheckCircle2 className="h-3 w-3" />Delivered {date}</span>
                  </div>
                  <p className="mt-2 text-xs text-gray-600 dark:text-gray-300 break-words">{order.items.map((item) => item.productName).join(", ")}</p>
                  <p className="mt-1 text-[11px] text-gray-400">{order.items.reduce((sum, item) => sum + item.quantity, 0)} products · {order.paymentMethod}</p>
                </div>
                <strong className="shrink-0 text-base">৳{Number(order.total).toLocaleString("en-BD")}</strong>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserPurchaseHistoryPage;
