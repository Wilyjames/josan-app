// ============================================================
//  LA TRACE UNIVERSELLE — cahier §1 (25.07), Bloc 1.2
//
//  « Dans tous les modules, chaque opération doit apparaître dans un Verlauf
//    clair avec : date complète ; heure ; utilisateur ayant effectué l'action ;
//    ancien et nouveau statut, lorsqu'il y a une modification ; motif, lorsqu'il
//    est obligatoire ; documents ou justificatifs associés. [...] Aucune entrée
//    du Verlauf ne doit afficher uniquement le nom de la Baustelle : chaque
//    événement doit être précisément daté. »
//
//  POURQUOI ICI. Le journal existait (state:eventlog), mais enfermé dans le
//  domaine LN — chaque autre module écrivait SA trace à SA façon, et vingt
//  Verlauf écrits à la main, c'est vingt occasions d'en oublier un. Le helper
//  vit désormais dans lib/, neutre, et les repositories l'appellent au fil des
//  blocs (Wortlaut 44 : chaque module traversé est restructuré).
//
//  FORME CANONIQUE d'une entrée :
//    { id, ts,                    — QUAND, toujours (jamais un nom seul)
//      domaene, aktion,           — QUOI (domaine métier + verbe)
//      akteur, rolle,             — QUI, et avec QUEL rôle (Bloc 2, mission 48)
//      vorher, nachher,           — ancien → nouveau statut (si changement)
//      grund,                     — motif (quand il est obligatoire)
//      dateien,                   — ids des documents/justificatifs associés
//      ref, details }             — ancrage métier libre (semaine, bloc, id…)
// ============================================================
import { liveSpurJournal } from "./liveSpur1225.js"; import { sGet, sSet, sSeriell, frischGelesen, sGetPraefix, sGetBereich, aufSchreiben, sGetPraefixMit, gesteFrist, zeilenTuerSetzen, ZEILE_WARTET, DEMO, istTeamModus, aufRejeu } from "./storage.js"; import { schalterWertGemerkt } from "./schalterKarte.js"; import { personOhneWert } from "./verlaufPersonWert.js"; import { pontGemeldet } from "./vernetzung/pontHoerer.js";   /* LOT 56 : le pont (clé vernetzung:pont_1218, AUS : oreille vide) */
import { queryClient } from "../data/queryClient.js"; import { verlaufGanzAus } from "./verlaufGanzAus.js";   import { verlaufTeilenAnmelden } from "./verlaufTeilen.js"; verlaufTeilenAnmelden(queryClient);   // HOTFIX 15.11 (propriétaire) : le journal entier, éteint par read_from["verlauf:ganz"]
import { DISPO_ALLOW, DROLE_LABEL } from "./roles.js"; import { autorAnzeige } from "../modules/anschlaege/autorAnzeige.js";   // AUD-E1 (05.11.2026) : l'auteur du journal n'est jamais une adresse
import { verlaufModus, tabelleAnhaengen, tabelleLesen, tabelleGezielt, liveGrenze, tabelleFehlt, zugriffId, verlaufNurEinfuegen, vereinigen, verlaufZeileSchreiben, kvJournalOffen } from "./verlaufTabelle.js";
import { archivTabelleAn, archivTageLesen, archivGezieltLesen } from "./verlaufArchivTabelle.js"; /* T20 : read_from["verlauf:archiv_tabelle"], AUS = app_state par préfixe */ import { netzFehler } from "./schreibZeile.js"; import { verlaufKvAus, konfigAusstehend, konfigZuletzt } from "../data/backendFlag.js";   // r363.8 ARCHIV-LAZY : le KV figé ne se relit pas en entier (fin de fichier)

export const EVENTLOG_KEY = "state:eventlog";
export const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";

// ============================================================
//  08.10.2026 · clause 480 — L'ARCHIVE NE SE RÉÉCRIT PLUS EN ENTIER À CHAQUE
//  ACTE. ELLE S'ÉCRIT PAR TRANCHES DE JOUR.
//
//  LE DÉFAUT, MESURÉ LE 08.10 (lecture seule, `pg_stat_user_tables` et
//  `length(value::text)` sur les deux mondes) :
//
//    monde       state:eventlog_archiv       state:eventlog    app_state n_tup_upd
//    production  1 494 867 o — 4 139 entrées 190 701 o — 500   5 486
//    staging     3 543 896 o — 7 266 entrées 252 427 o — 500   4 952
//
//  Les deux fenêtres vives sont à 500 PILE, c'est-à-dire SATURÉES. Or le
//  débordement se recalcule à chaque écriture : `alle` vaut 501, `neu` en
//  garde 500, et il reste UNE entrée à archiver. Donc, depuis que la fenêtre
//  est pleine — et elle l'est sur les deux mondes — CHAQUE acte de
//  l'application relisait et RÉÉCRIVAIT l'archive entière pour y ajouter UNE
//  ligne. Coût d'un seul acte : 1,46 Mo + 191 Ko en production, 3,54 Mo +
//  252 Ko au staging. Et ce coût GRANDIT avec l'histoire, sans plafond.
//  C'est la cause que la clause 480 cherche (« Supabase dit que l'app running
//  out du disque » alors que les deux bases ne pèsent que 85 et 42 Mo) : ce
//  n'est pas le volume STOCKÉ, c'est le volume ÉCRIT.
//
//  POURQUOI DES JOURS, ET PAS DES MOIS. Les tranches par mois étaient la
//  première idée (concept §2 bis). La mesure l'a écartée : l'archive de
//  production ne contient QUE le mois d'octobre, 4 139 entrées en sept jours,
//  soit 590 par jour en moyenne (2 576 le 05.10). Une tranche mensuelle
//  atteindrait ~17 700 entrées et ~6,8 Mo avant la fin du mois : on aurait
//  déplacé le défaut, pas corrigé. La tranche de JOUR est bornée par ce qu'un
//  jour d'entreprise produit, elle ne grandit jamais au-delà, et son nom se
//  DÉDUIT de l'horodatage de l'entrée — aucun compteur à tenir, aucune clef
//  d'index à maintenir, et deux fenêtres qui archivent le même jour visent la
//  même tranche sans s'être concertées.
//
//  RIEN N'EST SUPPRIMÉ, RIEN N'EST MIGRÉ. L'ancienne clef unique garde ses
//  4 139 (prod) et 7 266 (staging) entrées, elle se LIT encore, et elle ne
//  sera plus jamais réécrite : elle est devenue la tranche des temps anciens.
//  Aucune migration de données n'est requise au déploiement. La décision du
//  02.09 (« rien n'est jeté en douce ») est intacte : la conservation ne
//  change pas, seule la FAÇON D'ÉCRIRE change.
// ============================================================
export const EVENTLOG_ARCHIV_TAG_PRAEFIX = "state:eventlog_archiv_tag_";
// LE COMPTEUR EST HORS DE LA FAMILLE DES TRANCHES, et c'est voulu : il porte
// un OBJET, pas un tableau d'entrées, et la lecture par préfixe des tranches
// ne doit pas le ramasser comme s'il en était une. Il reste sous
// `state:eventlog_archiv_` pour hériter de la règle « jamais de copie locale »
// (storage.js). Il ne pèse que quelques dizaines d'octets.
export const EVENTLOG_ARCHIV_STAND_KEY = "state:eventlog_archiv_stand";
/** La tranche où dort l'entrée horodatée `ts` : une par jour, en UTC comme
 *  `ts` lui-même. Un horodatage illisible ne fait PAS perdre l'entrée — elle
 *  rejoint la tranche « sans date », qui se lit comme les autres. */
export function archivTagKey(ts) {
  const s = typeof ts === "string" ? ts : "";
  return EVENTLOG_ARCHIV_TAG_PRAEFIX
    + (/^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "ohne-datum");
}

// ============================================================
//  25.10.2026 · SIM5 FILE-CLIENTE — LE JOUR N'ÉTAIT PAS UNE BORNE.
//
//  MESURÉ, et c'est la seule raison de ce pas. Le lot KW45 a compté les
//  OCTETS DE CORPS DE REQUÊTE d'un seul geste métier au staging (retrait
//  d'une pièce de Personalakte, `09-TEMPS5B-BLOQUE-OU-ATTEND.md`) :
//
//    state:eventlog_archiv_tag_2026-10-25 ....... 129,2 Mo   97 %
//    state:notifv2 ................................ 3,5 Mo
//    state:verwaltung  ← le geste lui-même ........ 0,22 Mo   0,16 %
//    state:eventlog ............................... 0,1 Mo
//    total, 278 écritures ........................ 133,0 Mo
//
//  La même mesure écarte les deux autres causes possibles : le FIL n'est pas
//  bloqué (battement réglé à 100 ms, 1 190 battements, dérive médiane 0 ms,
//  aucun au-delà de 500 ms — sérialiser n'est donc pas le coût), et le
//  SERVEUR est rapide (~108 ms pour la clef, 0,6 s pour les 219 610 octets de
//  la PATCH métier). Ce qui reste est le VOLUME, et il est ici.
//
//  CE QUE LA CLAUSE 480 AVAIT RAISON DE FAIRE, ET OÙ SON CHIFFRE A VIEILLI.
//  Elle a tranché l'archive PAR JOUR le 08.10, contre une clef unique qui se
//  réécrivait en entier. Le raisonnement tient encore mot pour mot ; c'est son
//  PARAMÈTRE qui a été dépassé. Son en-tête (l.60) dit « 590 par jour en
//  moyenne (2 576 le 05.10) » et en conclut qu'« une tranche de JOUR est
//  bornée par ce qu'un jour d'entreprise produit ». La tranche du 25.10
//  mesure ~2,9 Mo, soit de l'ordre de douze mille entrées : vingt fois
//  l'hypothèse. Un jour n'est donc plus une borne — et la phrase que la
//  clause 480 écrivait contre la tranche MENSUELLE (« on aurait déplacé le
//  défaut, pas corrigé ») vaut désormais contre la tranche de jour.
//
//  LA MÊME IDÉE, D'UN CRAN. La tranche porte maintenant l'HEURE UTC de
//  l'entrée, et elle garde la propriété qui faisait tout le prix de la
//  clause 480 : son nom se DÉDUIT de l'horodatage, sans compteur à tenir,
//  sans clef d'index à maintenir, et deux fenêtres qui archivent la même
//  heure visent la même tranche sans s'être concertées. Le coût d'une ligne
//  cesse donc de dépendre de CE QUE LA JOURNÉE A DÉJÀ ACCUMULÉ — ce qui est,
//  en octets, la dispersion des latences observée (~20 s tôt le matin,
//  111 s, 118 s, 127 s, 135 s plus tard : n=5).
//
//  RIEN N'EST SUPPRIMÉ, RIEN N'EST MIGRÉ — la décision de la clause 480,
//  reprise telle quelle. Les tranches de jour déjà écrites gardent leurs
//  entrées, se LISENT encore (les quatre lecteurs passent par le PRÉFIXE,
//  qui les ramasse toutes), et ne seront plus jamais réécrites. Aucune
//  migration n'est requise au déploiement.
//
//  LES BORNES DE LECTURE NE SE CASSENT PAS, et c'est vérifié plutôt que
//  supposé. `sGetBereich` compare la QUEUE de la clef — ici `2026-10-25__14`
//  et non plus `2026-10-25` — aux bornes que `spanneWeit` lui donne. Or
//  `spanneWeit` ÉLARGIT d'un jour de chaque côté (l.1093, pour le décalage
//  UTC/local) : `"2026-10-25__14" <= "2026-10-26"` est vrai, et
//  `>= "2026-10-24"` aussi. L'élargissement d'un jour, posé pour les fuseaux,
//  couvre donc exactement le suffixe. Banc : clause ⑤ du banc FILE-CLIENTE.
//
//  CE QUI N'EST PAS BORNÉ, ET JE NE LE CACHE PAS : l'heure borne par le
//  TEMPS, pas par les octets. Une rafale de dix mille traces dans la même
//  heure referait une grosse tranche. Ce n'est pas ce que la mesure montre
//  (~525 entrées par heure au staging, ~120 ko), et je préfère poser la
//  borne que la mesure justifie plutôt qu'un compteur d'index que personne
//  n'a mesuré nécessaire. Le cran suivant se tourne de la même façon, le
//  jour où une mesure le demande.
// ============================================================
/** Le séparateur entre le jour et l'heure. Deux soulignés : aucune date ni
 *  `ohne-datum` n'en porte, donc la queue d'une clef reste lisible à l'œil,
 *  et l'ordre alphabétique des clefs reste l'ordre du temps. */
export const ARCHIV_SCHEIBE_TRENNER = "__";

/** La tranche où l'on ÉCRIT l'entrée horodatée `ts` : le jour, puis l'heure
 *  UTC. `archivTagKey` garde son sens — « le jour de cette entrée » — et ses
 *  appelants ; celle-ci répond à l'autre question, « quelle tranche recevra
 *  ces octets ».
 *
 *  Un horodatage sans heure lisible retombe sur la tranche du JOUR, qui est
 *  exactement ce que la clause 480 écrivait : une entrée mal datée n'est
 *  jamais perdue, elle est seulement moins bien rangée. */
export function archivScheibeKey(ts) {
  const s = typeof ts === "string" ? ts : "";
  const tag = archivTagKey(s);
  return /^\d{4}-\d{2}-\d{2}T\d{2}/.test(s)
    ? tag + ARCHIV_SCHEIBE_TRENNER + s.slice(11, 13)
    : tag;
}

const EVENTLOG_MAX = 500;   // fenêtre vive (lectures rapides, temps réel)
// 12.10.2026 · n°484 — LE PAQUET. La fenêtre se vide par cinquante, et avant
// de dépasser sa borne : sans cela, la tranche la plus ancienne se réécrirait
// à chaque acte (mesuré : 101 écritures pour cent actes), c'est-à-dire
// exactement le défaut qu'on corrige. Elle reste donc toujours sous les cinq
// cents, et descend à quatre cent cinquante après chaque paquet.
const EVENTLOG_RAND = 50;
// 02.09.2026 — décision de Proprietaire, les 245 : SEUIL D'ALERTE, plus une
// guillotine. Au-delà, les archives continuent de tout garder et le journal
// s'écrit à lui-même une entrée « verlauf_archiv_grenze_ueberschritten ».
const ARCHIV_MAX = 4000;    // ce qui sort de la fenêtre part aux archives — rien n'est jeté en douce

// ------------------------------------------------------------
//  L'ACTEUR DE SESSION (Bloc 2, mission 48 + Wortlaut 52).
//  « utilisateur ; rôle » doivent figurer dans CHAQUE trace, quel que soit
//  le module — Statistiker, Unterkunft, Chat… App.jsx déclare l'acteur au
//  login et à chaque changement de profil ; logEreignis le reprend partout
//  où l'appelant ne le passe pas explicitement. Même recette que les
//  sidecars setBestaetigungsTor/setDurchfuehrung (woche.js).
// ------------------------------------------------------------
let AKTEUR = null; // { name, rolle, drole } | null (hors session)
// 10.09.2026 · VT10F-G1-003/004 — L'ACTEUR PORTE AUSSI SON CODE DE PROFIL.
// `rolle` est une étiquette libre (« Einsatzplanung », « master »…) que les
// bancs et App.jsx remplissent chacun à leur façon ; `drole` est le CODE de
// la matrice (roles.js), le seul sur lequel une porte peut juger un droit.
// Sans lui, `alsAkteur({ name, drole })` perdait le profil en route et aucune
// garde de repository ne pouvait lire QUI pousse la porte.
export function setVerlaufAkteur(a) {
  AKTEUR = a && (a.name || a.rolle || a.drole)
    ? { name: a.name || "", rolle: a.rolle || "", drole: a.drole || "",
      // W3f : tous les rôles du compte — le serveur juge sur leur UNION (A03).
      droles: Array.isArray(a.droles) ? a.droles.filter(Boolean).map(String) : [], ...(a.maId ? { maId: String(a.maId) } : {}), ...(a.email ? { email: String(a.email) } : {}), ...(a.selbst ? { selbst: a.selbst } : {}), ...(a.kontoRolle ? { kontoRolle: String(a.kontoRolle) } : {}), ...(a.kontoOhneAkte ? { kontoOhneAkte: true } : {}) } : null;   // R3.3 (27.10.2026, Inhaber) : la session Mitarbeiter porte sa maId ; le bureau son e-mail (Signatur je Person, Anschläge)
  if (AKTEUR && AKTEUR.drole)
    for (const f of [...AKTEUR_HOERER]) {
      try { f(AKTEUR); } catch { /* un auditeur ne bloque jamais la session */ }
    }
}

