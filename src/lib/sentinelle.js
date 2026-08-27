// ============================================================
//  V10 · LA SENTINELLE (concept 6.3) — les invariants en vivant.
//
//  « L'app le constate elle-même, avec les chiffres, et le dépose dans
//  un journal de constats. Le worker sériel relève le journal ; il ne
//  fouille plus au hasard. La Sentinelle ne corrige rien et n'écrit
//  rien d'autre que ses constats : elle est un témoin, pas un acteur. »
//
//  TROIS POSTES DE GARDE, version 1 :
//   S1  l'écriture née du chargement (famille i, n°302/n°307) : toute
//       écriture de base AVANT le premier geste de l'utilisateur est
//       constatée — une app qui écrit sans qu'on l'ait touchée ;
//   S2  le réglage qui prive tout le monde : la porte du planning
//       bloque TOUS les hommes d'un coup (le cas fondateur : un régime
//       strict et deux documents au coffre ont bloqué les 69, découvert
//       des semaines trop tard) ;
//   S3  la paie au centime : la somme des lignes DATEV d'un homme
//       diverge de son Brutto (doctrine du n°230 et du TEST 48).
//
//  DISCIPLINE DU TÉMOIN : jamais une exception qui remonte (chaque
//  geste est sous try/catch total) ; jamais deux constats du même fait
//  dans la même session (§39, pas de bruit) ; le journal est borné
//  (les 200 derniers constats) ; la Sentinelle n'écrit QUE son journal.
// ============================================================
import { sGet, sSet } from "./storage.js";

export const SENTINELLE_KEY = "state:sentinelle";
const JOURNAL_MAX = 200;

// Le dédoublonnage de session : un fait constaté une fois ne re-sonne
// pas tant que l'onglet vit. (Le journal, lui, garde l'histoire.)
const dejaKonstatiert = new Set();

// ---- le journal : append borné, best-effort, jamais bloquant ----
// SÉRIALISÉ : deux constats simultanés faisaient une course
// lecture-écriture sur le même document — le second effaçait le
// premier (attrapé par le banc ⑤ à la naissance : S2 et S3 tirés
// coup sur coup, un seul survivait). La chaîne de promesses garantit
// qu'une écriture lit TOUJOURS l'état laissé par la précédente.
let schlange = Promise.resolve();
export async function konstatiere(art, schluessel, details = {}) {
  const marque = `${art}|${schluessel}`;
  if (dejaKonstatiert.has(marque)) return null;
  dejaKonstatiert.add(marque);
  const arbeit = schlange.then(async () => {
    try {
      const s = await sGet(SENTINELLE_KEY, {});
      const konstate = Array.isArray(s.konstate) ? s.konstate : [];
      const eintrag = { art, schluessel, am: new Date().toISOString(), ...details };
      const neu = [...konstate, eintrag].slice(-JOURNAL_MAX);
      await sSet(SENTINELLE_KEY, { ...s, konstate: neu });
      return eintrag;
    } catch { return null; /* un témoin qui casse l'app n'est plus un témoin */ }
  });
  schlange = arbeit.then(() => { }, () => { });
  return arbeit;
}

export async function liesKonstate() {
  try {
    const s = await sGet(SENTINELLE_KEY, {});
    return Array.isArray(s.konstate) ? s.konstate : [];
  } catch { return []; }
}

// ---- S1 : l'écriture née du chargement ----
// La fenêtre de chargement se ferme au PREMIER geste de l'utilisateur
// (pointeur ou clavier) ou après huit secondes — le premier des deux.
// Décision PURE et testable ; l'horloge et les écouteurs sont dehors.
export const LADEFENSTER_MS = 8000;
export function istLadeSchreiben({ key, gestartetUm, jetzt, ersteGeste }) {
  if (String(key) === SENTINELLE_KEY) return false;      // jamais soi-même
  if (ersteGeste) return false;                           // l'utilisateur a agi
  return (jetzt - gestartetUm) < LADEFENSTER_MS;
}

let fenster = null;
export function bewaffneLadewache(dokument = (typeof document !== "undefined" ? document : null)) {
  try {
    fenster = { gestartetUm: Date.now(), ersteGeste: false };
    if (dokument) {
      const geste = () => { if (fenster) fenster.ersteGeste = true; };
      dokument.addEventListener("pointerdown", geste, { once: true, capture: true });
      dokument.addEventListener("keydown", geste, { once: true, capture: true });
    }
    return fenster;
  } catch { return null; }
}

/** Le crochet que le storage appelle à CHAQUE écriture (sans importer
 *  la Sentinelle : il expose un point d'accroche, elle s'y inscrit —
 *  jamais de cycle d'import). */
export function beobachteSchreiben(key) {
  try {
    if (!fenster) return;
    if (!istLadeSchreiben({ key, gestartetUm: fenster.gestartetUm, jetzt: Date.now(), ersteGeste: fenster.ersteGeste })) return;
    konstatiere("schreiben_beim_laden", String(key), {
      was: "une écriture de base est partie avant le premier geste de l'utilisateur (famille i)",
    });
  } catch { /* témoin */ }
}

// ---- S2 : le réglage qui prive tout le monde ----
export function pruefePlanbarkeit({ gesperrt, gesamt }) {
  const g = +gesperrt || 0, t = +gesamt || 0;
  // Le fait grave n'est pas « beaucoup de bloqués » (état d'exploitation
  // connu) : c'est TOUS bloqués d'un coup — plus personne de planifiable.
  return t >= 5 && g >= t;
}
export function meldePlanbarkeit({ gesperrt, gesamt, quelle = "" }) {
  try {
    if (!pruefePlanbarkeit({ gesperrt, gesamt })) return;
    const tag = new Date().toISOString().slice(0, 10);
    konstatiere("alle_gesperrt", `planungstuer|${tag}`, {
      was: `la porte du planning bloque ${gesperrt} sur ${gesamt} — plus personne de planifiable`,
      gesperrt, gesamt, quelle,
    });
  } catch { /* témoin */ }
}

// ---- S3 : la paie au centime ----
export function pruefeLohnCent({ brutto, summeZeilen }) {
  return Math.abs((+brutto || 0) - (+summeZeilen || 0)) >= 0.005;
}
export function meldeLohnDivergenz({ name, monat, brutto, summeZeilen, quelle = "" }) {
  try {
    if (!pruefeLohnCent({ brutto, summeZeilen })) return;
    konstatiere("lohn_cent", `${monat}|${String(name).toLowerCase()}`, {
      was: "la somme des lignes DATEV diverge du Brutto — le centime du n°230",
      name: String(name), monat, brutto: +brutto, summeZeilen: +summeZeilen,
      diff: Math.round(((+brutto || 0) - (+summeZeilen || 0)) * 100) / 100, quelle,
    });
  } catch { /* témoin */ }
}
