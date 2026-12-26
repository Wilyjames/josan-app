// Der Ablauf eines Monats, ohne Netz und ohne Deno : lesen, rechnen, ablegen. `rpc(name, args)` : die Türen von 20261224009200.
//  Fällt etwas, wird NICHTS abgelegt ; der Grund steht beim Monat (lohnkosten_server_fehler).
//  26.12.2026 (um Mitternacht vier Abbrüche 546) : ein Monat nach dem anderen, nie zwei zugleich in einer Instanz ; die Wochen kommen in
//  Teilen und werden sofort entfaltet ; wer fertig ist, ruft den nächsten fälligen Monat (lohnkosten_server_weiter, 20261226010500).
import { rechnen, entfalten, planFenster, istMonat, OHNE_SAETZE, OHNE_QUELLE } from "./rechner.gen.js";

export const WOCHEN_JE_LESUNG = 8;
const roh = (t) => (t == null || t === "" ? null : JSON.parse(t));
const PLAN_NICHT_DA = "Der Plan liegt nicht in den Tabellen", WOCHE_OHNE_DATUM = "Eine Planwoche hat kein lesbares Datum";
/** Gründe, die nur ein Mensch behebt : die gleiche Anfrage gäbe die gleiche Antwort. Feste Sätze, ohne Betrag und ohne Namen. */
export const DATEN_GRUENDE = Object.freeze([OHNE_SAETZE, OHNE_QUELLE, PLAN_NICHT_DA, WOCHE_OHNE_DATUM]);

async function einMonat({ monat, rpc, rechner }) {
  try {
    const q = await rpc("lohnkosten_server_quellen", { p_monat: monat }), karte = typeof q.karte === "string" ? roh(q.karte) || {} : q.karte;
    if (karte.planung !== "tables") throw new Error(PLAN_NICHT_DA);
    const werte = Object.fromEntries(Object.entries(q.werte).map(([k, v]) => { q.werte[k] = null; return [k, roh(v)]; })), f = planFenster(monat, werte["app:stammdaten"]);
    if (q.wochen.some((w) => !w.montag)) throw new Error(WOCHE_OHNE_DATUM);
    const tags = q.wochen.filter((w) => w.montag >= f.von && w.montag <= f.bis).map((w) => w.tag), weeks = [];
    for (let i = 0; i < tags.length; i += WOCHEN_JE_LESUNG) for (const w of await rpc("lohnkosten_server_wochen", { p_tags: tags.slice(i, i + WOCHEN_JE_LESUNG) })) weeks.push(entfalten(w));
    if (weeks.length !== tags.length) throw new Error("Nicht alle Planwochen gelesen");
    const r = await rechner({ monat, werte, weeks, karte, heute: q.heute });
    const a = await rpc("lohnkosten_server_ablegen", { p_monat: monat, p_perioden: r.perioden, p_stand_plan: q.stand_plan, p_stand_quellen: q.stand_quellen, p_einsaetze: r.einsaetze });
    try { await rpc("lohnkosten_server_ohne_satz", { p_monat: monat, p_anzahl: r.ohneSatz }); } catch { /* 20261224009300 noch nicht eingespielt : die Summe steht, nur die Zahl fehlt */ }
    return { ok: true, monat, einsaetze: r.einsaetze, wochen: tags.length, geschrieben: a.geschrieben, ohneSatz: r.ohneSatzGrund || null };   // ohneSatz : Personen ohne Stundensatz je Grund, nur Zahlen
  } catch (e) {
    const fehler = String((e && e.message) || e).slice(0, 200);
    try { await rpc("lohnkosten_server_fehler", { p_monat: monat, p_fehler: fehler }); } catch { /* der Grund steht im Protokoll */ }
    return { ok: false, monat, fehler, daten: DATEN_GRUENDE.includes(fehler) };
  }
}
let reihe = Promise.resolve();
export async function lauf({ monat, rpc, rechner = rechnen }) {
  if (!istMonat(monat)) return { ok: false, monat: null, fehler: "Monat nicht lesbar" };
  const dran = reihe.then(() => einMonat({ monat, rpc, rechner })); reihe = dran;   // einMonat wirft nie
  const r = await dran;
  try { await rpc("lohnkosten_server_weiter", {}); } catch { /* 20261226010500 noch nicht eingespielt : die Uhr ruft den nächsten */ }
  return r;
}
