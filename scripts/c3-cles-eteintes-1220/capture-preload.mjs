// ============================================================
//  C3 K-CLES-ETEINTES (n°104, 20.12.2026) — preuve par capture, AUCUN code de l'app touché.
//  Chargé par NODE_OPTIONS="--import <ce fichier>" AVANT scripts/bank-wache.mjs (la garde reste entière).
//  Avec C3_CAPT=<dossier> : avant chaque fermeture d'un contexte ou du navigateur Playwright, chaque page encore ouverte est
//  capturée (pleine page) sous <dossier>/<banc>--<test>--<n>.png. Sans C3_CAPT : ne fait rien.
// ============================================================
import { createRequire } from "node:module";
import path from "node:path";
const DIR = process.env.C3_CAPT;
if (DIR) {
  const require = createRequire(path.join(process.cwd(), "x.js"));
  let pw = null;
  try { pw = require("playwright"); } catch { pw = null; }
  let n = 0;
  const nom = () => {
    const w = globalThis.__vitest_worker__;
    const t = w && w.current;
    const f = (w && w.filepath) || (t && t.file && t.file.filepath) || "banc";
    const s = `${path.basename(String(f))}--${t && t.name ? t.name : "hors-test"}`;
    return s.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 150);
  };
  const knipsen = async (ctx) => {
    for (const p of ctx.pages()) {
      try { if (!p.isClosed()) await p.screenshot({ path: path.join(DIR, `${nom()}--${String(++n).padStart(3, "0")}.png`), fullPage: true }); } catch { /* page déjà partie */ }
    }
  };
  const flicken = (b) => {
    const nc = b.newContext.bind(b);
    b.newContext = async (...a) => {
      const ctx = await nc(...a);
      const zu = ctx.close.bind(ctx);
      ctx.close = async (...x) => { await knipsen(ctx); return zu(...x); };
      return ctx;
    };
    const np = b.newPage && b.newPage.bind(b);
    if (np) b.newPage = async (...a) => { const p = await np(...a); const zu = p.close.bind(p);
      p.close = async (...x) => { try { await p.screenshot({ path: path.join(DIR, `${nom()}--${String(++n).padStart(3, "0")}.png`), fullPage: true }); } catch { /* */ } return zu(...x); }; return p; };
    const bz = b.close.bind(b);
    b.close = async (...x) => { for (const c of b.contexts()) await knipsen(c); return bz(...x); };
    return b;
  };
  if (pw && pw.chromium) {
    const l = pw.chromium.launch.bind(pw.chromium);
    pw.chromium.launch = async (...a) => flicken(await l(...a));
  }
}
