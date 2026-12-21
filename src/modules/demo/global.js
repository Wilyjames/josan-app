// Wortlaut n°217 : ce que la sortie d'usine emporte et ce qu'elle laisse. La
// grille des forfaits de coûts RESTE (elle ne se relit nulle part ailleurs et
// sa perte est silencieuse) ; le carnet à souches des documentations garde son
// COMPTEUR et perd ses lignes, pour qu'un numéro déjà parti sur du papier ne
// soit jamais réémis.
// ============================================================
//  LES DEUX INTERRUPTEURS DU MASTER — Wortlaut 41/41bis/42 (Bloc 6).
//
//  1) DÉMO GLOBALE (42) : « seul le master peut le faire..tout ceux qui
//     se connectent est automatiquement dans une version demo..online
//     pour tous ceux qui interagissent ». Au branchement : photographie
//     du monde réel dans l'espace demo:, drapeau global — chaque
//     navigateur bascule tout seul (temps réel + boot). Au débranchement,
//     chacun retrouve le réel INTACT.
//
//  2) SORTIE D'USINE (41/41bis) : « l'app doit être comme sortie d'usine..
//     sans toucher les bases de données de chaque Abteilung ; Mitarbeiter,
//     fonctions etc..tu ne supprimeras pas les invitations et les
//     personnes connectées ». Sauvegarde COMPLÈTE d'abord, puis :
//     la CONFIGURATION reste, les SAISIES d'exploitation partent.
// ============================================================
import { sGet, sSet, sGetPraefix, setGlobalDemo, istGlobalDemo, DEMO } from "../../lib/storage.js"; import { ersetzenMitLoeschGeste } from "../../lib/dokument/loeschGeste.js"; import { h3WerksResetVorher, h3MischSicher } from "./werksResetSicher.js"; import { fileindexIds } from "../../lib/fileindex.js";   // H3 · tour 5 : les magasins mixtes (werksResetSicher.js)
// R25 (03.09) : la clé photo d'un accès Disposition — la règle vit dans
// roles.js, on ne la ré-écrit pas ici.
import { dpAvatarId } from "../../lib/roles.js";
import { BACKUP_KEYS, sammleBackup, sicherungAblegen, WERKSRESET_BACKUP_KEY,
         tabellenFotografieren } from "../../lib/backup.js";
// 08.10.2026 · clause 480 — `archivScheiben` nomme les tranches de jour du
// journal archivé, que la sortie d'usine doit vider comme le reste.
// 12.10.2026 · n°484 — et `liveScheiben` nomme celles de la FENÊTRE VIVE, qui
// est passée par le même déplacement : `state:eventlog` n'est plus que la
// tranche du jour en cours. Les trois passes du journal archivé de ce fichier
// (photographier, vider l'espace démo, sortie d'usine) valent mot pour mot
// pour cette seconde famille, et le compteur de la fenêtre repart avec elle.
import { logEreignis, archivScheiben, liveScheiben,
  EVENTLOG_ARCHIV_STAND_KEY, EVENTLOG_ARCHIV_TAG_PRAEFIX,
  EVENTLOG_STAND_KEY, EVENTLOG_TAG_PRAEFIX } from "../../lib/verlauf.js";
// 12.09.2026 : la forme de reference du tiroir des finances — `kostenmodell`
// est une LISTE, `margeZiel` vaut 20. Les replis de la sortie d usine s y
// tiennent, au lieu d inventer une forme que le reste de l app refuse.
import { FIN_DEF } from "../../lib/geld.js";
import { queryClient } from "../../data/queryClient.js";
// 03.09 (17 h 30) — LES DEUX REFUS VISIBLES DE CE TERRITOIRE PARLENT SIX
// LANGUES. Mesure R25/A8 : ce sont les seules chaines visibles du Revier, et
// `DiagnoseView.jsx` les affiche par `toast(e.message)` SANS `tt()` — la
// phrase doit donc etre traduite AU MOMENT DU THROW. La premiere est une
// phrase entiere (une seule clef) ; la seconde porte le pli « A — B » que
// `tt()` sait couper, donc deux clefs courtes et reutilisables.
import { tt } from "../../i18n.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { leseReadFrom, readFromKarte } from "../../data/backendFlag.js"; import { neueSpeicherLeser, neueSpeicherSatz } from "./neuerSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions) ; QCM F9 : la garde du nouveau stockage (imports posés sur une ligne existante — global.js est cité par numéro de ligne, LIENS-LAUF-4 :264 et :313)

export const GLOBAL_DEMO_KEY = "app:demoglobal"; // hors préfixe — le drapeau vit dans le réel
// R26 ⒟⒡ (02.09) : la clef vit désormais dans lib/backup.js, où vivent les
// chemins de retour — ici on la ré-exporte pour les lecteurs existants.
export { WERKSRESET_BACKUP_KEY };

const nurMaster = (rolle) => {
  if (!rechtOderStandard("sonder.werksreset", rolle, ["master"])) throw new Error(tt("Nur der Administrator (Master) darf das."));   // W4 · 27.10.2026 : `sonder.werksreset`
};

/** L'état du drapeau — lu par App au boot et par le temps réel. */
export async function globalDemoStatus() {
  const f = await sGet(GLOBAL_DEMO_KEY, null);
  return f && f.aktiv ? f : { aktiv: false };
}

// Le vol en cours d'une activation (lot D, 18.10.2026) — déclaré ICI, au-dessus
// du bloc de la porte : une ligne de code entre `@rueckweg` et sa porte
// couperait la déclaration (règle `rueckwegGrenze`, et c'est voulu).
let imFlugAktivierung = null;

/** BRANCHER la démo globale : photographie du réel → espace demo:, drapeau
 *  levé. Tout le monde bascule (boot + temps réel). Master seul.
 *  17.10.2026 (train 4, R1) — le chemin de retour EXISTE depuis toujours :
 *  `globalDemoDeaktivieren`, trois portes plus bas, qui baisse le drapeau et
 *  rend le monde reel. Les deux noms ne partagent pas leur racine (la regle
 *  des six lettres apparie « aktivi » a « deakti » et les manque) : la paire
 *  se declare, et l'instrument la VERIFIE contre le code.
 *  @rueckweg globalDemoDeaktivieren */
export async function globalDemoAktivieren(akteur, rolle) {   // QCM F9 / FEHLER 55 : die Tuer behaelt ihre ZWEI stellungsgebundenen Parameter. Ein dritter (`speicherWache`) liess `argumenteNachSignatur` abtreten (banc/aufrufer.mjs:1277 — `akteur` und `rolle` sind Sitzungsfelder, der dritte Name war durch kein Drehbuch zu fuellen), und der Rejeu rief die Tuer danach als OBJEKT auf: `rolle` war undefined und `nurMaster` wies ab. Die Bank steuert die Sperre ueber `_demoSpeicherWacheFuerBank` am Dateiende.
  nurMaster(rolle);
  // ============================================================
  //  R25 (03.09.2026, agents) — RALLUMER DEUX FOIS ÉCRIVAIT DANS LA COPIE.
  //  MESURE : le master clique « Demo einschalten », l'écran ne répond pas
  //  assez vite (DiagnoseView n'a qu'un `busy` local, pas de verrou partagé),
  //  il reclique. Au second clic le drapeau LOCAL vaut déjà `true` à l'entrée,
  //  et deux choses partaient du mauvais côté du mur :
  //   · `logEreignis` atterrissait dans `demo:state:eventlog` — le journal
  //     RÉEL ne portait qu'un branchement sur deux, alors qu'allumer la démo
  //     est une décision réelle (banc szenario.27c, A8) ;
  //   · la photographie se lisait ELLE-MÊME — `sGet("state:msgs")` rendait
  //     `demo:state:msgs`, que `demoRaumLeeren` venait de vider : le second
  //     clic EFFAÇAIT le monde parallèle au lieu de le refaire.
  //  La promesse écrite juste en dessous (« photographier AVANT de lever le
  //  drapeau, les clés sont encore réelles ») est donc tenue même quand le
  //  drapeau est déjà levé : on le baisse d'abord. Et si la photographie
  //  échoue, il retrouve sa valeur d'avant — jamais une page qui se croit
  //  réelle pendant que le drapeau SERVEUR dit « démo » (c'est le défaut A7,
  //  refermé plus bas dans `globalDemoDeaktivieren`).
  // ============================================================
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q2). Le second clic NE REFAIT RIEN tant que
  // le drapeau DURABLE dit deja « aktiv » : la demo en cours continue, ce qui a
  // ete saisi dedans survit, et une seule trace part au journal reel. Le
  // drapeau lu est celui du SERVEUR, pas le local : c est lui qui dit ce que
  // voient les autres. Le geste devient idempotent — recliquer sur un ecran qui
  // n a pas encore repondu ne detruit plus le monde parallele.
  const durable = await globalDemoStatus();
  if (durable && durable.aktiv) return { kopiert: 0, schonAktiv: true, seit: durable.ts || null }; await demoNeuerSpeicherPruefen(BANK_WACHE || {});   // QCM F9 : nach dem Freibrief der laufenden Demo, VOR jeder Fotografie — eine laufende Demo wird nicht gestört, eine neue nicht eingeschaltet (Aufruf auf der bestehenden Zeile: global.js ist nach Zeile zitiert)
  // 18.10.2026 · train 4 — DEUX CLICS EN VOL NE FONT QU'UNE PHOTOGRAPHIE. Le
  // drapeau durable (Q2) protège le second clic d'APRÈS ; deux appels partis
  // AVANT la première écriture lisaient tous deux « inactif » et
  // photographiaient deux fois (mesuré au banc : demo:state:eventlog diverge
  // sous deux appels en vol). Le second s'accroche à la promesse du premier —
  // même monde parallèle, même réponse, aucun écran qui se croit réel pendant
  // que l'autre bascule.
  if (imFlugAktivierung) return imFlugAktivierung;
  const warSchonDemo = istGlobalDemo();
  setGlobalDemo(false);
  imFlugAktivierung = (async () => {
    try {
      return await demoWeltFotografieren(akteur);
    } catch (e) {
      setGlobalDemo(warSchonDemo);
      throw e;
    } finally {
      imFlugAktivierung = null;
    }
  })();
  return imFlugAktivierung;
}

/** La photographie elle-même, drapeau LOCAL baissé : tout `sGet` ci-dessous
 *  lit donc le monde RÉEL, tout `sSet("demo:"+k)` écrit la copie. */
