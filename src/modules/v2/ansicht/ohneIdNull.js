// ============================================================
//  V2 · OHNE ID, OHNE NULL (ORDRE N°12, K-OHNE-ID-NULL, 19.12.2026) — relevé r2-kreuz-chromium (15 constats chefin 1280).
//  Clé concept:v2_ohne_id_null_1219, livrée AUS. AUS : chaque appelant rend l'écran d'avant, à l'octet (les fonctions
//  ci-dessous rendent alors exactement la valeur reçue).
//  AN :
//   I · aucun identifiant technique visible : la Kennung « v2·512c » (kurzId de anschluss/echt.js, ansicht/krise.js,
//       tranche172.js) n'est plus écrite à l'écran ni dans un title ; la ligne « Dieselbe Kennung wie in der Lage »
//       disparaît ; là où la Kennung servait de nom, on écrit la Baustelle et la Schicht (« Baustelle Nord · Mo 14.12. »).
//   N · inconnu ≠ 0 : « 0 von 5 Schichten geprüft (… nicht gelesen) » → « nicht geprüft (… nicht gelesen) » ;
//       Dokumentdeckung, lecture des Einsätze échouée → « nicht gelesen » (Einsätze lus : « 0 von N bestimmbar » reste, ordre n°20) ; « Posten offen: 0 » → « kein Posten
//       offen » ; le total des Einsätze de la Lage non lue → « nicht gelesen » ; Mein Zwilling sans source lue →
//       « nicht gelesen » (le calcul « null statt 0 » de l'audit 10.4, mz/audit104.js, sous cette clé aussi).
//  PUR, aucune écriture, aucun réseau, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_OHNE_ID_NULL = "concept:v2_ohne_id_null_1219";
export const ohneIdNullAn = () => { try { return schalterAn(V2_OHNE_ID_NULL) === true; } catch { return false; } };

/** I : le texte de la Kennung (AUS : tel quel ; AN : rien). */
export const kennungText = (kurz, an = ohneIdNullAn) => (an() ? "" : kurz);
/** I : le title qui portait l'id (AUS : tel quel ; AN : aucun title). */
export const kennungTitel = (id, an = ohneIdNullAn) => (an() ? undefined : id);
/** I : un nom lisible à la place de la Kennung (AUS : `alt`, la valeur d'avant ; AN : « Baustelle X · Tag »). */
export const ortStattKennung = ({ baustelle, tag } = {}, alt, an = ohneIdNullAn) =>
  (an() ? [baustelle ? `Baustelle ${baustelle}` : "", tag || ""].filter(Boolean).join(" · ") : alt);

/** N : « Domaine: x von n Schichten geprüft » quand x = 0 → « nicht geprüft » (AUS : `alt`). */
export const geprueftZahl = (ja, alt, an = ohneIdNullAn) => (ja === 0 && an() ? "nicht geprüft" : alt);
/** N : Dokumentdeckung quand la LECTURE des Einsätze a échoué (ordre n°20 de COORD2 : « 0 von 2 bestimmbar » sur des Einsätze
 *  lus est un vrai compte et reste) ; AUS ou lecture réussie : `alt`. */
export const dokumentUngelesen = (ungelesen, alt, an = ohneIdNullAn) =>
  (ungelesen === true && an() ? { wert: "nicht gelesen", basis: "Einsätze nicht gelesen" } : alt);
/** N : « Posten offen: 0 » → « kein Posten offen » (AUS : `alt`). */
export const postenOffenText = (offen, alt, an = ohneIdNullAn) => (offen === 0 && an() ? "kein Posten offen" : alt);
/** N : Mein Zwilling, profil non lu et aucune tâche → le nombre de tâches propres n'est pas connu : « nicht gelesen »
 *  (AUS : `n0` tel quel, le résultat de nullStatt0). */
export const eigeneOhneProfil = (n0, { meine = [], aufgaben = 0 } = {}, an = ohneIdNullAn) =>
  (an() && !meine.length && !aufgaben && !n0.eigeneText ? { ...n0, eigeneText: "nicht gelesen" } : n0);
