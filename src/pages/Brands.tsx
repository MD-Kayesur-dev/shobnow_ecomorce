import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Headphones,
  Search,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import brandGalleryHero from "@/assets/brands/brand-gallery-hero.png";
import { StoreBrand, useGetStoreBrandsQuery } from "@/redux/features/storefront/storefrontApi";
import { getImageUrl } from "@/utils/imageUrl";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

type SortOption = "az" | "za" | "products" | "newest";

const Brands: React.FC = () => {
  const { data: brandsResponse, isLoading, isError, refetch } = useGetStoreBrandsQuery();
  const brands = brandsResponse?.data ?? [];
  const brandsSectionRef = useRef<HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState("ALL");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>("az");

  const categories = useMemo(() => {
    const byId = new Map<string, { id: string; name: string; slug: string; count: number }>();
    brands.forEach((brand) => {
      brand.categories?.forEach((category) => {
        const current = byId.get(category.id);
        byId.set(category.id, { ...category, count: (current?.count ?? 0) + 1 });
      });
    });
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [brands]);

  const availableLetters = useMemo(
    () => new Set(brands.map((brand) => brand.name.trim().charAt(0).toUpperCase())),
    [brands],
  );

  const filteredBrands = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
    const filtered = brands.filter((brand) => {
      const matchesSearch = !normalizedSearch || [brand.name, brand.country, brand.description]
        .some((value) => value?.toLocaleLowerCase().includes(normalizedSearch));
      const matchesLetter = selectedLetter === "ALL" || brand.name.trim().toUpperCase().startsWith(selectedLetter);
      const brandCategoryIds = new Set((brand.categories ?? []).map((category) => category.id));
      const matchesCategories = selectedCategories.length === 0 || selectedCategories.some((id) => brandCategoryIds.has(id));
      return matchesSearch && matchesLetter && matchesCategories;
    });

    return filtered.sort((a, b) => {
      if (sortOption === "za") return b.name.localeCompare(a.name);
      if (sortOption === "products") return (b._count?.products ?? 0) - (a._count?.products ?? 0) || a.name.localeCompare(b.name);
      if (sortOption === "newest") return (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [brands, searchQuery, selectedLetter, selectedCategories, sortOption]);

  const featuredBrand = useMemo(
    () => [...brands].sort((a, b) => (b._count?.products ?? 0) - (a._count?.products ?? 0))[0],
    [brands],
  );

  const activeFilters = Boolean(searchQuery || selectedLetter !== "ALL" || selectedCategories.length > 0);
  const toggleCategory = (id: string) => {
    setSelectedCategories((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLetter("ALL");
    setSelectedCategories([]);
  };
  const scrollToBrands = () => brandsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen bg-[#FDF6F8] pb-12 text-[#14142B]">
      <div className="mx-auto max-w-[1520px] px-4 pt-3 sm:px-6 lg:px-8">
        <section
          aria-labelledby="brands-hero-title"
          className="relative isolate flex min-h-[270px] items-center overflow-hidden rounded-[20px] bg-[#35191C] bg-cover bg-[center_right] shadow-[0_5px_18px_rgba(74,24,42,0.12)] sm:min-h-[300px] lg:min-h-[315px]"
          style={{ backgroundImage: `url(${brandGalleryHero})` }}
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#35191C]/55 via-[#35191C]/15 to-transparent" />
          <div className="max-w-[540px] px-6 py-9 text-white sm:px-10 lg:px-16">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff9bad] sm:text-xs">Explore top brands</p>
            <h1 id="brands-hero-title" className="font-faustina text-[38px] font-semibold leading-[0.98] tracking-[-0.035em] sm:text-[48px] lg:text-[54px]">
              Shop Your<br />Favorite <span className="relative inline-block font-semibold italic text-[#f8b6bd] after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:rotate-[-3deg] after:bg-[#f08a96]">Brands</span>
            </h1>
            <p className="mt-4 max-w-[370px] text-sm leading-[1.5] text-white/90 sm:text-[15px]">
              Discover trusted beauty, skincare, jewelry and lifestyle brands — all in one place.
            </p>
            <button type="button" onClick={scrollToBrands} className="mt-4 inline-flex h-10 items-center gap-3 rounded-full bg-gradient-to-r from-[#d71a62] to-[#be004e] px-6 text-sm font-bold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#6d303a]">
              Explore Brands <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <section aria-label="Shopping benefits" className="mt-3 grid grid-cols-2 overflow-hidden rounded-[18px] bg-gradient-to-r from-[#fff0f3] via-[#fff8f7] to-[#fff0f3] px-2 py-3 sm:px-4 lg:grid-cols-4 lg:py-3.5">
          <Benefit icon={<Award />} title="Trusted Brands" description="Explore our brand directory" />
          <Benefit icon={<Truck />} title="Fast Delivery" description="Across Bangladesh" />
          <Benefit icon={<ShieldCheck />} title="Secure Shopping" description="Safe and easy payments" />
          <Benefit icon={<Headphones />} title="Dedicated Support" description="We’re here to help" last />
        </section>

        <section ref={brandsSectionRef} id="all-brands" className="mt-5 scroll-mt-24 grid items-start gap-5 lg:grid-cols-[276px_minmax(0,1fr)] lg:gap-6">
          <aside className="rounded-[17px] border border-[#f0dfe5] bg-white p-4 shadow-[0_2px_7px_rgba(54,22,38,0.035)] sm:p-[18px]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-bold tracking-[-0.02em]">Filter Brands</h2>
              {activeFilters && <button type="button" onClick={clearFilters} className="text-xs font-semibold text-[#c90050] hover:underline">Clear all</button>}
            </div>
            <label className="mt-3 flex h-[43px] items-center gap-2.5 rounded-[13px] border border-[#f0dfe5] bg-white px-3 text-[#8590a2] transition focus-within:border-[#d91b69] focus-within:ring-2 focus-within:ring-[#d91b69]/10">
              <Search size={17} className="shrink-0" />
              <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search brands..." aria-label="Search brands" className="min-w-0 flex-1 bg-transparent text-sm text-[#14142b] outline-none placeholder:text-[#7b8293]" />
              {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear brand search" className="text-[#7b8293] hover:text-[#c90050]"><X size={15} /></button>}
            </label>
            <div className="my-4 h-px bg-[#f3e6eb]" />
            <h3 className="mb-3 text-[15px] font-bold text-[#bd064d]">Category</h3>
            {categories.length ? <div className="space-y-2.5">
              {categories.map((category) => <label key={category.id} className="flex cursor-pointer items-center gap-2.5 rounded-md py-0.5 text-[13px] text-[#1c2033]">
                <input type="checkbox" checked={selectedCategories.includes(category.id)} onChange={() => toggleCategory(category.id)} className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#d90062]" />
                <span className="min-w-0 flex-1 leading-5">{category.name}</span>
                <span className="shrink-0 text-xs text-[#68718a]">({category.count})</span>
              </label>)}
            </div> : <p className="text-xs leading-5 text-[#778198]">Categories will appear here when brands have published products.</p>}
          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
              <div className="flex items-center gap-3">
                <h2 className="text-[23px] font-bold tracking-[-0.035em] sm:text-[26px]">All Brands</h2>
                <span className="rounded-full bg-[#fce4ee] px-3 py-1 text-xs font-bold text-[#c90050]">{brands.length} {brands.length === 1 ? "Brand" : "Brands"}</span>
              </div>
              <label className="flex items-center gap-2 text-[13px] text-[#727a91]">
                <span>Sort by</span>
                <select value={sortOption} onChange={(event) => setSortOption(event.target.value as SortOption)} aria-label="Sort brands" className="h-[42px] min-w-[150px] rounded-full border border-[#f0dfe5] bg-white px-4 text-sm font-semibold text-[#14142b] outline-none focus:border-[#d91b69]">
                  <option value="az">A – Z</option><option value="za">Z – A</option><option value="products">Most Products</option><option value="newest">Newest Brands</option>
                </select>
              </label>
            </div>

            <div className="mt-3 flex gap-1 overflow-x-auto pb-1.5 scrollbar-none" aria-label="Filter brands alphabetically">
              <LetterButton label="All" active={selectedLetter === "ALL"} onClick={() => setSelectedLetter("ALL")} />
              {ALPHABET.map((letter) => <LetterButton key={letter} label={letter} active={selectedLetter === letter} disabled={!availableLetters.has(letter)} onClick={() => setSelectedLetter(letter)} />)}
            </div>

            {isLoading ? <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-8">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-[91px] animate-pulse rounded-[16px] border border-[#f0dfe5] bg-white" />)}</div>
              : isError ? <div className="mt-4 rounded-[16px] border border-[#f3c8d4] bg-[#fff4f6] p-8 text-center"><p className="font-semibold text-[#9d174d]">We couldn’t load the brand directory.</p><button type="button" onClick={() => void refetch()} className="mt-3 rounded-full bg-[#c90050] px-5 py-2 text-sm font-bold text-white">Retry</button></div>
                : filteredBrands.length ? <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-8">
                  {filteredBrands.map((brand) => <BrandLogoCard key={brand.id} brand={brand} />)}
                </div> : <div className="mt-3 rounded-[16px] border border-dashed border-[#ecd9e1] bg-white px-5 py-12 text-center"><Search size={23} className="mx-auto mb-2 text-[#d90062]" /><p className="font-semibold">No brands found</p><p className="mt-1 text-sm text-[#788095]">Try another search or clear the selected filters.</p>{activeFilters && <button type="button" onClick={clearFilters} className="mt-3 text-sm font-bold text-[#c90050] hover:underline">Clear filters</button>}</div>}

            {!isLoading && !isError && filteredBrands.length > 0 && <div className="mt-2 text-right text-xs text-[#737b90]">Showing {filteredBrands.length} of {brands.length} brands</div>}

            {!activeFilters && !isLoading && !isError && brands.length > 0 && <div className="mt-5 grid gap-3 lg:grid-cols-[1.7fr_0.9fr]">
              {featuredBrand && <FeaturedBrand brand={featuredBrand} />}
              <div className="relative flex min-h-[185px] flex-col justify-center overflow-hidden rounded-[17px] border border-[#f4e1d9] bg-[radial-gradient(circle_at_90%_20%,#fff_0,transparent_34%),linear-gradient(115deg,#fff2e9,#f7e3d9)] p-5 sm:p-6">
                <div aria-hidden="true" className="absolute -right-5 -top-5 h-32 w-32 rounded-full border-[14px] border-white/65" />
                <p className="relative text-[19px] leading-tight text-[#291827]">Discover<br /><span className="font-bold text-[#bc064e]">More Brands</span></p>
                <p className="relative mt-2 max-w-[250px] text-[13px] leading-5 text-[#464158]">Browse the complete collection of beauty, skincare, jewelry and lifestyle names.</p>
                <button type="button" onClick={scrollToBrands} className="relative mt-3 inline-flex h-9 w-fit items-center gap-2 rounded-full border border-[#f1d6df] bg-white px-4 text-xs font-bold text-[#c90050] transition hover:bg-[#fff8fb]">View All Brands <ArrowRight size={14} /></button>
              </div>
            </div>}
          </div>
        </section>
      </div>
    </div>
  );
};

const Benefit: React.FC<{ icon: React.ReactNode; title: string; description: string; last?: boolean }> = ({ icon, title, description, last }) => (
  <div className={`flex min-h-[54px] items-center gap-3 px-3 py-2 sm:px-5 lg:justify-center ${!last ? "lg:border-r lg:border-[#d8b9c5]" : ""}`}>
    <span className="shrink-0 text-[#d90062] [&>svg]:h-7 [&>svg]:w-7 [&>svg]:stroke-[1.8]">{icon}</span>
    <span className="min-w-0"><strong className="block text-[13px] leading-5 text-[#17172c]">{title}</strong><small className="block text-[11px] leading-4 text-[#5f667b]">{description}</small></span>
  </div>
);

const LetterButton: React.FC<{ label: string; active: boolean; disabled?: boolean; onClick: () => void }> = ({ label, active, disabled = false, onClick }) => (
  <button type="button" onClick={onClick} disabled={disabled} aria-pressed={active} className={`h-[35px] min-w-[35px] shrink-0 rounded-full border px-2 text-xs font-semibold transition ${active ? "border-[#d90062] bg-[#d90062] text-white" : disabled ? "cursor-not-allowed border-[#f2e8ec] bg-white/60 text-[#c3bdc2]" : "border-[#f0dfe5] bg-white text-[#25253b] hover:border-[#ee91b4] hover:text-[#c90050]"}`}>
    {label}
  </button>
);

const BrandLogoCard: React.FC<{ brand: StoreBrand }> = ({ brand }) => (
  <Link to={`/shop?brand=${encodeURIComponent(brand.slug)}`} title={`Explore ${brand.name}`} aria-label={`Explore ${brand.name} products`} className="group flex h-[91px] items-center justify-center overflow-hidden rounded-[16px] border border-[#f0dfe5] bg-white p-3 shadow-[0_1px_2px_rgba(41,16,30,0.03)] transition hover:-translate-y-0.5 hover:border-[#e9aac1] hover:shadow-[0_5px_14px_rgba(150,28,77,0.09)]">
    {brand.logo ? <img src={getImageUrl(brand.logo)} alt={`${brand.name} logo`} loading="lazy" className="max-h-full max-w-full object-contain transition duration-200 group-hover:scale-[1.04]" /> : <span className="text-center font-faustina text-[17px] font-bold leading-tight text-[#312335] group-hover:text-[#c90050]">{brand.name}</span>}
  </Link>
);

const FeaturedBrand: React.FC<{ brand: StoreBrand }> = ({ brand }) => (
  <article className="relative flex min-h-[185px] items-center overflow-hidden rounded-[17px] border border-[#ecc9dd] bg-[radial-gradient(circle_at_74%_58%,#fff2fa_0,#e8b9d8_45%,#d7a3cf_100%)] p-5 sm:p-6">
    <div aria-hidden="true" className="absolute right-[8%] top-1/2 h-[185px] w-[185px] -translate-y-1/2 rounded-full border border-white/70 shadow-[0_0_0_10px_rgba(255,255,255,0.11)]" />
    <div className="relative z-10 max-w-[54%] sm:max-w-[48%]">
      <span className="rounded-full bg-[#df8db2]/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#571a37]">Featured brand</span>
      <h3 className="mt-2 line-clamp-1 text-[24px] font-semibold tracking-[-0.04em] text-[#211329] sm:text-[29px]">{brand.name}</h3>
      <p className="mt-2 line-clamp-2 text-[12px] leading-[1.45] text-[#32273a] sm:text-[13px]">{brand.description || `Explore ${brand.name} from the Shob Now catalogue.`}</p>
      <Link to={`/shop?brand=${encodeURIComponent(brand.slug)}`} className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-[#c90050] to-[#a70047] px-4 text-xs font-bold text-white shadow-sm transition hover:brightness-110">Shop {brand.name}<ArrowRight size={14} /></Link>
    </div>
    <div className="absolute bottom-4 right-4 flex h-[118px] w-[38%] items-center justify-center sm:right-7 sm:h-[145px] sm:w-[35%]">
      {brand.logo ? <img src={getImageUrl(brand.logo)} alt="" loading="lazy" className="max-h-full max-w-full object-contain drop-shadow-[0_8px_10px_rgba(80,35,67,0.16)]" /> : <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/70 bg-white/60 font-faustina text-3xl font-bold text-[#9d2858]">{brand.name.trim().slice(0, 1).toUpperCase()}</div>}
    </div>
  </article>
);

export default Brands;