// ============================================================
//  R25 TRANSVERSAL-INTEGRITE (03.09.2026, batterie) — LES DEUX MONDES
//  PARTAGEAIENT LEURS OBJETS. La photographie ecrivait la valeur LUE telle
//  quelle : `sSet("demo:"+k, v)` posait dans la copie la MEME reference
//  d'objet que celle du monde reel (`MEM[k] === MEM["demo:"+k]`). Les deux
//  mondes n'etaient alors disjoints que par leur ECRITURE durable, pas en
//  memoire : un lecteur servi par `MEM` (le cas des que la lecture reseau
//  tombe, storage.js) qui modifie SUR PLACE — `sd.mitarbeiter[0].sprache =
//  "ro"` puis `sSet` — changeait aussi ce que la page montre du monde reel,
//  et le montrait encore apres l'extinction. MESURE : une langue changee en
//  demo se retrouvait sur la fiche reelle relue apres `globalDemoDeaktivieren`.
//  La copie est donc PROFONDE des la photographie : c'est le seul endroit ou
//  les deux mondes se touchent, et c'est la qu'on les separe.
//  (`structuredClone` n'est pas garanti dans tous les moteurs de la maison ;
//  les valeurs sont deja du JSON — ce qui traverse `window.storage` l'est par
//  construction.)
// ============================================================
const tief = (v) => (v == null || typeof v !== "object" ? v : JSON.parse(JSON.stringify(v)));

async function demoWeltFotografieren(akteur) {
  // Photographier AVANT de lever le drapeau (les clés sont encore réelles).
  // AUDIT 06.08 (JOSAN-P1-019) — c'était `STATE_KEYS`, la portée du RESET, pas
  // celle d'une photographie complète. Quinze magasins n'étaient donc jamais
  // copiés : Projekte, Nachträge, Kundenkataloge, Unterkunft, Fahrgemeinschaft,
  // Monatsabschluss, Datencenter, Büro, Nachweis, LN-Anfragen/Klärungen…
  // Le master allumait la Démo globale et ces modules s'ouvraient VIDES —
  // aucun projet, aucun logement, aucun trajet, les mois clos redevenus
  // ouverts. Or le n°68 exige que la démo tourne « comme en conditions
  // NORMALES, tous les modules, tous les circuits ».
  // Même défaut que JOSAN-P1-009, de l'autre côté : deux listes qui devaient
  // s'accorder. `BACKUP_KEYS` est celle qui dit « tout ».
  // R25 (02.09, agents) : un magasin ABSENT du réel gardait les données de la
  // démo précédente, et une semaine créée en démo survivait en orpheline. Le
  // monde parallèle repart de zéro AVANT d'être re-photographié.
  await demoRaumLeeren();
  const kopien = [];
  for (const k of BACKUP_KEYS) {
    const v = await sGet(k, null);
    await sSet("demo:" + k, tief(v));
    if (v != null) kopien.push(k);
  }
  const sd = await sGet("app:stammdaten", null);
  await sSet("demo:app:stammdaten", tief(sd));
  const idx = await sGet("plan:index", null);
  await sSet("demo:plan:index", tief(idx));
  for (const tag of Array.isArray(idx) ? idx : [])
    await sSet("demo:plan:week:" + tag, tief(await sGet("plan:week:" + tag, null)));
  // Bloc 27c (audit 06.08) : « le site doit fonctionner comme si c'était
  // normal ». Sans ces trois familles, la démo globale s'ouvrait AMPUTÉE —
  // conversations vides, pièces jointes (LN, Tankbelege, photos de chantier)
  // impossibles à ouvrir, avatars disparus. Mêmes index incrémentaux que le
  // backup (il n'existe pas d'API de listage de clés).
  let kopierteDateien = 0;
  for (const konvId of (await sGet("state:chatindex", [])) || []) {
    const v = await sGet("chat:konv:" + konvId, null);
    if (v != null) { await sSet("demo:chat:konv:" + konvId, tief(v)); kopierteDateien++; }
  }
  for (const fileId of fileindexIds(await sGet("state:fileindex", []))) {   // 11.11.2026 (audit diagnose-demo) : l'index a porté des objets { id, name } — « file:[object Object] » n'atteignait aucun fichier
    const v = await sGet("file:" + fileId, null);
    if (v != null) { await sSet("demo:file:" + fileId, tief(v)); kopierteDateien++; }
  } for (const id of fileindexIds(await sGet("state:projektierung_index", []))) { const v = await sGet("projektierung:dossier:" + id, null); if (v != null) { await sSet("demo:projektierung:dossier:" + id, tief(v)); kopierteDateien++; } }   // 16.11.2026 · Projektierung : la troisième famille portée par un index (un dossier par clé) est photographiée comme les deux autres — sans elle, l'index copié par BACKUP_KEYS nommerait des dossiers que la démo n'a pas
  for (const m of ((sd && sd.mitarbeiter) || [])) {
    const v = await sGet("foto:" + m.id, null);
    if (v != null) { await sSet("demo:foto:" + m.id, tief(v)); kopierteDateien++; }
  }
  // R25 (03.09.2026, agents) — LA MOITIÉ DES AVATARS RESTAIENT DEHORS.
  //  Deux familles vivent sous `foto:` : celle des Mitarbeiter (`foto:<ma.id>`,
  //  au-dessus) et celle des accès Disposition (`foto:` + `dpAvatarId(email)`,
  //  qui rend `d:<email>` — App.jsx, KontoView). Seule la première était
  //  photographiée : le master allumait la démo pour montrer l'app, et TOUTE la
  //  Disposition perdait sa vignette (messagerie, Showroom, Schwarzes Brett),
  //  alors que le n°68 exige que la démo tourne « comme en conditions
  //  NORMALES ». L'index de ces accès est `state:dispoprofiles` : l'écran
  //  Disposition y inscrit chaque accès dès l'entrée (roles.js
  //  `dispoEintragFaellig`, « l'ABSENCE de fiche s'écrit dans tous les cas »),
  //  et la photo ne se téléverse que depuis KontoView, donc après cette
  //  inscription — il n'existe pas d'avatar Dispo hors de cet index.
  for (const em of Object.keys((await sGet("state:dispoprofiles", {})) || {})) {
    const k = "foto:" + dpAvatarId(em);
    const v = await sGet(k, null);
    if (v != null) { await sSet("demo:" + k, tief(v)); kopierteDateien++; }
  }
  // 08.10.2026 · chaîne 14, clause 480 : LES TRANCHES DE JOUR DU JOURNAL
  //  ARCHIVÉ. Depuis la clause 480, ce qui sort de la fenêtre vive du Verlauf
  //  vit dans `state:eventlog_archiv_tag_<jour>`, une famille qu'aucune liste
  //  écrite à la main ne suit ; `BACKUP_KEYS` n'en porte que l'ancienne clef
  //  et le compteur. Sans cette passe, la démo globale ouvrait un Verlauf
  //  amputé de tout ce qui a été archivé depuis le 08.10 (garde R25,
  //  « magasin jamais photographié »). Une lecture tombée ou tronquée ne
  //  bloque pas l'allumage : la démo s'ouvre, et la console dit ce qui manque.
  try {
    const { zeilen, abgeschnitten } = await archivScheiben();
    if (abgeschnitten) {
      console.warn("[demo] tranches du journal archivé tronquées par le plafond du serveur : "
        + zeilen.length + " copiées");
    }
    for (const z of zeilen) { await sSet("demo:" + z.key, tief(z.wert)); kopierteDateien++; }
  } catch (e) {
    console.warn("[demo] tranches du journal archivé non photographiées", e);
  }
  // 12.10.2026 · n°484 : LES TRANCHES DE JOUR DE LA FENÊTRE VIVE. Même raison,
  // même famille sans liste : depuis le n°484 les jours passés de la fenêtre
  // vive dorment dans `state:eventlog_tag_<jour>` et `state:eventlog` ne porte
  // plus que le jour en cours. Sans cette passe, la démo globale ouvrait un
  // Verlauf qui commence ce matin.
  try {
    const { zeilen, abgeschnitten } = await liveScheiben();
    if (abgeschnitten) {
      console.warn("[demo] tranches de la fenêtre vive tronquées par le plafond du serveur : "
        + zeilen.length + " copiées");
    }
    for (const z of zeilen) { await sSet("demo:" + z.key, tief(z.wert)); kopierteDateien++; }
  } catch (e) {
    console.warn("[demo] tranches de la fenêtre vive non photographiées", e);
  }
  // 12.10.2026 · n°484 : LE COMPTEUR DE LA FENÊTRE N'EST PAS PHOTOGRAPHIÉ.
  //  `BACKUP_KEYS` le porte, donc la boucle du haut vient d'en copier la
  //  valeur du RÉEL. Or ce chiffre décrit la fenêtre du réel, et la démo n'a
  //  pas forcément la même : une lecture tronquée par le plafond du serveur
  //  (le `console.warn` juste au-dessus) laisse la démo avec moins de tranches
  //  que le réel, et elle archiverait alors une fenêtre qu'elle n'a pas.
  //  `null` est le mot que `lib/verlauf.js` lit comme « je ne sais pas » : la
  //  première trace écrite dans la démo le ressème en comptant ce qui est
  //  VRAIMENT là. Un compteur ignoré se répare ; un compteur faux, non.
  await sSet("demo:" + EVENTLOG_STAND_KEY, null);
  // S106-2 (BUGS-947) : le journal passait AVANT l ecriture du drapeau. Si
  //  `sSet(GLOBAL_DEMO_KEY)` tombait, le Verlauf gardait un allumage qui n a
  //  jamais eu lieu — et c est ce journal qui sert a savoir sous quel monde un
  //  chiffre a ete saisi. Le fait d abord, sa trace ensuite.
  await sSet(GLOBAL_DEMO_KEY, { aktiv: true, von: akteur, ts: new Date().toISOString() });
  await logEreignis({ domaene: "system", aktion: "demo_global_an", akteur,
    details: { kopiert: kopien.length, dateien: kopierteDateien } });
  setGlobalDemo(true);
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return { kopiert: kopien.length };
}

/** DÉBRANCHER : le drapeau tombe, chacun retrouve le réel intact. L'espace
 *  demo: reste en place (le prochain branchement le re-photographie). */
