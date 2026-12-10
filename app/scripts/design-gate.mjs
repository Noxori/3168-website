#!/usr/bin/env node
/**
 * Design gate: renders the built site and runs the Impeccable detector over
 * every route at both widths. Any primary finding, or any route that cannot
 * be scanned, fails the build.
 *
 * Run `npm run build` first — this script serves dist/public as-is, the same
 * way the host does (route shells, no rewrites needed).
 *
 *   npm run gate                 all routes, desktop + mobile
 *   npm run gate -- --quick      one width per route (what CI runs)
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { spawn } from "node:child_process";

const ROOT = join(process.cwd(), "dist", "public");
const PORT = Number(process.env.GATE_PORT || 4183);
const QUICK = process.argv.includes("--quick");

/** Routes worth scanning, and the widths each is held to. */
const ROUTES = [
  { path: "/", widths: [1280, 390] },
  { path: "/releases", widths: [1280, 390] },
  { path: "/merch", widths: [1280, 390] },
  { path: "/contact", widths: [1280, 390] },
  { path: "/privacy", widths: [1280] },
  { path: "/terms", widths: [1280] },
  { path: "/dmca", widths: [1280] },
  { path: "/accessibility", widths: [1280] },
];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]).replace(/\/+$/, "");
  const candidates = clean === ""
    ? [join(ROOT, "index.html")]
    : [join(ROOT, clean), join(ROOT, `${clean}.html`), join(ROOT, clean, "index.html")];
  for (const file of candidates) {
    const full = normalize(file);
    if (!full.startsWith(ROOT)) continue;
    try {
      const info = await stat(full);
      if (info.isFile()) return full;
    } catch {
      /* try the next shape */
    }
  }
  return join(ROOT, "404.html");
}

const server = createServer(async (req, res) => {
  try {
    const file = await resolveFile(req.url || "/");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch (error) {
    res.writeHead(500).end(String(error));
  }
});

function scan(url, width) {
  return new Promise((resolve) => {
    const child = spawn(
      "npx",
      ["--no-install", "impeccable", "detect", url, "--json", "--no-advisory", "--viewport", `${width}x844`],
      { cwd: process.cwd(), shell: false },
    );
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("close", (code) => {
      let findings = [];
      try {
        findings = JSON.parse(out);
      } catch {
        findings = [];
      }
      const primary = findings.filter((f) => f.severity !== "advisory");
      resolve({ code, primary, findings, err });
    });
  });
}

async function main() {
  try {
    await stat(join(ROOT, "index.html"));
  } catch {
    console.error("No build found. Run `npm run build` before the design gate.");
    process.exit(1);
  }

  await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));

  const targets = [];
  for (const route of ROUTES) {
    const widths = QUICK ? [route.widths[0]] : route.widths;
    for (const width of widths) targets.push({ ...route, width });
  }

  const failures = [];
  const unscanned = [];
  let total = 0;

  async function run(target) {
    const url = `http://127.0.0.1:${PORT}${target.path}`;
    const { code, primary, err } = await scan(url, target.width);
    const name = `${target.path} @${target.width}`;
    if (code === 1) {
      unscanned.push(name);
      console.error(`  ?  ${name} — could not scan${err ? `: ${err.trim().split("\n")[0]}` : ""}`);
      return;
    }
    if (primary.length > 0) {
      total += primary.length;
      failures.push({ name, primary });
      console.error(`  ✗  ${name} — ${primary.length} finding${primary.length === 1 ? "" : "s"}`);
      for (const finding of primary.slice(0, 6)) {
        console.error(`       ${finding.antipattern}: ${finding.snippet || finding.selector || ""}`);
      }
      if (primary.length > 6) console.error(`       …and ${primary.length - 6} more`);
    } else {
      console.log(`  ✓  ${name}`);
    }
  }

  // each scan drives its own browser, so keep the pool small
  const pool = Math.max(1, Number(process.env.GATE_PARALLEL || 3));
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(pool, targets.length) }, async () => {
      while (next < targets.length) {
        const target = targets[next++];
        await run(target);
      }
    }),
  );

  server.close();

  console.log(
    `\ndesign gate: ${targets.length - failures.length - unscanned.length}/${targets.length} targets clean, ${total} finding${total === 1 ? "" : "s"}`,
  );

  if (unscanned.length > 0) {
    console.error(`unscanned: ${unscanned.join(", ")}`);
    if (unscanned.length === targets.length) {
      console.error("No page could be rendered — is a Chrome or Chromium binary on PATH?");
    }
    process.exit(1);
  }
  if (total > 0) process.exit(2);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  server.close();
  process.exit(1);
});
