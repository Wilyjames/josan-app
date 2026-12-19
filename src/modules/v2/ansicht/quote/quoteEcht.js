// ============================================================
//  V2 · ANSICHT · quote/quoteEcht.js (compte 2, I161b, 19.12.2026) — « 68,5 von 68,5 Std. bestätigt · 100 % » : un faux vert.
//  La Lage (V2LageKopf.jsx:22, V2LageVoll.jsx:36/:145, code du compte 1) lit le maillon 3 « Bestätigt » de la chaîne
//  `leitstandRechnen` (zwillingRegler/leitstandPremium/modell.js:23) → `ketteVoll` (zwillingRegler/leitstand/kette.js) dont
//  `wocheMessenVoll` compte `bestaetigt = geplant && !e.unbestaetigt` (kette.js:120) sur `weekEinsaetze(week)` (kette.js:108 ;
//  import kette.js:21 `import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js"` — fichier de paie, NON ouvert).
//  `unbestaetigt` n'est posé que si la PORTE DE CONFIRMATION est chargée (setBestaetigungsTor, appelée par
//  modules/bestaetigung/repository.js:163 ; lue par bestaetigungsTorLesen). Porte non chargée (null) → aucune Schicht
//  « unbestaetigt » → tout le plan compte comme confirmé : 68,5 von 68,5 Std., 100 %. Porte chargée et vide → 0 Std. (banc).
//  CORRECTIF (clé fix:v2_bestaetigt_ungelesen_1219, livrée AUS ; agit seulement avec concept:v2_echte_daten_1217 AN) : tant
//  que l'app n'a pas déposé le RÉSULTAT « porte chargée » (appTor `bestaetigungsTorGeladen: true`, règle COORD : une logique qui
//  tire woche.js dépose des résultats, jamais des fonctions — dépôt = patch C1 besoins/I161b/01), le maillon 3 est
//  « nicht gelesen » (jamais 100 %) et la liste « davon fällig » aussi.
//  AUS (clé ou echte_daten) : les fonctions rendent L'OBJET REÇU, inchangé (même référence) → écran identique à l'octet.
//  PUR : aucune I/O ; imports : le lecteur de clés et la porte appTor (aucun import, jamais woche.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appTorTeil } from "../../kern/appTor.js";

export const V2_BESTAETIGT_UNGELESEN = "fix:v2_bestaetigt_ungelesen_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const bestaetigtUngelesenAn = () => an(V2_BESTAETIGT_UNGELESEN) && an(ECHTE_DATEN);
export const NICHT_GELESEN = "nicht gelesen";

/** La porte de confirmation est-elle chargée ? Seulement si l'app a déposé ce résultat (appTor) ; porte vide → non. */
export const bestaetigungGelesen = () => { try { return appTorTeil("bestaetigungsTorGeladen") === true; } catch { return false; } };

/** Le résultat de leitstandRechnen (r) → le même r si AUS ou si la porte de confirmation est chargée ; sinon le maillon 3 « nicht gelesen ». */
export function ohneUngeleseneBestaetigung(r, { aktiv = bestaetigtUngelesenAn } = {}) {
  if (!r || !aktiv() || !r.kette || !Array.isArray(r.kette.glieder) || bestaetigungGelesen()) return r;
  const glieder = r.kette.glieder.map((g) => (g && g.nr === 3 ? { ...g, gemessen: false, wirksam: null, ist: null, offen: 0, ungelesen: true } : g));
  return { ...r, kette: { ...r.kette, glieder, bestaetigtUngelesen: true }, einsaetze: null };
}

/** La phrase du haut (lageKopf) : maillon 3 non lu → « Bestätigung nicht gelesen », quote « nicht gelesen ». Sinon k tel quel. */
export function kopfOhneUngeleseneBestaetigung(k, kette) {
  if (!k || !kette || kette.bestaetigtUngelesen !== true) return k;
  return { ...k, satz: "Bestätigung nicht gelesen", quote: NICHT_GELESEN };
}