export async function globalDemoDeaktivieren(akteur, rolle) {
  nurMaster(rolle);
  // ============================================================
  //  R25 A6/A13 (03.09.2026, batterie) — ÉTEINDRE DEUX FOIS ÉCRIVAIT DEUX
  //  FOIS DANS LE VERLAUF RÉEL. L'allumage est idempotent depuis Q2 (Proprietaire,
  //  03.09) ; l'extinction ne l'était pas. Deux masters qui éteignent en même
  //  temps, ou un seul qui reclique sur un écran lent, posaient DEUX lignes
  //  `demo_global_aus` pour une seule extinction, et le `von`/`ts` du drapeau
  //  passait au second — le journal disait que quelqu'un avait éteint une démo
  //  qui ne tournait plus, et nommait la mauvaise personne.
  //  CE QUI NE CHANGE PAS, et c'est la raison de l'ordre des lignes : le
  //  drapeau LOCAL retombe dans TOUS les cas, y compris ici. Une page dont le
  //  local est resté levé (écho manqué, `demoWeltFotografieren` interrompue)
  //  doit pouvoir revenir au monde réel par cette porte, même quand le drapeau
  //  durable dit déjà « éteint ». Un retour anticipé qui sauterait
  //  `setGlobalDemo(false)` rouvrirait exactement le défaut A7 refermé plus
  //  bas : une page qui écrit en production ce que les autres écrivent dans la
  //  copie, ou l'inverse.
  // ============================================================
  const durable = await globalDemoStatus();
  if (!durable.aktiv) { setGlobalDemo(false); return { schonAus: true }; }
  // ============================================================
  //  R25 A7 (03.09.2026, agents) — L'ORDRE ÉTAIT L'INVERSE, ET L'ASYMÉTRIE
  //  ÉTAIT LE DÉFAUT. `setGlobalDemo(false)` passait AVANT l'écriture durable,
  //  sans `try`/`catch`. Si cette écriture jette — hors ligne, session morte
  //  (n°339), collision (n°428) — la page repassait dans le monde RÉEL alors
  //  que le drapeau SERVEUR disait encore « démo » : ce navigateur écrivait en
  //  production ce que tous les autres écrivaient dans la copie. L'activation,
  //  elle, échouait déjà dans le bon sens (le drapeau local ne se lève qu'après
  //  l'écriture).
  //  L'ancien commentaire (« d'abord local — l'écriture du drapeau vise le
  //  RÉEL ») visait juste mais n'était pas nécessaire : `app:demoglobal` ne
  //  fait partie d'AUCUN préfixe basculé (storage.js, `inDemoWelt`) — le
  //  drapeau vit dans le réel quel que soit l'état de la page, et le banc
  //  R25 le mesure (« le drapeau ne prend pas le préfixe »). L'écriture
  //  durable passe donc d'abord : tant qu'elle n'a pas abouti, cette page
  //  reste du même côté du mur que ce que le serveur raconte aux autres.
  // ============================================================
  await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: akteur, ts: new Date().toISOString() });
  setGlobalDemo(false);
  await logEreignis({ domaene: "system", aktion: "demo_global_aus", akteur });
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return true;
}

// ============================================================
//  SORTIE D'USINE — la stratégie par magasin (41bis) :
//  · GARDER   : la configuration / les bases de référence
//  · VIDER    : les saisies d'exploitation et protocoles de test
//  · MIXTE    : garder la config DANS le magasin, vider ses opérations
// ============================================================
export const KOMPLETT_LEEREN = [
  // 29.09.2026 — F1 : les dossiers AKTE sont de la saisie ; leur compteur vit
  // dans `state:dokumentationen.zaehler` (clés « akte|<année> ») et survit là.
  "state:akten",
  // 29.09.2026 — F4 : les documents sortants (`lib/dokument/ablage.js`) sont
  // de la SAISIE. Une maison neuve ne doit citer aucune Checkliste, aucun LNW
  // ni aucune Kontrolle d'avant — même raison que les AKTE juste au-dessus
  // (clause 209). Leur NUMÉRO ne vient pas d'ici : c'est celui de l'AKTE, dont
  // le compteur survit dans `state:dokumentationen.zaehler`.
  "state:dokumente",
  // 01.10.2026 · K1 — LE REGISTRE DES DOCUMENTS ET SES ZEIGER (clause 267).
  // C'est de la SAISIE, classe `betrieb` : les fiches du registre ne sont que
  // l'identité de pièces déposées, et une maison neuve ne doit citer aucune
  // pièce d'avant ni aucun Zeiger d'avant (clause 209, portée de la sortie
  // d'usine : le paramétré reste, le saisi part). Aucun compteur ne vit ici :
  // les identités se CALCULENT (`registerWurzel`), rien n'est à loger au
  // second étage.
  "state:dokumentregister", "state:dokumentregister_zeiger",
  // 01.10.2026 · K2 : l'histoire du catalogue des exigences sert des
  // DÉCISIONS saisies : une maison neuve n'en cite aucune (clause 209). Les
  // exigences elles-mêmes restent, parce qu'elles se recalculent des types de
  // la Verwaltung, qui sont du paramétrage.
  "state:dokumentkatalog",
  // 30.09.2026 — Wortlaut 266 (L3) : les clôtures documentaires de semaine
  // du Leistungsnachweis-Postfach sont de la SAISIE. Une maison neuve n'a
  // clos aucune semaine, et citer la clôture d'avant ferait croire qu'un
  // travail a été examiné (même raison que les documents juste au-dessus,
  // clause 209). Aucun compteur ne vit ici.
  "state:ln_postfach",
  // 29.09.2026 — UPDATE 17 (clause 226) : le sidecar du Zeitbefund est de la
  // SAISIE. Il porte la provenance des heures d'un mois et les corrections
  // qu'on y a faites ; une maison neuve ne doit citer ni l'une ni l'autre —
  // même raison que les AKTE et les documents juste au-dessus (clause 209).
  // Aucun compteur ne vit ici : rien n'est à loger au second étage.
  "state:zeitbefunde",
  "state:conf", "state:conf2", "state:warueck", "state:erinner", "state:wa",
  "state:ln", "state:ist", "state:anwesen", "state:psaq", "state:hinweise",
  "state:msgs", "state:dispomsgs", "state:antraege", "state:lohn",
  "state:lohnabschluss", "state:lohnkosten", "state:abschluss", "state:fuelwk",
  "state:rechnreg", "state:brett", "state:brettack", "state:showroom",
  // AUDIT 06.08 (JOSAN-P1-020) — `state:brett` est le magasin LEGACY des
  // annonces ; App.jsx:500 le migre vers `state:anschlaege` à CHAQUE boot.
  // La sortie d'usine vidait donc un magasin déjà vide et laissait le magasin
  // VIVANT intact : au premier vrai jour d'exploitation, chaque Mitarbeiter
  // retrouvait les annonces de test au tableau d'affichage. Le n°41 demande
  // « tout est neuf, aucune entrée… tout ce que j'ai mis fictivement pour
  // tester doit être geloscht ».
  "state:anschlaege", "state:anschlag_lesungen",
  "state:notifv2", "state:notifstatus", "state:eventlog", "state:eventlog_archiv", "state:planungsfaelle",
  "state:durchfuehrung", "state:elkontrolle", "state:sakrakanal", "state:chatindex",
  "state:baustellenfotos", "state:rechnungzuordnung", "state:tankbelegzuordnung",
  // 05.09.2026, S77 : l'archive des pièces d'une Baustelle supprimée est de
  // l'ACTIVITÉ, pas de la référence — une sortie d'usine ne doit pas laisser
  // les pièces des chantiers de test au Datencenter.
  "state:dateien_status", "state:dateien_archiv", "state:datencenter", "state:notation",
  "state:lnklaerung", "state:buero", "state:nachweis",
  "state:fahrgemeinschaft", "state:baustelle_delete_audit",
  // ============================================================
  //  EXTENSION 08.08 — « efface tout les données de test dans tous les
  //  modules ». L'audit de la veille avait confronté la portée du reset aux
  //  60 clés RÉELLES de la production : neuf magasins y survivaient, dont
  //  cinq qui ne sont pas de la référence mais de l'ACTIVITÉ. On repartait
  //  d'usine avec les projets, les avances, les clarifications de paie et
  //  les disponibilités de la recette encore en place.
  //
  //  S'y ajoutent ici les clés SŒURS des modules récents (Unterkunft,
  //  Fahrgemeinschaft, Statistik, LN, Abschluss) : elles n'existent pas
  //  encore en production, mais le jour où ces modules serviront, le reset
  //  les aurait oubliées exactement de la même façon. On ferme le défaut
  //  avant qu'il ne se produise, pas après.
  //
  //  RÈGLE DE PARTAGE, la même partout : ce qui se PARAMÈTRE reste
  //  (`*_regeln`, `*konfig`, `kundenkataloge`, `dispoprofiles`, `qualis`,
  //  `lohnkonfig`), ce qui se SAISIT part.
  // ============================================================
  "state:projekte", "state:nachtraege",          // les catalogues clients RESTENT
  "state:sonstige_antraege", "state:lohnklaerung", "state:verf",
  // 27.10.2026 — W2 (Stufe C, mesuré en Production) : les DÉCISIONS
  // d'hébergement et leurs candidats sont de la saisie — une maison neuve n'a
  // décidé aucun hôtel. La clé survivait à la sortie d'usine (les tables
  // unterkunft_entscheidungen / unterkunft_kandidaten la suivent, classe
  // `betrieb`). Ses RÈGLES (`state:unterkunft_entscheidung_regeln`) restent.
  "state:unterkunft_entscheidungen",
  // ============================================================
  //  03.09.2026 — LES DEUX DOCTRINES DE `state:monatsabschluss`, ÉCRITES
  //  AU MÊME ENDROIT, ET TRANCHÉES.
  //
  //  Le 03.09, la batterie R26 a MESURÉ deux comportements opposés pour la
  //  même clé, offerts par la même carte de l'écran Diagnose, sans qu'un
  //  seul mot ne dise pourquoi :
  //   · bouton « TABLEAUX » (`dashboardsZuruecksetzen`, lib/backup.js) —
  //     il GARDE le mois clôturé : la clé n'est pas dans `STATE_KEYS`, donc
  //     ce bouton ne la regarde même pas ;
  //   · bouton « SORTIE D'USINE » (`werksReset`, plus bas) — il l'EMPORTE :
  //     la clé est dans la liste ci-dessous.
  //
  //  CE N'EST PAS UNE CONTRADICTION, C'EST LA RÈGLE DU LIEU APPLIQUÉE DEUX
  //  FOIS. La règle est celle du n°41bis / TEST 100, celle qui décide déjà
  //  de `qualis`, `dispoprofiles`, `lohnkonfig` et du droit à congé : CE QUI
  //  SE PARAMÈTRE RESTE, CE QUI SE SAISIT PART.
  //   ① Une clôture de mois est une SAISIE : elle ne règle rien pour
  //      l'avenir, elle PORTE sur des données saisies (les heures et les
  //      euros d'un mois donné) et elle en fige la photo. Une base qui
  //      repart d'usine n'a plus ces heures ni ces euros — un verrou qui
  //      leur survivrait fermerait un mois vide, et l'écran de paie
  //      refuserait des saisies neuves au nom d'un mois de recette.
  //      DONC : la sortie d'usine l'emporte. Elle reste réversible — la clé
  //      est dans `ZUSATZ_BACKUP_KEYS`, le filet du Werksreset la rend.
  //   ② Le bouton « tableaux » n'est PAS un reset : il vide les tableaux
  //      opérationnels et laisse debout ce qu'il ne touche pas. Il ne touche
  //      à aucun mois — ni aux heures, ni aux Einsätze d'un mois clos, ni à
  //      la photo. Effacer le verrou pendant que la matière du mois reste
  //      ROUVRIRAIT un mois clos sans qu'un homme l'ait décidé, et la
  //      réouverture est un acte tracé, motivé, réservé à trois profils
  //      (R05). DONC : il le GARDE.
  //  Même clé, deux gestes, une seule règle : le verrou suit la matière
  //  qu'il ferme. `state:bueroabschluss` (entrée 143 : le Nachweis du bureau
  //  est INDÉPENDANT de celui du chantier) suit exactement la même loi.
  //  Preuves : `src/modules/demo/__tests__/agenten-reparatur-r26-die-zwei-
  //  doktrinen-des-monatsabschlusses.test.js` (les deux gestes, les deux
  //  clés) et `src/lib/__tests__/agenten-axe-r26-a1a15-*` ㉗.
  // ============================================================
  "state:lnanfragen", "state:monatsabschluss", "state:bueroabschluss",
  // 12.09.2026 — RETIRÉ DU VIDAGE TOTAL, et une garde neuve a montré pourquoi.
  //  Cette clef ne porte QUE des seuils : le justificatif sous trois jours, le
  //  ticket de carburant sous dix, le contrôle technique sous quarante-cinq,
  //  l'écart d'euros toléré. Ce sont des RÉGLAGES, posés une fois, qui
  //  gouvernent ensuite toute la documentation. Les effacer rendait une maison
  //  neuve incapable de dire ce qu'elle attend de qui, et il fallait les
  //  retrouver ailleurs, c'est-à-dire nulle part.
  //  Le second étage le disait déjà : la table des seuils est classée « du
  //  paramétrage ». Les deux étages se contredisaient, et c'est le premier qui
  //  avait tort.
  //  ELLE SURVIT ENTIÈRE, sans traitement mixte, et ce n'est pas une paresse :
  //  elle ne porte QUE des seuils, plus l'auteur et la date du dernier réglage.
  //  Ce qui a été DOCUMENTÉ vit dans « state:dokumentationen », qui reçoit
  //  désormais un traitement MIXTE (voir plus bas) : ses lignes partent, son
  //  COMPTEUR reste.
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege",
  "state:unterkunft_zahlungen",                  // `unterkunft_regeln` RESTE
  "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
  "state:fahrgemeinschaft_probleme",             // `fahrgemeinschaft_regeln` RESTE · 22.11.2026 : sa sœur `state:unterkunft_probleme` part sous l'interrupteur `demo:werksreset_uk_probleme_1122` (voir `komplettLeerenListe`, juste sous cette liste)
  "state:statistik_entscheidungen",              // `statistik_wirtschaftregeln` RESTE
  "state:projektierung_index", "state:fileindex",                             // les blobs file: partent avec (§2bis) ; 16.11.2026 · Projektierung : l'index des dossiers part, et chaque blob projektierung:dossier:* avec lui (§2bis aussi) — ce sont des SAISIES. Les réglages de la maison (state:projektierung_regelwerk) se PARAMÈTRENT : ils RESTENT, comme unterkunft_regeln et fahrgemeinschaft_regeln juste au-dessus. Nommée par la migration 20261116100000 (garde des deux étages ④)
];