// ------------------------------------------------------------
//  W3f · 27.10.2026 — LE PROFIL ARRIVE APRÈS LA PREMIÈRE LECTURE.
//
//  L'app lit les Stammdaten au démarrage, AVANT que la connexion ne pose
//  l'acteur. Une porte qui juge un droit sur `verlaufAkteur().drole` voyait
//  donc « aucun rôle » et laissait passer : la Lohnbuchhaltung, l'Einsatz-
//  leitung, le Fuhrpark et un Mitarbeiter recevaient chacun un 403
//  (`stammdaten_fichen_lesen`) mesuré sur le staging.
//
//  L'app ANNONCE maintenant qu'une session vient (`akteurErwarten`). Tant que
//  l'acteur n'a pas de profil, une telle porte attend (`aufAkteur`) au lieu
//  de demander. Hors de l'app (bancs, outils) rien n'est annoncé : le
//  comportement d'avant reste entier.
// ------------------------------------------------------------
let AKTEUR_ERWARTET = false;
const AKTEUR_HOERER = new Set();
export function akteurErwarten(an = true) { AKTEUR_ERWARTET = !!an; }
export function akteurWirdErwartet() { return AKTEUR_ERWARTET; }
/** Appelée à chaque acteur qui porte un profil ; rend sa désinscription. */
export function aufAkteur(f) { AKTEUR_HOERER.add(f); return () => AKTEUR_HOERER.delete(f); }
export function verlaufAkteur() { return AKTEUR; } import { akteurLeserSetzen } from "./akteurKarte.js"; akteurLeserSetzen(() => AKTEUR);   // T40 B : datevPersonalnr lit l'acteur sans tirer le journal

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// ============================================================
//  15.08 · DÉFAUT n°159 — LE JOURNAL DISAIT LE RÔLE DEUX FOIS ET LA
//  PERSONNE ZÉRO FOIS.
//
//  Mesuré en production sur les 310 entrées vives : **64 seulement nomment
//  quelqu'un**. Les autres portent un RÔLE dans la case « qui »
//  (Administrator ×100, master ×20, Kraftstoff ×7, Geschäftsführung ×4,
//  Einsatzleitung ×3, Fahrgemeinschaft ×2, Lohnbuchhaltung ×2), un
//  sous-système (saat-panel ×60, geo ×30, stammdaten ×2), un identifiant brut
//  (0c5fz6o, p99mdwp) — et deux fois **`[object Object]`**, un objet tombé
//  tel quel dans le champ. À l'écran, cela donne « 👤 Administrator ·
//  Administrator » : le rôle écrit deux fois, et personne.
//
//  Le cahier §1 demande « utilisateur ayant effectué l'action » ET son rôle :
//  deux colonnes, deux valeurs. Quand l'appelant passe le rôle comme auteur,
//  il n'en reste qu'une — et c'est la question « QUI ? » qui disparaît, celle
//  pour laquelle un journal existe.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : l'acteur de session
//  est déclaré (setVerlaufAkteur, à chaque login et à chaque changement de
//  profil) et l'appelant l'écrasait avec `DROLE_LABEL[drole]`. Le bon geste
//  existait pourtant trois lignes plus loin, dans PraesenzKontrolle :
//  `const akteur = verlaufAkteur()?.name || null`.
//
//  La garde vit ICI et pas dans les vingt appelants : un rôle n'est jamais un
//  auteur, et un objet ne devient jamais du texte. Ce qui n'est pas une
//  personne s'efface au profit de l'acteur de session ; s'il n'y en a pas,
//  « System » — jamais un rôle déguisé en quelqu'un.
// ============================================================
const ROLLEN_WORTE = new Set(
  [...Object.keys(DISPO_ALLOW), ...Object.values(DROLE_LABEL), "dispo", "System"]
    .map((s) => String(s).trim().toLowerCase()));

/** Le nom d'une PERSONNE, ou null si l'appelant a passé autre chose. */
export function akteurPerson(a) {
  if (a == null) return null;
  // un objet ne devient JAMAIS « [object Object] » : on y cherche la personne
  if (typeof a === "object") return akteurPerson(a.name || a.email || null);
  const s = String(a).trim();
  if (!s) return null;
  // 02.09.2026, agents — « [object Object] déjà transformé en texte franchit
  // la garde et s'inscrit comme une personne ». La garde ne regardait que les
  // objets VIVANTS ; un appelant qui interpole (`${akteur}`) livre un CADAVRE
  // textuel, mesuré deux fois en production et cité dans l'en-tête du n°159.
  // Il n'est pas quelqu'un : il s'efface au profit de l'acteur de session.
  if (/^\[object [A-Za-z]+\]$/.test(s)) return null;
  // Q10 (02.09.2026, agents ; tranché par Proprietaire : « bug franc ») — un
  // IDENTIFIANT BRUT (0c5fz6o, p99mdwp) est nommé au n°159 parmi ce qui n'est
  // PAS une personne. Sa forme est celle de `rid()` / `uid()` : minuscules et
  // chiffres mêlés, sans espace ni ponctuation. Aucun nom ne s'écrit ainsi.
  if (/^[a-z0-9]{5,12}$/.test(s) && /\d/.test(s) && /[a-z]/.test(s)) return null;
  return ROLLEN_WORTE.has(s.toLowerCase()) ? null : s;
}

// ============================================================
//  08.10.2026 · clause 480 — LE NOMBRE D'ENTRÉES ARCHIVÉES, SANS LIRE
//  L'ARCHIVE.
//
//  Le seuil d'alerte de la décision du 02.09 a besoin du TOTAL. Avant, il
//  tombait gratuitement de la lecture de l'archive entière ; c'est justement
//  cette lecture qu'on supprime. Un compteur de quelques dizaines d'octets le
//  porte donc, et il se SEMENCE tout seul la première fois, en comptant ce
//  qui existe déjà : l'ancienne clef unique plus les tranches. Ce comptage
//  coûte une lecture complète, UNE FOIS par monde, jamais ensuite.
//
//  `null` VEUT DIRE « JE NE SAIS PAS », et ne doit jamais se lire comme zéro
//  (piège connu de la maison : une source absente et un zéro disent deux
//  choses). L'appelant archive quand même et se tait sur le seuil : bloquer
//  l'archivage sur un compteur illisible ferait grossir la fenêtre vive sans
//  fin, ce qui serait plus grave que l'alerte manquée.
// ============================================================
async function archivStandLesen() {
  try {
    const stand = await sGet(EVENTLOG_ARCHIV_STAND_KEY, null);
    if (!frischGelesen(EVENTLOG_ARCHIV_STAND_KEY)) return null;
    const n = stand && Number(stand.anzahl);
    if (Number.isFinite(n) && n >= 0) return n;
    // Jamais écrit : on sème, en comptant ce qui est là.
    const alt = await sGet(EVENTLOG_ARCHIV_KEY, []);
    if (!frischGelesen(EVENTLOG_ARCHIV_KEY)) return null;
    const { zeilen, abgeschnitten } = await sGetPraefix(EVENTLOG_ARCHIV_TAG_PRAEFIX);
    if (abgeschnitten) return null;   // réponse tronquée : un total faux est pire que pas de total
    return (Array.isArray(alt) ? alt.length : 0)
      + zeilen.reduce((s, z) => s + (Array.isArray(z.wert) ? z.wert.length : 0), 0);
  } catch { return null; }
}

/** 08.10.2026 · clause 480 — LES TRANCHES QUI EXISTENT, pour qui doit
 *  connaître une famille dont le nombre de membres n'est écrit nulle part :
 *  la SAUVEGARDE (une tranche hors de la photo serait une archive perdue à la
 *  restauration) et la SORTIE D'USINE (une tranche oubliée ferait reparaître
 *  un journal qu'on vient d'effacer). Rend `{ zeilen: [{key, wert}],
 *  abgeschnitten }`. LÈVE si la lecture échoue : un appelant qui sauvegarde
 *  ou qui efface doit savoir qu'il ne sait pas, et non recevoir une liste
 *  vide qui se lirait « il n'y en a aucune ». */
export async function archivScheiben() { if (verlaufGanzAus()) return { zeilen: [], abgeschnitten: false };
  return sGetPraefix(EVENTLOG_ARCHIV_TAG_PRAEFIX);
}

// ============================================================
//  12.10.2026 · n°484 (constat VT2609 n°28, seconde moitié) — LA FENÊTRE VIVE
//  SE RÉÉCRIVAIT EN ENTIER À CHAQUE ACTE.
//
//  La clause 480 a réglé l'ARCHIVE le 08.10 : elle s'écrit par tranches de
//  jour, et l'ancienne clef unique de 1,46 Mo ne part plus à la base à chaque
//  acte. La FENÊTRE VIVE, elle, n'a pas bougé : `state:eventlog` porte cinq
//  cents entrées dans UN tableau, et `sSet` envoie la valeur ENTIÈRE au
//  serveur (`window.storage.set(key, json, version)`, storage.js) — donc
//  environ 250 Ko par acte de l'entreprise, et chaque porte de l'app trace.
//
//  LE MÊME REMÈDE, ET LA MÊME GRANULARITÉ : une tranche par jour. Mais ici
//  avec une nuance que l'archive n'avait pas à prendre, parce que la fenêtre
//  vive est LUE par vingt endroits et SEMÉE par trente-huit bancs :
//  `state:eventlog` RESTE la tranche du JOUR EN COURS. Elle garde donc son
//  nom, sa forme (un tableau, le plus ancien d'abord) et son rôle : qui la lit
//  ou la sème continue de voir ce qu'il voyait. Ce qui change est qu'elle ne
//  porte plus que la journée : au premier acte d'un jour nouveau, la veille
//  part dans SA tranche (`state:eventlog_tag_<jour>`), une fois, et la fenêtre
//  reprend son poids d'une journée.
//
//  CE QUE LA FENÊTRE PROMET NE CHANGE PAS : cinq cents entrées vives, le
//  trop-plein aux archives, rien de jeté. Ce n'est plus la CLEF qui le tient,
//  c'est le LECTEUR (`verlaufListe`) — exactement le déplacement que la clause
//  480 a fait pour l'archive, et dans ces mots-là.
//
//  LE COMPTE DU TROP-PLEIN SE FAIT UNE FOIS PAR JOUR, à la rotation, et pas à
//  chaque acte : c'est là qu'on relit les tranches vives pour savoir si la
//  fenêtre dépasse cinq cents. Lire cinq cents entrées une fois par jour est
//  précisément ce qu'on arrête de faire mille fois par jour.
// ============================================================
export const EVENTLOG_TAG_PRAEFIX = "state:eventlog_tag_";

/** Le jour d'un horodatage, ou `"ohne-datum"` quand il ne se lit pas : une
 *  entrée dont le `ts` est illisible ne se perd pas, elle a sa tranche. */
export function liveTag(ts) {
  const s = typeof ts === "string" ? ts : "";
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "ohne-datum";
}
/** La tranche vive où dort l'entrée horodatée `ts`. */
export const liveTagKey = (ts) => EVENTLOG_TAG_PRAEFIX + liveTag(ts);

/** Les tranches vives qui existent, pour la sauvegarde et la sortie d'usine —
 *  même raison que `archivScheiben`, et elle LÈVE pour la même raison : un
 *  appelant qui sauvegarde doit savoir qu'il ne sait pas. */
export async function liveScheiben() { if (verlaufGanzAus()) return { zeilen: [], abgeschnitten: false };
  return sGetPraefix(EVENTLOG_TAG_PRAEFIX);
}

/** Le compteur de la fenêtre vive (tranche du jour COMPRISE). Quelques
 *  dizaines d'octets, comme celui des archives : c'est lui qui remplace la
 *  lecture des cinq cents entrées à chaque acte.
 *
 *  `null` = « je ne sais pas » et ne se lit JAMAIS comme zéro (piège connu de
 *  la maison). Jamais écrit, on le sème : la tranche du jour qu'on tient déjà
 *  dans la main, plus une lecture par préfixe des autres. Si même cela ne se
 *  lit pas, on rend `null` et l'appelant se rabat sur la seule borne qu'il
 *  puisse tenir sans savoir. */
export const EVENTLOG_STAND_KEY = "state:eventlog_stand"; let standVomServer = false;
async function liveStandLesen(heute = []) {
  standVomServer = false; try {   // EXT-32 P15 (a) : le compteur lu porte `server: true` — le trigger de la tranche le tient (20261030390100)
    const stand = await sGet(EVENTLOG_STAND_KEY, null);
    if (!frischGelesen(EVENTLOG_STAND_KEY)) return null; standVomServer = !!(stand && stand.server === true);
    const n = stand && Number(stand.anzahl);
    if (Number.isFinite(n) && n >= 0) return n;
    const { zeilen, abgeschnitten } = await sGetPraefix(EVENTLOG_TAG_PRAEFIX);
    if (abgeschnitten) return null;   // un total faux est pire que pas de total
    return (Array.isArray(heute) ? heute.length : 0)
      + zeilen.reduce((s, z) => s + (Array.isArray(z.wert) ? z.wert.length : 0), 0);
  } catch { return null; }
}

/** Le compteur suit : une entrée de plus, moins ce qui est parti aux archives.
 *  Inconnu, il reste inconnu — le réécrire avec un chiffre deviné ferait
 *  mentir la seule source de la borne, et la prochaine lecture le sèmera. */
async function liveStandSchreiben(vorher, archiviert) {
  if (vorher == null || standVomServer) return;   // EXT-32 P15 (a) : tenu au serveur dans le même mouvement que la tranche — un PATCH de moins par acte
  const anzahl = Math.max(0, vorher + 1 - (archiviert || 0));
  try { await sSet(EVENTLOG_STAND_KEY, { anzahl, stand: new Date().toISOString() }); }
  catch (e) { console.warn("[verlauf] compteur de la fenêtre vive non écrit", e); }
}

/** Écrit UNE entrée de Verlauf. Sérialisé sur la clé : deux modules qui
 *  tracent au même instant ne s'écrasent pas (leçon du scénario 16). */
