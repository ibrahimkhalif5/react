# Playwright end-to-end tests

Run commands from `frontend/`:

```sh
npx playwright test
npx monocart show-report monocart-report/index.html
npx playwright show-report
```

The runner starts `npm run dev` (Vite and the backend). The default suite uses
Chromium. Every run creates both the standard Playwright report
(`playwright-report/index.html`) and the Monocart dashboard
(`monocart-report/index.html`). The Monocart JSON history is retained alongside
the dashboard for its trend chart. Open the dashboard HTML in a browser.

## Data safety

Public page tests use the configured API for reads. Mutation tests exercise the
real contact form and admin UI/API and only delete records identified as created
by that test. They cover profile update-and-restore, project, education,
experience, skill, service, and exploring record lifecycles, plus contact
submission, message status, and deletion.

The test fixture blocks all API writes unless **all** of these safeguards pass:

1. `E2E_MONGO_URI` points to a separate disposable MongoDB database whose name
   contains `e2e`, `test`, or `testing`.
2. `E2E_ALLOW_DATA_MUTATIONS=true` is set explicitly.
3. The app is started by Playwright locally. `E2E_BASE_URL` is not set.

When a safe E2E URI is provided, Playwright starts a fresh app server with that
URI and refuses to reuse an already-running server. This avoids silently
connecting test writes to the normal `backend/.env` database. Do not use the
normal portfolio database for mutation tests. The E2E database must be disposable
and contain no records that need to be retained.

## Admin authentication and database setup

Admin login uses the existing backend authentication; public account registration
is disabled. Set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` to a valid account in
the isolated test database. The email must match the backend's `ADMIN_EMAIL`
setting, and the user record must already exist in that database with the matching
password. No credentials are committed or printed in test output.

Example for PowerShell (replace placeholders locally; do not paste secrets into
source files):

```powershell
$env:E2E_MONGO_URI = 'mongodb+srv://<user>:<password>@<cluster>/portfolio_e2e?retryWrites=true&w=majority'
$env:E2E_ALLOW_DATA_MUTATIONS = 'true'
$env:E2E_ADMIN_EMAIL = '<email matching backend ADMIN_EMAIL>'
$env:E2E_ADMIN_PASSWORD = '<password for an existing user in portfolio_e2e>'
npx playwright test
```

The backend's existing `ADMIN_EMAIL` and `JWT_SECRET` settings must also be
configured. Because the current backend disables public account creation, create
the matching admin account in the isolated E2E database through your trusted
local setup process before running admin tests. The account should not be copied
from production. If either E2E credential is absent, admin tests report the
missing requirement as a skip reason rather than attempting an invalid login.

The current configured backend target was inspected without exposing its URI or
credentials: it is a remote cluster database named `portfolio`, not an
identifiable test database. Therefore mutation tests remain blocked until the
separate URI and confirmation above are supplied.

## Reports and failures

Monocart provides the graphical result summary, pass rate, result charts, test
duration, test tree/grouping, failure details, and historical trend when prior
report data exists. The standard Playwright HTML report remains available as a
secondary report. Playwright writes failure artifacts under `test-results/`.
Admin tests disable screenshots and traces to prevent credentials or message
content from being captured; other test failures retain screenshots and traces.
