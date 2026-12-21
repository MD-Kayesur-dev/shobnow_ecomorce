import shobNowLogo from "@/assets/Logo/shobnow-logo.png";

interface AuthSessionLoaderProps {
  message?: string;
  subtitle?: string;
}

/**
 * Full-screen ShobNow-branded session loader shown while restoring auth state or completing OAuth.
 */
const AuthSessionLoader = ({
  message = "Restoring your secure session…",
}: AuthSessionLoaderProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className="auth-session-loading relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-transparent px-4 py-8 text-gray-800 dark:text-gray-100"
    >
      {/* Moving ShobNow Orbit Spinner + Circle Logo */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="shobnow-orbit-ring absolute inset-0 rounded-full" />
        <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[#F6E7ED] bg-white p-2.5 shadow-sm dark:border-[#A20E4C]/30 dark:bg-[#161E2E]">
          <img
            src={shobNowLogo}
            alt="ShobNow"
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default AuthSessionLoader;
