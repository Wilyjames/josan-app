// ============================================================
//  K3/fn-kette · LES DEUX GESTES QUI PILOTENT UNE CHAÎNE DÉJÀ OUVERTE :
//  l'arrêter (`abbrechen`) et reprendre une étape échouée (`schrittWiederholen`).
//
//  Ces fonctions existaient sans bouton. Ici vit TOUT ce que le clic décide,
//  pour qu'un banc sans DOM puisse le mesurer : qui voit le bouton, sur quel
//  état il apparaît, et ce que le clic appelle. Rien ne part sans le « oui »
//  de la confirmation (`bestaetigt === true`) : l'écran le pose, ce fichier le
//  vérifie encore. Le journal (Verlauf) est écrit par la porte elle-même
//  (`kette_abgebrochen`, `kette_schritt_erledigt|fehlgeschlagen`) ; rien n'est
//  écrit ici.
// ============================================================
import { kettenRepository, definitionVon } from "../../lib/ketten/repository.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { schrittWiederholbar } from "../../lib/ketten/kette.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Qui pilote une chaîne : le domaine « kette » de la matrice (roles.js,
 *  « Handlungsketten »), surcharge des Stammdaten comprise. C'est le même
 *  prédicat que la porte `abbrechen` (`darfKetteAbbrechen`). Sans profil :
 *  personne. */
export function darfKetteSteuern(drole) {
  const d = txt(drole);
  return !!d && darfSchreiben("kette", d, schreibRechteAktuell());
}

/** « Kette abbrechen » : sur toute chaîne OUVERTE — rien n'est terminé, rien n'est déjà interrompu. A2-partiels-14
 *  (décision M1 13.11) : un dossier ouvert SANS aucun oui s'interrompt aussi (fiche smart-vorschau-kette.md:43) ;
 *  avant, il restait « vorbereitet » pour toujours et comptait dans « läuft » (ketteKompass.js:155). */
export function ketteAbbrechbar(kette) {
  if (!kette || kette.abgebrochen) return false;
  const ss = Array.isArray(kette.schritte) ? kette.schritte : [];
  if (!ss.length || ss.every((s) => s.stand === "erledigt")) return false;
  return true;   // A2-partiels-14 : plus de condition « au moins un oui ou un mouvement »
}

/** « Schritt wiederholen » : seulement une étape EN ÉCHEC, d'une chaîne non
 *  interrompue — le verdict est celui de la porte (`schrittWiederholbar`). */
export function schrittWiederholbarAnzeige(kette, code) {
  if (!kette || kette.abgebrochen) return false;
  const s = (Array.isArray(kette.schritte) ? kette.schritte : []).find((x) => x && x.code === code);
  if (!s || s.stand !== "fehlgeschlagen") return false;
  const def = definitionVon(kette.kette, kette.kontext);   // CH10 : la définition du dossier, étapes de leçon comprises
  return !!def && !schrittWiederholbar(def, kette, code).refus;
}

const refus = (code, text) => ({ refus: { code, text } });

/** Une exception de la porte devient un refus NOMMÉ : l'écran la dit, il ne
 *  la laisse jamais passer en silence. */
const ausnahme = (e) => refus("tor_fehler", String((e && e.message) || e) || "Die Tür hat den Vorgang nicht angenommen.");
const sicher = async (fn) => { try { return await fn(); } catch (e) { return ausnahme(e); } };

/** Ce que le « Ja, Kette abbrechen » appelle. → la réponse de la porte, ou un
 *  `{ refus }` nommé (jamais une exception, jamais un silence). */
export async function abbrechenGeste({ kette, grund, bestaetigt, von = null, drole = null } = {}) {
  if (bestaetigt !== true) return refus("ohne_bestaetigung", "Ohne ausdrückliche Bestätigung wird die Kette nicht abgebrochen.");
  if (!kette || !kette.id) return refus("kette_unbekannt", "Diese Kette steht nicht im Register.");
  if (!darfKetteSteuern(drole)) return refus("falsche_rolle", "Dieses Profil darf diese Kette nicht abbrechen.");
  if (!ketteAbbrechbar(kette)) return refus("nicht_abbrechbar", "Nur eine laufende oder blockierte Kette lässt sich abbrechen.");
  return sicher(() => kettenRepository.abbrechen({ ketteId: kette.id, grund: txt(grund), von, drole }));
}

/** Ce que le « Ja, Schritt wiederholen » appelle. */
export async function wiederholenGeste({ kette, schritt, bestaetigt, von = null, drole = null,
  woche = null, darfEingeplant = null } = {}) {
  if (bestaetigt !== true) return refus("ohne_bestaetigung", "Ohne ausdrückliche Bestätigung wird der Schritt nicht wiederholt.");
  if (!kette || !kette.id) return refus("kette_unbekannt", "Diese Kette steht nicht im Register.");
  if (!darfKetteSteuern(drole)) return refus("falsche_rolle", "Dieses Profil darf diesen Schritt nicht wiederholen.");
  if (!schrittWiederholbarAnzeige(kette, schritt)) return refus("nichts_zu_wiederholen", "Dieser Schritt ist nicht fehlgeschlagen: es gibt nichts zu wiederholen.");
  return sicher(() => kettenRepository.schrittWiederholen({ ketteId: kette.id, schritt, von, drole, woche, darfEingeplant }));
}
