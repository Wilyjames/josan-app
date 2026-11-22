// ============================================================
//  22.11.2026 · M3.w13c, LOT PAIE — lohn:gruppe_maid_1122 : la puce Sonderfall de l'écran legacy (App.jsx,
//  Lohn-Monat > Verlauf, une ligne par Einsatz). L'écran choisit le Mitarbeiter par NOM ; chaque ligne porte le
//  `maId` de sa cellule. AUS, ou nom porté par une seule fiche : la clé du nom et le maId de `maByName`, comme
//  aujourd'hui. AN et nom partagé : la clé de la fiche de la LIGNE ; une ancienne entrée « nom|jour » (que la paie ne
//  lit plus) est montrée comme ANCIENNE (`alt: true`) pour être levée par le nom.
// ============================================================
import { lohnSonderfallKey, mindestJeTag } from "./logic.js";
import { lohnGruppeMaIdAn, fichenMitNamen, lohnGruppeResolver } from "./lohnGruppeMaId.js";
import { maByName } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js";

const geteiltAn = (sd, name) => !!sd && lohnGruppeMaIdAn() && fichenMitNamen(sd, name).length > 1;
const ficheDerZeile = (sd, name, maId) => { const id = clean(maId); return id && fichenMitNamen(sd, name).includes(id) ? id : null; };

/** La puce d'un jour : `{ eintrag, alt }` (`eintrag` null = pas de Sonderfall). */
export function sonderfallZelle(karte, sd, name, maId, tag) {
  const k = karte && typeof karte === "object" ? karte : {};
  const nachName = k[lohnSonderfallKey(name, tag)] || null;
  if (!geteiltAn(sd, name)) return { eintrag: nachName, alt: false };
  const id = ficheDerZeile(sd, name, maId);
  const eigen = id ? k[lohnSonderfallKey("#" + id, tag)] || null : null;
  if (eigen) return { eintrag: eigen, alt: false };
  return { eintrag: nachName, alt: !!nachName };
}

/** Le maId passé à `setzen` (cloche et clé). AUS / nom seul : `maByName(sd, name)?.id`, aujourd'hui.
 *  AN et nom partagé : la fiche de la ligne, sinon `null` (l'écriture refuse alors : jamais devinée). */
export function sonderfallMaId(sd, name, maId) {
  if (!geteiltAn(sd, name)) return (maByName(sd, name) || {}).id || null;
  return ficheDerZeile(sd, name, maId);
}

/** M3.w13d · La ligne de synthèse « Mindestvergütung 8 h » de l'écran legacy (`mindestJeTag` sur les Einsätze du nom
 *  choisi). `mindestGruppen` : AUS → UN groupe `{ einsaetze, sd, name }` (les Einsätze tels quels, `sd`, le nom) —
 *  aujourd'hui, à l'octet ; AN → un groupe PAR FICHE (`lohnGruppeResolver` : sa vue des Stammdaten — taux, contrat,
 *  Sonderfälle — et ses Einsätze) ; une seule fiche au nom → le groupe d'aujourd'hui. `mindestJeTagSumme` additionne
 *  les résultats (un seul → lui-même). */
export function mindestGruppen(einsaetze, sd, name) {
  const liste = einsaetze || [];
  const G = lohnGruppeResolver(sd);
  if (!G) return [{ einsaetze: liste, sd, name }];
  const gruppen = new Map();
  for (const e of liste) {
    const g = G.einsatz(e);
    const x = gruppen.get(g.key) || { einsaetze: [], sd: g.sd, name: g.sd === sd ? name : ((g.e && g.e.name) || name) };
    x.einsaetze.push(g.e); gruppen.set(g.key, x);
  }
  return gruppen.size ? [...gruppen.values()] : [{ einsaetze: [], sd, name }];
}
export function mindestJeTagSumme(teile) {
  if (teile.length === 1) return teile[0];
  return {
    tage: teile.flatMap((t) => t.tage).sort((a, b) => String(a.tag).localeCompare(String(b.tag))),
    minuten: teile.reduce((s, t) => s + t.minuten, 0),
    eur: teile.reduce((s, t) => s + t.eur, 0),
    sonder: teile.reduce((s, t) => s + t.sonder, 0),
  };
}
/** Les deux réunis (bancs, appelants hors App.jsx) : `zeile(e, sdF)` fabrique la ligne de `mindestJeTag`. */
export function mindestJeTagJeFiche(einsaetze, { name, sonderfaelle, sd, zeile }) {
  return mindestJeTagSumme(mindestGruppen(einsaetze, sd, name).map((g) => mindestJeTag(g.einsaetze.map((e) => zeile(e, g.sd)), { name: g.name, sonderfaelle, sd: g.sd })));
}
