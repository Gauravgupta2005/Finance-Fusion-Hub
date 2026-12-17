const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const dbPath = path.join(__dirname, 'data', 'db');
fs.mkdirSync(dbPath, { recursive: true });

function findMongodExecutable() {
  const cacheDir = path.join(__dirname, 'node_modules', '.cache', 'mongodb-memory-server');
  if (fs.existsSync(cacheDir)) {
    const entries = fs.readdirSync(cacheDir);
    const bin = entries.find((f) => /^mongod.*\.exe$/i.test(f) || f === 'mongod');
    if (bin) {
      return path.join(cacheDir, bin);
    }
  }
  return 'mongod';
}

const mongodBin = findMongodExecutable();
console.log(`Starting persistent MongoDB (WiredTiger) using: ${mongodBin}`);
console.log(`Database path: ${dbPath}`);

const child = spawn(
  mongodBin,
  ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1'],
  { stdio: 'inherit' }
);

child.on('error', (err) => {
  console.error('Failed to launch mongod:', err.message);
  process.exit(1);
});

child.on('exit', (code) => {
  console.log(`mongod exited with code ${code}`);
  process.exit(code ?? 0);
});

const shutdown = () => {
  child.kill('SIGINT');
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
