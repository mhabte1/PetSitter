import { MAX_HOURS, MIN_HOURS, type AnimalType } from '../types/booking';

export const BASE_CHARGE = 20;

export const HOURLY_RATES: Record<AnimalType, number> = {
  dog: 10,
  cat: 5,
  pig: 20,
};

export function calculatePrice(animalType: AnimalType, hours: number): number {
  validatePricingInput(animalType, hours);
  return BASE_CHARGE + hours * HOURLY_RATES[animalType];
}

export function validatePricingInput(animalType: AnimalType, hours: number): void {
  if (!Object.hasOwn(HOURLY_RATES, animalType)) {
    throw new Error(`Unsupported animal type: ${animalType}`);
  }

  if (!Number.isInteger(hours) || hours < MIN_HOURS || hours > MAX_HOURS) {
    throw new Error(`Hours must be between ${MIN_HOURS} and ${MAX_HOURS} hours.`);
  }
}
