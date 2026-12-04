// ============================================================
//  n°1055 · HOTFIX ENTÊTE (ordre du propriétaire, 23.11.2026) — « corrige l'entête que ça soit sur ce modèle ».
//  Le modèle : la bande sombre de la Zentrale Personal (ZentraleBand, non compacte) — le titre du Ressort en or,
//  puis les modules en pastilles, l'ouverte en or. Kraftstoff, Unterkunft et Projekt n'ont qu'UN module : leur
//  navigation (les Bereiche) vivait dans la scène ModulKopf de l'écran, sous une bande compacte réduite au titre.
//  Clé NEUVE `read_from["ui:entete_modell_1123"] = "an"`, STANDARD AUS (absente, toute autre valeur, carte illisible).
//   AN  : l'écran ANNONCE ses Bereiche ici (modulBandMelden) et ne rend plus ModulKopf + ModulBereiche ; la bande du
//         shell (ZentraleBand, même DOM et même CSS que Personal) les porte en pastilles.
//   AUS : rien n'est annoncé ni lu ; la bande et la scène d'aujourd'hui, octet pour octet.
//  Fiche : docs/schalter/ui-entete-modell-1123.md
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { schalterAn } from "../../data/backendFlag.js";
import { bereichZiel } from "./modulBereiche.js";

export const ENTETE_MODELL_SCHALTER = "ui:entete_modell_1123";
export const ENTETE_MODELL_VIEWS = Object.freeze(["fuel", "unterkunft", "projekte"]);
export function enteteModellAn() { try { return schalterAn(ENTETE_MODELL_SCHALTER) === true; } catch { return false; } }
// n°1058 · ENTÊTES PARTOUT (ordre du propriétaire, 23.11.2026, « Tout ça doit être corrigé ») — le même modèle pour les
//  écrans qui gardaient leur gros entête (EIGENER_KOPF, MaterialModulKopf, ModulKopf…). Clé NEUVE, STANDARD AUS :
//  `read_from["ui:entete_alle_1123"] = "an"`. Les 3 vues de n°1055 restent sous leur clé, inchangées.
//  Un écran demande `enteteVueAn(view)` : sous AUS (les deux clés), `false` — l'écran d'aujourd'hui, octet pour octet.
//  Fiche : docs/schalter/ui-entete-alle-1123.md
export const ENTETE_ALLE_SCHALTER = "ui:entete_alle_1123";
export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team", "tagesbericht_stand"]);
export function enteteAlleAn() { try { return schalterAn(ENTETE_ALLE_SCHALTER) === true; } catch { return false; } }
/** Le modèle s'applique-t-il à CETTE vue ? n°1055 (3 vues, sa clé) ou n°1058 (les autres, sa clé). */
export function enteteVueAn(view) {
  if (ENTETE_MODELL_VIEWS.includes(view)) return enteteModellAn();
  return ENTETE_ALLE_VIEWS.includes(view) && enteteAlleAn();
}

let stand = Object.freeze({});
const hoerer = new Set();
/** L'écran (view) annonce `{ bereiche, aktiv, onWahl, da?, zahlReiter?, zentrale? }` ; `null` le retire. n°1058 : `zentrale` = `{ id, linie, titel, satz }`, le Ressort de repli d'une vue sans Zentrale (Projektierung), lu seulement sous AN. */
export function modulBandMelden(view, daten) {
  if (stand[view] === daten) return;
  stand = Object.freeze({ ...stand, [view]: daten || null });
  hoerer.forEach((f) => f());
}
const abo = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
const lies = () => stand;
/** Lu par ZentraleBand : les Bereiche annoncés pour CETTE vue, sous AN seulement ; sinon null. */
export function useModulBand(view) {
  const s = useSyncExternalStore(abo, lies, lies);
  return enteteVueAn(view) ? (s[view] || null) : null;   // n°1058 : même règle pour les vues de ui:entete_alle_1123
}
/** M11 int15 #2 : un SÉLECTEUR sur la bande d'une vue, pour un abonné haut placé (App) — `waehle(mb | null)` doit rendre une
 *  valeur primitive (texte, null) : l'abonné ne se re-rend que quand elle change, jamais à chaque annonce de l'écran. */
export function useModulBandWahl(view, waehle) {
  const lese = () => waehle(enteteVueAn(view) ? (stand[view] || null) : null);
  return useSyncExternalStore(abo, lese, lese);
}
/** Appelé par l'écran à chaque rendu (`daten` = null sous AUS : rien n'est annoncé). */
export function useModulBandMelden(view, daten) {
  useEffect(() => { if (daten) modulBandMelden(view, daten); });
  useEffect(() => () => modulBandMelden(view, null), [view]);
}
/** Les pastilles de la bande, au format des `glieder` de ZentraleBand. */
export function modulBandGlieder(mb) {
  const da = mb.da || (() => true);
  return (mb.bereiche || []).map((b) => ({ view: b.id, label: b.titel, unter: b.unter, linie: b.icon, an: b.id === mb.aktiv,
    waehle: () => mb.onWahl && mb.onWahl(bereichZiel(mb.bereiche, b.id, da, mb.zahlReiter || null)) }));
}
