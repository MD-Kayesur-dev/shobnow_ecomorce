import { store } from "@/redux/store";
import { openCartDrawer } from "@/redux/features/cart/cartSlice";

export interface CartBagDropDetail {
  id: string;
  name: string;
  image: string;
  fromLeft: number;
  fromTop: number;
  fromWidth: number;
  fromHeight: number;
  landed: boolean;
}

export interface TriggerCartBagAnimationOptions {
  image?: string | null;
  name: string;
  sourceEl?: HTMLElement | null;
  openDrawer?: boolean;
}

type BagEventListener = (drop: CartBagDropDetail) => void;

const listeners = new Set<BagEventListener>();
let delayedDrawerTimer: number | null = null;

export const BAG_FLIGHT_DURATION_MS = 520;
export const BAG_TO_CART_DELAY_MS = 820;
export const BAG_TO_CART_DURATION_MS = 520;
export const BAG_TOTAL_ANIMATION_MS = BAG_TO_CART_DELAY_MS + BAG_TO_CART_DURATION_MS + 40;

function resolveBagImageUrl(value?: string | null): string {
  const raw = value?.trim() || "";
  if (!raw) return "";
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  const normalized = raw.replace(/\\/g, "/");
  if (normalized.startsWith("/uploads/") || normalized.startsWith("uploads/")) {
    const apiOrigin = (import.meta.env.VITE_API_ENDPOINT || "http://localhost:4001/api/v1").replace(/\/api\/v\d+\/?$/, "");
    return `${apiOrigin}${normalized.startsWith("/") ? "" : "/"}${normalized}`;
  }
  return normalized;
}

export function subscribeCartBagAnimation(listener: BagEventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function findProductSourceElement(triggerEl?: HTMLElement | null): HTMLElement | null {
  if (!triggerEl) return null;
  const card = triggerEl.closest("article, .sn-product-card, .sn-ai-look-card, .group");
  const cardImg = card?.querySelector("img");
  if (cardImg instanceof HTMLElement) {
    const rect = cardImg.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return cardImg;
  }
  return triggerEl;
}

function scheduleCartDrawerOpen(delayMs: number) {
  if (delayedDrawerTimer !== null) {
    window.clearTimeout(delayedDrawerTimer);
  }
  delayedDrawerTimer = window.setTimeout(() => {
    delayedDrawerTimer = null;
    store.dispatch(openCartDrawer());
  }, delayMs);
}

export function triggerCartBagAnimation({
  image,
  name,
  sourceEl,
  openDrawer = false,
}: TriggerCartBagAnimationOptions) {
  if (typeof window === "undefined") return;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || listeners.size === 0) {
    window.dispatchEvent(new CustomEvent("shobnow:bag-landed"));
    if (openDrawer) {
      store.dispatch(openCartDrawer());
    }
    return;
  }

  const rect = sourceEl?.getBoundingClientRect();
  const hasValidRect = Boolean(rect && rect.width > 0 && rect.height > 0);
  const fromWidth = hasValidRect ? Math.min(180, Math.max(72, rect!.width)) : 120;
  const fromHeight = hasValidRect ? Math.min(200, Math.max(72, rect!.height)) : 140;
  const fromLeft = hasValidRect
    ? rect!.left + (rect!.width - fromWidth) / 2
    : window.innerWidth * 0.5 - fromWidth / 2;
  const fromTop = hasValidRect
    ? rect!.top + (rect!.height - fromHeight) / 2
    : window.innerHeight * 0.35;

  const drop: CartBagDropDetail = {
    id: `bag-drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    image: resolveBagImageUrl(image),
    fromLeft,
    fromTop,
    fromWidth,
    fromHeight,
    landed: false,
  };

  listeners.forEach((listener) => listener(drop));

  if (openDrawer) {
    scheduleCartDrawerOpen(BAG_TOTAL_ANIMATION_MS);
  } else if (delayedDrawerTimer !== null) {
    window.clearTimeout(delayedDrawerTimer);
    delayedDrawerTimer = null;
  }
}
