# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
Also contains a Python FastAPI newsletter automation service (`artifacts/newsletter-worker`).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 (TypeScript) + FastAPI (Python)
- **Database**: PostgreSQL + Drizzle ORM (TypeScript); Supabase (Python worker)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Python runtime**: Python 3.11

## Artifacts

### newsletter-worker (Python FastAPI)
- **Location**: `artifacts/newsletter-worker/`
- **Port**: 8000
- **Purpose**: Automated newsletter generation and delivery pipeline
- **Stack**: FastAPI + uvicorn, Supabase, Anthropic Claude, APScheduler
- **Workflow**: "Newsletter Worker"

Pipeline modules (`pipeline/`):
- `rss_fetcher.py` — Fetch articles from Bing News RSS by topic
- `scorer.py` — Score and filter articles for quality
- `scraper.py` — Scrape full article content + OG images
- `ai.py` — Claude AI: article summaries, intros, subject lines
- `newsletter.py` — Jinja2 HTML rendering from `templates/newsletter.html`
- `instantly.py` — Push email steps to Instantly.ai campaigns
- `prospect_pipeline.py` — Industry topic mapping

API endpoints:
- `GET /health` — Health check
- `POST /run/{client_id}` — Trigger newsletter pipeline for a client
- `POST /prospect/{prospect_id}` — Generate prospect sample newsletter
- `GET /intent?client=&signal=` — Record reader intent signals
- `POST /upload/logo?client_id=` — Upload client logo to Supabase Storage
- `POST /reload-schedules` — Reload cron schedules from DB

### api-server (TypeScript/Express)
- **Location**: `artifacts/api-server/`
- **Port**: 8080

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Required Secrets

- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_KEY` — Supabase service role key
- `ANTHROPIC_API_KEY` — Anthropic Claude API key
- `INSTANTLY_API_KEY` — Instantly.ai API key
- `RESEND_API_KEY` — Resend email API key

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
