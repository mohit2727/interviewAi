// Starts the sign-in, interview, voice and learning services, then the front door, in one process group.
// Used for the live preview. Each service keeps its normal default address.
const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'identity', dir: 'identity', port: '4001' },
  { name: 'interview', dir: 'interview', port: '4002' },
  { name: 'ai-voice', dir: 'ai-voice', port: '4003' },
  { name: 'learning', dir: 'learning', port: '4004' },
];

const children = services.map((s) => {
  const file = path.join(__dirname, '..', '..', 'services', s.dir, 'dist', 'server.js');
  const child = spawn(process.execPath, [file], {
    env: { ...process.env, PORT: s.port },
    stdio: 'inherit',
  });
  child.on('exit', (code) => console.log(`[${s.name}] stopped (${code})`));
  return child;
});

const stopAll = () => children.forEach((c) => c.kill());
process.on('exit', stopAll);
process.on('SIGTERM', () => { stopAll(); process.exit(0); });
process.on('SIGINT', () => { stopAll(); process.exit(0); });

require('./dist/server.js');
