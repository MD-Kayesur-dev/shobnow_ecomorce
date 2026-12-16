import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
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
  Camera,
  LoaderCircle,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  useChangePasswordMutation,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} from "@/redux/features/auth/authApi";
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
  const { data: profileResponse } = useGetMyProfileQuery();
  const profile = profileResponse?.data;
  const [updateMyProfile, { isLoading: isUpdatingProfile }] = useUpdateMyProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const [adminName, setAdminName] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAdminName(profile?.name || "");
    setAdminPhone(profile?.phoneNumber || "");
    setAvatarFile(null);
    setRemoveAvatar(false);
  }, [profile]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile]);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile photo must be 5MB or smaller.");
      event.target.value = "";
      return;
    }
    setAvatarFile(file);
    setRemoveAvatar(false);
  };

  const handleProfileSave = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = adminName.trim();
    const trimmedPhone = adminPhone.trim();
    if (trimmedName.length < 2) {
      toast.error("Admin name must be at least 2 characters.");
      return;
    }
    if (trimmedPhone && (trimmedPhone.length < 6 || trimmedPhone.length > 20)) {
      toast.error("Mobile phone must be between 6 and 20 characters.");
      return;
    }
    const formData = new FormData();
    formData.append("name", trimmedName);
    formData.append("phoneNumber", trimmedPhone);
    if (avatarFile) {
      formData.append("avatar", avatarFile);
    } else if (removeAvatar) {
      formData.append("removeAvatar", "true");
    }
    try {
      const res = await updateMyProfile(formData).unwrap();
      setAvatarFile(null);
      setRemoveAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
      toast.success(res?.message || "Profile updated successfully");
    } catch (err: unknown) {
      const errorMessage =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to update profile";
      toast.error(Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage);
    }
  };

  const displayedAvatar = removeAvatar ? null : avatarPreview || profile?.avatar || null;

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
          Admin profile settings, live delivery and payment configuration, and password security.
        </p>
      </header>

      <form
        onSubmit={handleProfileSave}
        className="space-y-5 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs"
      >
        <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
          <UserRound className="h-5 w-5 text-primary" />
          Admin Profile & Photo
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-primary/10 text-primary">
            {displayedAvatar ? (
              <img
                src={displayedAvatar}
                alt={adminName || "Admin photo"}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-9 w-9" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-700">Profile Photo</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Camera className="h-3.5 w-3.5 text-primary" />
                {displayedAvatar ? "Change Photo" : "Upload Photo"}
              </button>
              {(avatarFile || (profile?.avatar && !removeAvatar)) && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarFile(null);
                    if (avatarInputRef.current) avatarInputRef.current.value = "";
                    setRemoveAvatar(Boolean(profile?.avatar));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-[11px] text-gray-400">JPG, PNG, WebP, or GIF up to 5MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-gray-700">
            Full Name
            <input
              value={adminName}
              onChange={(event) => setAdminName(event.target.value)}
              required
              minLength={2}
              maxLength={100}
              placeholder="Enter admin name"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-normal text-gray-900 focus:border-primary focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-gray-700">
            Email Address
            <input
              value={profile?.email || ""}
              readOnly
              className="mt-1 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-normal text-gray-500"
            />
          </label>
          <label className="text-xs font-semibold text-gray-700 sm:col-span-2">
            Mobile Phone
            <input
              value={adminPhone}
              onChange={(event) => setAdminPhone(event.target.value)}
              maxLength={20}
              placeholder="+8801XXXXXXXXX"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-normal text-gray-900 focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isUpdatingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
          >
            {isUpdatingProfile ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isUpdatingProfile ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>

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
