import { defineConfig } from "/home/user/josan-app/node_modules/vitest/dist/config.js";
export default defineConfig({ root: (process.env.S||"/tmp/claude-0/s/909545301215/scratchpad")+"/basis", test: { include: ["src/__tests__/jumeau3-papierkorb-1224/unterkunft-*pglite.test.js"], testTimeout: 600000, hookTimeout: 900000, pool: "forks", fileParallelism: false, maxWorkers: 1 } });