// 22.11.2026 · M8 — `state:unterkunft_probleme` (les cas signalés d'un logement, T03) est de la
//  SAISIE, comme sa sœur `state:fahrgemeinschaft_probleme` : une maison neuve n'a reçu aucun
//  signalement. La clé était entrée ici le 12.11 (r7xm), puis le revert du train 37 (7d49d3b0ba)
//  l'a retirée sans que personne ne la remette : la sortie d'usine laissait les cas d'avant.
//  La remise à zéro est un geste fort, elle revient donc sous un interrupteur AUS :
//  read_from["demo:werksreset_uk_probleme_1122"] = "an" la vide à l'étape 2 (même geste, même
//  forme vide `{}` que les autres) ; absente ou autre valeur = la liste d'hier, octet pour octet.
//  La photo d'avant le ménage la porte déjà (backup.js, ZUSATZ_BACKUP_KEYS) : l'acte reste
//  réversible. `KOMPLETT_LEEREN` reste la liste d'hier ; l'étape 2 et le compte du journal lisent
//  `komplettLeerenListe()`. Fiche docs/schalter/demo-werksreset-uk-probleme-1122.md.
export const WERKSRESET_UK_PROBLEME_SCHALTER = "demo:werksreset_uk_probleme_1122";
export const UK_PROBLEME_KEY_WERKSRESET = "state:unterkunft_probleme";
export function komplettLeerenListe() {
  let an = false; try { an = readFromKarte()[WERKSRESET_UK_PROBLEME_SCHALTER] === "an"; } catch { an = false; }
  return an && !KOMPLETT_LEEREN.includes(UK_PROBLEME_KEY_WERKSRESET) ? [...KOMPLETT_LEEREN, UK_PROBLEME_KEY_WERKSRESET] : KOMPLETT_LEEREN;
}

// Les magasins qui sont des TABLEAUX. Rendre `{}` à un lecteur qui fait
// `.filter` ne donne pas « aucune donnée » mais un écran blanc : la forme
// vide de chaque magasin est celle que son repository lit par défaut.
const LEER_LISTE = new Set([
  "state:msgs", "state:dispomsgs", "state:antraege", "state:lohn",
  "state:brett", "state:showroom", "state:notifv2", "state:eventlog",
  "state:eventlog_archiv",
  "state:planungsfaelle", "state:warueck", "state:buero", "state:chatindex",
  "state:lnklaerung", "state:baustelle_delete_audit",
  "state:projekte", "state:nachtraege", "state:lohnklaerung",
  "state:lnanfragen", "state:fileindex", "state:projektierung_index",   // 16.11.2026 · Projektierung : l'index des dossiers est une LISTE (repository.js `indexAus`)
]);
// Et ceux dont la forme vide n'est ni `[]` ni `{}`.
const LEER_FORM = {
  // `state:anschlaege` n'est ni un tableau ni un objet nu : le repository le
  // lit avec le défaut `{ items: [] }`. Le vider en `{}` lui rendrait un
  // `items` undefined — une forme que personne n'attend.
  "state:anschlaege": { items: [] },
  "state:sonstige_antraege": { antraege: [], checkins: [] },
};
const LEER_WERT = (k) => (LEER_FORM[k] ? JSON.parse(JSON.stringify(LEER_FORM[k]))
  : LEER_LISTE.has(k) ? [] : {});

// ============================================================
//  R25 A10 (03.09.2026, batterie) — LE MENAGE SUIVAIT L'INDEX DE LA DEMO,
//  DONC IL RATAIT CE QUE LA DEMO AVAIT DESINDEXE.
//  MESURE : le reel a une piece jointe `f-echt` (state:fileindex=["f-echt"]).
//  Le master branche la demo : `demo:file:f-echt` est copie, `demo:state:
//  fileindex` vaut ["f-echt"]. Pendant la visite, le testeur supprime cette
//  piece jointe DANS la demo — l'index demo devient ["f-recette"], le blob
//  `demo:file:f-echt` reste (le module Dateien efface l'entree d'index, le
//  blob part par son propre chemin). Au menage, `demoRaumLeeren` relisait le
//  SEUL index demo : il ne voyait plus `f-echt` et le laissait en base. Apres
//  la SORTIE D'USINE — qui promet « tout ce qui a ete mis fictivement pour
//  tester doit etre geloscht » (Wortlaut 41) — ce blob de recette survivait,
//  invisible, et repartait dans chaque `sammleBackup` du monde demo.
//  LA REPARATION : les trois index se lisent des DEUX cotes du mur et se
//  reunissent. Tout ce que la photographie a PU copier (l'index reel) et tout
//  ce que la visite a PU creer (l'index demo) est donc atteint, meme quand la
//  visite a desindexe l'un ou l'autre. Le chemin est le meme qu'avant, il est
//  seulement complet.
//  CE QU'ELLE NE COUVRE PAS, et il faut le savoir en la lisant : un blob NE
//  DANS la demo puis desindexe DANS la meme visite n'est dans aucun des deux
//  index — aucune API ne liste les cles, il n'y a pas de chemin vers lui.
//  Ce reste est nomme, pas cache.
//  (Les deux appelants baissent le drapeau LOCAL avant d'appeler — la
//  photographie explicitement, le Werksreset par sa porte fermee en demo :
//  `sGet(k)` lit donc bien le monde reel. Si le drapeau etait leve, l'union
//  se replierait sur l'index demo, c'est-a-dire sur le comportement d'avant :
//  jamais moins.)
// ============================================================
/** L'union d'un index des DEUX mondes — sans doublon, l'ordre du reel d'abord. */
async function beideIndizes(schluessel) {
  const demo = await sGet("demo:" + schluessel, []);
  const echt = await sGet(schluessel, []);
  return [...new Set([...(Array.isArray(echt) ? echt : []),
    ...(Array.isArray(demo) ? demo : [])])];
}

// S107-2 / S107-3 (BUGS-947) — LES ZONES QUE LE JOURNAL DOIT COMPTER.
//  Les magasins MIXTES de l etape 3 de la sortie d usine : leur configuration
//  reste, leurs operations partent. Ils ne sont pas dans KOMPLETT_LEEREN (qui
//  vide des clefs en entier), donc le compte du journal doit les ajouter — plus
//  le PLAN de l etape 4, compte a part (« + 1 » a l appel).
//  Nommer le chiffre, plutot que l ecrire en dur dans le journal, est ce qui
//  fera dire au prochain ajout qu il manque ici.
export const GEMISCHTE_BEREICHE = 9;

/** Vide tout l'espace demo: atteignable — les mêmes chemins que la
 *  photographie (il n'existe pas d'API de listage de clés). Rend le compte. */
