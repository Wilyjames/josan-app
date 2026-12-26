import base from "/tmp/claude-0/s/982755148180/scratchpad/wt-zug2/vite.config.js";
const b = typeof base === "function" ? await base({ mode: "test", command: "serve" }) : base;
const { projects, exclude, ...t } = b.test;
export default { ...b, root: "/tmp/claude-0/s/982755148180/scratchpad/wt-zug2", cacheDir: "/tmp/claude-0/s/982755148180/scratchpad/.vt-pg27b", test: { ...t, exclude: ["**/node_modules/**"], testTimeout: 60000, hookTimeout: 600000 } };
