import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const __dirname = import.meta.dirname

/**
 * Dev-only stand-in for the two serverless endpoints in `api/`, so the
 * newsletter and demo forms work locally exactly as they do in production.
 */
function formsDevApi(): Plugin {
  const handle = async (url: string, body: Record<string, unknown>) => {
    if (url === "/api/subscribe") {
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email)) {
        return { status: 400, payload: { ok: false, error: "A valid email is required." } };
      }
      console.log(`[forms:dev] subscribe ${email}`);
      return { status: 200, payload: { ok: true, already: false, stored: true } };
    }
    if (url === "/api/contact") {
      console.log(`[forms:dev] contact ${String(body.type)} from ${String(body.email)}`);
      return { status: 200, payload: { ok: true, stored: true } };
    }
    return { status: 404, payload: { ok: false, error: "Not found" } };
  };

  return {
    name: "forms-dev-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        if (!url.startsWith("/api/")) return next();
        let raw = "";
        req.on("data", (chunk) => {
          raw += chunk;
          if (raw.length > 64_000) req.destroy();
        });
        req.on("end", async () => {
          let body: Record<string, unknown> = {};
          try {
            body = raw ? JSON.parse(raw) : {};
          } catch {
            body = {};
          }
          const { status, payload } = await handle(url, body);
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(payload));
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), formsDevApi()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  envDir: path.resolve(__dirname),
  build: {
    outDir: path.resolve(__dirname, "dist/public"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
})
