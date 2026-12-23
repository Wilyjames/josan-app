// A3-PERSONAL 23.12.2026 — après un départ, les Abwesenheiten de la personne sont archivées au magasin
// (verwaltung/repository.js, antraegeArchivieren). L'écran, lui, ignore l'écho de sa propre écriture (kuerzlichGeschrieben,
// 1600 ms) : la personne partie restait dans « Abwesenheiten » jusqu'au prochain rattrapage (deux minutes). On relit la clé
// une fois cette fenêtre passée. Lecture seule, rien n'est écrit.
import { zustandNeuLesen } from "../../lib/leseFehler.js";

export const NACH_ECHO_MS = 1800;
export function abwesenheitenNachlesen(lesen = zustandNeuLesen, planen = (f, ms) => setTimeout(f, ms)) {
  planen(() => { lesen(["state:antraege"]); }, NACH_ECHO_MS);
}