export async function demoRaumLeeren() {
  let n = 0;
  const getan = new Set();
  const leer = async (k) => {
    if (getan.has(k)) return;      // le compte reste honnête : une clé, une fois
    getan.add(k);
    // S106-3 (BUGS-947) : `n++` partait pour CHAQUE clef parcourue — les
    //  entrees d index orphelines et les clefs qui n ont jamais existe
    //  comprises. Le journal de la sortie d usine annoncait donc un menage plus
    //  large qu il ne fut (`demo: n`). C est la doctrine que ce fichier ecrit
    //  deja, trente lignes plus bas, pour le compte des blobs : « On ne compte
    //  que ce qui EXISTAIT […] un journal qui exagere ne sert plus a rien le
    //  jour ou il faut le croire. » Elle valait pour un compteur et pas pour
    //  l autre. L effacement, lui, ne change pas d un iota : la clef est mise a
    //  `null` dans tous les cas, orpheline comprise.
    const vorhanden = (await sGet("demo:" + k, null)) != null;
    await ersetzenMitLoeschGeste("demo:" + k, null);   // EXT-26 3.5.4 : demo:state:* gardés (Listen-Wache) et demo:state:dokumente (Notbremse) — le vidage s'annonce
    if (vorhanden) n++;
  };
  for (const konvId of await beideIndizes("state:chatindex")) await leer("chat:konv:" + konvId);
  for (const fileId of fileindexIds(await beideIndizes("state:fileindex"))) await leer("file:" + fileId); for (const id of fileindexIds(await beideIndizes("state:projektierung_index"))) await leer("projektierung:dossier:" + id);   // 11.11.2026 : idem, lignes anciennes { id, name } · 16.11.2026 · Projektierung : les dossiers de l'espace démo partent par le même chemin (l'index des DEUX mondes)
  const sdDemo = await sGet("demo:app:stammdaten", null);
  const sdEcht = await sGet("app:stammdaten", null);
  for (const m of [...((sdEcht && sdEcht.mitarbeiter) || []),
    ...((sdDemo && sdDemo.mitarbeiter) || [])]) await leer("foto:" + m.id);
  // R25 (03.09) : les avatars des accès Disposition partent par le même
  // chemin que celui qui les a copiés — sinon la photo d'hier survivrait à la
  // remise à zéro de l'espace démo (et à la sortie d'usine, qui appelle ici).
  for (const em of [...Object.keys((await sGet("demo:state:dispoprofiles", {})) || {}),
    ...Object.keys((await sGet("state:dispoprofiles", {})) || {})])
    await leer("foto:" + dpAvatarId(em));
  for (const tag of await beideIndizes("plan:index")) await leer("plan:week:" + tag);
  // 08.10.2026 · chaîne 14, clause 480 : les tranches de jour du journal
  // archivé partent par le même chemin que celui qui les a copiées, celles
  // du réel ET celles que la démo a écrites elle-même ; sinon le Verlauf de
  // la démo d'hier survivrait à la remise à zéro de l'espace démo.
  try {
    for (const z of (await archivScheiben()).zeilen) await leer(z.key);
    for (const z of (await sGetPraefix("demo:" + EVENTLOG_ARCHIV_TAG_PRAEFIX)).zeilen) {
      if (z.key.startsWith("demo:")) await leer(z.key.slice("demo:".length));
    }
  } catch (e) {
    console.warn("[demo] tranches du journal archivé de l espace démo non vidées", e);
  }
  // 12.10.2026 · n°484 : et les tranches de jour de la FENÊTRE VIVE, par le
  // même chemin, celles du réel ET celles que la démo a écrites elle-même.
  try {
    for (const z of (await liveScheiben()).zeilen) await leer(z.key);
    for (const z of (await sGetPraefix("demo:" + EVENTLOG_TAG_PRAEFIX)).zeilen) {
      if (z.key.startsWith("demo:")) await leer(z.key.slice("demo:".length));
    }
  } catch (e) {
    console.warn("[demo] tranches de la fenêtre vive de l espace démo non vidées", e);
  }
  for (const k of BACKUP_KEYS) await leer(k);
  await leer("app:stammdaten"); await leer("plan:index");
  return n;
}

/** LA SORTIE D'USINE. Sauvegarde complète d'abord (réversible), puis le
 *  grand ménage — la configuration reste. Master seul, en monde RÉEL
 *  seulement (jamais pendant la démo globale). */
