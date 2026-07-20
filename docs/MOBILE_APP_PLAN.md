# React Native Mobile App Plan

This document outlines a path from the current PetSitter web app to a React Native mobile application.

## Goals

- Allow pet owners to book sitters from iOS and Android
- Reuse pricing rules and validation already implemented on web
- Provide an admin/dispatcher view (or separate internal app) for booking management
- Integrate with a real backend before production launch

> **Current web app:** The `/admin` route renders `AdminPage` with the page title and nav label **My Bookings**. It lists every submission from `localStorage` in a single demo table — there is no separate customer vs. admin app yet. The screen map below describes a production split.

## Architecture Overview

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[React Web App]
    Mobile[React Native App]
  end

  subgraph shared [Shared Package]
    Types[types/booking]
    Pricing[lib/pricingEngine]
    Validation[utils/validateBookingForm]
    Formatting[utils/formatCurrency]
  end

  subgraph backend [Future Backend]
    API[REST API]
    DB[(PostgreSQL)]
    Auth[Auth Service]
  end

  Web --> shared
  Mobile --> shared
  Web --> API
  Mobile --> API
  API --> DB
  API --> Auth
```





## Monorepo Layout

```
petsitter/
├── apps/
│   ├── web/                 # Current Vite app (moved)
│   └── mobile/              # Expo React Native app
├── packages/
│   └── shared/
│       ├── src/
│       │   ├── types/
│       │   ├── lib/pricingEngine.ts
│       │   └── utils/
│       │       ├── validateBookingForm.ts
│       │       └── formatCurrency.ts
│       └── package.json
└── package.json             # npm/pnpm workspaces root
```

Tools: **pnpm workspaces** or **Turborepo** for build orchestration.

## Screen Map



### Customer app


| Screen           | Web equivalent  | Notes                                          |
| ---------------- | --------------- | ---------------------------------------------- |
| Home / Book      | `/` BookingPage | Native `TextInput`, `Picker`, `DateTimePicker` |
| Confirmation     | success message on `BookingForm` | Inline message after submit; web also links to `/admin` ("My Bookings") |
| Bookings History | N/A (future)    | Per-user list from API; web demo uses `/admin` for all bookings |




### Admin app


| Screen         | Web equivalent     | Notes                           |
| -------------- | ------------------ | ------------------------------- |
| Bookings list  | `/admin` AdminPage | Page title **My Bookings**; `FlatList` with pull-to-refresh on mobile |
| Booking detail | table row          | Tap to view full booking        |




## Shared Logic Migration

Extract without changes:

- `src/types/booking.ts`
- `src/lib/pricingEngine.ts`
- `src/utils/validateBookingForm.ts`
- `src/utils/formatCurrency.ts`

Keep web-specific (replace on mobile):

- `src/hooks/usePricing.ts` — same behavior, but calls `${API_URL}/pricing`
- `src/services/pricingApi.ts` — update base URL for mobile
- `src/services/bookingStorage.ts` — swap `localStorage` for AsyncStorage or API calls

**Platform replacements:**

| Web                     | React Native                                |
| ----------------------- | ------------------------------------------- |
| `localStorage`          | `@react-native-async-storage/async-storage` |
| `fetch('/api/pricing')` | `fetch(\`${API_URL}/pricing\`)`            |
| CSS Modules             | StyleSheet or NativeWind                    |
| React Router            | `@react-navigation/native` stack + tabs     |




## Mobile Tech Stack


| Concern        | Choice                                   | Rationale                              |
| -------------- | ---------------------------------------- | -------------------------------------- |
| Framework      | Expo (SDK 52+)                           | Fast iteration, OTA updates, EAS Build |
| Navigation     | React Navigation 7                       | Industry standard                      |
| Forms          | React Hook Form                          | Pairs well with shared validators      |
| Dates          | `@react-native-community/datetimepicker` | Native date UX                         |
| State / server | TanStack Query                           | Cache pricing quotes and booking lists |
| Testing        | Vitest (shared) + Maestro or Detox       | Maestro is simpler for Expo            |




## API Contract (production target)

The web mock endpoint becomes a real service:

### `POST /api/pricing`

**Request**

```json
{
  "animalType": "dog",
  "hours": 4
}
```

**Response**

```json
{
  "price": 60,
  "currency": "USD"
}
```



### `POST /api/bookings`

**Request**

```json
{
  "firstName": "Alex",
  "lastName": "Rivera",
  "animalName": "Buddy",
  "animalType": "dog",
  "hoursRequested": 3,
  "serviceDate": "2026-07-20"
}
```

**Response**

```json
{
  "id": "uuid",
  "quotedPrice": 50,
  "createdAt": "2026-07-19T21:00:00.000Z"
}
```



### `GET /api/bookings` (admin)

Returns paginated bookings.

## Mobile-Specific Considerations

1. **Offline** — Queue booking submissions when offline; sync when connectivity returns.
2. **Date picker UX** — Use native pickers instead of HTML `<input type="date">`.
3. **Secure storage** — Admin tokens in `expo-secure-store`, not AsyncStorage.
4. **Accessibility** — VoiceOver/TalkBack labels on all form fields.
5. **Analytics** — Track quote views vs. completed bookings to tune conversion.

