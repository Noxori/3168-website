import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * POST /api/contact — demos, bookings, press.
 *
 * Validates, then forwards to FORMS_WEBHOOK_URL when it is set (Formspree,
 * Basin, Zapier, a Slack hook). Without it the submission lands in the
 * function log, so a demo never disappears without a trace.
 */

const MAX_BYTES = 64 * 1024;
const TYPES = ["demo", "booking", "press", "general"] as const;
type ContactType = (typeof TYPES)[number];

interface Body {
  name?: string;
  email?: string;
  type?: string;
  message?: string;
  website?: string; // honeypot
}

const isEmail = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 320 && /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(value.trim());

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

  if (body.website) {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  const name = (body.name ?? "").trim();
  const type = (body.type ?? "general") as ContactType;
  const message = (body.message ?? "").trim();

  const errors: string[] = [];
  if (name.length < 1 || name.length > 120) errors.push("A name is required.");
  if (!isEmail(body.email)) errors.push("A valid email is required.");
  if (!TYPES.includes(type)) errors.push("Unknown inquiry type.");
  if (message.length < 1 || message.length > 5000) errors.push("A message is required.");

  if (errors.length) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: false, error: errors.join(" ") }));
    return;
  }

  const email = (body.email as string).trim().toLowerCase();
  const { delivered } = await forward({
    form: "contact",
    type,
    name,
    email,
    message,
    receivedAt: new Date().toISOString(),
  });

  console.log(JSON.stringify({ form: "contact", type, email, delivered }));

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ ok: true, delivered }));
}
