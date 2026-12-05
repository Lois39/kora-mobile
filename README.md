# Kora

A mobile storefront for a modern African fashion and lifestyle brand, built with Expo and React Native.

Kora sells ready-to-wear, accessories, footwear and homeware made by independent workshops in Nigeria: adire from Abeokuta, leather from Aba, ceramics from Ilorin. The app covers the whole shopping journey a customer in Lagos or Abuja expects: browse, filter, search, save, buy and track. Prices are in naira, delivery rules follow Nigerian logistics (Lagos-only express and pick-up, pay on delivery), and the catalogue reads like a real brand rather than placeholder data. It is a portfolio project, so the backend is a typed mock API and payment is simulated.

![Screenshot](docs/screenshot.png)

## Features

- **Onboarding**: two slides, shown once and remembered.
- **Home**: featured "Harmattan Edit" collection, category chips, "New in" and "Best sellers" rails, pull to refresh.
- **Catalogue**: two-column grid, sorting (featured, newest, price up and down) and a filter sheet for category, price band and size in stock.
- **Search**: debounced, accent-insensitive search ("ife" finds "Ìfẹ"), recent searches, popular suggestions and an empty state.
- **Product detail**: image carousel, colour and size selection with sold-out variants disabled, "only N left" warnings, size required before adding to the bag, wishlist toggle and "Complete the look" suggestions.
- **Bag**: quantity stepper capped at stock, remove with undo, subtotal, delivery and total, and a progress bar towards free delivery (₦150,000).
- **Checkout** in three steps: address (saved or new, Nigerian phone and state validation), delivery method (express and pick-up only offered for Lagos), and payment (card form with Luhn, expiry and CVC checks, or pay on delivery up to ₦250,000). Payment is clearly labelled as a demo.
- **Orders**: confirmation screen, order history and an order detail page with a status timeline.
- **Wishlist** and **Profile** tabs: saved pieces, name, saved addresses, orders link, app version.
- Bag, wishlist, orders, profile and onboarding state survive app restarts.

## Tech stack

| Area | Choice |
| --- | --- |
| App | Expo SDK 54, React Native 0.81 (New Architecture), React 19.1, TypeScript (strict) |
| Navigation | expo-router 6 (file-based, typed routes): stack + bottom tabs |
| Server state | TanStack Query 5 over a typed mock API |
| Client state | Zustand 5 with `persist` and AsyncStorage (localStorage on web) |
| UI | react-native-reanimated 4, expo-image, Fraunces and Inter via `@expo-google-fonts`, Ionicons |
| Tooling | ESLint (eslint-config-expo), Jest with jest-expo, React Native Testing Library |

## Architecture

```
src/
├── app/                      # Routes only (expo-router)
│   ├── _layout.tsx           # Fonts, store hydration, QueryClient, root stack
│   ├── onboarding.tsx
│   ├── (tabs)/               # Home, Search, Wishlist, Bag, Profile
│   ├── shop.tsx              # Catalogue: ?category= ?collection= ?sort=
│   ├── product/[id].tsx
│   ├── checkout/             # Nested stack: index (address) → delivery → payment
│   ├── order-confirmed/[id].tsx
│   └── orders/               # List and detail
├── features/                 # Domain logic and domain components
│   ├── cart/                 # cart.ts (pure functions + tests), line item, summary, progress bar
│   ├── catalogue/            # Product card, rail, grid, filter and sort sheets
│   ├── checkout/             # validation.ts (+ tests), step indicator, state picker
│   ├── orders/               # status.ts (+ tests), timeline
│   ├── product/              # Carousel, colour and size pickers
│   └── wishlist/
├── data/                     # Types, catalogue, mock API, query hooks, delivery rules
├── stores/                   # Zustand stores (cart, wishlist, orders, profile, app, checkout)
├── components/ui/            # Text, Button, IconButton, Chip, Price, Sheet, Skeleton, ...
├── hooks/                    # useDebouncedValue, useNow
├── lib/                      # money.ts, query client
└── theme/                    # Design tokens: colour, spacing, radius, typography
```

### State: server data versus client data

The app draws a hard line between two kinds of state:

- **Catalogue data** (products, categories, collections) belongs to "the server". Screens only reach it through TanStack Query hooks in `src/data/queries.ts`, keyed by a central `queryKeys` factory. Query handles caching (5-minute stale time), de-duplication, retries and loading and error flags, so no screen holds its own copy of a product.
- **User data** (bag, wishlist, orders, profile, onboarding flag, recent searches) is owned by the device. Each lives in a small Zustand store, persisted to AsyncStorage under a `kora.*` key with a version number for future migrations. The root layout waits for every store to rehydrate (`useStoresHydrated`) before hiding the splash screen, so the bag badge or onboarding redirect never flickers.
- **Checkout progress** is a separate, deliberately non-persisted store: an abandoned checkout starts fresh, while the bag itself survives.

