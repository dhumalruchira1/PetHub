const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const mongoose = require('mongoose');

/**
 * Database connection strategy:
 *  1. Connect to MONGODB_URI (local MongoDB install or MongoDB Atlas).
 *  2. If that server is unreachable and ALLOW_IN_MEMORY_DB is not "false",
 *     start a bundled MongoDB server (binary downloaded once by
 *     mongodb-memory-server) that stores data in server/.pethub-db.
 *
 * The bundled server runs on a random port in 27100-28900. If it stops while the
 * API is running, the connection watcher below starts it again and reconnects, so
 * a crashed or killed database does not take the whole website down.
 */

// The data lives outside the project folder on purpose: OneDrive, Dropbox and
// antivirus scans can keep a lock on mongod's lock file inside a synced folder,
// which stops the bundled database from starting.
const DATA_DIR = process.env.PETHUB_DB_DIR || path.join(os.homedir(), '.pethub-db');
const STATE_FILE = path.join(DATA_DIR, 'server-state.json');
const MONGOD_LOG = path.join(DATA_DIR, 'mongod.log');
const PORT_MIN = 27100;
const PORT_MAX = 28900;

const randomPort = () => Math.floor(PORT_MIN + Math.random() * (PORT_MAX - PORT_MIN));

const isPortOpen = (port, timeoutMs = 1200) =>
  new Promise((resolve) => {
    if (!port) return resolve(false);
    const socket = net.connect({ port, host: '127.0.0.1' });
    const finish = (open) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(timeoutMs, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });

const readState = () => {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return null;
  }
};

const writeState = (port, pid) => {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify({ port, pid }), 'utf8');
  } catch {
    /* the state file is only a convenience */
  }
};

const uriFor = (port) => `mongodb://127.0.0.1:${port}/pethub`;

let bundledChild = null;
let bundledPort = null;

const getBinaryPath = async () => {
  const { MongoBinary } = require('mongodb-memory-server-core');
  return MongoBinary.getPath({});
};

// Start one mongod and resolve once it is accepting connections.
const spawnMongod = async (binaryPath, port) => {
  const child = spawn(
    binaryPath,
    [
      '--dbpath', DATA_DIR,
      '--port', String(port),
      '--bind_ip', '127.0.0.1',
      '--noauth',
      '--logpath', MONGOD_LOG,
      '--logappend',
    ],
    { stdio: 'ignore', windowsHide: true }
  );

  const started = await new Promise((resolve) => {
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    child.once('error', () => done(false));
    child.once('exit', () => done(false));

    const deadline = Date.now() + 30000;
    const poll = () => {
      if (settled) return;
      isPortOpen(port, 500).then((open) => {
        if (open) return done(true);
        if (Date.now() > deadline) return done(false);
        setTimeout(poll, 300);
      });
    };
    poll();
  });

  if (!started) {
    try {
      child.kill();
    } catch {
      /* already gone */
    }
    return null;
  }

  bundledChild = child;
  bundledPort = port;
  writeState(port, child.pid);
  return child;
};

/**
 * Make sure a bundled MongoDB is listening and return its connection string.
 * Reuses a server left running by an earlier `npm run dev`, otherwise starts one.
 */
const ensureBundledMongo = async () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  // Already started earlier in this process and still healthy?
  if (bundledPort && (await isPortOpen(bundledPort))) return uriFor(bundledPort);

  // A previous run of the project may have left one running.
  const state = readState();
  if (state?.port && (await isPortOpen(state.port))) {
    bundledPort = state.port;
    bundledChild = null;
    console.log(`✅ Bundled MongoDB already running on port ${state.port}`);
    return uriFor(state.port);
  }

  const binaryPath = await getBinaryPath();
  let lastError = 'unknown error';

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const port = randomPort();
    // eslint-disable-next-line no-await-in-loop
    const child = await spawnMongod(binaryPath, port);
    if (child) {
      console.log(`✅ Bundled MongoDB running on port ${port} (data in ${DATA_DIR})`);
      return uriFor(port);
    }
    lastError = `mongod could not listen on port ${port} (see server/.pethub-db/mongod.log)`;
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 800));
  }

  throw new Error(`Bundled MongoDB could not start: ${lastError}`);
};

// Restart the database if it dies while the API is running.
let recovering = false;
const watchConnection = () => {
  mongoose.connection.on('disconnected', async () => {
    if (recovering || !bundledPort) return;
    recovering = true;
    console.warn('⚠️  Lost the local MongoDB connection; restarting it...');

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const uri = await ensureBundledMongo();
        // eslint-disable-next-line no-await-in-loop
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log(`✅ MongoDB reconnected on ${uri}`);
        recovering = false;
        return;
      } catch (error) {
        console.warn(`   restart attempt ${attempt} failed: ${error.message.split('\n')[0]}`);
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    recovering = false;
    console.error('❌ Could not restart the bundled MongoDB. Set MONGODB_URI in server/.env to use your own.');
  });
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pethub';

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    if (String(process.env.ALLOW_IN_MEMORY_DB).toLowerCase() === 'false') throw error;

    console.warn(`⚠️  Could not reach MongoDB at ${uri} (${error.message.split('\n')[0]})`);
    console.warn('   Starting the bundled local MongoDB server...');

    const localUri = await ensureBundledMongo();
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 8000 });
    console.log('   Install MongoDB or set MONGODB_URI in server/.env to use your own database.');
    watchConnection();
    return conn;
  }
};

module.exports = connectDB;
