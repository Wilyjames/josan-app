// ============================================================
//  Notifications — logique pure (PLAN-V2 §5, cloche unifiée).
//  Fonctions testables sans React : regroupement « Zu erledigen »
//  vs « Infos », tri par deadline, filtre de période, compteur
//  non-lu, temps relatifs et adaptation des Hinweise KV v1.
//
//  Forme d'une notification (superset de la table P2 `notifications`) :
//    { id, typ, prioritaet: 'info'|'wichtig'|'kritisch', titel, text,
//      created_at, gelesen_am, bestaetigt_am,
//      deadline (optionnel, démo/erinnerungen),
//      ziel (optionnel : { view, wi } côté Dispo · { tab } côté MA
//            · { route } quand un module v2 existera) }
// ============================================================
import { tt } from "../../i18n.js";
import { DISPO_ALLOW, ansichtenVon, startAnsicht } from "../../lib/roles.js";
import { montagVonWeekTag } from "../../lib/dates.js";
import { einNameAn, glockeOffen } from "../signale1216/einName1223.js";   // clé signale:ein_name_1223
import { stichtagAccuseKnopfAn } from "./stichtag.js";   // P100 b3-2 : l'accusé fabriqué par le compteur du 01.11
import { schichtZiele } from "./schichtGruppe.js";   // K11 ziel partiel (22.11) : les Schichten que l'hôte recevra, une par une
import { schalterAn } from "../../data/backendFlag.js";   // P100 m-S3b : l'interrupteur glocke:erinnerung_homonym_refus ; et ⑥ sim5-postfach (41) : l'interrupteur du repli sous nurAnsicht (POSTFACH_OHNE_ZIEL_SCHALTER, plus bas)
import { projektDerGlocke } from "../projekte/projektZiel1223.js";

export const PRIO_RANG = { kritisch: 0, wichtig: 1, info: 2 };

// ------------------------------------------------------------
//  n°344 — LE MOT `hoch` PORTE LE DEVOIR D'UN `wichtig` (Wortlaut 173,
//  réponse de Proprietaire à Q13 : branche (a)).
//
//  Mesuré à l'écran le 27.08 sur `index-YOTPyCnD.js`, cloche de
//  l'Administrator, période « Alle » : CINQ « Dokument ABGELAUFEN »
//  NON LUS étaient rangés dans « Infos » avec la classe `erledigt`,
//  pendant que leurs cadets « Dokument läuft ab » — écrits `wichtig`
//  PAR LA MÊME LIGNE DE CODE (`VerwaltungBereich` l.76) — formaient un
//  groupe de six dans « Zu erledigen ». Le plus grave ne demandait rien.
//
//  Le n°313 avait donné à `hoch` son HABIT (`prioKlasse` → `p-wichtig`)
//  et disait, à raison, qu'un habit n'est pas un rang : le DEVOIR est
//  resté ouvert jusqu'à ce que Proprietaire le tranche. C'est fait.
//
//  On traduit à la LECTURE, pas à la source : les producteurs continuent
//  d'écrire `hoch` (Wortlaut 173, « INCHANGÉ ») et le mot a désormais un
//  sens partout où la cloche juge. `normal` et `warnung` ne sont pas
//  touchés — ils ne sont pas décidés ici.
// ------------------------------------------------------------
export function prioNorm(p) {
  return p === "hoch" ? "wichtig" : p;
}

/** Routage strict par profil (Wortlaut 17.07, commit 4a23046) :
 *  une notification d'un domaine (Tankbelege→kraftstoff, LN→lnb,
 *  Lohn→lohn, …) porte `an:'dispo:<drole>'` et n'est délivrée QU'À
 *  ce profil — jamais en diffusion générale à tous les Dispo.
 *  `an:'dispo'` reste réservé au tronc commun (planning, urgences).
 *  Côté MA : 'ma:*' = tous les Mitarbeiter, 'ma:<id>' = ciblé.
 *  03.09.2026 (Q21) : cinquième forme, 'konto:<id>' — UN compte nommé, ni un
 *  service ni un salarié ; voir le bloc Q21 plus bas. */
// ------------------------------------------------------------
//  n°59 (11.08) — L'ADMINISTRATOR AVAIT UNE CLOCHE QUI NE POUVAIT PAS SONNER.
//
//  Mesuré en production : 13 profils sur 14 avaient un compteur, l'Administrator
//  aucun. Cause : `dispo:master` n'existe NULLE PART dans le code applicatif —
//  0 avis sur 142 lui étaient adressés, et aucune diffusion `an:'dispo'` non
//  plus. Sa cloche ne pouvait donc rien afficher, jamais.
//
//  Décision de Proprietaire (11.08) : l'Administrator VOIT TOUT. C'est cohérent avec
//  ce qu'il est déjà — le seul profil qui a accès à tous les écrans. On ne
//  l'adresse pas pour autant : aucun émetteur ne change, aucun autre profil ne
//  perd quoi que ce soit. C'est une règle de LECTURE, pas d'émission.
//
//  Ce qu'elle ne fait PAS : les avis des Mitarbeiter (`ma:*`, `ma:<id>`) restent
//  hors de sa cloche — ils appartiennent aux personnes, pas à la Disposition.
//  Et la lecture reste personnelle (n°54) : `nsVon` range l'état lu sous
//  `dispo:master`, donc lire ici ne marque rien comme lu chez l'Einsatzleitung.
// ------------------------------------------------------------
export const SIEHT_ALLE_DISPO = "master";

/** Vrai si `an` vise un profil Dispo QUI EXISTE (tronc commun ou domaine ciblé).
 *
 *  Le rôle est vérifié contre `DISPO_ALLOW` — et c'est délibéré : un avis
 *  adressé à `dispo:GibtEsNicht` est une faute de l'émetteur. Il ne doit
 *  atterrir chez PERSONNE, pas même chez l'Administrator. Sans ce contrôle,
 *  la règle du n°59 aurait transformé sa cloche en dépotoir des adresses
 *  fautives, et le garde-fou « une notification adressée à personne ne prétend
 *  pas être livrée » (szenario 15F ④) serait tombé. */
export function istDispoZiel(an) {
  const a = String(an || "");
  if (a === "dispo") return true;
  if (!a.startsWith("dispo:")) return false;
  return Object.prototype.hasOwnProperty.call(DISPO_ALLOW, a.slice(6));
}

// ------------------------------------------------------------
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q21) : LA CLOCHE SAIT VISER UN COMPTE.
//
//  LE FAIT MESURÉ, épinglé le 03.09 par le banc R06/A12 (preuve ③) :
//  « `passtZuWho` ne connaît que 'dispo', 'dispo:<drole>', 'ma:*' et
//  'ma:<id>' ; un compte Dispo n'a pas d'adresse à lui ». Conséquence
//  chiffrée par le même banc : prévenir la personne à qui l'on vient de
//  retirer le profil `lohn` par `an:'dispo:lohn'` préviendrait les 1..n
//  AUTRES porteurs du profil, plus l'Administrator (SIEHT_ALLE_DISPO) —
//  et la seule intéressée ne serait qu'une destinataire parmi d'autres.
//
//  LA CINQUIÈME FORME : `konto:<id>`, où `<id>` est l'identifiant du
//  COMPTE — celui que `saveRollen` manipule (`profiles.id`). Elle vit à
//  côté des quatre autres et n'en change aucune.
//
//  DEUX LECTURES PRUDENTES, écrites ici parce qu'elles n'étaient pas
//  tranchées mot pour mot :
//   (a) L'ADMINISTRATOR NE LA REÇOIT PAS. La règle du n°59 — « l'Admin
//       voit tout » — porte sur les adresses de la DISPOSITION
//       (istDispoZiel). `konto:<id>` est personnelle comme `ma:<id>`, que
//       sa cloche ne reçoit déjà pas (« ils appartiennent aux personnes,
//       pas à la Disposition »). On étend la règle de la personne, pas
//       celle du service : rien n'entre chez lui, donc rien n'en sort —
//       aucun profil ne perd un avis qu'il recevait hier.
//   (b) LE DESTINATAIRE SE RECONNAÎT PAR `who.kontoId`, champ NOUVEAU et
//       OPTIONNEL. Sans lui, `konto:<id>` n'atteint personne — jamais un
//       « à peu près ». Aucun `who` d'aujourd'hui ne le porte : aucune
//       cloche existante ne bouge d'un iota.
// ------------------------------------------------------------
export const KONTO_PRAEFIX = "konto:";

