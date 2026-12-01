import { createServer } from 'vite';

// Some antivirus firewalls refuse to let Node listen on the usual Vite port.
// Try the requested port first, then move to the next one instead of crashing.
const requested = Number(process.env.VITE_PORT) || 5173;
const candidates = [
  ...new Set([requested, 5174, 5175, 5176, 5177, 5178, 5179, 5180, 5181, 5182, 3000, 4173, 4321, 8080]),
];

let started = false;

for (const port of candidates) {
  try {
    const server = await createServer({ server: { port, strictPort: true } });
    await server.listen();
    console.log(`\n🐾 PetHub website ready at http://localhost:${port}\n`);
    server.printUrls();
    started = true;
    break;
  } catch (error) {
    const retryable = error.code === 'EACCES' || error.code === 'EADDRINUSE';
    if (!retryable) throw error;
    console.warn(`⚠️  Port ${port} unavailable (${error.code}); trying the next port...`);
  }
}

if (!started) {
  console.error(`❌ None of these ports could be opened: ${candidates.join(', ')}`);
  process.exit(1);
}
