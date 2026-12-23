// C2-ROLLEN16 · 23.12.2026 — ce que l'app tente SEULE pour un profil et que sa propre garde refuse (« zugriff_verweigert » au journal) :
//  ouvrir chaque écran sans rien presser, puis lire les corps envoyés au journal.
//   KARTE=… BANK_TMP=… DIST=… node scripts/c2-rollen16/stille-versuche.mjs <profil,…> [vue,vue]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { prodRechtePosen } from "./prod-rechte.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, welt: prodRechtePosen });
for (const drole of process.argv[2].split(",")) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), t = new Map();
  s.page.on("request", (r) => { const b = r.postData() || ""; if (/verweigert/i.test(b)) for (const m of b.matchAll(/.{0,260}(darf im Bereich|verweigert).{0,260}/g)) t.set(m[0].slice(0, 520), ort); });
  let ort = "(start)";
  const menue = process.argv[3] ? process.argv[3].split(",") : [...new Set(await s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-view"))))];
  for (const v of menue) { ort = v; await s.geh("/" + v); await s.ruhig(6000, 700); }
  console.log(`## ${drole}: ${menue.length} écrans, ${t.size} tentatives`); for (const [x, o] of t) console.log(o, "|", x);
  await s.zu();
}
await bank.zu();
