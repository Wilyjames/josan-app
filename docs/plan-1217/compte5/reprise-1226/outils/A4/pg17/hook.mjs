import { registerHooks } from "node:module";
registerHooks({ resolve(s, c, n) { return s === "@electric-sql/pglite" ? { url: "file:///tmp/claude-0/s/783197278975/scratchpad/pg17/shim.mjs", shortCircuit: true } : n(s, c); } });
