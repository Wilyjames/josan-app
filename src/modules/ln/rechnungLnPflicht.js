// ============================================================
//  M2.t-serveur · T38 / R9 (12.11.2026) — Deutsche Bahn, Maßnahme M2 : « Nur vertragskonforme
//  Leistungen abrechnen ». Aucune facture ne se rattache (bestaetigen / zeitraumZuordnen) à un
//  Baustellenkasten qui n'a AUCUN Leistungsnachweis ACCEPTÉ (lnRecAkzeptiert : geprueft / whatsapp / excel).
//  DERRIÈRE L'INTERRUPTEUR read_from["db:pflichten"] = "an", STANDARD AUS (AUS = l'app d'aujourd'hui à
//  l'identique). Fiche : docs/schalter/db-pflichten.md.
//  Kasten = `<semaine>|<bloc>` (clé de state:rechnungzuordnung) ; LN = `<semaine>|<bloc>|<jour>` ou
//  `<semaine>|<bloc>|box` (clés de state:ln).
// ============================================================
import { lnRecAkzeptiert } from "./logic.js";
import { schalterAn } from "../../data/backendFlag.js";

export const DB_PFLICHTEN = "db:pflichten";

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
  let an;
  try { an = schalterAn(DB_PFLICHTEN); } catch { an = false; }   // interrupteur illisible = AUS : l'app d'aujourd'hui
  if (!an) return;
  const ohne = kaestenOhneLn(await lnLesen(), keys);
  if (ohne.length) {
    throw Object.assign(new Error(`Keine Rechnung ohne akzeptierten Leistungsnachweis (R9) : ${ohne.join(", ")}`),
      { code: "R9_OHNE_LN", kaesten: ohne });
  }
}
