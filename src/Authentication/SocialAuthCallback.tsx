import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch } from "@/redux/hooks/redux-hook";
import { setUser } from "@/redux/features/auth/authSlice";
import { useExchangeOAuthCodeMutation } from "@/redux/features/auth/authApi";
import AuthSessionLoader from "@/components/Shared/AuthSessionLoader";

const SocialAuthCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [exchange] = useExchangeOAuthCodeMutation();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const code = params.get("code");
    if (!code) {
      toast.error("Social sign-in could not be completed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    exchange({ code })
      .unwrap()
      .then(({ data }) => {
        const user = {
          ...data.user,
          role: String(data.user.role).toLowerCase() === "admin" ? "admin" as const : "user" as const,
        };
        dispatch(setUser({ user, token: data.accessToken }));
        let destination = user.role === "admin" ? "/admin-dashboard" : "/user-dashboard";
        let state: unknown;
        try {
          const saved = JSON.parse(sessionStorage.getItem("shobnow_auth_return") || "null") as { path?: string; checkoutState?: unknown } | null;
          if (saved?.path === "/checkout") {
            destination = saved.path;
            state = saved.checkoutState;
          } else sessionStorage.removeItem("shobnow_auth_return");
        } catch { sessionStorage.removeItem("shobnow_auth_return"); }
        navigate(destination, { state, replace: true });
      })
      .catch(() => {
        toast.error("Social sign-in could not be completed. Please try again.");
        navigate("/login", { replace: true });
      });
  }, [dispatch, exchange, navigate, params]);

  return (
    <AuthSessionLoader
      message="Completing secure sign-in…"
      subtitle="Redirecting to your ShobNow account"
    />
  );
};

export default SocialAuthCallback;
