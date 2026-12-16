import { baseApi } from "@/redux/hooks/baseApi";
import { getImageUrl } from "@/utils/imageUrl";
import { Product } from "@/data/shopData";

export interface StoreCategory {
  id: string; name: string; slug: string; image?: string | null; sortOrder?: number; _count: { products: number; subCategories?: number };
  subCategories: Array<{ id: string; name: string; slug: string; image?: string | null; sortOrder?: number; _count: { products: number } }>;
}
export interface StoreBrand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  country?: string | null;
  website?: string | null;
  description?: string | null;
  verificationStatus?: string | null;
  createdAt?: string;
  categories?: Array<{ id: string; name: string; slug: string }>;
  _count: { products: number };
}
export interface StoreProduct {
  id: string; name: string; slug: string; shortDescription?: string | null; description?: string | null;
  productType: string; productCategory?: string | null; condition?: string | null;
  authenticityType?: string | null; authenticityVerified: boolean; countryOfOrigin?: string | null; manufacturer?: string | null;
  price: number | string; salePrice?: number | string | null; stock: number; isFeatured: boolean; displayType: string; createdAt: string;
  faq?: Array<{ question: string; answer: string }> | null;
  category?: { id: string; name: string; slug: string } | null; subCategory?: { id: string; name: string; slug: string } | null;
  brand?: { id: string; name: string; slug: string; logo?: string | null; country?: string | null; website?: string | null; description?: string | null; verificationStatus?: string } | null;
  metadata?: { metaTitle?: string | null; metaDescription?: string | null; metaKeywords: string[] } | null;
  media: Array<{ id: string; imageUrl: string; thumbnailUrl?: string | null; imageRole?: string | null; altText?: string | null; isPrimary: boolean; sortOrder: number }>;
  variants: Array<{ id: string; variantName: string; sku?: string | null; color?: string | null; size?: string | null; weight?: number | string | null; volume?: number | string | null; unit?: string | null; sellingPrice: number | string; stockQuantity: number; isDefault: boolean }>;
  attributes: Array<{ id: string; name: string; value: string; sortOrder: number }>;
  cosmeticDetails?: Record<string, unknown> | null; productIngredients?: Array<Record<string, unknown>>;
  skinCompatibility?: Array<Record<string, unknown>>; concernCompatibility?: Array<Record<string, unknown>>; contraindications?: Array<Record<string, unknown>>;
  jewelryDetails?: Record<string, unknown> | null; jewelryMeasurements?: Array<Record<string, unknown>>; jewelrySizeOptions?: Array<Record<string, unknown>>;
  tryOnAssets?: Array<{ id: string; variantId?: string | null }>;
  jewelryMaterials?: Array<Record<string, unknown>>; gemstones?: Array<Record<string, unknown>>;
  reviewSummary: { averageRating: number; reviewCount: number; distribution?: Record<string, number> };
}
export interface StoreReview { id: string; rating: number; title?: string | null; comment: string; isVerifiedPurchase: boolean; createdAt: string; user: { name?: string | null; avatar?: string | null } }
export interface RecentStoreReview extends StoreReview { product: { name: string; slug: string } }
export interface PromoBar { headline: string; offerText: string | null; deliveryText: string | null; isActive: boolean; startsAt: string | null; endsAt: string | null }
export interface DeliveryConfig { freeDeliveryThreshold: number; deliveryFees: { inside: number; outside: number } }
export interface SavedAddress {
  id: string; label: string; recipientName?: string | null; recipientPhone?: string | null;
  addressLine: string; city: string; deliveryArea: "inside" | "outside"; isDefault: boolean;
}
export interface NewsletterSubscribeResponse { success: boolean; statusCode: number; message: string; data: null; timestamp?: string; path?: string }
export interface ApiPage<T> { data: T[]; meta?: { page: number; limit: number; total: number; totalPages: number } }
export interface StoreProductQuery { page?: number; limit?: number; search?: string; category?: string; subcategory?: string; brand?: string; minPrice?: number; maxPrice?: number; inStock?: boolean; onSale?: boolean; minRating?: number; sort?: string; productCategory?: string; jewelryCategory?: string; tryOnEligible?: boolean; productIds?: string }
type Envelope<T> = { data: T };
export interface WishlistEntry {
  id: string;
  createdAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
    shortDescription?: string | null;
    price: number | string;
    salePrice?: number | string | null;
    stock: number;
    status: string;
    isActive: boolean;
    isDeleted: boolean;
    productCategory?: string | null;
    brand?: { id: string; name: string; slug: string } | null;
    media: Array<{ imageUrl: string; thumbnailUrl?: string | null; altText?: string | null }>;
  };
}
interface WishlistPage { data: WishlistEntry[]; meta?: { page: number; limit: number; total: number; totalPages: number } }
export type OrderRequest = {
  items: Array<{ productId: string; variantId?: string; quantity: number }>;
  recipientName: string; recipientPhone: string; recipientEmail?: string;
  addressLine: string; city: string; area?: string; postalCode?: string;
  customerNote?: string; couponCode?: string; paymentMethod: "CALL_CONFIRMATION" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER";
};
export interface OrderPaymentInstruction {
  method: "CALL_CONFIRMATION" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER";
  methodName: string;
  destination?: string | null;
  amount: string | number;
  reference: string;
  instructions: string;
}
export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  total: string | number;
  recipientName: string;
  recipientPhone: string;
  paymentInstructions?: OrderPaymentInstruction;
}
export interface OrderPaymentRecord {
  id: string;
  method: string;
  status: string;
  transactionId: string;
  payerPhone: string;
  amount: string | number;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewNote?: string | null;
}
export interface OrderEventRecord {
  id: string;
  status: string;
  message: string;
  createdAt: string;
}
export interface CustomerOrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: string | number;
  discountAmount: string | number;
  couponCode?: string | null;
  deliveryFee: string | number;
  total: string | number;
  currencyCode: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string | null;
  addressLine: string;
  city: string;
  area?: string | null;
  customerNote?: string | null;
  createdAt: string;
  items: Array<{ productName: string; variantName?: string | null; quantity: number; unitPrice: string | number; lineTotal: string | number }>;
  payments: OrderPaymentRecord[];
  events: OrderEventRecord[];
}
export interface MyOrderSummary {
  id: string; orderNumber: string; status: string; paymentStatus: string; paymentMethod: string;
  total: string | number; currencyCode: string; createdAt: string;
  items: Array<{ productName: string; variantName?: string | null; quantity: number; unitPrice: string | number; lineTotal: string | number }>;
}
export interface CouponValidation { code: string; name: string; discountType: "PERCENT" | "FIXED"; discountValue: number | string; subtotal: number; discountAmount: number; totalAfterDiscount: number }
export interface StorePaymentMethod { method: "CALL_CONFIRMATION" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER"; methodName: string; destination: string | null }
export interface SupportRequestInput { name: string; email: string; phone?: string; orderId?: string; subject: string; message: string }

export const storefrontApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    subscribeNewsletter: build.mutation<NewsletterSubscribeResponse, { email: string; source?: string }>({
      query: (body) => ({ url: "/newsletter/subscribe", method: "POST", body }),
    }),
    getPromoBar: build.query<Envelope<PromoBar | null>, void>({
      query: () => "/promo-bar", providesTags: ["PromoBar"],
    }),
    getDeliveryConfig: build.query<Envelope<DeliveryConfig>, void>({
      query: () => "/shipping/config",
    }),
    getPaymentMethods: build.query<Envelope<StorePaymentMethod[]>, void>({
      query: () => "/orders/payment-methods",
    }),
    getSavedAddresses: build.query<Envelope<SavedAddress[]>, void>({
      query: () => "/auth/me/addresses", providesTags: ["SavedAddresses"],
    }),
    saveSavedAddress: build.mutation<Envelope<SavedAddress>, Omit<SavedAddress, "id" | "isDefault"> & { isDefault?: boolean }>({
      query: (body) => ({ url: "/auth/me/addresses", method: "PUT", body }), invalidatesTags: ["SavedAddresses"],
    }),
    getStoreFilterOptions: build.query<Envelope<{ categories: StoreCategory[]; brands: StoreBrand[]; priceRange: { min: number; max: number } }>, void>({
      query: () => "/products/filter-options", providesTags: ["Taxonomy"],
    }),
    getStoreCategories: build.query<Envelope<StoreCategory[]>, void>({
      query: () => "/categories", providesTags: ["Taxonomy"],
    }),
    getStoreBrands: build.query<Envelope<StoreBrand[]>, void>({
      query: () => "/brands", providesTags: ["Products"],
    }),
    getStoreProducts: build.query<ApiPage<StoreProduct>, StoreProductQuery>({
      query: (params) => ({ url: "/products", params }), providesTags: ["Products"],
    }),
    getStoreProduct: build.query<Envelope<StoreProduct>, string>({
      query: (slug) => `/products/${encodeURIComponent(slug)}`, providesTags: (_result, _error, slug) => [{ type: "Products", id: slug }, "Reviews"],
    }),
    getProductReviews: build.query<ApiPage<StoreReview>, { productId: string; page?: number; limit?: number }>({
      query: ({ productId, ...params }) => ({ url: `/products/${productId}/reviews`, params }), providesTags: (_result, _error, arg) => [{ type: "Reviews", id: arg.productId }],
    }),
    getRecentProductReviews: build.query<Envelope<RecentStoreReview[]>, void>({
      query: () => "/products/reviews/recent", providesTags: ["Reviews"],
    }),
    createProductReview: build.mutation<Envelope<StoreReview>, { productId: string; rating: number; title?: string; comment: string }>({
      query: ({ productId, ...body }) => ({ url: `/products/${productId}/reviews`, method: "POST", body }), invalidatesTags: (_result, _error, arg) => [{ type: "Reviews", id: arg.productId }, { type: "Products", id: arg.productId }],
    }),
    getWishlist: build.query<WishlistPage, void>({
      query: () => "/wishlist/items?limit=50",
      providesTags: ["Wishlist"],
    }),
    addWishlistItem: build.mutation<Envelope<unknown>, { productId: string }>({
      query: (body) => ({ url: "/wishlist/items", method: "POST", body }),
      invalidatesTags: ["Wishlist"],
    }),
    removeWishlistItem: build.mutation<Envelope<null>, string>({
      query: (productId) => ({ url: `/wishlist/items/${productId}`, method: "DELETE" }),
      invalidatesTags: ["Wishlist"],
    }),
    createOrder: build.mutation<Envelope<CustomerOrder>, OrderRequest>({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      invalidatesTags: ["Products", "Orders", "Taxonomy"],
    }),
    getMyOrders: build.query<{ data: MyOrderSummary[]; meta?: { page: number; limit: number; total: number; totalPages: number } }, void>({
      query: () => "/orders?limit=50",
      providesTags: ["Orders"],
    }),
    getMyOrderById: build.query<Envelope<CustomerOrderDetail>, string>({
      query: (orderId) => `/orders/${orderId}`,
      providesTags: ["Orders"],
    }),
    submitOrderPayment: build.mutation<Envelope<unknown>, { orderId: string; transactionId: string; payerPhone: string; amount: number }>({
      query: ({ orderId, ...body }) => ({ url: `/orders/${orderId}/payment`, method: "POST", body }),
      invalidatesTags: ["Orders"],
    }),
    cancelMyOrder: build.mutation<Envelope<CustomerOrder>, string>({
      query: (orderId) => ({ url: `/orders/${orderId}/cancel`, method: "POST" }),
      invalidatesTags: ["Orders", "Products", "Taxonomy"],
    }),
    submitSupportRequest: build.mutation<Envelope<{ id: string; reference: string; status: string; createdAt: string }>, SupportRequestInput>({
      query: (body) => ({ url: "/support/requests", method: "POST", body }),
    }),
    validateCoupon: build.mutation<Envelope<CouponValidation>, { code: string; subtotal: number }>({
      query: (body) => ({ url: "/coupons/validate", method: "POST", body }),
    }),
    startJewelryTryOn: build.mutation<Envelope<{ sessionId: string; status: string; statusUrl: string }>, FormData>({
      query: (body) => ({ url: "/ai/jewelry/try-on", method: "POST", body }),
    }),
    getJewelryTryOn: build.query<Envelope<{ id: string; status: string; errorMessage?: string | null; images: Array<{ id: string; url: string }> }>, string>({
      query: (sessionId) => `/ai/jewelry/try-on/${sessionId}`,
    }),
    deleteJewelryTryOn: build.mutation<Envelope<null>, string>({
      query: (sessionId) => ({ url: `/ai/jewelry/try-on/${sessionId}`, method: "DELETE" }),
    }),
    saveAiLook: build.mutation<Envelope<{ id: string }>, { generatedImageId: string; title?: string }>({
      query: (body) => ({ url: "/ai/saved-looks", method: "POST", body }), invalidatesTags: ["SavedLooks"],
    }),
    getAiLooks: build.query<Envelope<Array<{ id: string; title?: string; createdAt: string; products: Array<{ id: string; name: string; slug: string }>; imageUrl: string | null }>>, void>({
      query: () => "/ai/saved-looks?limit=50", providesTags: ["SavedLooks"],
    }),
    setAiLookFavorite: build.mutation<Envelope<{ id: string; isFavorite: boolean }>, { id: string; isFavorite: boolean }>({
      query: ({ id, isFavorite }) => ({ url: `/ai/saved-looks/${id}/favorite`, method: "PATCH", body: { isFavorite } }), invalidatesTags: ["SavedLooks"],
    }),
    deleteAiLook: build.mutation<Envelope<null>, string>({
      query: (id) => ({ url: `/ai/saved-looks/${id}`, method: "DELETE" }), invalidatesTags: ["SavedLooks"],
    }),
  }),
});

