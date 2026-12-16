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
      className="auth-session-loading relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#FDFBF9] px-4 py-8 text-gray-800 dark:bg-[#090D14] dark:text-gray-100"
    >
      {/* Subtle branded ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#FEEAF1] opacity-80 blur-3xl dark:bg-[#A20E4C]/20"
      />

      <div className="relative flex w-full max-w-sm flex-col items-center rounded-3xl border border-[#F6E7ED] bg-white/95 px-6 py-8 text-center shadow-[0_20px_55px_rgba(162,14,76,0.10)] backdrop-blur-md dark:border-[#A20E4C]/30 dark:bg-[#111723]/95">
        {/* Moving ShobNow Orbit Spinner + Logo */}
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

        {/* <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#F6E7ED] bg-[#FEEAF1] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A20E4C] dark:border-[#A20E4C]/40 dark:bg-[#A20E4C]/20 dark:text-pink-200">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A20E4C] dark:bg-pink-300" />
          ShobNow Security
        </span>

        <p className="mt-3 text-sm font-bold tracking-tight text-gray-900 sm:text-base dark:text-white">
          {message}
        </p>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {subtitle}
        </p> */}

        {/* Moving progress bar */}
        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#FEEAF1] dark:bg-[#1F2937]">
          <div className="shobnow-progress-bar h-full w-1/2 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default AuthSessionLoader;
