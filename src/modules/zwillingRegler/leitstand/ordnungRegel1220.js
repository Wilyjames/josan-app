// ------------------------------------------------------------
//  ordnungRegel1220.js — Lot 9 (n°105, train 8, compte 3) — concept 6.5 (l.434) « L'écran explique la règle qui a fixé l'ordre (une urgence irréversible
//  avant un écart de la semaine) ». Clé concept:v2_ordnung_regel_1220 (AUS : ziele.js ne pose ni `ordnung` ni `ordnungRegel`, les
//  vues « Jetzt zuerst » sont celles d'hier, à l'octet). PUR : des textes, à partir du rang que ziele.js#profilZieleVoll calcule
//  DÉJÀ (dringRang : 0 = Frist aus dem Plan erreicht, 1 = Frist überschritten / ohne Ziel, 2 = im Takt) — aucune règle nouvelle.
//  Le rouge suit concept 6.5 et fix:v2_rot_datum_1220 : rouge seulement avec une DATE (et la clé de la date AN) ; sinon « warnung ».
//  Fichier à part : kette.js est figé à 461 lignes (banc wirkung-datum-1215 ⑥).
//  Dates TT.MM.JJJJ. Aucun nom, aucun montant.
// ------------------------------------------------------------
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));
export const V2_ORDNUNG_REGEL_SCHALTER = "concept:v2_ordnung_regel_1220";
const datumDe = (iso) => (isoOk(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/** La règle de l'ordre, telle que ziele.js l'applique. `messung` : le rang d'urgence est mesuré ; `engpass` : le goulot d'abord. */
export function ordnungRegelText({ messung = false, engpass = false } = {}) {
  const innen = `${engpass ? "zuerst der Engpass, dann " : ""}nach freigegebenen Stunden`;
  return messung
    ? `Reihenfolge: 1. Frist aus dem Plan erreicht (die Schicht steht bevor, nicht mehr nachholbar) · 2. Frist überschritten · 3. im Takt. Innerhalb einer Stufe ${innen}. Ein Fall im Takt steht nie vor einem überfälligen.`
    : `Reihenfolge: ${innen.charAt(0).toUpperCase()}${innen.slice(1)}. Die Dringlichkeit ist hier nicht gemessen.`;
}

/** Le motif d'UN cas : { text, ton } ; `o` = { rang, art: "plan"|"plan_takt"|"spaet"|"ohne_ziel"|"takt", frist, schicht } ; rotDatum : clé de la date. */
export function ordnungGrund(o, { rotDatum = false } = {}) {
  if (!o || typeof o !== "object") return null;
  const f = datumDe(o.frist), s = datumDe(o.schicht);
  if (o.art === "plan") return { text: `Stufe 1 · Frist aus dem Plan ${f ? `am ${f} ` : ""}erreicht${s ? ` · Schicht am ${s}` : ""}`, ton: f && rotDatum ? "rot" : "warnung" };
  if (o.art === "spaet") return { text: "Stufe 2 · Frist überschritten", ton: "warnung" };
  if (o.art === "ohne_ziel") return { text: "Stufe 2 · ohne Ziel-Frist, vor den Fällen im Takt", ton: "warnung" };
  if (o.art === "plan_takt") return { text: `Stufe 3 · im Takt${f ? ` · Frist aus dem Plan am ${f}` : ""}`, ton: null };
  return { text: "Stufe 3 · im Takt", ton: null };
}
