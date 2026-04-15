import { z } from 'zod';
import { insertDemoRequestSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  demoRequests: {
    create: {
      method: 'POST' as const,
      path: '/api/demo-requests',
      input: insertDemoRequestSchema,
      responses: {
        201: z.object({
          id: z.string(),
          company_name: z.string(),
          contact_name: z.string(),
          contact_email: z.string(),
          industry: z.string(),
          status: z.string(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
