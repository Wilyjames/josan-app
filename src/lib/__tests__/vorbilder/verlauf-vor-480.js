// ============================================================
//  L'ANCIENNE FORME DU JOURNAL, GELEE — temoin de mesure, clause 480.
//
//  CE FICHIER N'EST PAS DU CODE D'APPLICATION. C'est `src/lib/verlauf.js` tel
//  qu'il etait AVANT le correctif du 08.10.2026, copie mot pour mot depuis
//  git : commit 10f39ff0421c325e5c25192fb83cbe59466d425d (origin/v2-socle,
//  « Wortlaut 510 »). Il sert a MESURER l'ancienne forme, pas a la decrire :
//  le banc `clause-480-schreiblast` fait jouer cent actes a travers CE
//  fichier et compte les octets reellement ecrits, puis les fait jouer a
//  travers le nouveau et compte de nouveau. Le chiffre « avant » est donc
//  mesure sur l'ancienne forme, et non recopie d'un rapport.
//
//  IL NE DERIVE JAMAIS, parce qu'il est le passe : rien ne doit le modifier.
//  Pour le regenerer a l'identique :
//    git show 10f39ff0421c325e5c25192fb83cbe59466d425d:src/lib/verlauf.js
//
//  UNE SEULE LIGNE DIFFERE de l'original, et la voici nommee : les trois
//  imports relatifs sont remontes d'un cran (`./storage.js` devient
//  `../../storage.js`) parce que ce temoin vit deux dossiers plus bas. Aucune
//  autre ligne n'est touchee ; la logique d'ecriture est celle d'avant.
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
import { sGet, sSet, sSeriell, frischGelesen } from "../../storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../../roles.js";

export const EVENTLOG_KEY = "state:eventlog";
export const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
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
      const archiv = await sGet(EVENTLOG_ARCHIV_KEY, []);
      if (!frischGelesen(EVENTLOG_ARCHIV_KEY)) {
        neu = alle;
        await sSet(EVENTLOG_KEY, neu);
        try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
        return ev;
      }
      const vorher = Array.isArray(archiv) ? archiv : [];
      const zusammen = [...vorher, ...ueberlauf];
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
      const marke = (vorher.length <= ARCHIV_MAX && zusammen.length > ARCHIV_MAX)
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
            details: { archiv: zusammen.length, grenze: ARCHIV_MAX }, demo: !!demo,
          }]
        : [];
      await sSet(EVENTLOG_ARCHIV_KEY, [...zusammen, ...marke]);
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

/** Archives (entrées sorties de la fenêtre vive) — plus récent d'abord. */
export async function verlaufArchiv(domaene = null) {
  const log = await sGet(EVENTLOG_ARCHIV_KEY, []);
  const arr = (Array.isArray(log) ? log : []).slice().reverse();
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
