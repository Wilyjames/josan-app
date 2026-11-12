// ============================================================
//  LA FORME DE LA FENÊTRE VIVE AVANT LE n°484, GELÉE — témoin de mesure.
//
//  CE FICHIER N'EST PAS DU CODE D'APPLICATION. C'est `src/lib/verlauf.js` tel
//  qu'il était AVANT le correctif du 12.10.2026, copié mot pour mot depuis
//  git : commit 8fb088e45f8d2bf7124bd26ac4b0b51228817953. Il sert à MESURER
//  l'ancienne forme, pas à la décrire : le banc `n484-die-fenster-schreiblast`
//  fait jouer cent actes à travers CE fichier et compte les octets réellement
//  écrits, puis les fait jouer à travers le nouveau et compte de nouveau. Le
//  chiffre « avant » est donc mesuré, et non recopié d'un rapport.
//
//  IL NE DÉRIVE JAMAIS, parce qu'il est le passé : rien ne doit le modifier.
//  Pour le régénérer à l'identique :
//    git show 8fb088e45f8d2bf7124bd26ac4b0b51228817953:src/lib/verlauf.js
//
//  SEULS LES CHEMINS D'IMPORT DIFFÈRENT de l'original, remontés de deux crans
//  parce que ce témoin vit deux dossiers plus bas. Aucune autre ligne n'est
//  touchée ; la logique d'écriture est celle d'avant.
// ============================================================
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
import { sGet, sSet, sSeriell, frischGelesen, sGetPraefix } from "../../storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../../roles.js";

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

const EVENTLOG_MAX = 500;   // fenêtre vive (lectures rapides, temps réel)
// 02.09.2026 — décision de le propriétaire, les 245 : SEUIL D'ALERTE, plus une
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
    ? { name: a.name || "", rolle: a.rolle || "", drole: a.drole || "" } : null;
}
export function verlaufAkteur() { return AKTEUR; }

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
  // Q10 (02.09.2026, agents ; tranché par le propriétaire : « bug franc ») — un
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
export async function archivScheiben() {
  return sGetPraefix(EVENTLOG_ARCHIV_TAG_PRAEFIX);
}

/** Écrit UNE entrée de Verlauf. Sérialisé sur la clé : deux modules qui
 *  tracent au même instant ne s'écrasent pas (leçon du scénario 16). */