/** Vrai si `an` vise UN compte nommé (`konto:<id>`, identifiant non vide). */
export function istKontoZiel(an) {
  const a = String(an || "");
  return a.startsWith(KONTO_PRAEFIX) && a.length > KONTO_PRAEFIX.length;
}

/** L'adresse de cloche d'un compte — une seule autorité pour la fabriquer. */
export const kontoAdresse = (kontoId) => KONTO_PRAEFIX + String(kontoId || "");

export function passtZuWho(n, who) {
  if (!n || !who) return false;
  // Q21 — l'adresse personnelle passe AVANT les deux régimes de service : elle
  // ne se lit ni comme un profil Dispo ni comme un Mitarbeiter, et seul le
  // compte NOMMÉ la reçoit (lecture (a) ci-dessus).
  if (istKontoZiel(n.an)) return !!who.kontoId && n.an === kontoAdresse(who.kontoId);
  if (who.art === "dispo") {
    if (who.drole === SIEHT_ALLE_DISPO) return istDispoZiel(n.an);
    return n.an === "dispo" || n.an === "dispo:" + (who.drole || "");
  }
  return n.an === "ma:*" || n.an === "ma:" + who.id;
}

/** Ordre de repli d'un clic Dispo quand la vue cible n'est pas autorisée :
 *  on cherche d'abord un écran de coûts/stats, puis le plan, puis le cockpit.
 *  (STATS_BASE garantit que tout profil Dispo possède au moins plan/monat.) */
// A5 (23.12) : des noms de vue écrits par des cloches du SERVEUR qui ne sont l'écran de personne — les lignes déjà en base en profitent.
//  · kraftstoff (20261214160000, Lexoffice) : l'écran s'appelle « fuel » ; · notifications (20261216300000, Sammelmeldung) : ce qui attend, « Meine Aufgaben ».
export const BRETT_ZIEL = "brett";
//  Et deux vues que leur destinataire n'a pas au menu : · dokumente (« Pflichtdokument geprüft — Planbarkeit neu bewertet », à Einsatzleitung et Lohn) : le Plan ;
//  · diagnose (alarme KV-Spiegel, 20261113433230, à la Geschäftsführung) : « Verlauf », comme ses autres incidents de données (lib/backup.js). Le menu est lu, jamais changé.
//  · dispo (« Check-in fehlt », 20261214140100, à l'Einsatzleitung) : la Durchführung, où se lit qui est « vor Ort » (C2-EINSTELLEN K2).
const ZIEL_ERSATZ = Object.freeze({ kraftstoff: ["fuel"], notifications: ["todos"], dokumente: ["plan"], diagnose: ["verlauf"], dispo: ["durchfuehrung"] });
/** L'écran voisin d'une vue que le menu n'a pas, ou null. */
export const zielErsatz = (view, menu) => (ZIEL_ERSATZ[view] || []).find((v) => menu.includes(v)) || null;
const ZIEL_FALLBACK = ["finanzen", "monat", "bilanz", "quartal", "plan", "cockpit"];

/** La vue cible d'une notification est-elle ouvrable par ce destinataire ?
 *  Côté MA (ziel.tab) : toujours (tous les onglets sont accessibles).
 *  Côté Dispo (ziel.view) : la vue doit figurer dans son allow (roles.js).
 *  Sans cible (ni view ni tab) : rien à ouvrir → pas de clic mort possible. */
export function zielErreichbar(n, who) {
  if (!n || !who) return false;
  if (who.art !== "dispo") return true;
  const z = n.ziel;
  if (!z || !z.view) return true;
  // Q21 (03.09) — L'ÉCRAN DE SON PROPRE COMPTE EST TOUJOURS OUVRABLE. Un avis
  // adressé `konto:<id>` et pointant sur `konto` va chez la personne, sur SA
  // page : personne n'est jamais enfermé dehors de son propre compte. C'est
  // déjà le repli déclaré de la maison (`startAnsicht` rend "konto" quand le
  // profil est inconnu) ; on le dit ici plutôt que de le laisser au hasard des
  // listes — sans cette ligne, un compte dont le profil ne figure pas dans la
  // matrice (Q06/Q41 : allow = []) verrait sa page jugée « inatteignable ».
  // Bornée à la vue `konto` : une adresse personnelle n'ouvre pas pour autant
  // les écrans que le profil n'a pas.
  if (istKontoZiel(n.an) && z.view === "konto") return true;
  // Q06/Q41 (03.09) : un profil que la matrice ignore n hérite plus du menu du
  // Master — sans droits déclarés, la cloche ne lui ouvre rien.
  return ansichtenVon(who.drole).includes(z.view);   // W4 · 27.10.2026
}

/** A5 — livraison stricte : le destinataire matche `an` ET la notif le concerne.
 *  Deux régimes complémentaires (Wortlaut 17.07) :
 *   - TRONC COMMUN (an:'dispo') : broadcast → livré UNIQUEMENT aux profils qui
 *     peuvent ouvrir sa cible. Une notif « antrag/stamm/finanzen » ne concerne
 *     pas Kraftstoff/Material/LN → elle ne leur est plus diffusée (fin des
 *     clics morts issus du tronc commun).
 *   - DOMAINE CIBLÉ (an:'dispo:<drole>') : ciblage explicite → toujours livré,
 *     même si l'écran naturel n'est pas le sien (ex. Kraftstoff-Freigabe
 *     überwacht par le Statistiker). Le clic est alors routé par sicheresZiel
 *     vers un écran autorisé — jamais de no-op.
 *   - COMPTE NOMMÉ (an:'konto:<id>', Q21) : troisième régime, le plus étroit —
 *     ciblage explicite d'UNE personne, donc toujours livré. La fenêtre de
 *     livraison ne peut pas être ce qui fait taire un avis qu'on a pris la
 *     peine d'adresser à quelqu'un en propre. */
/** 06.11.2026 · Dispo-Team, Erinnerung : eine Glocke mit `sichtbarAb` in der
 *  Zukunft bleibt aus der Glocke, bis ihre Zeit kommt (Spalte sichtbar_ab,
 *  Migration 20261106140000 ; im Magasin und in `daten` heißt sie sichtbarAb). */
export function nochGeplant(n, jetzt = Date.now()) {
  const roh = n && (n.sichtbarAb || n.sichtbar_ab || (n.daten && n.daten.sichtbarAb));
  const t = roh ? Date.parse(roh) : NaN;
  return Number.isFinite(t) && t > jetzt;
}

export function wirdGeliefert(n, who) {
  if (!passtZuWho(n, who)) return false;
  // Q21 (03.09) : ciblage par compte = livraison garantie, comme dispo:<drole>.
  if (istKontoZiel(n && n.an)) return true;
  if (who && who.art === "dispo" && n && n.an === "dispo") return zielErreichbar(n, who) && !(DISPO_AUFGABE_TYPEN.includes(n.typ) && DISPO_AUFGABEN_OHNE_EMPFAENGER.includes(who.drole));
  return true;
} /** audit 10.11 Écrans m10 — DÉCISION A : la cloche de la Lohnbuchhaltung ne montre pas les tâches de la Disposition (Schicht unbesetzt, Ersatz prüfen, Bestätigungen, WhatsApp-Rückmeldung, Plan-Import) que le tronc commun diffuse. Filtre d'AFFICHAGE : aucun droit retiré, l'émetteur ne change pas, le profil garde l'écran. */ export const DISPO_AUFGABE_TYPEN = Object.freeze(["schicht_kritisch", "bestaetigung_offen", "antrag_krank", "whatsapp_rueckmeldung", "plan_import"]); export const DISPO_AUFGABEN_OHNE_EMPFAENGER = Object.freeze(["lohn"]);

