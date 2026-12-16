// src/routes/AdminRoute.tsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ReactNode } from "react";
import { AppRootState } from "@/redux/store";
import AuthSessionLoader from "@/components/Shared/AuthSessionLoader";

type AdminRouteProps = {
  children: ReactNode;
};

const AdminRoute = ({ children }: AdminRouteProps) => {
  const user = useSelector((state: AppRootState) => state.auth.user);
  const isInitialized = useSelector((state: AppRootState) => state.auth.isInitialized);

  if (!isInitialized) return <AuthSessionLoader />;

  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
