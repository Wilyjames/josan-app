// ============================================================
//  PLANSPIEL · DIE SUMME DER PERSONALKOSTEN JE BAUSTELLE, AB DREI PERSONEN (A5, 23.12.2026). Schalter planspiel:personalkosten_summe_1223, AUS.
//  Für die Profile außerhalb der Leitung, die das Planspiel ganz lesen (planspiel.lesen) : planspiel_personalkosten_lesen (20261223540100) gibt je Jahr
//  und Baustelle die abgelegte Summe. Beruht sie auf weniger als drei bezahlten Personen, kommt kein Betrag an, nur der Name der Baustelle.
//  Wer zählt : der Server. Die Zahl der Personen legt ab, wer die Summe rechnet (`_koepfe`, lohnkosten.js) ; fehlt sie, bleibt die Summe zu.
//  Nur das Jahr, nie ein Monat : Jahr minus Monate ergäbe sonst den verborgenen Monat. Kein Name, kein Satz, keine Stunde.
//  A6 (23.12.2026, 20261223550000) : das Jahr = die Summe seiner ABGESCHLOSSENEN Monate, und jeder dieser Monate braucht drei bezahlte Personen. Die
//  laufende Jahressumme wuchs sonst Tag für Tag : wer sie zweimal las, las den Lohn der einen Person, die dazwischen gearbeitet hat. Im laufenden
//  Jahr ist die Summe deshalb ein Teil (« bis November ») und nie die Kosten des Jahres.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinTag } from "../../lib/dates.js";

export const PERSONALKOSTEN_SUMME = "planspiel:personalkosten_summe_1223";
export const personalkostenSummeAn = () => schalterAn(PERSONALKOSTEN_SUMME) === true;
export const NICHT_EINZELN = "Personalkosten: nicht einzeln gezeigt";
/** Die Baustellen eines Aggregats, deren Summe der Server zurückhält. */
export const VERBORGEN = "_verborgen";

const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();

/** Die Zeilen des Servers → { Baustelle: Cent, _verborgen: [Baustelle] } ; keine Zeile → null (für dieses Jahr ist nichts abgelegt).
 *  `monat` (JJJJ-MM, der laufende) : liegt er in diesem Jahr, ist jede Summe nur ein Teil → `_bisher` statt eines Betrags. `_monate` : die gezählten Monate. */
export function jahrAus(zeilen, { jahr = null, monat = null } = {}) {
  const alle = {}, zu = [], stand = (zeilen || []).map((z) => z && z.stand).find((x) => /^\d{4}-\d{2}(,\d{4}-\d{2})*$/.test(x || "")), monate = stand ? stand.split(",").sort() : null, laeuft = !!(jahr && monat && String(monat).slice(0, 4) === String(jahr));
  const out = laeuft ? {} : alle;
  for (const z of zeilen || []) {
    const b = clean(z && z.baustelle); if (!b) continue;
    if (z.gezeigt === true && z.summe_ct != null && Number.isFinite(Number(z.summe_ct))) alle[b] = Math.round(Number(z.summe_ct)); else zu.push(b);
  }
  return Object.keys(alle).length || zu.length ? { ...out, [VERBORGEN]: zu, ...(laeuft && monate ? { _bisher: alle, _bis: monate[monate.length - 1] } : {}), ...(monate ? { _monate: monate } : {}) } : null;
}
/** Fehlt ein abgeschlossener Monat mit Schichten in der Ablage, ist die Summe zu klein : dann gilt nichts als abgelegt. */
export const monateVollstaendig = (agregat, monate = [], monat = berlinTag(new Date()).slice(0, 7)) => !agregat || !Array.isArray(agregat._monate) || monate.every((m) => m >= monat || agregat._monate.includes(m));
/** Warum die Arbeit einer Baustelle fehlt : {} (nicht abgelegt), verborgen, oder nur bis zu einem Monat bekannt ({ ct, bis }). */
export function arbeitGrund(agregat, baustelle) {
  const b = clean(baustelle), ct = agregat && agregat._bisher && agregat._bisher[b];
  return Number.isFinite(ct) ? { arbeitVerborgen: true, arbeitBisher: { ct, bis: agregat._bis } } : istVerborgen(agregat, b) ? { arbeitVerborgen: true } : {};
}
export const istVerborgen = (agregat, baustelle) => !!agregat && Array.isArray(agregat[VERBORGEN]) && agregat[VERBORGEN].includes(clean(baustelle));

/** → { "2026": { … } } ; eine Ablehnung oder ein Fehler wirft (nie « keine Kosten »). `rpc` : für die Bank. */
export async function personalkostenJeJahr(jahre = [], { rpc = null, monat = berlinTag(new Date()).slice(0, 7) } = {}) {
  const J = [...new Set(jahre.map(String))].filter((j) => /^\d{4}$/.test(j)), rufe = rpc || (async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args));
  const A = await Promise.all(J.map((j) => rufe("planspiel_personalkosten_lesen", { p_jahr: j }))), out = {};
  for (const [i, j] of J.entries()) { const { data, error } = A[i]; if (error) throw new Error("planspiel_personalkosten_lesen: " + (error.message || String(error))); const a = jahrAus(data, { jahr: j, monat }); if (a) out[j] = a; }
  return out;
}
