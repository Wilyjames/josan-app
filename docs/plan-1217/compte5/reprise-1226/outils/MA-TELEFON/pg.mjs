import fs from "node:fs";import basis from "__SCRATCH__/z56/vite.config.js";
const b = typeof basis === "function" ? await basis({ mode: "test", command: "serve" }) : basis;
export default { ...b, root: "__SCRATCH__/z56", test: { ...b.test, projects: undefined, testTimeout: 900000, hookTimeout: 900000, include: fs.readFileSync(process.env.LISTE,"utf8").trim().split("\n"), exclude: ["**/node_modules/**"] } };
