# AGENTS.md - web (Frontend)

Project spec: `docs/master-prompt.md`. This repo is the FRONTEND only. The backend lives in the api repo (`api/`).

## Working Rules

- Build ONE sprint at a time, ONE small task at a time. Stop after each task and wait for my review.
- For a new sprint, plan first (screens, modules, data flow). Write no code until I approve.
- If a requirement is unclear or a decision is risky, ask before assuming.
- Never commit secrets. Only `.env.example` is committed.
- Create feature branches from `dev`. Never push to `dev`, `staging` or `main`; open a pull request. Branch flow: feat/fix/chore -> dev -> staging -> main.

---

## General Rules

- Use TypeScript only (strict). No `any` without a comment explaining why.
- Use ES Modules. Use npm as the package manager.
- Keep code simple, readable, and production-ready.
- Avoid unnecessary abstractions, extra folders, and over-engineering.
- Prefer consistency over cleverness.
- Keep the frontend structure as close as possible to the backend (the api repo (`api/`)). Same module names, same file naming.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Ant Design (forms only), Axios, TanStack Query, Zod.

## Dependencies

- Ask before adding any new dependency.
- Pre-approved for project setup only: eslint, vitest, axios, antd, @ant-design/nextjs-registry, @tanstack/react-query, zod, openapi-typescript, clsx, tailwind-merge, lucide-react, and what shadcn/ui needs.

---

## Architecture: Module-Based

One feature = one module. Module names match the backend modules.

```
src/
├── app/                      # Routing only. Thin pages that compose modules.
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── profile/page.tsx
│   │   └── layout.tsx
│   ├── layout.tsx
│   └── page.tsx
│
├── modules/
│   └── auth/
│       ├── components/       # LoginForm.tsx, SignupForm.tsx, ForgotPassword.tsx
│       ├── auth.api.ts       # Axios calls
│       ├── auth.schema.ts    # Zod schemas
│       ├── auth.types.ts
│       ├── auth.constants.ts
│       ├── auth.utils.ts
│       └── index.ts          # Public exports
│
├── shared/
│   ├── ui/                   # shadcn/ui components
│   ├── components/           # Reusable app-wide components
│   ├── lib/
│   │   ├── axios.ts          # The only Axios instance
│   │   └── utils.ts
│   ├── types/                # Generated API types (do not edit by hand)
│   └── constants/
│
└── middleware.ts             # Use the file name the installed Next.js version requires (middleware.ts or proxy.ts)
```

Module rules:

- Pages in `app/` stay thin: layout plus module components. No business logic or API calls in pages.
- **Router components:** Pages and layouts in `src/app/` contain only a one-line re-export of a `*Router` component from the module (e.g., `export { LoginRouter as default } from '@/modules/auth';`). Naming: `<Feature>Router` for pages, `<Feature>LayoutRouter` for layouts (`AuthLayoutRouter`, `DashboardLayoutRouter`). Routers live in `<module>/<module>.router.tsx` and are exported from `<module>/index.ts`. Keep `metadata` / `generateMetadata` in the `app/` page file if needed.
- Outside a module, import only from that module's `index.ts`, never from its internal files.
- A module never imports another module's internals. If two modules need the same thing, move it to `shared/`.
- `shared/` never imports from `modules/`.
- Create a module, folder, or file only when it has real content. Do not pre-create empty modules. A module is added when its sprint starts.
- Not every module needs every file. Skip `constants` or `utils` if empty.
- Naming mirrors the backend: `<feature>.api.ts`, `<feature>.schema.ts`, `<feature>.types.ts`, `<feature>.constants.ts`, `<feature>.utils.ts`.
- TanStack Query hooks go in a single flat file `<feature>.hooks.ts` inside the module, only when the module needs them. Do not create a `hooks/` folder.

## Server and Client Components

- Default to Server Components. Add `"use client"` only where needed (forms, interactivity, sockets).
- Keep client components small and at the leaves of the tree.

---

