import fs from 'node:fs';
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

  console.log(`\n🐾 PetHub dev proxy  /api → ${API_TARGET}\n`);

  return {
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: PORT,
      // strictPort is off so Vite moves to the next port when a firewall blocks this one.
      strictPort: false,
      proxy: {
        '/api': API_TARGET,
        '/uploads': API_TARGET,
      },
    },
  };
});