//  P15 (26.10.2026) — L'ID ET L'HEURE SONT FRAPPÉES AVANT LA FILE, et la file
//  hors ligne les garde : un rejeu (`verlaufNachholen`) réécrit LA MÊME entrée,
//  ce qui rend l'écriture en table idempotente (verlauf_anhaengen). Le chemin
//  suit `read_from.verlauf` (verlaufTabelle.js) : 'kv' comme avant ; 'dual' =
//  le KV puis la table, sans attendre ni lever ; 'tables' = la table, et le KV
//  seulement si la table refuse (rien ne se perd, rien ne lève de plus).
export function logEreignis({ aktion, akteur, rolle, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false, id = null, ts = null }) {
  const eid = id || rid(); const pow = personOhneWert(aktion, details); if (pow) ({ vorher, nachher } = pow);   // A3 23.12 : la trace d'une donnée personnelle, sans sa valeur
  const ets = ts || new Date().toISOString();
  const e = { aktion, akteur, rolle, domaene, ref, details, vorher, nachher, grund, dateien, demo, id: eid, ts: ets }; pontGemeldet("verlauf", aktion, e); if (verlaufGanzAus()) return Promise.resolve(e);   // HOTFIX 15.11 : rien n'est écrit
  // ZUG5-KOLLISION (04.11.2026) : S1 (20261103180000/180290) ferme le journal au KV à la session qui ne le
  // lit pas (MA : leseliste « state:eventlog* = zu » ; profils sans ansicht.verlauf : Lesematrix armée) —
  // app_state_schreibbar suit app_state_lesbar, l'écriture KV est refusée (42501). Son entrée À ELLE n'est
  // pas perdue pour autant ni le geste en échec : elle part à la porte de la table (verlauf_anhaengen, la
  // table fait foi, jugée par domaine, idempotente par l'id). Tout autre refus, et un refus de la table : comme avant.
  const kvLauf = () => logEreignisKv(e).catch(async (err) => {
    if (!kvJournalVerweigert(err)) throw err;
    const ev = eintragBauen(e);
    try { await zurTabelle(ev); } catch (netz) { throw netzFehler((netz && netz.cause) || netz) ? netz : err; }   // revue 11.11 (P084-05) : table injoignable → l'erreur RÉSEAU, pas le refus S1 interne
    try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
    return ev;
  });
  const zurTabelle = (ev) => tabelleAnhaengen(ev);
  const dualLauf = async () => {
    const ev = await kvLauf();
    zurTabelle(ev).catch((err) => console.warn("[verlauf] copie en table non écrite (dual)", err));
    return ev;
  };
  // `nurKvWennFehlt` : en 'tables' (r35, Entscheid a) seule une porte ABSENTE
  // renvoie au KV ; tout autre refus lève et l'entrée reste dans la file
  // (verlaufNachholen). Carte inconnue (perf-0311) : tout refus renvoie au KV —
  // on ne sait pas si la table est la source, et rien ne doit se perdre.
  const tabelleLauf = (nurKvWennFehlt = true) => async () => {
    const ev = eintragBauen(e);
    try {
      await zurTabelle(ev);
      try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
      return ev;
    } catch (err) {
      if (nurKvWennFehlt && !tabelleFehlt(err)) throw err; console.warn("[verlauf] la porte du journal manque — l'entrée part au KV", err);
      return kvLauf();
    }
  };
  const wegFuer = (m) => m === "kv" ? kvLauf
    : (m === "dual" && !verlaufNurEinfuegen()) ? dualLauf   // K4-KOLL-EVENTLOG (30.10) : 'dual' + read_from["verlauf:kv"]="aus" → l'insert seul, comme 'tables' (plus d'écriture entière de state:eventlog, cause des collisions)
      : tabelleLauf(true);
  const modusJetzt = verlaufModus();
  // perf-0311 (03.11.2026) — LA CARTE PAS ENCORE LUE N'EST PAS « kv ». Au
  // démarrage (avant la réponse de app_config) ou après une relecture tombée,
  // `verlaufModus` rendait « kv » faute de carte : la trace partait alors au KV
  // entier (state:eventlog, tranches, archive, compteurs — ~40 déclencheurs
  // app_state à chaque fois), et pas à la table qui fait foi. Mesuré en Prod :
  // tranches d'archive écrites le 01.11 et le 02.11 sous verlauf:kv = aus, 125
  // entrées présentes au KV seulement. Sans carte : la DERNIÈRE carte lue si
  // elle existe ; sinon la table d'abord (elle fait foi en 'dual' comme en
  // 'tables'), et le KV en repli sur tout refus — rien ne se perd. Pas
  // d'attente : la trace ne prend pas de retard sur le geste.
  if (modusJetzt === "kv" && !DEMO && istTeamModus() && karteAussteht()) {
    const k = letzteKarte();
    const m = !k ? null : (k.verlauf === "tables" || k.verlauf === "dual") ? k.verlauf : "kv";
    if (m === "kv") return verlaufGemerkt(e, kvLauf);
    if (m === "dual" && k["verlauf:kv"] !== "aus" && k["schreib_zeile.eventlog"] !== "ein") return verlaufGemerkt(e, dualLauf);
    return verlaufGemerkt(e, tabelleLauf(m === "tables"));
  }
  return verlaufGemerkt(e, wegFuer(modusJetzt));
}

/** ZUG5-KOLLISION : une doublure de verlaufTabelle sans cette porte = le chemin d'avant. */
async function kvJournalOffenSicher() { try { return await kvJournalOffen(); } catch { return true; } }

/** ZUG5-KOLLISION : le KV du journal refuse CETTE session (droit, pas réseau ni collision). */
function kvJournalVerweigert(err) {
  const c = String((err && err.code) || (err && err.cause && err.cause.code) || "");
  return c === "42501" || /row-level security/i.test(String((err && err.message) || ""));
}

/** perf-0311 : une lecture de la carte est lancée et rien n'est encore là (un module simulé sans cette porte = non). */
function karteAussteht() { try { return !!konfigAusstehend(); } catch { return false; } }
function letzteKarte() { try { const k = konfigZuletzt(); return k && typeof k === "object" ? k : null; } catch { return null; } }

/** L'entrée telle que le journal la porte (mêmes champs dans les deux formes). */
function eintragBauen({ aktion, akteur, rolle, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false, id, ts }) {
  return {
    id, ts, domaene, aktion,
    akteur: autorAnzeige(akteurPerson(akteur) || (AKTEUR && AKTEUR.name) || "System", rolle || (AKTEUR && (AKTEUR.drole || AKTEUR.rolle)) || null) || "System",   // AUD-E1 (05.11.2026, suite AUD-D07-G2-008/AUD-D15-004) : un compte sans nom de profil a son ADRESSE pour nom de session (App.jsx setVerlaufAkteur) — l'auteur est le nom, ou à défaut le PROFIL, jamais l'adresse ; les entrées déjà écrites ne sont pas réécrites (append-only), l'écran les lit (VerlaufView)
    rolle: rolle || (AKTEUR && AKTEUR.rolle)
      || (akteurPerson(akteur) ? null : (typeof akteur === "string" ? akteur.trim() : null)) || null,
    ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
    ...(grund ? { grund } : {}),
    ...(Array.isArray(dateien) && dateien.length ? { dateien } : {}),
    ref, details, demo: !!demo,
  };
}

/** L'écriture au KV, telle qu'elle était avant P15 (fenêtre du jour, rotation,
 *  archives, compteurs). */
function logEreignisKv({ id, ts, aktion, akteur, rolle, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false }) {
  return sSeriell(EVENTLOG_KEY, async () => {
    const log = await sGet(EVENTLOG_KEY, []);
    // ZUG5-KOLLISION : lu ABSENT — le KV du journal est-il fermé à ce compte (S1) ? Alors pas d'écriture
    // aveugle (refus 42501) : l'entrée part à la table (kvLauf, plus haut).
    if (!DEMO && istTeamModus() && Array.isArray(log) && !log.length && !(await kvJournalOffenSicher()))   // revue 11.11 (P001-5) : plus d'exigence « relu frais » — hors ligne elle ne se remplit jamais, et le verdict par compte suffit
      throw Object.assign(new Error("journal KV fermé à ce compte (S1)"), { code: "42501" });
    // n°159 : la personne d'abord ; un rôle passé par l'appelant ne la
    // remplace pas — il rejoint `rolle`, sa vraie colonne (eintragBauen).
    const ev = eintragBauen({ aktion, akteur, rolle, domaene, ref, details, vorher, nachher, grund, dateien, demo,
      id: id || rid(), ts: ts || new Date().toISOString() });
    // ============================================================
    //  n°484 — LA ROTATION DU JOUR, une fois par jour et pas mille.
    //
    //  `state:eventlog` est la tranche du JOUR EN COURS. Au premier acte d'un
    //  jour nouveau, elle porte encore la veille : chaque entrée part dans la
    //  tranche de SON propre jour (jamais toutes dans celle du dernier, la
    //  leçon de la clause 480), et la fenêtre reprend son poids d'une journée.
    //
    //  OFFLINE, RIEN NE BOUGE. Une tranche n'a pas de copie locale : `sGet`
    //  rendrait `[]` et l'écrire remplacerait le jour entier par ce qu'on
    //  déplace. Tant qu'UNE des tranches visées n'a pas été relue au serveur,
    //  la fenêtre garde tout — elle pèse un jour de plus, et la rotation se
    //  fera au premier acte en ligne. Même garde, mêmes mots que l'archive.
    // ============================================================
    const altes = Array.isArray(log) ? log : [];
    // perf-0311 : la MÊME entrée (même id, frappée avant la file) déjà dans la
    // tranche du jour — un rejeu de la file hors ligne pendant que l'original
    // est en route — ne réécrit rien, comme verlauf_anhaengen côté table.
    if (altes.some((x) => x && x.id === ev.id)) return ev;
    // LE COMPTEUR SE LIT AVANT LA ROTATION, et l'ordre n'est pas un détail :
    // quand il n'a jamais été écrit, il se SÈME par une lecture des tranches ;
    // lu après la rotation, il compterait deux fois ce que la rotation vient
    // tout juste d'y déplacer (mesuré : 1 000 au lieu de 500, et la fenêtre
    // entière partait aux archives d'un coup).
    const standVorherLive = await liveStandLesen(altes);
    const heute = liveTag(ev.ts);
    const bleibt = [];
    const nachLiveTag = new Map();
    for (const e of altes) {
      if (liveTag(e && e.ts) === heute) { bleibt.push(e); continue; }
      const k = liveTagKey(e && e.ts);
      if (!nachLiveTag.has(k)) nachLiveTag.set(k, []);
      nachLiveTag.get(k).push(e);
    }
    let gedreht = false;
    if (nachLiveTag.size) {
      const gelesenLive = new Map();
      let frischLive = true;
      for (const k of nachLiveTag.keys()) {
        const s = await sGet(k, []);
        if (!frischGelesen(k)) { frischLive = false; break; }
        gelesenLive.set(k, Array.isArray(s) ? s : []);
      }
      if (frischLive) {
        for (const [k, dazu] of nachLiveTag) {   // perf-0311 : rien de neu → pas de réécriture
          const da = new Set(gelesenLive.get(k).map((x) => x && x.id).filter(Boolean));
          const neuDazu = dazu.filter((x) => !(x && x.id && da.has(x.id)));
          if (neuDazu.length) await sSet(k, [...gelesenLive.get(k), ...neuDazu]);
        }
        gedreht = true;
      }
    }
    // Ce qui reste dans la tranche du jour : la journée, plus l'entrée neuve.
    // Rotation impossible (hors ligne) = on garde tout, comme avant.
    const alle = gedreht ? [...bleibt, ev] : [...altes, ev];
    let neu = alle;
    // Bloc 2 (mission 48) : « Conserve les historiques » — ce que la fenêtre
    // vive laisse sortir n'est PAS supprimé, il rejoint les archives.
    //
    // ============================================================
    //  n°484 — LE TOTAL DE LA FENÊTRE VIVE EST UN COMPTEUR, PLUS UNE LECTURE.
    //
    //  La fenêtre vive est maintenant la tranche du jour PLUS les tranches des
    //  jours précédents : son total ne se lit donc plus dans un tableau. Le
    //  relire à chaque acte serait refaire exactement la lecture qu'on
    //  supprime. Il vit donc dans un compteur minuscule (quelques dizaines
    //  d'octets), comme celui des archives depuis la clause 480.
    //
    //  LA BORNE EST TENUE À CHAQUE ACTE, et pas une fois par jour : la
    //  décision 42 ③ (« la fenêtre rend 500, la tuile dit 500+ ») doit être
    //  vraie entre deux rotations aussi. Au delà de cinq cents, ce qui sort
    //  sort DU PLUS VIEUX : les tranches des jours précédents d'abord, la tête
    //  du jour ensuite.
    //
    //  `null` VEUT DIRE « JE NE SAIS PAS » : compteur jamais écrit ou lecture
    //  tombée, on le SÈME par une lecture par préfixe (une fois), et si même
    //  cela échoue on se rabat sur la seule borne qu'on puisse tenir sans
    //  savoir — la journée. Conserver passe avant borner.
    // ============================================================
    const standBasis = standVorherLive == null ? altes.length : standVorherLive;
    let zuviel = standBasis + 1 - EVENTLOG_MAX;
    let ueberlauf = [];
    /** Les retraits préparés sur les tranches vives, écrits SEULEMENT si
     *  l'archive accepte (voir l'ordre des deux écritures plus bas). */
    const liveKuerzen = [];
    if (zuviel > 0) {
      // Les tranches des jours précédents, du plus ancien au plus récent : la
      // clef porte la date, donc l'ordre des clefs EST l'ordre du temps.
      // « ohne-datum » n'a pas de rang et sort la première, comme la lecture
      // la range la dernière.
      let scheiben = null;
      try {
        const { zeilen, abgeschnitten } = await liveScheiben();
        // Une réponse tronquée ne fait pas archiver en aveugle : on ne touche
        // pas aux tranches ce tour-ci, et la tête du jour sort seule.
        if (!abgeschnitten) scheiben = zeilen.filter((z) => Array.isArray(z.wert) && z.wert.length);
      } catch { scheiben = null; }
      // ============================================================
      //  PAR TRANCHES DE CINQUANTE, ET C'EST TOUT LE CORRECTIF.
      //
      //  Première écriture de ce correctif, mesurée et jetée : retirer UNE
      //  entrée de la tranche la plus ancienne à chaque acte. Elle tenait la
      //  borne à l'entrée près — et réécrivait cette tranche de cinq cents
      //  entrées à CHAQUE acte. Le banc l'a dit en deux lignes : 101 écritures
      //  de tranche pour cent actes. C'était déplacer le défaut, pas le
      //  corriger.
      //
      //  La fenêtre se vide donc par PAQUETS (`EVENTLOG_RAND`), et elle se
      //  vide AVANT de dépasser : elle ne porte jamais plus de cinq cents
      //  entrées — elle descend à quatre cent cinquante, puis remonte. La
      //  tranche la plus ancienne n'est donc réécrite qu'une fois par paquet,
      //  et non à chaque acte.
      //
      //  RIEN N'EST PERDU : ce qui sort part aux archives dans la même passe,
      //  entrée par entrée, dans la tranche de son propre jour.
      // ============================================================
      let genug = Math.max(zuviel, EVENTLOG_RAND);
      for (const z of (scheiben || []).sort((a2, b2) => {
        const oa = a2.key.endsWith("ohne-datum") ? 0 : 1, ob = b2.key.endsWith("ohne-datum") ? 0 : 1;
        return oa !== ob ? oa - ob : a2.key.localeCompare(b2.key);
      })) {
        if (genug <= 0) break;
        let wert = z.wert; if (!frischGelesen(z.key)) { const frisch = await sGet(z.key, null); if (!frischGelesen(z.key)) continue; wert = Array.isArray(frisch) ? frisch : []; } if (!wert.length) continue;   /* F3 (n°484-PAQUET, 25.10.2026 ; repris de lot-n484-paquet @0871a980d9) : `liveScheiben()` lit PAR PRÉFIXE et `sGetPraefix` ne pose AUCUNE version — `frischGelesen(z.key)` était donc toujours faux et le corps de cette boucle ne drainait JAMAIS rien : cent actes faisaient cent écritures d'archive là où le paquet de cinquante en promet deux. La garde ne se LÈVE pas, elle se MÉRITE : on relit la tranche par `sGet`, la seule porte qui pose une version ; si cette lecture-là ne vient pas du serveur (hors ligne, repli), on passe comme avant — conserver passe avant borner, une tranche non relue n'est jamais réécrite. Le coût est d'UNE lecture par tranche et par session de page, pas par acte : la version posée tient ensuite. Aucune politique d'éviction ne change : le plus vieux sort d'abord, par paquets de cinquante. */
        const raus = wert.slice(0, Math.min(genug, wert.length));   // F3 : c'est la valeur RELUE qu'on draine, pas celle du préfixe — l'écriture qui suit (`liveKuerzen`) devient un vrai compare-and-swap contre la version qu'on vient de lire
        ueberlauf = [...ueberlauf, ...raus];
        liveKuerzen.push({ key: z.key, rest: wert.slice(raus.length) });
        genug -= raus.length;
        zuviel -= raus.length;
      }
      // Puis la tête du JOUR, s'il dépasse encore à lui seul — par paquets
      // aussi, puisque c'est la même tranche qu'on réécrit.
      if (zuviel > 0 && alle.length > 1) {
        const kopf = alle.slice(0, Math.min(Math.max(genug, zuviel), alle.length - 1));
        ueberlauf = [...ueberlauf, ...kopf];
        neu = alle.slice(kopf.length);
      }
    }

    // 24.09.2026 — L'ARCHIVE NE SE RÉÉCRIT QUE SUR UNE LECTURE FRAÎCHE.
    // Elle n'a plus de copie locale (storage.js, SPIEGEL_NUR_SERVER) : hors
    // ligne, `sGet` rend le repli `[]`, et l'écrire ici remplacerait des
    // milliers d'entrées réelles par le seul débordement. Tant que l'archive
    // n'a pas été relue au serveur, RIEN ne sort de la fenêtre vive : elle
    // dépasse un moment sa borne, la prochaine écriture en ligne archive.
    if (ueberlauf.length) {
      // 08.10.2026 · clause 480, et 25.10 · FILE-CLIENTE — CHAQUE ENTRÉE VA
      // DANS LA TRANCHE DE SON PROPRE JOUR, ET DE SA PROPRE HEURE.
      // Normalement il n'y en a qu'une ou deux (celle de l'heure courante, le
      // paquet du n°484 débordant par cinquante) ; s'il y en a plusieurs parce
      // que l'archivage avait du retard, chaque heure reçoit ce qui lui
      // revient — jamais tout dans la tranche de la dernière. C'est la règle
      // de la clause 480, d'un cran : voir l'en-tête d'`archivScheibeKey`,
      // et la mesure d'octets qui l'a rendue nécessaire.
      const nachTag = new Map();
      for (const e of ueberlauf) {
        const k = archivScheibeKey(e && e.ts);
        if (!nachTag.has(k)) nachTag.set(k, []);
        nachTag.get(k).push(e);
      }
      // 24.09.2026, et la raison n'a pas bougé — ON N'ÉCRIT QUE SUR UNE
      // LECTURE FRAÎCHE. Une tranche n'a pas de copie locale : hors ligne,
      // `sGet` rend le repli `[]`, et l'écrire remplacerait le jour entier par
      // le seul débordement. Tant qu'UNE des tranches visées n'a pas été relue
      // au serveur, RIEN ne sort de la fenêtre vive : elle dépasse un moment
      // sa borne, et la prochaine écriture en ligne archive.
      const gelesen = new Map();
      let frisch = true;
      for (const k of nachTag.keys()) {
        const t = await sGet(k, []);
        if (!frischGelesen(k)) { frisch = false; break; }
        gelesen.set(k, Array.isArray(t) ? t : []);
      }
      if (!frisch) {
        // n°484 : et les tranches vives ne sont PAS raccourcies non plus. Rien
        // ne sort de la fenêtre tant que l'archive n'a pas été relue : elle
        // dépasse un moment sa borne, et la prochaine rotation en ligne
        // archivera. Les retraits préparés sont simplement oubliés.
        neu = alle;
        await sSet(EVENTLOG_KEY, neu);
        await liveStandSchreiben(standVorherLive, 0);
        try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
        return ev;
      }
      // Le total de l'archive, que plus aucune lecture ne donne gratuitement
      // puisqu'on ne la lit plus en entier. `null` = « je ne sais pas » : on
      // archive quand même (conserver passe avant alerter) et on se taira.
      const standVorher = await archivStandLesen();
      const nurNeu = new Map([...nachTag].map(([k, v]) => { const da = new Set((gelesen.get(k) || []).map((x) => x && x.id).filter(Boolean)); return [k, v.filter((x) => !(x && x.id && da.has(x.id)))]; })); const echtNeu = [...nurNeu.values()].reduce((n, v) => n + v.length, 0); const standNachher = standVorher == null ? null : standVorher + echtNeu;   /* F3 bis (M4 T41, 14.11.2026 ; écart S2 VERLAUF-DOPPELZAEHLUNG-ARCHIV-01, banc sim5-n484-paquet-02 ②) — LE COMPTEUR NE SUIT PLUS `ueberlauf.length`, MAIS CE QUI ENTRE VRAIMENT. `logEreignis` tourne dans `sSeriell`, qui enveloppe le rappel ENTIER dans `mitWiederholung` (dix reprises) : à la reprise, les écritures d'archive ont déjà abouti, le contenu est protégé par la déduplication par `id` (perf-0311, plus bas), mais le compteur avançait de `ueberlauf.length` à CHAQUE reprise — mesuré : 500 pour 50 entrées, et c'est le compteur qui porte le seuil d'alerte. Les entrées neuves sont donc comptées UNE fois, ici, avant la marque de franchissement, qui se décide sur le même chiffre. */
      // 02.09.2026 — décision de Proprietaire, les 245 : RIEN N'EST JETÉ EN DOUCE,
      // au second seuil comme au premier. Ce qui est remplacé :
      // `[...archiv, ...ueberlauf].slice(-ARCHIV_MAX)` — la borne coupait par
      // la TÊTE, donc à 4000 archives la doyenne quittait la maison sans
      // procès-verbal, alors que la l.33 promet le contraire. La borne était
      // un CHOIX documenté (ARCHIV_MAX, la portée « performances ») ; il est
      // renversé : `ARCHIV_MAX` cesse d'être une guillotine et devient le
      // SEUIL D'ALERTE que le journal se dit à lui-même. Le franchissement
      // laisse sa propre entrée (doctrine n°158 : une écriture qui ne se
      // journalise pas est une faute — ici l'écriture EST le journal, sa
      // trace s'ajoute donc dans la même passe, jamais par un appel
      // récursif à logEreignis, qui se bloquerait sur `sSeriell`).
      //
      // 08.10.2026 · clause 480 — LE TOTAL NE SE LIT PLUS DANS LA VALEUR QU'ON
      // ÉCRIT. Avant, `vorher.length` et `zusammen.length` tombaient de la
      // lecture de l'archive entière ; c'est précisément cette lecture-écriture
      // qu'on supprime. Le total vient donc du compteur
      // (`EVENTLOG_ARCHIV_STAND_KEY`). Quand il est inconnu (`null`), on
      // n'invente pas de franchissement : la marque se tait. Conserver passe
      // avant alerter, et une alerte fausse serait pire que tardive.
      const marke = (standVorher != null
        && standVorher <= ARCHIV_MAX && standNachher > ARCHIV_MAX)
        ? [{
            // 03.09.2026 (17 h) — CE CODE A UN NOM, MAINTENANT. Écrit hors de
            // `logEreignis`, il échappait au balayage de K-1676 : aucun
            // libellé, l'écran Verlauf le rendait par le repli brut (« verlauf
            // archiv grenze ueberschritten ») hors tt(). Le libellé vit dans
            // `verlauf/aktionen.js#AKTION_LABEL`, et le balayage lit désormais
            // CE fichier nommément.
            id: rid(), ts: new Date().toISOString(), domaene: "system",
            aktion: "verlauf_archiv_grenze_ueberschritten",
            akteur: "System", rolle: null, ref: null,
            details: { archiv: standNachher, grenze: ARCHIV_MAX }, demo: !!demo,
          }]
        : [];
      // 08.10.2026 · clause 480 — ON N'ÉCRIT QUE LES TRANCHES TOUCHÉES.
      // C'est tout le correctif : une entrée qui déborde fait écrire L'HEURE
      // de cette entrée (clause 480 : son JOUR ; FILE-CLIENTE, 25.10 : son
      // heure, parce qu'un jour de staging pèse ~2,9 Mo et non les ~130 ko
      // que la clause 480 avait estimés), pas les douze mille qui la
      // précèdent.
      // L'ancienne clef unique (`EVENTLOG_ARCHIV_KEY`) n'est plus écrite du
      // tout — elle se lit encore, et elle ne bougera plus jamais.
      // La marque de franchissement rejoint la DERNIÈRE tranche touchée :
      // celle-là est lue et écrite de toute façon, donc elle ne coûte rien de
      // plus, et la marque reste dans le même ordre qu'avant.
      const tage = [...nachTag.keys()];
      const letzte = tage[tage.length - 1];
      for (const k of tage) {
        // perf-0311 : une tranche ne se réécrit que si elle CHANGE — une entrée
        // déjà archivée (rejeu de la file, deux fenêtres) n'y entre pas deux fois.
        // perf-0311 : la déduplication par `id` est faite une fois, au-dessus (`nurNeu`) — une entrée déjà
        const dazu = k === letzte ? [...nurNeu.get(k), ...marke] : nurNeu.get(k);   // archivée (rejeu de la file, deux fenêtres) n'y entre pas deux fois ; le compteur suit le même chiffre
        if (dazu.length) await sSet(k, [...gelesen.get(k), ...dazu]);
      }
      // Le compteur suit. Inconnu, il reste inconnu : le réécrire avec un
      // chiffre deviné ferait mentir la seule source du seuil.
      if (standNachher != null) {
        await sSet(EVENTLOG_ARCHIV_STAND_KEY,
          { anzahl: standNachher + marke.length, stand: new Date().toISOString() });
      }
      // n°484 — MAINTENANT que l'archive porte ces entrées, les tranches vives
      // les rendent. Jamais avant : l'ordre est la seule chose qui garantit
      // qu'aucune entrée ne tombe entre les deux écritures.
      for (const k of liveKuerzen) await sSet(k.key, k.rest);
    }
    await sSet(EVENTLOG_KEY, neu);
    await liveStandSchreiben(standVorherLive, ueberlauf.length);
    try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
    return ev;
  });
}

