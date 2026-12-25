// Der Ablauf eines Monats, ohne Netz und ohne Deno : lesen, rechnen, ablegen. `rpc(name, args)` : die Türen von 20261224009200.
//  Fällt etwas, wird NICHTS abgelegt ; der Grund steht beim Monat (lohnkosten_server_fehler).
import { rechnen, planFenster, istMonat } from "./rechner.gen.js";

const roh = (t) => (t == null || t === "" ? null : JSON.parse(t));
export async function lauf({ monat, rpc, rechner = rechnen }) {
  if (!istMonat(monat)) return { ok: false, monat: null, fehler: "Monat nicht lesbar" };
  try {
    const q = await rpc("lohnkosten_server_quellen", { p_monat: monat }), karte = typeof q.karte === "string" ? roh(q.karte) || {} : q.karte;
    if (karte.planung !== "tables") throw new Error("Der Plan liegt nicht in den Tabellen");
    const werte = Object.fromEntries(Object.entries(q.werte).map(([k, v]) => [k, roh(v)])), f = planFenster(monat, werte["app:stammdaten"]);
    if (q.wochen.some((w) => !w.montag)) throw new Error("Eine Planwoche hat kein lesbares Datum");
    const tags = q.wochen.filter((w) => w.montag >= f.von && w.montag <= f.bis).map((w) => w.tag);
    const wochen = tags.length ? await rpc("lohnkosten_server_wochen", { p_tags: tags }) : [];
    if (wochen.length !== tags.length) throw new Error("Nicht alle Planwochen gelesen");
    const r = await rechner({ monat, werte, wochen, karte, heute: q.heute });
    const a = await rpc("lohnkosten_server_ablegen", { p_monat: monat, p_perioden: r.perioden, p_stand_plan: q.stand_plan, p_stand_quellen: q.stand_quellen, p_einsaetze: r.einsaetze });
    try { await rpc("lohnkosten_server_ohne_satz", { p_monat: monat, p_anzahl: r.ohneSatz }); } catch { /* 20261224009300 noch nicht eingespielt : die Summe steht, nur die Zahl fehlt */ }
    return { ok: true, monat, einsaetze: r.einsaetze, wochen: tags.length, geschrieben: a.geschrieben, ohneSatz: r.ohneSatzGrund || null };   // ohneSatz : Personen ohne Stundensatz je Grund, nur Zahlen
  } catch (e) {
    const fehler = String((e && e.message) || e).slice(0, 200);
    try { await rpc("lohnkosten_server_fehler", { p_monat: monat, p_fehler: fehler }); } catch { /* der Grund steht im Protokoll */ }
    return { ok: false, monat, fehler };
  }
}
