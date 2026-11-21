import base from './vite.config.js'
const b = typeof base === 'function' ? await base({ mode: 'test', command: 'serve' }) : base
export default { ...b, test: { ...b.test, setupFiles: [...b.test.setupFiles, '/tmp/claude-0/-home-user-josan-app/ed56f6d2-37b9-5fa0-8789-4ff1d64efd0b/scratchpad/decale.mjs'] } }
