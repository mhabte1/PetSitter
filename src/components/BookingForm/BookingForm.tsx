import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimalTypeSelect } from '@/components/AnimalTypeSelect/AnimalTypeSelect';
import { FormField } from '@/components/FormField/FormField';
import { PriceDisplay } from '@/components/PriceDisplay/PriceDisplay';
import { usePricing } from '@/hooks/usePricing';
import { saveBooking } from '@/services/bookingStorage';
import {
  MAX_HOURS,
  MIN_HOURS,
  type AnimalType,
  type Booking,
  type BookingFormData,
} from '@/types/booking';
import { validateBookingForm } from '@/utils/validateBookingForm';
import styles from './BookingForm.module.css';

const DEFAULT_FORM: BookingFormData = {
  firstName: '',
  lastName: '',
  animalName: '',
  animalType: 'dog',
  hoursRequested: MIN_HOURS,
  serviceDate: '',
};

export function BookingForm() {
  const [form, setForm] = useState<BookingFormData>(DEFAULT_FORM);
  const [hoursInput, setHoursInput] = useState(String(MIN_HOURS));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof BookingFormData, string>>>(
    {},
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { price, currency, isLoading, error: pricingError } = usePricing(
    form.animalType,
    form.hoursRequested,
  );

  const minDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  function updateField<K extends keyof BookingFormData>(key: K, value: BookingFormData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setSuccessMessage(null);
  }

  function handleHoursChange(rawValue: string) {
    if (rawValue !== '' && !/^\d+$/.test(rawValue)) {
      return;
    }

    setHoursInput(rawValue);
    updateField('hoursRequested', rawValue === '' ? 0 : Number(rawValue));
  }

  function handleHoursBlur() {
    if (hoursInput === '' || hoursInput === '0') {
      return;
    }

    const normalized = String(Number(hoursInput));
    setHoursInput(normalized);
    updateField('hoursRequested', Number(normalized));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    const validation = validateBookingForm(form);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    if (price === null) {
      setSubmitError('Please wait for the quote before submitting.');
      return;
    }

    const booking: Booking = {
      ...form,
      id: crypto.randomUUID(),
      quotedPrice: price,
      createdAt: new Date().toISOString(),
    };

    saveBooking(booking);
    setForm(DEFAULT_FORM);
    setHoursInput(String(MIN_HOURS));
    setFieldErrors({});
    setSuccessMessage('Booking submitted successfully.');
  }

  return (
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="booking-form">
        <div className={styles.grid}>
          <FormField
            id="firstName"
            label="First Name"
            value={form.firstName}
            error={fieldErrors.firstName}
            data-testid="first-name-input"
            onChange={(event) => updateField('firstName', event.target.value)}
          />
          <FormField
            id="lastName"
            label="Last Name"
            value={form.lastName}
            error={fieldErrors.lastName}
            data-testid="last-name-input"
            onChange={(event) => updateField('lastName', event.target.value)}
          />
        </div>

        <FormField
          id="animalName"
          label="Animal Name"
          value={form.animalName}
          error={fieldErrors.animalName}
          data-testid="animal-name-input"
          onChange={(event) => updateField('animalName', event.target.value)}
        />

        <AnimalTypeSelect
          value={form.animalType}
          onChange={(value: AnimalType) => updateField('animalType', value)}
        />

        <FormField
          id="hoursRequested"
          label="Hours Requested"
          type="number"
          inputMode="numeric"
          step={1}
          value={hoursInput}
          error={fieldErrors.hoursRequested}
          hint={`Between ${MIN_HOURS} and ${MAX_HOURS} hours`}
          data-testid="hours-input"
          onChange={(event) => handleHoursChange(event.target.value)}
          onBlur={handleHoursBlur}
        />

        <FormField
          id="serviceDate"
          label="Date of Service"
          type="date"
          min={minDate}
          value={form.serviceDate}
          error={fieldErrors.serviceDate}
          data-testid="service-date-input"
          onChange={(event) => updateField('serviceDate', event.target.value)}
        />

        {submitError ? <p className={styles.submitError}>{submitError}</p> : null}
        {successMessage ? (
          <p className={styles.success} data-testid="booking-success">
            {successMessage}{' '}
            <Link to="/admin" className={styles.link}>
              View in admin
            </Link>
          </p>
        ) : null}

        <button type="submit" className={styles.submitButton} data-testid="submit-booking">
          Submit Booking
        </button>
      </form>

      <PriceDisplay
        price={price}
        currency={currency}
        isLoading={isLoading}
        error={pricingError}
        animalType={form.animalType}
        hours={form.hoursRequested}
      />
    </div>
  );
}
