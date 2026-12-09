import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * POST /api/subscribe — the label list.
 *
 * Rejects anything that is not an email, then hands the address to the
 * destination in FORMS_WEBHOOK_URL (Formspree, Basin, Zapier, a Slack hook —
 * anything that takes a JSON POST). With no destination configured the
 * submission is written to the function log, so nothing is ever silently lost.
 */

const MAX_BYTES = 8 * 1024;

interface Body {
  email?: string;
  website?: string; // honeypot — bots fill it, people never see it
}

export const isEmail = (value: unknown): value is string =>
  typeof value === "string" &&
  value.length <= 320 &&
  /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(value.trim());

async function forward(payload: Record<string, unknown>) {
  const url = process.env.FORMS_WEBHOOK_URL;
  if (!url) return { delivered: false as const };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    return { delivered: res.ok as boolean };
  } catch {
    return { delivered: false as boolean };
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }

  let raw = "";
  try {
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > MAX_BYTES) throw new Error("body too large");
    }
  } catch {
    res.statusCode = 413;
    res.end(JSON.stringify({ ok: false, error: "Payload too large" }));
    return;
  }

  let body: Body = {};
  try {
    body = raw ? (JSON.parse(raw) as Body) : {};
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: "Malformed request" }));
    return;
  }

  // honeypot: answer 200 so a bot believes it succeeded
  if (body.website) {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true, already: false }));
    return;
  }

  if (!isEmail(body.email)) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: false, error: "A valid email is required." }));
    return;
  }

  const email = body.email.trim().toLowerCase();
  const { delivered } = await forward({
    form: "newsletter",
    email,
    receivedAt: new Date().toISOString(),
  });

  console.log(JSON.stringify({ form: "newsletter", email, delivered }));

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ ok: true, already: false, delivered }));
}
