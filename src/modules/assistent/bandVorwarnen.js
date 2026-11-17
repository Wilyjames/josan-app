// ============================================================
//  16.11.2026 · T44 · P4 SM-04 — LA BANDE REÇOIT LES VORWARNUNGEN.
//
//  JA7 (josan.vorwarnen) fait déjà parler la Lage : `vorwarnZeilen` remplit la
//  carte `lage.vorwarnen`. Ce qui manquait, c'est l'autre moitié de la ligne :
//  la BANDE de l'écran VISÉ devait, elle aussi, porter ces phrases — sinon
//  l'homme qui doit agir ne les voit que s'il passe par la Lage.
//
//  `bandMitVorwarnen` prend la bande déjà calculée et n'y ajoute QUE les
//  phrases dont `ziel.view` est l'écran regardé, sans doublon d'id, dans la
//  même borne que la bande (BEIFAHRER_MAX = 3) ; le surplus va dans `weitere`,
//  comme pour les autres phrases.
//
//  ÉTEINT : la clé `josan.vorwarnen` vaut « aus » dans la carte prod et elle
//  RESTE AUS. Sans elle, `vorwarnungen` ne produit rien et la bande est rendue
//  TELLE QUELLE, la même référence — l'app est au bit près celle d'avant.
//  On ne crée AUCUNE seconde clé : celle-ci existe déjà (docs/schalter/josan-vorwarnen.md).
// ============================================================
import { josanSchalterAn, JOSAN_SCHALTER } from "./josanSchalter.js";
import { vorwarnungen } from "./vorwarnen.js";
import { BEIFAHRER_MAX } from "../../lib/smart/beifahrer.js";

const txt = (v) => (v === null || v === undefined ? "" : String(v).trim());

/**
 *  @param beifahrer  la bande déjà calculée (`beifahrerFuer`).
 *  @param view       l'écran regardé ; seules les phrases qui le visent entrent.
 *  @param quellen    ce que l'hôte a mesuré : { drole, week, kennzahlenQuellen, anomalie, wachen, jetzt }.
 *                    `quellen.saetze` (liste) court-circuite le calcul : l'hôte qui a DÉJÀ
 *                    appelé `vorwarnungen` pour la Lage passe ses phrases au lieu de les refaire.
 *  @returns la bande, inchangée (même référence) quand il n'y a rien à ajouter.
 */
export function bandMitVorwarnen(beifahrer, view, quellen = {}) {
  if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return beifahrer;
  if (!beifahrer || !beifahrer.gelesen || !Array.isArray(beifahrer.saetze)) return beifahrer;
  const q = quellen || {};
  let saetzeVor = [];
  if (Array.isArray(q.saetze)) saetzeVor = q.saetze;
  else { try { saetzeVor = vorwarnungen(q).saetze || []; } catch { return beifahrer; } }
  const hier = saetzeVor.filter((s) => s && s.ziel && txt(s.ziel.view) && txt(s.ziel.view) === txt(view));
  if (!hier.length) return beifahrer;
  const ids = new Set(beifahrer.saetze.map((s) => s && s.id));
  const neu = hier.filter((s) => !ids.has(s.id));
  if (!neu.length) return beifahrer;
  const alle = [...beifahrer.saetze, ...neu];
  const saetze = alle.slice(0, BEIFAHRER_MAX);
  return { ...beifahrer, grund: null, saetze,
    weitere: (beifahrer.weitere || 0) + (alle.length - saetze.length) };
}
