import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

// server/src/server.js writes the port it actually bound to this file, because
// some antivirus firewalls block Node from listening on the default port 5000.
const API_PORT_FILE = path.resolve(ROOT, '..', 'server', '.pethub-port');

const readApiPort = () => {
  try {
    const { port } = JSON.parse(fs.readFileSync(API_PORT_FILE, 'utf8'));
    return Number(port) > 0 ? Number(port) : null;
  } catch {
    return null;
  }
};

const isApiUp = async (port) => {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`, {
      signal: AbortSignal.timeout(1000),
    });
    return res.ok;
  } catch {
    return false;
  }
};

// Wait for the API process (started side by side by `npm run dev`) to report its port.
const resolveApiTarget = async () => {
  const deadline = Date.now() + 25000;
  let port = null;

  while (Date.now() < deadline) {
    port = readApiPort();
    if (port && (await isApiUp(port))) return `http://127.0.0.1:${port}`;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  if (port) return `http://127.0.0.1:${port}`;
  return 'http://127.0.0.1:5000';
};

export default defineConfig(async () => {
  const API_TARGET = process.env.VITE_API_TARGET || (await resolveApiTarget());
  const PORT = Number(process.env.VITE_PORT) || 5173;

  // The API can move to another port when the server restarts (antivirus port
  // blocking). Look up the current port for each request instead of once.
  const currentApiTarget = () => {
    if (process.env.VITE_API_TARGET) return process.env.VITE_API_TARGET;
    const port = readApiPort();
    return port ? `http://127.0.0.1:${port}` : API_TARGET;
  };

  console.log(`\n🐾 PetHub dev proxy  /api → ${API_TARGET} (follows the API if its port changes)\n`);

  // Small proxy for /api and /uploads. It reads the API port on every request,
  // so a server restart on a new port does not break the website.
  const apiProxyPlugin = () => ({
    name: 'pethub-api-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api') && !req.url?.startsWith('/uploads')) return next();

        let target;
        try {
          target = new URL(currentApiTarget());
        } catch {
          return next();
        }

        const proxyReq = http.request(
          {
            hostname: target.hostname,
            port: target.port,
            path: req.url,
            method: req.method,
            headers: { ...req.headers, host: target.host },
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
            proxyRes.pipe(res);
          }
        );

        proxyReq.on('error', () => {
          if (res.headersSent) return res.end();
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              message:
                'The PetHub API is not running. Start the project with "npm run dev" from the PetHub folder and keep that terminal open.',
            })
          );
        });

        req.on('aborted', () => proxyReq.destroy());
        req.pipe(proxyReq);
      });
    },
  });

  return {
    plugins: [react(), apiProxyPlugin()],
    server: {
      host: '127.0.0.1',
      port: PORT,
      // strictPort is off so Vite moves to the next port when a firewall blocks this one.
      strictPort: false,
    },
  };
});
