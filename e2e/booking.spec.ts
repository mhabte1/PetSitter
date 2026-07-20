import { test, expect, type Page } from '@playwright/test';

function tomorrowIsoDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

async function selectAnimalType(page: Page, label: 'Dog' | 'Cat' | 'Pig') {
  await page.getByTestId('animal-type-select').click();
  await page.getByRole('option', { name: label }).click();
}

test.describe('Booking flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('shows live quote updates when animal type and hours change', async ({ page }) => {
    await selectAnimalType(page, 'Dog');
    await page.getByTestId('hours-input').fill('4');

    await expect(page.getByTestId('quoted-price')).toHaveText('$60.00');

    await selectAnimalType(page, 'Cat');
    await expect(page.getByTestId('quoted-price')).toHaveText('$40.00');

    await selectAnimalType(page, 'Pig');
    await page.getByTestId('hours-input').fill('2');
    await expect(page.getByTestId('quoted-price')).toHaveText('$60.00');
  });

  test('submits a booking and displays it on the My Bookings page', async ({ page }) => {
    const serviceDate = tomorrowIsoDate();

    await page.getByTestId('first-name-input').fill('Alex');
    await page.getByTestId('last-name-input').fill('Rivera');
    await page.getByTestId('animal-name-input').fill('Buddy');
    await selectAnimalType(page, 'Dog');
    await page.getByTestId('hours-input').fill('3');
    await page.getByTestId('service-date-input').fill(serviceDate);

    await expect(page.getByTestId('quoted-price')).toHaveText('$50.00');
    await page.getByTestId('submit-booking').click();

    await expect(page.getByTestId('booking-success')).toBeVisible();

    await page.getByTestId('booking-success').getByRole('link', { name: 'My Bookings' }).click();
    await expect(page.getByTestId('bookings-table')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Alex Rivera' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Buddy' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Dog' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$50.00' })).toBeVisible();
  });

  test('shows validation errors for incomplete booking form', async ({ page }) => {
    await page.getByTestId('hours-input').fill('0');
    await page.getByTestId('submit-booking').click();

    await expect(page.getByText('First name is required.')).toBeVisible();
    await expect(page.getByText('Last name is required.')).toBeVisible();
    await expect(page.getByText('Animal name is required.')).toBeVisible();
    await expect(page.getByText('Hours requested is required.')).toBeVisible();
    await expect(page.getByText('Service date is required.')).toBeVisible();
  });
});

test.describe('My Bookings page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('shows empty state when no bookings exist', async ({ page }) => {
    await expect(page.getByTestId('bookings-empty')).toBeVisible();
  });
});
