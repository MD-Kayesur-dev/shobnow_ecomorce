import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { Product } from "@/data/shopData";
import { FigmaProductCard } from "@/components/Home/LandingPage/NewArrivalsSection";
import {
  ProductRevealCard,
  useSectionViewportReveal,
} from "@/components/Shop/ProductReveal";
import NewsletterVIP from "@/components/Home/LandingPage/NewsletterVIP";
import ProductQuickViewModal from "@/components/Shop/ProductQuickViewModal";
import {
  mapStoreProductToUi,
  useAddWishlistItemMutation,
  useGetStoreProductsQuery,
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/redux/features/storefront/storefrontApi";
import { useGetPromoCarouselBannersQuery } from "@/redux/features/promoCarousel/promoCarouselApi";
import { useAppSelector } from "@/redux/hooks/redux-hook";
import { getImageUrl } from "@/utils/imageUrl";
import { toast } from "sonner";

export const TopSelling: React.FC = () => {
  const { sectionRef: bestsellersSectionRef, shouldReduceMotion: reduceMotionBest, isVisible: bestsellersVisible } = useSectionViewportReveal();
  const { sectionRef: arrivalsSectionRef, shouldReduceMotion: reduceMotionArrivals, isVisible: arrivalsVisible } = useSectionViewportReveal();
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [visibleProductCount, setVisibleProductCount] = useState(16);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const user = useAppSelector((state) => state.auth.user);

  const {
    data: bestsellerResponse,
    isLoading: bestsellersLoading,
    isError: bestsellersError,
    refetch: refetchBestsellers,
  } = useGetStoreProductsQuery({ page: 1, limit: 50, sort: "bestselling" });
  const {
    data: arrivalsResponse,
    isLoading: arrivalsLoading,
    isError: arrivalsError,
    refetch: refetchArrivals,
  } = useGetStoreProductsQuery({ page: 1, limit: 10, sort: "newest" });
  const {
    data: bannersResponse,
    isLoading: bannersLoading,
    isError: bannersError,
    refetch: refetchBanners,
  } = useGetPromoCarouselBannersQuery();
  const { data: wishlistResponse, isError: wishlistError } = useGetWishlistQuery(undefined, { skip: !user });
  const [addWishlist] = useAddWishlistItemMutation();
  const [removeWishlist] = useRemoveWishlistItemMutation();

  const bestsellers = (bestsellerResponse?.data || []).map(mapStoreProductToUi);
  const newArrivals = (arrivalsResponse?.data || []).map(mapStoreProductToUi);
  const banners = bannersResponse?.data || [];
  const wishlistedProductIds = new Set(
    (wishlistResponse?.data || []).map((entry) => entry.product.id),
  );

  useEffect(() => {
    if (activeBannerIndex >= banners.length) setActiveBannerIndex(0);
  }, [activeBannerIndex, banners.length]);

  useEffect(() => {
    if (banners.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveBannerIndex((current) => (current + 1) % banners.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [banners.length]);

  const handleToggleWishlist = async (product: Product) => {
    if (!user) {
      toast.info("Sign in to save products to your wishlist.");
      return;
    }
    if (wishlistError) {
      toast.error("Could not load your wishlist. Please try again.");
      return;
    }

    try {
      if (wishlistedProductIds.has(product.id)) {
        await removeWishlist(product.id).unwrap();
        toast.info(`Removed ${product.name} from wishlist.`);
      } else {
        await addWishlist({ productId: product.id }).unwrap();
        toast.success(`Added ${product.name} to wishlist!`);
      }
    } catch (error) {
      const message = (error as { data?: { message?: string | string[] } })?.data?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message || "Could not update your wishlist. Please try again.");
    }
  };

  const banner = banners[activeBannerIndex];

  return (
    <div className="w-full bg-white dark:bg-[#090D14] text-gray-900 dark:text-gray-100 transition-colors duration-200 select-none overflow-hidden pb-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="relative my-6 sm:my-10 flex min-h-40 w-full items-center justify-center overflow-hidden rounded-3xl bg-[#1E0F14] shadow-sm sm:min-h-56 md:min-h-80">
          {banner ? (
            <>
              <Link
                to={banner.targetUrl || "/shop"}
                aria-label={banner.title || "Shop this promotion"}
                className="absolute inset-0"
              >
                <img
                  src={getImageUrl(banner.image)}
                  alt={banner.title || "Promotional banner"}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              {banners.length > 1 && (
                <div className="absolute bottom-5 z-10 inline-flex items-center gap-1.5">
                  {banners.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveBannerIndex(index)}
                      aria-label={`Go to promotion ${index + 1}`}
                      aria-pressed={activeBannerIndex === index}
                      className={`size-3 rounded-full transition-all ${
                        activeBannerIndex === index
                          ? "bg-white scale-110 shadow-xs"
                          : "bg-zinc-800/60 hover:bg-zinc-700/80"
                      }`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : bannersLoading ? (
            <p className="text-sm text-white">Loading promotions...</p>
          ) : bannersError ? (
            <div className="text-center text-sm text-white">
              <p>Could not load promotions.</p>
              <button type="button" onClick={() => void refetchBanners()} className="mt-2 underline">
                Try again
              </button>
            </div>
          ) : (
            <p className="text-sm text-white">No promotions are currently available.</p>
          )}
        </div>

        <section ref={bestsellersSectionRef} className="w-full my-10 sm:my-14">
          <motion.div
            initial={reduceMotionBest ? false : { opacity: 0, y: 28 }}
            animate={bestsellersVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 text-center"
          >
            <h1 className="text-3xl sm:text-4xl font-bold font-faustina">Top Selling</h1>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 justify-items-center">
            {bestsellersLoading && <p className="col-span-full py-10 text-sm text-gray-500">Loading top-selling products...</p>}
            {bestsellersError && (
              <div className="col-span-full py-10 text-center text-sm text-rose-600">
                <p>Could not load top-selling products.</p>
                <button type="button" onClick={() => void refetchBestsellers()} className="mt-2 underline">
                  Try again
                </button>
              </div>
            )}
            {!bestsellersLoading && !bestsellersError && bestsellers.length === 0 && (
              <p className="col-span-full py-10 text-sm text-gray-500">No top-selling products are available.</p>
            )}
            {!bestsellersError && bestsellers.slice(0, visibleProductCount).map((product, index) => (
              <ProductRevealCard
                key={product.id}
                index={index}
                columns={4}
                visible={bestsellersVisible}
                className="w-full max-w-[320px] sm:max-w-none"
              >
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(product)}
                  aria-label={`Quick view ${product.name}`}
                  className="group relative flex h-[460px] w-full flex-col justify-end overflow-hidden rounded-3xl border border-gray-100 p-3 text-left shadow-[0px_8px_90px_0px_rgba(0,0,0,0.16)] transition-all duration-300 hover:shadow-[0px_16px_90px_0px_rgba(0,0,0,0.26)] dark:border-gray-800 sm:h-[480px]"
                >
                  {product.image && (
                    <img
                      src={product.image}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  <Eye className="absolute left-1/2 top-1/2 z-10 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white" />
                  <div className="relative z-10 flex items-center gap-2.5 rounded-xl border border-white/60 bg-white/95 p-2 dark:border-gray-700 dark:bg-[#121622]/95">
                    {product.image && (
                      <img
                        src={product.image}
                        alt=""
                        className="size-14 shrink-0 rounded-lg bg-gray-50 object-cover dark:bg-gray-800 sm:size-16"
                        loading="lazy"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-base font-semibold text-black dark:text-white sm:text-lg">
                        {product.name}
                      </p>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 sm:text-base">
                        ৳{product.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              </ProductRevealCard>
            ))}
          </div>

          {bestsellers.length > visibleProductCount && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleProductCount((count) => Math.min(count + 16, bestsellers.length))}
                className="h-10 rounded-lg bg-[#E9EBEE] px-6 py-2 text-base font-semibold text-slate-600 transition-colors hover:bg-[#A20E4C] hover:text-white dark:bg-gray-800 dark:text-gray-200"
              >
                Show more
              </button>
            </div>
          )}
          <div className="mt-5 text-center">
            <Link
              to="/shop?sort=popularity"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E9EBEE] px-6 py-2 text-base font-semibold text-slate-600 transition-colors hover:bg-[#A20E4C] hover:text-white dark:bg-gray-800 dark:text-gray-200"
            >
              See all top-selling products
            </Link>
          </div>
        </section>

        <section ref={arrivalsSectionRef} className="w-full my-12 sm:my-16 border-t border-gray-100 pt-8 dark:border-gray-800">
          <motion.h2
            initial={reduceMotionArrivals ? false : { opacity: 0, y: 28 }}
            animate={arrivalsVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 text-center text-4xl font-bold font-faustina sm:text-5xl"
          >
            New Arrivals
          </motion.h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 mb-10">
            {arrivalsLoading && <p className="col-span-full py-10 text-center text-sm text-gray-500">Loading new arrivals...</p>}
            {arrivalsError && (
              <div className="col-span-full py-10 text-center text-sm text-rose-600">
                <p>Could not load new arrivals.</p>
                <button type="button" onClick={() => void refetchArrivals()} className="mt-2 underline">
                  Try again
                </button>
              </div>
            )}
            {!arrivalsLoading && !arrivalsError && newArrivals.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-gray-500">No new arrivals are available.</p>
            )}
            {!arrivalsError && newArrivals.map((product, index) => (
              <ProductRevealCard
                key={product.id}
                index={index}
                columns={5}
                visible={arrivalsVisible}
                className="h-full"
              >
                <FigmaProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                  isWishlisted={wishlistedProductIds.has(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              </ProductRevealCard>
            ))}
          </div>
          <div className="flex justify-center">
            <Link
              to="/shop?sort=newest"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E9EBEE] px-6 py-2 text-base font-semibold text-slate-600 transition-colors hover:bg-[#A20E4C] hover:text-white dark:bg-gray-800 dark:text-gray-200"
            >
              See all new arrivals
            </Link>
          </div>
        </section>

        <div className="w-full my-8">
          <NewsletterVIP />
        </div>
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        isWishlisted={quickViewProduct ? wishlistedProductIds.has(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />
    </div>
  );
};

export default TopSelling;