/** A5 — cible de clic garantie ouvrable : renvoie le `ziel` tel quel si la vue
 *  est autorisée, sinon un `ziel` replié sur un écran autorisé (jamais null si
 *  le profil possède au moins une vue). Côté MA : `ziel` inchangé. */
export function sicheresZiel(n, who) {
  const z = (n && n.ziel) || null;
  if (!z || !who || who.art !== "dispo") return z;
  if (!z.view) return z;
  if (z.view === "projekte" && !z.projektId) { const p = projektDerGlocke(n); if (p) return sicheresZiel({ ...n, ziel: { ...z, projektId: p } }, who); }   // 23.12.2026 : une cloche LV ouvre SON projet
  // Q21 (03.09) : un avis personnel qui envoie chez soi ne se replie JAMAIS
  // ailleurs. Sans cette ligne, un compte au profil inconnu (allow = []) verrait
  // « Recht geändert » le renvoyer sur un écran sans rapport — l'app lui cacherait
  // la page même où le changement se lit. Même borne qu'à `zielErreichbar` :
  // seule la vue `konto` est concernée.
  if (istKontoZiel(n && n.an) && z.view === "konto") return z;
  // Q06/Q41 (03.09) : plus de repli sur le menu du Master pour un profil inconnu.
  // A5 (23.12) : le menu RÉEL de la personne quand l'écran le donne (`who.menu`, sitzung.menu) — il porte des vues qui ne sont
  // pas dans la matrice (Tagesbericht, Tagesberichte Team, Zwilling). Jugées sur la matrice seule, leurs cloches ouvraient « Finanzen »
  // ou « Monat ». Aucun droit ne bouge : `go` reste le juge et refuse une vue hors du menu.
  const allow = Array.isArray(who.menu) && who.menu.length ? who.menu : ansichtenVon(who.drole);   // W4 · 27.10.2026
  // A5 : un avis du Schwarzes Brett nomme le Brett (KommTeam, fokusKonvId) ; avant : la liste des non-lus de Team.
  if (allow.includes(z.view)) return z.view === "msgs" && !z.konvId && /^anschlag(_|$)/.test(String(n.typ || "")) ? { ...z, konvId: BRETT_ZIEL } : z;
  const ersatz = zielErsatz(z.view, allow);
  if (ersatz) return { ...z, view: ersatz };
  // n°156 : dernier recours = l'accueil DÉCLARÉ du profil (startAnsicht), plus
  // la première entrée d'une liste. STATS_BASE rend ce recours quasi théorique ;
  // le jour où il sert, il envoie chez soi, pas chez le voisin.
  const fallback = ZIEL_FALLBACK.find((v) => allow.includes(v)) || startAnsicht(who.drole) || null;
  return fallback ? { ...z, view: fallback } : null;
}

/** « À traiter » : kritisch tant que l'accusé bestaetigt_am manque (§5),
 *  wichtig tant que non lue. Les 'info' ne bloquent jamais. */
export function istOffen(n) {
  if (!n) return false;
  const p = prioNorm(n.prioritaet); if (einNameAn()) return glockeOffen(n, p); // n°344 : `hoch` est entendu comme `wichtig` · clé signale:ein_name_1223 : réglé = réglé dans les données
  if (p === "kritisch") return !n.bestaetigt_am;
  if (p === "wichtig") return !n.gelesen_am;
  return false;
}

/** Tri de « Zu erledigen » : deadline la plus proche d'abord (sans deadline
 *  en dernier), puis priorité (kritisch avant wichtig), puis plus récent. */
export function vergleicheZuErledigen(a, b) {
  const da = a.deadline || null, db = b.deadline || null;
  if (da && db && da !== db) return da < db ? -1 : 1;
  if (da && !db) return -1;
  if (!da && db) return 1;
  // n°344 : `hoch` se range comme `wichtig`, plus jamais après `info`.
  const pa = PRIO_RANG[prioNorm(a.prioritaet)] ?? 9, pb = PRIO_RANG[prioNorm(b.prioritaet)] ?? 9;
  if (pa !== pb) return pa - pb;
  return String(b.created_at || "").localeCompare(String(a.created_at || ""));
}

/** Regroupe la liste en { zuErledigen, infos } — sections de la cloche (§5). */
export function gruppiere(list) {
  const zuErledigen = [], infos = [];
  for (const n of list || []) (istOffen(n) ? zuErledigen : infos).push(n);
  zuErledigen.sort(vergleicheZuErledigen);
  infos.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return { zuErledigen, infos };
}

// ------------------------------------------------------------
//  REFINEMENT #11 — Notifications DYNAMIQUES : registre typ → Handlungen.
//  Au clic, une notification ne se contente plus de naviguer : elle PROPOSE
//  la ou les actions contextuelles et les laisse EXÉCUTER directement — surtout
//  côté Mitarbeiter (Wortlaut 18.07, l.48 « ca doit proposer un handlung, un
//  rappel, ecrire au concerner … », l.58 « proposer une action a faire »,
//  l.122 « il doit pouvoir cliquer et faire l'action proposée »).
//
//  Forme d'une Handlung : { key, label, kind, prim?, ziel? }
//    kind 'bestaetigen' → accusé / confirmation INLINE (repo.bestaetigen) : la
//                         notif passe « erledigt », on reste dans la cloche.
//    kind 'ablehnen'    → refus INLINE (repo.ablehnen) : erledigt, reste cloche.
//    kind 'snooze'      → « Erinnerung » : repousse la notif (repo.erinnern).
//    kind 'nav'         → ouvre l'écran pré-positionné (ziel) puis ferme la
//                         cloche (Korrigieren LN, Tankbeleg hochladen, relance …).
// ------------------------------------------------------------
// 477 : `antworten` — la réponse écrite DANS la cloche (relais de l'Assistant,
// SMART §7.3). La porte `relaisAntworten` existait et AUCUN écran ne
// l'appelait : celui qui recevait la question ne pouvait que l'ouvrir.
export const AKTION_KINDS = ["bestaetigen", "ablehnen", "snooze", "nav", "antworten"];

const AKTIONEN_REGISTRY = {
  // ---- Mitarbeiter (le cœur de la demande : agir sans quitter la cloche) ----
  schicht_zuweisung: [
    { key: "best", label: "Bestätigen", kind: "bestaetigen", prim: true },
    { key: "ab", label: "Ablehnen", kind: "ablehnen" },
  ],
  schicht_aenderung: [
    { key: "best", label: "Neu bestätigen", kind: "bestaetigen", prim: true },
    { key: "ab", label: "Ablehnen", kind: "ablehnen" },
  ],
  ln_abgelehnt: [
    { key: "korr", label: "Korrigieren & neu hochladen", kind: "nav", prim: true,
      ziel: { tab: "antr", bereich: "ln" } },
  ],
  beleg_fehlt: [
    { key: "up", label: "Tankbeleg hochladen", kind: "nav", prim: true,
      ziel: { tab: "antr", bereich: "kraftstoff" } },
  ],
  baustelle_storniert: [
    { key: "ok", label: "Zur Kenntnis", kind: "bestaetigen", prim: true },
  ],
  // ---- Disposition (« un rappel / écrire au concerné » — Wortlaut l.48) ----
  bestaetigung_offen: [
    { key: "relance", label: "Erinnerung senden", kind: "nav", prim: true, ziel: { view: "unbest" } },
  ],
  tankbeleg_fehlt: [
    { key: "erinnern", label: "Mitarbeiter erinnern", kind: "nav", prim: true, ziel: { view: "fuel" } },
  ],
  nachricht: [
    { key: "antw", label: "Antworten", kind: "nav", prim: true, ziel: { view: "msgs" } },
  ],
  // 477 — la question relayée par l'Assistant se répond ici ; la réponse
  // (même type, porteuse de `ref.relais`) n'offre pas ce geste (aktionenFuer).
  assistent_relais: [
    { key: "antw", label: "Antworten", kind: "antworten", prim: true },
  ], tagesbericht_rueckmeldung: [{ key: "open", label: "Im Tagesbericht lesen", kind: "nav", prim: true }], tagesbericht_antwort: [{ key: "open", label: "Antwort lesen", kind: "nav", prim: true }], tagesbericht_braucht_gf: [{ key: "open", label: "Offene Punkte", kind: "nav", prim: true }], tagesbericht_weitergabe: [{ key: "open", label: "Annehmen oder ablehnen", kind: "nav", prim: true }], tagesbericht_weitergabe_entschieden: [{ key: "open", label: "Öffnen", kind: "nav", prim: true }],
};

