// ============================================================
//  HOTFIX « TOUS VOIENT » (17.11.2026, ordre du propriétaire, décision de M6 à 12:00Z).
//  « Tous les profils doivent pouvoir VOIR les Anträge et le Postfach, mais chacun ne doit
//  pouvoir BEARBEITEN que ce qui lui revient. »
//  Clé `komm:alle_sehen` (carte read_from, AUS par défaut ; fiche docs/schalter/komm-alle-sehen.md).
//  Ce module est PUR : il dit quoi montrer. Il n'écrit rien, il n'ouvre aucun geste.
//
//  DÉCIDÉ (M6, types privés tranchés AVANT l'ouverture) :
//   · Anträge, lecture pour tous : `tausch` en entier ; `urlaub` en DATES SEULES (ni motif, ni pièce,
//     ni commentaire : liste blanche ci-dessous). `krank`, `vorschuss`, `gespraech`, `sonstige` (et
//     tout type inconnu) : les profils d'aujourd'hui seulement (vue « antr »).
//   · Postfach, lecture pour tous : les Abteilungen de POST_OFFEN. `lohn`, `verwaltung`, `chefin`
//     restent à leurs profils d'aujourd'hui.
//   · Tous les gestes restent au décideur / à l'Abteilung d'aujourd'hui (bouton retiré ou fil en
//     lecture seule, avec la raison). Serveur inchangé.
// ============================================================
import { chatAbteilungenFuer, CHAT_ABTEILUNGEN } from "../../chat/logic.js";
import { ALLE_SEHEN_SCHALTER, POST_OFFEN, chatAbteilungenLesen } from "../../chat/abteilungLesen.js";
export { ALLE_SEHEN_SCHALTER, POST_OFFEN };


/** Types d'Antrag ouverts en lecture à tous : "ganz" = la demande entière ; "daten" = liste blanche URLAUB_FELDER. */
export const ANTR_OFFEN = Object.freeze({ tausch: "ganz", urlaub: "daten" });
/** Urlaub, pour un profil qui n'est pas des siens : qui, quand, où en est la demande. Rien d'autre. */
export const URLAUB_FELDER = Object.freeze(["id", "typ", "status", "name", "maId", "von", "bis", "erstellt", "createdAt", "geloescht", "deletedAt"]);

/** Ce profil voit-il les Anträge AUJOURD'HUI (vue « antr ») ? Sans liste de vues : oui (le comportement d'avant). */
export const antraegeHeuteSichtbar = (ansichten) => !Array.isArray(ansichten) || ansichten.includes("antr");

const nurFelder = (a, felder) => { const o = {}; for (const k of felder) if (k in a) o[k] = a[k]; return o; };

/** Les Anträge qu'un profil SANS la vue « antr » lit sous la clé : ses propres demandes en entier
 *  (`istEigen`), les types ouverts selon ANTR_OFFEN, rien d'autre. Copies : le magasin n'est jamais touché. */
export function antraegeFuerAlle(antraege, istEigen = () => false) {
  if (!Array.isArray(antraege)) return antraege;
  const out = [];
  for (const a of antraege) {
    if (!a || typeof a !== "object") continue;
    let eigen;
    try { eigen = !!istEigen(a); } catch { eigen = false; }
    if (eigen) { out.push(a); continue; }
    const art = ANTR_OFFEN[a.typ];
    if (art === "ganz") out.push(a);
    else if (art === "daten") out.push(nurFelder(a, URLAUB_FELDER));
  }
  return out;
}

/** Les Abteilungen dont ce profil LIT le Postfach sous la clé : les siennes, plus POST_OFFEN (règle du chat, chat/abteilungLesen.js). */
export const postAbteilungenLesen = (drole) => chatAbteilungenLesen(drole, true).map((a) => a.id);

/** Ce profil RÉPOND-il dans ce fil d'Abteilung ? Les siennes seulement (règle d'aujourd'hui, chatAbteilungenFuer). */
export const postAbteilungEigene = (drole, abteilungId) => chatAbteilungenFuer(drole).some((a) => a.id === abteilungId);

/** La raison montrée à côté d'un fil qu'on lit sans pouvoir y répondre. */
export function postNurAnsichtGrund(abteilungId) {
  const a = CHAT_ABTEILUNGEN.find((x) => x.id === abteilungId);
  return "Nur Ansicht — antworten kann " + (a ? a.label : "die Abteilung");
}
