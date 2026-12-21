// AV-19 (VW-02) — LA PIÈCE RETIRÉE GARDE SON MOTIF ET SON AUTEUR.
//
// `dokumentEntfernen` écrit déjà `akteur` et `grund` dans le Verlauf, mais la
// pièce elle-même ne reçoit que `deletedAt`. La corbeille de l'écran affiche
// donc « entfernt · <date> » et rien d'autre : pour savoir QUI a retiré la
// pièce et POURQUOI, il faut ouvrir le Verlauf, qui n'est pas à côté.
//
// Les deux champs existent déjà dans le module dateien (BaustellenPostfach) :
// mêmes noms, même sens.
//
// Interrupteur AUS par défaut : la pièce ne reçoit que `deletedAt`, comme
// aujourd'hui, et la ligne de la corbeille ne montre rien de neuf. Fiche :
// docs/schalter/verwaltung-papierkorb-spur.md
import { schalterAn } from "../../data/backendFlag.js";

export const PAPIERKORB_SPUR_SCHALTER = "verwaltung:papierkorb_spur";

export function papierkorbSpurAn() {
  try { return schalterAn(PAPIERKORB_SPUR_SCHALTER); } catch { return false; }
}

/** Les champs à poser sur la pièce retirée, en plus de `deletedAt`. */
export function papierkorbSpur(wer, grund) {
  if (!papierkorbSpurAn()) return null;
  const v = (wer && String(wer).trim()) || null;
  const g = (grund && String(grund).trim()) || null;
  return (v || g) ? { geloeschtVon: v, geloeschtGrund: g } : null;
}

/** Ce que la puce de la corbeille ajoute après la date. Jamais de nom de type. */
export function papierkorbZusatz(d, durchWort = "durch") {
  if (!papierkorbSpurAn() || !d) return "";
  const a = d.geloeschtVon ? " · " + durchWort + " " + d.geloeschtVon : "";
  const b = d.geloeschtGrund ? " · " + d.geloeschtGrund : "";
  return a + b;
}