export function logEreignis({ aktion, akteur, rolle, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false }) {
  return sSeriell(EVENTLOG_KEY, async () => {
    const log = await sGet(EVENTLOG_KEY, []);
    const ev = {
      id: rid(), ts: new Date().toISOString(),
      domaene, aktion,
      // n°159 : la personne d'abord ; un rôle passé par l'appelant ne la
      // remplace pas — il rejoint `rolle`, sa vraie colonne.
      akteur: akteurPerson(akteur) || (AKTEUR && AKTEUR.name) || "System",
      rolle: rolle || (AKTEUR && AKTEUR.rolle)
        || (akteurPerson(akteur) ? null : (typeof akteur === "string" ? akteur.trim() : null)) || null,
      ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
      ...(grund ? { grund } : {}),
      ...(Array.isArray(dateien) && dateien.length ? { dateien } : {}),
      ref, details, demo: !!demo,
    };
    const alle = [...(Array.isArray(log) ? log : []), ev];
    let neu = alle.slice(-EVENTLOG_MAX);
    // Bloc 2 (mission 48) : « Conserve les historiques » — ce que la fenêtre
    // vive laisse sortir n'est PAS supprimé, il rejoint les archives.
    const ueberlauf = alle.slice(0, alle.length - neu.length);
    // 24.09.2026 — L'ARCHIVE NE SE RÉÉCRIT QUE SUR UNE LECTURE FRAÎCHE.
    // Elle n'a plus de copie locale (storage.js, SPIEGEL_NUR_SERVER) : hors
    // ligne, `sGet` rend le repli `[]`, et l'écrire ici remplacerait des
    // milliers d'entrées réelles par le seul débordement. Tant que l'archive
    // n'a pas été relue au serveur, RIEN ne sort de la fenêtre vive : elle
    // dépasse un moment sa borne, la prochaine écriture en ligne archive.
    if (ueberlauf.length) {
      // 08.10.2026 · clause 480 — CHAQUE ENTRÉE VA DANS LA TRANCHE DE SON
      // PROPRE JOUR. Normalement il n'y en a qu'une (celle d'aujourd'hui, une
      // seule entrée débordant à chaque acte) ; s'il y en a plusieurs parce
      // que l'archivage avait du retard, chaque jour reçoit ce qui lui
      // revient — jamais tout dans la tranche du dernier.
      const nachTag = new Map();
      for (const e of ueberlauf) {
        const k = archivTagKey(e && e.ts);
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
        neu = alle;
        await sSet(EVENTLOG_KEY, neu);
        try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
        return ev;
      }
      // Le total de l'archive, que plus aucune lecture ne donne gratuitement
      // puisqu'on ne la lit plus en entier. `null` = « je ne sais pas » : on
      // archive quand même (conserver passe avant alerter) et on se taira.
      const standVorher = await archivStandLesen();
      const standNachher = standVorher == null ? null : standVorher + ueberlauf.length;
      // 02.09.2026 — décision de le propriétaire, les 245 : RIEN N'EST JETÉ EN DOUCE,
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
      // C'est tout le correctif : une entrée qui déborde fait écrire LE JOUR
      // de cette entrée, pas les quatre mille et quelques qui le précèdent.
      // L'ancienne clef unique (`EVENTLOG_ARCHIV_KEY`) n'est plus écrite du
      // tout — elle se lit encore, et elle ne bougera plus jamais.
      // La marque de franchissement rejoint la DERNIÈRE tranche touchée :
      // celle-là est lue et écrite de toute façon, donc elle ne coûte rien de
      // plus, et la marque reste dans le même ordre qu'avant.
      const tage = [...nachTag.keys()];
      const letzte = tage[tage.length - 1];
      for (const k of tage) {
        const dazu = k === letzte ? [...nachTag.get(k), ...marke] : nachTag.get(k);
        await sSet(k, [...gelesen.get(k), ...dazu]);
      }
      // Le compteur suit. Inconnu, il reste inconnu : le réécrire avec un
      // chiffre deviné ferait mentir la seule source du seuil.
      if (standNachher != null) {
        await sSet(EVENTLOG_ARCHIV_STAND_KEY,
          { anzahl: standNachher + marke.length, stand: new Date().toISOString() });
      }
    }
    await sSet(EVENTLOG_KEY, neu);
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
  try {
    const schluessel = zugriffSchluessel({ domaene, porte, rolle }, jetzt);
    if (ZUGRIFF_GESEHEN.has(schluessel)) return null;
    const log = await sGet(EVENTLOG_KEY, []);
    const schon = (Array.isArray(log) ? log : []).some((e) =>
      e && e.aktion === ZUGRIFF_VERWEIGERT && e.details && e.details.schluessel === schluessel);
    if (ZUGRIFF_GESEHEN.size >= ZUGRIFF_GESEHEN_MAX) ZUGRIFF_GESEHEN.clear();
    ZUGRIFF_GESEHEN.add(schluessel);
    if (schon) return null;
    return await logEreignis({
      domaene: domaene || "app", aktion: "zugriff_verweigert",
      rolle: rolle || null, ref: porte || null, grund: grund || null,
      details: { domaene: domaene || null, porte: porte || null, rolle: rolle || null, schluessel },
    });
  } catch (e) { console.warn("[zugriff_verweigert]", e); return null; }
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
export async function richtigstellungenMitArchiv(bezug) {
  const [vive, archiv] = await Promise.all([verlaufListe(), verlaufArchiv()]);
  return richtigstellungenZu(vive, bezug, archiv);
}

/** Verlauf le plus récent d'abord ; filtrable par domaine. */
export async function verlaufListe(domaene = null) {
  const log = await sGet(EVENTLOG_KEY, []);
  const arr = (Array.isArray(log) ? log : []).slice().reverse();
  return domaene ? arr.filter((e) => e.domaene === domaene) : arr;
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
export async function verlaufArchiv(domaene = null) {
  const log = await sGet(EVENTLOG_ARCHIV_KEY, []);
  const alt = Array.isArray(log) ? log : [];
  let scheiben = [];
  try {
    const { zeilen, abgeschnitten } = await sGetPraefix(EVENTLOG_ARCHIV_TAG_PRAEFIX);
    if (abgeschnitten) {
      console.warn("[verlauf] archive tronquée par le plafond du serveur : "
        + zeilen.length + " tranches lues, il y en a peut-être davantage");
    }
    for (const z of zeilen) if (Array.isArray(z.wert)) scheiben = scheiben.concat(z.wert);
  } catch (e) {
    console.warn("[verlauf] tranches de l'archive non lues ; seule l'archive ancienne est rendue", e);
  }
  const arr = [...alt, ...scheiben]
    .sort((a, b) => String((b && b.ts) || "").localeCompare(String((a && a.ts) || "")));
  return domaene ? arr.filter((e) => e.domaene === domaene) : arr;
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
