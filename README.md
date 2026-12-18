# QueueOS Web

Frontend application for QueueOS built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Ant Design (strictly for form controls), and TanStack Query.

---

## Requirements

- **Node.js**: `>= 20.9.0` (Node 22 recommended)
- **npm**: `>= 10.0.0`
- **Backend API**: Running `queue-api` (default: `http://localhost:8080`)

---

## Setup & Getting Started

1. **Repository Layout**:
   `queueos-web` and `queue-api` live as sibling folders under the root workspace:

   ```text
   QueueOS/
   ├── queue-api/
   └── queueos-web/
   ```

2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the example environment configuration:

   ```bash
   cp .env.example .env.local
   ```

   Default configuration:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
   ```

4. **Run the Backend**:
   Ensure the backend `queue-api` is running on `http://localhost:8080`.

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application is available at `http://localhost:3000`.

---

## Main npm Scripts

| Script                 | Command                               | Purpose                                          |
| ---------------------- | ------------------------------------- | ------------------------------------------------ |
| `npm run dev`          | `next dev -p 3000`                    | Start Next.js development server on port 3000    |
| `npm run build`        | `next build`                          | Compile optimized production build               |
| `npm start`            | `next start -p 3000`                  | Start built production server on port 3000       |
| `npm run lint`         | `eslint .`                            | Lint codebase with ESLint 9                      |
| `npm run lint:fix`     | `eslint . --fix`                      | Automatically fix fixable lint issues            |
| `npm run typecheck`    | `tsc --noEmit`                        | Check types across the project                   |
| `npm test`             | `vitest run`                          | Run automated Vitest test suites                 |
| `npm run test:watch`   | `vitest`                              | Run Vitest in interactive watch mode             |
| `npm run api:types`    | `openapi-typescript http://localhost:8080/api/v1/docs/openapi.json -o src/shared/types/api.d.ts` | Regenerate TypeScript types from running backend API |

---

## Regenerating API Types

API types in [`src/shared/types/api.d.ts`](src/shared/types/api.d.ts) are auto-generated from the running backend OpenAPI endpoint. With the backend server running:

```bash
npm run api:types
```

This queries `http://localhost:8080/api/v1/docs/openapi.json` and outputs TypeScript interfaces into `src/shared/types/api.d.ts`.

_Note: Never manually edit `src/shared/types/api.d.ts`._

---

## Project Structure

```text
src/
├── app/          # Thin Next.js App Router pages and layouts
├── modules/      # Feature modules (auth, orders, menu, etc.)
└── shared/       # App-wide shared infrastructure
    ├── components/ # Shared React providers and components
    ├── lib/        # Core utilities (axios, env, money, zodAntdRule)
    ├── types/      # OpenAPI contract types (api.d.ts, api.ts)
    └── ui/         # Base UI components (shadcn/ui)
```

---

## Windows Exact-Case Folder Path Warning

> [!WARNING]
> On Windows systems, always open and run commands from the exact folder casing (e.g. `web`).
> Windows is case-insensitive, but differing path casings will cause Node module resolution to import duplicate copies of React in memory, resulting in `TypeError: Cannot read properties of null (reading 'useContext')` during Next.js static prerendering.

---

## Architecture & Technical Decisions

For architectural conventions, versions, and technical rationale, see [docs/decisions.md](docs/decisions.md).

---

## Branches and environments

Flow: `feat/*`, `fix/*`, `chore/*` (created from `dev`) -> `dev` -> `staging` -> `main`, always through pull requests (merge commit, no squash).

| Branch | Environment | Notes |
|--------|-------------|-------|
| `dev` | Integration | Default branch. Own database, `.env` and secrets |
| `staging` | UAT | Fake data only. Own database, `.env` and secrets |
| `main` | Production | Tag every release. Own database, `.env` and secrets |

One-time GitHub setup for a new repository (needs the GitHub CLI `gh`, logged in as the repo admin):

```
bash scripts/setup-github.sh <owner>/<repo>
```

It creates `dev` and `staging` from `main`, makes `dev` the default branch, allows only merge commits, deletes merged feature branches, and protects `dev`, `staging` and `main` (pull request and passing CI required). Create the repository as **private**. Branch protection on private repositories needs a paid GitHub plan; on the free plan the script prints a warning and the rules stay a team discipline.

---

## Starting a new project with this template

1. On GitHub click **Use this template** to create the new repository, then clone it. Create the matching repository from the sibling template too (the api and web templates are used together; keep the project name and the branch names the same in both).
2. Copy `.env.example` to `.env` and fill in real values. Never commit `.env`.
3. Rename the project: the `name` in `package.json` and the title in this README.
4. Run `npm ci`.
5. Fill in Part B of `docs/master-prompt.md` (project vision, stack, principles, roadmap). Use the same sprint numbers and module names as the sibling repo's `docs/master-prompt.md`.
6. Paste Part C of `docs/master-prompt.md` as the first message to Antigravity, opened in this repo.
7. After the first module is built, run these in this repo; each must print nothing:
   ```bash
   git grep -n -E "\} (catch|else|finally)" -- src
   git grep -n -E " +$" -- src
   ```
   Then compare the new module with the existing ones by eye. If it looks different, tell Antigravity: "Re-read the Code Style section of AGENTS.md and make this module look exactly like the existing ones."
