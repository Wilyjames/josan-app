// S5-LAGE · 23.12.2026 — §12, chiffres 1 et 2, dans l'app montée : sur chaque écran d'un profil, la bande de Josan, son bouton et leur nombre.
//  Le nombre du bouton doit être le même partout. KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/smart-lage-1223/schirme.mjs <sortie.json> <profil,…> [largeur]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, profile = "master", breite = "360"] = process.argv.slice(2);
const bank = await bankStarten({ karte: process.env.KARTE, an: ["josan:zwilling_eins_1223"] }), { ansichtenVon } = await import("../../src/lib/roles.js"), alles = {};
for (const drole of profile.split(",")) {
  const s = await bank.sitzung({ drole, breite: +breite, hoehe: 780, planspiel: false }), z = [];
  await s.geh("/lage"); await s.ruhig(12000, 900);
  for (const v of ansichtenVon(drole)) {
    try { await s.geh("/" + v); await s.ruhig(3000, 300); } catch { z.push({ v, fehler: true }); continue; }
    z.push({ v, ...(await s.page.evaluate(() => { const t = (x) => document.querySelector(x)?.innerText.replace(/\s+/g, " ").trim() ?? null, b = document.querySelector('[data-anker="josan-band"]'), h = document.querySelector("main, .shell");
      return { ort: location.pathname, platz: [...document.querySelectorAll('[data-anker="josan-band-ende"], [data-anker="josan-band"]')].some((e) => getComputedStyle(e).display !== "none" && !e.closest("[hidden]") && (e.parentElement?.checkVisibility?.() ?? true)), band: b ? t('[data-anker="josan-band"]').slice(0, 90) : null, oben: b && h ? Math.round((b.getBoundingClientRect().top + scrollY) / document.documentElement.scrollHeight * 100) : null, knopf: !!document.querySelector('[data-anker="josan-knopf"]'), zahl: t('[data-anker="josan-knopf-zahl"]') }; })) });
  }
  alles[drole] = z; const n = (f) => z.filter(f).length;
  console.log(drole, JSON.stringify({ schirme: z.length, bandplatz: n((x) => x.platz), spricht: n((x) => x.band), knopf: n((x) => x.knopf), beides: n((x) => x.platz && x.knopf), zahlen: [...new Set(z.map((x) => x.zahl))], fehlt: z.filter((x) => !x.platz || !x.knopf).map((x) => `${x.v}${x.platz ? "" : ":band"}${x.knopf ? "" : ":knopf"}`), bandVorDerMitte: z.filter((x) => x.oben !== null && x.oben < 50).map((x) => x.v) }));
  await s.zu();
}
fs.writeFileSync(aus, JSON.stringify(alles, null, 1)); await bank.zu();
