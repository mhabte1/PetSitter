import { useEffect, useState } from 'react';
import { validatePricingInput } from '@/lib/pricingEngine';
import { fetchQuotedPrice } from '@/services/pricingApi';
import type { AnimalType } from '@/types/booking';

interface UsePricingResult {
  price: number | null;
  currency: string | null;
  isLoading: boolean;
  error: string | null;
}

export function usePricing(animalType: AnimalType, hours: number): UsePricingResult {
  const [price, setPrice] = useState<number | null>(null);
  const [currency, setCurrency] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPrice() {
      setIsLoading(true);
      setError(null);

      try {
        validatePricingInput(animalType, hours);
        const response = await fetchQuotedPrice({ animalType, hours }, controller.signal);
        setPrice(response.price);
        setCurrency(response.currency);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setError(err instanceof Error ? err.message : 'Failed to load price');
        setPrice(null);
        setCurrency(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadPrice();

    return () => controller.abort();
  }, [animalType, hours]);

  return { price, currency, isLoading, error };
}
