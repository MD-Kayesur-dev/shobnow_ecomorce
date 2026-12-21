import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { useGetStoreProductsQuery } from "@/redux/features/storefront/storefrontApi";
import { getImageUrl } from "@/utils/imageUrl";

interface CarouselItem {
  id: string;
  title: string;
  price: string;
  image: string;
  thumb: string;
  link: string;
}

export const FeaturedProductsCarousel: React.FC = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [deckWidth, setDeckWidth] = useState<number>(1120);

  const { data: saleRes, isLoading: isSaleLoading } = useGetStoreProductsQuery({
    limit: 10,
    onSale: true,
  });
  const saleCount = saleRes?.data?.length ?? 0;

  // Fallback query ensures at least 5 distinct products are available for the 5-card circular fan.
  const { data: allRes, isLoading: isAllLoading } = useGetStoreProductsQuery(
    { limit: 10, sort: "popularity" },
    { skip: isSaleLoading || saleCount >= 5 },
  );

  const liveItems: CarouselItem[] = useMemo(() => {
    const merged = [...(saleRes?.data ?? [])];
    const seenIds = new Set(merged.map((item) => item.id));
    for (const item of allRes?.data ?? []) {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        merged.push(item);
      }
    }
    return merged.slice(0, 10).map((sp) => ({
      id: sp.id,
      title: sp.name,
      price: `৳${Number(sp.salePrice || sp.price).toLocaleString()}`,
      image: getImageUrl(sp.media?.[0]?.imageUrl),
      thumb: getImageUrl(sp.media?.[0]?.thumbnailUrl || sp.media?.[0]?.imageUrl),
      link: `/product/${sp.slug}`,
    }));
  }, [saleRes?.data, allRes?.data]);

  const total = liveItems.length;
  const isLoading = isSaleLoading || (saleCount < 5 && isAllLoading);

  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  useEffect(() => {
    const el = deckRef.current;
    if (!el) return;
    const updateWidth = () => setDeckWidth(el.clientWidth || 1120);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  };

  // Cyclic offset distance between any item and current active index
  const getCyclicOffset = (index: number, active: number, len: number) => {
    let diff = (index - active) % len;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  };

  // Responsive circular-fan geometry so all 5 cards form a curved circular arc across desktop, tablet, and mobile.
  const fanLayout = useMemo(() => {
    if (deckWidth < 520) {
      return {
        cardW: 118,
        cardH: 196,
        stageH: 290,
        x1: 54,
        y1: 12,
        x2: 100,
        y2: 40,
        angleStep: 9.5,
      };
    }
    if (deckWidth < 860) {
      return {
        cardW: 186,
        cardH: 292,
        stageH: 410,
        x1: 132,
        y1: 18,
        x2: 248,
        y2: 58,
        angleStep: 10,
      };
    }
    return {
      cardW: 256,
      cardH: 396,
      stageH: 540,
      x1: 198,
      y1: 22,
      x2: 374,
      y2: 72,
      angleStep: 10.5,
    };
  }, [deckWidth]);

  if (!isLoading && liveItems.length === 0) {
    return (
      <section className="w-full bg-[#F6E7ED] dark:bg-[#0E131F] py-16 sm:py-20 overflow-hidden select-none transition-colors duration-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 text-center">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-[42px] font-faustina font-bold text-black dark:text-white tracking-tight leading-tight">
              Featured Products
            </h2>
          </div>
          <div className="py-16 border border-dashed border-pink-300 dark:border-gray-800 rounded-2xl max-w-xl mx-auto bg-pink-50/50 dark:bg-gray-900/30">
            <p className="text-gray-500 dark:text-gray-400 font-inter text-base font-medium">
              No featured products available
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative z-0 isolate w-full bg-[#F6E7ED] dark:bg-[#0E131F] py-14 sm:py-20 overflow-hidden select-none transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-2 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-[42px] font-faustina font-bold text-black dark:text-white tracking-tight leading-tight">
            Featured Products
          </h2>
        </div>

        {/* 5-Card Circular Fan Carousel Container */}
        <div
          ref={deckRef}
          className="relative z-0 isolate flex items-center justify-center w-full"
          style={{ height: `${fanLayout.stageH}px` }}
        >
          {/* Left Navigation Arrow */}
          {total > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-1 sm:left-3 md:left-6 z-[1000] w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#C9005B] text-white flex items-center justify-center shadow-lg hover:bg-[#A8004C] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white/20"
              aria-label="Previous Featured Product"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          {/* Circular Arc Cards Deck */}
          <div className="relative w-full h-full flex items-start justify-center pt-6 sm:pt-7">
            {liveItems.map((item, index) => {
              const diff = getCyclicOffset(index, activeIndex, total);
              const absDiff = Math.abs(diff);
              const isVisible = absDiff <= 2;

              // Circular fan arc offsets and tilt angles for the 5 visible slots (-2, -1, 0, +1, +2)
              const angleDeg = isVisible ? diff * fanLayout.angleStep : 0;
              const sign = diff < 0 ? -1 : diff > 0 ? 1 : 0;
              const x = !isVisible ? 0 : absDiff === 1 ? sign * fanLayout.x1 : absDiff === 2 ? sign * fanLayout.x2 : 0;
              const y = !isVisible ? 36 : absDiff === 1 ? fanLayout.y1 : absDiff === 2 ? fanLayout.y2 : 0;

              const baseScale =
                diff === 0 ? 1 : absDiff === 1 ? 0.93 : absDiff === 2 ? 0.85 : 0.65;
              const baseOpacity =
                diff === 0 ? 1 : absDiff === 1 ? 0.96 : absDiff === 2 ? 0.92 : 0;
              const baseZIndex = diff === 0 ? 30 : absDiff === 1 ? 20 : absDiff === 2 ? 10 : 0;

              const isHovered = isVisible && hoveredIndex === index;
              const scale = isHovered ? Math.min(1.06, baseScale * 1.05) : baseScale;
              const opacity = isHovered ? 1 : baseOpacity;
              const zIndex = isHovered ? 999 : baseZIndex;

              const isCompact = deckWidth < 520;

              return (
                <div
                  key={item.id}
                  onMouseEnter={() => {
                    if (isVisible) setHoveredIndex(index);
                  }}
                  onMouseLeave={() => {
                    setHoveredIndex((prev) => (prev === index ? null : prev));
                  }}
                  onClick={() => {
                    if (diff === 0) {
                      navigate(item.link);
                    } else {
                      setActiveIndex(index);
                    }
                  }}
                  style={{
                    width: `${fanLayout.cardW}px`,
                    height: `${fanLayout.cardH}px`,
                    transform: `translate3d(${x}px, ${isHovered ? y - 10 : y}px, 0) rotate(${angleDeg}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    transformOrigin: "center center",
                  }}
                  className={`absolute rounded-[20px] sm:rounded-[24px] overflow-hidden border-2 p-2 sm:p-3.5 flex flex-col justify-between transition-all duration-300 ease-out bg-[#1E0F14] ${
                    isHovered
                      ? "border-[#F64B9A] shadow-[0px_24px_60px_rgba(246,75,154,0.34)] cursor-pointer"
                      : diff === 0
                        ? "border-white/40 shadow-[0px_22px_55px_rgba(0,0,0,0.38)] cursor-pointer"
                        : isVisible
                          ? "border-transparent shadow-[0px_14px_34px_rgba(0,0,0,0.22)] cursor-pointer"
                          : "border-transparent pointer-events-none"
                  }`}
                >
                  {/* Card Background Image */}
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                      loading="lazy"
                    />
                  )}

                  {/* Subtle dark gradient overlay for contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/10 pointer-events-none" />

                  {/* Center Floating Glass Circle Bag Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (diff === 0) {
                        navigate(item.link);
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    aria-label={diff === 0 ? `View ${item.title}` : `Focus ${item.title}`}
                    className={`relative z-10 self-center mt-auto mb-auto rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/40 transition-transform duration-300 hover:scale-110 ${
                      isCompact ? "w-9 h-9" : "w-13 h-13 sm:w-14 sm:h-14"
                    }`}
                  >
                    <ShoppingBag
                      size={isCompact ? 15 : 20}
                      className="text-white drop-shadow-sm"
                    />
                  </button>

                  {/* Bottom Product Info Glass Pill */}
                  <div
                    className={`relative z-10 w-full bg-[#FFFDFD]/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-[11px] sm:rounded-[14px] flex items-center shadow-md border border-white/40 dark:border-gray-800 ${
                      isCompact ? "p-1.5 gap-1.5" : "p-2 sm:p-2.5 gap-2 sm:gap-2.5"
                    }`}
                  >
                    {item.thumb && (
                      <img
                        src={item.thumb}
                        alt={item.title}
                        className={`rounded-[8px] sm:rounded-[10px] object-cover shrink-0 shadow-xs ${
                          isCompact ? "w-8 h-8" : "w-11 h-11 sm:w-13 sm:h-13"
                        }`}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`font-faustina font-semibold text-black dark:text-white truncate leading-tight ${
                          isCompact ? "text-[11px]" : "text-xs sm:text-sm"
                        }`}
                      >
                        {item.title}
                      </h4>
                      <p
                        className={`font-faustina font-bold text-[#A20E4C] dark:text-[#FF4D82] mt-0.5 ${
                          isCompact ? "text-[10px]" : "text-[11px] sm:text-xs"
                        }`}
                      >
                        {item.price}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Navigation Arrow */}
          {total > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-1 sm:right-3 md:right-6 z-[1000] w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#C9005B] text-white flex items-center justify-center shadow-lg hover:bg-[#A8004C] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white/20"
              aria-label="Next Featured Product"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        {/* See all Outline Button */}
        <div className="text-center mt-10 sm:mt-12">
          <Link
            to="/shop?filter=featured"
            className="inline-flex items-center justify-center h-10 px-6 py-2.5 rounded-[8px] border-[1.5px] border-[#A20E4C] dark:border-[#FF4D82] text-[#A20E4C] dark:text-[#FF4D82] hover:bg-[#A20E4C] dark:hover:bg-[#FF4D82] hover:text-white font-inter font-semibold text-base transition-all duration-200 shadow-2xs hover:shadow-md"
          >
            See all
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProductsCarousel;