The wishlist stores product ids only and fetches the products through Query, so prices and stock are always current. Bag lines store a snapshot (name, image, unit price, stock at the time) because that is what the customer agreed to pay, and it is what an order records.

### Cart rules as pure functions

`src/features/cart/cart.ts` holds the business rules: `addItem` merges a variant into an existing line and clamps to stock and a per-line cap; `updateQty` removes a line at zero; `restoreItem` puts an undone removal back where it was; `totals` computes subtotal, delivery (free standard delivery above ₦150,000, express always charged, pick-up free) and progress towards the threshold. The Zustand store is a thin wrapper around these, which is why they can be tested exhaustively without rendering anything.

### Money

All amounts are **integer kobo** (₦1 = 100 kobo). The catalogue is written in naira for readability and converted once with `naira()`; from then on everything is integer arithmetic, so summing a bag can never produce `₦137,000.00000001`. Formatting happens only at the edges, in `formatNaira()` (via `Intl.NumberFormat('en-NG', { currency: 'NGN' })`) and the `<Price>` component. `formatNaira` throws on non-integer input to surface a float leak immediately rather than silently rounding it.

### Mock API

`src/data/api.ts` defines a `KoraApi` interface and `createMockApi()`, which serves the static catalogue the way a network would:

- every call is async with 250–750 ms of latency, so skeletons are visible;
- reads fail about 8% of the time with an `ApiError(503)`, and unknown ids return a 404, so error states and retry buttons are exercised during normal use (Query retries once, but never on a 404);
- responses are deep copies, so callers cannot mutate "server" data;
- filtering and sorting run through the same pure `applyQuery()` that the tests cover.

Latency, failure rate and the random source are injectable, which is how the tests make it deterministic. Replacing the mock with a real backend means implementing `KoraApi` with `fetch`; nothing in `src/app` would change.

### Other decisions

- **Order status is simulated from elapsed time** (`orderStatusAt`): minutes stand in for days, so a demo order visibly moves from "placed" to "on its way". A real app would read this from a fulfilment service.
- **Card details are never stored.** The payment step keeps only the brand and last four digits on the order.
- **Design tokens** in `src/theme` drive every colour, spacing step, radius and type style: warm off-white, near-black text, one terracotta accent and an olive success colour, with Fraunces for display type and Inter for body text.
- **Accessibility**: every icon-only control has a label, small targets get `hitSlop`, chips, radios and the progress bar expose roles and state, live regions announce errors and toasts, and text scaling is capped at 1.4x so layouts hold.
- **Animation is restrained**: a spring on button press, a "pop" when saving to the wishlist, the free-delivery bar, the sheet slide-in and skeleton shimmer, all on Reanimated (using `get()`/`set()` so they work with the React Compiler, which is enabled).

## Getting started

### Prerequisites

- Node.js 20 or later
- For a device: the Expo Go app (SDK 54), or an iOS simulator or Android emulator

No environment variables or API keys are needed.

### Install and run

```bash
npm install
npm start          # then press i, a or w, or scan the QR code with Expo Go
npm run web        # web only
```

### Quality checks

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # expo lint
npm test           # jest
npx expo-doctor    # dependency and config health
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` / `ios` / `web` | Start and open on a platform |
| `npm run typecheck` | Type-check the project |
| `npm run lint` | Lint with the Expo ESLint config |
| `npm test` | Run unit and component tests |

## Testing

Tests sit next to the code they cover:

- `features/cart/cart.test.ts`: merging, stock and per-line clamping, undo position, delivery fees and the free-delivery threshold.
- `data/query.test.ts`: filtering, sorting, accent-insensitive search and catalogue integrity (unique ids, integer prices, valid cross-links, a variant for every colour and size).
- `data/api.test.ts`: 404s, injected failures, copy-on-read and order placement.
- `features/checkout/validation.test.ts`: Nigerian phone numbers, Luhn, expiry, card brands and the pay-on-delivery limit.
- `features/orders/status.test.ts` and `lib/money.test.ts`.
- `components/ui/*.test.tsx`: the quantity stepper and price components through React Native Testing Library, queried by accessibility label.

## Roadmap and known limitations

- The API is mocked in-process; there is no real backend, authentication or inventory reservation.
- Payment is simulated. A production build would hand off to a provider SDK such as Paystack or Flutterwave and never touch raw card numbers.
- Order status is derived from the clock, not from a fulfilment system.
- Product images are hot-linked from Unsplash and are illustrative, not photos of the products described.
- No end-to-end tests yet; Maestro flows for browse → add to bag → checkout would be the next step.
- Light theme only.

## Author

Lois Okereke · [GitHub](https://github.com/Lois39) · [LinkedIn](https://linkedin.com/in/loisokereke)
