// src/components/AdminDashboard/Dashboard/DashboardCard.tsx
import { TrendingUp, ShoppingBag, Users, AlertCircle } from "lucide-react";
import { useGetAdminOrderSummaryQuery } from "@/redux/features/admin/ordersApi";
import { useGetInventorySummaryQuery } from "@/redux/features/admin/productsApi";
import { useGetManagedUsersQuery } from "@/redux/features/admin/usersApi";

const DashboardCard = () => {
  const { data: orderResponse, isLoading: ordersLoading, isError: ordersError } = useGetAdminOrderSummaryQuery();
  const { data: inventoryResponse, isLoading: inventoryLoading, isError: inventoryError } = useGetInventorySummaryQuery();
  const { data: usersResponse, isLoading: usersLoading, isError: usersError } = useGetManagedUsersQuery({ page: 1, limit: 1 });
  const paidRevenue = orderResponse?.data?.paidRevenue;
  const totalOrders = orderResponse?.data?.totalOrders;
  const activeCustomers = usersResponse?.meta?.summary?.active;
  const lowStockCount = inventoryResponse?.data?.lowStock;

  const valueText = (
    value: number | undefined,
    isLoading: boolean,
    isError: boolean,
    format: (value: number) => string = (count) => count.toLocaleString(),
  ) => {
    if (isLoading) return "Loading...";
    if (isError || value === undefined) return "Unavailable";
    return format(value);
  };

  const metricsData = [
    {
      title: "Total Sales Revenue",
      amount: valueText(paidRevenue, ordersLoading, ordersError, (amount) => `৳ ${amount.toLocaleString()}`),
      change: ordersError ? "API error" : "Confirmed payments",
      isPositive: !ordersError && paidRevenue !== undefined,
      unit: "all-time paid revenue",
      icon: TrendingUp,
      accent: "primary",
    },
    {
      title: "Total Orders",
      amount: valueText(totalOrders, ordersLoading, ordersError),
      change: ordersError ? "API error" : "All orders",
      isPositive: !ordersError && totalOrders !== undefined,
      unit: "all-time order count",
      icon: ShoppingBag,
      accent: "primary",
    },
    {
      title: "Active Customers",
      amount: valueText(activeCustomers, usersLoading, usersError),
      change: usersError ? "API error" : "Active accounts",
      isPositive: !usersError && activeCustomers !== undefined,
      unit: "backend user summary",
      icon: Users,
      accent: "primary",
    },
    {
      title: "Inventory Alert",
      amount: valueText(lowStockCount, inventoryLoading, inventoryError, (count) => `${count} Items`),
      change: inventoryError ? "API error" : lowStockCount === undefined ? "Unavailable" : lowStockCount ? "Action needed" : "All clear",
      isPositive: !inventoryError && lowStockCount === 0,
      unit: "low-stock products",
      icon: AlertCircle,
      accent: "warning",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full">
      {metricsData.map((card) => {
        const Icon = card.icon;
        const isWarning = card.accent === "warning";

        return (
          <div
            key={card.title}
            className="p-5 bg-white rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between transition-all hover:shadow-md hover:border-primary/30 group"
          >
            {/* Top Row: Icon + Title */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {card.title}
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1.5 font-sans tracking-tight">
                  {card.amount}
                </h3>
              </div>

              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                  isWarning
                    ? "bg-amber-50 text-amber-600 border border-amber-200/50"
                    : "bg-primary-light text-primary border border-primary/20"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>

            {/* Bottom Row: Indicator & Unit */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <span
                className={`font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                  card.isPositive
                    ? "bg-emerald-50 text-emerald-600 "
                    : "bg-amber-50 text-amber-600 "
                }`}
              >
                {card.change}
              </span>
              <span className="text-gray-400 ">{card.unit}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardCard;
