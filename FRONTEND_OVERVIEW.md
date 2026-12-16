# SHOB Now Frontend Overview

## Project summary

SHOB Now is a responsive e-commerce frontend built with React 19, TypeScript, and Vite. It uses React Router for navigation, Redux Toolkit for client state, and API-powered product, account, order, and content data. The interface includes a public storefront, authentication flows, a customer dashboard, and an admin dashboard.

The application entry point renders the shared layout and route tree. See [`src/routes/Routes.tsx`](src/routes/Routes.tsx), [`src/Layout/Layout.tsx`](src/Layout/Layout.tsx), and [`src/App.tsx`](src/App.tsx).

## Shared storefront shell

Most public shopping pages share:

- A promotional strip with optional countdown timer.
- A responsive navigation bar with category access, product search, Shop/Categories/Brands/Offers links, wishlist, cart, and login/logout.
- A dynamic footer with category links, useful links, payment marks, social links, and copyright.
- A cart drawer and floating AI assistant.

Authentication screens and the full-screen assistant hide the standard navigation/footer layout. The shared shell is implemented in [`src/Layout/Layout.tsx`](src/Layout/Layout.tsx), [`src/components/Home/Shared/NavBar.tsx`](src/components/Home/Shared/NavBar.tsx), and [`src/components/Home/Shared/Footer.tsx`](src/components/Home/Shared/Footer.tsx).

## Public storefront pages

### Home (`/`)

The home page is assembled from API-backed storefront sections in [`src/pages/Home.tsx`](src/pages/Home.tsx):

1. **Hero banners** - one large rotating primary banner and four supporting promotional banners.
2. **Brand marquee** - horizontally scrolling brand logos/names.
3. **Category sections** - dynamically rendered categories with subcategory capsule cards.
4. **New arrivals** - product cards with quick view and wishlist controls.
5. **Promotional carousel** - scheduled campaign slide.
6. **Top selling** - popular/bestselling product cards.
7. **Dual promotional banners** - two mid-page campaigns.
8. **Featured products** - carousel of sale products.
9. **Customer reviews** - review carousel followed by promotional footer banners.
10. **VIP newsletter** - email subscription form.

The main components are under [`src/components/Home/Hero/`](src/components/Home/Hero/) and [`src/components/Home/LandingPage/`](src/components/Home/LandingPage/).

### Shopping and discovery

- **Shop (`/shop`, `/products`)** - searchable catalog with category, subcategory, brand, price, stock, sale, rating, and sort filters; grid/list views; pagination; quick view; wishlist; and newsletter signup. See [`src/pages/Shop.tsx`](src/pages/Shop.tsx).
- **Categories (`/categories`)** - category introduction and shopping-benefit strip, category search and cards, selected-category subcategories, product links, and popular shopping shortcuts. See [`src/pages/Categories.tsx`](src/pages/Categories.tsx).
- **Brands (`/brands`)** - brand introduction and benefits, search, category and alphabetical filters, sorting, brand cards, and a featured brand. See [`src/pages/Brands.tsx`](src/pages/Brands.tsx).
- **Top Selling (`/top-selling`, `/top-sellings`)** - promotional banner, bestselling products, new arrivals, and newsletter signup. See [`src/pages/TopSelling.tsx`](src/pages/TopSelling.tsx).
- **Product details (`/product/:slug`, `/products/:slug`)** - image gallery, brand/name, rating, price and discount, stock and variants, quantity, add-to-cart and Buy Now actions, wishlist, and a product-category-specific AI feature. Tabs cover **Overview**, **How to Use** (or jewelry care instructions), **Ingredients**, **Reviews**, and **FAQ**. Overview can include product highlights, frequently bought together, related products, and product information. See [`src/pages/ProductDetails.tsx`](src/pages/ProductDetails.tsx).

### Cart and checkout

- **Cart (`/cart`)** - item list and quantity controls, delivery progress and location, coupon entry, order summary, and recommended products. See [`src/pages/Cart.tsx`](src/pages/Cart.tsx).
- **Checkout (`/payment`, `/checkout`)** - customer and delivery details, saved addresses for signed-in users, delivery area and fee, payment selection, coupon, order summary, and order confirmation. See [`src/pages/Payment.tsx`](src/pages/Payment.tsx).

