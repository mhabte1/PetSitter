# PetSitter

A React + TypeScript web application for booking in-home pet sitting. Customers submit booking requests with live pricing quotes; submitted bookings appear in a list at `/admin` (labeled **My Bookings** in the nav).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Other commands


| Command                    | Description                         |
| -------------------------- | ----------------------------------- |
| `npm run build`            | Type-check and build for production |
| `npm run preview`          | Serve the production build locally  |
| `npm test`                 | Run Vitest unit tests               |
| `npm run test:watch`       | Run Vitest in watch mode            |
| `npm run test:e2e`         | Run Playwright end-to-end tests     |
| `npm run test:e2e:ui`      | Run Playwright with interactive UI  |
| `npm run test:e2e:codegen` | Launch Playwright codegen recorder  |


See [docs/TESTING.md](docs/TESTING.md) for full testing documentation.

## Features

- **Booking form** — first/last name, pet name, animal type (Dog/Cat/Pig), hours (2–8), and service date on `/`
- **Live pricing** — quote updates as selections change, fetched from a mocked `POST /api/pricing` endpoint; the response includes `price` and `currency` (used for live quote formatting)
- **My Bookings** — table of all submissions at `/admin`, with columns for customer, pet, type, hours, service date, quoted price, and submission time
- **Shared layout** — header, logo, and nav (`Book Now` / `My Bookings`) via the `Layout` component
- **Component-based UI** — reusable `FormField`, `AnimalTypeSelect`, `PriceDisplay`, `BookingForm`, and `BookingsList` components
- **Tests** — Vitest unit tests for the pricing engine; Playwright E2E tests for booking and My Bookings flows



## Pricing Model


| Component      | Amount |
| -------------- | ------ |
| Base charge    | $20    |
| Dog (per hour) | +$10   |
| Cat (per hour) | +$5    |
| Pig (per hour) | +$20   |


**Formula:** `total = $20 + (hours × hourly rate for selected animal type)`

Examples:

- 4 hours, Dog → $20 + (4 × $10) = **$60**
- 3 hours, Cat → $20 + (3 × $5) = **$35**
- 2 hours, Pig → $20 + (2 × $20) = **$60**

The pricing engine lives in `src/lib/pricingEngine.ts`. The UI calls it through a mocked REST API (`POST /api/pricing`) served by a Vite dev/preview middleware plugin so the client behaves like a real integrated app.

## Project Structure

```
src/
├── assets/         # Static assets (e.g. logo)
├── components/     # Reusable UI (Layout, BookingForm, BookingsList, …)
├── hooks/          # React hooks (e.g. usePricing)
├── lib/            # Pricing engine + unit tests
├── pages/          # Route-level pages (BookingPage, AdminPage)
├── services/       # pricingApi client and localStorage booking storage
├── types/          # Shared TypeScript types
└── utils/          # Form validation and currency formatting helpers
e2e/                # Playwright feature tests
docs/               # Testing and mobile app planning docs
```



## Assumptions

These assumptions guided design and implementation. They should be validated with stakeholders before production use.

### Product & business

1. **Single pet per booking** — Each submission covers one animal. Multi-pet bookings would require line items or quantity fields.
2. **Fixed animal types** — Only Dog, Cat, and Pig are supported. Exotic or other animals are out of scope.
3. **Whole-hour increments** — Hours are integers from 2 to 8 inclusive. Partial hours (e.g. 2.5) are rejected.
4. **Same-day bookings allowed** — Service date may be today, but not in the past.
5. **Quote at submission time** — The price shown when the user submits is stored on the booking. Later pricing rule changes do not retroactively update existing bookings.
6. **USD only** — All amounts are US dollars with no tax, fees, or discounts.
7. **No payment processing** — Submitting a booking is a request only; payment integration is future work.



### Technical

1. **No backend persistence (demo)** — Bookings are stored in `localStorage`. Refreshing on another device or browser will not show the same data. Production would use a real API and database.
2. **My Bookings is unauthenticated** — The `/admin` route is publicly accessible in this demo. Production would require role-based auth.
3. **Mock pricing API** — `POST /api/pricing` is implemented as Vite middleware for local dev and preview (`npm run dev`, `npm run preview`). A deployed static build without a backend would need a real pricing service.
4. **Browser support** — Targets modern evergreen browsers (Chrome, Firefox, Safari, Edge).
5. **Accessibility baseline** — Forms use labels, `aria-invalid`, and live regions for quotes; full WCAG audit is not included.



### UX

1. **English only** — Copy and date/currency formatting use `en-US` locale.
2. **Desktop-first layout** — Responsive grid adapts to mobile, but the My Bookings table horizontal scroll is expected on small screens.



## Mobile App Plan (React Native)

