import type { PricingRequest, PricingResponse } from '@/types/booking';

const PRICING_ENDPOINT = '/api/pricing';

export async function fetchQuotedPrice(
  request: PricingRequest,
  signal?: AbortSignal,
): Promise<PricingResponse> {
  const response = await fetch(PRICING_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    throw new Error('Unable to fetch quoted price');
  }

  return response.json() as Promise<PricingResponse>;
}
