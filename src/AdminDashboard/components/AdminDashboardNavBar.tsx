// src/components/AdminDashboard/Shared/AdminDashboardNavBar.tsx
import { useEffect, useState } from "react";
import { Menu, Settings, ShieldCheck, LogOut, KeyRound, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { useGetMyProfileQuery, useLogoutMutation } from "@/redux/features/auth/authApi";
import { logOut, useCurrentUser } from "@/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks/redux-hook";
import { getImageUrl } from "@/utils/imageUrl";

export interface NavbarProps {
  onMobileMenuToggle: () => void;
  notificationCount?: number;
  userName?: string;
  isSidebarOpen: boolean;
}

const AdminDashboardNavBar: React.FC<NavbarProps> = ({
  onMobileMenuToggle,
  userName = "Admin User",
  isSidebarOpen,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(useCurrentUser);
  const { data: profileResponse } = useGetMyProfileQuery(undefined, { skip: !user });
  const [logout] = useLogoutMutation();
  const [avatarError, setAvatarError] = useState(false);

  const displayName = profileResponse?.data?.name || user?.name || userName;
  const rawAvatar = profileResponse?.data?.avatar ?? user?.avatar;
  const avatarSrc = rawAvatar ? getImageUrl(rawAvatar) : "";

  useEffect(() => {
    setAvatarError(false);
  }, [avatarSrc]);

  const handleSignOut = async () => {
    try { await logout().unwrap(); } catch { /* Clear local state even if the API is unavailable. */ }
    dispatch(logOut());
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-dashboard-navbar border-b border-pink-100 transition-colors">
      <header
        className={`flex items-center justify-between h-16 px-4 md:px-8 ${
          isSidebarOpen ? "max-w-[1400px] mx-auto" : ""
        }`}
      >
        {/* Left Section: Mobile Menu + Title */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 pr-2">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden shrink-0 text-gray-700 hover:text-primary cursor-pointer"
            onClick={onMobileMenuToggle}
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </Button>

          <div className="flex min-w-0 flex-col leading-tight">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Admin Portal
            </span>
            <span className="truncate text-sm md:text-base font-semibold text-gray-900">
              Hello, {displayName}
            </span>
          </div>
        </div>

        {/* Right Section: User Profile */}
        <div className="flex shrink-0 items-center space-x-2 sm:space-x-4">
          {/* User Menu Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Admin profile menu"
                className="rounded-full bg-primary-light/70 text-primary ring-2 ring-primary/20 hover:bg-primary-light hover:ring-primary/50 transition-all cursor-pointer p-0 w-9 h-9 overflow-hidden"
              >
                {avatarSrc && !avatarError ? (
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    onError={() => setAvatarError(true)}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="admin-dashboard-menu w-56 bg-white text-gray-800 shadow-xl rounded-2xl border border-gray-200 p-1.5"
            >
              <div className="px-3 py-2 border-b border-gray-100 mb-1">
                <p className="text-xs font-bold text-gray-900 ">{displayName}</p>
                <p className="text-[11px] text-gray-500">Super Administrator</p>
              </div>

              <Link to="/admin-dashboard/settings">
                <DropdownMenuItem className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-primary-light hover:text-primary cursor-pointer transition-colors">
                  <Settings className="w-4 h-4 text-primary" />
                  <span>Settings</span>
                </DropdownMenuItem>
              </Link>

              <Link to="/admin-dashboard/settings#security-password-section">
                <DropdownMenuItem className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-primary-light hover:text-primary cursor-pointer transition-colors">
                  <KeyRound className="w-4 h-4 text-primary" />
                  <span>Change Password</span>
                </DropdownMenuItem>
              </Link>

              <Link to="/privacy-policy">
                <DropdownMenuItem className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-primary-light hover:text-primary cursor-pointer transition-colors">
                  <ShieldCheck className="w-4 h-4 text-gray-500" />
                  <span>Privacy Policy</span>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuSeparator className="my-1 bg-gray-100 " />

              <DropdownMenuItem onSelect={handleSignOut} className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </div>
  );
};

export default AdminDashboardNavBar;
