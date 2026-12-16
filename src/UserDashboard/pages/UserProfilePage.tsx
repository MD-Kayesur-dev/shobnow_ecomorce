import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { Camera, LoaderCircle, Lock, Mail, MapPin, Plus, Save, Trash2, UserCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useChangePasswordMutation, useGetMyProfileQuery, useUpdateMyProfileMutation } from "@/redux/features/auth/authApi";
import { useGetSavedAddressesQuery, useSaveSavedAddressMutation } from "@/redux/features/storefront/storefrontApi";

const UserProfilePage = () => {
  const { data: profileResponse, isLoading: profileLoading, isError: profileError } = useGetMyProfileQuery();
  const { data: addressResponse, isLoading: addressesLoading, isError: addressesError } = useGetSavedAddressesQuery();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [saveAddress, { isLoading: isSavingAddress }] = useSaveSavedAddressMutation();
  const profile = profileResponse?.data;
  const addresses = addressResponse?.data || [];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [updateMyProfile, { isLoading: isUpdatingProfile }] = useUpdateMyProfileMutation();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isAddressOpen, setIsAddressOpen] = useState(false);
  const [address, setAddress] = useState({ label: "Home", recipientName: "", recipientPhone: "", addressLine: "", city: "", deliveryArea: "inside" as "inside" | "outside", isDefault: true });

  useEffect(() => {
    setName(profile?.name || "");
    setEmail(profile?.email || "");
    setPhone(profile?.phoneNumber || "");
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

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (trimmedName.length < 2) {
      toast.error("Full name must be at least 2 characters.");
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
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(res?.message || "Profile updated successfully");
    } catch (err: unknown) {
      const errorMessage =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to update profile";
      toast.error(Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage);
    }
  };

  const displayedAvatar = removeAvatar ? null : avatarPreview || profile?.avatar || null;

  useEffect(() => {
    if (!address.recipientName && profile?.name) setAddress((current) => ({ ...current, recipientName: profile.name || "", recipientPhone: profile.phoneNumber || "" }));
  }, [profile, address.recipientName]);

  const handlePasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    try {
      await changePassword({ oldPassword, newPassword }).unwrap();
      toast.success("Password updated successfully");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      const message = typeof error === "object" && error && "data" in error ? String((error as { data?: { message?: string } }).data?.message || "") : "";
      toast.error(message || "Could not update password");
    }
  };

  const handleAddressSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await saveAddress(address).unwrap();
      toast.success("Address saved");
      setAddress((current) => ({ ...current, addressLine: "", city: "" }));
      setIsAddressOpen(false);
    } catch {
      toast.error("Could not save address");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2.5">
          <UserCheck className="w-7 h-7 text-primary" /> Profile & Delivery Addresses
        </h1>
      </div>

      {profileLoading ? (
        <div className="p-8 text-center text-gray-500"><LoaderCircle className="mx-auto mb-2 h-6 w-6 animate-spin" />Loading profile...</div>
      ) : profileError ? (
        <div className="p-8 text-center text-red-600 rounded-2xl border border-red-200">Could not load profile.</div>
      ) : (
        <form onSubmit={handleSaveProfile} className="p-6 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800 space-y-5">
          <h2 className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3 font-bold"><Mail className="h-4 w-4 text-primary" /> Personal Information</h2>

          <div className="flex flex-wrap items-center gap-4">
            <div className="h-20 w-20 shrink-0 rounded-2xl border border-gray-200 dark:border-gray-700 bg-primary/10 overflow-hidden flex items-center justify-center text-primary">
              {displayedAvatar ? (
                <img src={displayedAvatar} alt={name || "Profile photo"} className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-9 w-9" />
              )}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Profile Photo</p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Camera className="h-3.5 w-3.5 text-primary" />
                  {displayedAvatar ? "Change Photo" : "Upload Photo"}
                </button>
                {(avatarFile || (profile?.avatar && !removeAvatar)) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                      setRemoveAvatar(Boolean(profile?.avatar));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-gray-400">JPG, PNG, WebP, or GIF up to 5MB.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Full Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={100}
                placeholder="Enter your full name"
                className="mt-1 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm font-normal focus:border-primary focus:outline-none"
              />
            </label>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Email Address
              <input
                value={email}
                readOnly
                className="mt-1 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-500 px-3.5 py-2.5 text-sm font-normal cursor-not-allowed"
              />
            </label>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 sm:col-span-2">
              Mobile Phone
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={20}
                placeholder="+8801XXXXXXXXX"
                className="mt-1 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm font-normal focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
            >
              {isUpdatingProfile ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isUpdatingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}

      <form onSubmit={handlePasswordChange} className="p-4 sm:p-6 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800 space-y-4">
        <h2 className="flex items-center gap-2 border-b pb-3 font-bold"><Lock className="h-4 w-4 text-primary" /> Change Password</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input type="password" required value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} placeholder="Current password" className="rounded-xl border px-3.5 py-2.5 text-sm" />
          <input type="password" required minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="New password" className="rounded-xl border px-3.5 py-2.5 text-sm" />
          <input type="password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm password" className="rounded-xl border px-3.5 py-2.5 text-sm" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={isChangingPassword} className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white disabled:opacity-60">
            {isChangingPassword ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Update Password
          </button>
        </div>
      </form>

      <div className="p-4 sm:p-6 bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <h2 className="flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-primary" /> Saved Delivery Addresses</h2>
          <button type="button" onClick={() => setIsAddressOpen(true)} className="flex items-center gap-1 rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-bold text-primary"><Plus className="h-3.5 w-3.5" /> Add</button>
        </div>
        {addressesLoading ? (
          <div className="text-center text-sm text-gray-500">Loading addresses...</div>
        ) : addressesError ? (
          <div className="text-center text-sm text-red-600">Could not load addresses.</div>
        ) : addresses.length === 0 ? (
          <p className="text-sm text-gray-500">No saved delivery addresses.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addressItem) => (
              <article key={addressItem.id} className={`rounded-xl border p-4 ${addressItem.isDefault ? "border-primary bg-pink-50/30" : "border-gray-200"}`}>
                <strong className="text-xs uppercase">{addressItem.label}</strong>
                {addressItem.recipientName && <p className="mt-2 font-bold">{addressItem.recipientName}</p>}
                <p className="mt-1 text-xs text-gray-600">{addressItem.addressLine}, {addressItem.city}</p>
                {addressItem.recipientPhone && <p className="mt-1 text-xs text-gray-500">{addressItem.recipientPhone}</p>}
                {addressItem.isDefault && <span className="mt-3 block text-xs font-bold text-primary">Primary Address</span>}
              </article>
            ))}
          </div>
        )}
      </div>

      {isAddressOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-4">
          <form onSubmit={handleAddressSubmit} className="my-auto max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 text-xs">
            <h3 className="text-lg font-bold">Add Delivery Address</h3>
            <input required minLength={5} value={address.addressLine} onChange={(event) => setAddress({ ...address, addressLine: event.target.value })} placeholder="Address" className="w-full rounded-xl border px-3 py-2.5" />
            <input required minLength={2} value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} placeholder="City" className="w-full rounded-xl border px-3 py-2.5" />
            <input value={address.recipientName} onChange={(event) => setAddress({ ...address, recipientName: event.target.value })} placeholder="Recipient name" className="w-full rounded-xl border px-3 py-2.5" />
            <input value={address.recipientPhone} onChange={(event) => setAddress({ ...address, recipientPhone: event.target.value })} placeholder="Recipient phone" className="w-full rounded-xl border px-3 py-2.5" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsAddressOpen(false)} className="rounded-xl border px-4 py-2">Cancel</button>
              <button type="submit" disabled={isSavingAddress} className="rounded-xl bg-primary px-4 py-2 font-bold text-white">{isSavingAddress ? "Saving..." : "Save Address"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