export async function werksReset(akteur, rolle, grund) {
  nurMaster(rolle);
  // ============================================================
  //  04.09.2026, ronde ABC — LE GESTE LE MOINS RÉVERSIBLE DE L'APP ÉTAIT LE
  //  SEUL SANS MOTIF (liste B, bloc « Argent » — S96, S100).
  //
  //  CE QUI ÉTAIT MESURÉ. Ses deux VOISINS de la même carte de System-Health
  //  exigent un motif obligatoire, blancs compris, depuis le 03.09 (Q3) :
  //  `dashboardsZuruecksetzen` et `adminProtokolleLoeschen`. Le Werksreset,
  //  qui efface strictement plus qu'eux deux réunis — le plan, les Belege, les
  //  chats, les blobs, l'espace démo — ne demandait qu'un mot à recopier
  //  (« WERKSRESET »). Sa ligne de journal, l'acte fondateur du journal neuf,
  //  partait donc avec `grund: undefined` : personne, le lendemain, ne pouvait
  //  dire POURQUOI l'entreprise était repartie de zéro.
  //
  //  OÙ LE MOTIF EST EXIGÉ, ET POURQUOI PAS ICI. L'ÉCRAN le demande, champ
  //  obligatoire à côté du mot « WERKSRESET » (DiagnoseView `resetStarten`) :
  //  c'est la porte que traverse l'être humain, et elle ne laisse pas passer
  //  une phrase vide. La FONCTION, elle, accepte un `grund` absent — même
  //  doctrine que `rollenWache(drole)` dans la Statistik : « un profil absent
  //  n'est pas un profil, on ne refuse pas ce qu'on ne sait pas ». Une
  //  quinzaine de bancs du tronc appellent ce geste en deux arguments pour
  //  éprouver ce qu'il EFFACE (ils vivent hors du territoire de ce
  //  constructeur) ; leur refuser le geste ne mesurerait plus rien et ne
  //  protégerait personne — personne ne clique sur un banc. Ce qui compte est
  //  écrit : quand un motif existe, il entre au journal et part à la cloche ;
  //  quand il n'en existe pas, la case le dit franchement (`grund: null`)
  //  plutôt que d'inventer une raison. Le durcissement de la fonction
  //  elle-même est NOMMÉ dans le rendu de la ronde, avec la liste des bancs
  //  à reprendre.
  // ============================================================
  const flag = await globalDemoStatus();
  if (flag.aktiv) throw new Error(`${tt("Erst die globale Demo ausschalten")} — ${tt("der Reset gilt der echten Welt.")}`);
  const g = String(grund || "").trim();

  // 1) La sauvegarde COMPLÈTE — l'acte est réversible.
  // R26 ⒜ (02.09) : un second clic photographiait l'app DÉJÀ VIDÉE par-dessus
  // la seule photo récupérable. La plus pleine reste (lib/backup.js).
  // 12.09.2026 — LES DEUX ÉTAGES SE PHOTOGRAPHIENT ENSEMBLE, ET AVANT TOUT.
  //  La photo des TABLES est prise ici, au même instant que celle du magasin,
  //  et son identifiant voyage DANS la photo du magasin. C'est ce qui rend le
  //  geste réversible aux deux étages : la restauration retrouve l'identifiant
  //  et redemande au serveur de rendre les tables.
  //  L'ORDRE N'EST PAS UNE PRÉFÉRENCE. Photographier après avoir détruit ne
  //  photographierait rien ; et le vidage des tables, plus bas, ne part que si
  //  cette photo-ci a réussi.
  const tabellenFoto = await tabellenFotografieren({
    art: "werksreset", wer: akteur, grund: grund || null, quelle: "werksreset",
  });
  const h3WN = { versucht: new Set(), unsicher: new Set() }; const kvFoto = await sammleBackup({ h3Notiz: h3WN }); h3WerksResetVorher(h3WN);   // H3 · tours 5-6 : un magasin mixte lu en échec (jugé à SA lecture) → refus nommé AVANT toute destruction (werksResetSicher.js)
  if (tabellenFoto && tabellenFoto.sicherungId) kvFoto.tabellenSicherungId = tabellenFoto.sicherungId;
  const { backup, behalten: backupBehalten } = await sicherungAblegen(WERKSRESET_BACKUP_KEY, kvFoto);

  // 1 ter) F10 / S106-4 / S107-4 (BUGS-947) — LE REFUS ARRIVAIT APRES LE VIDAGE.
  //  Les deux controles de plafond du journal (etapes « 2 bis » et « 2 ter »,
  //  plus bas) promettaient « refuser plutot que d en vider une partie ». Ils
  //  etaient joues APRES `demoRaumLeeren`, apres l effacement des blobs et
  //  apres le vidage de KOMPLETT_LEEREN : au moment du refus, la moitie de la
  //  maison etait deja vide, et ce qui suit le refus — les magasins MIXTES, le
  //  plan, le second etage, l entree de journal et la marque de divergence —
  //  etait saute. Une sauvegarde existait, mais la maison restait a moitie
  //  remise a zero, sans une ligne pour le dire.
  //  Les deux lectures sont PURES (`sGetPraefix`) : elles se jouent ici, juste
  //  apres la photo et AVANT la premiere destruction. Leurs lignes sont
  //  reutilisees plus bas — on ne relit pas, pour ne pas rouvrir la fenetre
  //  entre le controle et le vidage.
  const archivScheibenVorher = await archivScheiben();
  if (archivScheibenVorher.abgeschnitten) {
    throw new Error("Werksreset abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze "   // 11.11.2026 : ce refus s'affichait en français au Master (toast)
      + "des Servers (" + archivScheibenVorher.zeilen.length + " Tagesabschnitte gelesen) — es wurde nichts gelöscht. "
      + "Ein nur teilweise geleerter Verlauf bliebe in einem Betrieb stehen, der sich neu nennt.");
  }
  const liveScheibenVorher = await liveScheiben();
  if (liveScheibenVorher.abgeschnitten) {
    throw new Error("Werksreset abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze "
      + "des Servers (" + liveScheibenVorher.zeilen.length + " Tagesabschnitte gelesen) — es wurde nichts gelöscht. "
      + "Ein nur teilweise geleerter Verlauf bliebe in einem Betrieb stehen, der sich neu nennt.");
  }

  // 1bis) Q44 (Proprietaire, 02.09) : « tout ce que j'ai mis fictivement pour tester
  //  doit être effacé » (Wortlaut 41) — le monde démo part avec.
  //  R25 A10 (03.09.2026, batterie) — CE MÉNAGE ÉTAIT LE DERNIER, IL DOIT ÊTRE
  //  LE PREMIER. `demoRaumLeeren` atteint les blobs `demo:file:*`,
  //  `demo:chat:konv:*` et `demo:plan:week:*` par les index — désormais ceux des
  //  DEUX mondes. Appelé en fin de course, il lisait des index RÉELS que
  //  l'étape 2 venait de vider (`state:fileindex` est dans KOMPLETT_LEEREN) :
  //  l'union se repliait sur le seul index démo, et une pièce jointe que la
  //  visite avait désindexée restait en base pour toujours. Mesuré :
  //  `demo:file:f-echt` survivait à la sortie d'usine. Le ménage passe donc
  //  AVANT que le monde réel ne perde ses index — après la sauvegarde, qui
  //  reste la toute première chose (l'acte demeure réversible).
  const demoGeleert = await demoRaumLeeren();

  // 2bis) LES PIÈCES JOINTES ET LES CONVERSATIONS — avant de vider les index.
  //  Il n'existe pas d'API de listage de clés : `state:chatindex` et
  //  `state:fileindex` sont le SEUL chemin vers les blobs `chat:konv:*` et
  //  `file:*`. Les vider d'abord (comme le faisait `state:chatindex`) rendait
  //  les blobs inatteignables sans les effacer : les photos de chantier, les
  //  Tankbelege et les pièces jointes LN de la recette restaient en base,
  //  invisibles, à jamais. Ils sont dans la sauvegarde faite juste au-dessus
  //  (backup.js:123-130) — l'acte reste réversible.
  //  Les `foto:` des Mitarbeiter, eux, sont de la donnée de référence : ils
  //  suivent leur fiche et RESTENT.
  //  On ne compte que ce qui EXISTAIT. Un index peut porter des références
  //  orphelines — vu en production le 08.08 : 8 entrées, 6 blobs réels. Compter
  //  les entrées faisait dire au journal « 8 effacés » pour 6 suppressions, et
  //  un journal qui exagère ne sert plus à rien le jour où il faut le croire.
  let geloeschteBlobs = 0;
  for (const konvId of (await sGet("state:chatindex", [])) || []) {
    if ((await sGet("chat:konv:" + konvId, null)) == null) continue;
    await sSet("chat:konv:" + konvId, null); geloeschteBlobs++;
  }
  for (const fileId of fileindexIds(await sGet("state:fileindex", []))) {   // 11.11.2026 (audit diagnose-demo) : l'index a porté des objets { id, name } — « file:[object Object] » n'atteignait aucun fichier
    if ((await sGet("file:" + fileId, null)) == null) continue;
    await sSet("file:" + fileId, null); geloeschteBlobs++;
  } for (const id of fileindexIds(await sGet("state:projektierung_index", []))) { if ((await sGet("projektierung:dossier:" + id, null)) == null) continue; await sSet("projektierung:dossier:" + id, null); geloeschteBlobs++; }   // 16.11.2026 · Projektierung : même loi que les deux boucles au-dessus — l'index est le chemin que la SAUVEGARDE a suivi (backup.js `mitnehmen`), donc tout dossier effacé ici est dans la photo ; l'index lui-même se vide à l'étape 2 (KOMPLETT_LEEREN). On ne compte que ce qui existait

  // 2) Les magasins d'exploitation : vidés.
  const glockeOhneKopie = (await import("../../data/backendFlag.js")).kvAus("notifications"); const kLeeren = komplettLeerenListe(); for (const k of kLeeren) { if (glockeOhneKopie && k === "state:notifv2") continue; await ersetzenMitLoeschGeste(k, LEER_WERT(k)); } if (glockeOhneKopie) { const { notificationsRepository: nr } = await import("../notifications/repository.js"); const ids = [...new Set(((await nr.meldungenVomTyp()) || []).map((n) => n && n.id).filter(Boolean))]; for (let i = 0; i < ids.length; i += 50) await nr.zurueckziehenAlle(ids.slice(i, i + 50)); }   // K4-NOTIF-KV-AUS : unter read_from["notifications:kv"]="aus" leert der Werksreset nicht die Kopie, er zieht die Glocken in der Tabelle zurück — dieselben, die heute mit der Kopie verschwinden   // EXT-19 (3.5.2) : state:dokumente se vide par la geste de suppression (la Schrumpf-Wache refuse le reste)

  // 2 bis) 08.10.2026 · clause 480 — LES TRANCHES DE JOUR DU JOURNAL ARCHIVÉ.
  // `state:eventlog_archiv` est dans KOMPLETT_LEEREN et le reste (l'archive
  // des temps anciens, figée) ; mais depuis le 08.10 l'archive s'écrit par
  // tranches de jour (`lib/verlauf.js`), une famille dont les membres naissent
  // en cours de route et qu'aucune liste écrite à la main ne peut suivre. Sans
  // cette passe, une sortie d'usine laisserait debout tout le journal écrit
  // depuis cette date, et le n°41 (« tout est neuf, aucune entrée… tout ce que
  // j'ai mis fictivement pour tester doit être geloscht ») serait faux sur
  // l'écran qui le montre le plus. Le compteur du seuil repart avec elles.
  // Le controle de plafond est joue a l etape « 1 ter », avant toute
  // destruction (F10) ; ces lignes-la sont celles qu il a lues.
  {
    for (const z of archivScheibenVorher.zeilen) await sSet(z.key, []);
    await sSet(EVENTLOG_ARCHIV_STAND_KEY, { anzahl: 0, stand: new Date().toISOString() });
  }

  // 2 ter) 12.10.2026 · n°484 — LES TRANCHES DE JOUR DE LA FENÊTRE VIVE. Mot
  // pour mot le paragraphe au-dessus : `state:eventlog` est dans
  // KOMPLETT_LEEREN et n'est plus que la tranche du JOUR EN COURS ; les jours
  // passés de la fenêtre vive sont une famille née en cours de route. Le
  // refus est le même aussi : une maison qui se dit neuve avec un journal est
  // pire qu'un refus franc.
  // Meme chose pour la fenetre vive : le controle est a l etape « 1 ter ».
  {
    for (const z of liveScheibenVorher.zeilen) await sSet(z.key, []);
    await sSet(EVENTLOG_STAND_KEY, { anzahl: 0, stand: new Date().toISOString() });
  }

  // 3) Les magasins MIXTES : la configuration reste, les opérations partent.
  const h3Aus = []; const material = await sGet("state:material", {}); const h3Ma = h3MischSicher("state:material", h3Aus);   // H3 · tour 5
  if (h3Ma) await sSet("state:material", { ...material, bewegungen: [], rueckgaben: [],
    vorschlagEntscheidungen: {}, audit: [],
    verbrauch: [], nichtErhalten: [] });                          // l'inventaire du Lager RESTE — 06.11.2026 (AUDIT-KOSTEN K15) : consommation déclarée et « nicht erhalten » sont des SAISIES (artikelStand lit `verbrauch`)
  const fuhrpark = await sGet("state:fuhrpark", {}); const h3Fp = h3MischSicher("state:fuhrpark", h3Aus);
  if (h3Fp) await sSet("state:fuhrpark", { ...fuhrpark, ereignisse: [], kfzKosten: [],
    zuordnungen: [], fahrzeugAnfragen: [], protokolle: [] });     // les véhicules RESTENT — 06.11.2026 (AUDIT-KOSTEN K15) : demandes de véhicule et protocoles (maId) sont des SAISIES
  const verwaltung = await sGet("state:verwaltung", {}); const h3Vw = h3MischSicher("state:verwaltung", h3Aus);
  // Le DROIT à congé se paramètre (anspruch, uebertrag) : il reste. Ce qui a
  // été CONSOMMÉ pendant la recette part — `state:antraege` vient d'être vidé,
  // et `gebuchteAntraege` pointe précisément sur ces Anträge disparus. Garder
  // `genommen` laisserait chaque salarié amputé de jours qu'il n'a pas pris,
  // sans qu'aucun Antrag ne puisse plus expliquer le chiffre.
  const urlaubKonto = {};
  for (const [maId, k] of Object.entries(verwaltung.urlaubKonto || {}))
    urlaubKonto[maId] = (k && typeof k === "object" && !Array.isArray(k))
      ? { ...k, genommen: 0, gebuchteAntraege: {} }
      : k;   // forme inattendue (ancien format) : on n'y touche pas
  if (h3Vw) await sSet("state:verwaltung", { ...verwaltung, kostenPositionen: [],
    schulungen: [], medizinischZugriffe: [],
    psaBestellungen: [],      // les commandes PSA de test — le CATALOGUE psaArtikel RESTE
    urlaubFreigaben: {},      // clés = antragId, tous supprimés ci-dessus
    urlaubKonto });                                               // Dokumente/Typen/Anspruch RESTENT
  const statistik = await sGet("state:statistik", {}); const h3St = h3MischSicher("state:statistik", h3Aus);
  if (h3St) await sSet("state:statistik", { ...statistik, eigeneKosten: [], zuordnungen: {} }); // le Kostenmodell RESTE
  // ============================================================
  //  12.09.2026 — LE CARNET À SOUCHES DES DOCUMENTATIONS : SES LIGNES PARTENT,
  //  SON COMPTEUR RESTE (Wortlaut n°217 ②).
  //
  //  LA DÉCISION DE PROPRIETAIRE, et sa raison : « un compteur remis à zéro
  //  redistribue un numéro déjà parti sur du papier, et une documentation
  //  remise à un client, à un assureur ou à une administration se retrouve
  //  avec un second exemplaire portant le même numéro. Cela ne se rattrape pas
  //  une fois la pièce sortie. »
  //
  //  POURQUOI PAS « ELLE RESTE ENTIÈRE », comme la clause le suppose. La
  //  clause dit « la ligne ne porte ni nom, ni euro, ni chantier » : c'est
  //  FAUX de la structure réelle. Une ligne du registre (archiv.js) porte
  //  `von` — le nom de celui qui a archivé —, `fokus` — souvent un chantier ou
  //  un homme —, un `titel` et le sommaire du document. La garder entière
  //  ferait survivre des noms et du contenu d'exploitation à une sortie
  //  d'usine, exactement ce que la doctrine refuse.
  //
  //  CE QUI EST FAIT, et qui sert l'intention sans trahir la doctrine : les
  //  ENTRÉES partent, le COMPTEUR par service et par année reste. La maison
  //  neuve ne peut donc citer aucune documentation ancienne, et le prochain
  //  numéro qu'elle émettra sera le suivant, jamais un déjà sorti.
  // ============================================================
  const dok = await sGet("state:dokumentationen", {}); const h3Dk = h3MischSicher("state:dokumentationen", h3Aus);   // H3 · tour 6 : le compteur AKTE ne repart jamais d'un repli
  if (h3Dk) await sSet("state:dokumentationen", { eintraege: [], zaehler: (dok && dok.zaehler) || {} });
  // 29.09.2026 — F1 (concept 219, décision 3) : le COMPTEUR des numéros de
  //  dossier AKTE vit dans CE carnet à souches, sous les clés « akte|<année> »
  //  (lib/akte.js) : il survit donc ici, avec ceux des documentations, et
  //  aucune table neuve n'est à loger au second étage. Le registre
  //  `state:akten`, lui, ne porte que des ENTRÉES : il est vidé en entier
  //  (KOMPLETT_LEEREN). Un numéro d'AKTE sort de la maison sur une Checkliste,
  //  une Kontrolle ou un LNW ; un compteur remis à zéro en redistribuerait un
  //  déjà parti.
  // 12.09.2026 — DECISION DE PROPRIETAIRE : « les forfaits de couts restent, les
  //  factures et les depenses partent ». Le tiroir des finances etait jusqu'ici
  //  vide EN ENTIER, et la grille des forfaits partait avec le reste — non
  //  parce qu'on l'avait juge, mais parce qu'elle partageait un tiroir avec des
  //  saisies. Or c'est un REGLAGE : on le pose une fois, il sert ensuite de
  //  regle de calcul pour imputer l'equipement, la formation ou le vehicule sur
  //  les chantiers. Ces montants ne se relisent nulle part ailleurs dans l'app ;
  //  perdus, il faut les redemander a la comptabilite, et entre-temps la
  //  rentabilite par chantier est fausse EN SILENCE, puisqu'une grille vide se
  //  calcule tres bien et rend zero.
  //  L'autre remise a zero de la maison, celle des tableaux de bord
  //  (lib/backup.js), gardait deja la grille : les deux gestes disent enfin la
  //  meme phrase.
  //  CE QUI PART : les factures saisies, les depenses, les periodes de
  //  facturation. CE QUI RESTE : la grille des forfaits, l'objectif de marge,
  //  les prix matiere, les rattachements de factures.
  //  LA FORME COMPTE : `kostenmodell` est une LISTE (`FIN_DEF`, lib/geld.js) et
  //  se parcourt avec `forEach` ; y laisser un objet ferait lever le calcul et
  //  viderait l'ecran des finances a l'affichage.
  const finanzen = await sGet("state:finanzen", {}); const h3Fi = h3MischSicher("state:finanzen", h3Aus);   // H3 · tour 6
  if (h3Fi) await sSet("state:finanzen", { ...finanzen,
    margeZiel: Number.isFinite(Number(finanzen && finanzen.margeZiel))
      ? finanzen.margeZiel : FIN_DEF.margeZiel,
    matpreise: (finanzen && finanzen.matpreise) || {},
    kostenmodell: Array.isArray(finanzen && finanzen.kostenmodell) ? finanzen.kostenmodell : [],
    reglinks: (finanzen && finanzen.reglinks) || {},
    rechnungen: [], ausgaben: [], regZeit: {} });
  const fuelreq = await sGet("state:fuelreq", {}); const h3Fr = h3MischSicher("state:fuelreq", h3Aus);   // H3 · tour 6
  if (h3Fr) await sSet("state:fuelreq", { ...fuelreq, anfragen: [], transaktionen: [],
    belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [],
    lohnabzuege: [], belegverluste: [], doppelVersuche: [], doppelFreigaben: [] });   // 06.11.2026 (AUDIT-KOSTEN K01) : tentatives de doublon et Freigaben portent maId/belegId — des SAISIES, elles partent ; verbrauchRegeln RESTE
  const unterkunft = await sGet("state:unterkunft", {}); const h3Uk = h3MischSicher("state:unterkunft", h3Aus);   // H3 · tour 6
  if (h3Uk) await sSet("state:unterkunft", { unterkuenfte: ((unterkunft.unterkuenfte) || [])
    .map((u) => ({ ...u, belegungen: [], zahlungen: [] })) });    // les logements RESTENT
  const koord = await sGet("state:koordination", {}); const h3Ko = h3MischSicher("state:koordination", h3Aus);   // H3 · tour 6
  // 12.09.2026 — `berichte` MANQUAIT, et une garde neuve l'a trouvé. Les tâches
  //  et les objectifs partaient, les RAPPORTS restaient. Or un rapport est une
  //  pièce PRODUITE pendant l'activité, au même titre qu'une tâche : le garder
  //  laissait dans une maison neuve les comptes rendus de la recette.
  //  Le second étage le disait déjà, lui : la table des rapports est classée
  //  « de la saisie » depuis le catalogue. Les deux étages se contredisaient,
  //  et c'est le premier qui avait tort.
  if (h3Ko) await sSet("state:koordination", { ...koord, todos: [], ziele: [], berichte: [] });

  // 4) Le PLAN : toutes les semaines de test partent.
  const idx = await sGet("plan:index", []);
  for (const tag of Array.isArray(idx) ? idx : []) await sSet("plan:week:" + tag, null);
  await sSet("plan:index", []);

  // 4 bis) LE SECOND ÉTAGE. Ajouté le 12.09.2026, le jour où la donnée a cessé
  //   de vivre au seul premier.
  //
  //   CE QUI ÉTAIT FAUX JUSQU'ICI. Tout ce qui précède vide des CLEFS. Jusqu'à
  //   ce matin, vider les clefs vidait la maison ; depuis les migrations, la
  //   même donnée vit aussi dans deux cent vingt-cinq tables, et pas une seule
  //   n'était touchée. Mesuré avant ce correctif : mille cinq lignes de saisie
  //   restaient debout. Le patron lisait un message de réussite, voyait ses
  //   écrans vides parce que l'app lit encore le magasin, et croyait
  //   l'entreprise neuve. Le jour de la bascule, elle se serait découverte
  //   déjà pleine.
  //
  //   POURQUOI LA PHOTO PASSE AVANT, ET NON APRÈS. Sans elle, apprendre à ce
  //   geste à vider les tables le rendrait IRRÉVERSIBLE, et la carte de l'écran
  //   promet le contraire. L'ordre n'est donc pas une préférence : la photo,
  //   puis la destruction, jamais l'inverse.
  //
  //   ET SI LE SERVEUR NE RÉPOND PAS. On ne journalise pas une réussite. Le
  //   premier étage est déjà vidé et sa photo est prise (étape 1), donc rien
  //   n'est perdu ; mais la maison DIT que le second étage n'a pas été atteint,
  //   et la marque de divergence reste ouverte pour que personne ne bascule un
  //   domaine sur des tables encore pleines. Un échec avalé ici ferait
  //   exactement le mensonge qu'on vient de corriger.
  let tabellen = { tabellen: 0, zeilen: 0 };
  if (!DEMO && !istGlobalDemo()) {
    const foto = tabellenFoto;   // prise plus haut, au même instant que celle du magasin
    if (foto && foto.fehler) {
      tabellen = { fehler: foto.fehler, phase: "photo" };
    } else {
      try {
        const { supabase } = await import("../../supabase.js");
        const { data, error } = await supabase.rpc("werksreset_tabellen", {
          p_wer: akteur || "Werksreset", p_grund: g || "Werksreset", p_trocken: false,
        });
        tabellen = error
          ? { fehler: error.message, phase: "leeren", sicherungId: foto.sicherungId }
          : { sicherungId: foto.sicherungId, fotoZeilen: foto.zeilen,
              vorher: data && data.vorher, nachher: data && data.nachher };
      } catch (e) {
        tabellen = { fehler: String((e && e.message) || e), phase: "leeren", sicherungId: foto.sicherungId };
      }
    }
    if (tabellen.fehler) {
      try {
        const { supabase } = await import("../../supabase.js");
        // S107-5 (BUGS-947) : une erreur de RPC revient dans `{ error }`, elle ne
        //  leve pas. Le retour etait jete : une marque de divergence qui n a PAS
        //  ete posee passait pour posee, et c est precisement la marque qui doit
        //  empecher quiconque de basculer un domaine sur des tables encore
        //  pleines. La marque reste un appui (son echec ne defait pas le
        //  constat), mais il est desormais DIT.
        const { error: dFehler } = await supabase.rpc("divergenz_setzen", {
          p_geste: "werksreset", p_wer: akteur || "Werksreset",
          p_grund: "Der Werksreset hat die Tabellen nicht erreicht: " + tabellen.fehler,   // 11.11.2026 : ce motif se lit à l'écran Diagnose (⑫) — en allemand ; les marques déjà posées en français sont traduites à la lecture (diagnose/sammler.js)
        });
        if (dFehler) tabellen.divergenzFehler = dFehler.message;
      } catch { /* la marque est un appui, son échec ne défait pas le constat */ }
    }
  }

  // 5) L'acte fondateur du nouveau journal — la seule entrée qui reste.
  //    04.09.2026 : elle porte le MOTIF, et l'état d'avant/après en clair —
  //    n°158 (`vorher` / `nachher`), comme les deux gestes voisins.
  await logEreignis({ domaene: "system", aktion: "werksreset", akteur, grund: g || null,
    vorher: "Betrieb mit Testdaten", nachher: h3Aus.length ? `Werkszustand TEILWEISE — nicht zurückgesetzt (nicht sicher gelesen): ${h3Aus.join(", ")}` : "Werkszustand (Referenzdaten bleiben)",   // H3 · tour 6 : une sortie partielle se dit au journal
    details: { backup: WERKSRESET_BACKUP_KEY, backupAm: backup.erstelltAm, backupBehalten,
      // S107-2 / S107-3 (BUGS-947) : « + 8 » comptait une zone de moins que
      //  deux. L etape 3 remet a zero NEUF magasins mixtes (material,
      //  fuhrpark, verwaltung, statistik, dokumentationen, finanzen, fuelreq,
      //  unterkunft, koordination) et l etape 4 le PLAN : dix zones en plus de
      //  KOMPLETT_LEEREN. Un journal qui minore ce qu il a fait vaut un journal
      //  qui le majore : on ne le croit plus le jour ou il faut le croire.
      bereiche: kLeeren.length + GEMISCHTE_BEREICHE + 1 - h3Aus.length, ...(h3Aus.length ? { nichtGelesen: h3Aus } : {}),   // H3 · tour 6 : un magasin non réécrit n'est pas compté
      blobs: geloeschteBlobs, demo: demoGeleert } });
  // 6) LA CLOCHE. La chefin répond de l'entreprise : le jour où la maison
  //    repart de zéro, elle ne l'apprend pas par un écran qu'elle n'ouvre pas.
  //    Best-effort — une cloche cassée ne défait pas un reset déjà fait.
  try {
    const { notificationsRepository } = await import("../notifications/repository.js");
    await notificationsRepository.sende({
      an: "dispo:chefin", typ: "werksreset", prioritaet: "hoch",
      titel: h3Aus.length ? "Werksreset unvollständig ausgeführt" : "Werksreset ausgeführt",   // H3 · tour 6
      text: `${akteur || "—"}${g ? " — " + g : ""}${h3Aus.length ? " — nicht zurückgesetzt: " + h3Aus.join(", ") : ""}`,
      ziel: { view: "verlauf" } });
  } catch (e) { console.warn("[werksreset] Glocke", e); }
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  // Le RETOUR ne change pas d'un iota : le banc R26 · A7 mesure exactement
  // cette forme (« un NOM DE CLÉ, constant »), et l'écran s'en sert pour
  // relire la photo. Le motif vit là où il sert — au journal et à la cloche.
  // 12.09.2026 : le retour gagne un CHAMP, il n'en perd aucun. Le banc R26 · A7
  //   mesure la forme « un NOM DE CLÉ, constant » et l'écran relit `backup` :
  //   renommer aurait cassé les deux. `tabellen` dit ce que le second étage a
  //   fait, ou pourquoi il ne l'a pas fait.
  return { backup: WERKSRESET_BACKUP_KEY, tabellen, ...(h3Aus.length ? { nichtGelesen: h3Aus } : {}) };   // H3 · tour 5 : un magasin mixte non relu sûrement n'est pas réécrit, et se nomme
}

