// ============================================================
//  M2.t-serveur · T38 / R9 (12.11.2026) — Deutsche Bahn, Maßnahme M2 : « Nur vertragskonforme
//  Leistungen abrechnen ». Aucune facture ne se rattache (bestaetigen / zeitraumZuordnen) à un
//  Baustellenkasten qui n'a AUCUN Leistungsnachweis ACCEPTÉ (lnRecAkzeptiert : geprueft / whatsapp / excel).
//  DERRIÈRE L'INTERRUPTEUR read_from["db:pflichten"] = "ein" (valeur du concept T38, la même que la migration
//  20261112431100 côté serveur : UNE valeur allume les deux parties de R9), STANDARD AUS (AUS = l'app d'aujourd'hui à
//  l'identique). Fiche : docs/schalter/db-pflichten.md.
//  Kasten = `<semaine>|<bloc>` (clé de state:rechnungzuordnung) ; LN = `<semaine>|<bloc>|<jour>` ou
//  `<semaine>|<bloc>|box` (clés de state:ln).
// ============================================================
import { lnRecAkzeptiert } from "./logic.js";
import { readFromKarte } from "../../data/backendFlag.js";

export const DB_PFLICHTEN = "db:pflichten";

/** T38 : l'interrupteur, « ein » exactement (absent, « an », toute autre valeur : AUS). */
export function dbPflichtenAn(karte) {
  let k = karte;
  if (k === undefined) {
    try { k = readFromKarte(); } catch { return false; }   // carte illisible (stockage absent, banc sans config) : AUS = aujourd'hui
  }
  return !!k && k[DB_PFLICHTEN] === "ein";
}

/** R9, écran (Wochenbilanz « RE setzen ✓ ») : le motif qui grise le bouton d'un jour sans LN, ou null.
 *  Même règle que le déclencheur serveur trg_05_db_pflichten_re_ln (v1 : la case LN du jour). */
export function reOhneLnGrund(tag, karte) {
  if (!dbPflichtenAn(karte)) return null;
  return tag && tag.ln ? null : "Rechnungsfreigabe erst mit Leistungsnachweis (LN) des Tages.";
}

/** Le Kasten porte-t-il au moins un LN accepté ? */
export function kastenHatAkzeptiertenLn(lnState, kastenKey) {
  if (!lnState || typeof lnState !== "object" || !kastenKey) return false;
  const prefix = `${kastenKey}|`;
  return Object.keys(lnState).some((k) => k.startsWith(prefix) && lnRecAkzeptiert(lnState[k]));
}

/** Les Kästen de `keys` SANS LN accepté (vide = tout est couvert). */
export function kaestenOhneLn(lnState, keys) {
  return (keys || []).filter((k) => !kastenHatAkzeptiertenLn(lnState, k));
}

/** R9 : lève une erreur lisible si l'interrupteur est ON et qu'un Kasten n'a pas de LN accepté.
 *  `lnLesen` rend la carte state:ln (injecté : le repository LN, lu à l'appel). Interrupteur AUS : ne lit rien. */
export async function rechnungLnPflichtPruefen(keys, lnLesen) {
  if (!dbPflichtenAn()) return;   // « ein » seulement ; carte illisible = AUS (dbPflichtenAn)
  const ohne = kaestenOhneLn(await lnLesen(), keys);
  if (ohne.length) {
    throw Object.assign(new Error(`Keine Rechnung ohne akzeptierten Leistungsnachweis (R9) : ${ohne.join(", ")}`),
      { code: "R9_OHNE_LN", kaesten: ohne });
  }
}
