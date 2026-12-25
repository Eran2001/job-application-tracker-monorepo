# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Use `pnpm` (or `npm` if pnpm is unavailable):

```bash
pnpm dev          # Start dev server (Vite)
pnpm build        # TypeScript compile + Vite build
pnpm preview      # Preview production build
```

## Architecture

**Stack:** React 19, Vite, TypeScript (strict), TanStack Router (file-based), TanStack Query, Zustand, Tailwind CSS v4, Radix UI / shadcn/ui (new-york style), Zod, react-hook-form.

**Entry:** `index.html` → `src/main.tsx`. QueryClient and router are created in `main.tsx`; the router receives `queryClient` as context.

**Routing:** File-based via `src/routes/`. The route tree is auto-generated into `src/routeTree.gen.ts` — do not edit that file manually. Routes under `src/routes/_app/` are protected; the `_app` layout route (`src/routes/_app.tsx`) calls `useAuthStore.getState()` in `beforeLoad` and redirects to `/login` when unauthenticated.

**Route naming convention:** Detail routes use the TanStack Router flat-route pattern: `applications_.$id.tsx` (not nested under `applications/`), so the route path is `/_app/applications_/$id`. Always use that underscore form in `useParams({ from: ... })` calls.

**Data layer:** All fetching/mutation is in `src/hooks/` (e.g. `use-applications.ts`). These wrap TanStack Query and hit an in-memory mock store in `src/data/dummy-data.ts` with 300 ms simulated delays. Query keys follow `['resource']` or `['resource', id]`.

**State management:** Two Zustand stores in `src/store/index.ts`, both persisted to localStorage:

- `useUIStore` — sidebar collapsed state, theme (`light`/`dark`), command palette
- `useAuthStore` — current user, `login(user)`, `logout()`, `register(name, email, password)`. Also exported as `useStore` for backwards compatibility.

**Theme:** `__root.tsx` reads `useUIStore.theme` and syncs it to `document.documentElement.classList` so the Tailwind dark-mode variant (`.dark`) works. The store defaults to `'dark'`.

**Core types** are in `src/types/index.ts`: `Application`, `Company`, `Contact`, `Document`, `Interview`, `TimelineEvent`, `User`, `DashboardStats`. Application status values: `saved | applied | interviewing | offer | rejected | withdrawn`.

**Components:**

- `src/components/ui/` — shadcn/ui base components (do not modify unless updating the design system)
- `src/components/layout/` — `AppLayout`, `AppSidebar`, `AppHeader`, `MobileNav`
- `src/components/pages/` — one component per page, rendered by the corresponding route file

**Path alias:** `@/` maps to `src/` (both `vite.config.ts` and `tsconfig.json`).

**shadcn/ui config:** `components.json` — style `new-york`, Tailwind CSS variables, `rsc: false`, icon library `lucide`.

## Adding routes

Create a file under `src/routes/` following TanStack Router conventions. For protected pages, place them under `src/routes/_app/`. The route tree regenerates automatically on the next `pnpm dev` or `pnpm build`.

## Connecting a real backend

Replace the in-memory implementations inside `src/hooks/` and `src/data/dummy-data.ts` with real `fetch`/axios calls. The TanStack Query wrappers (`useQuery`, `useMutation`) are already in place.