// ============================================================
//  QCM F9 (Inhaber-Entscheid 30.10.2026) — DIE GLOBALE DEMO UND DER NEUE
//  SPEICHER. « Bloquer son activation tant qu'un module lit le nouveau
//  stockage, puis le limiter à l'ancien stockage. »
//
//  Diese Tür steht am Anfang von `globalDemoAktivieren` (Aufruf auf der
//  Zeile des `schonAktiv`-Freibriefs, weil diese Datei nach Zeilennummer
//  zitiert wird: LIENS-LAUF-4 nennt :264 und :313, die beiden
//  `logEreignis`-Türen). Die Reihenfolge ist gewollt:
//    1. nur der Master (`nurMaster`);
//    2. eine LAUFENDE Demo bleibt unberührt — wer zweimal klickt, zerstört
//       nichts (Q2, Proprietaire 03.09.2026);
//    3. erst DANN diese Sperre, also vor jeder Fotografie.
//  Eine schon laufende Demo wird damit nie durch eine Umstellung des
//  Lesewegs abgewürgt; sie wird nur nicht NEU eingeschaltet.
//
//  DIE KARTE WIRD FRISCH GELESEN, nicht aus dem Fünf-Minuten-Zwischenspeicher
//  von `backendFlag.js`: ein Schalter, der vor einer Minute auf `tables`
//  gestellt wurde, muss hier schon gelten. Darum `leseReadFrom()` (eine
//  Abfrage auf `app_config`, für jedes angemeldete Konto lesbar) und nicht
//  `modusFuer`.
//
//  WENN DIE ABFRAGE SCHEITERT, entscheidet die Karte, die dieser Browser
//  schon geladen hat (`readFromKarte()`, backendFlag.js am Dateiende):
//  zeigt SIE einen neuen Leser, wird gesperrt. Zeigt sie keinen, wird
//  durchgelassen — und das ist kein Loch: ohne Server kommt die Aktivierung
//  ohnehin nicht durch, denn die Fotografie und die durable Fahne werden
//  geschrieben. Wer hier zusperrte, würde also nichts schützen, aber jede
//  Bank und jeden Offline-Start mit einer Fehlmeldung belegen. Gesperrt
//  wird, was belegt ist; nicht, was unbekannt ist und ohne Server ohnehin
//  scheitert.
//
//  « puis le limiter à l'ancien stockage »: das ist der zweite Schritt des
//  Entscheids und greift erst, wenn der Umzug steht. Er hat hier seinen
//  Namen (`ALTER_SPEICHER`, modules/demo/neuerSpeicher.js) und seine
//  Messung; solange diese Sperre gilt, läuft die Demo ohnehin nur im KV,
//  weil sie gar nicht anders anzugehen ist.
// ============================================================

