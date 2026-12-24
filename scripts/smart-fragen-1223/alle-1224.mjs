// S1 · 24.12.2026 — alle freien Fragen, jedes Profil seine eigenen, in der montierten App (erfundene Welt). Zählt « nicht gelesen ».
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/smart-fragen-1223/alle-1224.mjs <sortie.json> <fichier profil|phrase> [profil,…] [breite]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, datei, nur = "", breite = "1440"] = process.argv.slice(2), je = new Map();
for (const l of fs.readFileSync(datei, "utf8").split("\n")) { const [p, q] = l.split("|").map((x) => x && x.trim()); if (p && q && (!nur || nur.split(",").includes(p))) je.set(p, [...(je.get(p) || []), q]); }
const bank = await bankStarten({ karte: process.env.KARTE, an: [] }), bericht = [];
for (const [p, fragen] of je) { const drole = p === "ma" ? "mitarbeiter" : p, B = p === "ma" ? 390 : +breite; try {
  const s = await bank.sitzung({ drole, breite: B, hoehe: 900, planspiel: false });
  if (p !== "ma") await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); }
  await s.ruhig(15000, 900);
  for (const q of fragen) {
    const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(q); await feld.press("Enter");
    const t0 = Date.now(), lesen = () => s.page.evaluate(() => { const l = [...document.querySelectorAll(".ja-antwort")].pop(); return l ? l.innerText.replace(/\s+/g, " ").slice(0, 900) : ""; }); let r;
    do { await s.page.waitForTimeout(120); r = await lesen(); } while ((/wird gelesen|Ich schaue in den Zwilling|noch nicht gelesen. Kommt/.test(r) || !r) && Date.now() - t0 < 12000);
    bericht.push({ p, q, ms: Date.now() - t0, r });
  }
  await s.zu?.();
} catch (e) { bericht.push({ p, fehler: String(e && e.message).slice(0, 300) }); } fs.writeFileSync(aus, JSON.stringify(bericht)); }
await bank.zu?.(); process.exit(0);