// ============================================================
//  05.09.2026 (S59) — « 1 REFUS TRACÉ » : LA MAISON JOURNALISAIT LES
//  ÉCRITURES, JAMAIS LES REFUS.
//
//  MESURÉ (FEHLER-GESEHEN, S59) : le droit `kosten` retiré à un statisticien
//  fait bien refuser la porte — et il ne reste RIEN. Le cahier attend « refus
//  serveur tracé » ; le journal, lui, n'a jamais eu d'entrée pour un acte qui
//  N'A PAS eu lieu. Un droit retiré était donc invisible après coup : on
//  savait qu'il avait été retiré (`rechte_geaendert`), jamais qu'il avait
//  effectivement mordu, ni où, ni sur qui.
//
//  UN REFUS EST UN FAIT. Il entre au Verlauf comme les autres, avec ce que la
//  garde connaît : le DOMAINE (`domaene`), la PORTE exacte qui a refusé
//  (`ref`/`details.porte`), le RÔLE qui essayait, et le MOTIF — la phrase
//  même qui est rendue à l'appelant.
//
//  SANS DOUBLON PAR REJEU. Un écran qui se re-rend, une sonde qui rejoue, un
//  bouton cliqué trois fois de suite : c'est le MÊME fait. La clé est donc
//  DÉTERMINISTE À LA MINUTE — domaine · porte · rôle · minute — et deux
//  gardes la lisent : un cache de session (le cas courant, sans I/O) et le
//  journal lui-même (le rechargement de page, qui vide le cache mais pas le
//  journal). Le grain d'une minute est un choix : plus fin, un double-clic
//  écrirait deux fois ; plus large, un refus réel de 14 h 02 se perdrait
//  derrière celui de 14 h 00.
//
//  Best-effort, comme toute trace : un refus reste un refus même si le
//  journal est plein. La garde ne dépend jamais de sa trace.
// ============================================================
export const ZUGRIFF_VERWEIGERT = "zugriff_verweigert";

/** La clé du refus, à la MINUTE. Deux refus identiques dans la même minute
 *  sont le même fait ; la minute suivante en est un nouveau. */
export function zugriffSchluessel({ domaene, porte, rolle } = {}, jetzt = new Date()) {
  let minute;
  try { minute = new Date(jetzt).toISOString().slice(0, 16); } catch { minute = "?"; }
  return ["zugriff", domaene || "?", porte || "?", rolle || "?", minute].join("|");
}

// Le cache de session : borné, pour qu'une application ouverte une journée ne
// garde pas une clé par minute et par porte jusqu'au soir.
const ZUGRIFF_GESEHEN = new Set();
const ZUGRIFF_GESEHEN_MAX = 400;

/** Écrit UN refus au Verlauf. Rend l'entrée, ou `null` si le même refus est
 *  déjà écrit pour cette minute. Ne jette jamais. */
export async function zugriffVerweigert(
  { domaene, porte, rolle, grund } = {}, jetzt = new Date()) {
  // S087-5 — LA MARQUE SURVIVAIT A L'ECHEC. `ZUGRIFF_GESEHEN.add` passait
  // AVANT `logEreignis` ; si celui-ci jetait, le `catch` rendait `null` mais la
  // marque restait, et le MEME refus etait saute pour tout le reste de la
  // minute — un refus d'acces jamais journalise, sur le registre qui sert
  // justement a les compter. La clef est donc declaree hors du `try` et retiree
  // quand rien n'a pu etre ecrit.
  let schluessel = null;
  try {
    schluessel = zugriffSchluessel({ domaene, porte, rolle }, jetzt);
    if (ZUGRIFF_GESEHEN.has(schluessel)) return null;
    if (ZUGRIFF_GESEHEN.size >= ZUGRIFF_GESEHEN_MAX) ZUGRIFF_GESEHEN.clear(); ZUGRIFF_GESEHEN.add(schluessel);   // W3 · 27.10 : la marque se pose AVANT l'attente — trente refus simultanés (planFolger d'un profil sans droit « dateien ») passaient tous le `has` pendant la lecture, et la file du Verlauf s'engorgeait plusieurs minutes
    const tabellen = verlaufModus() === "tables" || verlaufNurEinfuegen(), log = tabellen ? [] : await verlaufBereit(() => sGet(EVENTLOG_KEY, []));   // SIM5 : le doublon se juge sur ce qui est en route aussi · r35 (27.10.2026, Entscheid a) : en 'tables' le KV ne se lit plus, le doublon se juge au SERVEUR (id tirée de la clé, verlauf_anhaengen idempotent)
    const schon = (Array.isArray(log) ? log : []).some((e) =>
      e && e.aktion === ZUGRIFF_VERWEIGERT && e.details && e.details.schluessel === schluessel);
    /* (la marque est posée plus haut ; l'échec la retire toujours, S087-5) */
    if (schon) return null;
    return await logEreignis({
      domaene: domaene || "app", aktion: "zugriff_verweigert",
      rolle: rolle || null, ref: porte || null, grund: grund || null, ...(tabellen ? { id: zugriffId(schluessel) } : {}),
      details: { domaene: domaene || null, porte: porte || null, rolle: rolle || null, schluessel },
    });
  } catch (e) {
    if (schluessel) ZUGRIFF_GESEHEN.delete(schluessel);
    console.warn("[zugriff_verweigert]", e);
    return null;
  }
}

// ============================================================
//  15.08 · DÉFAUT n°160 — UNE RECTIFICATION QUI NE QUITTE PAS LE JOURNAL.
//
//  TEST 6, clause 5, mesurée en production : l'entrée « Erfolgreich →
//  Ausfallschicht unbezahlt » (T6-BAU-AUSFALL, lundi 10.08) a été rectifiée
//  — « die Schicht war NICHT ausgefallen » — et le Wochenplan a continué
//  d'afficher **AUSFALL · UNBEZAHLT**, sans un mot. Le mot « richtiggestellt »
//  n'apparaissait nulle part sur l'écran qui porte la valeur démentie.
//
//  CAUSE, famille (iii) — un déclencheur qui manque : la rectification porte
//  DÉJÀ tout ce qu'il faut pour être ramenée à l'écran (l'entrée corrigée
//  garde `ref = {weekTag, bi, tag, baustelle, datum}`), et rien n'allait le
//  chercher. Ce n'est PAS un appel à muter la donnée métier : un commentaire
//  de journal qui changerait une paie en silence serait pire que le mal.
//  On SIGNALE, on ne réécrit pas.
//
//  La jointure vit ici, pure : une rectification pointe son entrée d'origine
//  (`ref.korrigiert`), et c'est l'origine qui porte les coordonnées.
// ============================================================
/** Les rectifications qui visent une entrée dont le `ref` couvre `bezug`.
 *  `bezug` = sous-ensemble de clés à faire correspondre (weekTag, bi, tag…). */
export function richtigstellungenZu(log, bezug, auchArchiv = null) {
  // 02.09.2026, agents — « la rectification du n°160 meurt avec l'âge du
  // journal ». L'origine porte les coordonnées ; dès qu'elle sort des 500 de
  // la fenêtre vive, la paire était jetée et l'écran réaffichait la valeur
  // démentie. La jointure lit donc aussi le tableau des ARCHIVES quand on le
  // lui donne. Elle reste pure : c'est l'appelant qui apporte la mémoire
  // longue (voir `richtigstellungenMitArchiv` ci-dessous).
  const eintraege = Array.isArray(auchArchiv) && auchArchiv.length
    ? [...(Array.isArray(log) ? log : []), ...auchArchiv]
    : (Array.isArray(log) ? log : []);
  const schluessel = Object.keys(bezug || {});
  if (!schluessel.length) return [];
  const nachId = new Map(eintraege.map((e) => [e && e.id, e]));
  const passt = (ref) => !!ref && schluessel.every((k) => {
    const a = ref[k], b = bezug[k];
    return a != null && b != null && String(a) === String(b);
  });
  return eintraege
    .filter((e) => e && e.aktion === "eintrag_richtiggestellt")
    .map((e) => ({ e, quelle: nachId.get(e.ref && e.ref.korrigiert) || null }))
    .filter(({ quelle }) => quelle && passt(quelle.ref))
    .map(({ e, quelle }) => ({
      id: e.id, ts: e.ts, akteur: e.akteur, grund: e.grund || "",
      korrigierteAktion: quelle.aktion,
      vorher: quelle.vorher == null ? null : quelle.vorher,
      nachher: quelle.nachher == null ? null : quelle.nachher,
    }))
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
}

