// ============================================================
//  I156 (compte 2, 19.12.2026) — « UN MITARBEITER NE VOIT QUE LUI-MÊME », AUSSI QUAND UN COLLÈGUE PORTE SON NOM.
//  Clé `ma:sicht_nur_ich_1219`, AUS par défaut. Fiche : docs/schalter/ma-sicht-nur-ich-1219.md.
//
//  Constat (banc scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs, monde piégé) : un HOMONYME (même nom,
//  autre fiche) prête au compte sa Schicht, ses Schichten à confirmer, son Unterkunft et sa Fahrgemeinschaft, parce que ces
//  écrans cherchent la personne PAR LE NOM :
//   · la bande et le tiroir Zwilling du MA (raccord7/MaZwilling.jsx, « Nächste Schicht ») ;
//   · zwillingMa/quellen.js (« Schicht bestätigen » : les listes de la porte de confirmation reprises telles quelles) ;
//   · « Dein Stand » (maHeute/components/DeinStand.jsx : Schicht, Unterkunft en repli par le nom, Fahrgemeinschaft) ;
//   · Tank : la liste des Schichten de la demande (kraftstoff/hooks.js#useMeineSchichten, par le nom seul) et le trajet planifié
//     (kraftstoff/verbrauchSchaetzung.js#planFahrten, id OU nom) — KraftstoffPlanHinweis chiffrait le trajet de l'homonyme.
//  La règle est celle de M8 (maHeute/logic.js `meineSchicht`, clé maheute:homonym_maid_1121) : quand la ligne ET le compte
//  portent un id, l'id seul décide ; sans id d'un côté, le nom, comme avant. Une ligne sans id n'est jamais retirée.
//  AUS : chaque fonction rend son entrée telle quelle (même référence) — l'écran d'avant à l'octet.
//  Pur, sans lecture ; aucune paie.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js";

export const NUR_ICH_SCHALTER = "ma:sicht_nur_ich_1219";
export function nurIchAn() {
  try { return schalterAn(NUR_ICH_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());

/** La ligne est-elle à quelqu'un d'autre ? Seulement quand la ligne ET le compte portent un id, et qu'ils diffèrent. */
export function fremdeId(zeileId, meId) {
  const a = txt(zeileId), b = txt(meId);
  return !!a && !!b && a !== b;
}

/** Un Einsatz d'une autre fiche ? (AN seulement ; la case ET le compte portent un id, et ils diffèrent) */
export function fremderEinsatz(e, meId, an = nurIchAn()) {
  return !!an && !!e && fremdeId(e.maId, meId);
}

/** La fiche d'un Einsatz dans une liste de Mitarbeiter : AN et case avec id → l'id seul ; sinon la règle d'avant (id ou nom). */
export function ficheDesEinsatzes(mitarbeiter, e, an = nurIchAn()) {
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  if (an && e && txt(e.maId)) return liste.find((x) => x && txt(x.id) === txt(e.maId)) || null;
  return liste.find((x) => x && ((e.maId && x.id === e.maId) || gleicherName(x.name, e.name))) || null;
}

/** Des Einsätze (nextShifts, listes de confirmation) : sans ceux d'une autre fiche. AUS ou sans id du compte : tels quels. */
export function eigeneEinsaetze(liste, meId, an = nurIchAn()) {
  if (!an || !txt(meId) || !Array.isArray(liste)) return liste;
  const r = liste.filter((e) => !(e && fremdeId(e.maId, meId)));
  return r.length === liste.length ? liste : r;
}

/** Les Unterkünfte, sans les Belegungen d'une autre fiche (maUnterkunftAm cherche aussi par le nom). */
export function eigeneUnterkuenfte(unterkuenfte, meId, an = nurIchAn()) {
  if (!an || !txt(meId) || !Array.isArray(unterkuenfte)) return unterkuenfte;
  return unterkuenfte.map((u) => (u && Array.isArray(u.belegungen) && u.belegungen.some((b) => b && fremdeId(b.maId, meId))
    ? { ...u, belegungen: u.belegungen.filter((b) => !(b && fremdeId(b.maId, meId))) } : u));
}

/** Les Fahrgemeinschaften où le compte est vraiment (par l'id ; par le nom seulement pour une place sans id). */
export function eigeneFahrgemeinschaften(fgListe, meId, name, an = nurIchAn()) {
  if (!an || !txt(meId) || !Array.isArray(fgListe)) return fgListe;
  const ich = (p) => !!p && (txt(p.maId) ? txt(p.maId) === txt(meId) : !!name && gleicherName(p.name, name));
  const r = fgListe.filter((f) => f && (ich(f.fahrer) || (Array.isArray(f.mitfahrer) && f.mitfahrer.some(ich))));
  return r.length === fgListe.length ? fgListe : r;
}
