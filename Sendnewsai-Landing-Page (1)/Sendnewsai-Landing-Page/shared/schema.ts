import { z } from "zod";

// Pure Zod schemas — no more Drizzle ORM dependency.
// Supabase is now the sole database.

export const insertDemoRequestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  industry: z.string().min(1, "Industry is required"),
  businessName: z.string().min(1, "Business name is required"),
  location: z.string().min(1, "Location is required"),
  targetAudience: z.string().min(1, "Target audience is required"),
});

export type InsertDemoRequest = z.infer<typeof insertDemoRequestSchema>;
