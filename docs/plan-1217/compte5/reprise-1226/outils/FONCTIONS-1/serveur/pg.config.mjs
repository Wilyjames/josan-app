import basis from "/home/user/josan-app/vite.config.js";
const b = typeof basis === "function" ? await basis({ mode: "test", command: "serve" }) : basis;
export default { ...b, root: "/home/user/josan-app", test: { ...b.test, projects: undefined, maxWorkers: 2, testTimeout: 900000, hookTimeout: 900000, include: process.env.PG.split(" "), exclude: ["**/node_modules/**"] } };