// ============================================================
//  n°191 — UNE DEMANDE DE CONFIRMATION A UNE DATE DE PÉREMPTION.
//
//  Mesuré en production (TEST 26) : sur une Schicht du 06.08 déjà passée ET
//  marquée « NICHT DURCHGEFÜHRT », la notification « Neue Schicht zugewiesen —
//  bitte bestätigen » gardait son bouton `✓ Bestätigen` actif et comptait dans
//  « ZU ERLEDIGEN ». Le clic ne produisait RIEN — Verlauf à 381 entrées avant
//  comme après. L'app refusait donc bien la confirmation tardive, mais EN
//  SILENCE, derrière un bouton d'apparence active : une tâche que le
//  Mitarbeiter ne pouvait jamais finir.
//
//  La règle existait déjà, à deux endroits : la carte du plan retire ses
//  boutons sur une Schicht qui ne compte plus, et `relanceStufe` rend
//  `stufe:"keine"` dès que `stundenBisStart < 0`, avec la phrase exacte que
//  l'écran `Bestätigungen` montre au planificateur. Personne ne l'appliquait
//  à la boîte du Mitarbeiter — deux lecteurs du même fait, un seul servi.
//
//  DÉCISION : on GARDE la notification et son texte, on retire les seules
//  actions devenues impossibles. C'est ce que fait la maison partout ailleurs
//  pour le PASSÉ (le plan garde la Schicht et retire ses boutons ;
//  `Bestätigungen` garde la personne et explique). Retirer la notification
//  entière est réservé à l'ANNULATION (`VERALTET_BEI_STORNO`) : une Schicht
//  annulée n'a plus lieu d'être, une Schicht passée a bel et bien existé.
//  « nommer ≠ condamner » : on n'efface pas l'histoire, on désarme le geste.
// ============================================================
/** Types dont l'action porte une échéance : ils demandent de se prononcer
 *  AVANT la Schicht. Passé le jour, se prononcer n'a plus de sens. */
export const FRIST_TYPEN = ["schicht_zuweisung", "schicht_aenderung"];
/** Kinds d'action qui n'ont plus d'objet une fois le jour révolu. */
const VERFALLENE_KINDS = ["bestaetigen", "ablehnen"];

/** Le jour visé par la notification est-il RÉVOLU ?
 *  Faux si le type n'a pas d'échéance, si le ciblage ne porte pas de jour, ou
 *  si le weekTag est illisible — on ne désarme jamais sur une supposition.
 *  Le jour MÊME reste ouvert : la Schicht peut commencer plus tard. */
export function schichtVergangen(n, now = new Date()) {
  if (!n || !FRIST_TYPEN.includes(n.typ)) return false;
  const z = n.ziel || {};
  const mo = montagVonWeekTag(z.weekTag);
  // ------------------------------------------------------------
  //  BUGS-947 S180-8 — `Number(null)` ET `Number("")` VALENT ZERO, ET ZERO
  //  EST UN LUNDI.
  //
  //  La garde juste au-dessous veut dire « sans jour lisible, on ne desarme
  //  rien » (l'en-tete : « on ne desarme jamais sur une supposition »). Elle
  //  le tenait pour `undefined` (`NaN`, refuse) et pour un mot (`NaN` aussi),
  //  mais pas pour `null`, `""` ni `false` : `Number` les rend tous ZERO, un
  //  entier dans [0..6] — le LUNDI de la semaine. Un avis dont le ciblage ne
  //  porte pas de jour perdait donc ses boutons Bestaetigen/Ablehnen des le
  //  mardi, comme si la Schicht avait eu lieu lundi.
  //  On nomme les trois formes vides AVANT la conversion : ce qui n'est pas un
  //  jour n'en devient pas un en passant par `Number`.
  // ------------------------------------------------------------
  const tag = (z.tag === null || z.tag === "" || typeof z.tag === "boolean")
    ? NaN : Number(z.tag);
  if (!mo || !Number.isInteger(tag) || tag < 0 || tag > 6) return false;
  const d = new Date(mo); d.setDate(d.getDate() + tag); d.setHours(0, 0, 0, 0);
  const heute = new Date(now); heute.setHours(0, 0, 0, 0);
  return d < heute;
}

/** Handlungen contextuelles d'une notification, dans l'ordre d'affichage.
 *  Règles transverses appliquées après le registre :
 *   - repli « Öffnen » quand aucune action spécifique mais une cible existe
 *     (jamais de notif sans au moins une action tant qu'elle a un ziel) ;
 *   - §5 : une notif kritisch non accusée porte TOUJOURS un accusé (bestaetigen)
 *     — l'accusé de lecture obligatoire n'est jamais perdu ;
 *   - « Erinnerung » (snooze/repousse) sur toute notif encore à traiter ou non lue ;
 *   - n°191 : les actions à échéance tombent quand le jour est révolu. */
