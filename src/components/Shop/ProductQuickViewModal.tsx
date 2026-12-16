import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { X, Star, ShoppingCart, Check, Heart, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { Product } from "@/data/shopData";
import { useAppDispatch, useAppSelector } from "@/redux/hooks/redux-hook";
import { addToCart, selectCartItems } from "@/redux/features/cart/cartSlice";
import { triggerCartBagAnimation } from "@/utils/cartBagAnimation";
import { toast } from "sonner";

export interface ProductQuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (product: Product, quantity: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const selectedSize = product ? product.volume || (product.sizes && product.sizes[0]) : undefined;
  const inCartQty = product
    ? cartItems.find((item) => item.id === product.id && (item.selectedSize || "") === (selectedSize || ""))?.quantity ?? 0
    : 0;
  const remainingStock = product ? Math.max(0, product.stockQuantity - inCartQty) : 0;

  useEffect(() => {
    setQuantity(1);
    setSelectedImage(null);
    setAdded(false);
  }, [product?.id, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const currentImage = selectedImage || product.image;

  const handleAddToCart = () => {
    if (!product.inStock || product.stockQuantity <= 0) return;
    if (remainingStock <= 0) {
      toast.error(`Maximum stock (${product.stockQuantity}) already in cart for ${product.name}`);
      return;
    }
    const clampedQty = Math.min(quantity, remainingStock);
    setAdded(true);
    triggerCartBagAnimation({
      image: currentImage,
      name: product.name,
      sourceEl: imageRef.current,
      openDrawer: true,
    });
    dispatch(
      addToCart({
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        brand: product.brand,
        category: product.category,
        selectedSize,
        maxStock: product.stockQuantity,
        quantity: clampedQty,
        openDrawer: false,
      })
    );
    if (onAddToCart) {
      onAddToCart(product, quantity);
    }
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 600);
  };

  const guarantees = (
    <>
      <div className="flex flex-col items-center gap-1 rounded-xl bg-pink-50/50 px-2 py-2 dark:bg-gray-900/50">
        <ShieldCheck size={17} className="text-pink-800 dark:text-[#FF4D82]" />
        <span className="leading-tight">100% Authentic</span>
      </div>
      <div className="flex flex-col items-center gap-1 rounded-xl bg-pink-50/50 px-2 py-2 dark:bg-gray-900/50">
        <Truck size={17} className="text-pink-800 dark:text-[#FF4D82]" />
        <span className="leading-tight">Fast Delivery</span>
      </div>
      <div className="flex flex-col items-center gap-1 rounded-xl bg-pink-50/50 px-2 py-2 dark:bg-gray-900/50">
        <RefreshCw size={17} className="text-pink-800 dark:text-[#FF4D82]" />
        <span className="leading-tight">Easy Return</span>
      </div>
    </>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-[#111622] shadow-2xl border border-pink-100/70 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 w-9 h-9 rounded-full bg-white/95 dark:bg-gray-800/95 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center shadow-sm ring-1 ring-gray-200/80 dark:ring-gray-700 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8">
          {/* Left: Product Images */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] md:aspect-square max-h-[260px] sm:max-h-[320px] md:max-h-none w-full rounded-2xl bg-gray-50 dark:bg-gray-900/60 overflow-hidden shadow-sm">
              <img
                ref={imageRef}
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {product.discountPercent && (
                <span className="absolute top-3 left-3 bg-pink-800 text-white text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-md shadow-xs">
                  -{product.discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail switcher if hoverImage exists */}
            {product.hoverImage && (
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedImage(product.image)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl overflow-hidden cursor-pointer transition-all ${
                    currentImage === product.image
                      ? "ring-2 ring-pink-800"
                      : "opacity-70 hover:opacity-100 shadow-2xs"
                  }`}
                >
                  <img
                    src={product.image}
                    alt="Thumbnail 1"
                    className="w-full h-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImage(product.hoverImage!)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl overflow-hidden cursor-pointer transition-all ${
                    currentImage === product.hoverImage
                      ? "ring-2 ring-pink-800"
                      : "opacity-70 hover:opacity-100 shadow-2xs"
                  }`}
                >
                  <img
                    src={product.hoverImage}
                    alt="Thumbnail 2"
                    className="w-full h-full object-cover"
                  />
                </button>
              </div>
            )}

            {/* Quick Guarantees (Desktop) */}
            <div className="hidden md:grid grid-cols-3 gap-2 pt-1 text-center text-[11px] text-gray-500 dark:text-gray-400">
              {guarantees}
            </div>
          </div>

          {/* Right: Product Info & Actions */}
          <div className="flex flex-col justify-between min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 md:pr-11">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-pink-800 dark:text-[#FF4D82] truncate">
                  {product.brand}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 shrink-0 ${
                    product.inStock
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                      : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      product.inStock ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {product.inStock ? `In stock · ${product.stockQuantity}` : "Out of stock"}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
                {product.name}
              </h2>

              {/* Rating & Volume */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 pb-1">
                <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                  <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-gray-400 font-normal">
                    ({product.reviewsCount} customer reviews)
                  </span>
                </div>
                {product.volume && (
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Volume: {product.volume}
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2.5 sm:gap-3 my-2.5 sm:my-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                  ৳{product.price.toLocaleString()}
                </span>
                {product.originalPrice && (
                  <span className="text-sm sm:text-base text-gray-400 line-through">
                    ৳{product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 line-clamp-3 leading-relaxed mb-3 sm:mb-4">
                {product.description}
              </p>

              {/* Tags & Concerns */}
              {product.skinConcern && product.skinConcern.length > 0 && (
                <div className="mb-3 sm:mb-4">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">
                    Target Concerns:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.skinConcern.map((c) => (
                      <span
                        key={c}
                        className="text-[11px] font-medium bg-pink-50 dark:bg-pink-950/40 text-pink-800 dark:text-[#FF4D82] px-2.5 py-0.5 rounded-md"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions: Quantity + Add to Cart + Wishlist */}
            <div className="pt-3 sm:pt-4 space-y-3 border-t border-gray-100 dark:border-gray-800/80 md:border-t-0">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 h-11">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={!product.inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-9 sm:w-10 h-full flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-40 cursor-pointer font-bold text-base"
                  >
                    -
                  </button>
                  <span className="w-9 sm:w-11 text-center text-sm font-bold tabular-nums text-gray-800 dark:text-gray-100">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(Math.max(1, remainingStock), quantity + 1))}
                    disabled={!product.inStock || remainingStock <= 0 || quantity >= remainingStock}
                    aria-label="Increase quantity"
                    className="w-9 sm:w-10 h-full flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-40 cursor-pointer font-bold text-base"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!product.inStock || remainingStock <= 0}
                  className={`flex-1 min-w-[140px] h-11 px-4 sm:px-5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 shadow-sm transition-all duration-200 cursor-pointer ${
                    !product.inStock || remainingStock <= 0
                      ? "bg-gray-150 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
                      : added
                      ? "bg-emerald-600 text-white shadow-md scale-102"
                      : "bg-pink-800 text-white hover:bg-pink-900 hover:shadow-md active:scale-98"
                  }`}
                >
                  {added ? (
                    <>
                      <Check size={17} className="shrink-0" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={17} className="shrink-0" />
                      <span>{!product.inStock ? "Out of Stock" : remainingStock <= 0 ? "Max in Cart" : "Add to Cart"}</span>
                    </>
                  )}
                </button>

                {/* Wishlist Button */}
                {onToggleWishlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product)}
                    aria-label="Wishlist"
                    className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center shadow-xs transition-all cursor-pointer ${
                      isWishlisted
                        ? "bg-pink-800 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-pink-800 dark:hover:text-[#FF4D82]"
                    }`}
                  >
                    <Heart size={19} fill={isWishlisted ? "currentColor" : "none"} />
                  </button>
                )}
              </div>

              {/* Quick Guarantees (Mobile/Tablet) */}
              <div className="grid md:hidden grid-cols-3 gap-2 pt-2 text-center text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
                {guarantees}
              </div>

              {/* View Full Details Link */}
              <div className="text-center pt-0.5">
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-pink-800 dark:text-[#FF4D82] hover:underline"
                >
                  View full product specifications →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickViewModal;
