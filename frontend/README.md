# Dar · Request a Quote

A responsive UAE service marketplace built on the existing Express API. All frontend source, configuration, tests, and dependencies live in this directory. No backend changes, Git repository initialization, or CI workflows are included.

## Setup

Use Node.js 22 LTS or a newer supported LTS release and pnpm 10.32.1. Package versions are pinned; `pnpm-lock.yaml` records the dependency tree.

```powershell
cd C:\Users\Lenovo\Documents\request-a-quote\frontend
corepack enable
corepack prepare pnpm@10.32.1 --activate
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>. On Windows machines that block PowerShell script shims, use `pnpm.cmd` in place of `pnpm`; changing the execution policy is unnecessary.

`.env.example` contains the public API address:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

Start the existing backend separately according to its README. Its database and migrations must already be ready. The backend's configured `CORS_ORIGIN` must allow the frontend's origin (normally `http://localhost:3000`). This frontend does not start, seed, migrate, or change the backend. Restart the frontend after changing `.env.local`; public variables are embedded at build time for production. No remote images or fonts are needed.

## Pages and workflows

- `/` redirects to `/requests`.
- `/login` and `/register` validate credentials, show/hide the password, preserve values after API errors, and redirect to requests after authentication.
- `/requests` is guarded on the client. Browse request cards, apply a category shortcut or a custom category, refresh, and load the next cursor page. The list shows only data returned by the API, with no global totals or placeholder records.
- **Create request** opens a keyboard-operable native dialog for title, category, AED budget, and city. Successful creation closes the form, clears the filter, refreshes the newest requests, and announces confirmation.
- **Send a quote** opens a dialog for AED amount and an optional message. Successful submission increments that card's count and disables repeat submission for the current workspace session. Duplicate quotes are still enforced by the backend after reload. Blank messages are omitted. Own-request buttons are disabled when the list includes `createdById`; backend errors remain authoritative.
- **Log out** clears browser session storage and returns protected views to login.

All fields use backend length limits, trimmed text where supported, lowercase categories/emails, and positive amounts up to AED 9,999,999,999.99 with at most two decimal places. Passwords are not trimmed and must contain 8–72 characters. Category filtering accepts 2–60 characters; the request list uses the returned page limit, cursor, and `hasMore` flag. Repeated IDs are deduplicated. Old filter responses cannot replace or append to newer filter results.

## API contract

The base URL includes `/api/v1`. The client uses the API directly, without Next.js API routes or production mocks.

| Method | Endpoint                             | Request / response                                                                               |
| ------ | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| GET    | `/health` (outside API prefix)       | `{ status, database }`; backend operational endpoint, not required for the UI                    |
| POST   | `/api/v1/auth/register`              | `{ email, password }` → `{ accessToken, tokenType, expiresIn, user }`                            |
| POST   | `/api/v1/auth/login`                 | Same credentials/session shape                                                                   |
| GET    | `/api/v1/requests`                   | Optional `category`, `cursor`, `limit` → `{ items, pagination: { limit, hasMore, nextCursor } }` |
| POST   | `/api/v1/requests`                   | `{ title, category, budgetAed, city }` → `{ data: request }`                                     |
| POST   | `/api/v1/requests/:requestId/quotes` | `{ amountAed, message? }` → `{ data: quote }`                                                    |

Requests and quotes require `Authorization: Bearer <accessToken>`. The backend issues one-hour JWTs and does not establish a cookie session or provide token refresh. Money is sent as JSON numbers; Prisma decimal responses are accepted as strings or numbers. List records include quote counts and ownership; the create response omits ownership.

Backend application errors have `{ error: { code, message } }`. The UI displays the supplied message, including `INVALID_CREDENTIALS`, `EMAIL_IN_USE`, `CANNOT_QUOTE_OWN_REQUEST`, `QUOTE_ALREADY_EXISTS`, `REQUEST_NOT_FOUND`, and `VALIDATION_ERROR`. Unauthorized responses clear the session even if the body is malformed. Network failures, invalid JSON/schema responses, server failures, and plain-text rate-limit responses receive readable errors.

## Architecture

