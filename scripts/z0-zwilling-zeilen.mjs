// Z0 · 24.12.2026 — « Mein digitaler Zwilling » pour chaque profil (monde inventé) : les lignes dites deux fois mot pour mot, les lignes sans objet, les thèmes « nicht gelesen ».
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-zwilling-zeilen.mjs <sortie.json> [profil,…]
import fs from "node:fs";
import { bankStarten, KONTEN } from "./planspiel-abnahme-1222/bank.mjs";
const [aus, nur = ""] = process.argv.slice(2), bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] }), z = [];
for (const k of KONTEN.filter((x) => (nur ? nur.split(",").includes(x.drole) : x.drole !== "mitarbeiter"))) {
  const e = { p: k.drole }; let s;
  try {
    s = await bank.sitzung({ drole: k.drole, breite: 1440, hoehe: 1000, planspiel: false }); await s.geh("/mein_zwilling"); await s.ruhig(25000, 1500);
    for (const b of await s.page.locator('[data-anker^="zn."] summary, [data-anker^="zn."] > button').all()) { try { if (await b.isVisible()) await b.click({ timeout: 800 }); } catch { /* déjà ouvert */ } }
    await s.page.waitForTimeout(800);
    const r = await s.page.evaluate(() => { const t = (n) => (n.innerText || "").replace(/\s+/g, " ").trim(); return { zeilen: [...document.querySelectorAll(".zn-liste > li")].map(t), themen: [...document.querySelectorAll('[data-anker="zn.themen"]')].map(t).join(" ¦ ").slice(0, 600), ganz: t(document.querySelector("main") || document.body).slice(0, 400) }; });
    const n = new Map(); for (const l of r.zeilen) n.set(l, (n.get(l) || 0) + 1);
    e.zeilen = r.zeilen.length; e.doppelt = [...n].filter(([, c]) => c > 1).map(([l, c]) => `${c}× ${l.slice(0, 160)}`); e.themen = r.themen; e.nicht = (r.themen.match(/[^¦·.]*nicht gelesen/g) || []).map((x) => x.trim()); e.alle = r.zeilen.map((l) => l.slice(0, 200)); e.kopf = r.ganz;
  } catch (x) { e.fehler = String(x && x.message).slice(0, 200); }
  try { if (s) await s.zu(); } catch { /* fermé */ } z.push(e); fs.writeFileSync(aus, JSON.stringify(z, null, 1));
}
await bank.zu?.(); process.exit(0);