### AI shopping features

- **AI Beauty Assistant (`/assistant`)** - conversation list/history, new chat, text/photo/voice input, response playback, and an AI identity/product-proof panel. See [`src/pages/Assistant.tsx`](src/pages/Assistant.tsx).
- **AI Try-On Studio (`/ai-try-on`)** - photo upload, eligible product selection, search and filters, consent before image processing, preview and comparison controls, and saved-look access. See [`src/pages/AiTryOnStudio.tsx`](src/pages/AiTryOnStudio.tsx).

### Company and policy pages

- **About (`/about`, `/about-us`)** - brand introduction, statistics, story and mission, trust pillars, core values, and shopping/contact calls to action. See [`src/pages/AboutUs.tsx`](src/pages/AboutUs.tsx).
- **Contact (`/contact`)** - support contact channels, office details, support request form, operating information, messaging links, and FAQs. See [`src/pages/Contact.tsx`](src/pages/Contact.tsx).
- **Careers (`/career`, `/careers`)** - company introduction, employee benefits, department filters, job listings, application form, and general resume contact. See [`src/pages/Career.tsx`](src/pages/Career.tsx).
- **Delivery policy (`/delivery-policy`)** - API-provided delivery threshold and rates, packaging, courier network, delivery notes, and support link. See [`src/pages/DeliveryPolicy.tsx`](src/pages/DeliveryPolicy.tsx).
- **Refund policy (`/refund-policy`, `/refund-and-return-policy`)** - guarantee, return steps, eligible/ineligible reasons, refund timelines, and support link. See [`src/pages/RefundPolicy.tsx`](src/pages/RefundPolicy.tsx).
- **Privacy (`/privacy`, `/privacy-policy`)** - information collected, how it is used/shared, security, cookies, and customer privacy rights. See [`src/pages/PrivacyPolicy.tsx`](src/pages/PrivacyPolicy.tsx).
- **Terms (`/terms`, `/terms-and-conditions`)** - eligibility, product claims, pricing and payments, order cancellation, intellectual property, and governing law. See [`src/pages/Terms.tsx`](src/pages/Terms.tsx).

Unknown paths render the not-found page in [`src/pages/NotFound.tsx`](src/pages/NotFound.tsx).

## Authentication pages

The authentication flow includes login, registration, forgot password, OTP/code verification, password reset, and social-auth callback pages. Login and signup offer Google, Facebook, and TikTok options. See [`src/Authentication/`](src/Authentication/).

## Customer dashboard

The signed-in customer area is mounted under `/user-dashboard` and protected by `PrivateRoute`. Its pages include:

- **Dashboard** - welcome banner, order/profile/wishlist/purchase statistics, popular products, cart summary, and offers.
- **Orders** - current orders and their status.
- **Wishlist** - saved products.
- **Profile** - account information, password change, and saved delivery addresses.
- **Purchase history** - delivered orders and lifetime spend.
- **My AI Looks** - saved try-on previews, filters, favorites, product links, download, and delete actions.

See [`src/UserDashboard/pages/`](src/UserDashboard/pages/) and [`src/UserDashboard/components/Dashboard.tsx`](src/UserDashboard/components/Dashboard.tsx). Legacy `/client-dashboard` routes redirect to the corresponding customer dashboard pages.

## Admin dashboard

The admin area uses a dedicated sidebar/navigation shell and provides:

- Dashboard analytics.
- Product and inventory management, including a product setup wizard.
- Category and brand management.
- Homepage banners and a separate promotional carousel manager.
- Order management, including phone-confirmation orders.
- Customer/user management and account details.
- Activity and error logs.
- Newsletter subscriber management.
- Support request inbox.
- AI try-on configuration and reference asset approval.
- Coupon management, settings, and system maintenance.

The pages are registered in [`src/routes/Routes.tsx`](src/routes/Routes.tsx) and implemented in [`src/AdminDashboard/pages/`](src/AdminDashboard/pages/).

