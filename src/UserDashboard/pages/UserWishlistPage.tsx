import { useState } from "react";
import { Heart, ShoppingBag, Trash2, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/redux/features/storefront/storefrontApi";
import { useAppDispatch } from "@/redux/hooks/redux-hook";
import { addToCart } from "@/redux/features/cart/cartSlice";
import { findProductSourceElement, triggerCartBagAnimation } from "@/utils/cartBagAnimation";
import { getImageUrl } from "@/utils/imageUrl";

const UserWishlistPage = () => {
  const dispatch = useAppDispatch();
  const { data, isLoading, isError } = useGetWishlistQuery();
  const [removeWishlistItem, { isLoading: isRemoving }] = useRemoveWishlistItemMutation();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const items = data?.data || [];

  const removeItem = async (productId: string) => {
    setRemovingId(productId);
    try {
      await removeWishlistItem(productId).unwrap();
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Could not remove this item");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2.5">
          <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
          My Saved Wishlist
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Products saved from your live account.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center p-12 text-sm text-gray-500">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading wishlist...
        </div>
      ) : isError ? (
        <div className="p-12 text-center bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200 dark:border-gray-800">
          Could not load your wishlist. Please try again.
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-3">
          <Heart className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your wishlist is empty</h3>
          <Link to="/shop" className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold">
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {items.map((entry) => {
            const product = entry.product;
            const price = Number(product.salePrice ?? product.price ?? 0);
            const originalPrice = product.salePrice ? Number(product.price) : null;
            const available = product.isActive && !product.isDeleted && product.stock > 0;
            const image = getImageUrl(product.media?.[0]?.imageUrl);

            return (
              <article key={entry.id} className="bg-white dark:bg-[#141A24] rounded-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden flex flex-col">
                <div className="relative aspect-square bg-gray-50 dark:bg-gray-800 overflow-hidden">
                  {image ? <img src={image} alt={product.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-gray-400">No image</div>}
                  <button
                    onClick={() => void removeItem(product.id)}
                    disabled={isRemoving && removingId === product.id}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-rose-600 grid place-items-center disabled:opacity-50"
                    title="Remove from wishlist"
                  >
                    {isRemoving && removingId === product.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
                <div className="p-4 flex flex-1 flex-col">
                  <span className="text-xs font-semibold text-primary">{product.brand?.name || "Authentic"}</span>
                  <Link to={`/product/${product.slug}`} className="mt-1 text-sm font-bold text-gray-900 dark:text-white hover:text-primary">
                    {product.name}
                  </Link>
                  <div className="mt-2 flex items-baseline gap-2">
                    <strong className="text-base text-gray-900 dark:text-white">৳{price.toLocaleString("en-BD")}</strong>
                    {originalPrice && originalPrice > price && <del className="text-xs text-gray-400">৳{originalPrice.toLocaleString("en-BD")}</del>}
                  </div>
                  <button
                    disabled={!available}
                    onClick={(event) => {
                      triggerCartBagAnimation({
                        image,
                        name: product.name,
                        sourceEl: findProductSourceElement(event.currentTarget),
                        openDrawer: true,
                      });
                      dispatch(addToCart({ id: product.id, slug: product.slug, name: product.name, price, ...(originalPrice ? { originalPrice } : {}), image, brand: product.brand?.name || "Authentic", category: product.productCategory || "General", openDrawer: false }));
                    }}
                    className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {available ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserWishlistPage;
