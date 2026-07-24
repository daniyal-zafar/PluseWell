# PulseWell

PulseWell is an original, offline-first mobile companion for recording blood-pressure readings, understanding personal trends, and building a calmer measurement routine.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/pulsewell/app/` — Expo Router screens and tab navigation
- `artifacts/pulsewell/context/PulseWellContext.tsx` — local-first reading/profile persistence
- `artifacts/pulsewell/lib/health.ts` — BP validation, classification, and health calculations
- `artifacts/pulsewell/constants/colors.ts` — PulseWell navy/teal healthcare theme
- `artifacts/pulsewell/assets/images/icon.png` — original PulseWell app icon

## Architecture decisions

- The first mobile release is local-first so logging and history remain available without connectivity.
- Blood-pressure categories are computed and stored with each entry using the AHA-style thresholds in the BRD.
- The app uses an original PulseWell identity and the required navy/teal healthcare palette; it does not reuse reference-app branding or assets.
- Crisis-range readings trigger an immediate safety alert rather than being treated as a routine status badge.

## Product

- Home dashboard with latest reading, personal target, logging status, and quick actions
- Fast BP entry with systolic/diastolic/pulse validation and optional context
- Offline history with category filtering
- Data-grounded trend summaries and category distribution insights
- Local profile/target settings and privacy-first device storage
- Native modal safety flow for readings at or above 180/120

## User preferences

- Use an original healthcare product identity rather than copying any reference application.
- Keep the palette anchored in navy `#1E3A5F`, teal `#14B8A6`, white, and `#F5F7FA`.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
