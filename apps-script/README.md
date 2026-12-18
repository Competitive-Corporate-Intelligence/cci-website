# Contact form backend (Google Apps Script)

Backend for the contact form on cc-int.eu (`src/pages/Contact.astro`). For each
enquiry it:

1. appends a row to a Google Sheet (`Enquiries` tab),
2. emails `NOTIFICATION_RECIPIENTS` (info@cc-int.eu), with Reply-To set to the sender,
3. sends the sender a short confirmation email (`SEND_CONFIRMATION`).

It has its own Sheet, Apps Script project, GCP project, deployment (`/exec`
URL) and GitHub secrets.

## Accounts

- **Owner account**: builds and maintains the backend. It owns the GCP project
  and the Apps Script project.
- **Execution account: info@cc-int.eu.** The web app runs as this account, so
  the confirmation emails come from info@cc-int.eu, and the Sheet stays in
  CCI's own Google Drive. It needs Editor access to the Apps Script project.

cc-int.eu mail is hosted on Google Workspace. First check that info@cc-int.eu
is a real Workspace **user** you can sign in as, not just an alias or a group.
If it isn't, use a CCI account that you can sign in as, add info@cc-int.eu to it as a verified
Gmail "Send mail as" address, and ask for the `from:` option to be added to
`notifySubmitter_`.

The owner and execution account can be the same account if you prefer.

## One-time setup

### 1. Create the Google Sheet (as info@cc-int.eu)

1. Create a new Google Sheet named "CCI Website Enquiries".
2. Copy its ID from the URL: `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`.
3. Paste it into `Code.gs` in place of `PASTE_SHEET_ID_HERE`.

You don't need to add the header row yourself. Step 3 does it.

### 2. Create the GCP and Apps Script projects (as the owner account)

1. In [Cloud Console](https://console.cloud.google.com), create a new project
   (e.g. "cci-website-contact") and note its **Project Number**.
2. At [script.google.com](https://script.google.com), create a new project,
   named e.g. "CCI contact form".
3. Replace the default `Code.gs` with this directory's `Code.gs`, including the Sheet ID.
4. **Project Settings → Show "appsscript.json" manifest file**, then replace its
   contents with this directory's `appsscript.json`.
5. **Project Settings → Google Cloud Platform (GCP) Project → Change project**,
   and paste the Project Number from step 1.
6. Copy **Project Settings → Script ID** into `.clasp.json` here, in place of
   `PASTE_SCRIPT_ID_HERE`.
7. **Share** the Apps Script project with info@cc-int.eu as **Editor**.

### 3. Authorise (as info@cc-int.eu)

Open the shared project, choose `initHeaders` in the function dropdown, and
click **Run**. Accept the consent screen. This creates the `Enquiries` tab
and its header row.

Then run `debugAuthorize`. The log should end with
`debugAuthorize: all checks passed`, and info@cc-int.eu should receive two
test emails.

### 4. Deploy as a web app (as info@cc-int.eu)

1. **Deploy → New deployment → Web app**.
2. Execute as: **Me (info@cc-int.eu)**. Check that it shows info@ and not the owner account.
3. Who has access: **Anyone**.
4. Deploy, and copy the web app URL, which ends in `/exec`.

### 5. Connect the website

Paste the `/exec` URL into `src/config.json` → `appsScriptUrl`, then commit
and push. Until this is set, the form opens the visitor's email application
instead.

### 6. Test

On the live site (or `npm run dev`):

- Submit with the name **test**. A row appears in the Sheet, and no emails are sent.
- Submit with a real name and your own address. Check the row, the
  notification at info@cc-int.eu (Reply-To should be your address) and the
  confirmation email.

## Automatic deploys (optional)

`.github/workflows/deploy-apps-script.yml` pushes and redeploys the script
whenever `apps-script/**` changes on `master`. It keeps the same `/exec` URL. One-time setup:

1. As **info@cc-int.eu** (use an incognito window if you're signed in to other Google accounts):
   `npm install -g @google/clasp@3.3.0 && clasp login`.
   Clasp also requires the Apps Script API to be turned on for that account at
   <https://script.google.com/home/usersettings>.
2. Copy the full contents of `~/.clasprc.json` into a GitHub repository secret named
   **`CLASP_CREDENTIALS`** (Settings → Secrets and variables → Actions).
   Treat it like a password and never commit it.
3. Run `cd apps-script && clasp deployments`, then save the web app deployment's
   ID as a secret named **`CLASP_DEPLOYMENT_ID`**.

The workflow skips the deploy (with a notice) while `.clasp.json` or `Code.gs` still contain
placeholders.

If a change adds a new scope to `appsscript.json`, run `debugAuthorize` again
as info@cc-int.eu after it deploys.

## Why the request is `text/plain`

Apps Script web apps cannot send CORS headers. The website therefore sends a
"simple" request (`Content-Type: text/plain`, JSON in the body, no custom
headers), which needs no preflight, and the response stays readable. Don't add
`Content-Type: application/json` or other headers to the `fetch()` call.
