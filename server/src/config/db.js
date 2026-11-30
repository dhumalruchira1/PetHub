const fs = require('fs');
const net = require('net');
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
 * Note: the bundled server never binds a port we have just probed. Windows can
 * return WSAEACCES for a port still in TIME_WAIT, so a random port is chosen and
 * a failed start simply retries on another port.
 */

const DATA_DIR = path.join(__dirname, '..', '..', '.pethub-db');
const STATE_FILE = path.join(DATA_DIR, 'server-state.json');
const PORT_MIN = 27100;
const PORT_MAX = 28900;

const randomPort = () => Math.floor(PORT_MIN + Math.random() * (PORT_MAX - PORT_MIN));

const waitForPort = (port, timeoutMs = 25000) =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      const socket = net.connect({ port, host: '127.0.0.1' });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) {
          reject(new Error('timeout'));
        } else {
          setTimeout(check, 350);
        }
      });
    };
    check();
  });

const readState = () => {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return null;
  }
};

const isProcessAlive = (pid) => {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const startBundledMongo = async () => {
  const { MongoBinary } = require('mongodb-memory-server-core');
  const binaryPath = await MongoBinary.getPath({});
  fs.mkdirSync(DATA_DIR, { recursive: true });

  // Reuse a bundled server started by an earlier run of this project.
  const state = readState();
  if (state?.pid && state?.port && isProcessAlive(state.pid)) {
    try {
      await waitForPort(state.port, 3000);
      console.log(`✅ Bundled MongoDB already running on port ${state.port}`);
      return `mongodb://127.0.0.1:${state.port}/pethub`;
    } catch {
      try {
        process.kill(state.pid);
      } catch {
        /* already gone */
      }
    }
  }

  let lastError;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const port = randomPort();
    const child = spawn(
      binaryPath,
      ['--dbpath', DATA_DIR, '--port', String(port), '--bind_ip', '127.0.0.1', '--noauth', '--quiet'],
      { stdio: 'ignore', windowsHide: true }
    );

    let exited = false;
    child.once('exit', () => {
      exited = true;
    });
    child.once('error', (error) => {
      exited = true;
      lastError = error;
    });

    try {
      // eslint-disable-next-line no-await-in-loop
      await waitForPort(port);
      fs.writeFileSync(STATE_FILE, JSON.stringify({ pid: child.pid, port }));

      const shutdown = () => {
        try {
          child.kill();
          fs.rmSync(STATE_FILE, { force: true });
        } catch {
          /* already stopped */
        }
      };
      process.once('exit', shutdown);
      process.once('SIGINT', () => {
        shutdown();
        process.exit(0);
      });
      process.once('SIGTERM', () => {
        shutdown();
        process.exit(0);
      });

      console.log(`✅ Bundled MongoDB running on port ${port} (data in server/.pethub-db)`);
      return `mongodb://127.0.0.1:${port}/pethub`;
    } catch (error) {
      lastError = error;
      if (!exited) child.kill();
    }
  }

  throw new Error(`Bundled MongoDB could not start (${lastError?.message || 'unknown error'})`);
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

    const localUri = await startBundledMongo();
    const conn = await mongoose.connect(localUri);
    console.log('   Install MongoDB or set MONGODB_URI in server/.env to use your own database.');
    return conn;
  }
};

module.exports = connectDB;
