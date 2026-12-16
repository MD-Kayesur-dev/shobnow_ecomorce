// src/components/AdminDashboard/Dashboard/AdminDashboard.tsx
import {
  AlertCircle,
  ArrowUpRight,
  ShoppingBag,
  Package,
  Layers,
  Users,
  Settings,
  Eye,
  AlertTriangle,
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardCard from "./DashboardCard";
import { useGetAdminOrdersQuery } from "@/redux/features/admin/ordersApi";
import { useGetAdminProductsQuery } from "@/redux/features/admin/productsApi";

const ORDER_STATUS_TONES: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-600",
  PAYMENT_REVIEW: "bg-orange-50 text-orange-600",
  PAYMENT_CONFIRMED: "bg-indigo-50 text-indigo-600",
  DELIVERY_CONFIRMED: "bg-emerald-50 text-emerald-600",
  CANCELLED: "bg-rose-50 text-rose-600",
};

const AdminDashboard = () => {
  const {
    data: ordersResponse,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useGetAdminOrdersQuery({ page: 1, limit: 4 });
  const {
    data: lowStockResponse,
    isLoading: lowStockLoading,
    isError: lowStockError,
  } = useGetAdminProductsQuery({ page: 1, limit: 4, inventoryStatus: "LOW_STOCK" });
  const recentOrders = ordersResponse?.data ?? [];
  const lowStockProducts = lowStockResponse?.data ?? [];

  const formatStatus = (status: string) =>
    status.toLowerCase().replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());

  return (
    <div className="space-y-6">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Store Overview & Control Center
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Current sales, order processing status, and inventory insights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/shop"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-primary text-white hover:bg-primary-hover shadow-sm transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Live Catalog</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Metric Cards */}
      <DashboardCard />

      {/* Quick Navigation Cards: 5 Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <Link
          to="/admin-dashboard/products"
          className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-primary/20">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
              Products / Inventory
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Manage stock & prices</p>
          </div>
        </Link>

        <Link
          to="/admin-dashboard/orders"
          className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-primary/20">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
              Orders Management
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Fulfillment & Invoices</p>
          </div>
        </Link>

        <Link
          to="/admin-dashboard/customers"
          className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-primary/20">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
              Customers
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Accounts & Loyalty</p>
          </div>
        </Link>

        <Link
          to="/admin-dashboard/categories"
          className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-primary/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
              Categories & Brands
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Manage categories & brands</p>
          </div>
        </Link>

        <Link
          to="/admin-dashboard/settings"
          className="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-primary/20">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
              Store Settings
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Shipping, fees & themes</p>
          </div>
        </Link>
      </div>

      {/* Grid: Recent Orders & Low Stock Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Orders Preview */}
        <div className="p-5 bg-white rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-primary" />
              <h2 className="text-base font-bold text-gray-900 ">
                Recent Customer Orders
              </h2>
            </div>
            <Link
              to="/admin-dashboard/orders"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              View All Orders &rarr;
            </Link>
          </div>

          <div className="divide-y divide-gray-100 ">
            {ordersLoading && <p className="py-4 text-sm text-gray-500">Loading recent orders...</p>}
            {ordersError && <p className="py-4 text-sm text-rose-600">Could not load recent orders.</p>}
            {!ordersLoading && !ordersError && recentOrders.length === 0 && (
              <p className="py-4 text-sm text-gray-500">No orders are available.</p>
            )}
            {!ordersError && recentOrders.map((order) => {
              const firstItem = order.items[0]?.productName;
              const itemSummary = firstItem
                ? `${firstItem}${order.items.length > 1 ? ` + ${order.items.length - 1} more` : ""}`
                : "No line items";

              return (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                      <span>#{order.orderNumber}</span>
                      <span className="truncate text-xs text-gray-400 font-normal">• {order.user?.name || order.recipientName}</span>
                    </p>
                    <p className="truncate text-xs text-gray-500 mt-0.5">{itemSummary}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900">
                      ৳{Number(order.total).toLocaleString()}
                    </p>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-0.5 ${ORDER_STATUS_TONES[order.status] || "bg-gray-100 text-gray-600"}`}>
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alerts Preview */}
        <div className="p-5 bg-white rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-bold text-gray-900 ">
                Low Stock & Restock Warnings
              </h2>
            </div>
            <Link
              to="/admin-dashboard/products"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Manage Inventory &rarr;
            </Link>
          </div>

          <div className="divide-y divide-gray-100 ">
            {lowStockLoading && <p className="py-4 text-sm text-gray-500">Loading low-stock products...</p>}
            {lowStockError && <p className="py-4 text-sm text-rose-600">Could not load inventory warnings.</p>}
            {!lowStockLoading && !lowStockError && lowStockProducts.length === 0 && (
              <p className="py-4 text-sm text-gray-500">No low-stock products found.</p>
            )}
            {!lowStockError && lowStockProducts.map((product) => (
              <div key={product.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-500">
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 truncate">
                    <p className="font-semibold text-gray-900 truncate">{product.name}</p>
                    <p className="text-xs text-gray-400">
                      {product.sku || "No SKU"} • ৳{Number(product.salePrice ?? product.price).toLocaleString()}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200/50">
                  {product.stock} in stock
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operations Notice Card */}
      <div className="w-full rounded-2xl p-5 bg-primary-light/60 border border-primary/20 space-y-2">
        <h2 className="text-primary font-semibold text-base sm:text-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-primary shrink-0" />
          Daily Order & Fulfillment Notice
        </h2>

        <p className="text-sm text-gray-700 leading-relaxed">
          Pending orders received before 2:00 PM must be packed and assigned for courier delivery today.
          Stock updates made in the inventory manager immediately synchronize with the customer storefront.
        </p>

        <div className="pt-2 flex items-center gap-3">
          <Link
            to="/admin-dashboard/settings"
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            Configure Store Defaults & Shipping Policies &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
