export const ANIMAL_TYPES = ['dog', 'cat', 'pig'] as const;

export type AnimalType = (typeof ANIMAL_TYPES)[number];

export const ANIMAL_TYPE_LABELS: Record<AnimalType, string> = {
  dog: 'Dog',
  cat: 'Cat',
  pig: 'Pig',
};

export const MIN_HOURS = 2;
export const MAX_HOURS = 8;

export interface BookingFormData {
  firstName: string;
  lastName: string;
  animalName: string;
  animalType: AnimalType;
  hoursRequested: number;
  serviceDate: string;
}

export interface Booking extends BookingFormData {
  id: string;
  quotedPrice: number;
  createdAt: string;
}

export interface PricingRequest {
  animalType: AnimalType;
  hours: number;
}

export interface PricingResponse {
  price: number;
  currency: 'USD';
}
