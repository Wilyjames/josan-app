// ============================================================
//  Z1 · ligne 163 / A9 (13.12.2026) — LES FAITS DE LA NOTATION DANS LE RANG DES CANDIDATS (classement par effet, r36).
//  Clé PROPRE `zwilling:notation_im_rang_1213`, ÉTEINTE par défaut et hors de la pose 2 : son allumage est une décision
//  de la propriétaire (RH). Absente / « aus » / toute autre valeur que « an » : le rang d'hier, à l'octet.
//
//  AN : un axe « notation » s'ajoute aux axes du candidat. Il lit la MÊME dimension que le score du Planungsassistent
//  (`zuverlaessigkeitFuer` : la note de fiabilité évènementielle 0–100 du module Notation, dans la fonction si le contexte
//  la sait, sinon celle du groupe — assistCtx.js), avec la MÊME règle de seuil : éteinte quand trop peu de candidats ont une
//  note (U2.3), alors l'axe est « nicht gewichtet » et ne pèse rien.
//   · au-dessous de la médiane du groupe → contre (poids NOTATION_GEWICHT = 3 : moins qu'un effet contraire propre à la
//     personne, 10 ; autant que le lieu, ORT_GEWICHT) ;
//   · au-dessus → pour ; à la médiane ou sans évènement → neutre.
//  JAMAIS de note individuelle à l'écran : seulement la raison générale (au-dessus / au-dessous du milieu du groupe) et le
//  poids. Aucune donnée de santé, aucun nom écrit par ce module. Pur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { gleicherName } from "../../lib/format.js";
import { zuverlaessigkeitFuer } from "../../lib/planungsAssistent.js";

export const NOTATION_IM_RANG_SCHALTER = "zwilling:notation_im_rang_1213";
export function notationImRangAn() { try { return schalterAn(NOTATION_IM_RANG_SCHALTER) === true; } catch { return false; } }
export const NOTATION_GEWICHT = 3;

/** La fiche d'un nom, par la règle d'égalité de nom de l'app (même règle que maByName). */
const fiche = (sd, name) => ((sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : []).find((m) => m && gleicherName(m.name, name)) || null;

/**
 *  L'axe « notation » d'un candidat. `stand` : plus / minus / neutral / ungemessen (constantes de r36, passées par
 *  l'appelant pour ne pas créer de cycle). → { key, stand, text, gewicht } | null (clé éteinte : aucun axe).
 */
export function notationAchse(name, { ctx = null, funktion = "", STAND } = {}) {
  if (!notationImRangAn() || !STAND) return null;
  const zuv = zuverlaessigkeitFuer(ctx, funktion);
  if (!zuv || !zuv.aktiv) return { key: "notation", stand: STAND.UNGEMESSEN, gewicht: 0, text: "Bewertung nicht gewichtet (zu wenige Bewertungen in der Gruppe)" };
  const m = fiche(ctx && ctx.sd, name);
  const wert = m && zuv.werte && zuv.werte[m.id] != null ? Number(zuv.werte[m.id]) : null;
  const mitte = zuv.median != null ? Number(zuv.median) : null;
  if (wert == null || mitte == null || !Number.isFinite(wert) || !Number.isFinite(mitte)) {
    return { key: "notation", stand: STAND.NEUTRAL, gewicht: 0, text: "Noch keine Bewertung — zählt wie das Mittel" };
  }
  if (wert < mitte) return { key: "notation", stand: STAND.MINUS, gewicht: NOTATION_GEWICHT, text: `Bewertung unter dem Mittel der Gruppe (Gewicht ${NOTATION_GEWICHT} von 10)` };
  if (wert > mitte) return { key: "notation", stand: STAND.PLUS, gewicht: 0, text: "Bewertung über dem Mittel der Gruppe" };
  return { key: "notation", stand: STAND.NEUTRAL, gewicht: 0, text: "Bewertung im Mittel der Gruppe" };
}
