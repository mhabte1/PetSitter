import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { calculatePrice } from './src/lib/pricingEngine';
import type { AnimalType } from './src/types/booking';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import type { Connect } from 'vite';

function createPricingApiMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (req.method !== 'POST' || req.url !== '/api/pricing') {
      next();
      return;
    }

    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const { animalType, hours } = JSON.parse(body) as {
          animalType: AnimalType;
          hours: number;
        };

        const price = calculatePrice(animalType, hours);

        res.setHeader('Content-Type', 'application/json');
        res.statusCode = 200;
        res.end(JSON.stringify({ price, currency: 'USD' }));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid pricing request' }));
      }
    });
  };
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'pricing-api-mock',
      configureServer(server) {
        server.middlewares.use(createPricingApiMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(createPricingApiMiddleware());
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
