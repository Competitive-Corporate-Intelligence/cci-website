# Contact form backend (Google Apps Script)

Backend for the contact form on cc-int.eu (`src/pages/Contact.astro`). For each
enquiry it:

1. appends a row to a Google Sheet (`Enquiries` tab),
2. emails `NOTIFICATION_RECIPIENTS` (info@cc-int.eu), with Reply-To set to the sender,
3. sends the sender a short confirmation email (`SEND_CONFIRMATION`).

## How it is set up

- **One account: info@cc-int.eu.** The same account owns the Google Sheet
  ("CCI Website Enquiries") and the Apps Script project ("CCI contact form"),
  and the web app executes as it. Confirmation emails therefore come from
  info@cc-int.eu.
- **No separate Cloud Console project.** The script uses its default one.
- **Deployed by hand, without clasp.** The code lives in the Apps Script
  editor at [script.google.com](https://script.google.com) (signed in as
  info@cc-int.eu). This directory holds a copy of it for reference and review.
- **The website** sends enquiries to the web app's `/exec` URL, set in
  `src/config.json` → `appsScriptUrl`. If that value is empty, the form opens
  the visitor's email application instead.

This repository is public. The Sheet ID, the script ID and any credentials are
therefore not stored here:

- `Code.gs` keeps the placeholder `PASTE_SHEET_ID_HERE`, and only the copy in
  the Apps Script editor contains the real ID.
- `.clasp.json` keeps `PASTE_SCRIPT_ID_HERE`.

The `/exec` URL is public anyway, because the website calls it from the browser.

## Updating the form code

1. Edit `Code.gs` (and `appsscript.json` if needed) here, then commit the
   change so the repository stays the reference copy.
2. Sign in to [script.google.com](https://script.google.com) as
   info@cc-int.eu and open **CCI contact form**.
3. Paste the new `Code.gs` over the old one, **but keep the existing
   `var SHEET_ID = '…';` line from the editor**, then save (⌘S / Ctrl+S).
   Do the same for `appsscript.json` if it changed (Project Settings →
   Show "appsscript.json" manifest file in editor).
4. If you added a permission (a new scope in `appsscript.json`, or a new
   Google service in the code), run `debugAuthorize` from the function
   dropdown and approve the prompt.
5. **Deploy → Manage deployments → ✏️ Edit** the existing web app deployment,
   set **Version: New version**, and click **Deploy**.
   Editing the existing deployment keeps the same `/exec` URL. **Deploy → New
   deployment** would create a new URL, and you would then have to update
   `src/config.json`.
6. Test (see below).

Saving in the editor does **not** change the live form. Only a new deployment
version does.

## Changing other settings

- **Who receives enquiries:** `NOTIFICATION_RECIPIENTS` in `Code.gs`.
- **Confirmation email wording or on/off:** `confirmationBody_`,
  `CONFIRMATION_SUBJECT` and `SEND_CONFIRMATION` in `Code.gs`.
- **Moving to a different Sheet:** change `SHEET_ID` in the editor, then run
  `initHeaders` to create the `Enquiries` tab with its header row.

Each of these changes needs a new deployment version (step 5 above).

## Testing

On the live site, or locally with `npm run dev`:

- Submit with the name **test**. A row appears in the Sheet, and no emails are sent.
- Submit with a real name and your own address. Check the row, the
  notification at info@cc-int.eu (Reply-To should be your address) and the
  confirmation email.

Run logs are under **Executions** in the Apps Script editor.

## Rebuilding from scratch

1. As info@cc-int.eu, create a Google Sheet and copy its ID from the URL
   (`https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`).
2. Create a new Apps Script project, paste in `Code.gs` with the Sheet ID,
   and replace the manifest with `appsscript.json`.
3. Run `initHeaders`, then `debugAuthorize`, and approve the prompts.
4. **Deploy → New deployment → Web app**, with Execute as **Me** and access for
   **Anyone**. If only "Anyone within cc-int.eu" is offered, a Workspace admin
   has to allow external access.
5. Put the new `/exec` URL in `src/config.json` → `appsScriptUrl`, then commit and push.

## Automatic deploys (not used)

`.github/workflows/deploy-apps-script.yml` could push and redeploy the script
with clasp. It is **not set up** for this site. While `.clasp.json` and
`Code.gs` contain placeholders, the workflow skips with a notice. To enable it
later:

1. Turn on the Apps Script API for info@cc-int.eu at
   <https://script.google.com/home/usersettings>.
2. Run `npm install -g @google/clasp@3.3.0 && clasp login` as info@cc-int.eu.
3. Add these as GitHub Actions **secrets**, never as files in the repository:
   - `CLASP_CREDENTIALS`: the contents of `~/.clasprc.json`;
   - `CLASP_DEPLOYMENT_ID`: from Deploy → Manage deployments.
4. The workflow currently reads the script ID and Sheet ID from the committed
   files. To keep them out of the public repository, change it to inject both
   from secrets at build time before you remove the placeholders.

## Why the request is `text/plain`

Apps Script web apps cannot send CORS headers. The website therefore sends a
"simple" request (`Content-Type: text/plain`, JSON in the body, no custom
headers), which needs no preflight, and the response stays readable. Don't add
`Content-Type: application/json` or other headers to the `fetch()` call.
