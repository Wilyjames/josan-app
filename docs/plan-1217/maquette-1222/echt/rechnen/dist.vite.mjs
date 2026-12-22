import basis from "/tmp/claude-0/s/431028195639/scratchpad/wt-echt/vite.config.js";
export default async (env) => { const c = typeof basis === "function" ? await basis(env) : basis; return { ...c, cacheDir: "/tmp/claude-0/s/431028195639/scratchpad/echt94/dist.cache" }; };
