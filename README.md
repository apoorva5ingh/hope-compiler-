# HOPE.
**Hands-On Programming Environment** — Code. Run. Repeat.

© 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.

A browser-based compiler using React, Vite, Tailwind CSS, locally bundled Monaco, Express, PostgreSQL and remote Judge0 execution. Guests can compile and share without an account. GitHub login is optional.

## Features
- Dynamic language list from Judge0 (cached for one hour); actual count depends on the provider. Standard Judge0 CE may not supply all requested runtimes; extra languages require an engine offering them. Known languages have Hello World templates, unknown or multi-file runtimes open a blank editor. Monaco has syntax highlighting for supported modes and basic word completion; rich IntelliSense is available only for bundled language services, not a full language server for every compiler.
- Stdin, stdout, stderr, compile output, engine messages, time, memory, status, Ctrl/Cmd+Enter, font controls, themes, local per-language autosave, responsive layout.
- Public-by-link snippets, GitHub OAuth with state/PKCE, JWT httpOnly cookies, saved snippets and 50 most recent history entries displayed. Account deletion removes owned data.
- Public LeetCode profiles, solved counts, public problem description and starter code. Not LeetCode OAuth; not affiliated with LeetCode. Some upstream requests may be blocked; no official test-case submission. Starter snippets require a standalone harness.
- Optional LeetCode session verification is **disabled by default**. It is risky to collect account credentials; use public usernames instead. If an operator enables it, the cookie is encrypted with AES-256-GCM, never logged, sent only to the fixed LeetCode GraphQL endpoint and can be disconnected. It is not used to sign into HOPE. Review LeetCode terms before enabling; do not request session credentials for ordinary use.
- Helmet, origin checks, allow-listed CORS, Zod, parameterized SQL, body limits, bounded output, remote network disabled, IP throttling, concurrent and daily execution quotas. No local untrusted execution. Judge0 itself must be up-to-date, securely isolated and appropriately configured.

## Screenshots
The UI is implemented in `frontend/src/App.jsx` and `frontend/src/style.css`. No verified browser screenshot is included in this source release because dependencies could not be installed in the build environment. After deploying, capture the editor in dark/light mode and on mobile. Do not mistake a mockup for a functioning website.

## 1. Publish to GitHub (no local server needed)
1. Extract the ZIP. In a browser, sign into https://github.com/new.
2. Repository name: `HOPE`. Choose Public if you want viewable code, or Private for access control. Do not initialize with a README or license. Click **Create repository**.
3. On the new repository, choose **uploading an existing file**. Drag the contents of the extracted `HOPE` folder, including `backend`, `frontend`, root files and `.github`. Do not upload the ZIP itself. If your browser skips dotfiles, use the terminal below or manually create `.github/workflows/ci.yml` and `.gitignore` and `.env.example` with GitHub's Add file UI.
4. Commit the files to `main`. Alternatively, on Linux, open a terminal in the extracted HOPE folder and run:
   ```sh
   git init -b main
   git add .
   git commit -m "Initial HOPE release"
   git remote add origin https://github.com/apoorva5ingh/HOPE.git
   git push -u origin main
   ```
   If prompted, authenticate with GitHub CLI (`gh auth login`) or a personal access token with permission for that repository; never put a token into the repository. If your Git identity is not set, run `git config --global user.name "Apoorva Deep Singh"` and `git config --global user.email "YOUR_GITHUB_EMAIL"` first. The email placeholder is a user-specific setting, not a required source code edit.
5. Open the **Actions** tab, select the HOPE checks workflow. Fix any failed dependency, lint, test, or build check before public use. When successful, commit the generated package-lock.json from a trusted local `npm install` and switch CI/Render to `npm ci --include=dev` for reproducible installs.

## 2. Get the Judge0 API key
1. Open https://rapidapi.com/judge0-official/api/judge0-ce and sign in to RapidAPI.
2. Select an available plan appropriate to your budget. Check its request limits, billing and terms; a free tier is not guaranteed. Do not enable paid overages unintentionally.
3. Open the API playground, choose GET Languages and copy the `X-RapidAPI-Key` from the request details. Keep it secret.
4. Check the API host is `judge0-ce.p.rapidapi.com` and test GET Languages. Do not paste the key into the frontend or GitHub.

