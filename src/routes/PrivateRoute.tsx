// src/routes/PrivateRoute.tsx
import { Navigate, useLocation } from "react-router-dom";
import { ReactNode } from "react";
import { useAppSelector } from "@/redux/hooks/redux-hook";
import AuthSessionLoader from "@/components/Shared/AuthSessionLoader";

const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const { token, isInitialized } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!isInitialized) return <AuthSessionLoader />;
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
