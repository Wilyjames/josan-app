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
import { lesungOhneSpiegel } from "./leseFehlerUrteil.js"; import { wachFrist } from "../../lib/wachUhr.js";   // 23.12. : l'échéance ne compte pas le temps où le téléphone était bloqué

export const PERSONAL_LESE_SCHALTER = "personal:lese_reprise_1122";
export const PERSONAL_LESE_FRIST_MS = 2500;
export const PERSONAL_LESE_TEXT = "Personal konnte nicht geladen werden — die Liste ist also nicht unbedingt leer.";

export function personalLeseAn() { try { return schalterAn(PERSONAL_LESE_SCHALTER) === true; } catch { return false; } }

// `laeuftNoch` : l'échéance est passée, la lecture continue et peut encore rendre. Ce n'est pas une lecture tombée : le bandeau « Quelle fehlt » se tait
// (lib/lesefehlerKanal.js) ; si elle tombe ensuite pour de vrai, sGet le dit lui-même (lib/leseFehler.js).
const fehler = (grund) => Object.assign(new Error(PERSONAL_LESE_TEXT), { grund, personalLese: true, ...(grund === "frist" ? { laeuftNoch: true } : {}) });

/** La lecture sous échéance. `ohneSpiegel()` : la lecture vient-elle de tomber sans rien à servir ?
 *  `spaet(wert)` : une valeur servable arrivée APRÈS l'échéance. */
export function mitPersonalFrist(lesen, { frist = PERSONAL_LESE_FRIST_MS, ohneSpiegel = lesungOhneSpiegel, spaet = null } = {}) {
  return new Promise((ok, nein) => {
    let entschieden = false;
    const uhrAus = wachFrist(() => { if (!entschieden) { entschieden = true; nein(fehler("frist")); } }, frist);
    Promise.resolve().then(lesen).then((wert) => {
      const leer = ohneSpiegel() === true;
      if (!entschieden) { entschieden = true; uhrAus(); if (leer) nein(fehler("gefallen")); else ok(wert); return; }
      if (!leer && typeof spaet === "function") { try { spaet(wert); } catch { /* l'erreur reste dite */ } }
    }, (e) => { if (!entschieden) { entschieden = true; uhrAus(); nein(e); } });
  });
}

// ------------------------------------------------------------
//  n°251 (22.11) — EN PANNE, PAS DE RAFALE. Mesuré (banc
//  src/__tests__/m3-n251-personal-debit) : sous AN la requête finit EN ERREUR,
//  donc périmée ; chaque montage d'un consommateur de `useVerwaltung` (20
//  fichiers) la relançait — 13 lectures et 56 requêtes en 60 s de panne, contre
//  2 lectures et 16 requêtes sous AUS (où le repli « réussi » reste frais 30 s).
//  La même cadence que AUS, donc : un montage ne relance la requête en erreur
//  que si aucune lecture n'est en vol ET que la dernière est FINIE depuis
//  PERSONAL_LESE_RUHE_MS (le staleTime de la maison). Le clic « Erneut
//  versuchen » (invalidateQueries) relit toujours, tout de suite.
// ------------------------------------------------------------
export const PERSONAL_LESE_RUHE_MS = 30_000;
let imFlug = 0; let zuletztFertig = 0;
const gezaehlt = (lesen) => () => { imFlug += 1; return Promise.resolve().then(lesen).finally(() => { imFlug = Math.max(0, imFlug - 1); zuletztFertig = Date.now(); }); };
/** Un montage peut-il relancer la requête en erreur ? (une horloge qui recule ne bloque jamais) */
export function personalMontageDarfLesen() {
  if (imFlug > 0) return false;
  const seit = Date.now() - zuletztFertig;
  return zuletztFertig === 0 || seit < 0 || seit >= PERSONAL_LESE_RUHE_MS;
}

/** Les options de la requête Personal sous AN (même clé de cache que sous AUS). */
export function personalLeseOptionen(queryKey, lesen, client) {
  const spaet = (wert) => { if (client && client.getQueryState(queryKey)?.status === "error") client.setQueryData(queryKey, wert); };
  return { queryKey, queryFn: () => mitPersonalFrist(gezaehlt(lesen), { spaet }), retry: false, retryOnMount: personalMontageDarfLesen(),
    //  Revue M8 (22.11) : `retryOnMount` ne joue que SANS donnée. Déjà lue une fois, la requête en erreur garde sa
    //  donnée périmée et les montages passent par `refetchOnMount` — la même garde, lue AU MONTAGE.
    refetchOnMount: (q) => !(q && q.state && q.state.status === "error") || personalMontageDarfLesen() };
}