## 3. Deploy on Render using the Blueprint
1. Sign into https://dashboard.render.com. Connect your GitHub account under account settings / Git Deployment Credentials if needed.
2. Click **New > Blueprint** (or https://dashboard.render.com/blueprints). Select the HOPE repository and branch `main`. Grant access if prompted.
3. Render reads `render.yaml` and proposes a web service, a static site and a PostgreSQL database. Check pricing and resource availability. Approve only if the plan is acceptable. Render may append suffixes to resource names.
4. When asked for `JUDGE0_RAPIDAPI_KEY`, paste the key from step 2. Apply the Blueprint. No GitHub OAuth secrets are needed for guest mode.
5. Open the web service named `hope-apoorva-api` (possibly suffixed). Copy its actual public HTTPS URL from the dashboard. **This is the canonical HOPE website URL**, not just an API. It serves the same frontend and keeps login cookies first-party. For example, if Render assigned `https://hope-apoorva-api.onrender.com`, that is the URL, but do not assume this example is assigned.
6. Open the static site service. Copy its actual HTTPS URL. Under web service **Environment**, add `CORS_ORIGINS` with the static site origin (no trailing slash) and optionally `FRONTEND_URL` with the same value. Save and redeploy. The static guest UI sends no authentication cookies; GitHub login takes users to the canonical web service. Under static site **Environment**, verify `VITE_API_URL` is the backend's actual full HTTPS origin (no `/api` suffix). If the Blueprint reference did not resolve, set it manually, then redeploy the static site. Ensure the backend build has no `VITE_API_URL` set so its copy uses same-origin requests.
7. Open the canonical website, then `/api/health` (for example `https://<actual-api-host>/api/health`). Expect `status: ok`, `database: connected` and `executorConfigured: true`. Run Python `print('Hello, World!')`, test invalid code, stdin, a share link, and mobile layout. `executorConfigured` only confirms config exists; a real run verifies credentials and provider response. Test the static URL separately. A Render free web service may cold-start; a free database can expire. Check current plan restrictions and arrange durable backups before launch.

## 4. Set up GitHub OAuth
1. After the web service has a public URL, open https://github.com/settings/developers and click **OAuth Apps > New OAuth App**.
2. Application name: `HOPE`; Homepage URL: the real canonical web service URL; Authorization callback URL: that exact URL followed by `/api/auth/github/callback`. Do not enable device flow.
3. Register the app. Copy **Client ID**. Click **Generate a new client secret** and copy it once.
4. On Render, open the web service > Environment. Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` with those values. Keep `JWT_SECRET` generated by Render. Save/deploy. No OAuth credential belongs in the static site or GitHub source.
5. Open the canonical URL, click Login with GitHub and authorize. Execute a small program, then open History and confirm the run was saved. Share a snippet and check Saved. Log out and check guest mode still works.

## Environment variables
| Variable | Where | Value |
|---|---|---|
| `DATABASE_URL` | backend | Render sets via database reference |
| `JWT_SECRET` | backend | Render generated secret (32+ chars) |
| `JUDGE0_RAPIDAPI_KEY` | backend | RapidAPI key |
| `EXECUTOR` | backend | `rapidapi` or `selfhost` |
| `JUDGE0_URL` | backend | RapidAPI URL or your secured Judge0 deployment URL |
| `JUDGE0_RAPIDAPI_HOST` | backend | `judge0-ce.p.rapidapi.com` (default) |
| `JUDGE0_AUTH_TOKEN`, `JUDGE0_USER_TOKEN` | backend | optional self-host auth headers |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | backend | values from OAuth app |
| `PUBLIC_URL` | backend | actual canonical backend origin; defaults to Render's `RENDER_EXTERNAL_URL` |
| `FRONTEND_URL`, `CORS_ORIGINS` | backend | static site origin; CORS_ORIGINS also accepts comma-separated trusted origins |
| `TRUST_PROXY` | backend | `1` on Render; verify proxy hop topology for other hosts |
| `DAILY_RUN_LIMIT`, `GUEST_RUNS_PER_MINUTE` | backend | defaults `100`, `4`; tune below provider quota (each run makes multiple upstream API calls) |
| `ALLOW_LEETCODE_SESSION` | backend | `false` recommended |
| `LEETCODE_ENCRYPTION_KEY` | backend | only if enabled, `openssl rand -hex 32`; keep separate from JWT key |
| `VITE_API_URL` | static frontend only | canonical backend HTTPS origin, no `/api`; blank in same-origin build |

## Local development (optional)
Requirements: Node 22.16+, npm, PostgreSQL (or omit DATABASE_URL for guest-only operation). Copy `.env.example` to `.env`. Replace secret values, supply Judge0 API key and a database URL, then:
```sh
npm install
npm run dev
```
Open http://localhost:5173. In development GitHub OAuth callback is http://localhost:3001/api/auth/github/callback, and the backend redirects to http://localhost:5173. Use a separate OAuth app for local development. For a production-style local test `npm run build && npm start`; open http://localhost:3001.

## Database and API
Tables are initialized idempotently in `backend/src/db.js`. Schema: users (GitHub identity, LeetCode link), snippets (public random ID, optional owner), runs (owned execution history), daily_quota (UTC daily budget). Back up Postgres; plan migrations before changes.

| Method | Route | Access |
|---|---|---|
| GET | /api/health, /api/languages | public |
| POST | /api/run | public, rate limited |
| POST | /api/snippets | public, rate limited |
| GET | /api/snippets/:id | public by link |
| GET | /api/snippets, /api/history | signed in |
| DELETE | /api/snippets/:id, /api/history | owner |
| GET | /api/auth/github, /api/auth/github/callback, /api/auth/me | OAuth / optional |
| POST | /api/auth/logout, /api/auth/leetcode | logout / signed in link |
| GET | /api/leetcode/profile/:username, /api/leetcode/problem/:slug | public |
| GET, DELETE | /api/auth/leetcode | signed in |
| DELETE | /api/auth/account | signed in |

Run/share JSON: `{"languageId":71,"code":"print('Hello')","stdin":""}`. The ID is an example; always check `/api/languages`. Accepted means Judge0 execution completed successfully, not that a LeetCode solution passed hidden tests.

## Troubleshooting: 10 common issues
1. **Engine unavailable / 503:** add key, check subscription and correct host; redeploy backend. For self-host mode use a patched and secured Judge0 server.
2. **429 provider quota:** check RapidAPI usage and reset date, lower `DAILY_RUN_LIMIT`; polling consumes calls. HOPE does not bypass provider restrictions.
3. **CORS / Failed to fetch:** verify exact static origin in backend CORS_ORIGINS; VITE_API_URL must be the full backend origin, not `/api`; rebuild static site.
4. **OAuth redirect mismatch:** match the exact canonical HTTPS origin plus `/api/auth/github/callback`; no extra slash. Use a separate local OAuth app.
5. **Login appears lost:** use the canonical backend URL, not the static guest mirror. Confirm cookie settings and HTTPS. Clear old cookies after changing JWT_SECRET.
6. **Database errors:** verify internal DATABASE_URL and region, database is active, and health endpoint reports connected. Restore backups if a free DB expires.
7. **Monaco blank/build fails:** inspect Actions/Render logs; verify Node 22.16+, dependency versions and worker imports. Install dev dependencies during builds. Check browser console for CSP/worker errors.
8. **TLE / memory limit / compilation error:** inspect Compiler/Stderr tabs, correct language/version, stdin and code; limits are deliberately bounded. The remote queue may time out.
9. **LeetCode unavailable:** unofficial API may change or reject server requests. Check slug/username and public availability; use LeetCode directly if blocked. Do not bypass access restrictions or share account cookies unnecessarily.
10. **Cold starts / 502 / health failure:** inspect Render deploy logs, wait for service startup, verify build/start commands and PORT. Free instances have restrictions; upgrade only after checking cost.

## Production release checklist
Run lint, unit tests, dependency audit and build; commit lockfile. Verify real execution in Python, C++, Java and other required languages; validate OAuth state and callback, rate limit, account deletion, snippet sharing, DB persistence, mobile/accessibility, CSP/worker loading and input/output limits. Configure monitoring, backups, quota alerts, abuse handling, retention and a contact channel before opening to widespread use. The in-memory per-IP limiter is suitable for one instance; use a shared rate-limit store when scaling horizontally. No security audit or live end-to-end testing is claimed for this package.

## License
All rights reserved; see LICENSE. Apoorva Deep Singh can switch original HOPE code to MIT by replacing LICENSE and updating the copyright/terms notices. Monaco, React, Judge0 and other dependencies have separate licenses. Respect their notices and upstream terms; HOPE does not claim ownership of third-party software or problem content.

## References
- Judge0 CE API: https://ce.judge0.com/docs
- Render Blueprint specification: https://render.com/docs/blueprint-spec
- GitHub OAuth authorization: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps

## Editor-first hosted launch
The main web service serves the built frontend on the same origin. Without PostgreSQL, Share uses a URL fragment rather than persistent short links; account history and OAuth require the database and credentials. The public Judge0 CE demo may be used only for capped evaluation, not a production SLA. Set EXECUTOR=rapidapi and JUDGE0_RAPIDAPI_KEY to enable your own subscribed service. No untrusted programs are executed on the web server.

## Daily practice
HOPE loads the UTC LeetCode daily challenge through the unofficial public GraphQL endpoint. Easy explanation is a rule-based wording aid, not an AI-generated solution; the original problem is available for precise conditions. Hints combine topic prompts and upstream public hints. Python and JavaScript can run ordinary function tests using JSON arguments; these are not official submissions. Public username profiles and practice attempts are saved locally, not authenticated LeetCode accounts. No passwords or session cookies are required.

### Verified profile and visual daily practice
HOPE sign-in proves control of a public LeetCode About Me via a temporary one-time challenge. The signed httpOnly HOPE session permits refreshing the verified user's public solved counts and up to 20 recent accepted submissions. It is not LeetCode OAuth; official submission writes and private data are not supported. Visual examples draw input arrays, strings, matrices and output values directly from available public examples. They do not claim to animate an arbitrary algorithm. LeetCode terms restrict automated extraction; obtain appropriate permission before operating at production scale. No LeetCode passwords or session cookies are requested by the daily practice interface.

## Google / GitHub login
Both interfaces use the same Login dialog. Register a Google OAuth web application with redirect URI `https://hope-compiler-apoorva.onrender.com/api/social/google/callback` or a GitHub OAuth App with callback `https://hope-compiler-apoorva.onrender.com/api/social/github/callback`. Set the corresponding `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` on the Render backend. A stable JWT_SECRET is required. The server exchanges codes using PKCE and validates state; provider access tokens are not retained. Login can operate without a database via a signed httpOnly session; persistent history requires PostgreSQL. LeetCode linking remains optional and is not a login provider.