A companion mobile app would reuse business logic and mirror the web flows. See [docs/MOBILE_APP_PLAN.md](docs/MOBILE_APP_PLAN.md) for architecture, screen map, tech stack, and API contract.

### High-level approach


| Layer         | Web (current)        | Mobile (planned)                       |
| ------------- | -------------------- | -------------------------------------- |
| UI            | React + CSS Modules  | React Native + shared design tokens    |
| Routing       | React Router         | React Navigation                       |
| Pricing logic | `pricingEngine.ts`   | Shared npm package or monorepo package |
| API           | Vite mock middleware | Real backend REST API                  |
| Storage       | localStorage         | AsyncStorage + secure token storage    |
| Tests         | Vitest + Playwright  | Jest/Vitest + Detox or Maestro         |




## AI-Assisted Development

This project was built with Cursor (AI-assisted coding). AI accelerated scaffolding and documentation, but every output was reviewed, edited, and validated locally before it was kept. Below is how AI was used in four areas.

### Mock pricing API

I used AI to design and implement a lightweight REST-style pricing endpoint without standing up a separate backend:

- **Vite middleware plugin** (`vite.config.ts`) — AI helped draft a `POST /api/pricing` handler that parses JSON, delegates to `calculatePrice`, and returns `{ price, currency }` with proper error responses. The plugin runs in both dev and preview modes so the UI behaves like a real integrated app.
- **API client** (`src/services/pricingApi.ts`) — AI generated the typed `fetchQuotedPrice` wrapper with abort-signal support for the live quote hook.
- **`usePricing` hook** (`src/hooks/usePricing.ts`) — Fetches quotes from the mock API and passes `price` and `currency` into `PriceDisplay`.
- **Contract alignment** — AI suggested matching request/response shapes to the production API sketch in [docs/MOBILE_APP_PLAN.md](docs/MOBILE_APP_PLAN.md), making a future backend swap straightforward.

I reviewed the middleware for edge cases (invalid JSON, wrong method/path) and confirmed quotes in the browser before committing the pattern.

### Detailed documentation

AI helped produce two reference documents that go beyond what fits in this README:


| Document                                           | Purpose                                                                                              |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [docs/TESTING.md](docs/TESTING.md)                 | Full Vitest and Playwright guide — commands, codegen workflow, CI example, troubleshooting |
| [docs/MOBILE_APP_PLAN.md](docs/MOBILE_APP_PLAN.md) | React Native overview — architecture, monorepo layout, screen map, tech stack, API contract          |


Prompts focused on accuracy to the existing codebase (file paths, npm scripts, pricing rules) rather than generic templates. I edited both docs to match project conventions and removed speculative content that did not apply.

### Test writing

AI assisted with both test layers:

- **Unit tests** (`src/lib/pricingEngine.test.ts`) — Generated cases for each animal type, min/max hour bounds, and validation errors. I verified expected dollar amounts against the pricing table in this README.

**Playwright E2E**

- **Configuration** (`playwright.config.ts`, `package.json` scripts) — AI helped set up Playwright for this project: Chromium as the test browser, `baseURL` pointing at the Vite dev server, automatic `webServer` startup, and npm scripts for headless runs, UI mode, and codegen recording.
- **Starter specs** (`e2e/booking.spec.ts`) — AI drafted initial specs for live quote updates, booking → My Bookings flow, validation errors, and empty bookings state. Tests use stable `data-testid` selectors and reset `localStorage` in `beforeEach` for isolation.
- **Developer docs for recording** — AI wrote the Playwright sections of [docs/TESTING.md](docs/TESTING.md) so other developers can follow the guide, run `npm run test:e2e:codegen`, record a browser session, and turn that recording into new E2E test suites without starting from scratch.

All tests are runnable via `npm test` and `npm run test:e2e`.

### React Native mobile plan

AI helped draft a concise mobile overview in [docs/MOBILE_APP_PLAN.md](docs/MOBILE_APP_PLAN.md):

1. **Architecture** — Mermaid diagram and monorepo layout (`apps/web`, `apps/mobile`, `packages/shared`) for sharing `pricingEngine`, types, and validators.
2. **Screen map** — Customer booking flow and My Bookings list mapped to React Native equivalents (Expo, React Navigation, native pickers).
3. **Production API contract** — `POST /api/pricing`, `POST /api/bookings`, and `GET /api/bookings` request/response schemas derived from the current web mock.



### How I worked with AI

- **Prompt with context** — Referenced existing files (`pricingEngine.ts`, form validation rules) so generated code matched project types and conventions.
- **Review before merge** — Ran the dev server, unit tests, and E2E suite after each AI-generated change.
- **Documentation** — Asked AI to expand sections in detail until the docs were self-contained for another developer.

AI was a pair-programming and documentation accelerator, not a substitute for manual verification of pricing logic, UX, and test behavior.