## API Layer (Axios)

- One Axios instance in `shared/lib/axios.ts`: base URL from env, `withCredentials`, response interceptor for token refresh and one consistent error shape.
- Each module calls the backend only through its `<feature>.api.ts`. Components never call Axios directly.
- Types for backend responses are generated with `npm run api:types` from the running backend (using `openapi-typescript`) into `shared/types/api.d.ts`. Never hand-write them.
- If an API is missing or wrong, tell me so the backend can be fixed. Do not hide the problem with mocks.

## Data Fetching

- TanStack Query for server state. Do not copy server data into local state or global stores.
- Query keys for a module are defined in one place in that module.

## Forms (Ant Design)

- Use Ant Design only for forms: `Form`, `Input`, `Select`, `DatePicker`, `Switch`, and similar form controls. Everything else (layout, buttons, cards, tables, dialogs) uses shadcn/ui and Tailwind.
- Zod is the single source of validation. Schemas live in `<feature>.schema.ts`. Use one small shared helper in `shared/lib` that turns a Zod schema into an Ant Design form rule, so rules are not written twice. Types come from `z.infer`.
- Show server errors on the form.
- Ant Design must be set up for the Next.js App Router with `@ant-design/nextjs-registry`, and its styles must not break Tailwind or shadcn styles.

## Optional rules

Optional rules live in `docs/optional-rules/`. Apply one only if Part B of `docs/master-prompt.md` lists it by name. Otherwise ignore them.

## Auth

- Tokens in httpOnly cookies where possible. Refresh and logout handled in the Axios interceptor and one auth utility. Redirect unauthenticated users in the middleware file.
- Role-aware UI: hide what a role cannot use, but never rely on the UI for security, the backend enforces it.

---

## UI Rules

- Reuse shadcn/ui and `shared/components`. Build small reusable components, avoid duplication.
- Handle loading, empty, and error states on every screen.
- Follow the device and usability rules in Part B of docs/master-prompt.md.
- Tablet-first for staff screens, desktop for the owner dashboard.

## Code Style

- No formatter is configured. My style is the law: copy the existing code, never invent a new style.
- Always use semicolons; single quotes (double quotes only in JSX attributes and JSON); 2 spaces, never tabs; trailing commas wherever allowed; max line length 100.
- Braces: `try {`, `if (...) {`, loops, `switch` and function bodies keep `{` on the same line. `catch`, `else`, `else if` and `finally` go on a NEW line after the closing `}`, and their `{` goes on its own line below:

```ts
  try {
    if (!user) {
      throw TryError('User not found', 404, 'USER_NOT_FOUND');
    }
    else if (!user.isActive)
    {
      throw TryError('User is disabled', 403, 'USER_DISABLED');
    }
    else
    {
      return user;
    }
  }
  catch (err: unknown)
  {
    return CatchError(err, res);
  }
  finally
  {
    cleanup();
  }
```

- Keep the same import order and blank-line habits as the surrounding file. Never reformat code you are not changing.
- If unsure, copy the nearest existing example. If still unsure, ask me.
- Function components with named exports (default export only where Next.js requires it, like `page.tsx`).
- Keep components small. Move logic into the module's utils or hooks file.
- Early return. Meaningful names. No duplicate code.
- Comments only to explain WHY.

## Testing and Git

- Test utilities, schemas, and important forms.
- Conventional commits, small commits, one branch per feature (`feat/sprintN-name`, same name as the backend branch).

---

## AI Rules

- Follow the existing project structure. Never change architecture without asking.
- Ask before introducing a new dependency.
- Generate production-ready code. No placeholder code, no unused files.

## Definition of Done

Screen works against the real API, loading/empty/error states handled, lint and build pass, API types regenerated from the latest OpenAPI, no secrets in diff.

## Lessons Learned (add agent mistakes here)

- Always open the project from the exact-case folder path. A wrong-case path on Windows loads React twice and breaks `next build` with "Cannot read properties of null (reading 'useContext')".

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
