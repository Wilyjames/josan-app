// ZWILLING-SMART-3 · 24.12.2026 — un véhicule tombe : la carte « Ersatzplan für Fahrzeug … » dans l'app montée (monde inventé). La porte du lot est appelée
// comme le fait fuhrpark/hooks.js après une panne signalée ; le clic dans l'écran du Fuhrpark n'est pas joué ici.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> AN=… node scripts/zwilling-nacht-1224/fahrzeug.mjs <dossier>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "fahrzeug"] = process.argv.slice(2), z = {};
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)],
  zusatz: 'window.__zwTor = () => import("./modules/zwillingNacht/sofortTor.js"); window.__zwStand = () => import("./modules/v2/anschluss/appStand.js").then((m) => m.appStand());' });
const sag = (k, v) => { z[k] = v; fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(z, null, 1)); };
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: process.env.DROLE || "einsatzleiter", breite, hoehe: 900, planspiel: false, skala: 2 });
  try {
    await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/lage"); await s.ruhig(15000, 900);
    const zeile = s.page.locator('[data-anker="lage.ersatzplaene"]').first(); await zeile.waitFor({ timeout: 90000 });
    await s.page.waitForSelector('[data-geste="ersatzplaene-ansehen"]', { timeout: 90000 }); await s.page.click('[data-geste="ersatzplaene-ansehen"]');
    const kz = ((/Fällt aus: Fahrzeug (.+?) \d[\d,]* Std\. offen Ersatzplan bereit/.exec((await zeile.innerText()).replace(/\s+/g, " ")) || [])[1] || "").trim();
    const id = await s.page.evaluate(async (k) => { const st = await window.__zwStand(); const f = ((st && st.fuhrpark && st.fuhrpark.fahrzeuge) || []).find((x) => x.kennzeichen === k); return f ? f.id : null; }, kz);
    const mark = s.schreiben.length;
    const tor = id ? await s.page.evaluate(async (i) => { const m = await window.__zwTor(); return m.fahrzeugSofort(m.gefallenesFahrzeug("panneMelden", { fahrzeugId: i, beschreibung: "Übung" })); }, id) : null;
    const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first(), da = await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false);
    sag(`b${breite}`, { kennzeichen: kz, gefunden: !!id, tor, karte: da, text: da ? (await blatt.innerText()).replace(/\s+/g, " ") : "", geschrieben: s.schreiben.slice(mark).filter((x) => !/zwilling_auftrag_anlegen|_lesen|kv_tabellen/.test(x.pfad)).map((x) => x.pfad) });
    if (da) await s.bild(path.join(aus, `${breite}-fahrzeug.png`));
  } catch (e) { sag(`f${breite}`, String((e && e.message) || e).slice(0, 300)); }
  await s.zu();
}
await bank.zu(); process.exit(0);
