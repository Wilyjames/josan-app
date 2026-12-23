import { registerHooks } from "node:module";
const ziel = new URL("./pg-statt-pglite.mjs", import.meta.url).href;
registerHooks({ resolve: (s, c, n) => (s === "@electric-sql/pglite" ? { url: ziel, shortCircuit: true } : n(s, c)) });
