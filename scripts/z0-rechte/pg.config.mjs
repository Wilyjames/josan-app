// Z0 · 24.12.2026 — einen PGlite-Essai spielen, den die Liste scripts/pglite-ausschluss-1219.json aus der Reihe nimmt :
//  Z0_TEST=<datei> npx vitest run --config scripts/z0-rechte/pg.config.mjs
import basis from "../../vite.config.js";
const b = typeof basis === "function" ? await basis({ mode: "test", command: "serve" }) : basis;
export default { ...b, test: { ...b.test, projects: undefined, testTimeout: 900000, hookTimeout: 900000, include: [process.env.Z0_TEST], exclude: ["**/node_modules/**"] } };
