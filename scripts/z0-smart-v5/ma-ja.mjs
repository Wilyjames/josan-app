// Z0 · 24.12.2026 — der Mitarbeiter bestätigt seine Schicht bei Wily : Karte, « Ja », und was danach in der Bank-Basis (erfundene Welt) steht.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-smart-v5/ma-ja.mjs <sortie.json> [bild-dossier] "<phrase>" …   — phrase mit « ! » am Anfang : nach der Karte « Ja » drücken, sonst « Nein »
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, bilder, ...saetze] = process.argv.slice(2), bericht = [];
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]';
const WER = process.env.WER || "enno sandmark";   // erfundene Person der Bank
// OFFEN=<Wochenschlüssel, z. B. 28.12-03.01.27> : die Antworten dieser Woche werden in der BANK-Basis gelöscht, damit eine Schicht wirklich offen ist.
if (process.env.OFFEN) { const typ = (await bank.db.query("select pg_typeof(value)::text as t from app_state where key = 'state:conf2'")).rows[0].t; await bank.db.query(`update app_state set value = ((value::jsonb) - $1)::${typ}, version = version + 1 where key = 'state:conf2'`, [`${process.env.OFFEN}_${WER}`]); }
const conf = async () => (await bank.db.query("select e.k, e.v from app_state, jsonb_each(value::jsonb) e(k, v) where key = 'state:conf2' and e.k ilike $1", [`%_${WER}`])).rows.flatMap((r) => Object.entries(r.v.schichten || {}).map(([id, x]) => `${r.k}|${id}|${x.st}`));
const s = await bank.sitzung({ drole: "mitarbeiter", breite: 390, hoehe: 844, planspiel: false });
await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); await s.ruhig(15000, 900);
let i = 0;
for (const roh of saetze) {
  const ja = roh.startsWith("!"), q = ja ? roh.slice(1) : roh, z = { q, ja }; i += 1;
  try {
    const vor = await conf().catch((e) => [String(e.message)]), kn = await s.page.locator(KARTE).count(), feld = s.page.locator(FELD).first(); await feld.fill(q); await feld.press("Enter");
    const t0 = Date.now(); while ((await s.page.locator(KARTE).count()) === kn && Date.now() - t0 < 12000) await s.page.waitForTimeout(150);
    await s.page.waitForTimeout(2500); const k = s.page.locator(KARTE).last(); z.karte = (await k.count()) ? (await k.innerText()).replace(/\s+/g, " ").slice(0, 700) : null;
    if (bilder) await s.page.screenshot({ path: `${bilder}/ma-ja-${i}-karte.png` });
    const knopf = s.page.locator(`[data-anker="assistent.befehl.${ja ? "ja" : "nein"}"]`).last(); z.knopf = await knopf.count();
    if (z.knopf) { await knopf.click(); await s.page.waitForTimeout(4000); z.danach = (await s.page.locator(KARTE).count()) ? (await s.page.locator(KARTE).last().innerText()).replace(/\s+/g, " ").slice(0, 700) : (await s.page.locator(".ja-antwort").last().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 500); if (bilder) await s.page.screenshot({ path: `${bilder}/ma-ja-${i}-danach.png` }); }
    const nach = await conf().catch((e) => [String(e.message)]); z.tabellen = (await bank.db.query("select (select count(*) from bestaetigung_kv_eintraege)::int as kv, (select count(*) from schicht_bestaetigungen)::int as sb, (select count(*) from wochen_bestaetigungen)::int as wb, (select version from app_state where key = 'state:conf2')::int as v")).rows[0]; z.woche = process.env.OFFEN ? (await bank.db.query("select e.k, e.v from app_state, jsonb_each(value::jsonb) e(k, v) where key = 'state:conf2' and e.k like $1", [`${process.env.OFFEN}%`])).rows.filter((r) => JSON.stringify(r).toLowerCase().includes(WER.split(" ")[0])).map((r) => `${r.k} → ${Object.entries(r.v.schichten || {}).map(([i, x]) => `${i}:${x.st}:${x.quelle || ""}`).join(",")}`) : null; z.basis = { vor: vor.length, nach: nach.length, neu: nach.filter((x) => !vor.includes(x)), weg: vor.filter((x) => !nach.includes(x)) };
  } catch (e) { z.fehler = String(e && e.message).slice(0, 300); }
  bericht.push(z); fs.writeFileSync(aus, JSON.stringify(bericht, null, 1));
}
await s.zu?.(); await bank.zu?.(); process.exit(0);
