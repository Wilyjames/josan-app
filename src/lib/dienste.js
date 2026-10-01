// ============================================================
//  §14.2 — LES MOTEURS TRANSVERSAUX.
//
//  Le concept en nomme dix. Le but n'est pas d'écrire dix fichiers : c'est
//  qu'il y ait UNE implémentation par préoccupation transversale, et qu'on
//  sache où elle est. Un « service » qui ne fait que ré-exporter est une
//  décoration ; ce qui compte, c'est qu'une seconde implémentation ne
//  puisse plus naître par ignorance de la première.
//
//  Ce fichier fait donc deux choses :
//   · il EXPOSE les quatre moteurs dont le runner de commandes se sert
//     lui-même (droits · Verlauf · notifications · invalidations) plus
//     celui des impacts ;
//   · il TIENT le registre des dix, avec pour chacun l'endroit exact où
//     la règle vit — y compris quand cet endroit est un module. Le
//     registre est lu par un banc : un moteur qui pointe vers un fichier
//     disparu fait échouer la suite.
//
//  Règle de robustesse, héritée de tout ce qui précède : ce qui vient
//  APRÈS l'écriture (trace, cloche, rafraîchissement) ne doit jamais
//  défaire un fait accompli. Une cloche muette n'annule pas une Schicht.
// ============================================================
import { darfSchreiben, DROLE_LABEL, SCHREIB_BEREICHE } from "./roles.js";
import { logEreignis, verlaufAkteur, zugriffVerweigert } from "./verlauf.js";
import { konsequenzen } from "./konsequenzen.js";
import { queryClient } from "../data/queryClient.js";
import { notificationsRepository } from "../modules/notifications/repository.js";

// ------------------------------------------------------------
//  ① Droits — permissionService
// ------------------------------------------------------------
export const rechteDienst = {
  /** Ce profil peut-il écrire dans ce domaine ? La liste des domaines et
   *  leurs profils vivent dans roles.js — un seul endroit, réglable. */
  darf: (bereich, drole, overrides) => darfSchreiben(bereich, drole, overrides),
  /** Le refus, en toutes lettres : qui a essayé, et où. Un « nicht erlaubt »
   *  nu oblige à deviner ce qu'il aurait fallu être.
   *
   *  05.09.2026 (S59) — ET LE REFUS SE TRACE. `porte` nomme l'endroit exact
   *  qui a refusé ; l'appelant qui ne le passe pas laisse le domaine parler
   *  seul, ce qui reste plus qu'un silence. La trace est POSÉE SANS ÊTRE
   *  ATTENDUE : cette garde est appelée en plein rendu d'écran comme au fond
   *  d'un repository, elle doit rester synchrone et ne jamais retarder le
   *  refus. `zugriffVerweigert` ne jette pas et dé-doublonne à la minute. */
  fehler(bereich, drole, overrides, porte = null) {
    if (darfSchreiben(bereich, drole, overrides)) return null;
    // 01.10.2026 · clause 310, constat ④ : le refus disait l'IDENTIFIANT
    // technique (« zeitbefund ») au lieu du nom de l'écran. Même règle que la
    // garde voisine (torwache.js) : le libellé de la matrice, l'identifiant
    // seulement en dernier recours.
    const nom = (SCHREIB_BEREICHE[bereich] && SCHREIB_BEREICHE[bereich].label) || bereich;
    const text = `${DROLE_LABEL[drole] || drole || "Dieses Profil"} darf im Bereich „${nom}“ nicht schreiben`;
    zugriffVerweigert({ domaene: bereich, porte: porte || `rechteDienst.fehler:${bereich}`,
      rolle: drole || null, grund: text });
    return text;
  },
};

// ------------------------------------------------------------
//  ⑤ Verlauf — verlaufService
// ------------------------------------------------------------
export const verlaufDienst = {
  /** Best-effort : une trace qui échoue ne défait pas un fait accompli. */
  async schreibe(eintrag) {
    if (!eintrag) return null;
    try { return await logEreignis(eintrag); }
    catch (e) { console.warn("[verlauf]", (eintrag && eintrag.aktion) || "?", e); return null; }
  },
  akteur: () => verlaufAkteur(),
};

// ------------------------------------------------------------
//  ⑥ Notifications — notificationService
// ------------------------------------------------------------
export const meldungsDienst = {
  async sende(meldung) {
    if (!meldung) return null;
    try { return await notificationsRepository.sende(meldung); }
    catch (e) { console.warn("[meldung] sende", (meldung && meldung.id) || "?", e); return null; }
  },
  /** §11.1 : le fait est réglé → la cloche part. Elle n'attend pas d'être lue. */
  async zurueckziehen(id) {
    if (!id) return null;
    try { return await notificationsRepository.zurueckziehen(id); }
    catch (e) { console.warn("[meldung] zurückziehen", id, e); return null; }
  },
};

// ------------------------------------------------------------
//  ⑦ Invalidations — le recalcul CIBLÉ du §14.4
// ------------------------------------------------------------
export const invalidierungsDienst = {
  /** `schluessel` : [["kraftstoff", schichtId], ["lohn", maId, monat]] —
   *  des clés ciblées, jamais un rafraîchissement global. Hors React
   *  (bancs, scripts), l'appel est simplement sans effet. */
  invalidiere(schluessel = []) {
    const liste = (schluessel || []).filter((k) => Array.isArray(k) && k.length);
    for (const queryKey of liste) {
      try { queryClient.invalidateQueries({ queryKey }); }
      catch { /* hors React */ }
    }
    return liste;
  },
};

// ------------------------------------------------------------
//  ④ Impacts — impactService
// ------------------------------------------------------------
export const wirkungsDienst = {
  /** §12.3 — « ce que ça a ENTRAÎNÉ », en une phrase lisible. Les gens
   *  d'abord : ce sont eux qui appellent le lendemain. */
  beschreibe: (was) => konsequenzen(was || {}),
};

// ------------------------------------------------------------
//  LE REGISTRE DES DIX (§14.2)
// ------------------------------------------------------------
/** Pour chacun : `wo` = le fichier où la règle vit RÉELLEMENT. Quand un
 *  moteur n'a pas encore de sujet dans cette application, on l'écrit —
 *  plutôt qu'une coquille vide qui laisserait croire le contraire. */
export const DIENSTE = [
  { name: "permissionService", hier: "rechteDienst", wo: "src/lib/roles.js" },
  { name: "verlaufService", hier: "verlaufDienst", wo: "src/lib/verlauf.js" },
  { name: "notificationService", hier: "meldungsDienst", wo: "src/modules/notifications/repository.js" },
  { name: "impactService", hier: "wirkungsDienst", wo: "src/lib/konsequenzen.js" },
  { name: "anomalyService", hier: null, wo: "src/modules/lohn/pruefassistent.js" },
  { name: "recommendationService", hier: null, wo: "src/lib/aktionen.js" },
  { name: "cascadeService", hier: null, wo: "src/modules/material/bestandslage.js" },
  { name: "costAllocationService", hier: null, wo: "src/modules/statistik/logic.js" },
  { name: "decisionTrackingService", hier: null, wo: "src/modules/statistik/entscheidungen.js" },
  { name: "legacyMigrationService", hier: null, wo: "src/modules/bestaetigung/logic.js" },
];
