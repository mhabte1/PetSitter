# Testing Guide

PetSitter uses two test layers:

1. **Unit tests (Vitest)** — fast, isolated tests for the pricing engine
2. **E2E tests (Playwright)** — full browser tests for the booking form and admin pages

## Prerequisites

```bash
npm install
npx playwright install chromium
```

Playwright browsers are only required for E2E tests. Vitest runs without them.

## Unit Tests (Vitest)

Vitest is configured inside `vite.config.ts` and uses the same Vite aliases (`@/…`) as the app.

### Run tests

```bash
# Single run (CI-friendly)
npm test

# Watch mode while developing
npm run test:watch
```

### What is covered

| File | Focus |
| --- | --- |
| `src/lib/pricingEngine.test.ts` | Base charge, hourly rates per animal, min/max hours, validation |

### Writing unit tests

Place tests next to the module under test:

```
src/lib/pricingEngine.ts
src/lib/pricingEngine.test.ts
```

Example pattern:

```typescript
import { describe, expect, it } from 'vitest';
import { calculatePrice } from '@/lib/pricingEngine';

describe('calculatePrice', () => {
  it('charges base plus dog hourly rate', () => {
    expect(calculatePrice('dog', 4)).toBe(60);
  });
});
```

### Configuration

- **Environment:** `node` (unit tests target pure logic, not the DOM)
- **Globals:** `describe`, `it`, `expect` are available without imports (optional)

## E2E Tests (Playwright)

Playwright drives a real browser against the running Vite dev server. Configuration lives in `playwright.config.ts`.

### Run E2E tests

```bash
# Headless (default)
npm run test:e2e

# Interactive UI mode — debug steps, watch traces
npm run test:e2e:ui
```

Playwright starts `npm run dev` automatically unless a server is already running on port 5173.

### What is covered

| Spec | Scenarios |
| --- | --- |
| `e2e/booking.spec.ts` | Live quote updates, successful booking submission, validation errors |
| `e2e/booking.spec.ts` | Admin empty state, booking appears in admin table |

### Test data

E2E tests clear `localStorage` before each run so bookings do not leak between tests.

Selectors use `data-testid` attributes for stability:

- `booking-form`, `first-name-input`, `quoted-price`, `submit-booking`
- `bookings-table`, `bookings-empty`

## Recording tests with Playwright Codegen

Playwright can record your interactions in the browser and generate test code. This demonstrates how quickly E2E tests can be bootstrapped from a manual session.

### Step 1 — Start the app

```bash
npm run dev
```

### Step 2 — Open the recorder

In a second terminal:

```bash
npm run test:e2e:codegen
```

This opens:

- A browser window pointed at `http://localhost:5173`
- The Playwright Inspector with generated code

### Step 3 — Record a session

1. Fill out the booking form (name, pet, type, hours, date).
2. Watch the quote update in the Live Quote panel.
3. Submit the booking.
4. Navigate to **Admin** and verify the row appears.

Playwright writes actions like:

```typescript
await page.getByTestId('first-name-input').fill('Alex');
await page.getByTestId('submit-booking').click();
await page.getByRole('link', { name: 'Admin' }).click();
```

### Step 4 — Save the generated test

Copy the generated code into `e2e/` (e.g. `e2e/recorded-booking.spec.ts`), refine assertions, and run:

```bash
npm run test:e2e
```

The committed tests in `e2e/booking.spec.ts` were written to match what codegen produces, with added assertions and setup/teardown.

### Codegen tips

- Prefer `getByRole` and `getByTestId` over brittle CSS selectors.
- Add `await expect(...)` assertions after key steps.
- Use `test.beforeEach` to reset `localStorage` for isolated runs.
- Run with `--ui` to step through failures with traces.

## CI recommendations

```yaml
# Example GitHub Actions steps
- run: npm ci
- run: npm test
- run: npx playwright install --with-deps chromium
- run: npm run test:e2e
```

Set `CI=true` so Playwright does not reuse an existing dev server and enables retries.

## Troubleshooting

| Issue | Fix |
| --- | --- |
| E2E timeout on startup | Ensure port 5173 is free or set `reuseExistingServer: true` locally |
| Quote shows "Calculating…" forever | Dev server must be running — pricing uses `POST /api/pricing` middleware |
| Stale bookings in admin during manual testing | Clear site data or run E2E tests which reset `localStorage` |
| Playwright browser missing | Run `npx playwright install chromium` |