/** 03.09.2026, agents (banc spur-verlauf-kern) — L'ARCHIVE RÉDUITE À CE QUI
 *  PEUT PORTER UNE MARQUE : les rectifications, et les entrées qu'une
 *  rectification vise. Le reste des archives — des milliers d'écritures
 *  mortes, et plus aucune borne depuis que `ARCHIV_MAX` est devenu un seuil
 *  d'alerte — n'a rien à faire dans la jointure. L'écran du plan la calcule
 *  UNE fois et la partage entre ses quinze panneaux de jour. Aucune paire ne
 *  peut s'y perdre : la cible est cherchée parmi les rectifications des DEUX
 *  sources, quelle que soit celle où dort l'entrée d'origine.
 *  Rend un tableau, jamais null. */
export function richtigstellungsArchiv(archiv, vive = []) {
  const arch = Array.isArray(archiv) ? archiv : [];
  const ist = (e) => !!e && e.aktion === "eintrag_richtiggestellt";
  const ziele = new Set([...(Array.isArray(vive) ? vive : []), ...arch]
    .filter(ist).map((e) => e.ref && e.ref.korrigiert).filter(Boolean));
  return arch.filter((e) => ist(e) || (e && ziele.has(e.id)));
}

/** 02.09.2026, agents — LA MÉMOIRE LONGUE DE LA RECTIFICATION.
 *  La marque d'écran (`RichtigstellungMarke.jsx`) ne lisait que la fenêtre
 *  vive : quinze jours d'exploitation suffisaient à faire disparaître une
 *  rectification, et le Wochenplan réaffichait « AUSFALL · UNBEZAHLT » sans un
 *  mot — le défaut n°160 revenait tout seul. Ce point d'entrée-ci apporte les
 *  DEUX sources ; il ne réécrit rien, il retrouve la paire. */
export async function richtigstellungenMitArchiv(bezug) { if (verlaufGanzAus()) return [];
  const vive = verlaufListe(), archiv = await richtigstellungsArchivGezielt(vive);   // W2 P16 : l'archive CIBLÉE (fin de fichier) — la même paire, sans les 33 Mo
  return richtigstellungenZu(await vive, bezug, archiv);
}

/** La fenêtre vive du KV, le plus récent d'abord ; filtrable par domaine. */
export async function verlaufListeKv(domaene = null, spanne = null) { if (verlaufGanzAus()) return [];   // OPT-01 : voir spanneWeit, en fin de fichier
  const log = await verlaufBereit(() => sGet(EVENTLOG_KEY, []));   // SIM5 : une ligne en route se relit
  const heute = Array.isArray(log) ? log : [];
  // ============================================================
  //  12.10.2026 · n°484 — LA FENÊTRE VIVE SE RASSEMBLE ICI.
  //
  //  `state:eventlog` est la tranche du JOUR EN COURS ; les jours précédents
  //  de la fenêtre vivent dans `state:eventlog_tag_<jour>`, ramenés en UN
  //  SEUL aller-retour. Les vingt lecteurs reçoivent EXACTEMENT ce qu'ils
  //  recevaient : un tableau, le plus récent d'abord. C'est la condition
  //  posée au correctif, la même que la clause 480 s'était posée.
  //
  //  L'ORDRE EST CELUI DES TRANCHES, PUIS L'INVERSE DE L'ÉCRITURE — et c'est
  //  la seule forme qui rende EXACTEMENT ce qu'un tableau unique rendait :
  //
  //   · la tranche du jour en cours vient d'abord, parce qu'elle EST le jour
  //     en cours : aucune autre tranche ne peut porter une entrée d'après,
  //     chaque entrée de ce jour-ci étant dans celle-là par construction ;
  //   · puis les jours précédents, du plus récent au plus ancien — la clef
  //     porte la date, donc l'ordre des clefs EST l'ordre du temps, et
  //     « ohne-datum » n'a pas de rang : sans date, on est le plus vieux,
  //     comme la lecture de l'archive et le trop-plein le disent déjà ;
  //   · DANS une tranche, l'inverse de l'ordre d'écriture, c'est-à-dire mot
  //     pour mot le `reverse()` d'avant.
  //
  //  POURQUOI PAS UN TRI PAR HORODATAGE. Essayé, mesuré, jeté : deux traces
  //  de la même milliseconde sont fréquentes (une porte qui décide et
  //  journalise d'un trait), un tri stable les laissait donc dans l'ordre
  //  d'écriture, donc RETOURNÉES. Et un tri par `ts`, même départagé par le
  //  rang d'écriture, fait descendre la trace qu'on vient d'écrire sous une
  //  entrée plus vieille dès que l'horloge du poste recule — ce que le
  //  calendrier simulé du VT10F fait pour de vrai (banc g1 Durchführung :
  //  horloge au 06.10 à 22 h, entrées déjà écrites au 07.10 à 18 h). L'écran
  //  Verlauf doit montrer en tête ce que la main vient de faire ; c'est la
  //  tranche qui dit le jour, pas l'horodatage de chaque ligne.
  //
  //  UNE LECTURE TRONQUÉE OU TOMBÉE NE SE TAIT PAS, et elle rend au moins le
  //  jour en cours : amputé valant mieux que vide, et jamais en silence.
  // ============================================================
  let scheiben = [], luecke = false;   // W2 P16 : une lecture incomplète se MARQUE aussi sur le tableau (verlaufMarkiert)
  try {
    const { zeilen, abgeschnitten } = await liveScheibenGemerkt(spanne);   // PERF WP3 : voir en fin de fichier
    if (abgeschnitten) { luecke = true;
      console.warn("[verlauf] fenêtre vive tronquée par le plafond du serveur : "
        + zeilen.length + " tranches lues, il y en a peut-être davantage");
    }
    scheiben = zeilen.filter((z) => Array.isArray(z.wert) && z.wert.length);
  } catch (e) { luecke = true;
    console.warn("[verlauf] tranches de la fenêtre vive non lues ; seul le jour en cours est rendu", e);
  }
  const ohne = (k) => (String(k).endsWith("ohne-datum") ? 1 : 0);
  scheiben.sort((a, b) => (ohne(a.key) - ohne(b.key)) || String(b.key).localeCompare(String(a.key)));
  const arr = heute.slice().reverse();
  for (const z of scheiben) for (let i = z.wert.length - 1; i >= 0; i--) arr.push(z.wert[i]);
  return verlaufMarkiert(domaene ? arr.filter((e) => e.domaene === domaene) : arr, luecke);
}

// ============================================================
//  P15 (26.10.2026) — LES DEUX LECTURES, ET CHAQUE ENTRÉE DANS UNE SEULE.
//
//  'kv' et 'dual' : exactement la lecture d'avant (en 'dual' le KV est encore
//  complet : la table n'en est qu'une copie). 'tables' : r35 (27.10.2026,
//  Entscheid a) — la TABLE SEULE, chaque entrée dans UNE des deux listes
//  selon SON heure : fenêtre vive = les LIVE_TAGE derniers jours, archive =
//  avant. Quatre lecteurs concatènent les deux listes (VerlaufView,
//  dokumentation, erfahrung, RichtigstellungMarke) : la borne est la même des
//  deux côtés, aucune entrée ne s'y montre deux fois. (Avant r35 la table était
//  unie au KV figé ; la reprise `verlauf_uebernahme_aus_kv` le rend inutile.)
// ============================================================

/** Verlauf le plus récent d'abord ; filtrable par domaine. */
export async function verlaufListe(domaene = null, spanne = null) { if (verlaufGanzAus()) return [];
  if (verlaufModus() !== "tables") return (await mitTabelleLesen()) ? kvMitTabelle(verlaufListeKv(domaene, spanne), tabellenTeil(domaene, spanne, liveGrenze(), null)) : verlaufListeKv(domaene, spanne);   // K4-KOLL-EVENTLOG : le KV figé + la table, lue comme en 'tables' (≤ 5000, une coupe se dit — K3-PRÜFER-E #36 ①)
  // r35 (27.10.2026, Entscheid a) — en 'tables', LA TABLE SEULE. Le KV
  // (fenêtre vive, tranches, archive) n'est plus relu : `verlauf_uebernahme_aus_kv`
  // l'a copié dans la table avant la bascule (docs/BETRIEB-VERLAUF-TABELLE.md),
  // et la ligne de lecture de `state:eventlog*` peut alors s'armer sans couper
  // un lecteur. Un profil sans le menu lit par `verlauf_seite` ses propres
  // lignes ; une table illisible se DIT (`unvollstaendig`), jamais un vide muet.
  return tabellenTeil(domaene, spanne, liveGrenze(), null);
}

export async function verlaufArchiv(domaene = null, spanne = null) { if (verlaufGanzAus()) return [];
  if (verlaufModus() !== "tables") return (await mitTabelleLesen()) ? kvMitTabelle(verlaufArchivKv(domaene, spanne), tabellenTeil(domaene, spanne, null, liveGrenze())) : verlaufArchivKv(domaene, spanne);   // K4-KOLL-EVENTLOG : idem pour l'archive (lue au clic)
  return tabellenTeil(domaene, spanne, null, liveGrenze());   // r35 : la table seule, comme verlaufListe
}

/** P15 : la part de la table pour une lecture (fenêtre vive ou archive).
 *  `ab`/`vor` bornent côté table ; une spanne lisible borne en plus. r35 : la
 *  table est la seule source en 'tables' — un échec ou une coupe rend ce qui
 *  a été lu, MARQUÉ `unvollstaendig` (VerlaufView l'affiche). */
async function tabellenTeil(domaene, spanne, ab, vor) {
  const weit = spanneWeit(spanne);
  let von = ab, bis = vor;
  if (weit) {
    const wv = weit.von + "T00:00:00.000Z";
    const wb = new Date(Date.parse(weit.bis + "T00:00:00.000Z") + 86400000).toISOString();
    von = !von || wv > von ? wv : von;
    bis = !bis || wb < bis ? wb : bis;
    if (von >= bis) return [];
  }
  try {
    const { eintraege, abgeschnitten } = await tabelleLesen({ domaene, von, bis });
    if (abgeschnitten) console.warn("[verlauf] table du journal tronquée à " + eintraege.length + " entrées");
    return verlaufMarkiert(eintraege, abgeschnitten);
  } catch (e) {
    console.warn("[verlauf] table du journal non lue — Quelle fehlt", e);
    return verlaufMarkiert([], true);
  }
}

// ============================================================
//  08.10.2026 · clause 480 — LA LECTURE RASSEMBLE LES DEUX FORMES.
//
//  Les quatre lecteurs de l'archive (VerlaufView, RichtigstellungMarke,
//  erfahrung/lesen, dokumentation/repository) reçoivent EXACTEMENT ce qu'ils
//  recevaient : un tableau d'entrées, le plus récent d'abord. Ils n'ont rien
//  à changer, et c'est la condition posée au correctif.
//
//  DEUX SOURCES, parce qu'on ne migre aucune donnée : l'ancienne clef unique
//  (4 139 entrées en production, 7 266 au staging, figées) ET les tranches de
//  jour, ramenées en UN SEUL aller-retour par `sGetPraefix`. Les clefs des
//  tranches portent la date, donc l'ordre alphabétique des clefs EST l'ordre
//  chronologique — sauf `ohne-datum`, qui n'a pas de rang et se range à la
//  fin, derrière tout ce qui est daté.
//
//  LE TRI EST PAR HORODATAGE, et c'est un changement assumé. L'ancienne clef
//  rendait l'ordre d'écriture ; à la couture entre elle et la première
//  tranche, cet ordre et l'ordre des dates ne coïncident plus forcément (la
//  dernière entrée de l'ancienne archive et la première tranche datent du
//  même jour). On trie donc sur `ts`, le seul rang que le cahier §1 reconnaît
//  (« chaque événement doit être précisément daté »). Pour un tableau déjà
//  chronologique, le résultat est celui d'avant.
//
//  UNE LECTURE TRONQUÉE NE SE TAIT PAS. Si le plafond du serveur a coupé la
//  réponse, on le DIT à la console : une archive incomplète affichée comme
//  entière est le piège « un inconnu montré comme un fait ». Et si la lecture
//  par préfixe échoue tout court, on rend au moins l'ancienne clef : amputé
//  valant mieux que vide, et jamais en silence.
// ============================================================
async function verlaufArchivKv(domaene = null, spanne = null) {   // OPT-01 : voir spanneWeit, en fin de fichier
  const log = await sGet(EVENTLOG_ARCHIV_KEY, []);
  const alt = Array.isArray(log) ? log : [];
  let scheiben = [], luecke = false;   // W2 P16 : voir verlaufMarkiert
  try {
    const { zeilen, abgeschnitten } = await scheibenLesen(EVENTLOG_ARCHIV_TAG_PRAEFIX, spanne);
    if (abgeschnitten) { luecke = true;
      console.warn("[verlauf] archive tronquée par le plafond du serveur : "
        + zeilen.length + " tranches lues, il y en a peut-être davantage");
    }
    for (const z of zeilen) if (Array.isArray(z.wert)) scheiben = scheiben.concat(z.wert);
  } catch (e) { luecke = true;
    console.warn("[verlauf] tranches de l'archive non lues ; seule l'archive ancienne est rendue", e);
  }
  const arr = [...alt, ...scheiben]
    .sort((a, b) => String((b && b.ts) || "").localeCompare(String((a && a.ts) || "")));
  return verlaufMarkiert(domaene ? arr.filter((e) => e.domaene === domaene) : arr, luecke);
}

// ============================================================
//  n°192 — CE QUE LE CLIC A COUVERT, nommé.
//
//  Mesuré au TEST 27 : « Ganze Woche bestätigen » sur DEUX Schichten fait
//  passer le Verlauf de 381 à **382** entrées — UNE seule ligne, où aucun des
//  deux jours n'est nommé. Le Wortlaut demande l'inverse : « chaque jour est
//  traité individuellement dans le Verlauf ».
//
//  L'information n'a jamais manqué. `wocheBestaetigen`
//  (`bestaetigung/repository.js`) range depuis toujours
//  `details:{anzahl, schichten:[schichtKey…]}`, sous un commentaire qui dit mot
//  pour mot « CE QUE LE CLIC A COUVERT, écrit noir sur blanc ». Personne ne la
//  lisait — exactement comme `details.geloescht` avant le n°129.
//
//  Le `schichtKey` s'écrit `b<bloc>:t<jour>:p<ligne>` : on en tire le JOUR,
//  parce qu'un humain lit « Mittwoch », pas « b2:t3:p0 ». Repli sur la clé
//  brute si elle ne se laisse pas lire, et JAMAIS de levée : le journal est
//  append-only et contiendra toujours ce que d'anciennes versions y ont mis.
// ============================================================
/** Les jours couverts par une entrée de Verlauf, dans l'ordre d'écriture et
 *  sans doublon. Rend `{ tage: string[], anzahl: number }`, ou `null` quand
 *  l'entrée ne couvre rien de nommable. `tagName` vient de l'appelant (DAYS
 *  traduit) — cette fonction ne connaît ni i18n ni React. */
