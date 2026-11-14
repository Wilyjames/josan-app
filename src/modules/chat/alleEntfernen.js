// ============================================================
//  P3 P101 · part 1 (client), 14.11.2026 — LA DIRECTION RETIRE UN MESSAGE
//  ABUSIF DE « ALLE MITARBEITER ».
//
//  LA DÉCISION. M4 (12:12Z) a confirmé la part 1 du plan contre le verdict du
//  lot t2-droits, avec quatre conditions : clé AUS ; le retrait est un
//  MASQUAGE MARQUÉ (état + auteur + heure, au journal), JAMAIS un DELETE ;
//  réservé à la direction ; SQL par A.mig, client ici, quatre yeux par
//  a2-droits.
//
//  LE CONSTAT. Le fil « Alle Mitarbeiter » n'avait qu'UNE modération :
//  `team_alle_zurueckziehen(id)`, par laquelle l'AUTEUR retire SON message.
//  Côté écran, l'entrée « Für alle löschen » de KommTeam ne paraît que sur
//  `mein` : la direction n'avait aucun geste sur le message d'un autre.
//
//  LE SERVEUR (A.mig, migration 20261113433745, v2 aux quatre yeux) :
//    public.team_alle_entfernen(p_id text, p_grund text default null) → boolean
//      · interrupteur AUS → 42501 ; sans le droit sonder.vollzugriff → 42501 ;
//      · p_grund facultatif, 1-500 signes après btrim, sinon 22023 ; il va AU
//        JOURNAL seulement (team.alle.entfernt), jamais aux lecteurs ;
//      · le TEXTE RESTE EN BASE (preuve) ; aucun lecteur ne le rend plus
//        (text: null, zurueckgezogen: true — les lecteurs ne changent pas) ;
//      · true = la ligne vient d'être marquée ; false = id inconnue ou déjà
//        retirée par la direction (rejouable, pas de second journal).
//
//  CE MODULE EST LE MIROIR CLIENT DE CE CONTRAT, et rien de plus. Il ne décide
//  rien que le serveur ne décide : il empêche l'écran de PROMETTRE un geste
//  que le serveur refuserait, et de TAIRE un refus.
//  AUCUN NOM DE RÔLE ICI, ET AUCUNE COPIE DU STANDARD. `hatRecht(recht, profil)`
//  lit la matrice vivante (role_permissions) et, quand elle n'est pas encore
//  lue, le `standard` que le CATALOGUE de la maison porte déjà pour ce droit
//  (src/lib/rechteKatalog.js:85-87, « sonder.vollzugriff »). Mon premier jet
//  recopiait ce standard sous un nom (STANDARD = [...]) : une copie, pas une
//  source, et rollen-inventar-wache l'a refusée par commande. Retirer la copie
//  ne change AUCUN verdict — le banc le mesure, clause ⑧.
//  SOUS AUS (la clé est absente de read_from aujourd'hui) : le geste n'est pas
//  offert, l'écran ne change pas d'un signe.
//  Banc : src/__tests__/rappels-1114/p101-part1-alle-entfernen-leitung.test.js.
//  Fiche : docs/schalter/chat-alle-entfernen-leitung.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { hatRecht } from "../../lib/rechte.js";

export const ALLE_ENTFERNEN_SCHALTER = "chat:alle_entfernen_leitung";
/** Le droit que le serveur lit dans la matrice (public.hat_recht). */
export const ALLE_ENTFERNEN_RECHT = "sonder.vollzugriff";
/** La borne du motif, celle du serveur (sinon 22023). */
export const ALLE_ENTFERNEN_GRUND_MAX = 500;

/** L'interrupteur. AUS = la clé absente, ou illisible. */
export function alleEntfernenAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(ALLE_ENTFERNEN_SCHALTER) === true; } catch { return false; }
}

/** Ce profil peut-il retirer un message du fil Alle ? (Interrupteur ET droit.) */
export function darfAlleEntfernen(drole, opts) {
  if (!alleEntfernenAn(opts)) return false;
  const d = String(drole == null ? "" : drole).trim();
  if (!d) return false;
  return hatRecht(ALLE_ENTFERNEN_RECHT, d) === true;   // le standard vient du catalogue (rechteKatalog.js), jamais d'une copie ici
}

/** Le geste s'offre-t-il SUR CE message ? Le message d'un autre, pas encore retiré. */
export function entfernbar(n, { drole = null, an } = {}) {
  if (!n || typeof n !== "object" || !n.id) return false;
  if (n.mein === true || n.zurueckgezogen === true) return false;
  return darfAlleEntfernen(drole, an === undefined ? undefined : { an });
}

/** Le motif, tel qu'il part : `null` s'il n'y en a pas, ou le refus AVANT l'appel. */
export function entfernenGrund(roh) {
  const g = String(roh == null ? "" : roh).trim();
  if (!g) return { grund: null, fehler: "" };
  if (g.length > ALLE_ENTFERNEN_GRUND_MAX)
    return { grund: null, fehler: `Grund zu lang (höchstens ${ALLE_ENTFERNEN_GRUND_MAX} Zeichen)` };
  return { grund: g, fehler: "" };
}

/** Ce que l'écran dit des deux issues du serveur. */
export const entfernenErgebnisText = (ok) => (ok === true
  ? "Nachricht entfernt — der Text ist für niemanden mehr sichtbar."
  : "Nichts geändert: die Nachricht wurde schon entfernt, oder sie ist nicht mehr da.");

/** Ce que l'écran dit d'un refus. Le CODE du serveur est lu, jamais le texte seul :
 *  sans lui, 42501 et une panne de réseau se confondraient. */
export function entfernenFehlerText(e) {
  const code = (e && (e.code || e.errcode)) ? String(e.code || e.errcode) : "";
  if (code === "42501")
    return "Das darf nur die Leitung — und nur, wenn die Funktion eingeschaltet ist.";
  if (code === "22023")
    return `Grund zu lang (höchstens ${ALLE_ENTFERNEN_GRUND_MAX} Zeichen).`;
  return "Das hat nicht geklappt — bitte erneut versuchen.";
}
