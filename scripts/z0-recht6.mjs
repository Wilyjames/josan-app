// Z0 · 24.12.2026 — Recht 6 in der montierten App, mit den Fällen von A6 : echte Einträge im Verlauf (Stammdaten, Urlaub, Krank, AU), dann die Fragen der Verwaltung. Erfundene Welt.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=… node scripts/z0-recht6.mjs
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: ["statistik:kosten_fehlen_1224", "statistik:kosten_eintragen_1224"] });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', ts = (h) => new Date(Date.now() - h * 36e5).toISOString();
const L = [{ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "enno-sandmark" }, { domaene: "verwaltung", aktion: "urlaub_verbucht", ref: { mitarbeiterId: "enno-sandmark", antragId: "z1", von: "2027-01-11", bis: "2027-01-13" } },
  { domaene: "antraege", aktion: "antrag_telefonisch", ref: { antragId: "z2", typ: "krank", name: "Enno Sandmark", von: "2026-12-24", bis: "2026-12-26" } }, { domaene: "antraege", aktion: "au_nachgereicht", ref: { antragId: "z2", name: "Enno Sandmark" } }];
{ const s = await bank.sitzung({ drole: "verwaltung", breite: 1440, hoehe: 900, planspiel: false });
  try {
    for (const [i, e] of L.entries()) await bank.db.query("insert into public.event_log (am, typ, domaene, aktion, akteur_name, rolle, ref_text, payload, quelle_key, demo) values ($1, $2, $3, $4, 'Bank Büro', 'verwaltung', $5, $6::jsonb, 'verlauf', false)", [ts(i + 1), `${e.domaene}.${e.aktion}`, e.domaene, e.aktion, typeof e.ref === "string" ? e.ref : JSON.stringify(e.ref), JSON.stringify({ id: `z0-${i}`, domaene_roh: e.domaene })]);
    for (const q of ["Was wurde diese Woche geändert?", "Verlauf von Enno Sandmark", "Wer hat das Urlaubskonto geändert?", "Wem fehlen Unterlagen?", "Fehlt bei Enno Sandmark ein Dokument?"]) {
      await s.geh("/assistent"); await s.ruhig(12000, 700); const f = s.page.locator(FELD).first(); await f.fill(q); await f.press("Enter"); await s.page.waitForTimeout(3500);
      console.log(q, "|", await s.page.evaluate(() => { const a = [...document.querySelectorAll(".ja-antwort")]; return a.length ? a.at(-1).innerText.replace(/\s+/g, " ").slice(0, 520) : "nichts"; }));
    }
  } finally { await s.zu(); } }
await bank.zu?.(); process.exit(0);
