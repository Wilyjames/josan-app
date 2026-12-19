// ============================================================
//  V2 · LAGE KOMPLETT OHNE CODES · ohneCodes.js (compte 3, 19.12) — règle « aucun id technique visible, aucun code en
//  texte » pour la Lage complète de l'essai (ansicht/lage/V2LageVoll.jsx, lignes existantes complétées) :
//   · lignes d'Einsatz et en-tête du volet : le code court « v2·xxxx » n'est plus écrit ; l'id reste en data-v2-kennung ;
//   · volet « Experte » : « Rechnung <id> » → « Rechnung gelesen » (id en data-v2-rechnung) ; « Objekte der Rechnung » :
//     « Baustelle A · Mo 14.12., 22–6 Uhr », sans code (un même libellé deux fois : « (2) », « (3) »…).
//  Complète, sans le doubler, le correctif prod R2 R-8 (concept:v2_echte_daten_1217 AN) qui n'est pas dans l'essai.
//  Clé fix:v2_experte_ohne_codes_1219 AUS → tout passe tel quel (octet). PUR, sauf la lecture de la clé.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_OHNE_CODES_SCHALTER = "fix:v2_experte_ohne_codes_1219";
export const ohneCodesAn = () => { try { return schalterAn(V2_OHNE_CODES_SCHALTER) === true; } catch { return false; } };

const CODE = /^(?:v2[·.\-_][0-9a-f]{3,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const CODE_IM_TEXT = /\bv2[·.\-_][0-9a-f]{3,}\b|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

/** Le texte du code court : AUS = tel quel ; AN = rien (le span reste, vide). */
export const kennungText = (kurz, { an = ohneCodesAn } = {}) => (an() ? "" : kurz);
/** L'attribut qui garde l'id hors du texte : AUS = aucun (octet). */
export const kennungAttr = (id, { an = ohneCodesAn } = {}) => (an() && id ? { "data-v2-kennung": String(id) } : {});

/** Un objet de l'Experte « <code> · <Baustelle> · <Tag> » → « Baustelle <B> · <Tag> », sans code. */
export function objektText(o) {
  const teile = String(o == null ? "" : o).split(" · ").map((x) => x.trim()).filter(Boolean);
  if (teile.length && CODE.test(teile[0])) teile.shift();
  const rest = teile.map((x) => x.replace(CODE_IM_TEXT, "").trim()).filter(Boolean);
  if (!rest.length) return "ein Objekt";
  if (!/^Baustelle\b/.test(rest[0]) && rest[0] !== "—") rest[0] = `Baustelle ${rest[0]}`;
  return rest.join(" · ");
}

/** L'Experte : AUS = le même objet ; AN = version et objets sans code, l'id de la Rechnung à part (rechnungId). */
export function experteOhneCodes(ex, { an = ohneCodesAn } = {}) {
  if (!an() || !ex) return ex;
  const m = /^Rechnung (.+)$/.exec(String(ex.version || ""));
  const id = m && m[1] !== "nicht gelesen" ? m[1] : null;
  const gesehen = {};
  const objekte = (Array.isArray(ex.objekte) ? ex.objekte : []).map((o) => {
    const t = objektText(o); gesehen[t] = (gesehen[t] || 0) + 1;
    return gesehen[t] > 1 ? `${t} (${gesehen[t]})` : t;
  });
  return { ...ex, version: id ? "Rechnung gelesen" : String(ex.version || "").replace(CODE_IM_TEXT, "ein Objekt"), objekte, ...(id ? { rechnungId: id } : {}) };
}
/** L'attribut de la Rechnung sur la valeur « Version » : AUS = aucun. */
export const rechnungAttr = (ex) => (ex && ex.rechnungId ? { "data-v2-rechnung": ex.rechnungId } : {});
