// ============================================================
//  R3638 · 01.11.2026 (NOTFALL Prod, #20) — LES DOCUMENTS SONT-ILS LUS FRAIS ?
//
//  LE FAIT. Un Mitarbeiter, en ligne, « An den LN-Manager zurück » : le toast
//  disait « Lokal erfasst, nicht bestätigt … sobald Netz da ist », et rien
//  n'arrivait chez le manager. MaDokument jugeait « en file ou à la porte »
//  sur `frischGelesen("state:dokumente")` seul — la version que `sGet` pose
//  quand il lit la clé ENTIÈRE. Or le Mitarbeiter ne la lit plus : ses
//  documents viennent des portes serveur (maKatalog.js : wahlkoepfe puis
//  ketten ; sous read_from["kvs:dokumente"] = tables, la fiche par
//  dokument_lesen). Cette version n'existait donc jamais : chaque geste du
//  document partait dans la file de l'appareil.
//
//  LA RÈGLE (L6 inchangée : sans lecture fraîche, on n'écrit pas) : est
//  fraîche la lecture KV de la clé (comme avant), OU la dernière lecture des
//  documents par les portes serveur quand elle a abouti, pour CE compte. Une
//  lecture serveur tombée efface la marque ; hors ligne, `gesteGehtInDieFile`
//  envoie toujours en file. La porte d'écriture ne change pas : elle relit sa
//  base elle-même (`lies()` puis CAS sur la version lue, KERN v2h).
//
//  Feuille légère : storage.js seulement (ni ablage.js, ni maKatalog.js — le
//  chunk de l'hôte du document n'emporte pas le catalogue).
//  Banc : src/__tests__/r3638/dokumente-frisch.test.jsx
// ============================================================
//
//  r363.8 · 01.11.2026 (Datenschutz, #20) — LA MARQUE NAÎT DE LA SEULE LECTURE
//  SERVEUR. Le Mitarbeiter ne lit plus la clé entière (Schalter e16_01 : la
//  ligne lui est cachée ; dokumentKetten.js) : une lecture KV de la clé ne
//  compte plus. Fraîche = la dernière lecture des documents par les portes
//  serveur a abouti pour CE compte (maKatalog, et la file `synchronisieren`
//  par dokumente_ketten_der_ids). Démo et poste seul : vrai, comme avant.
import { DEMO, istTeamModus, kontoAktuell } from "../storage.js";

let serverLesung = null;   // { konto } : la dernière lecture serveur des documents a abouti

/** Le lecteur serveur des documents dit si sa lecture a abouti (`true`) ou
 *  non (`false` : panne, porte absente, repli sur le catalogue). */
export function dokumenteServerGelesen(ok) {
  serverLesung = ok ? { konto: kontoAktuell() } : null;
}

/** Vrai quand les documents de cet onglet sont lus frais : lecture serveur
 *  aboutie pour le compte connecté (r363.8 : plus la lecture KV de la clé).
 *  Démo et poste seul : vrai. */
export function dokumenteFrisch() {
  if (DEMO || !istTeamModus()) return true;
  return !!serverLesung && serverLesung.konto === kontoAktuell();
}

/** Pour les bancs. */
export function _dokumenteFrischVergessen() { serverLesung = null; }
