import { describe, expect, it } from 'vitest';
import { calculatePrice, validatePricingInput } from '@/lib/pricingEngine';
import { MAX_HOURS, MIN_HOURS } from '@/types/booking';

describe('pricingEngine', () => {
  describe('calculatePrice', () => {
    it('applies base charge plus hourly rate for dogs', () => {
      expect(calculatePrice('dog', 4)).toBe(60);
    });

    it('applies base charge plus hourly rate for cats', () => {
      expect(calculatePrice('cat', 3)).toBe(35);
    });

    it('applies base charge plus hourly rate for pigs', () => {
      expect(calculatePrice('pig', 2)).toBe(60);
    });

    it('supports minimum and maximum hour bounds', () => {
      expect(calculatePrice('dog', MIN_HOURS)).toBe(40);
      expect(calculatePrice('cat', MAX_HOURS)).toBe(60);
    });
  });

  describe('validatePricingInput', () => {
    it('rejects hours below the minimum', () => {
      expect(() => validatePricingInput('dog', 1)).toThrow(/between 2 and 8/);
    });

    it('rejects hours above the maximum', () => {
      expect(() => validatePricingInput('cat', 9)).toThrow(/between 2 and 8/);
    });

    it('rejects non-integer hours', () => {
      expect(() => validatePricingInput('pig', 2.5)).toThrow(/between 2 and 8/);
    });
  });
});
