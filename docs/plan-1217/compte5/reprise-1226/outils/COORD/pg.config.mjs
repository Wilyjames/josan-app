import { defineConfig } from "vitest/config";
export default defineConfig({ root: "/tmp/claude-0/s/982755148180/scratchpad/wt-ess", cacheDir: "/tmp/claude-0/s/982755148180/scratchpad/.vt-pg", test: { environment: "node", include: ["src/**/*.test.{js,jsx}"], exclude: ["**/node_modules/**"], testTimeout: 60000, hookTimeout: 600000 } });
