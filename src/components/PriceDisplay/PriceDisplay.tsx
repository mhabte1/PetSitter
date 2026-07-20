import { BASE_CHARGE, HOURLY_RATES } from '@/lib/pricingEngine';
import { ANIMAL_TYPE_LABELS, type AnimalType } from '@/types/booking';
import { formatCurrency } from '@/utils/formatCurrency';
import styles from './PriceDisplay.module.css';

interface PriceDisplayProps {
  price: number | null;
  currency: string | null;
  isLoading: boolean;
  error: string | null;
  animalType: AnimalType;
  hours: number;
}

export function PriceDisplay({
  price,
  currency,
  isLoading,
  error,
  animalType,
  hours,
}: PriceDisplayProps) {
  const hourlyRate = HOURLY_RATES[animalType];
  const format = (amount: number) => formatCurrency(amount, currency ?? 'USD');

  return (
    <aside className={styles.panel} aria-live="polite" data-testid="price-display">
      <h2 className={styles.title}>Live Quote</h2>
      <p className={styles.breakdown}>
        Base charge {format(BASE_CHARGE)} + {hours} hr × {format(hourlyRate)}/hr (
        {ANIMAL_TYPE_LABELS[animalType]})
      </p>

      {isLoading ? <p className={styles.status}>Calculating…</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}
      {!isLoading && !error && price !== null ? (
        <p className={styles.total} data-testid="quoted-price">
          {format(price)}
        </p>
      ) : null}
    </aside>
  );
}
