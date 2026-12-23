// ============================================================
//  PLANSPIEL · DIE SUMME DER PERSONALKOSTEN JE BAUSTELLE, AB DREI PERSONEN (A5, 23.12.2026). Schalter planspiel:personalkosten_summe_1223, AUS.
//  Für die Profile außerhalb der Leitung, die das Planspiel ganz lesen (planspiel.lesen) : planspiel_personalkosten_lesen (20261223540100) gibt je Jahr
//  und Baustelle die abgelegte Summe. Beruht sie auf weniger als drei bezahlten Personen, kommt kein Betrag an, nur der Name der Baustelle.
//  Wer zählt : der Server. Die Zahl der Personen legt ab, wer die Summe rechnet (`_koepfe`, lohnkosten.js) ; fehlt sie, bleibt die Summe zu.
//  Nur das Jahr, nie ein Monat : Jahr minus Monate ergäbe sonst den verborgenen Monat. Kein Name, kein Satz, keine Stunde.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PERSONALKOSTEN_SUMME = "planspiel:personalkosten_summe_1223";
export const personalkostenSummeAn = () => schalterAn(PERSONALKOSTEN_SUMME) === true;
export const NICHT_EINZELN = "Personalkosten: nicht einzeln gezeigt";
/** Die Baustellen eines Aggregats, deren Summe der Server zurückhält. */
export const VERBORGEN = "_verborgen";

const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();

/** Die Zeilen des Servers → { Baustelle: Cent, _verborgen: [Baustelle] } ; keine Zeile → null (für dieses Jahr ist nichts abgelegt). */
export function jahrAus(zeilen) {
  const out = {}, zu = [];
  for (const z of zeilen || []) {
    const b = clean(z && z.baustelle); if (!b) continue;
    if (z.gezeigt === true && z.summe_ct != null && Number.isFinite(Number(z.summe_ct))) out[b] = Math.round(Number(z.summe_ct)); else zu.push(b);
  }
  return Object.keys(out).length || zu.length ? { ...out, [VERBORGEN]: zu } : null;
}
export const istVerborgen = (agregat, baustelle) => !!agregat && Array.isArray(agregat[VERBORGEN]) && agregat[VERBORGEN].includes(clean(baustelle));

/** → { "2026": { … } } ; eine Ablehnung oder ein Fehler wirft (nie « keine Kosten »). `rpc` : für die Bank. */
export async function personalkostenJeJahr(jahre = [], { rpc = null } = {}) {
  const J = [...new Set(jahre.map(String))].filter((j) => /^\d{4}$/.test(j)), rufe = rpc || (async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args));
  const A = await Promise.all(J.map((j) => rufe("planspiel_personalkosten_lesen", { p_jahr: j }))), out = {};
  for (const [i, j] of J.entries()) { const { data, error } = A[i]; if (error) throw new Error("planspiel_personalkosten_lesen: " + (error.message || String(error))); const a = jahrAus(data); if (a) out[j] = a; }
  return out;
}
