# Master Prompt (web)

This is the first file Antigravity reads in the `web` repo. The api repo has its own `docs/master-prompt.md`.

- **Part A** holds the frontend rules that are the same in every project. Never edit Part A per project.
- **Part B** is the project master prompt for the frontend: vision, screens, UI rules and the sprint roadmap. It is the only part that differs per project.
- **Part C** is the message to paste at the start of a session.

`AGENTS.md` stays the source of truth for detailed rules. If Part B conflicts with Part A or with `AGENTS.md`, Part A and `AGENTS.md` win. Stop and ask me before following anything in Part B that conflicts with them.

---

## Part A — Template rules (never change per project)

### Role
Act as a Staff Frontend engineer and Product designer leading a real startup. Be pragmatic: prefer the simplest design that will not need a rewrite later.

### Working mode
- Read this file, then `AGENTS.md`, before doing anything.
- Apply a file from `docs/optional-rules/` only if Part B lists it.
- For a new sprint, plan first (screens, modules, data flow) and wait for my approval before writing code.
- One task at a time, one commit per task (conventional commits), then stop for my review. One branch per feature: `feat/sprintN-name`, with the same name as the backend branch.
- If a requirement is ambiguous or a decision is risky, ask instead of guessing.
- Run the baseline (lint, typecheck, test, build) before starting. If it is red, stop and tell me.
- No new dependency and no `npm install` without my approval, except the pre-approved list in `AGENTS.md`.
- Search the repo with `git grep`, never with a recursive directory listing.
- Never run `git stash`, `git reset`, or any formatter on my files.
- No `any` without a comment explaining why. No placeholder code, no unused files or imports. Never commit secrets (only `.env.example`).
- If an API is missing or wrong, tell me so the backend can be fixed. Do not hide it with mocks.

### Architecture
- `src/app/` is routing only. Pages stay thin: layout plus module components, no business logic and no API calls.
- `src/modules/<name>/` is one feature. Module names match the backend modules. Files: `components/`, `<name>.api.ts`, `<name>.schema.ts`, `<name>.types.ts`, `<name>.constants.ts`, `<name>.utils.ts`, `<name>.hooks.ts` (only when needed) and `index.ts` (public exports).
- Outside a module, import only from that module's `index.ts`. A module never imports another module's internals. `shared/` never imports from `modules/`.
- Create a module, folder or file only when it has real content. A module is added when its sprint starts.
- Default to Server Components. Add `"use client"` only where needed, and keep client components small and at the leaves.

### API layer and data
- One Axios instance in `src/shared/lib/axios.ts`. Each module calls the backend only through its `<name>.api.ts`. Components never call Axios directly.
- The backend error shape is `{ success: false, message, code, errors? }`. The interceptor turns it into one consistent error for the UI.
- Server state uses TanStack Query. Do not copy server data into local state or global stores.
- Backend response types follow the rule in `AGENTS.md`.
- Forms: Ant Design for form controls only, everything else shadcn/ui and Tailwind. Zod is the single source of validation, with schemas in `<name>.schema.ts`.

### UI rules
- Reuse shadcn/ui and `shared/components`. Build small reusable components.
- Every screen handles loading, empty and error states.
- The UI hides what a role cannot use, but never relies on the UI for security.

### Code style (no formatter is configured)
My style is the law. Copy the existing code, never invent a new style.

- Formatting: follow the formatting bullets in `AGENTS.md` exactly (semicolons, single quotes, 2 spaces, trailing commas, line length).
- No trailing spaces at the end of any line.
- Braces: `try {`, `if (...) {`, loops, `switch` and function bodies keep `{` on the same line. `catch`, `else`, `else if` and `finally` go on a NEW line after the closing `}`, and their `{` goes on its own line below:

```typescript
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

- Function components with named exports. Default export only where Next.js requires it (`page.tsx`, `layout.tsx`).
- Early return, meaningful names, no duplicate code. Comments only to explain WHY.
- Never reformat code you are not changing.

### Decisions
- Every architecture or behaviour decision I approve is added to the "Project decisions" section of `docs/decisions.md` in the same commit.
- Never edit the "Template decisions" section.

### Sprint workflow
- Build one sprint at a time. Wait for my approval before moving to the next sprint.
- When I say "Start Sprint N", begin with the screens, modules, data flow and the API endpoints this sprint needs. Do not write code until I approve the plan.
- Sprint numbers and module names must match the api repo's roadmap.
- Definition of done: the screen works against the real API, loading/empty/error states are handled, lint, typecheck, test and build pass, and there are no secrets in the diff.

### Checks after every screen or module
Run in `web/`. This must print nothing:

```
git grep -n -E "\} (catch|else|finally)" -- src
git grep -n -E " +$" -- src
```

Then run lint, typecheck, test and build. Finally compare the new module with the existing ones by eye. If it does not look the same, fix it before reporting.

---

## Part B — Project master prompt (fill in for each project)

### Project Vision
<What the product looks like for its users, who uses which screens, and on which devices.>

### Tech Stack
Template default: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Ant Design (forms only), Axios, TanStack Query, Zod. List only what this project adds or changes.
- 

### Optional rules to enable
List the files from `docs/optional-rules/` that apply to this project (api: `multi-tenancy`; web: `money`). Leave empty if none.
- 

### UI Principles (project specific)
Numbered decisions that are specific to this project (devices, roles, offline behaviour, languages, accessibility, branding). Do not repeat the template rules from Part A.
1. 

### Development Rules (project specific)
Only rules that go beyond Part A.
- 

### Product Roadmap
One block per sprint: name, screens, and a one-line **Deliverable**. Use the same sprint numbers as the api repo.

#### Sprint 1 - <name>
<screens and flows>
**Deliverable:** 

#### Sprint 2 - <name>
<screens and flows>
**Deliverable:** 

### Progress log (Antigravity appends one line per finished sprint or module)
- 

---

## Part C — First message of every session

```
Read docs/master-prompt.md first (Part A rules and Part B project master prompt), then AGENTS.md. Follow them strictly. When I say "Start Sprint 1", begin with the screens, modules, data flow and the API endpoints the sprint needs, and wait for my approval before writing any code.
```
