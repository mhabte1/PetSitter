import { MAX_HOURS, MIN_HOURS, type BookingFormData } from '@/types/booking';

interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof BookingFormData, string>>;
}

export function validateBookingForm(form: BookingFormData): ValidationResult {
  const errors: Partial<Record<keyof BookingFormData, string>> = {};

  if (!form.firstName.trim()) {
    errors.firstName = 'First name is required.';
  }

  if (!form.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  }

  if (!form.animalName.trim()) {
    errors.animalName = 'Animal name is required.';
  }

  if (!form.hoursRequested) {
    errors.hoursRequested = 'Hours requested is required.';
  } else if (
    !Number.isInteger(form.hoursRequested) ||
    form.hoursRequested < MIN_HOURS ||
    form.hoursRequested > MAX_HOURS
  ) {
    errors.hoursRequested = `Hours must be between ${MIN_HOURS} and ${MAX_HOURS}.`;
  }

  if (!form.serviceDate) {
    errors.serviceDate = 'Service date is required.';
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(`${form.serviceDate}T00:00:00`);

    if (selected < today) {
      errors.serviceDate = 'Service date cannot be in the past.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
