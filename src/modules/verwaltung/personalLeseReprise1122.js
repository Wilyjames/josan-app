// ============================================================
//  22.11.2026 · M3, n°145 (ex-n°202) — L'ÉCRAN PERSONAL NE RESTE PLUS ~11 s
//  EN SQUELETTE QUAND SA LECTURE TOMBE.
//
//  MESURÉ sur fd93c08627 (banc src/__tests__/m3-n145-personal-lese) :
//  `useVerwaltung` (hooks.js) tient le squelette de `VerwaltungBereich.jsx`
//  tant que sa requête n'a pas rendu. Elle lit `kv.uebersicht`
//  (repository.js:531) → `sGet` (lib/storage.js:461) → GET app_state, que
//  @supabase/postgrest-js rejoue seul sur un 503/520 ou un rejet du réseau :
//  attentes 1 s · 2 s · 4 s, la main rendue à 7 s (+ la latence de quatre
//  allers-retours au navigateur : les ~11 s). Puis `sGet` ne lève pas : il
//  rend le miroir, ou sans miroir le repli vide — l'écran sort du squelette
//  sur « Alle Mitarbeiter sind planbar », sans un mot. Un 500 donne ce même
//  écran muet, tout de suite.
//
//  Clé neuve `personal:lese_reprise_1122` (fiche
//  docs/schalter/personal-lese-reprise-1122.md), lue par `schalterAn`
//  (lib/schalterKarte.js), repli à false.
//   · AUS (défaut) : rien de ce fichier n'est appelé — la requête du hook est
//     celle d'avant, octet pour octet.
//   · AN : la requête a une échéance de 2,5 s et ne se rejoue pas seule
//     (le bouton « Erneut versuchen » est la reprise). Échue, ou tombée SANS
//     miroir (`lesungOhneSpiegel`), elle est en erreur : l'écran le dit. La
//     lecture partie continue ; si elle rend plus tard une valeur servable
//     (fraîche, ou le miroir), elle prend la place de l'erreur — tant que
//     l'erreur est encore là.
//  Lecture seule : aucune écriture, aucun droit, rien de la paie.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { lesungOhneSpiegel } from "./leseFehlerUrteil.js";

export const PERSONAL_LESE_SCHALTER = "personal:lese_reprise_1122";
export const PERSONAL_LESE_FRIST_MS = 2500;
export const PERSONAL_LESE_TEXT = "Personal konnte nicht geladen werden — die Liste ist also nicht unbedingt leer.";

export function personalLeseAn() { try { return schalterAn(PERSONAL_LESE_SCHALTER) === true; } catch { return false; } }

const fehler = (grund) => Object.assign(new Error(PERSONAL_LESE_TEXT), { grund, personalLese: true });

/** La lecture sous échéance. `ohneSpiegel()` : la lecture vient-elle de tomber sans rien à servir ?
 *  `spaet(wert)` : une valeur servable arrivée APRÈS l'échéance. */
export function mitPersonalFrist(lesen, { frist = PERSONAL_LESE_FRIST_MS, ohneSpiegel = lesungOhneSpiegel, spaet = null } = {}) {
  return new Promise((ok, nein) => {
    let entschieden = false;
    const uhr = setTimeout(() => { if (!entschieden) { entschieden = true; nein(fehler("frist")); } }, frist);
    Promise.resolve().then(lesen).then((wert) => {
      const leer = ohneSpiegel() === true;
      if (!entschieden) { entschieden = true; clearTimeout(uhr); if (leer) nein(fehler("gefallen")); else ok(wert); return; }
      if (!leer && typeof spaet === "function") { try { spaet(wert); } catch { /* l'erreur reste dite */ } }
    }, (e) => { if (!entschieden) { entschieden = true; clearTimeout(uhr); nein(e); } });
  });
}

/** Les options de la requête Personal sous AN (même clé de cache que sous AUS). */
export function personalLeseOptionen(queryKey, lesen, client) {
  const spaet = (wert) => { if (client && client.getQueryState(queryKey)?.status === "error") client.setQueryData(queryKey, wert); };
  return { queryKey, queryFn: () => mitPersonalFrist(lesen, { spaet }), retry: false };
}
