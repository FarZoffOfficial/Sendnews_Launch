# Sendnews.ai

## Overview

Sendnews.ai is a landing page and lead capture application for an AI-powered newsletter service. The product helps businesses create curated, branded weekly digests of industry news, sent automatically to their clients. The application is currently in private beta and focuses on collecting email subscribers and demo requests through a polished, minimalist marketing page.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Structure
The project follows a monorepo pattern with three main directories:
- **`client/`** — React single-page application (frontend)
- **`server/`** — Express.js API server (backend)
- **`shared/`** — Shared types, schemas, and route definitions used by both client and server

### Frontend
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Forms**: React Hook Form with Zod validation via `@hookform/resolvers`
- **Animations**: Framer Motion for subtle, premium-feel animations
- **Styling**: Tailwind CSS with CSS custom properties for theming. Uses Inter for body text and Playfair Display for headings. Minimalist off-white and deep charcoal palette.
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework**: Express.js (v5) running on Node.js with TypeScript (via tsx)
- **HTTP Server**: Node's native `http.createServer` wrapping Express
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod schemas for input validation and response typing. Both client and server import from the same route/schema definitions for type safety.
- **Development**: Vite dev server is used as middleware in development for HMR. In production, static files are served from `dist/public`.

### Database
- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation-schema generation
- **Schema Management**: `drizzle-kit push` for schema migrations (no migration files committed by default)
- **Connection**: Uses `pg` Pool via `drizzle-orm/node-postgres`
- **Tables**:
  - `subscribers` — id (serial), email (unique text), created_at (timestamp)
  - `demo_requests` — id (serial), name (text), email (text), industry (text), created_at (timestamp)

### API Endpoints
- `POST /api/subscribers` — Create a new email subscriber (validates email, handles duplicate detection)
- `POST /api/demo-requests` — Submit a demo request (Step 1 intake); mirrors to Supabase `prospects` table and triggers a Resend "Verify Assets" email to the prospect
- `GET /api/prospect/:id` — Fetch a prospect by Supabase UUID (used to personalize the pricing page)
- `POST /api/intake/step-2` — Receive Step 2 brand profiling form and update the Supabase prospect record
- `POST /api/send-newsletter/:id` — Send the prospect's generated newsletter HTML via Resend and mark them as `sent` in Supabase

### Intake Funnel Flow
1. **Homepage inquiry form** → `POST /api/demo-requests` → saved to PostgreSQL + Supabase, Resend email sent to prospect with link to Step 2
2. **`/intake/step-2?id=<uuid>`** → Brand profiling form (5 sections, 16 fields) → `POST /api/intake/step-2` → updates Supabase prospect record
3. **`/pricing?id=<uuid>`** → Loads prospect from Supabase; shows personalized newsletter HTML preview (from `html_preview` field) or falls back to generic tier preview

### External Services
- **Supabase** — `SUPABASE_URL` + `SUPABASE_ANON_KEY` — Prospects CRM table; also receives mirrored demo requests
- **Resend** — `RESEND_API_KEY` — Transactional email (verify assets email, newsletter delivery)
- **`SITE_URL`** — Base URL used to construct email links (defaults to `https://sendnews.ai`)

### Build System
- **Development**: `tsx server/index.ts` with Vite middleware for HMR
- **Production Build**: Custom build script (`script/build.ts`) that runs Vite build for client and esbuild for server, outputting to `dist/`. Server is bundled as CJS with select dependencies bundled (allowlisted) to reduce cold start times.
- **Production Start**: `node dist/index.cjs`

### Shared Contract Pattern
The `shared/routes.ts` file defines a typed API contract that both the client and server use. Each endpoint specifies its HTTP method, path, input schema (Zod), and response schemas per status code. This ensures type safety across the stack without code generation.

## External Dependencies

### Required Services
- **PostgreSQL Database** — Required. Must be provisioned and `DATABASE_URL` environment variable must be set. Used via `pg` Pool + Drizzle ORM.

### Key npm Packages
- **drizzle-orm** + **drizzle-kit** + **drizzle-zod** — ORM, migration tooling, and schema-to-Zod bridge
- **express** (v5) — HTTP server framework
- **@tanstack/react-query** — Client-side async state management
- **react-hook-form** + **@hookform/resolvers** — Form handling with Zod validation
- **framer-motion** — Animation library
- **wouter** — Lightweight React router
- **zod** — Schema validation (shared between client and server)
- **shadcn/ui components** (Radix UI primitives) — Full suite of UI components
- **connect-pg-simple** — PostgreSQL session store (available but not currently wired for sessions)

### Replit-Specific Plugins
- `@replit/vite-plugin-runtime-error-modal` — Runtime error overlay in development
- `@replit/vite-plugin-cartographer` — Dev tooling (dev only)
- `@replit/vite-plugin-dev-banner` — Dev banner (dev only)