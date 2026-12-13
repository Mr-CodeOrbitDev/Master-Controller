# Master Controller

One place to open, watch and audit every app and website you run, including the permissions each one holds.

## Setup
1. Supabase SQL Editor: run `supabase/schema.sql` (safe to re-run on an older install).
2. Copy `.env.example` to `.env.local` and fill in every value.
3. `npm install`, then `npm run dev`, then open http://localhost:3000

## Screens
- **Overview**: live totals, permission exposure and the **OneStack** tool launcher.
- **OneStack** (tool): every app on one screen with live status, live numbers and an **Open admin panel** button.
- **Connected Apps > App List > app**: tabs **Permission Dashboard** and **Screen View** (phone-style permission screen).
- **App Register**: Upload (logo, optional AndroidManifest.xml or JSON), Permissions, API & App ID Connect.

## Auto-connect an Android app (one tap)
After **App Register** (or on any app page) use **Auto-connect Android source code**:
choose your Android project as a .zip and tap **Connect source code**. It adds `MasterController.kt` (or `.java`),
calls it from the launcher activity, adds the INTERNET permission and downloads a new .zip.
Everything runs in your browser. A new API key is created when used on an existing app (the old key stops working).
Do not publish that zip in a public repo, it contains the API key.

## Connect an app manually (App ID + API key)
Registering an app gives you an App ID and an API key (shown once). The app reports its permissions:

    curl -X POST https://YOUR-MASTERSTACK/api/report \
      -H "x-app-id: msa_xxxxxxxxxxxx" -H "x-api-key: msk_xxxxxxxx" \
      -H "content-type: application/json" \
      -d '{"permissions":[{"key":"camera","status":"granted"},{"key":"location","status":"denied"}]}'

`GET /api/report` lists the permission keys that are understood.
Optional live numbers on the dashboard: copy a file from `connectors/` into the app and fill in its URL and secret.

## Deploy
Import the repo in Vercel and add the variables from `.env.example`.

## GitHub build button
Push to GitHub, then **Actions > Build Master Controller > Run workflow**.