export function gedeckteTage(details, tagName = (i) => String(i)) {
  try {
    if (!details || typeof details !== "object") return null;
    const keys = (Array.isArray(details.schichten) ? details.schichten : [])
      .filter((k) => typeof k === "string" && k);
    if (!keys.length) return null;
    const tage = [];
    for (const k of keys) {
      const m = /(?:^|:)t([0-6])(?::|$)/.exec(k);
      const nom = m ? String(tagName(Number(m[1]))) : k;
      if (!tage.includes(nom)) tage.push(nom);
    }
    const a = Number(details.anzahl);
    return { tage, anzahl: Number.isFinite(a) && a > 0 ? a : keys.length };
  } catch { return null; }
}
// ============================================================
//  22.10.2026 · SIM5 — LA LIGNE DE VERLAUF NE TIENT PLUS LA PORTE QUI L'ÉCRIT.
//
//  LA CAUSE, reproduite au staging (fenêtre « Problème CPU », essai à deux
//  navigateurs, 10:13 UTC) et lue au source. Une porte métier s'exécute DANS
//  la file de SA clé (`seriellesRepository` → `sSeriell(KOORD_KEY, …)`) ;
//  après son `sSet`, elle fait `await spure(…)`, et `spure` est
//  `await logEreignis(…)`, c'est-à-dire `sSeriell(EVENTLOG_KEY, …)` : UNE
//  AUTRE FILE, avec sa lecture, son écriture et sa rotation du jour. Le
//  maillon de la clé métier reste donc ouvert jusqu'à ce que le JOURNAL ait
//  fini. Au staging, une requête du journal prend de 4 à 20 s, avec des
//  reprises sur collision. Sonde des files au moment du blocage :
//  `state:koordination` BLOQUÉE, `state:eventlog` BLOQUÉE ; `state:notifv2`,
//  `state:eventlog_stand` et `state:lehren` LIBRES.
//
//  CE QUE ÇA COÛTAIT, et ce n'est pas une lenteur : le geste SUIVANT sur la
//  même clé n'atteignait JAMAIS son propre `sSet`. Il n'entrait donc pas dans
//  `ausstand:*` — il n'existait que dans la mémoire de l'onglet, et fermer
//  l'onglet perdait la saisie. La doctrine B (« une saisie ne se perd pas »)
//  tombait par la TRACE, pas par le réseau.
//
//  LA RÈGLE, ÉCRITE UNE FOIS ICI. Aucune porte métier n'attend sa ligne de
//  Verlauf à l'intérieur de la file de sa clé. La ligne PART SANS ÊTRE
//  ATTENDUE, elle est déposée sur le DISQUE avant de partir, et elle y attend
//  tant qu'elle n'est pas écrite. Les dix-neuf `spure` de la maison
//  (koordination, verwaltung, fuhrpark, antraege, notation, notifications,
//  bestaetigung, dokumentation, ln ×3, smart, todo, projekte, datencenter,
//  auditMappe, ketten, erfahrung, nichtkonformitaeten — environ 215 appels)
//  passent par `ohneWarten(…)`.
//
//  CE QUE CE LOT NE CHANGE PAS, ET C'EST VOULU.
//
//  ① `logEreignis` garde son contrat À LA LETTRE : même signature, même
//     valeur rendue (l'entrée `ev`), même rejet. Elle est AWAITÉE pour sa
//     valeur par des appelants qui ont besoin de l'entrée ÉCRITE —
//     `verlauf/repository.js` l.206 (`const eintrag = await logEreignis({`)
//     bâtit la Richtigstellung sur l'`id` de l'entrée, et le Gate Sweep
//     épingle cette ligne comme preuve du contrôle AUDIT de
//     `verlaufRepository.richtigstellen` ; des bancs lisent `ev.akteur`,
//     `ev.rolle`, `orig.id`. C'est le chemin « attendre si on en a besoin »,
//     et il reste ouvert, inchangé.
//
//  ② LE TEXTE DES APPELS NE BOUGE PAS. `logEreignis({ domaene: "…" })` reste
//     écrit tel quel partout. Ce n'est pas une coquetterie : les gardes de
//     cette maison surveillent ce NOM dans le corps des portes — le détecteur
//     d'écritures muettes (`agenten-spur-stille-schreibungen`, n°158, regex
//     `/logEreignis\(|spure\(|[a-zA-Z]+Spur\(/`) et le moteur du Gate Sweep
//     pour son contrôle AUDIT. Renommer l'appel aurait rendu muettes, aux
//     yeux de leurs propres gardes, deux cents portes qui tracent. On
//     n'enveloppe donc pas le NOM, on enveloppe la PROMESSE.
//
//  LA FILE DURABLE, ET CE QU'ELLE PROMET. `localStorage` est synchrone : la
//  ligne est sur le disque AVANT que la requête ne parte — un onglet fermé,
//  un journal figé ou une page qui meurt ne la perdent pas, et
//  `verlaufNachholen()` la renvoie. Une ligne déjà en route est ATTENDUE,
//  jamais doublée (`VERLAUF_UNTERWEGS`) : l'idée vient du `spurOhneWarten`
//  que la fenêtre « Problème CPU » a écrit le même jour dans `storage.js`
//  pour les traces de fusion, et elle est reprise telle quelle.
//
//  LE CHIFFRE, ET SA RAISON. `VERLAUF_FRIST_MS = 60_000` ne borne PAS
//  `logEreignis` — celui qui l'attend veut son vrai résultat. Il borne la
//  promesse que le REGISTRE garde d'elle, pour qu'une lecture du Verlauf ou un
//  renvoi n'attende pas un journal mort. Soixante secondes, soit TROIS FOIS le
//  pire mesuré au staging (20 s par requête) : en deçà on rejouerait une
//  écriture lente mais réelle, donc un doublon ; au delà une lecture
//  attendrait trop longtemps.
//
//  LE COÛT, NOMMÉ. Si une écriture aboutit APRÈS cette borne, le renvoi peut
//  écrire la ligne deux fois. C'est assumé, et la maison l'a déjà écrit
//  ailleurs : un doublon vaut mieux qu'une perte. Rien de métier n'en dépend —
//  le Verlauf est un journal, il ne commande rien.
//
//  ⚠ ÉCRITE EN FIN DE FICHIER À DESSEIN. `verlauf.js` est cité PAR NUMÉRO DE
//  LIGNE par les artefacts du LAUF 4 (l.11, 108, 114, 142, 155, 222, 225, 304,
//  313, 333, 367, 433, 492, 494, 495, 556, 569) ; la citation l.313 porte
//  l'ACTE « kv:state:eventlog lu ici pour être réécrit », et elle est intacte.
//  Rien n'est inséré dans le corps : les seuls changements y sont la
//  RÉÉCRITURE SUR PLACE des lignes 312, 568 (l'enveloppe de `logEreignis`,
//  dont les lignes 313 à 567 ne bougent pas d'un caractère) et des lignes 628
//  et 727 (les deux lectures du journal, qui gardent leur acte et gagnent leur
//  attente). Le fichier garde exactement le même nombre de lignes dans son
//  corps.
// ============================================================
const VERLAUF_OFFEN_KEY = "verlauf:offen";
const VERLAUF_FRIST_MS = 60_000;
const VERLAUF_OFFEN_MAX = 500;        // même borne que la fenêtre vive
const VERLAUF_UNTERWEGS = new Map();  // id → promesse BORNÉE : attendue, jamais doublée
let verlaufNr = 0;
const verlaufSpurId = () =>
  Date.now().toString(36) + "-" + (verlaufNr++).toString(36) + "-" + Math.random().toString(36).slice(2, 8);

/** La file durable, telle que le disque la rend. Sans disque : une liste vide,
 *  et la ligne part quand même — sans filet, mais elle part. */
function verlaufOffeneListe() {
  try {
    const v = localStorage.getItem(VERLAUF_OFFEN_KEY);
    const l = v ? JSON.parse(v) : [];
    return Array.isArray(l) ? l : [];
  } catch { return []; }
}
/** Rend VRAI si le disque a pris la ligne. La borne est celle de la fenêtre
 *  vive : une file qui enfle sans fin serait un second défaut. */
function verlaufVormerken(z) {
  try {
    const l = verlaufOffeneListe();
    l.push(z);
    localStorage.setItem(VERLAUF_OFFEN_KEY, JSON.stringify(l.slice(-VERLAUF_OFFEN_MAX)));
    return true;
  } catch { return false; }
}
function verlaufAustragen(id) {
  try {
    localStorage.setItem(VERLAUF_OFFEN_KEY,
      JSON.stringify(verlaufOffeneListe().filter((z) => !z || z.id !== id)));
  } catch { /* elle repartira : un doublon vaut mieux qu'une perte */ }
}
/** Ce que le REGISTRE garde d'une écriture en cours : une promesse qui se
 *  tient TOUJOURS, dans un sens ou dans l'autre. L'écriture elle-même n'est
 *  pas bornée — c'est la promesse qu'on garde d'elle qui l'est. */
function verlaufBeobachten(id, lauf) {
  let uhr = null;
  const p = Promise.race([
    lauf.then(() => true, () => false),
    new Promise((r) => { uhr = setTimeout(() => r(false), VERLAUF_FRIST_MS); }),
  ]).then((ok) => {
    if (uhr != null) clearTimeout(uhr);
    if (ok) verlaufAustragen(id);
    if (VERLAUF_UNTERWEGS.get(id) === p) VERLAUF_UNTERWEGS.delete(id);
    return ok;
  });
  VERLAUF_UNTERWEGS.set(id, p);
  return p;
}

/** L'ENVELOPPE DE `logEreignis` : la ligne est DÉPOSÉE sur le disque, puis
 *  l'écriture part. Ce qui est rendu à l'appelant est la promesse de
 *  `logEreignis` elle-même — même valeur, même rejet, même attente pour qui
 *  en a besoin. Le dépôt ne fait jamais doublon : l'écriture qui aboutit
 *  retire sa ligne de la file. */
/** 24.12 · A5 — serveur en panne (5xx, 408, 429) : comme sans réseau, la ligne attend dans la file du journal et le geste ne tombe pas. Mesuré : la Rückgabe et la Rechnung étaient en file, l'écran montrait une erreur, et la suite du geste (RE au plan, cloche) ne se faisait jamais. */ const serverPanne = (err) => { const s = Number(err && (err.status || (err.cause && err.cause.status))); return s >= 500 || s === 408 || s === 429; }; function verlaufGemerkt(e, lauf) {
  // L'id est frappé HORS du try : le registre suit l'écriture même quand le
  // disque refuse la ligne — sans lui, un rejet que personne n'attend
  // remonterait en « unhandled rejection ».
  if (verlaufRejeu) return verlaufOffline() ? Promise.reject(verlaufOfflineFehler()) : lauf();   // revue 11.11 (l-revue-d V3) : un REJEU n'est pas redéposé — sa ligne est déjà sur le disque sous son id, et son vrai résultat revient à `verlaufNachholen`
  const id = verlaufSpurId();
  let gemerkt = false; try { gemerkt = verlaufVormerken({ id, e, ...(verlaufKonto() ? { konto: verlaufKonto() } : {}) }) !== false; }
  catch (err) { console.warn("[verlauf] ligne non déposée sur le disque", err); }
  const p = gemerkt && verlaufOffline() ? Promise.reject(verlaufOfflineFehler()) : lauf();   // L-REFUS-7 · BA01-LIB-1 : hors ligne, la ligne attend dans la file DU JOURNAL (verlaufNachholen), jamais dans la file KV de storage (rejouée en écriture directe de state:eventlog → 403 → « abgelehnt … Papierkorb »)
  verlaufBeobachten(id, p).then((ok) => { if (ok) verlaufNachholenBald(); });   // la file suit l'écriture RÉELLE : la ligne reste sur le disque jusqu'au vrai envoi · revue 11.11 (l-revue-d V1) : une écriture qui aboutit prouve réseau ET session — c'est le moment d'emmener ce qui attend
  const q = gemerkt ? nichtLaenger(p, e, id) : p; return q.catch((err) => { if (gemerkt && (netzFehler((err && err.cause) || err) || serverPanne(err))) return eintragBauen({ ...e, id: e.id || id, ts: e.ts || new Date().toISOString() }); throw err; });   // revue 11.11 (P084-05) : hors ligne, le geste ne tombe pas pour une trace déjà gardée
}

/** LA PORTE DES DIX-NEUF `spure` : la ligne part, PERSONNE NE L'ATTEND. Rend
 *  la main tout de suite — la ligne est déjà sur le disque, et son écriture
 *  suit son chemin. Ne lève jamais : une trace ne fait pas échouer un geste
 *  métier, et c'est la doctrine « best-effort » déjà écrite chez les dix-neuf. */
export function ohneWarten(lauf) {
  try {
    Promise.resolve(lauf).then(() => {}, (err) => {
      console.warn("[verlauf] ligne non écrite — elle attend dans la file", err);
    });
  } catch (err) { console.warn("[verlauf] ligne non suivie", err); }
  return Promise.resolve();
}

/** Attend ce qui est EN ROUTE (borné par `verlaufBeobachten`), puis lit. C'est
 *  le chemin de toute lecture du Verlauf : une ligne écrite à l'instant se
 *  relit à l'instant, exactement comme avant ce lot. */
async function verlaufBereit(lesen) {
  if (VERLAUF_UNTERWEGS.size) {
    try { await Promise.all([...VERLAUF_UNTERWEGS.values()]); } catch { /* bornées */ }
  }
  return lesen();
}

/** Rejoue les lignes qui attendent. Une ligne déjà en route est ATTENDUE, pas
 *  doublée. Rend le NOMBRE de lignes écrites pendant l'appel — ce qui a été
 *  fait, pas ce qu'on comptait faire. */
export async function verlaufNachholen() { if (verlaufGanzAus()) return;
  let n = 0;
  for (const ok of await Promise.all([...VERLAUF_UNTERWEGS.values()])) if (ok) n++;
  for (const z of verlaufOffeneListe()) {
    if (!z || typeof z !== "object" || !z.id || !z.e || !verlaufDran(z)) continue;
    const unterwegs = VERLAUF_UNTERWEGS.get(z.id);
    if (unterwegs) { if (await unterwegs) n++; continue; }
    let lauf; verlaufRejeu = true; try { lauf = logEreignis(z.e); } catch (err) { lauf = Promise.reject(err); } finally { verlaufRejeu = false; }
    if (await verlaufBeobachten(z.id, lauf)) n++;
  }
  return n;
}

// revue 11.11 (l-revue-d V1) — LA FILE N'ÉTAIT JAMAIS REJOUÉE. `verlaufNachholen` n'avait aucun appelant dans l'app :
// une ligne gardée hors ligne (P084-05 rend alors le geste réussi) restait sur l'appareil pour toujours. Elle repart
// maintenant (a) après toute écriture du journal qui aboutit, (b) au retour du réseau (`online`). Un rejeu qui n'écrit
// rien (refus, autre compte, toujours hors ligne) n'est pas retenté avant une minute : la file ne martèle pas le serveur.
let verlaufRejeu = false, verlaufRejeuLaeuft = false, verlaufRejeuSperreBis = 0;
const VERLAUF_REJEU_PAUSE_MS = 60_000;
function verlaufNachholenBald() {
  if (verlaufRejeuLaeuft || Date.now() < verlaufRejeuSperreBis) return;
  if (!verlaufOffeneListe().some((z) => z && z.id && z.e && verlaufDran(z) && !VERLAUF_UNTERWEGS.has(z.id))) return;
  verlaufRejeuLaeuft = true;
  verlaufNachholen().then((n) => { if (!n) verlaufRejeuSperreBis = Date.now() + VERLAUF_REJEU_PAUSE_MS; },
    () => { verlaufRejeuSperreBis = Date.now() + VERLAUF_REJEU_PAUSE_MS; }).finally(() => { verlaufRejeuLaeuft = false; });
}
try { if (typeof window !== "undefined" && window && typeof window.addEventListener === "function") window.addEventListener("online", () => { verlaufRejeuSperreBis = 0; verlaufNachholenBald(); }); } catch { /* hors navigateur */ } try { if (typeof aufRejeu === "function") aufRejeu(() => { setTimeout(() => { verlaufRejeuSperreBis = 0; verlaufNachholenBald(); }, 2000); }); } catch { /* banc sans cette porte */ }   // Z3 26.12 : nach dem Tunnel meldet das Telefon kein « online » ; die Eingabe war angekommen, ihre Zeile wartete bis zum nächsten Öffnen

/** Ce qui attend encore d'être écrit au journal — pour le dire, et pour les
 *  bancs. Jamais pour décider : le Verlauf ne commande rien. */
export function verlaufOffen() {
  return verlaufOffeneListe().filter((z) => !(z && z.konto && verlaufKonto() && z.konto !== verlaufKonto())).map((z) => (z && z.e) || null).filter(Boolean);
}

