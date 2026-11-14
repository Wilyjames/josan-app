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
//       03.09.2026 — PROPRIETAIRE TRANCHE (Q6) : l'étalon de cette porte est
//       le BRUTTO, donc S3 ne somme que les Lohnarten BRUTES et laisse
//       dehors les deux Lohnarten de retenue (2000 Abzüge, 2001
//       Rundung) — voir `ABZUG_LOHNARTEN` plus bas.
//
//  DISCIPLINE DU TÉMOIN : jamais une exception qui remonte (chaque
//  geste est sous try/catch total) ; jamais deux constats du même fait
//  dans la même session (§39, pas de bruit) ; le journal est borné
//  (les 200 derniers constats) ; la Sentinelle n'écrit QUE son journal.
// ============================================================
import { sGet, sSet } from "./storage.js"; import { planbarkeitMelderSetzen } from "./planbarkeitMelder.js"; planbarkeitMelderSetzen((lage) => meldePlanbarkeit(lage));   // T40 B : planungsAssistent signale par le témoin injecté
// 03.09.2026 — les deux Lohnarten de retenue viennent de la porte qui les
// ÉCRIT, elles ne sont plus recopiées ici (voir `ABZUG_LOHNARTEN` plus bas).
// 03.09 (midi) : la constante vit dans lib — plus d inversion de couche.
import { ABZUG_LOHNARTEN } from "./lohnarten.js";
// R3637A (Urteil R36) : der Merker aus dem Modul OHNE Seiteneffekt — nie maSchlank.js
// (liest beim Laden import.meta.env, unter nacktem node undefiniert : kontrollen.mjs stürzte).
import { letzteRolleLesen } from "./letzteRolle.js";
// AUD-D19-G1-004 : le jour de Berlin d un instant (même technique que meldePlanbarkeit ; pas de dates.js dans le chunk d entrée).
const berlinTagVon = (x) => { try { const d = x instanceof Date ? x : new Date(x); return isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); } catch { return ""; } };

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

// R3637A · 31.10.2026 (Prod-Wache 12:41Z : 1× `ausstand_automatisch_beiseitegelegt`
// auf state:sentinelle, Grund « verweigert », MA-Konto). Der Server verweigert einer
// MA-Sitzung (app_state_ma_sitzung : keine Rolle mit role_permissions) die Schreibung
// dieses Schlüssels ; die Ausstand-Schlange legte sie beiseite. In einer MA-Sitzung
// schweigt der Zeuge also : kein sGet, kein sSet, nichts in der Schlange.
// Erkennung : der vorhandene Merker `josan:letzteRolle` (lib/letzteRolle.js, von
// maSchlank.js weitergereicht), den AuthGate nach JEDEM geladenen Profil setzt —
// Rolle des Kontos « mitarbeiter », dieselbe Unterscheidung wie die Weiche
// `maSchlankFuer`. Kein Merker (Bänke, erster Start vor dem Profil) und jedes
// Büro-Konto : wie bisher.
// GRENZE : eine MA-Sitzung vor ihrem ersten eigenen Profil-Laden (kein Merker, oder
// ein Büro-Merker auf diesem Gerät) schreibt weiter wie heute ; umgekehrt schweigt
// ein Büro-Konto auf einem Gerät mit MA-Merker bis zu seinem Profil-Laden.
// ENTSCHIEDEN (R3637A) : nicht `verlaufAkteur()` — lib/verlauf.js steht nicht im
// Einstiegs-Chunk (main.jsx → sentinelle.js) und zöge ~1 800 Zeilen dorthin.
export function sentinelleSchweigt(rolle = letzteRolleLesen()) {
  return String(rolle == null ? "" : rolle).trim().toLowerCase() === "mitarbeiter";
}

