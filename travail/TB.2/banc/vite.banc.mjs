// Banc visuel T10 : la config du worktree, telle quelle, avec un cache Vite HORS du dépôt
// (node_modules est un lien vers celui de josan-app : on n'y écrit pas les deps optimisées).
// Le worktree est le cwd du processus (process.cwd()) ; TB_BANC_CACHE donne le dossier de cache.
import path from "node:path";
import { pathToFileURL } from "node:url";

const wt = process.cwd();
const basis = (await import(pathToFileURL(path.join(wt, "vite.config.js")).href)).default;
const cfg = typeof basis === "function" ? await basis({ command: "serve", mode: "development" }) : basis;
export default {
  ...cfg,
  root: wt,
  cacheDir: process.env.TB_BANC_CACHE || path.join(process.env.TMPDIR || "/tmp", "tb-banc-vite-cache"),
  server: { ...(cfg.server || {}), hmr: false },
};
