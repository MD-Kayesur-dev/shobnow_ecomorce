import { baseApi } from "@/redux/hooks/baseApi";
import { setUser } from "./authSlice";
import {
  LoginRequest,
  LoginResponse,
  ForgotPasswordRequest,
  OtpActionResponse,
  RegisterRequest,
  RegisterResponse,
  ResendOtpRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
  SessionResponse,
  User,
} from "@/redux/types/auth.type";

export interface MyProfileData {
  id: string;
  name: string | null;
  email: string | null;
  avatar: string | null;
  phoneNumber: string | null;
  role: string;
  status: string;
  createdAt: string;
}

export interface MyProfileResponse {
  success: boolean;
  message?: string;
  data: MyProfileData;
}

export interface UpdateMyProfilePayload {
  name?: string;
  phoneNumber?: string;
  avatar?: string;
  removeAvatar?: boolean;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["User"],
    }),
    refreshSession: builder.mutation<SessionResponse, void>({
      query: () => ({ url: "/auth/refresh-token", method: "POST", body: {} }),
    }),
    exchangeOAuthCode: builder.mutation<SessionResponse, { code: string }>({
      query: (body) => ({ url: "/auth/oauth/exchange", method: "POST", body }),
    }),
    logout: builder.mutation<OtpActionResponse, void>({
      query: () => ({ url: "/auth/logout", method: "POST", body: {} }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, VerifyOtpRequest>({
      query: (body) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body,
      }),
    }),
    resendOtp: builder.mutation<OtpActionResponse, ResendOtpRequest>({
      query: (body) => ({
        url: "/auth/resend-otp",
        method: "POST",
        body,
      }),
    }),
    forgotPassword: builder.mutation<OtpActionResponse, ForgotPasswordRequest>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),
    resetPassword: builder.mutation<OtpActionResponse, ResetPasswordRequest>({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),
    getMyProfile: builder.query<MyProfileResponse, void>({
      query: () => "/auth/me",
      providesTags: ["User"],
    }),
    updateMyProfile: builder.mutation<MyProfileResponse, FormData | UpdateMyProfilePayload>({
      query: (body) => ({
        url: "/auth/me",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["User"],
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const profile = result?.data;
          const authState = (getState() as { auth?: { user?: User | null; token?: string | null } }).auth;
          const token = authState?.token;
          if (profile && token) {
            const normalizedRole: User["role"] =
              String(profile.role).toLowerCase() === "admin"
                ? "admin"
                : authState?.user?.role || "user";
            dispatch(
              setUser({
                user: {
                  ...authState?.user,
                  id: profile.id,
                  name: profile.name || profile.email || "User",
                  email: profile.email || "",
                  avatar: profile.avatar ?? null,
                  role: normalizedRole,
                  phone: profile.phoneNumber ?? undefined,
                },
                token,
              }),
            );
          }
        } catch {
          // Caller handles mutation error toast
        }
      },
    }),
    changePassword: builder.mutation<OtpActionResponse, ChangePasswordRequest>({
      query: (body) => ({
        url: "/auth/change-password",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRefreshSessionMutation,
  useExchangeOAuthCodeMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useRegisterMutation,
  useResetPasswordMutation,
  useResendOtpMutation,
  useVerifyOtpMutation,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useChangePasswordMutation,
} = authApi;