export async function konstatiere(art, schluessel, details = {}) {
  const marque = `${art}|${schluessel}`;
  if (sentinelleSchweigt()) return null;   // R3637A : MA-Sitzung, die Marke bleibt frei
  if (dejaKonstatiert.has(marque)) return null;
  dejaKonstatiert.add(marque);
  const arbeit = schlange.then(async () => {
    // R3637A : geurteilt beim SCHREIBEN — die Sitzung kann seit dem Anstoß gewechselt haben.
    if (sentinelleSchweigt()) { dejaKonstatiert.delete(marque); return null; }
    try {
      const s = await sGet(SENTINELLE_KEY, {});
      const konstate = Array.isArray(s.konstate) ? s.konstate : [];
      // AUD-D19-G1-004 (04.11.2026) : LE MÊME FAIT, LE MÊME JOUR, UNE FOIS.
      // La marque `dejaKonstatiert` ne vit que dans la session : 42 recharges
      // dans la même demi-heure écrivaient 42 fois « Planungstür: niemand mehr
      // planbar » (même clé planungstuer|jour) et le journal (200 places) se
      // remplissait de doublons au lieu de faits. Un constat de même art, même
      // clé et même jour de Berlin déjà au journal n'est pas réécrit.
      const heute = berlinTagVon(new Date());
      const schon = konstate.find((k) => k && k.art === art && String(k.schluessel) === String(schluessel)
        && berlinTagVon(k.am) === heute);
      if (schon) return schon;
      const eintrag = { art, schluessel, am: new Date().toISOString(), ...details };
      const neu = [...konstate, eintrag].slice(-JOURNAL_MAX);
      await sSet(SENTINELLE_KEY, { ...s, konstate: neu });
      return eintrag;
    } catch {
      // S081-2 — LA MARQUE SURVIVAIT A L'ECHEC. `dejaKonstatiert.add` passe
      // AVANT l'ecriture ; quand celle-ci tombait, le constat n'etait nulle
      // part ET le temoin se croyait deja passe : le MEME fait grave ne
      // pouvait plus se dire pour le reste de la session. Un temoin qui ne
      // casse pas l'app ne doit pas non plus avaler ce qu'il n'a pas ecrit.
      dejaKonstatiert.delete(marque);
      return null; /* un témoin qui casse l'app n'est plus un témoin */
    }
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
    fenster = { gestartetUm: Date.now(), ersteGeste: false, aufGeste: dokument ? [] : null, wartende: [] };
    if (dokument) {
      // R3.4 (28.10.2026, Perf : MA ~12 s, POST state:sentinelle sans geste) : le témoin d'une
      // écriture au chargement NE S'ÉCRIT PAS lui-même au chargement — il attend le premier geste.
      const geste = () => { if (fenster) { fenster.ersteGeste = true; ladefensterLoesen(); const l = fenster.aufGeste.splice(0); for (const k of l) konstatiere(...k); } };
      dokument.addEventListener("pointerdown", geste, { once: true, capture: true });
      dokument.addEventListener("keydown", geste, { once: true, capture: true });
    }
    return fenster;
  } catch { return null; }
}

// ============================================================
//  AUD-D19-G1-004 (04.11.2026) — LES ÉCRITURES NÉES DU CHARGEMENT ATTENDENT.
//  La Sentinelle avait constaté 158 écritures parties avant tout geste :
//  `state:lohnkosten` (le dépôt d'agrégat que la Statistik pose en s'ouvrant),
//  `plan:praesenz:<Woche>` (la pastille « je planifie ce Kasten », reposée
//  par le Wochenplan qui rouvre le Kasten de la dernière fois) et
//  `state:planungsfaelle` / `state:conf2` (le rapprochement automatique
//  absence ↔ confirmation). Aucune n'est un geste de la personne ; les
//  trois peuvent attendre quelques secondes sans rien perdre (un agrégat
//  recalculable, une présence éphémère, un rapprochement idempotent).
//
//  `nachLadefenster()` rend une promesse résolue AU PREMIER GESTE ou à la
//  FIN de la fenêtre de chargement (LADEFENSTER_MS), le premier des deux ;
//  sans fenêtre armée (bancs, serveur) ou une fois la fenêtre close, elle est
//  résolue tout de suite. L'écriture garde ainsi tout son sens — elle part
//  simplement après le chargement, ce que la règle de la famille i demande.
// ============================================================
function ladefensterLoesen() {
  if (!fenster || !Array.isArray(fenster.wartende)) return;
  if (fenster.uhr) { try { clearTimeout(fenster.uhr); } catch { /* */ } fenster.uhr = null; }
  const l = fenster.wartende.splice(0);
  for (const r of l) { try { r(); } catch { /* */ } }
}
export function nachLadefenster() {
  try {
    // Sans document (bancs, serveur), aucun geste ne viendra : pas d attente.
    if (!fenster || fenster.ersteGeste || !Array.isArray(fenster.wartende) || !Array.isArray(fenster.aufGeste)) return Promise.resolve();
    const rest = LADEFENSTER_MS - (Date.now() - fenster.gestartetUm);
    if (rest <= 0) return Promise.resolve();
    return new Promise((resolve) => {
      fenster.wartende.push(resolve);
      if (!fenster.uhr) fenster.uhr = setTimeout(ladefensterLoesen, rest + 25);
    });
  } catch { return Promise.resolve(); }
}

/** Le crochet que le storage appelle à CHAQUE écriture (sans importer
 *  la Sentinelle : il expose un point d'accroche, elle s'y inscrit —
 *  jamais de cycle d'import). */
export function beobachteSchreiben(key) {
  try {
    if (!fenster) return;
    if (!istLadeSchreiben({ key, gestartetUm: fenster.gestartetUm, jetzt: Date.now(), ersteGeste: fenster.ersteGeste })) return;
    const k = ["schreiben_beim_laden", String(key), {
      // AUD-D19-G1-003 (04.11.2026) : le texte montré à l'écran était français.
      was: "Basis-Schreiben vor der ersten Geste des Nutzers (Familie i)",
    }];
    if (Array.isArray(fenster.aufGeste) && !fenster.aufGeste.some((x) => x[1] === k[1])) fenster.aufGeste.push(k);
    else if (!Array.isArray(fenster.aufGeste)) konstatiere(...k);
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
    // S081-1 — LE JOUR DU TEMOIN ETAIT CELUI D'UTC. `toISOString()` rend le
    // jour UTC : de 00:00 a 01:00 (ou 02:00 en ete) heure de Berlin, c'est
    // encore HIER. La clef de dedoublonnage changeait donc au mauvais moment —
    // un constat de 00:30 se rangeait sous la veille, et celui de la veille
    // 23:30 sous le meme jour. Le fuseau est NOMME, jamais celui de la machine.
    const tag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
    konstatiere("alle_gesperrt", `planungstuer|${tag}`, {
      was: `Die Planungstür sperrt ${gesperrt} von ${gesamt} — niemand ist mehr planbar`,   // AUD-D19-G1-003
      gesperrt, gesamt, quelle,
    });
  } catch { /* témoin */ }
}

// ---- S3 : la paie au centime ----
// 03.09.2026 — PROPRIETAIRE TRANCHE (Q6) : l'étalon de la porte DATEV reste le
// BRUTTO, donc S3 ne compare que ce qui FAIT le Brutto. Les deux Lohnarten
// de retenue sortent de la somme : 2000 « Abzuege (Vorschuss/Kraftstoff) »
// et 2001 « Rundung (Auszahlung) » — elles ne montent pas le brut, elles
// descendent l'Auszahlung (Q49 du 02.09.2026).
// LE FAIT MESURÉ : un homme en Urlaub 10 h = 200,00 € de brut avec une
// avance de 6,98 € sortait 1003=200,00 et 2000=−6,98 ; S3 mesurait
// |200,00 − 193,02| = 6,98 et inscrivait un constat `lohn_cent` à CHAQUE
// export DATEV de CHAQUE homme qui a une avance. Après : 200,00 = 200,00,
// silence — et une vraie divergence du brut se voit de nouveau.
//
// SOURCE DES NUMÉROS : `src/modules/lohn/logic.js` — `datevZeilen()` écrit
// 1000 (Grundlohn), `KATEGORIE_LOHNART` 1001..1004 (up/krank/urlaub/
// feiertag), les Zuschläge sous leur numéro de règle (`lohnartFuerRegel`,
// base 8100, SAISISSABLE par le Steuerberater), puis 2000 et 2001.
// 03.09.2026 — LA RECOPIE EST DÉFAITE (elle était nommée dans `offen` la
// veille) : `ABZUG_LOHNARTEN` était un second littéral `[2000, 2001]` écrit
// ici, à côté de celui de `datevZeilen`. Deux endroits pour un même fait,
// et rien pour empêcher l'un de dériver sans l'autre — le jour où la porte
// DATEV renumérote sa retenue, la sentinelle continuerait de retirer un
// numéro qui n'existe plus et rougirait sur chaque homme qui a une avance.
// La liste vit désormais à sa source, `modules/lohn/logic.js`, à côté des
// lignes qui l'écrivent ; on la RÉEXPORTE pour que les lecteurs de la
// sentinelle (le banc Q6, LohnBereich) n'aient rien à changer.
// LECTURE LA PLUS PRUDENTE (choix secondaire non tranché) : on nomme ce
// qu'on RETIRE, jamais ce qu'on garde. Une liste blanche de numéros bruts
// aurait rendu muette toute Lohnart neuve — un Zuschlag renuméroté 8200,
// la ligne Büro 1010/1011 du n°143 — c'est-à-dire caché de l'argent. Ici
// tout numéro inconnu, et tout numéro illisible, COMPTE dans le brut :
// au pire la sentinelle parle, jamais elle ne se tait.
export { ABZUG_LOHNARTEN };
const ABZUG_SET = new Set(ABZUG_LOHNARTEN);
export function istBruttoLohnart(lohnart) {
  const n = Math.trunc(+lohnart);
  if (!Number.isFinite(n)) return true;   // un numéro illisible reste compté
  return !ABZUG_SET.has(n);
}
/** La somme des lignes DATEV d'un homme, retenues exclues — l'étalon du
 *  Brutto. Rendue au centime : la comparaison se fait sur des euros. */
export function summeBruttoZeilen(zeilen) {
  if (!Array.isArray(zeilen)) return 0;
  let s = 0;
  for (const z of zeilen) {
    if (!z || !istBruttoLohnart(z.lohnart)) continue;
    s += +z.betrag || 0;
  }
  return Math.round(s * 100) / 100;
}
/** L'appelant donne ses LIGNES (`zeilen`) et la sentinelle somme elle-même ;
 *  `summeZeilen` reste accepté pour l'appelant qui somme encore lui-même —
 *  il est alors pris tel quel, la sentinelle ne peut plus rien en retirer. */
export function pruefeLohnCent({ brutto, summeZeilen, zeilen }) {
  const summe = Array.isArray(zeilen) ? summeBruttoZeilen(zeilen) : (+summeZeilen || 0);
  return Math.abs((+brutto || 0) - summe) >= 0.005;
}
export function meldeLohnDivergenz({ name, monat, brutto, summeZeilen, zeilen, quelle = "" }) {
  try {
    const summe = Array.isArray(zeilen) ? summeBruttoZeilen(zeilen) : (+summeZeilen || 0);
    if (!pruefeLohnCent({ brutto, summeZeilen: summe })) return;
    konstatiere("lohn_cent", `${monat}|${String(name).toLowerCase()}`, {
      was: "Die Summe der BRUTTO-Lohnarten weicht vom Brutto ab — der Cent aus n°230 (Q6: 2000/2001 außerhalb der Summe)",   // AUD-D19-G1-003
      name: String(name), monat, brutto: +brutto, summeZeilen: summe,
      diff: Math.round(((+brutto || 0) - summe) * 100) / 100, quelle,
    });
  } catch { /* témoin */ }
}