/** K3-FIX-BEISEITE · 29.10.2026 — « Erinnerung » setzt die Frist AUF dem Eintrag (state:notifv2, `kv.erinnern`). Ein Mitarbeiter ändert dort nur seine eigenen (an ma:<id>, 20261027035900) : auf einem Rundruf (ma:*) oder einer Konto-Glocke sagte der Server 42501, und die Eingabe ging in den Papierkorb (Prod 28.10 14:14). Die Kopie, nie der Speicher, trägt `nichtErinnerbar` ; ohne Betrachter oder für die Disposition bleibt die Liste DIESELBE. */ export function erinnerungMarkieren(liste, who) { if (!Array.isArray(liste) || !who || who.art === "dispo") return liste; const eigen = "ma:" + String(who.id || ""); return liste.map((n) => (n && n.an !== eigen ? { ...n, nichtErinnerbar: true } : n)); } export function aktionenFuer(n, opts) {
  if (!n) return [];
  let out = registerAktionen(n, opts);   // K11.8/K11.7 · 30.10.2026 : le registre suit le DESTINATAIRE et la CIBLE (registerTyp, registerAktionen, fin de fichier)
  // 477 : on ne répond qu'à une QUESTION — ni à une réponse (`ref.relais`),
  // ni à une question dont on ignore l'auteur (rien où renvoyer la réponse).
  if (out.some((a) => a.kind === "antworten") && ((n.ref && n.ref.relais) || !n.von))
    out = out.filter((a) => a.kind !== "antworten");
  // Le jour est révolu : le geste tombe, le message reste. Placé AVANT les
  // règles transverses pour que le repli « Öffnen » puisse encore s'appliquer
  // (on désarme, on n'enferme pas) et que l'accusé §5 d'une notif kritisch
  // reste garanti — accuser réception n'est pas confirmer une Schicht.
  if (schichtVergangen(n, (opts && opts.now) || new Date()))
    out = out.filter((a) => !VERFALLENE_KINDS.includes(a.kind));
  if (!out.length && n.ziel && (n.ziel.view || n.ziel.tab))
    out.push({ key: "open", label: "Öffnen", kind: "nav", prim: true, ziel: n.ziel });
  // P100 b3-2 (14.11.2026) : un accusé posé par le COMPTEUR du 01.11 (stichtag.js,
  // `stichtagAccuse`) n'a été donné par personne. Sous EIN, il ne vole plus l'accusé
  // §5 d'une kritisch ; le chiffre, lui, ne bouge pas (istOffen lit toujours
  // bestaetigt_am). Sous AUS : la ligne d'aujourd'hui, mot pour mot.
  const accuseFehlt = !n.bestaetigt_am
    || (!!n.stichtagAccuse && stichtagAccuseKnopfAn(opts && "stichtagAccuse" in opts ? { an: opts.stichtagAccuse } : undefined));
  if (n.prioritaet === "kritisch" && accuseFehlt && !out.some((a) => a.kind === "bestaetigen"))
    out.unshift({ key: "ack", label: "Zur Kenntnis genommen", kind: "bestaetigen", prim: true });
  if ((istOffen(n) || !n.gelesen_am) && !n.nichtErinnerbar && !String(n.id || "").startsWith("hinweis:") && !out.some((a) => a.kind === "snooze"))   // K3-FIX-BEISEITE 29.10 : `nichtErinnerbar` (erinnerungMarkieren, unten) — keine Frist auf einem fremden Eintrag
    out.push({ key: "snooze", label: "Erinnerung", kind: "snooze" });
  // ------------------------------------------------------------
  //  24.10.2026 — CONSULTATION PURE : ON N'OFFRE PAS CE QU'ON INTERDIT.
  //
  //  `nurAnsicht` est posé par la LECTURE d'un Postfach étranger
  //  (notifications/postfach.js) sur la copie qu'elle rend — jamais sur un
  //  avis du magasin, jamais écrit nulle part. Il dit : cet avis appartient à
  //  quelqu'un d'autre, on le regarde.
  //
  //  Pourquoi ici et pas au seul clic : la barrière d'écriture du panneau
  //  (NotificationBell, `if (!quittiert) return;`) suffirait à ce que rien ne
  //  s'écrive, mais elle laisserait les boutons PEINTS. Or `aktionenFuer`
  //  pousse un « ⏰ Erinnerung » sur tout avis non lu, et `gelesen_am` est ici
  //  l'état lu du PROPRIÉTAIRE : l'Administrator qui ouvre la boîte de Dorian
  //  verrait un geste offert sur chaque avis que Dorian n'a pas encore lu. La
  //  doctrine de la maison est « sans handler, pas de bouton » (n°302, R6) —
  //  un bouton qui ne peut rien faire est un mensonge d'écran.
  //
  //  `nav` reste : OUVRIR un écran est une lecture. Et si le repli « Öffnen »
  //  n'a pas été posé plus haut (il ne l'est que sur une liste vide), on le
  //  pose ici — on désarme, on n'enferme pas.
  // ------------------------------------------------------------
  if (n.nurAnsicht) {
    //  14.11.2026 (décision M4, couloir RAPPELS) — le « Im Plan öffnen » de
    //  REMPLACEMENT ne survit pas à la consultation. Il n'est pas la cible de
    //  l'avis : c'est le REPLI posé plus haut parce que l'avis n'a AUCUN ziel
    //  (SCHICHT_OHNE_ZIEL, fin de fichier), et son seul emploi est « va dans
    //  le plan DONNER la Bestätigung » — un geste d'écriture. Dans la boîte
    //  d'un autre, ce geste est précisément celui qu'on interdit : le bouton
    //  mènerait à un écran où le lecteur ne peut rien faire pour cet avis. On
    //  n'enferme personne pour autant : un avis qui porte SA cible garde son
    //  ouverture (cas juste en dessous, et le banc sim5-postfach-profile).
    const ersatzWeg = ohneZielKeinPlanAn(opts);   // AUS = l'écran d'hier, le repli reste
    const nav = out.filter((a) => a.kind === "nav" && !(ersatzWeg && istErsatzNav(n, a, opts)));
    if (nav.length) return nav;
    return !zielTeilOhneSchicht(n, opts) && n.ziel && (n.ziel.view || n.ziel.tab)   // K11 ziel partiel (22.11) : sous AN, un ziel sans block/tag se lit comme l'absence de ziel ; AUS : toujours faux
      ? [{ key: "open", label: "Öffnen", kind: "nav", prim: true, ziel: n.ziel }] : [];
  }
  return out;
}

/** Filtre Tag/Woche/Monat/alle sur created_at.
 *  'tag' = même jour calendaire ; 'woche' = 7 derniers jours glissants ;
 *  'monat' = 31 derniers jours glissants ; 'alle' (défaut) = tout. */
export function filterePeriode(list, periode, now = new Date()) {
  const L = list || [];
  if (!periode || periode === "alle") return L;
  const t = now instanceof Date ? now : new Date(now);
  return L.filter((n) => {
    if (!n.created_at) return true; // sans date : jamais masquée (Hinweis KV)
    const d = new Date(n.created_at);
    if (isNaN(d)) return true;
    if (periode === "tag") return d.toDateString() === t.toDateString();
    const alterMs = t - d;
    if (periode === "woche") return alterMs <= 7 * 86400000;
    if (periode === "monat") return alterMs <= 31 * 86400000;
    return true;
  });
}

/** Badge de la cloche : non-lues + kritisch sans accusé. */
export function zaehleUngelesen(list) {
  return (list || []).filter(
    (n) => !n.gelesen_am || (n.prioritaet === "kritisch" && !n.bestaetigt_am)
  ).length;
}

/** Q32 — « le badge compte ce que son propre panneau cache » (02.09.2026,
 *  agents ; Proprietaire tranche : bug franc, on répare). La fenêtre de période
 *  range l'HISTOIRE ; elle n'a pas le droit de cacher ce que la cloche
 *  promet ENCORE. On rend donc la liste filtrée AUGMENTÉE des cloches que le
 *  badge compte et que la fenêtre a laissées dehors — un Baustellen-Hinweis
 *  daté du lundi de sa semaine (`hinweiseZuNotifications`) sort des sept
 *  jours dès la deuxième semaine, et le panneau écrivait « Keine
 *  Benachrichtigungen » pendant que la cloche affichait « 1 ». Le même
 *  compte au panneau et au badge, quelle que soit la période choisie.
 *  Ce qu'il faut rattraper n'est PAS recopié ici : on demande son compte au
 *  badge lui-même (`zaehleUngelesen`, l'unique autorité de cette règle) —
 *  deux copies de « ce que la cloche promet » finiraient par diverger, et
 *  c'est exactement la divergence qu'on répare. */
export function ergaenzeOffene(gefiltert, alle) {
  const drin = new Set((gefiltert || []).map((n) => n && n.id));
  const draussen = (alle || []).filter(
    (n) => n && !drin.has(n.id) && zaehleUngelesen([n]) === 1);
  return draussen.length ? [...(gefiltert || []), ...draussen] : (gefiltert || []);
}

