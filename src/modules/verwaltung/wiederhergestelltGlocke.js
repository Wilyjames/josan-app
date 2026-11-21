// ============================================================
//  Nuit 21.11.2026 · M8.personal — LA PIÈCE RESTAURÉE RETIRE « AUS DEINER PERSONALAKTE ENTFERNT ».
//
//  `dokumentLoeschen` (repository.js) pose chez le Mitarbeiter la cloche
//  `dokument-geloescht:<dokId>` (« Dokument aus deiner Personalakte entfernt »,
//  wichtig, avec le type, l'auteur et le motif). `dokumentWiederherstellen`
//  remet la pièce au dossier et ne prévient que `dispo:verwaltung` : chez
//  l'homme, la cloche « entfernt » restait — il croit sa pièce partie.
//  §11.1 : « la notification disparaît quand le problème est résolu ».
//
//  En tâche de fond et sans jamais lever : la restauration n'attend pas la
//  porte des cloches (hors ligne, réseau mort).
//  Module propre : repository.js est cité par numéro de ligne.
//
//  INTERRUPTEUR `verwaltung:wiederhergestellt_glocke_1121`, AUS (règle de M6 :
//  le lot RETIRE quelque chose que le travailleur voit → clé neuve éteinte).
//   · AUS (défaut, pas d'entrée) : aujourd'hui, octet pour octet —
//     `dokumentWiederherstellen` n'appelle pas `entferntGlockeErledigen` ;
//   · « an » : la pièce restaurée retire la cloche de son retrait.
//  Fiche : docs/schalter/verwaltung-wiederhergestellt-glocke-1121.md
//  Banc : src/__tests__/nuit-1121-personal/dok-wiederhergestellt-glocke.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const WIEDERHERGESTELLT_GLOCKE = "verwaltung:wiederhergestellt_glocke_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function wiederhergestelltGlockeAn() { try { return schalterAn(WIEDERHERGESTELLT_GLOCKE) === true; } catch { return false; } }

/** L'id de la cloche du retrait — la forme que `dokumentLoeschen` écrit. */
export const entferntGlockeId = (dokId) => (clean(dokId) ? "dokument-geloescht:" + clean(dokId) : null);

/** Retire la cloche « entfernt » de la pièce restaurée. `repo` : la porte des cloches. Ne lève jamais. */
export async function entferntGlockeErledigen(dokId, repo) {
  const id = entferntGlockeId(dokId);
  if (!id || !repo) return { entfernt: 0 };
  try { return (await repo.zurueckziehenAlle([id])) || { entfernt: 0 }; }
  catch (e) { console.warn("[verwaltung] Glocke des entfernten Dokuments", e); return { entfernt: 0 }; }
}
