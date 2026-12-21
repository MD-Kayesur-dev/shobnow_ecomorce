import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { User, TAuth } from "@/redux/types/auth.type";
import { AppRootState } from "@/redux/store";

const ACCESS_TOKEN_COOKIE_NAMES = ["accessToken", "access_token", "token"] as const;

export const getAccessTokenFromCookie = (): string | undefined => {
  if (typeof window === "undefined") return undefined;
  for (const name of ACCESS_TOKEN_COOKIE_NAMES) {
    const value = Cookies.get(name)?.trim();
    if (value) return value;
  }
  return undefined;
};

export const setAccessTokenCookie = (token: string): void => {
  if (typeof window === "undefined" || !token) return;
  Cookies.set("accessToken", token, {
    sameSite: "lax",
    path: "/",
    secure: window.location.protocol === "https:",
  });
};

export const clearAccessTokenCookies = (): void => {
  if (typeof window === "undefined") return;
  for (const name of ACCESS_TOKEN_COOKIE_NAMES) {
    Cookies.remove(name, { path: "/" });
    Cookies.remove(name);
  }
};

const initialState: TAuth = {
  user: null,
  token: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isInitialized = true;
      setAccessTokenCookie(action.payload.token);
    },
    finishAuthInitialization: (state) => {
      state.isInitialized = true;
    },
    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.isInitialized = true;
      clearAccessTokenCookies();
    },
  },
});

export const { setUser, logOut, finishAuthInitialization } = authSlice.actions;
export default authSlice.reducer;

export const useCurrentToken = (state: AppRootState) => state.auth.token;
export const useCurrentUser = (state: AppRootState) => state.auth.user;
