// ============================================================
//  SAMMLER §13.2 — rassemble ce que les onze contrôles peuvent examiner.
//
//  Règle du module : ce qu'on ne peut pas lire n'est PAS transmis. La
//  diagnose répond alors « nicht geprüft » au lieu de « en ordre » — un
//  contrôle qu'on n'a pas fait ne se raconte pas comme un contrôle
//  réussi. C'est tout l'intérêt : on sait ce qu'on ne sait pas.
// ============================================================
import { BACKUP_KEYS } from "../../lib/backup.js";
import { UI_LOKAL_KEY, LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY } from "../../lib/geraete-schluessel.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";

// ============================================================
//  LES PRÉFIXES QU'UNE CLÉ A LE DROIT DE PORTER.
//
//  AUDIT 08.08 — la liste ne décrivait QUE le KV, alors que son unique
//  appelant (`speicherSnapshot`, DiagnoseView) lui passe les clés du
//  **localStorage** hors démo. Le contrôle dénonçait donc l'app à
//  elle-même : « 74 Schlüssel außerhalb des Schemas », soit le miroir
//  local (`spiegel:*`), son propre journal d'erreurs (`diag:errors`) et
//  le jeton de session Supabase. Vu en production le 08.08.
//
//  Pire : le compte GROSSIT à chaque écriture, puisque chaque magasin
//  touché crée son entrée de miroir — 61 avant la sortie d'usine, 74
//  après. Un orange permanent, qui ne peut pas retomber, et dont on
//  apprend à ne plus tenir compte. C'est exactement ce qu'un garde-fou
//  ne doit jamais devenir.
//
//  La liste couvre donc les DEUX mondes, puisque la source change selon
//  le mode : `MEM` (clés du KV) en démo, `localStorage` sinon.
//
//  RÉCIDIVE 13.09, vue en production : « 🟠 1 Schlüssel außerhalb des
//  Schemas — josan:anzeige ». Même forme, clé neuve. Elle est née le
//  12.09 avec le réglage d'affichage par appareil (`UI_LOKAL_KEY`,
//  lib/ui-schrift.js) ; cette liste, elle, était restée celle du 08.08.
//  L'app dénonçait donc de nouveau l'app, et l'action proposée par le
//  contrôle — « prüfen und umbenennen » — aurait coûté à chacun son
//  thème, sa taille, sa police et sa LANGUE : renommer cette clé, c'est
//  jeter ce qu'elle garde.
//
//  La leçon n'est pas la clé, c'est la liste : écrite à la main, elle
//  prend du retard sur le code à chaque magasin nouveau, et le retard se
//  voit des semaines plus tard, sur l'écran de quelqu'un. Un banc lit
//  désormais le code pour elle — praefixliste-faellt-nicht-hinter-dem-
//  code-zurueck.test.js — et tombe en rouge le jour où une clé s'ajoute
//  sans passer ici.
// ============================================================
export const ERLAUBTE_PREFIXE = [
  // — le KV (démo : la diagnose tourne sur MEM) —
  "state:", "plan:", "app:", "chat:", "file:", "foto:", "backup:", "demo:",
  // — le poste de travail —
  "spiegel:",    // miroir local d'une clé KV
  "spiegelstand:", // version du miroir, utilisée par la reprise hors ligne
  "ausstand:",   // file des écritures en attente (hors ligne)
  "diag:",       // journal d'erreurs de l'écran Diagnose
  "v2:",         // drapeaux et brouillons du palier v2
  "sb-",         // session Supabase — écrite par la librairie, pas par nous
  LOGIN_SPRACHE_KEY,      // langue choisie sur l'écran de connexion
  PROFIL_OFFLINE_KEY,     // profil minimal mémorisé pour un démarrage hors ligne
  UI_LOKAL_KEY,           // affichage de CET appareil : thème, taille, police, langue
];
/** Anciennes clés d'avant la bascule KV — leur présence appelle une migration. */
export const LEGACY_PREFIXE = ["josan_", "jw_", "v15_", "plan_"];
const AKTIVE_JOSAN_SCHLUESSEL = new Set([LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY]);

/**
 * @param {object} q les sources déjà chargées par l'écran
 *   { schluessel: [string], istProd, weeks, meldungen, gueltigeZiele,
 *     kosten, syncFehler }
 * Chaque champ absent laisse son contrôle non exécuté.
 */
export function diagnoseDaten(q = {}) {
  const daten = {};
  const schluessel = q.schluessel || null;

  if (schluessel) {
    daten.schluesselListe = schluessel;
    daten.erlaubtePrefixe = ERLAUBTE_PREFIXE;
    // les traces de démo ne comptent que dans les données réelles
    daten.demoSpuren = schluessel.filter((k) => String(k).startsWith("demo:"))
      .map((k) => ({ schluessel: k }));
    daten.istProd = !!q.istProd;
    daten.legacySchluessel = schluessel.filter((k) =>
      !AKTIVE_JOSAN_SCHLUESSEL.has(String(k))
      && LEGACY_PREFIXE.some((p) => String(k).startsWith(p)));
  }

  // les Schichten de toutes les semaines chargées : doublons et
  // contradictions se voient dans le temps, pas dans une seule semaine.
  if (q.weeks) {
    const schichten = [];
    for (const w of q.weeks || []) {
      if (!w || !w.monday) continue;
      for (const e of weekEinsaetze(w) || []) {
        if (!e || !clean(e.name)) continue;
        // weekEinsaetze rend l'INDICE du jour ; la date se calcule depuis
        // le lundi de la semaine — sans elle, deux semaines différentes
        // se ressembleraient et produiraient de faux doublons.
        const d = dayDate(w.monday, e.tag);
        schichten.push({ maName: e.name, datum: d ? isoDay(d) : "",
          von: e.von || "", bis: e.bis || "", baustelle: e.baustelle || "" });
      }
    }
    daten.schichten = schichten;
  }

  if (q.meldungen) {
    daten.meldungen = q.meldungen.map((m) => ({ id: m.id, an: m.an }));
    if (q.gueltigeZiele) daten.gueltigeZiele = q.gueltigeZiele;
  }
  if (q.kosten) daten.kosten = q.kosten;
  if (q.syncFehler) daten.syncFehler = q.syncFehler;

  return daten;
}

/** Toutes les clés attendues par le schéma — sert à repérer ce qui manque
 *  autant que ce qui est en trop. */
export const BEKANNTE_SCHLUESSEL = BACKUP_KEYS;

/** ============================================================
 *  LE JOURNAL D'ERREURS, LU COMME UNE MESURE DE LA SYNCHRO.
 *
 *  13.09.2026 — l'écran ne transmettait le contrôle ⑧ que s'il avait trouvé
 *  au moins une erreur de synchro ; sinon il passait `null`, et la diagnose
 *  répondait « Sync : nicht geprüft ». Or le journal ÉTAIT lu, et il disait
 *  quelque chose : zéro. Zéro est une mesure, pas une absence — le même
 *  raccourci qu'un total de paie qui disparaît quand il vaut 0 €.
 *
 *  La distinction qui reste, elle, est réelle : un journal qu'on n'a PAS pu
 *  lire rend `null`, et le contrôle se dit alors non exécuté. C'est tout
 *  l'intérêt du module — on sait ce qu'on ne sait pas.
 *  ============================================================ */
export function syncFehlerAusJournal(fehler) {
  if (!Array.isArray(fehler)) return null;
  return fehler
    .filter((e) => e && /sync|409|conflict/i.test(e.text || ""))
    .map((e) => ({ schluessel: e.quelle || "—", grund: e.text }));
}