/** Temps relatif compact : « Jetzt », « 5 Min. », « 3 Std. », « 2 Tg. », « 12.07. » */
export function relZeit(ts, now = new Date()) {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d)) return "";
  const t = now instanceof Date ? now : new Date(now);
  const s = Math.max(0, (t - d) / 1000);
  if (s < 60) return tt("Jetzt");
  if (s < 3600) return `${Math.floor(s / 60)} Min.`;
  if (s < 86400) return `${Math.floor(s / 3600)} Std.`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} Tg.`;
  // « relZeit perd l'année » — 02.09.2026, agents. Une cloche NON LUE ne
  // disparaît jamais du sidecar (`kuerzen` ne rogne que le traité) : elle
  // traverse le changement d'année, et « 13.07. » ne disait pas si c'était
  // celui de 2025 ou celui de 2026. Dans l'année courante rien ne change ;
  // au-delà, la date porte son millésime.
  const tag = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
  return d.getFullYear() === t.getFullYear() ? tag : tag + d.getFullYear();
}

/** Échéance relative : { ueber: bool, text } — « 6 Std. » restantes,
 *  ou « überfällig » (traduit) quand la deadline est passée. */
export function relFrist(deadline, now = new Date()) {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (isNaN(d)) return null;
  const t = now instanceof Date ? now : new Date(now);
  const s = (d - t) / 1000;
  if (s <= 0) return { ueber: true, text: tt("überfällig") };
  if (s < 3600) return { ueber: false, text: `${Math.max(1, Math.floor(s / 60))} Min.` };
  if (s < 86400) return { ueber: false, text: `${Math.floor(s / 3600)} Std.` };
  return { ueber: false, text: `${Math.floor(s / 86400)} Tg.` };
}

// ------------------------------------------------------------
//  Adapter KV v1 : state:hinweise (clé "wi_block" → texte libre)
//  devient une liste de notifications 'info' EN LECTURE SEULE —
//  la donnée d'origine n'est jamais modifiée (aucune perte).
// ------------------------------------------------------------
export function hinweiseZuNotifications(hinweise, weeks) {
  const out = [];
  for (const [key, text] of Object.entries(hinweise || {})) {
    const txt = String(text || "").trim();
    if (!txt) continue;
    const [wi, block] = key.split("_").map(Number);
    if (!Number.isInteger(wi) || !Number.isInteger(block)) continue;
    const w = weeks && weeks[wi];
    const b = w && w.blocks && w.blocks[block];
    const name = b ? ((b.titles || []).find(Boolean) || b.addr || `#${block + 1}`) : `#${block + 1}`;
    out.push({
      id: "hinweis:" + key,
      typ: "baustellen_hinweis",
      prioritaet: "info",
      titel: "Baustellen-Hinweis",
      text: `${name} — ${txt}`,
      created_at: (w && w.monday) || null,
      gelesen_am: null,
      bestaetigt_am: null,
      ziel: { view: "plan", wi },
    });
  }
  // Semaine la plus récente d'abord, puis ordre des blocs.
  // ------------------------------------------------------------
  //  BUGS-947 S181-2 — « ORDRE DES BLOCS » SE LISAIT EN ALPHABET.
  //
  //  Le depart d'egalite etait `String(a.id).localeCompare(b.id)` sur des ids
  //  de la forme `hinweis:<wi>_<block>` : « hinweis:0_10 » passe donc AVANT
  //  « hinweis:0_2 », et le Baustellen-Hinweis du onzieme Kasten s'affiche
  //  entre le premier et le troisieme. Un numero se compare en NOMBRE.
  //  Le `localeCompare` reste en dernier recours : une clef qui ne se lit pas
  //  en deux entiers garde un ordre stable au lieu de flotter.
  // ------------------------------------------------------------
  const blockOrdnung = (id) => {
    const [wi, block] = String(id || "").split(":").pop().split("_").map(Number);
    return {
      wi: Number.isInteger(wi) ? wi : Number.MAX_SAFE_INTEGER,
      block: Number.isInteger(block) ? block : Number.MAX_SAFE_INTEGER,
    };
  };
  out.sort((a, b) => {
    const woche = String(b.created_at || "").localeCompare(String(a.created_at || ""));
    if (woche) return woche;
    const oa = blockOrdnung(a.id); const ob = blockOrdnung(b.id);
    return (oa.wi - ob.wi) || (oa.block - ob.block)
      || String(a.id).localeCompare(String(b.id));
  });
  return out;
}

/** Applique un journal de statut { [id]: { g: iso, b: iso } } (lu/accusé,
 *  stocké à part en KV) sur une liste de notifications dérivées. */
export function wendeStatusAn(list, status) {
  const S = status || {};
  return (list || []).map((n) => {
    const s = S[n.id];
    // 04.09.2026 — R7 : le sidecar porte une TROISIÈME chose, le motif du
    // refus (`ag`). Il ne remplace rien de ce que la notification dit
    // d'elle-même — il s'ajoute, comme les deux dates, et disparaît avec
    // elles si le sidecar ne le porte pas. Sans cette ligne, le motif écrit
    // par `ablehnen` restait dans une clé que personne ne lisait : l'écran
    // continuait de dire « abgelehnt » sans jamais dire pourquoi.
    return s ? { ...n, gelesen_am: s.g || n.gelesen_am, bestaetigt_am: s.b || n.bestaetigt_am,
      ...(s.ag ? { ablehnung_grund: s.ag } : {}) } : n;
  });
}

// ============================================================
//  24.09.2026 — LE LIEN DU PUSH (chaîne push, décision de Proprietaire).
//
//  `public/sw.js` ouvre « /?notif=<id> » quand le doigt touche la
//  notification du téléphone, et AUCUN code ne lisait ce paramètre : l'app
//  s'ouvrait à sa page d'accueil comme si rien n'avait été désigné. Le
//  paramètre est lu ici, et il PART de l'adresse : sans cela il survivrait à
//  toute la session — rechargement, lien partagé — et rouvrirait la cloche
//  sans que personne ne l'ait demandé.
//
//  Fonction PURE : elle ne touche ni `window` ni l'historique. Elle rend ce
//  qu'il y a à faire, la cloche le fait. C'est ce qui la rend mesurable au
//  banc (le harnais rend en HTML statique : aucun effet n'y tourne).
// ============================================================
export const TIEFLINK_PARAM = "notif";

/**
 * @param {string} href — l'adresse courante.
 * @returns {{ id: string, adresse: string } | null} — l'avis désigné et
 *   l'adresse DÉBARRASSÉE du paramètre (chemin + reste de la requête +
 *   fragment), ou null s'il n'y a rien à faire.
 */
export function tieflinkLesen(href) {
  let url;
  try { url = new URL(String(href || "")); } catch { return null; }
  const id = url.searchParams.get(TIEFLINK_PARAM);
  if (!id) return null;
  url.searchParams.delete(TIEFLINK_PARAM);
  return { id, adresse: url.pathname + url.search + url.hash };
}

/** 06.11.2026 · notif-bout-en-bout P6 — l'avis que le lien du push désigne,
 *  dans la liste que la cloche montre (id = quelle_id || id, comme
 *  push-dispatch l'écrit). `null` : rien à ouvrir, la cloche reste ouverte. */
export function tieflinkMeldung(liste, id) {
  if (!Array.isArray(liste) || id == null || id === "") return null;
  const ziel = String(id);
  return liste.find((n) => n && n.id != null && String(n.id) === ziel) || null;
}

/** 27.10.2026 · W2 (Glocke) — les ids présents AVANT une réécriture d'un bloc
 *  de `state:notifv2` et absents APRÈS (backup.js, glockenNachziehen). */
export function kvVerschwundeneIds(vorher, nachher) {
  const ids = (l) => (Array.isArray(l) ? l : []).map((n) => n && n.id).filter(Boolean).map(String);
  const bleibt = new Set(ids(nachher));
  return [...new Set(ids(vorher))].filter((id) => !bleibt.has(id));
}

// ============================================================
//  COCKPIT-TEST K11.8 · 30.10.2026 — LA RELANCE « Tankbeleg fehlt » CHEZ
//  LE MITARBEITER OUVRAIT L'ÉCRAN DU BUREAU.
//
//  `kraftstoffRepository.erinnern` écrit à `ma:<id>` le type
//  `tankbeleg_fehlt`, celui que la Disposition reçoit aussi. Le registre
//  ne connaissait que la lecture du bureau : « Mitarbeiter erinnern »,
//  `ziel {view:"fuel"}`, qui REMPLAÇAIT l'adresse de l'avis
//  (`{tab:"antr"}`) au clic. L'homme lisait qu'il devait se relancer
//  lui-même, et le doigt n'arrivait pas au Beleg.
//
//  Un avis adressé à un Mitarbeiter prend donc la ligne du Mitarbeiter
//  pour ce même fait : `beleg_fehlt`, « Tankbeleg hochladen » →
//  Anträge › Kraftstoff. Ni type, ni producteur, ni droit ne change.
// ============================================================
const MA_REGISTER = { tankbeleg_fehlt: "beleg_fehlt" };
function registerTyp(n) {
  const an = String((n && n.an) || "");
  return (an.startsWith("ma:") && MA_REGISTER[n.typ]) || n.typ;
}

