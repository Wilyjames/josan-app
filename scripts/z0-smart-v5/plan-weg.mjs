// Z0 · 24.12.2026 — ein Satz bei Josan, die Karte, « Ja », und die Antwort des Planungsassistenten (erfundene Welt). Das « Ja » öffnet nur den Plan.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-smart-v5/plan-weg.mjs <sortie> <largeur> [profil]
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breite = "1440", drole = "einsatzleiter"] = process.argv.slice(2), B = +breite; fs.mkdirSync(aus, { recursive: true });
const SAETZE = ["Wie weit ist Enno Sandmark von Musterstadt?", "Wer wohnt am nächsten an Beispielhausen?", "Welche Strecken sind nicht berechnet?", "Warum Enno Sandmark und nicht Bruno Probst-Probe?", "Bevorzuge diese Woche kurze Wege",
  "Zurück auf Ausgewogen", "Vergleiche die Variante günstig mit wenigste Änderungen", "Speichere die Variante", "Was fehlt, damit die Woche optimierbar ist?"];
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] }), z = [];
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', kurz = (t) => t.replace(/\s+/g, " ").slice(0, 260);
try {
  const s = await bank.sitzung({ drole, breite: B, hoehe: B < 600 ? 780 : 900, planspiel: false }), p = s.page;
  for (const [i, q] of SAETZE.entries()) { const e = { q }; try {
    await s.geh("/assistent"); await s.ruhig(15000, 900); const feld = p.locator(FELD).first(); await feld.fill(q); await feld.press("Enter");
    const karte = p.locator('[data-anker="assistent.befehl"]').last(); await karte.waitFor({ timeout: 8000 }); e.karte = kurz(await karte.innerText());
    if (i === 0) await p.screenshot({ path: path.join(aus, `${drole}-${B}-karte.png`) });
    await p.locator('[data-anker="assistent.befehl.ja"]').last().click(); await p.waitForURL(/\/plan/, { timeout: 8000 }); await s.ruhig(12000, 900);
    const a = p.locator('[data-anker="planung.satz"]').first(); await a.waitFor({ timeout: 10000 }); await p.waitForTimeout(2500);
    e.feld = await p.locator('[data-anker="planung.satz-feld"]').inputValue(); e.plan = kurz(await p.evaluate(() => { const n = document.querySelector('[data-anker="planung.satz-smart"]') || [...document.querySelectorAll('[data-anker="planung.verantwortung"]')].find((x) => !/Noch nicht geprüft/.test(x.innerText)), v = document.querySelector('[data-anker="planung.vorschlag"], .pa2-entwurf'); return (n ? n.innerText : "") || (v ? "Vorschlag: " + v.innerText : ""); }));
    if (i < 3) { await a.scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(aus, `${drole}-${B}-plan-${i}.png`) }); }
  } catch (x) { e.fehler = String(x && x.message).slice(0, 160); e.ort = new URL(p.url()).pathname; } z.push(e); }
  await s.zu();
} catch (x) { z.push({ fehler: String(x).slice(0, 300) }); }
fs.writeFileSync(path.join(aus, `${drole}-${B}.json`), JSON.stringify(z, null, 1)); console.log(JSON.stringify(z, null, 1)); await bank.zu?.(); process.exit(0);