export const { useSubscribeNewsletterMutation, useGetPromoBarQuery, useGetDeliveryConfigQuery, useGetPaymentMethodsQuery, useGetSavedAddressesQuery, useSaveSavedAddressMutation, useGetStoreFilterOptionsQuery, useGetStoreCategoriesQuery, useGetStoreBrandsQuery, useGetStoreProductsQuery, useGetStoreProductQuery, useGetProductReviewsQuery, useGetRecentProductReviewsQuery, useCreateProductReviewMutation, useGetWishlistQuery, useAddWishlistItemMutation, useRemoveWishlistItemMutation, useCreateOrderMutation, useGetMyOrdersQuery, useGetMyOrderByIdQuery, useSubmitOrderPaymentMutation, useCancelMyOrderMutation, useSubmitSupportRequestMutation, useValidateCouponMutation, useStartJewelryTryOnMutation, useGetJewelryTryOnQuery, useDeleteJewelryTryOnMutation, useSaveAiLookMutation, useGetAiLooksQuery, useDeleteAiLookMutation, useSetAiLookFavoriteMutation } = storefrontApi;

export function mapStoreProductToUi(product: StoreProduct): Product {
  const primaryMedia = product.media?.find((media) => media.isPrimary) || product.media?.[0];
  const image = getImageUrl(primaryMedia?.imageUrl);
  const price = Number(product.salePrice || product.price || 0);
  const originalPrice = product.salePrice ? Number(product.price || 0) : undefined;
  const discountPercent = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : undefined;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand?.name || "Authentic",
    category: product.category?.name || "General",
    subcategory: product.subCategory?.name || "",
    price,
    originalPrice,
    discountPercent,
    rating: product.reviewSummary?.averageRating || 0,
    reviewsCount: product.reviewSummary?.reviewCount || 0,
    inStock: product.stock > 0 || product.variants?.some((variant) => variant.stockQuantity > 0) || false,
    stockQuantity: Math.max(product.stock || 0, ...(product.variants || []).map((variant) => variant.stockQuantity || 0)),
    image,
    hoverImage: getImageUrl(product.media?.[1]?.imageUrl) || image,
    description: product.shortDescription || product.description || "",
    volume: product.variants?.[0]?.volume ? `${product.variants[0].volume}ml` : "Standard",
    tags: product.metadata?.metaKeywords || [],
    isFeatured: product.isFeatured,
    isNewArrival: true,
    productType: product.productType,
  };
}
