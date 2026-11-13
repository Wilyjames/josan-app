import base from "/home/user/josan-app/vite.config.js"; import fs from "node:fs";
const cfg = typeof base === "function" ? await base({ command: "build", mode: "production" }) : base;
const plugin = { name: "s-lib37-graph", generateBundle() { fs.writeFileSync("/tmp/claude-0/s/reach.txt", [...this.getModuleIds()].sort().join("\n") + "\n"); } };
export default { ...cfg, root: "/home/user/josan-app", plugins: [...(cfg.plugins || []), plugin], build: { ...(cfg.build || {}), outDir: "/tmp/claude-0/s/vgdist", emptyOutDir: true } };
