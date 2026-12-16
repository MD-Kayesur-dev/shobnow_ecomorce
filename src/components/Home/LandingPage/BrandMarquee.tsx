import React from "react";
import Marquee from "react-fast-marquee";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useGetStoreFilterOptionsQuery } from "@/redux/features/storefront/storefrontApi";
import { getImageUrl } from "@/utils/imageUrl";

export const BrandMarquee: React.FC = () => {
  const { data, isLoading } = useGetStoreFilterOptionsQuery();
  const apiBrands = data?.data?.brands || [];

  if (!isLoading && apiBrands.length === 0) {
    return (
      <section className="relative w-full bg-[#FFF9FB] dark:bg-[#090D14] py-8 text-center select-none border-y border-[#F8E8EF] dark:border-gray-800/80">
        <p className="text-gray-400 dark:text-gray-500 font-inter text-sm font-medium">
          No brands available
        </p>
      </section>
    );
  }

  return (
    <section className="relative w-full bg-[#FFF9FB] dark:bg-[#090D14] py-6 sm:py-8 md:py-9 overflow-hidden select-none transition-colors duration-200 border-y border-[#F8E8EF] dark:border-gray-800/80">
      {/* Subtle Soft Edge Left Fade */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 md:w-28 z-20 bg-gradient-to-r from-[#FFF9FB] via-[#FFF9FB]/70 to-transparent dark:from-[#090D14] dark:via-[#090D14]/70 dark:to-transparent" />

      {/* Subtle Soft Edge Right Fade */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 md:w-28 z-20 bg-gradient-to-l from-[#FFF9FB] via-[#FFF9FB]/70 to-transparent dark:from-[#090D14] dark:via-[#090D14]/70 dark:to-transparent" />

      {/* 100% Full Width Edge-to-Edge Container with Larger Brand Cards */}
      <div className="w-full relative py-1">
        <Marquee speed={36} pauseOnHover={true} gradient={false} autoFill={apiBrands.length >= 4}>
          {apiBrands.map((brand) => (
            <Link
              key={brand.id}
              to={`/brands?brand=${brand.slug}`}
              title={`View ${brand.name} Collection`}
              onClick={() => {
                toast.info(`Exploring ${brand.name}`, {
                  description: `Browsing official authentic products from ${brand.name}.`,
                });
              }}
              className="w-[168px] sm:w-[196px] md:w-[220px] lg:w-[240px] h-[68px] sm:h-[78px] md:h-[86px] px-3 sm:px-4 py-2 sm:py-2.5 mx-2.5 sm:mx-3.5 md:mx-4 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 border border-[#EAD9E1] bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCF2F6] shadow-[0_3px_14px_rgba(83,34,55,0.07)] hover:border-[#D9AFC0] hover:via-[#FFF8FB] hover:to-[#F7E8EF] hover:shadow-[0_8px_22px_rgba(83,34,55,0.13)] dark:border-pink-200/30 dark:from-[#FFF8FB] dark:via-white dark:to-[#F9EEF4] hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9005B]/40 focus-visible:ring-offset-2 transition-all duration-300 cursor-pointer group"
            >
              {brand.logo ? (
                <img
                  src={getImageUrl(brand.logo)}
                  alt={brand.name}
                  className="max-h-[82%] max-w-[92%] object-contain opacity-95 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 filter drop-shadow-2xs"
                  loading="lazy"
                />
              ) : (
                <span className="truncate text-xs font-semibold tracking-[0.02em] text-[#493842] transition-colors duration-300 group-hover:text-[#A20E4C] sm:text-sm md:text-[15px] dark:text-gray-200 dark:group-hover:text-[#FF7BA8]">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </Marquee>
      </div>
    </section>
  );
};

export default BrandMarquee;
