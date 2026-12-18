// Writes redirect pages for URLs that differ from a real page only by letter
// case (e.g. /contact.html → /Contact.html). GitHub Pages is case-sensitive and
// has no server-side redirects, so a small meta-refresh page is the best option.
//
// On case-insensitive file systems (macOS, Windows) the alias and the real page
// are the same file, so the step is skipped there; the CI build (Linux) writes it.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://cc-int.eu';
const DIST = 'dist';
const aliases = [['contact.html', 'Contact.html']];

for (const [alias, target] of aliases) {
  const aliasPath = join(DIST, alias);
  if (existsSync(aliasPath)) {
    console.log(`[case-redirects] skipped ${alias}: same file as ${target} on this file system`);
    continue;
  }
  const url = `/${target}`;
  writeFileSync(
    aliasPath,
    `<!doctype html><meta charset="utf-8"><title>Redirecting to ${url}</title>` +
      `<meta http-equiv="refresh" content="0;url=${url}">` +
      `<meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${url}">` +
      `<a href="${url}">Continue to ${url}</a>\n`,
  );
  console.log(`[case-redirects] wrote ${alias} → ${url}`);
}