// ============================================================
//  COCKPIT-TEST K11.7 · 30.10.2026 — UN « BESTÄTIGEN » SANS SCHICHT NE
//  CONFIRME RIEN.
//
//  Le déclencheur serveur `trg_70_benachrichtigung` (migration
//  20260717100002, l.117) écrit `schicht_zuweisung` « Neue Schicht am … »
//  SANS `ziel`. Mesuré sur Staging le 30.10 (m01, lecture seule) : 21 de ces
//  cloches, toutes nées le 29.10 à 22:10, dont des Schichten passées, à côté
//  des 20 cloches de l'app qui portent `ziel`. Sans `ziel.block`/`ziel.tag`,
//  l'hôte du Mitarbeiter (App.jsx `onEntscheidung`) ne trouve aucune
//  Schicht et rend `true` : la cloche passait « erledigt », la Bestätigung
//  n'était JAMAIS écrite, et le bureau voyait toujours « offen ».
//  `schichtVergangen` ne pouvait pas non plus désarmer une Schicht passée.
//
//  On n'offre donc plus ce qu'on ne sait pas faire : sans cible de Schicht,
//  ni « Bestätigen » ni « Ablehnen », seulement « Im Plan öffnen », où la
//  vraie Bestätigung se donne. La source des cloches (le déclencheur, les
//  anciennes lignes) attend la décision K4-E05 ; on n'y touche pas ici.
// ============================================================
const SCHICHT_OHNE_ZIEL = Object.freeze([
  { key: "plan", label: "Im Plan öffnen", kind: "nav", prim: true, ziel: { tab: "plan" } },
]);
//  LARGEUR DE L'EXCEPTION — RESSERRÉE LE 14.11 (couloir RAPPELS, reprise du
//  correctif sur le gel 39). La source (1db3e476be) écartait les gestes dès
//  que `ziel.block` OU `ziel.tag` manquait. Joué sur le gel, ce libellé
//  contredisait TROIS bancs déjà verts, qui tiennent le Wortlaut du 18.07 :
//   · notifications/__tests__/logic.test.js l.282 et l.290 : une
//     `schicht_zuweisung` / `schicht_aenderung` de ziel `{ tab: "plan" }`
//     OFFRE « Bestätigen / Ablehnen » — c'est le registre du Wortlaut ;
//   · __tests__/n191 ① : le TÉMOIN du défaut d'échéance — « un ciblage sans
//     jour ne désarme rien » — sans lequel ② ne mesure plus rien ;
//   · __tests__/bugs947/l11 S180-8 : ziel `{ view, weekTag, tag: null }`.
//  Or la mesure de K11.7 (Staging, 30.10) ne porte que sur des cloches SANS
//  ziel du tout : 21 cloches serveur `ziel = null`, contre 20 cloches d'app
//  qui portent un ziel complet. L'exception est donc posée EXACTEMENT aussi
//  large que la preuve : pas de ziel (absent, nul, ou objet vide) = pas de
//  cible, donc pas de geste qu'on ne sait pas tenir. Un ziel PARTIEL garde
//  ses gestes, comme le Wortlaut le dit, et aucune assertion n'est retirée.
//  RESTE OUVERT (question à M4, 14.11) : un ziel partiel (`{ tab: "plan" }`
//  sans block/tag) échoue aussi chez l'hôte. Aucune cloche de ce genre n'a
//  été mesurée en prod ni sur le staging ; l'écarter demanderait de réécrire
//  les trois bancs ci-dessus, dont deux hors de mon couloir. Non fait sans
//  décision. → TRANCHÉ LE 22.11 (M3), SOUS CLÉ AUS : voir K11 ziel partiel,
//  `SCHICHT_ZIEL_TEIL_SCHALTER`, juste après `istErsatzNav`.
//
//  DÉCIDÉ LE 14.11.2026 (M4) — et ce n'est PAS la question ci-dessus, qui
//  reste ouverte : sous `nurAnsicht`, ce repli n'est pas offert du tout. La
//  raison est son emploi, pas sa forme : « Im Plan öffnen » sans cible ne
//  sert qu'à aller DONNER la Bestätigung dans le plan, et dans la boîte d'un
//  autre c'est l'écriture même qu'on interdit. Un avis qui porte SA cible
//  garde son ouverture. Posé par `istErsatzNav`, lu par `aktionenFuer`.
//
//  ET DERRIÈRE UN INTERRUPTEUR, `POSTFACH_OHNE_ZIEL_SCHALTER` (14.11, 18:07Z).
//  J'avais écrit que la clé était inutile « parce que rien ne monte cet écran ».
//  C'ÉTAIT FAUX, et DIAG l'a mesuré : `src/legacy/App.jsx` monte
//  `<NotificationBell>` (l.5580, l.19833) ; `NotificationBell.jsx` l.14 et l.60
//  appelle `usePostfach` — qui vit DANS `postfach.js` (l.300), le fichier que
//  mon grep avait exclu, d'où mon erreur ; `postfach.js:120` estampille
//  `nurAnsicht` ; `NotificationCenter.jsx:231` appelle `aktionenFuer`. La chaîne
//  est entière : c'est bien un comportement d'écran neuf, donc il a sa clé AUS.
/** Aucune cible du tout : absente, nulle, ou objet vide. Un ziel PARTIEL n'est pas « sans cible ». */
function ohneZielFuer(n) {
  const z = (n && n.ziel) || null;
  return !z || typeof z !== "object" || Object.keys(z).length === 0;
}
/** L'INTERRUPTEUR du retrait du repli sous `nurAnsicht` (décision M4 du 14.11.2026).
 *  AUS (absent, ou toute autre valeur) = l'écran d'aujourd'hui, octet pour octet : le repli
 *  « Im Plan öffnen » survit dans la boîte d'un autre. AN = la décision : il est retiré.
 *  Clé PUREMENT CLIENT (aucune migration ne la lit) : elle n'entre pas dans ETAT-CIBLE.json.
 *  Fiche : docs/schalter/notifications-postfach-ohne-ziel-kein-plan.md. */
