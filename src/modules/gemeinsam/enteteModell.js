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

let stand = Object.freeze({});
const hoerer = new Set();
/** L'écran (view) annonce `{ bereiche, aktiv, onWahl, da?, zahlReiter? }` ; `null` le retire. */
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
  return enteteModellAn() && ENTETE_MODELL_VIEWS.includes(view) ? (s[view] || null) : null;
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