## Recommended animation plan

The following are design suggestions to make the storefront feel polished and lively; they are **not a claim that every animation is already implemented**. Each entry identifies the section name, the animation name, and what moves. Keep motion short and subtle, and respect the user's reduced-motion preference.

### Shared shell

| Section name | Animation name | What moves |
|---|---|---|
| Page changes | **Soft Fade Transition** | The new page fades in with a small upward movement. |
| Navigation bar | **Sticky Header Settle** | The header gently settles into place; keep it still while scrolling. |
| Promotional strip | **Offer Pulse** | A small offer icon or countdown emphasis pulses very lightly, not the whole bar. |
| Cart drawer | **Side Drawer Slide** | The drawer slides in from the right and the background dims. |
| Floating assistant | **Gentle Float** | The assistant button drifts a few pixels up and down; pause when hovered or focused. |
| Footer links | **Underline Sweep** | The underline animates in on hover/focus. |

### Home page

| Section name | Animation name | What moves |
|---|---|---|
| Hero banner grid | **Ken Burns Crossfade** | Banner images slowly zoom while slides crossfade; text and CTA enter with a short fade-up. |
| Brand marquee | **Logo Marquee** | Brand logos move horizontally at a steady, slow pace; pause on hover/focus. |
| Category capsules | **Staggered Capsule Rise** | Category cards rise and fade in one after another; add a small hover lift. |
| New arrivals | **Staggered Product Reveal** | Product cards fade up in a short sequence; image zooms slightly on hover. |
| Promotional carousel | **Campaign Crossfade** | The active promotion fades into the next slide; indicators animate to show selection. |
| Top-selling products | **Staggered Product Reveal** | Product cards appear in a measured sequence; quick-view affordance fades in on hover. |
| Dual promo banners | **Scroll Reveal** | Each banner fades and moves upward slightly as it enters the viewport. |
| Featured products | **3D Product Fan** | The center card stays prominent while neighboring cards shift and scale as the user changes slides. |
| Customer reviews | **Review Track Glide** | Review cards glide horizontally with the carousel controls; pagination dots update smoothly. |
| Footer campaign banners | **Banner Image Drift** | Banner artwork has a very subtle hover zoom; keep text and links stationary. |
| VIP newsletter | **Newsletter Fade-Up** | The signup panel fades up into view; the submit button has a brief press state. |

### Shopping and product pages

| Section name | Animation name | What moves |
|---|---|---|
| Shop filters | **Filter Panel Slide** | The mobile filter panel slides in/out; desktop filters remain stable. |
| Shop product results | **Grid Stagger** | Visible product cards fade in with a slight upward offset after filters change. |
| Quick view | **Quick View Pop** | The product dialog scales up slightly and fades in; the backdrop fades in behind it. |
| Category directory | **Category Card Cascade** | Category tiles appear in a short stagger; selected-category details fade in below. |
| Brand directory | **Alphabet Filter Glide** | The active alphabet indicator slides to the selected letter; brand cards fade in after filtering. |
| Top-selling page | **Campaign Crossfade + Grid Stagger** | The promotion fades between slides and product cards appear in a short sequence. |
| Product gallery | **Image Crossfade** | The main product image crossfades when a thumbnail or arrow is selected. |
| Product information tabs | **Tab Underline Glide** | The active underline slides between Overview, How to Use, Ingredients, Reviews, and FAQ. |
| Product actions | **Button Press / Heart Pop** | Add-to-cart gives a subtle press confirmation; the wishlist heart briefly scales when toggled. |
| Related/bundle products | **Bundle Card Rise** | Related cards rise slightly on hover; selected bundle markers animate into place. |

### Cart, checkout, and AI

