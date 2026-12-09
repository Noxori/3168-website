/**
 * Form transport. The site ships as a static build, so both forms POST to
 * small serverless endpoints (`/api/subscribe`, `/api/contact`); in `vite dev`
 * a middleware answers the same paths so the forms work locally too.
 */

export interface SubmitResult {
  ok: boolean;
  already?: boolean;
  error?: string;
}

async function postJSON(path: string, body: unknown): Promise<SubmitResult> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as SubmitResult;
    if (!res.ok) {
      return { ok: false, error: data?.error ?? `Request failed (${res.status})` };
    }
    return { ok: true, already: data.already };
  } catch {
    return { ok: false, error: "network" };
  } finally {
    window.clearTimeout(timeout);
  }
}

export const subscribeToLabelList = (email: string) => postJSON("/api/subscribe", { email });

export const sendContact = (input: {
  name: string;
  email: string;
  type: string;
  message: string;
}) => postJSON("/api/contact", input);