export const POSTFACH_OHNE_ZIEL_SCHALTER = "notifications:postfach_ohne_ziel_kein_plan";
function ohneZielKeinPlanAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(POSTFACH_OHNE_ZIEL_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** Vrai si cette action est le REPLI posé faute de cible (SCHICHT_OHNE_ZIEL), et non la cible de l'avis.
 *  Lu par `aktionenFuer` sous `nurAnsicht` (décision M4 du 14.11.2026) : on ne propose pas, dans la boîte
 *  d'un autre, un écran dont le seul emploi est d'y écrire. Nommé par la liste elle-même, jamais par une
 *  copie de son contenu : si le repli change, ceci suit. */
function istErsatzNav(n, a, opts) {
  return (ohneZielFuer(n) || zielTeilOhneSchicht(n, opts)) && SCHICHT_OHNE_ZIEL.some((e) => e.key === a.key);
}
// ============================================================
//  K11 · 22.11.2026 (M8, nuit) — LA QUESTION « RESTE OUVERT » DU 14.11,
//  TRANCHÉE PAR M3, DERRIÈRE SON INTERRUPTEUR.
//
//  Un ziel PARTIEL (`{ tab: "plan" }`, `{ view, weekTag, tag: null }`,
//  `{ weekTag }`) gardait « Bestätigen / Neu bestätigen / Ablehnen ». Or l'hôte
//  du Mitarbeiter (App.jsx `onEntscheidung` : `if(z.block==null||z.tag==null)
//  return true;`) ne trouve alors aucune Schicht et rend `true` ;
//  `gruppeEntscheiden` (schichtGruppe.js) puis NotificationBell acquittent
//  l'avis : il passait « erledigt » ou « abgelehnt » SANS qu'aucune
//  Bestätigung soit écrite, et le bureau voyait toujours « offen ». Sans jour,
//  `schichtVergangen` ne retirait pas non plus les boutons.
//  La règle est celle de la source (fix/cockpit-k11-schichtglocke @1db3e476be,
//  logic.js:658-659), MOT POUR MOT la garde de l'hôte : block OU tag absent
//  (`== null`) = pas de cible de Schicht. Elle est lue sur CHACUN des ziels
//  que `gruppeEntscheiden` passera à l'hôte (`schichtZiele`) : pour un avis
//  simple c'est le ziel lui-même ; pour une cloche groupée (`ziel.schichten`,
//  planStille.js), chaque Schicht — exactement ce que l'hôte verra.
//  AUS (absente, ou toute autre valeur que "an") = l'écran d'aujourd'hui,
//  octet pour octet : un ziel partiel garde ses gestes (les trois bancs du
//  Wortlaut cités plus haut restent vrais tels quels). AN = un ziel partiel se
//  lit comme un ziel absent : repli « Im Plan öffnen » + Erinnerung, et en
//  consultation (`nurAnsicht`) exactement le traitement d'un ziel absent.
//  Clé PUREMENT CLIENT (aucune migration ne la lit) : hors ETAT-CIBLE.json.
//  Fiche : docs/schalter/notifications-schicht-ziel-teil-1122.md.
//  Banc : src/__tests__/k11-ziel-teil-1122/schicht-ziel-teil.test.js.
//  Surcharge d'essai : `aktionenFuer(n, { zielTeil: true|false })` (bancs seuls).
// ============================================================
export const SCHICHT_ZIEL_TEIL_SCHALTER = "notifications:schicht_ziel_teil_1122";
function zielTeilAn(opts) {
  if (opts && "zielTeil" in opts) return opts.zielTeil === true;
  try { return schalterAn(SCHICHT_ZIEL_TEIL_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** Vrai SEULEMENT sous AN, pour un avis à échéance dont le ziel existe mais
 *  ne nomme pas block ET tag. Sous AUS : toujours faux (rien ne change). */
function zielTeilOhneSchicht(n, opts) {
  if (!n || !FRIST_TYPEN.includes(n.typ) || ohneZielFuer(n)) return false;
  if (!zielTeilAn(opts)) return false;
  return schichtZiele(n).some((z) => z.block == null || z.tag == null);
}
// AUDIT L6 v2 (30.11.2026) · C17 — KAUTION → LOHN : la proposition (unterkunft/kautionSchluessel.js,
// uk-kaution-lohnabzug:<buchungId>) se tranche DANS la cloche du Lohn : « Vorschlag annehmen » (accusé)
// ou « Ablehnen » (motif). Aucun Abzug n'est posé : le Lohn reprend la retenue dans son outil ; le
// serveur (20261130161300) sonne la réponse chez dispo:unterkunft. Interrupteur, AUS par défaut :
// read_from["unterkunft:kaution_lohn_entscheid_1130"]. AUS : le registre d'hier (« Öffnen »).
export const KAUTION_LOHN_ENTSCHEID_SCHALTER = "unterkunft:kaution_lohn_entscheid_1130";
const KAUTION_LOHN_AKTIONEN = Object.freeze([
  { key: "annehmen", label: "Vorschlag annehmen", kind: "bestaetigen", prim: true },
  { key: "ab", label: "Ablehnen", kind: "ablehnen" },
]);
function kautionLohnEntscheid(n, opts) {
  if (!n || n.typ !== "unterkunft_kaution" || !String(n.id || "").startsWith("uk-kaution-lohnabzug:")) return false;
  if (opts && "kautionLohn" in opts) return opts.kautionLohn === true;
  try { return schalterAn(KAUTION_LOHN_ENTSCHEID_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
function registerAktionen(n, opts) {
  if (kautionLohnEntscheid(n, opts)) return KAUTION_LOHN_AKTIONEN.map((a) => ({ ...a }));
  if (FRIST_TYPEN.includes(n.typ) && (ohneZielFuer(n) || zielTeilOhneSchicht(n, opts)))
    return SCHICHT_OHNE_ZIEL.map((a) => ({ ...a, ziel: { ...a.ziel } }));
  return (AKTIONEN_REGISTRY[registerTyp(n)] || []).map((a) => ({ ...a }));
}
/** Parcours 087 (F6) : un Baustellen-Hinweis lu sans les semaines (« #1 — … ») nommé à l'affichage par sa Baustelle. */
export function hinweisMitBaustelle(n, wochen) {
  if (!n || n.typ !== "baustellen_hinweis" || !Array.isArray(wochen)) return n;
  const [wi, block] = String(n.id || "").split(":").pop().split("_").map(Number);
  const b = Number.isInteger(wi) && Number.isInteger(block) && wochen[wi] && wochen[wi].blocks && wochen[wi].blocks[block];
  const name = b ? ((b.titles || []).find(Boolean) || b.addr) : null;
  const praefix = `#${block + 1} — `;
  if (!name || !String(n.text || "").startsWith(praefix)) return n;
  return { ...n, text: `${name} — ${String(n.text).slice(praefix.length)}` };
}

// ============================================================
//  P3 P100 · part m-S3b, 14.11.2026 — UN RAPPEL DE L'ASSISTANT PARTAIT CHEZ
//  LE PREMIER HOMONYME, SANS UN MOT.
//
//  L'assistant adresse son rappel par un NOM : `empfaengerFuer(name)` doit
//  rendre « ma:<id> » (lib/assistent/auftragLauf.js:196,
//  modules/assistent/handeln.js:130). Cette porte est fabriquée à DEUX
//  endroits dans src/legacy/App.jsx (l. 5977 et 6171), toutes deux avec
//  `maByName` — un `find`, qui rend TOUJOURS le premier homonyme. Deux
//  « Thomas Müller », et le rappel part chez l'autre, avec l'assurance d'un
//  envoi réussi. C'est le défaut que l'en-tête d'einsatzsteuerung/logic.js
//  nomme déjà pour le coût, le lit et la note.
//
//  JE NE TOUCHE PAS `maByName` : trois appelants en dépendent, dont deux
//  portes d'argent (lohn.js:246 le matricule de la ligne de paie,
//  modules/lohn/logic.js:179 qui a droit à ses majorations). La faire refuser
//  casserait la paie pour corriger une cloche. La maison a déjà la bonne
//  porte, `personDerZelle`, qui DIT quand un nom désigne deux personnes
//  (`eindeutig: false`, « Mehrere Mitarbeiter mit diesem Namen »).
//
//  CETTE RÈGLE REÇOIT LA PERSONNE DÉJÀ RÉSOLUE, jamais les Stammdaten : c'est
//  ce qui lui évite d'importer einsatzsteuerung depuis notifications, et ce
//  qui la rend mesurable seule.
//  SOUS AUS : l'adresse du premier homonyme, à l'octet près comme aujourd'hui
//  (les deux portes comparent les noms de la même façon — `gleicherName` et
//  `maSuchen` passent tous deux par clean+minuscules ; le banc le mesure).
//  SOUS EIN : un nom qui ne désigne pas une personne ET UNE SEULE est REFUSÉ
//  (null), et l'appelant le voit — pas une adresse vide.
//  App.jsx est un fichier à JETON : les deux lignes partent en LIGNES, elles
//  ne sont pas posées ici.
//  Banc : src/__tests__/rappels-1114/p100-m-s3b-homonymes.test.js.
//  Fiche : docs/schalter/glocke-erinnerung-homonym-refus.md.
// ============================================================
export const ERINNERUNG_HOMONYM_SCHALTER = "glocke:erinnerung_homonym_refus";
function homonymRefusAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(ERINNERUNG_HOMONYM_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** L'adresse « ma:<id> » d'une personne résolue (`personDerZelle`), ou null. */
export function empfaengerMaAdresse(person, opts) {
  const p = person || {};
  const id = p.ma && p.ma.id;
  if (id == null || id === "") return null;
  if (!homonymRefusAn(opts)) return "ma:" + id;   // AUS : le premier homonyme, comme aujourd'hui
  return p.eindeutig === true ? "ma:" + id : null;
}