// ============================================================
//  SIM5 · OPT-01 (23.10.2026, O4) — LE JOURNAL NE RELIT PLUS TOUTES SES
//  TRANCHES POUR MONTRER UN MOIS.
//
//  Ordre de Proprietaire du 23.10, 04 h 43 (CONSIGNES §0 bis, 38267cb2f) : « toute
//  requête > 100 ms vue dans pg_stat_statements du staging se nomme et se
//  corrige ». La seule de l'app qui dépasse est
//  `select key, value from app_state where key like $1` — 213 appels, 274 ms
//  de moyenne, 737 ms au pire (relevé par la coordination principale, lecture
//  seule ; je ne peux pas le relire moi-même et je ne m'appuie donc pas
//  dessus pour la CAUSE, qui est lue ici, au dépôt).
//
//  LA CAUSE, AU DÉPÔT : les clauses 480 et n°484 ont rangé le journal en une
//  tranche PAR JOUR — ce qui était le bon correctif pour la charge d'ÉCRITURE
//  qu'elles visaient. Mais la famille grandit d'une clef par jour et la
//  LECTURE la prend entière : six appels de `sGetPraefix` dans ce fichier
//  (l. 207, 223, 272, 291, 767, 817) demandent `key,value` de toutes les
//  tranches, et `value` porte une journée de journal. Montrer un mois coûtait
//  l'année.
//
//  LA SPANNE EST FACULTATIVE, ET C'EST LA CONDITION DU CORRECTIF. Les vingt
//  lecteurs de `verlaufListe` et les quatre de `verlaufArchiv` appellent sans
//  spanne et reçoivent EXACTEMENT ce qu'ils recevaient : le même tableau, le
//  même ordre, la même troncature dite à la console. Seul celui qui SAIT la
//  période qu'il montre la passe, et ne paie alors que ce qu'il montre. C'est
//  le déplacement que les clauses 480 et 484 ont fait pour l'écriture, et dans
//  ces mots-là : la borne n'est plus dans la CLEF, elle est chez le LECTEUR.
//
//  ⚠ L'ÉLARGISSEMENT D'UN JOUR N'EST PAS UNE PRUDENCE, IL EST OBLIGATOIRE, et
//  c'est la trouvaille de ce pas. La clef d'une tranche porte le jour **UTC**
//  (`archivTagKey`, l.85 : `ts.slice(0, 10)`), tandis que le filtre de
//  l'appelant lit le jour **LOCAL** (`tagVon` → `isoDay(new Date(s))`,
//  dokumentation/logic.js:115). À Berlin, le jour local vaut le jour UTC ou le
//  jour UTC + 1 : une entrée du 30.04 à 23 h 30 UTC dort dans la tranche
//  `2026-04-30` et compte pour le 1er mai. Une borne posée exactement sur le
//  mois l'aurait PERDUE — et en silence, ce que la campagne interdit. On
//  élargit donc d'un jour de chaque côté (l'autre côté pour un fuseau
//  négatif, où le jour local vaut le jour UTC − 1) et on laisse l'appelant
//  trancher au jour près, comme avant. Deux tranches de plus sur un mois : le
//  gain reste entier. Le banc OPT-01 clause ④ joue ce cas pour de vrai.
//
//  CE QUI N'EST PAS BORNÉ, ET JE NE LE CACHE PAS : l'ancienne clef unique
//  (`state:eventlog_archiv`, 4 139 entrées en production, 7 266 au staging,
//  figées depuis le 08.10) est lue par `sGet` à chaque appel, spanne ou non.
//  C'est une clef, pas une famille : la borner demanderait de MIGRER ces
//  entrées en tranches, et « rien n'est supprimé, rien n'est migré » est la
//  décision de la clause 480. Le coût est fixe, il ne grandit plus, et je
//  préfère le dire que de laisser croire que ce lot l'a effacé.
//
//  ET UNE TRANCHE `ohne-datum` N'EST DANS AUCUNE SPANNE : elle sort donc de la
//  lecture bornée. Ce n'est pas une perte — l'appelant qui passe une spanne
//  filtre déjà sur le jour, et `imZeitraum` rend `false` pour une entrée dont
//  la date ne se lit pas (dokumentation/logic.js:188). Le banc OPT-01 clause
//  ③ le MESURE : l'ensemble rendu est identique, au même identifiant près.
// ============================================================

/** La plage de TRANCHES à lire pour une spanne de jours, élargie d'un jour de
 *  chaque côté (voir le bloc ci-dessus : la clef est en UTC, le filtre en
 *  local). `null` quand il n'y a pas de spanne lisible — l'appelant retombe
 *  alors sur la lecture entière, qui est le comportement d'avant. */
export function spanneWeit(spanne) {
  const jour = /^\d{4}-\d{2}-\d{2}$/;
  const von = spanne && typeof spanne.von === "string" ? spanne.von : "";
  const bis = spanne && typeof spanne.bis === "string" ? spanne.bis : "";
  if (!jour.test(von) || !jour.test(bis) || von > bis) return null;
  const plus = (tag, n) =>
    new Date(Date.parse(tag + "T00:00:00.000Z") + n * 86400000).toISOString().slice(0, 10);
  return { von: plus(von, -1), bis: plus(bis, 1) };
}

/** Les tranches d'une famille : bornées quand on sait la période, entières
 *  sinon. Une spanne illisible ne fait PAS lire une plage vide — elle fait
 *  lire comme avant, parce qu'amputer en silence serait pire que payer. */
async function scheibenLesen(praefix, spanne) {
  const weit = spanneWeit(spanne);
  if (praefix === EVENTLOG_ARCHIV_TAG_PRAEFIX && archivTabelleAn()) return archivTageLesen(weit || {});   /* T20 */ return weit ? sGetBereich(praefix, weit.von, weit.bis) : sGetPraefix(praefix);
}

// ============================================================
//  SIM5 · OPT-02 (23.10.2026, O4) — LE COMPTE DE L'ARCHIVE, SANS LIRE
//  L'ARCHIVE.
//
//  Autorité écrite : CONSIGNES §0 bis, 9d9c78d54 (23.10, 06 h 33), sur le
//  blanc que j'avais nommé en mesurant la ligne 266 du Verlauf (5c59eecca) :
//  l'écran lisait l'archive ENTIÈRE à l'ouverture — toutes les entrées, avec
//  leurs valeurs — alors qu'elle est MASQUÉE par défaut et que seul son
//  COMPTE s'affiche.
//
//  POURQUOI UNE SECONDE PORTE, et non `archivStandLesen` (l.198) : celle-là
//  SÈME. Quand la clef du compteur manque, elle retombe sur une lecture
//  ENTIÈRE de l'archive pour établir le total — ce qui est JUSTE pour
//  l'écrivain (il ne peut pas archiver sans connaître le total qu'il va
//  écrire) et ruinerait le lecteur, puisque c'est exactement la lecture qu'on
//  supprime. Deux besoins, deux portes, et aucune des deux n'est affaiblie.
//
//  `null` = « JE NE SAIS PAS », et il NE SE LIT JAMAIS COMME ZÉRO (règle de
//  la maison, répétée partout dans ce fichier). Le compteur peut légitimement
//  ne pas exister : il n'est écrit qu'au premier archivage (l.555). Un écran
//  qui afficherait « 0 im Archiv » sur un compteur absent mentirait — et sur
//  une archive de sept mille entrées.
//
//  CE QU'ELLE NE FAIT PAS, ET C'EST VOULU : elle n'écrit rien. Semer le
//  compteur depuis un LECTEUR demanderait de lire l'archive entière une fois —
//  le coût qu'on vient de retirer — et personne ne l'a demandé. L'inconnu se
//  guérit autrement, et mieux : au clic de la personne, l'écran lit les
//  entrées et sait.
// ============================================================
export async function archivStandNur() {
  try {
    const stand = await sGet(EVENTLOG_ARCHIV_STAND_KEY, null);
    if (!frischGelesen(EVENTLOG_ARCHIV_STAND_KEY)) return null;
    const n = stand && Number(stand.anzahl);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch { return null; }
}

// ============================================================
//  26.10.2026 · PERF WP3 — LES TRANCHES VIVES DU LECTEUR SE GARDENT ENTRE
//  DEUX ÉCRITURES.
//
//  MESURÉ (staging, Admin, 240 s sans un geste) : 43 `verlaufListe`, chacune
//  avec sa lecture par préfixe `state:eventlog_tag_%` — 2,5 Mo pour des
//  tranches qui ne bougent qu'à la rotation du jour et quand un paquet de
//  cinquante sort de la fenêtre vive. La tranche du JOUR (`state:eventlog`),
//  elle, reste relue à chaque appel : c'est elle que chaque acte réécrit.
//
//  LA GARDE. Les tranches lues sont gardées tant qu'aucune n'a été écrite :
//  une écriture LOCALE d'une tranche (bus `aufSchreiben`) les oublie, une
//  écriture DISTANTE aussi — c'est l'app qui la relaie (`verlaufScheiben
//  Vergessen`, cycle temps réel d'App.jsx), et c'est pourquoi la garde ne
//  s'allume QUE là où ce relais existe (`verlaufScheibenCache(true)`). Hors
//  de l'app (bancs, scripts), rien ne change. Une lecture tronquée ou tombée
//  n'est jamais gardée, et rien ne dure plus de `SCHEIBEN_FRIST_MS`.
//  Chaque appelant reçoit sa COPIE : personne ne modifie la mémoire d'un autre.
//  Le chemin d'écriture (`logEreignis`, rotation, compteur) ne passe pas ici :
//  il relit toujours le serveur.
// ============================================================
export const SCHEIBEN_FRIST_MS = 120_000;
const SCHEIBEN_CACHE = new Map();   // "von|bis" ou "*" → { p, gen, am }
let scheibenGen = 0;
let scheibenCacheAn = false;
let scheibenHorcht = false;

/** Oublie les tranches gardées (écriture distante, relecture totale). */
export function verlaufScheibenVergessen() {
  scheibenGen++;
  SCHEIBEN_CACHE.clear();
}
/** Allume (ou éteint) la garde — l'app seule, qui relaie les écritures distantes. */
export function verlaufScheibenCache(an = true) {
  scheibenCacheAn = !!an;
  verlaufScheibenVergessen();
  if (scheibenCacheAn && !scheibenHorcht) {
    try {
      aufSchreiben((key) => {
        if (String(key || "").includes(EVENTLOG_TAG_PRAEFIX)) verlaufScheibenVergessen();
      });
      scheibenHorcht = true;
    } catch { scheibenCacheAn = false; }   // sans bus, pas de garde
  }
}
const scheibenKopie = (r) => {
  try { return typeof structuredClone === "function" ? structuredClone(r) : JSON.parse(JSON.stringify(r)); }
  catch { return JSON.parse(JSON.stringify(r)); }
};
async function liveScheibenGemerkt(spanne) {
  if (!scheibenCacheAn) return scheibenLesen(EVENTLOG_TAG_PRAEFIX, spanne);
  const weit = spanneWeit(spanne);
  const k = weit ? weit.von + "|" + weit.bis : "*";
  const jetzt = Date.now();
  let e = SCHEIBEN_CACHE.get(k);
  if (!e || e.gen !== scheibenGen || jetzt - e.am >= SCHEIBEN_FRIST_MS) {
    const p = scheibenLesen(EVENTLOG_TAG_PRAEFIX, spanne);
    e = { p, gen: scheibenGen, am: jetzt };
    SCHEIBEN_CACHE.set(k, e);
    const weg = () => { if (SCHEIBEN_CACHE.get(k) === e) SCHEIBEN_CACHE.delete(k); };
    p.then((r) => { if (!r || r.abgeschnitten) weg(); }, weg);
  }
  return scheibenKopie(await e.p);
}

// ============================================================
//  26.10.2026 · W2 P16 — CE QUI NE PEUT PORTER QU'UNE POIGNÉE D'ENTRÉES NE
//  LIT PLUS L'ARCHIVE ENTIÈRE.
//
//  La marque de rectification (Wochenplan, chaque ouverture) et la carte
//  Erfahrung lisaient `verlaufArchiv()` SANS spanne : l'ancienne clef et
//  TOUTES les tranches (≈ 33 Mo logiques au relevé de l'audit) pour n'en
//  garder que les rectifications et leurs cibles, ou une liste FERMÉE de
//  codes d'action. Elles ne peuvent pas borner par période (une
//  rectification vise une entrée de n'importe quel âge) ; elles bornent donc
//  par CONTENU : le serveur ne rend que les tranches qui portent un des
//  jetons (`sGetPraefixMit`), et on trie ici au jeton près.
//
//  LE RÉSULTAT EST CELUI D'AVANT, dans le même ordre : les entrées retenues
//  de `verlaufArchiv()` (ancienne clef puis tranches dans l'ordre des clefs,
//  tri stable par horodatage décroissant). Une famille lue en partie ne fait
//  que retirer des entrées qui ne passaient pas le filtre. Toute levée (porte
//  absente, jeton illisible, réseau) retombe sur la lecture ENTIÈRE, filtrée
//  de la même façon : plus cher, jamais faux.
// ============================================================
const TABELLE_ALLEIN = Symbol("verlauf:tabelle-allein");
const nachTsAbsteigend = (a, b) => String((b && b.ts) || "").localeCompare(String((a && a.ts) || ""));
/** Les entrées de l'archive dont l'action est dans `aktionen` ou l'id dans
 *  `ids`, comme `verlaufArchiv()` les rendrait, filtrées. Tableau, jamais null. */
export async function verlaufArchivGezielt({ aktionen = [], ids = [] } = {}) { if (verlaufGanzAus()) return [];
  const akt = new Set((Array.isArray(aktionen) ? aktionen : []).filter(Boolean).map(String));
  const idSet = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
  if (!akt.size && !idSet.size) return [];
  const passt = (e) => !!e && (akt.has(e.aktion) || (e.id != null && idSet.has(String(e.id))));
  let arr, luecke = false;
  try {
    if (verlaufModus() === "tables") throw TABELLE_ALLEIN; torPause();   // r35 (Entscheid a) : en 'tables' l'archive est la table — pas de lecture du KV · r363.8 ARCHIV-LAZY : porte tombée sous verlauf:kv=aus → 60 s sans la redemander (fin de fichier)
    const { zeilen, abgeschnitten } = await (archivTabelleAn() ? archivGezieltLesen : sGetPraefixMit)(EVENTLOG_ARCHIV_KEY, [...akt, ...idSet]);   // T20
    if (abgeschnitten) {
      luecke = true;
      console.warn("[verlauf] archive ciblée tronquée par le plafond du serveur : " + zeilen.length + " tranches lues");
    }
    const alt = [], scheiben = [];
    for (const z of zeilen) {
      if (!z || !Array.isArray(z.wert)) continue;
      if (z.key === EVENTLOG_ARCHIV_KEY) alt.push(...z.wert);
      else if (String(z.key).startsWith(EVENTLOG_ARCHIV_TAG_PRAEFIX)) scheiben.push(...z.wert);
    }
    arr = [...alt, ...scheiben].sort(nachTsAbsteigend);
  } catch (e) {
    if (e !== TABELLE_ALLEIN && !kvArchivFigiert()) console.warn("[verlauf] lecture ciblée de l'archive impossible ; relecture entière", e);
    arr = e !== TABELLE_ALLEIN && kvArchivFigiert() ? archivOhneVollLesung(e) : await verlaufArchiv();   // r363.8 ARCHIV-LAZY : sous verlauf:kv=aus, PAS de relecture entière — la lecture LÈVE `archivNichtGelesen` (fin de fichier)
    luecke = !!arr.unvollstaendig;
  }
  return verlaufMarkiert(arr.filter(passt), luecke);
}
/** `richtigstellungsArchiv(verlaufArchiv(), vive)`, en deux lectures ciblées :
 *  les rectifications archivées, puis elles ET les entrées que visent les
 *  rectifications des deux sources. `vive` peut être une promesse. */
export async function richtigstellungsArchivGezielt(vive = []) {
  const R = "eintrag_richtiggestellt";
  const [v, erst] = await Promise.all([Promise.resolve(vive), verlaufArchivGezielt({ aktionen: [R] })]);
  const ziele = [...new Set([...(Array.isArray(v) ? v : []), ...erst]
    .filter((e) => e && e.aktion === R).map((e) => e.ref && e.ref.korrigiert).filter(Boolean).map(String))];
  if (!ziele.length) return richtigstellungsArchiv(erst, v);
  return richtigstellungsArchiv(await verlaufArchivGezielt({ aktionen: [R], ids: ziele }), v);
}
/** Une lecture incomplète (plafond touché, tranches tombées) le DIT aussi au
 *  lecteur qui veut l'afficher : `liste.unvollstaendig === true`. Propriété
 *  non énumérable, posée seulement dans ce cas : le tableau reste celui
 *  qu'attendent les vingt lecteurs. */
function verlaufMarkiert(arr, luecke) {
  if (luecke && Array.isArray(arr)) {
    try { Object.defineProperty(arr, "unvollstaendig", { value: true, enumerable: false }); } catch { /* figé : la console l'a dit */ }
  }
  return arr;
}
/** K4-KOLL-EVENTLOG (30.10.2026, #43 6521833843) — 'dual' + `read_from["verlauf:kv"] = "aus"` :
 *  le KV du journal ne reçoit plus rien (figé), la table reçoit tout. La lecture
 *  unit les deux par l'id (`vereinigen`), le plus récent d'abord ; une des deux
 *  lectures tombée se DIT (`unvollstaendig`). */
async function kvMitTabelle(kvLesen, tabelleLesenP) {
  const [kv, tab] = await Promise.all([kvLesen, tabelleLesenP]);
  return verlaufMarkiert(vereinigen(kv, tab), !!(kv && kv.unvollstaendig) || !!(tab && tab.unvollstaendig));
}

// ============================================================
//  K1-UMZUG-U1 (31.10.2026, Koordinator #43 6541726201 / KERN #43 6542012254) —
//  DIE TÜR DER eventlog-FAMILIE AM KERN (storage.js zeilenTuerSetzen).
//
//  Bei `read_from["schreib_zeile.eventlog"] = "ein"` (mit verlauf = 'dual')
//  schreibt KEIN Gerät mehr state:eventlog* : `logEreignis` geht schon den
//  Weg « insert seul » (verlaufNurEinfuegen), und was sonst noch einen Wert
//  der Familie schreiben will (Kaskade, Backup, Demo, eine wartende Schlange
//  von vor dem Umschalten) landet HIER : die Einträge einer Liste gehen als
//  Zeilen an `verlauf_anhaengen` (idempotent über die id, ein anderer Inhalt
//  unter derselben id = Konflikt, abgelegt, nichts verworfen) ; ein Zähler,
//  eine leere Liste (Reset), ein Eintrag ohne id : der Server hält den KV
//  (trg_u1_eventlog_kv_satz, 20261031161400) — nichts wird gelöscht, nichts
//  geht verloren, die Tabelle ist die Quelle. Netz weg : die Schlange.
// ============================================================
const eventlogSchluessel = (k) => { const s = String(k || ""); return s === EVENTLOG_KEY || s === EVENTLOG_STAND_KEY || s === EVENTLOG_ARCHIV_KEY || s === EVENTLOG_ARCHIV_STAND_KEY || s.startsWith(EVENTLOG_TAG_PRAEFIX) || s.startsWith(EVENTLOG_ARCHIV_TAG_PRAEFIX); };   // U3 87412feb1 : la famille NOMMÉE (constantes), pas le préfixe nu « state:eventlog_ » — sinon la carte temps réel (scripts/echtzeit-karte.mjs) prête toute clé inconnue de la famille aux ~40 lecteurs de ce fichier
// v2 (Deploy-Review ⑤) : ce que la porte refuserait (verlauf_anhaengen) est SAUTÉ et COMPTÉ, jamais
// le lot entier ; une entrée plus vieille que 34 jours (restauration, sauvegarde) part MARQUÉE
// `wiederhergestellt` (le serveur garde son ts d'origine dans la copie) ; ce qui n'est pas une liste
// est dit (`ignoriert`), pas avalé.
const EINTRAG_ID = /^[A-Za-z0-9_-]{4,64}$/, EINTRAG_AKTION = /^[A-Za-z0-9_.:-]{1,120}$/;
const textLaenge = (x) => (x == null ? 0 : typeof x === "string" ? x.length : JSON.stringify(x).length);
export function eventlogEintragGueltig(e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return false;
  if (typeof e.id !== "string" || !EINTRAG_ID.test(e.id)) return false;
  if (typeof e.aktion !== "string" || !EINTRAG_AKTION.test(e.aktion)) return false;
  if (textLaenge(e.ref) > 500 || textLaenge(e.vorher) > 4000 || textLaenge(e.nachher) > 4000 || textLaenge(e.grund) > 4000) return false;
  try { if (new TextEncoder().encode(JSON.stringify(e.details ?? null)).length > 65536) return false; } catch { return false; }
  return true;
}
const RUECKSPIEL_TAGE = 34;
async function eventlogZurTuer(key, wert, { warten = false } = {}) {
  if (!Array.isArray(wert)) {
    if (!/_stand$/.test(String(key))) console.warn("[verlauf] Tür eventlog : kein Eintrags-Liste für", key, "— nichts gesendet, der Server hält den KV");
    return { ok: true, tuer: "verlauf_anhaengen", neu: 0, bereits: 0, konflikt: 0, ungueltig: 0, ignoriert: /_stand$/.test(String(key)) ? "zaehler" : "kein_liste" };
  }
  const grenze = Date.now() - RUECKSPIEL_TAGE * 86400000;
  const gueltig = [], ungueltig = [];
  for (const e of wert) {
    if (!eventlogEintragGueltig(e)) { ungueltig.push(e && e.id); continue; }
    const t = Date.parse(e.ts);
    gueltig.push(Number.isFinite(t) && t < grenze ? { ...e, wiederhergestellt: true } : e);
  }
  if (ungueltig.length) console.warn("[verlauf] Tür eventlog : " + ungueltig.length + " ungültige(r) Eintrag/Einträge übersprungen (" + key + ")", ungueltig.slice(0, 5));
  let neu = 0, bereits = 0, konflikt = 0;
  try {
    for (let i = 0; i < gueltig.length;) {
      let n = Math.min(50, gueltig.length - i);
      while (n > 1 && JSON.stringify(gueltig.slice(i, i + n)).length > 480000) n = Math.ceil(n / 2);   // ≤ 512 Ko par appel
      const r = await tabelleAnhaengen(gueltig.slice(i, i + n));
      neu += Number(r && r.neu) || 0; bereits += Number(r && r.bereits) || 0; konflikt += Number(r && r.konflikt) || 0;
      i += n;
    }
  } catch (e) {
    if (warten && netzFehler((e && e.cause) || e)) return ZEILE_WARTET;
    throw e;
  }
  if (neu) { try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ } }
  return { ok: true, tuer: "verlauf_anhaengen", neu, bereits, konflikt, ungueltig: ungueltig.length };
}
zeilenTuerSetzen({
  domaene: "eventlog",
  basisNoetig: false,   // append-only : la ligne ne se calcule pas contre une lecture (KERN v2c)
  passt: eventlogSchluessel,
  an: verlaufZeileSchreiben,
  schreiben: (key, wert) => eventlogZurTuer(key, wert, { warten: true }),
  nachsenden: (key, json) => { let w = null; try { w = JSON.parse(json); } catch { /* illisible : rien à envoyer */ } return eventlogZurTuer(key, w); },
});

