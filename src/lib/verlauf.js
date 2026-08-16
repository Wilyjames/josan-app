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
import { sGet, sSet, sSeriell } from "./storage.js";
import { queryClient } from "../data/queryClient.js";
import { DISPO_ALLOW, DROLE_LABEL } from "./roles.js";

export const EVENTLOG_KEY = "state:eventlog";
export const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
const EVENTLOG_MAX = 500;   // fenêtre vive (lectures rapides, temps réel)
const ARCHIV_MAX = 4000;    // ce qui sort de la fenêtre part aux archives — rien n'est jeté en douce

// ------------------------------------------------------------
//  L'ACTEUR DE SESSION (Bloc 2, mission 48 + Wortlaut 52).
//  « utilisateur ; rôle » doivent figurer dans CHAQUE trace, quel que soit
//  le module — Statistiker, Unterkunft, Chat… App.jsx déclare l'acteur au
//  login et à chaque changement de profil ; logEreignis le reprend partout
//  où l'appelant ne le passe pas explicitement. Même recette que les
//  sidecars setBestaetigungsTor/setDurchfuehrung (woche.js).
// ------------------------------------------------------------
let AKTEUR = null; // { name, rolle } | null (hors session)
export function setVerlaufAkteur(a) {
  AKTEUR = a && (a.name || a.rolle) ? { name: a.name || "", rolle: a.rolle || "" } : null;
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
    const neu = alle.slice(-EVENTLOG_MAX);
    // Bloc 2 (mission 48) : « Conserve les historiques » — ce que la fenêtre
    // vive laisse sortir n'est PAS supprimé, il rejoint les archives.
    const ueberlauf = alle.slice(0, alle.length - neu.length);
    if (ueberlauf.length) {
      const archiv = await sGet(EVENTLOG_ARCHIV_KEY, []);
      await sSet(EVENTLOG_ARCHIV_KEY,
        [...(Array.isArray(archiv) ? archiv : []), ...ueberlauf].slice(-ARCHIV_MAX));
    }
    await sSet(EVENTLOG_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
    return ev;
  });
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
export function richtigstellungenZu(log, bezug) {
  const eintraege = Array.isArray(log) ? log : [];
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