```mermaid
flowchart TD
  Routes[Next.js App Router pages] --> Auth[Client auth provider]
  Routes --> Features[Auth / request / quote features]
  Features --> UI[Shared fields / feedback / native dialog]
  Features --> Validation[Backend-aligned Zod validation]
  Features --> Client[Typed API client and response validation]
  Auth <--> Storage[Tab-scoped sessionStorage]
  Client --> Storage
  Client -->|JSON and Bearer JWT| API[Existing Express API]
  API --> Database[(Existing PostgreSQL database)]
```

```mermaid
flowchart TD
  Start[Open Dar] --> SignedIn{Stored session?}
  SignedIn -->|No| Login[Log in or register]
  Login -->|Session saved| Browse[Browse requests]
  SignedIn -->|Yes| Browse
  Browse --> Filter[Filter category / load more]
  Filter --> Browse
  Browse --> Create[Create request dialog]
  Create --> Validate{Valid input?}
  Validate -->|No| Create
  Validate -->|Yes| Publish[Publish request]
  Publish -->|Success: refresh and announce| Browse
  Publish -->|Error: retain input| Create
  Browse --> Quote[Submit quote dialog]
  Quote --> Result{API result}
  Result -->|Success: update quote count| Browse
  Result -->|Business or validation error| Quote
  Result -->|Unauthorized| Login
  Browse -->|Log out or unauthorized response| Login
```

GitHub renders the Mermaid blocks above as diagrams.

```text
src/
  app/                 App Router pages, global styles, metadata
  components/layout/   Header and brand
  components/ui/       Shared accessible fields, dialog, feedback
  features/auth/       Authentication form and session provider
  features/requests/   Marketplace, pagination hook, cards, request form
  features/quotes/     Quote submission form
  lib/api/             Fetch client, response schemas, session helpers
  lib/validation/      Input schemas and field error mapping
  types/               API domain types
tests/                 Vitest + React Testing Library and API mocks
public/                Local brand asset
```

The session is read after hydration, so no server-rendered output depends on browser storage. Feature forms own their validation and pending state. The list hook owns cursor pagination, retries, duplicate suppression, and stale-response protection. Native modal dialogs provide focus containment and Escape dismissal, restore focus on close, and prevent dismissal during submission. CSS provides visible focus, small-screen layouts, and reduced-motion support. Errors and async feedback use live announcements.

## Checks

```powershell
pnpm test
pnpm test:watch
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

Tests mock API methods or `fetch` and need neither PostgreSQL nor a running backend. Coverage includes auth validation/errors/success, request validation/submission/error retention, request metadata, category filtering, pagination loading/deduplication/errors/stale responses, empty and failed lists, quote submission and business errors, visible quote count updates, network/response errors, and unauthorized-session clearing. `pnpm build` generates the production app; `pnpm start` serves it after building. No CI workflow is included.

## Limitations

- **Demo token storage:** the JWT and returned user are kept in `sessionStorage`, scoped to the browser tab and cleared on logout/401. It remains accessible to JavaScript and vulnerable to token theft through XSS. This is not equivalent to an HTTP-only cookie. The app does not store tokens in URLs, logs, localStorage, or server cookies. A token can remain stored until a protected request receives 401; there is no refresh endpoint.
- **Seed category inconsistency:** the backend seed writes `Home Renovation`, `Carpentry`, and `Plumbing` directly, but its category query lowercases input and the repository compares category strings exactly. Seeded cards appear in the unfiltered list but can disappear under their matching lowercase category filter. New requests use normalized categories and filter correctly. Fixing or reseeding the backend is outside this frontend's scope.
- No backend endpoints exist for quote listing/editing/deletion, request details/editing/closing/deletion, account recovery, or category discovery. The UI provides none of those operations. Suggested categories are input shortcuts, not an authoritative catalog.
- The quote service does not enforce request status when accepting quotes. The UI disables submissions on cards marked `CLOSED`, but backend enforcement remains a backend limitation.
- Quote counts update locally after successful submission and refresh from the API on reload/refresh; other users' changes are not pushed live. There are no global marketplace totals.
- Auth endpoints allow 10 attempts per 15 minutes and the application allows 200 requests per 15 minutes; the UI reports rate limits without automatic retries.
- Backend availability, PostgreSQL readiness, and allowed CORS origins are external prerequisites. Automated tests verify the frontend against inspected contracts, not a live database integration.
