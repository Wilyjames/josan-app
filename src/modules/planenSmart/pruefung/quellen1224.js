// ============================================================
//  Z2 (24.12.2026) — CE QUE LE PRÜFASSISTENT NE LISAIT PAS : le motif d'une Ist-Zeit sous le plan, et les Tankbelege manquants du mois. PUR.
//  Aucune règle neuve : le motif vient du Zeitbefund (décompte du Lohn, correction, constat de Durchführung, présence, absence),
//  le Beleg manquant de `belegFehlt` (kraftstoff). Une source pas lue rend `null`, jamais « rien ». Aucun montant ne sort d'ici.
// ============================================================
import { clean } from "../../../lib/format.js";
import { isoDay } from "../../../lib/dates.js";
import { abrechnungVon, artVon, istZurueckgenommen } from "../../zeitbefund/abrechnung.js";
import { korrekturKategorieLabel } from "../../zeitbefund/logic.js";
import { grundLabel } from "../../durchfuehrung/logic.js";
import { belegFehlt, belegFehltSeitTagen, anfrageZeitpunkt } from "../../kraftstoff/logic.js";

const ABWESEND = { krank: "Krank gemeldet", urlaub: "Urlaub" };
const satz = (...teile) => teile.map(clean).filter(Boolean).join(": ");

/** Le motif écrit sur la journée d'une Schicht : { text, wo } ; `null` : le Zeitbefund est lu et n'en porte aucun. Le décompte en vigueur parle d'abord. */
export function grundVon(zb) {
  if (!zb) return null;
  const a = abrechnungVon(zb); if (a && (a.text || a.label)) return { text: satz(a.label, a.text), wo: "Abrechnung" };
  const k = (zb.korrekturen || []).filter((x) => x && artVon(x) === "notiz" && !istZurueckgenommen(x) && (clean(x.text) || clean(x.kategorie))).at(-1);
  if (k) return { text: satz(korrekturKategorieLabel(k.kategorie), k.text), wo: "Korrektur" };
  const d = zb.durchfuehrung || {}; if (clean(d.grundId) || clean(d.notiz)) return { text: satz(grundLabel(d.grundId), d.notiz) || clean(d.grundId), wo: "Durchführung" };
  const da = clean(zb.praesenz && zb.praesenz.grund) || clean(zb.fahrt && zb.fahrt.grund); if (da) return { text: ABWESEND[da] || da, wo: "Anwesenheit" };   // « vor Ort » est rangé sous la Fahrt, avec son motif
  if (clean(zb.abwesenheit && zb.abwesenheit.art)) return { text: ABWESEND[clean(zb.abwesenheit.art)] || clean(zb.abwesenheit.art), wo: "Antrag" };
  return null;
}

/** Les Schichten PAYÉES du mois dont l'Ist est sous le plan, avec leur motif. `gruende` : (Einsatz) → Zeitbefund ; absent = `grund` vaut `undefined` (pas lu). */
export function istUnterPlan({ res = null, gruende = null } = {}) {
  if (!res || !Array.isArray(res.rows)) return null;
  return res.rows.flatMap((r) => (r.rows || []).filter((e) => e.L && e.L.ist && +e.net > 0 && +e.L.netMin < +e.net)
    .map((e) => ({ name: clean(r.name), maId: r.maId || "", e, grund: gruende ? grundVon(gruende({ ...e, name: e.name || r.name })) : undefined })));
}

/** Les Tankbelege qui manquent jusqu'à la fin de `monat` : [{ id, maId, name, datum, baustelle, tage, frueher }] ; `null` : les demandes de Kraftstoff ne sont pas lues.
 *  `frueher` : la Fahrt est d'un mois d'avant, sa pièce manque encore. */
export function belegeFehlenBis({ anfragen, monat, jetzt = new Date() }) {
  if (!Array.isArray(anfragen)) return null;
  return anfragen.filter((a) => a && !a.deletedAt && belegFehlt(a, jetzt)).map((a) => {
    const roh = String(anfrageZeitpunkt(a) || ""), datum = /T12:00:00$/.test(roh) || !roh ? roh.slice(0, 10) : isoDay(new Date(roh)), s = a.schichtInfo || {};
    return { id: a.id, maId: clean(a.maId), name: clean(a.name || a.maName) || "Ohne Namen", datum, baustelle: clean(s.baustelle) || clean(s.titel), tage: belegFehltSeitTagen(a, jetzt), frueher: datum.slice(0, 7) < monat };
  }).filter((b) => !b.datum || b.datum.slice(0, 7) <= monat).sort((a, b) => b.datum.localeCompare(a.datum) || a.name.localeCompare(b.name));
}
/** Ce que la clôture compte : les Belege du mois même (une pièce plus vieille retenait déjà son propre mois). */
export const belegeImMonat = (liste) => (liste ? liste.filter((b) => !b.frueher).length : 0);
