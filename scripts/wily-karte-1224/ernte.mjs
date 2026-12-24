// S1 · 24.12.2026 — DIE KARTE FÜR WILY : jeder Bildschirm, jedes Feld, jede Zahl der montierten App (erfundene Welt), je Profil. Nur die WÖRTER der App, nie ein Wert.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/wily-karte-1224/ernte.mjs <sortie.json> <profil,…> [ansicht,…]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { ansichtenVon } from "../../src/lib/roles.js";
import { ANSICHT_LABEL } from "../../src/lib/rechteKatalog.js";
const [aus, profile, nur = ""] = process.argv.slice(2), bank = await bankStarten({ karte: process.env.KARTE, an: [] }), B = [];
/** Die Wörter eines Bildschirms : Spalten, Felder, Überschriften, und was neben einer Zahl steht. */
const lesen = () => {
  const root = document.querySelector("main") || document.body, da = new Map(), sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.replace(/\s+/g, " ").trim(), e = n.parentElement; if (t.length < 3 || t.length > 70 || /\d/.test(t) || !/\p{L}{3}/u.test(t) || !e || !sicht(e)) continue;
    const knopf = !!e.closest("button,a,[role=button],[role=tab],select,option"), th = !!e.closest("th,[role=columnheader]"), h = !!e.closest("h1,h2,h3,h4,[role=heading]"), feld = !!e.closest("label,dt,legend");
    const um = (e.parentElement || e).innerText || "", zahl = !th && !h && um.length < 90 && /\d/.test(um.replace(/\d{1,2}\.\d{1,2}\.(\d{2,4})?/g, ""));
    const art = th ? "Spalte" : feld ? "Feld" : knopf ? (zahl ? "Zahl" : "Knopf") : zahl ? "Zahl" : h ? "Titel" : "Text", k = `${art}|${t}`; da.set(k, (da.get(k) || 0) + 1);
  }
  return [...da];
};
for (const p of profile.split(",")) { const s = await bank.sitzung({ drole: p, breite: 1440, hoehe: 900, planspiel: false }); await s.geh("/assistent"); await s.ruhig(12000, 600);
  const V = p === "mitarbeiter" ? [] : (ansichtenVon(p) || []).filter((v) => !nur || nur.split(",").includes(v));
  for (const v of V) { try { await s.geh(`/${v}`); await s.ruhig(9000, 500); const ort = await s.page.evaluate(() => location.pathname), tabs = await s.page.evaluate(() => [...document.querySelectorAll("main [role=tab]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.replace(/\s+/g, " ").trim()).slice(0, 12));
    let l = await s.page.evaluate(lesen); B.push({ p, v, titel: (ANSICHT_LABEL[v] || [v])[0], ort, tabs, l });
    for (let i = 1; i < tabs.length; i += 1) { const T = s.page.locator("main [role=tab]").filter({ visible: true }).nth(i); try { await T.click({ timeout: 1500 }); await s.ruhig(4000, 300); l = await s.page.evaluate(lesen); B.push({ p, v, tab: tabs[i], titel: (ANSICHT_LABEL[v] || [v])[0], l }); } catch { /* ein gesperrter Reiter bleibt weg */ } }
  } catch (e) { B.push({ p, v, fehler: String(e && e.message).slice(0, 160) }); } fs.writeFileSync(aus, JSON.stringify(B)); }
  await s.zu?.(); }
await bank.zu?.(); process.exit(0);
