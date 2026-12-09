import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/**
 * Writes one HTML shell her route.
 *
 * The site is a single-page app, but a host is not guaranteed to send unknown
 * paths to index.html. Emitting `artists/index.html` (and `artists.html`) makes
 * every route resolve as a real file on any static host, with no rewrite rule.
 */
const out = "dist/public";
const routes = [
  "artists",
  "releases",
  "merch",
  "manifesto",
  "contact",
  "privacy",
  "terms",
  "dmca",
  "accessibility",
];

const shell = await readFile(join(out, "index.html"), "utf8");

for (const route of routes) {
  const dir = join(out, route);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), shell);
  await writeFile(join(out, `${route}.html`), shell);
}

// unknown paths get the app's own 404 page instead of the host's plain text
await writeFile(join(out, "404.html"), shell);

const check = await readFile(join(out, "artists", "index.html"), "utf8");
if (!check.includes('<div id="root">')) {
  throw new Error(`route shell for /artists looks wrong (${dirname(out)})`);
}

console.log(`route shells: ${routes.length} routes + 404`);