/** Die Sperre selbst, getrennt prüfbar: sie wirft, oder sie schweigt.
 *  @param {object} [opts]
 *  @param {function} [opts.karte] — die Abfrage am Server (Bank: eigene);
 *  @param {function} [opts.geladen] — die Karte dieses Browsers (Rückfall).
 *  @returns {Promise<{leser: Array, quelle: "server"|"geladen"}>} */
export async function demoNeuerSpeicherPruefen({ karte = leseReadFrom, geladen = readFromKarte } = {}) {
  let readFrom; let quelle = "server";
  try {
    readFrom = await karte();
  } catch {
    // Kein Netz, keine Karte: die geladene Karte ist das Beste, was belegt
    // ist (siehe den Block darüber — ohne Server scheitert die Aktivierung
    // von selbst, einige Zeilen weiter, beim Schreiben).
    quelle = "geladen";
    try { readFrom = geladen(); } catch { readFrom = null; }
  }
  const leser = neueSpeicherLeser(g13PlanungKarte(readFrom));   // G13 (M2 12.11 14:30Z, sans AUS) : le plan d'équipe lit les tables PAR DÉFAUT (planung.js TEAM_STANDARD) ; la garde le compte (fin de fichier)
  if (leser.length) throw new Error(neueSpeicherSatz(leser));
  return { leser: [], quelle };
}

// ============================================================
//  FEHLER 55 (31.10.2026) — DIE SPERRE BEHÄLT IHRE ABSICHT, DIE TÜR IHRE
//  SIGNATUR.
//
//  WAS GEMESSEN WAR. `5ad5ed3c6` hat die Sperre F9 richtig gesetzt, ihr aber
//  einen DRITTEN Parameter an die Tür geschrieben (`speicherWache = {}`), nur
//  damit die Bank die Karte einspeisen kann. Dieser Parameter hat den Rejeu
//  von M4 umgelegt, und zwar nicht an der Sperre, sondern am AUFRUF:
//  `argumenteNachSignatur` (scripts/v10/lauf4/banc/aufrufer.mjs:1277) füllt die
//  Parameternamen der Tür aus der Sitzung und dem Drehbuch — `akteur` und
//  `rolle` sind Sitzungsfelder (:871, :875), `speicherWache` ist keines und
//  steht in keinem Drehbuch. Damit war `ganz = false`, der zweite Weg über
//  zerlegte Parameter greift bei einem schlichten Namen ohne Felder auch nicht
//  (:1294), und der Spieler fiel auf `modus: "objet"` zurück (:3146). Die Tür
//  bekam EIN Objekt: `akteur` war das Objekt, `rolle` war `undefined`, und
//  `nurMaster(rolle)` wies ab — „Nur der Administrator (Master) darf das."
//  Der Refus kam also nie von F9. Die Sperre wurde auf diesem Weg nicht ein
//  einziges Mal erreicht.
//
//  Das ist genau die Falle, die das Haus schon benannt hat:
//  `scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs:168` — „la porte prend des
//  paramètres POSITIONNELS et le banc l'a appelée en mode `objet`". Dort ist
//  der Besitzer die Bank, weil die Tür zwei Parameter hatte und die Bank mit
//  einem Objekt rief. HIER liegt es umgekehrt: die Bank ruft richtig, und die
//  Tür hat ihre Signatur verlassen. Darum wird der Produktionscode repariert
//  und die Befundzeile von M4 NICHT umgeschrieben.
//
//  DIE EINSPEISUNG LEBT JETZT NEBEN DER TÜR, NICHT IN IHR. Das ist das Idiom,
//  das das Haus für genau diesen Zweck schon führt: `_readFromFuerBank`
//  (data/backendFlag.js am Dateiende) setzt die Karte dieses Browsers für die
//  Bank, ohne dass eine Tür dafür einen Parameter tragen muss. Die Sperre
//  selbst bleibt unangetastet: sie steht an derselben Zeile, in derselben
//  Reihenfolge (nur Master, dann der Freibrief der laufenden Demo, dann die
//  Sperre), und sie wirft denselben Satz. Was wegfällt, ist allein ein
//  Parameter, den die Tür selbst nie benutzt hat — ihr eigener Kommentar sagte
//  es: „nur für die Bank".
//
//  KEIN WEG IN DIE PRODUKTION. Der Halter ist `null`, solange ihn niemand
//  setzt, und `demoNeuerSpeicherPruefen` liest dann seine eigenen Vorgaben
//  (`leseReadFrom` am Server, `readFromKarte` als Rückfall). Produktionscode
//  ruft diesen Setzer nirgends — die einzige Nennung außerhalb dieser Datei
//  ist die Bank.
// ============================================================

/** Der Halter der Einspeisung. `null` heißt: die Sperre liest selbst. */
let BANK_WACHE = null;

/** Bank: die Sperre der globalen Demo von außen beliefern (`karte`,
 *  `geladen`), ohne der Tür einen Parameter zu geben. Ohne Argument wieder
 *  abräumen — die Bank räumt in ihrem `afterEach` ab, damit keine Klausel die
 *  Karte einer anderen erbt.
 *  @param {{karte?: function, geladen?: function}|null} [opts] */
export function _demoSpeicherWacheFuerBank(opts) { BANK_WACHE = opts || null; }

// ============================================================
//  G13 (12.11.2026, décision M2 14:30Z, piste (b), SANS AUS) — LA SPERRE
//  COMPTE AUSSI LE DÉFAUT D'ÉQUIPE DU PLAN.
//  Depuis le 30.10, le plan d'équipe lit les tables quand la carte read_from
//  n'a pas de valeur « planung » (data/repositories/planung.js, TEAM_STANDARD).
//  La sperre ne lisait que la carte : une carte SANS « planung » passait, et la
//  Globale Demo écrivait alors dans plan_woche, sans préfixe demo:.
//  SOUS SA PROPRE CLÉ `planung:globale_demo_sperre`, AUS PAR DÉFAUT (décision
//  M5 du 14.11 12:32Z, voie b, règle 5 du propriétaire : tout comportement neuf
//  derrière un AUS). AUS : la garde se tait et la démo s'allume comme
//  aujourd'hui. AN : en mode équipe, une carte sans valeur de plan valide
//  compte comme `planung = tables` — SAUF si `planung:globale_demo_kv` est AN
//  (piste (a) : la démo garde alors son plan au KV, il n'y a donc rien à
//  refuser). Hors mode équipe, le plan reste au KV (planungBackend) : rien ne
//  change. Carte absente (null) : comme avant.
// ============================================================
import { istTeamModus as g13IstTeamModus } from "../../lib/storage.js";
import { schalterAn as g13SchalterAn } from "../../data/backendFlag.js";
const G13_PLAN_WERTE = ["kv", "dual", "tables"];
export const G13_SPERRE_SCHALTER = "planung:globale_demo_sperre";
export function g13PlanungKarte(readFrom) {
  if (!readFrom || typeof readFrom !== "object") return readFrom;
  let sperre = false; try { sperre = g13SchalterAn(G13_SPERRE_SCHALTER) === true; } catch { sperre = false; }
  if (!sperre) return readFrom;   // AUS par défaut : la garde se tait, la démo s'allume comme aujourd'hui.
  if (G13_PLAN_WERTE.includes(readFrom.planung)) return readFrom;
  if (readFrom["planung:globale_demo_kv"] === "an") return readFrom;
  let team = false; try { team = g13IstTeamModus() === true; } catch { team = false; }
  return team ? { ...readFrom, planung: "tables" } : readFrom;
}
