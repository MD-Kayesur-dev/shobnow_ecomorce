import { useState, type FormEvent } from "react";
import {
  Settings,
  Truck,
  CreditCard,
  Store,
  Check,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useChangePasswordMutation } from "@/redux/features/auth/authApi";
import {
  useGetDeliveryConfigQuery,
  useGetPaymentMethodsQuery,
} from "@/redux/features/storefront/storefrontApi";

const formatCurrency = (amount: number) => `৳${amount.toLocaleString()}`;

const SettingsPage = () => {
  const {
    data: deliveryResponse,
    isLoading: deliveryLoading,
    isError: deliveryError,
  } = useGetDeliveryConfigQuery();
  const {
    data: paymentResponse,
    isLoading: paymentsLoading,
    isError: paymentsError,
  } = useGetPaymentMethodsQuery();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const deliveryConfig = deliveryResponse?.data;
  const paymentMethods = paymentResponse?.data || [];
  const [adminCurrentPassword, setAdminCurrentPassword] = useState("");
  const [adminNewPassword, setAdminNewPassword] = useState("");
  const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
  const [showAdminCurrentPassword, setShowAdminCurrentPassword] = useState(false);
  const [showAdminNewPassword, setShowAdminNewPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);
  const [adminPasswordSuccess, setAdminPasswordSuccess] = useState(false);
  const [adminPasswordError, setAdminPasswordError] = useState("");

  const handleAdminPasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    setAdminPasswordError("");
    setAdminPasswordSuccess(false);

    if (!adminCurrentPassword) {
      setAdminPasswordError("Please enter your current admin password.");
      return;
    }
    if (adminNewPassword.length < 8) {
      setAdminPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (adminNewPassword !== adminConfirmPassword) {
      setAdminPasswordError("New password and confirmation do not match.");
      return;
    }
    if (adminNewPassword === adminCurrentPassword) {
      setAdminPasswordError("New password cannot be the same as your current password.");
      return;
    }

    try {
      const response = await changePassword({
        oldPassword: adminCurrentPassword,
        newPassword: adminNewPassword,
      }).unwrap();
      setAdminPasswordSuccess(true);
      setAdminCurrentPassword("");
      setAdminNewPassword("");
      setAdminConfirmPassword("");
      toast.success(response.message || "Admin password updated successfully.");
    } catch (error) {
      const message = (error as { data?: { message?: string | string[] } })?.data?.message;
      const errorText = Array.isArray(message)
        ? message.join(" ")
        : message || "Could not update the password. Please try again.";
      setAdminPasswordError(errorText);
      toast.error(errorText);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          <Settings className="h-7 w-7 text-primary" />
          Store Settings & Configuration
        </h1>
        <p className="text-sm text-gray-500">
          Live delivery and payment configuration, plus administrator password security.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
          <Store className="h-5 w-5 text-primary" />
          Store Details
        </h2>
        <p className="text-sm text-gray-600">
          Store identity and support contact settings are not provided by the current backend API, so this page does not display placeholder values or report unsaved changes as saved.
        </p>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
          <Truck className="h-5 w-5 text-primary" />
          Current Delivery Configuration
        </h2>
        {deliveryLoading && <p className="text-sm text-gray-500">Loading delivery configuration...</p>}
        {deliveryError && <p role="alert" className="text-sm text-rose-600">Could not load delivery configuration.</p>}
        {!deliveryLoading && !deliveryError && deliveryConfig && (
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-500">Inside Dhaka fee</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{formatCurrency(deliveryConfig.deliveryFees.inside)}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-500">Outside Dhaka fee</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{formatCurrency(deliveryConfig.deliveryFees.outside)}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-500">Free delivery threshold</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{formatCurrency(deliveryConfig.freeDeliveryThreshold)}</p>
            </div>
          </div>
        )}
        {!deliveryLoading && !deliveryError && !deliveryConfig && (
          <p role="alert" className="text-sm text-rose-600">Delivery configuration is unavailable.</p>
        )}
        <p className="text-xs text-gray-500">These values are read from the backend. The current API does not provide an admin update operation.</p>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
          <CreditCard className="h-5 w-5 text-primary" />
          Configured Payment Methods
        </h2>
        {paymentsLoading && <p className="text-sm text-gray-500">Loading payment methods...</p>}
        {paymentsError && <p role="alert" className="text-sm text-rose-600">Could not load configured payment methods.</p>}
        {!paymentsLoading && !paymentsError && paymentMethods.length === 0 && (
          <p className="text-sm text-gray-500">No payment methods are currently configured.</p>
        )}
        {!paymentsError && paymentMethods.length > 0 && (
          <div className="divide-y divide-gray-100">
            {paymentMethods.map((method) => (
              <div key={method.method} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-semibold text-gray-900">{method.methodName}</span>
                <span className="break-all text-xs text-gray-500">
                  {method.destination || "No payment destination required"}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-500">Availability and destinations come from the backend checkout configuration; they cannot be changed through the current admin API.</p>
      </section>

      <form
        id="security-password-section"
        onSubmit={handleAdminPasswordChange}
        className="space-y-5 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 pb-3 sm:flex-row sm:items-center">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
            <KeyRound className="h-5 w-5 text-primary" />
            Admin Security & Change Password
          </h2>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-500">
            <ShieldCheck className="inline h-3.5 w-3.5 text-emerald-500" />
            Super Admin Access Protection
          </span>
        </div>

        {adminPasswordError && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{adminPasswordError}</span>
          </div>
        )}

        {adminPasswordSuccess && (
          <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Admin password updated successfully.</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">Current Admin Password</label>
            <div className="relative">
              <input
                type={showAdminCurrentPassword ? "text" : "password"}
                value={adminCurrentPassword}
                onChange={(event) => {
                  setAdminCurrentPassword(event.target.value);
                  setAdminPasswordError("");
                  setAdminPasswordSuccess(false);
                }}
                autoComplete="current-password"
                placeholder="Current password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 pr-10 text-xs text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowAdminCurrentPassword(!showAdminCurrentPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition-colors hover:text-primary"
                aria-label={showAdminCurrentPassword ? "Hide password" : "Show password"}
              >
                {showAdminCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">New Admin Password</label>
            <div className="relative">
              <input
                type={showAdminNewPassword ? "text" : "password"}
                value={adminNewPassword}
                onChange={(event) => {
                  setAdminNewPassword(event.target.value);
                  setAdminPasswordError("");
                  setAdminPasswordSuccess(false);
                }}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 pr-10 text-xs text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowAdminNewPassword(!showAdminNewPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition-colors hover:text-primary"
                aria-label={showAdminNewPassword ? "Hide password" : "Show password"}
              >
                {showAdminNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">Confirm New Password</label>
            <div className="relative">
              <input
                type={showAdminConfirmPassword ? "text" : "password"}
                value={adminConfirmPassword}
                onChange={(event) => {
                  setAdminConfirmPassword(event.target.value);
                  setAdminPasswordError("");
                  setAdminPasswordSuccess(false);
                }}
                autoComplete="new-password"
                placeholder="Re-type new password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 pr-10 text-xs text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowAdminConfirmPassword(!showAdminConfirmPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition-colors hover:text-primary"
                aria-label={showAdminConfirmPassword ? "Hide password" : "Show password"}
              >
                {showAdminConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-gray-400">
            Your current password is verified by the backend before the update is accepted.
          </p>
          <button
            type="submit"
            disabled={isChangingPassword}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-2.5 text-xs font-bold text-amber-800 shadow-xs transition-all hover:bg-amber-600 hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{isChangingPassword ? "Updating..." : "Update Admin Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