// ============================================================
//  r363.8 · ARCHIV-LAZY (Deploy-Messung r363.7.1, 01.11.2026) — LE KV FIGÉ
//  NE SE RELIT PAS EN ENTIER À L'OUVERTURE D'UN ÉCRAN.
//
//  MESURÉ (Deploy, CPU×4) : à l'ouverture du plan (kraftstoff) et de la
//  Durchführung (lohn/master), `app_state_praefix_lesen` sur
//  `state:eventlog_archiv_tag_` (4,9 Mo, 3,8–4,1 s serveur) et le GET de
//  `state:eventlog_archiv` (227 Ko), puis 3,4–5,4 s de JS bloqué. Ce sont
//  exactement les deux lectures de `verlaufArchiv()` sans spanne — et c'est
//  là que `verlaufArchivGezielt` (marque de rectification des trois tableaux
//  du plan, carte Erfahrung) retombait à CHAQUE échec de la porte ciblée.
//
//  SOUS `read_from["verlauf:kv"] = "aus"` (avec verlauf = 'dual') le KV du
//  journal est FIGÉ : aucun poste ne l'écrit plus. Une porte ciblée tombée ne
//  fait donc plus relire l'archive entière : la lecture LÈVE une erreur
//  `archivNichtGelesen` — jamais un tableau vide qui se lirait « aucune
//  rectification » (DELTA R66 B1). La marque l'AFFICHE (« ✎ ? », motif au
//  survol, RichtigstellungMarke.jsx), la carte Erfahrung dit « Verlauf nicht
//  gelesen » (son catch existant). La porte tombée n'est redemandée qu'après
//  `TOR_PAUSE_MS` : un 57014 (statement timeout) coûte sinon tout le délai du
//  serveur à chaque ouverture. L'archive entière reste lisible au CLIC
//  (VerlaufView, `verlaufArchiv`), comme avant. Interrupteur absent ou autre
//  valeur : la relecture entière d'aujourd'hui, inchangée, octet pour octet
//  (DELTA R66 B2 : rien d'autre ne change hors verlauf:kv=aus).
// ============================================================
export const TOR_PAUSE_MS = 60_000;
let torGefallenAm = 0;
function kvArchivFigiert() {
  try { return verlaufModus() === "dual" && verlaufKvAus(); } catch { return false; }
}
function torPause() {
  const d = Date.now() - torGefallenAm;   // R66 A3 : une horloge RECULÉE (d < 0) lève la pause au lieu de la prolonger jusqu'au rattrapage
  if (torGefallenAm && d >= 0 && d < TOR_PAUSE_MS && kvArchivFigiert()) {
    throw Object.assign(new Error("porte ciblée de l'archive en pause (tombée il y a moins de " + TOR_PAUSE_MS / 1000 + " s)"), { torPause: true });
  }
}
function archivOhneVollLesung(e) {
  if (!(e && e.torPause)) {
    torGefallenAm = Date.now();
    console.warn("[verlauf] lecture ciblée de l'archive impossible ; verlauf:kv=aus — pas de relecture entière du KV figé, archive « nicht gelesen »", e);
  }
  throw Object.assign(new Error("archive du journal non lue (verlauf:kv=aus, porte ciblée tombée)"), { archivNichtGelesen: true, cause: e });
}
/** Banc : la porte comme au premier appel. */
export function _torPauseFuerBank() { torGefallenAm = 0; }

/** 04.11.2026 · AUD-D08-421 (Lot B) — LA FENÊTRE VIVE, CIBLÉE : les entrées
 *  que `verlaufListe()` rendrait, filtrées sur `aktionen` ou `ids` (même
 *  filtre que `verlaufArchivGezielt`). En 'tables', une requête
 *  (`verlauf_gezielt`, voir verlaufTabelle.js) au lieu de feuilleter toute la
 *  fenêtre ; ailleurs, la lecture d'hier filtrée. Tableau, jamais null ; une
 *  lecture incomplète le dit (`unvollstaendig`). */
export async function verlaufListeGezielt({ aktionen = [], ids = [] } = {}) { if (verlaufGanzAus()) return [];
  const akt = new Set((Array.isArray(aktionen) ? aktionen : []).filter(Boolean).map(String));
  const idSet = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
  if (!akt.size && !idSet.size) return [];
  const passt = (e) => !!e && (akt.has(e.aktion) || (e.id != null && idSet.has(String(e.id))));
  if (verlaufModus() !== "tables") { const alle = await verlaufListe(); return verlaufMarkiert((alle || []).filter(passt), !!(alle && alle.unvollstaendig)); }
  try {
    const { eintraege, abgeschnitten } = await tabelleGezielt({ aktionen: [...akt], ids: [...idSet], von: liveGrenze() });
    return verlaufMarkiert(eintraege, abgeschnitten);
  } catch (e) {
    console.warn("[verlauf] table du journal non lue (ciblée) — Quelle fehlt", e);
    return verlaufMarkiert([], true);
  }
}

/** 050-F4 (11.11.2026, l-revue-d) : hors « tables », la table se lit AUSSI quand le KV du journal est
 *  fermé à ce compte (S1) — ses traces y partent seules (logEreignisKv) et n'étaient jamais relues :
 *  la Verwaltung voyait « 0 Einträge » sous « kv »/« dual ». `tabellenTeil` lit par verlauf_seite,
 *  borné par le serveur : aucun droit élargi. Le serveur n'est questionné qu'en équipe (comme l.525). */
async function mitTabelleLesen() {
  if (verlaufNurEinfuegen()) return true;
  if (DEMO || !istTeamModus()) return false;
  return !(await kvJournalOffenSicher());
}

// ============================================================
//  L-REFUS-7 · BA01-LIB-1 (11.11.2026, TERRAIN) — HORS LIGNE, LE VERLAUF ATTEND DANS SA PROPRE FILE.
//  Un Mitarbeiter dépose une Krankmeldung hors ligne. Le verdict « journal KV fermé à ce compte » (S1,
//  kvJournalOffen) ne se demande pas sans réseau : il valait « ouvert », l'écriture de state:eventlog
//  partait dans la file KV de storage, et à la reconnexion elle était rejouée en écriture DIRECTE → 403 →
//  verweigertBeiseitelegen → « 1 Eingabe vom Server abgelehnt … Papierkorb » — alors que sa demande était
//  enregistrée. Désormais, hors ligne (navigator.onLine === false, mode équipe), une ligne DÉJÀ déposée
//  sur le disque (verlaufVormerken) n'est pas tentée : elle attend, le geste ne tombe pas (P084-05), et
//  `verlaufNachholen` la rejoue au retour du réseau (événement `online`), en ligne — là où le verdict se
//  demande et où la table (verlauf_anhaengen, idempotente par l'id) la reçoit si le KV est fermé.
//  Une ligne que le disque n'a pas prise suit le chemin d'avant (rien ne se perd).
//  Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
function verlaufOffline() {
  try { return !DEMO && istTeamModus() && typeof navigator !== "undefined" && navigator && navigator.onLine === false; }
  catch { return false; }
}
function verlaufOfflineFehler() { return new Error("network offline — die Verlauf-Zeile wartet auf dem Gerät (verlaufNachholen)"); }

// ============================================================
//  MA-TELEFON 24.12.2026 (J6 de MA-RECETTE) — UNE LIGNE QUI ATTEND EST À QUELQU'UN.
//  Vu au banc : A demande un Vorschuss sans réseau et se déconnecte ; le réseau revient sur l'écran de connexion. La ligne partait
//  sans compte, tombait dans la file des saisies « Ohne angemeldetes Konto gespeichert », et B, connecté ensuite, la voyait.
//  Ici : la ligne porte le compte qui l'a faite. Personne n'est connecté : rien ne part. Un autre est connecté : la ligne attend et
//  ne se montre pas. Son compte revient : elle part. Une ligne d'avant ce jour (sans compte) part comme avant, dès que quelqu'un est
//  connecté. Un hôte qui ne connaît pas les comptes (local, bancs) garde son comportement.
// ============================================================
function verlaufKonto() {
  try {
    const s = typeof window !== "undefined" && window ? window.storage : null;
    if (!s || typeof s.kontoId !== "function") return undefined;
    const k = s.kontoId(); return typeof k === "string" && k ? k : null;
  } catch { return undefined; }
}
function verlaufDran(z) {
  const k = verlaufKonto();
  return k === undefined || (k !== null && (!z.konto || z.konto === k));
}
/* Le compte revient (connexion, app rouverte) : sa ligne part sans attendre un « online » ni une autre écriture. */
aufAkteur(() => { setTimeout(() => { verlaufRejeuSperreBis = 0; verlaufNachholenBald(); }, 3000); }); liveSpurJournal(logEreignis);   // LIVE 25.12.2026 : les gestes sans ligne passent par ici
/** 26.12.2026 (Z3, netz:nicht_warten_1226) — LA LIGNE EST SUR L'APPAREIL : LE GESTE NE L'ATTEND PAS PLUS DE 3 S. Mesuré : réponse lente à la première ligne de « Nicht durchgeführt »,
 *  app fermée : la cloche, la note et la seconde ligne, qui viennent après, n'existaient jamais. L'écriture continue ; la file la finit si l'app se ferme. */
function nichtLaenger(p, e, id) {
  let frist = null; try { if (schalterWertGemerkt("netz:nicht_warten_1226") === "an") frist = gesteFrist(3000, { kurzMs: 3000, stille: false }); } catch { /* banc sans cette porte */ }
  if (!frist) return p;
  return Promise.race([p, frist.p.then(() => eintragBauen({ ...e, id: e.id || id, ts: e.ts || new Date().toISOString() }))]).finally(() => frist.aus());
}