| Section name | Animation name | What moves |
|---|---|---|
| Cart items | **Cart Row Fade** | Rows fade in/out when items are added or removed; quantity changes update totals smoothly. |
| Delivery progress | **Progress Fill** | The progress indicator fills smoothly as the cart approaches free delivery. |
| Order summary | **Total Count-Up** | Discount and total values transition smoothly when the coupon or delivery area changes. |
| Checkout completion | **Success Check Draw** | A checkmark draws in when the order is confirmed; avoid disruptive confetti. |
| AI assistant conversation | **Chat Message Rise** | New messages slide up a few pixels and fade in; show a subtle typing indicator while waiting. |
| Assistant sidebar | **Conversation Drawer Slide** | The conversation list slides in on mobile and settles without shifting the chat unexpectedly. |
| AI try-on upload | **Upload Zone Glow** | The upload target highlights on drag-over and the photo preview fades in after selection. |
| Try-on comparison | **Before/After Wipe** | A draggable divider reveals the generated preview; compare cards fade into the comparison view. |
| Try-on processing | **Progress Shimmer** | A contained progress indicator shimmers while processing, with clear status text. |

### Information, authentication, and dashboards

| Section name | Animation name | What moves |
|---|---|---|
| About page | **Story Reveal** | Statistics count up once when visible; story and value cards fade up in a stagger. |
| Contact page | **Contact Card Rise** | Contact channel cards rise slightly on hover; FAQ answers expand/collapse smoothly. |
| Careers page | **Job List Stagger** | Job cards fade in one after another; the application dialog scales/fades in. |
| Policy pages | **Section Fade-Up** | Policy sections appear gently as the reader scrolls; keep reading text motion-free. |
| Login/signup/recovery | **Form Card Fade** | The form card fades up on entry; validation and success messages fade in near the related field. |
| Customer dashboard | **Dashboard Card Stagger** | Summary cards and product cards reveal in sequence; cart totals update smoothly. |
| Customer orders/wishlist/history | **List Row Reveal** | Rows/cards fade in on initial load; status changes use a short color transition. |
| Profile and addresses | **Form Section Expand** | Address forms expand/collapse smoothly; saved-address selection gets a clear highlight. |
| My AI Looks | **Lookbook Grid Stagger** | Saved previews reveal in a short sequence; favorite heart briefly scales when toggled. |
| Admin dashboard | **Metric Count-Up** | Dashboard metrics count up once; tables and cards use restrained fade-in, not continuous motion. |
| Admin dialogs and sidebars | **Dialog Scale / Sidebar Slide** | Dialogs fade and scale in; mobile navigation slides in from the side. |

Avoid animating large blocks continuously, moving text while it is being read, or delaying core actions. Use `prefers-reduced-motion` to disable or simplify nonessential movement, and ensure all hover animations also have keyboard-focus equivalents.

## Navigation and behavior notes

These are observations from the route and page source; verify against the intended UX before changing behavior:

1. **Admin route guard:** `/admin-dashboard` renders `AdminLayout` directly. The `AdminRoute` wrapper is commented out in the route configuration, and `AdminLayout` does not enforce a role check. The backend must still authorize all admin API requests; consider restoring a frontend guard as well. See [`src/routes/Routes.tsx`](src/routes/Routes.tsx) and [`src/routes/AdminRoute.tsx`](src/routes/AdminRoute.tsx).
2. **Footer links to unregistered paths:** the footer links to `/shipping`, `/returns`, `/track-order`, and `/guidelines`, but those paths are not registered in the route tree. The delivery and refund pages instead use `/delivery-policy` and `/refund-policy`. See [`src/components/Home/Shared/Footer.tsx`](src/components/Home/Shared/Footer.tsx) and [`src/routes/Routes.tsx`](src/routes/Routes.tsx).
3. **Path-based category/brand routes:** `/category/:categorySlug` and `/brand/:brandSlug` render the Shop page, while Shop initializes its filters from query parameters. These path parameters are not used to select the corresponding filter.
4. **Offers route:** `/offers` renders Shop, but the route does not add an offers filter. The Shop page reads category, subcategory, brand, search, and sort parameters, not an `offers` path.
5. **Career applications:** the application form currently displays a success message after a timeout; it does not submit the application to a backend endpoint. See [`src/pages/Career.tsx`](src/pages/Career.tsx).
6. **Brand copy inconsistency:** some About, Career, Terms, and Privacy page content refers to “ShobNow,” while the rest of the storefront is branded SHOB Now.
