import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import shobNowLogo from "@/assets/Logo/shobnow-logo.png";
import {
  BAG_FLIGHT_DURATION_MS,
  BAG_TO_CART_DELAY_MS,
  BAG_TO_CART_DURATION_MS,
  subscribeCartBagAnimation,
  type CartBagDropDetail,
} from "@/utils/cartBagAnimation";

type BagPhase = "idle" | "open" | "bouncing" | "toCart";

function getCartIconTarget(viewport: { width: number; height: number }) {
  if (typeof document !== "undefined") {
    const candidates = document.querySelectorAll<HTMLElement>('[data-shobnow-cart-target="true"]');
    for (const candidate of candidates) {
      const iconEl = candidate.querySelector("svg") ?? candidate;
      const rect = iconEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }
    }
  }
  return {
    x: viewport.width - 48,
    y: 32,
  };
}

export function ShobNowBagOverlay() {
  const [viewport, setViewport] = useState(() =>
    typeof window !== "undefined"
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 },
  );
  const [bagVisible, setBagVisible] = useState(false);
  const [bagPhase, setBagPhase] = useState<BagPhase>("idle");
  const [cartTarget, setCartTarget] = useState({ x: 1200, y: 32 });
  const [activeDrops, setActiveDrops] = useState<CartBagDropDetail[]>([]);

  const toCartTimerRef = useRef<number | null>(null);
  const hideBagTimerRef = useRef<number | null>(null);
  const clearDropsTimerRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const dropTimersRef = useRef<number[]>([]);
  const viewportRef = useRef(viewport);

  useEffect(() => {
    viewportRef.current = viewport;
  }, [viewport]);

  useEffect(() => {
    const syncViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    const clearScheduledExit = () => {
      if (toCartTimerRef.current !== null) {
        window.clearTimeout(toCartTimerRef.current);
        toCartTimerRef.current = null;
      }
      if (hideBagTimerRef.current !== null) {
        window.clearTimeout(hideBagTimerRef.current);
        hideBagTimerRef.current = null;
      }
      if (clearDropsTimerRef.current !== null) {
        window.clearTimeout(clearDropsTimerRef.current);
        clearDropsTimerRef.current = null;
      }
    };

    const unsubscribe = subscribeCartBagAnimation((drop) => {
      clearScheduledExit();

      setBagVisible(true);
      setBagPhase("open");
      setActiveDrops((prev) => [...prev, drop]);

      const landTimer = window.setTimeout(() => {
        setActiveDrops((prev) =>
          prev.map((item) =>
            item.id === drop.id ? { ...item, landed: true } : item,
          ),
        );
        setBagPhase("bouncing");

        if (bounceTimerRef.current !== null) {
          window.clearTimeout(bounceTimerRef.current);
        }
        bounceTimerRef.current = window.setTimeout(() => {
          setBagPhase((current) => (current === "bouncing" ? "open" : current));
        }, 280);
      }, BAG_FLIGHT_DURATION_MS);

      dropTimersRef.current.push(landTimer);

      toCartTimerRef.current = window.setTimeout(() => {
        setCartTarget(getCartIconTarget(viewportRef.current));
        setBagPhase("toCart");

        hideBagTimerRef.current = window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent("shobnow:bag-landed"));
          setBagVisible(false);
          clearDropsTimerRef.current = window.setTimeout(() => {
            setBagPhase("idle");
            setActiveDrops([]);
          }, 160);
        }, BAG_TO_CART_DURATION_MS);
      }, BAG_TO_CART_DELAY_MS);
    });

    return () => {
      unsubscribe();
      clearScheduledExit();
      if (bounceTimerRef.current !== null) window.clearTimeout(bounceTimerRef.current);
      dropTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      dropTimersRef.current = [];
    };
  }, []);

  const landedItems = activeDrops.filter((d) => d.landed);
  const flyingItems = activeDrops.filter((d) => !d.landed);

  const bagWidth = Math.min(250, viewport.width * 0.56);
  const bagHeight = bagWidth * 1.04;
  const bagLeft = (viewport.width - bagWidth) / 2;
  const bagBottom = Math.max(28, viewport.height * 0.06);
  const bagTop = viewport.height - bagBottom - bagHeight;

  const mouthCenterX = bagLeft + bagWidth * (119 / 260);
  const mouthLipY = bagTop + bagHeight * (78 / 270);

  const toCartDx = cartTarget.x - (bagLeft + bagWidth / 2);
  const toCartDy = cartTarget.y - (bagTop + bagHeight / 2);

  const bagAnimate =
    bagPhase === "toCart"
      ? {
          x: [0, toCartDx * 0.45, toCartDx],
          y: [0, toCartDy * 0.5 - 36, toCartDy],
          scale: [1, 0.52, 0.1],
          rotate: [0, 8, 12],
          opacity: [1, 1, 0.05],
        }
      : bagPhase === "bouncing"
        ? {
            x: 0,
            y: 10,
            scale: 1.04,
            rotate: 0,
            opacity: 1,
          }
        : {
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            opacity: 1,
          };

  const bagTransition: Transition =
    bagPhase === "toCart"
      ? {
          duration: BAG_TO_CART_DURATION_MS / 1000,
          times: [0, 0.45, 1],
          ease: ["easeOut", "easeIn"],
        }
      : {
          type: "spring",
          stiffness: 320,
          damping: 25,
        };

  return (
    <AnimatePresence>
      {bagVisible && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            pointerEvents: "none",
            overflow: "hidden",
          }}
        >
          {/* UNIFIED SHOB NOW BAG CONTAINER: Back + Landed Products + Front fly & shrink into Cart Icon together */}
          <motion.div
            key="shobnow-bag-unit"
            initial={{ x: 0, y: 260, opacity: 0, scale: 0.86, rotate: 0 }}
            animate={bagAnimate}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={bagTransition}
            style={{
              position: "fixed",
              left: bagLeft,
              top: bagTop,
              width: bagWidth,
              height: bagHeight,
              transformOrigin: "center center",
            }}
          >
            {/* LAYER 1: Bag Back & Interior + Rear Handle */}
            <svg
              viewBox="0 0 260 270"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 1,
                filter: "drop-shadow(0 30px 45px rgba(0,0,0,0.22))",
              }}
            >
              <path
                d="M92 66 C92 22, 168 22, 168 66"
                stroke="#C9C3B8"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path d="M42 64 L218 64 L228 240 L32 240 Z" fill="#D7D2C9" />
              <path d="M42 64 L64 78 L196 78 L218 64 Z" fill="#B8B1A6" />
            </svg>

            {/* LAYER 2: Landed Products tucked cleanly INSIDE the bag */}
            {landedItems.slice(-3).map((drop, index) => {
              const offsets = [0, -18, 16];
              const rotations = [-2, -7, 6];
              const offset = offsets[index % offsets.length];
              const rot = rotations[index % rotations.length];
              const tuckedWidth = bagWidth * 0.44;
              const tuckedHeight = tuckedWidth * 1.15;

              return (
                <div
                  key={`${drop.id}-inside`}
                  style={{
                    position: "absolute",
                    left: bagWidth * (119 / 260) - tuckedWidth / 2 + offset,
                    top: bagHeight * (78 / 270) - tuckedHeight * 0.34,
                    width: tuckedWidth,
                    height: tuckedHeight,
                    zIndex: 2,
                    transform: `rotate(${rot}deg)`,
                    overflow: "hidden",
                    borderRadius: 8,
                    background: "#fff4f9",
                    boxShadow: "0 6px 14px rgba(0, 0, 0, 0.16)",
                  }}
                >
                  {drop.image ? (
                    <img
                      src={drop.image}
                      alt={drop.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "grid",
                        placeItems: "center",
                        color: "#e90068",
                      }}
                    >
                      <ShoppingBag size={28} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* LAYER 3: Bag Front Face + ShobNow Logo + Front Handle */}
            <svg
              viewBox="0 0 260 270"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 3,
              }}
            >
              <path
                d="M38 78 L200 78 L208 248 L30 248 Z"
                fill="#FBF9F5"
                stroke="#DFDAD0"
                strokeWidth="1.2"
              />
              <path
                d="M200 78 L222 64 L230 232 L208 248 Z"
                fill="#EAE5DC"
                stroke="#DFDAD0"
                strokeWidth="1.2"
              />
              <path
                d="M200 78 L215 160 L208 248"
                stroke="#D6CFC4"
                strokeWidth="1"
              />
              <path
                d="M84 82 C84 36, 154 36, 154 82"
                stroke="#DCD7CD"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="84" cy="88" r="2.5" fill="#B6AFA4" />
              <circle cx="154" cy="88" r="2.5" fill="#B6AFA4" />
              <image
                href={shobNowLogo}
                x="54"
                y="132"
                width="130"
                height="62"
                preserveAspectRatio="xMidYMid meet"
              />
            </svg>
          </motion.div>

          {/* FLYING PRODUCT IN TRANSIT */}
          {flyingItems.map((drop) => {
            const targetWidth = bagWidth * 0.44;
            const targetScale = Math.max(
              0.32,
              Math.min(0.65, targetWidth / Math.max(drop.fromWidth, 1)),
            );
            const dx = mouthCenterX - (drop.fromLeft + drop.fromWidth / 2);
            const finalCenterY = mouthLipY + bagHeight * 0.04;
            const finalDy = finalCenterY - (drop.fromTop + drop.fromHeight / 2);
            const arcPeakY = Math.min(-48, finalDy - 60);

            return (
              <motion.div
                key={drop.id}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotate: 0,
                  opacity: 1,
                }}
                animate={{
                  x: [0, dx * 0.65, dx, dx],
                  y: [0, arcPeakY, finalDy - 42, finalDy],
                  scale: [1, 0.86, targetScale * 1.06, targetScale],
                  rotate: [0, dx >= 0 ? 6 : -6, dx >= 0 ? 2 : -2, -2],
                  opacity: 1,
                }}
                transition={{
                  duration: BAG_FLIGHT_DURATION_MS / 1000,
                  times: [0, 0.34, 0.72, 1],
                  ease: ["easeOut", "easeInOut", "easeIn"],
                }}
                style={{
                  position: "fixed",
                  left: drop.fromLeft,
                  top: drop.fromTop,
                  width: drop.fromWidth,
                  height: drop.fromHeight,
                  zIndex: 2,
                  transformOrigin: "center center",
                  overflow: "hidden",
                  borderRadius: 10,
                  background: "#fff4f9",
                  boxShadow: "0 18px 28px rgba(0, 0, 0, 0.2)",
                }}
              >
                {drop.image ? (
                  <img
                    src={drop.image}
                    alt={drop.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      color: "#e90068",
                    }}
                  >
                    <ShoppingBag size={36} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}

export default ShobNowBagOverlay;
