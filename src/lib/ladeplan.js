// ============================================================
//  Bloc 4 (mission 48) — « Ne charge pas toutes les années en une seule
//  fois. Utilise une navigation performante : pagination ; sélection de
//  période ; chargement progressif ; filtres. »
//
//  L'index des semaines (plan:index) peut porter des décennies. Au boot,
//  seule la FENÊTRE récente se charge (peinture rapide) ; le reste
//  s'hydrate en arrière-plan par vagues — à la fin, tout est là, mais
//  jamais « toutes les années en une seule fois ». L'ordre de l'index
//  fait foi ; la semaine affichée se ré-ancre par TAG, jamais par index
//  numérique (sinon l'écran sauterait quand l'historique arrive).
// ============================================================
import { today0, weekTagFor, revDate, berlinTag, berlinTagPlus } from "./dates.js"; import { heuteFehlteImPlan } from "./planUngelesen.js";

/** La FIN de semaine encodée dans le tag « 13.07-19.07.26 » → Date.
 *  yy < 70 → 20yy, sinon 19yy (personne ne planifie 1926). */
export function tagEnde(tag) {
  const m = /-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(tag || ""));
  if (!m) return null;
  const jj = +m[3];
  const d = new Date(jj < 70 ? 2000 + jj : 1900 + jj, +m[2] - 1, +m[1]);
  return isNaN(d) ? null : d;
}

/** Découpe l'index en { sofort, spaeter } : `sofort` = la fenêtre autour
 *  d'aujourd'hui (assez large pour Lohn/AZK des derniers mois et tout
 *  l'horizon de planification proche), `spaeter` = le reste, hydraté en
 *  arrière-plan. Un tag illisible reste dans `sofort` (prudence). */
export function wochenFenster(idx, heute = today0(), { vorTage = 240, nachTage = 420 } = {}) {
  const von = heute.getTime() - vorTage * 86400000;
  const bis = heute.getTime() + nachTage * 86400000;
  const sofort = [], spaeter = [];
  // R4 (audit remontée, 06.11.2026) — UN TAG EN DOUBLE DANS plan:index (doublon de
  // synchro) se lisait deux fois : la semaine était chargée deux fois, et la paie
  // la comptait deux fois. Un tag ne vaut qu'une semaine : la première occurrence.
  const vu = new Set();
  for (const tag of idx || []) {
    if (vu.has(tag)) continue;
    vu.add(tag);
    const e = tagEnde(tag);
    if (e && (e.getTime() < von || e.getTime() > bis)) spaeter.push(tag);
    else sofort.push(tag);
  }
  ladeOffenSetzen(spaeter); return { sofort, spaeter };   // L-REFUS-8 · G23 : ce qui reste à charger est SU (planLaedtNoch)
}

/** Vagues de chargement — assez petites pour ne jamais bloquer l'écran. */
export function inBloecken(arr, n = 20) {
  const out = [];
  for (let i = 0, k = Math.max(1, Math.floor(+n) || 20); i < (arr || []).length; i += k) out.push(arr.slice(i, i + k));   // audit 11.11 (mod-lib K4) : une taille 0 ou illisible ne boucle pas sans fin
  return out;
}

/** Range les semaines chargées dans l'ORDRE DE L'INDEX. En cas de doublon
 *  de tag, la PREMIÈRE occurrence gagne — l'appelant met l'état vivant
 *  (édition en cours, temps réel) AVANT les vagues d'hydratation, qui ne
 *  peuvent donc jamais écraser une version plus fraîche. */
export function ordneNachIndex(idx, weeks) {
  const byTag = new Map();
  for (const w of weeks || []) {
    if (w && w.tag != null && !byTag.has(w.tag)) byTag.set(w.tag, w);
  }
  const aus = [...new Set(idx || [])].map((t) => byTag.get(t)).filter(Boolean); ladeErledigt(aus); return aus;   // R4 : un tag en double dans l'index ne range pas deux fois la même semaine · L-REFUS-8 · G23 : les semaines rangées ne sont plus « en chargement »
}

// ============================================================
//  05.09.2026 · DÉCISION 25 DE PROPRIETAIRE — « Semaine courante absente du
//  plan (S99/S100) : CRÉER LA SEMAINE COURANTE ET Y SAUTER. »
//
//  CE QUI ÉTAIT MESURÉ, et c'est un constat de code autant que d'écran. Le
//  démarrage pose la semaine affichée avec `weekIndexForDate(...)`
//  (App.jsx) ; `woche.js#weekIndexForDate` rend `-1` quand AUCUNE semaine
//  chargée ne contient la date du jour ; l'appelant écrivait alors
//  `if (t >= 0) setWi(t)` — donc rien, et `wi` restait à sa valeur de
//  naissance, `0`. Zéro n'est pas « aujourd'hui » : c'est la PREMIÈRE
//  semaine de la fenêtre de chargement, c'est-à-dire la PLUS ANCIENNE
//  (−240 jours, `wochenFenster` ci-dessus).
//
//  CONSÉQUENCE EN EXPLOITATION, lue deux fois par les mesureurs (S99 puis
//  S100, dossiers `100.fix.json`) : le Kasten semé avec « ＋ Baustelle » —
//  P-BST-HANAU-NORD, puis P-BST-KASSEL-OST — était bien écrit, confirmé
//  présent juste après le geste, et INTROUVABLE à la relecture. Il n'était
//  pas perdu : il avait été posé dans une semaine vieille de plusieurs
//  mois, celle que le plan ouvrait sans le dire. Le sélecteur de semaine
//  nomme bien son tag, mais personne ne le lit quand il attend la semaine
//  d'aujourd'hui. C'est aussi la lecture rendue en S53 (« bouton ＋
//  Baustelle cliqué, aucune Baustelle apparue ensuite »).
//
//  LA RÈGLE, ET SES DEUX BORDS. La semaine courante manquante est CRÉÉE
//  vide et l'écran s'ouvre dessus (décision 25). Mais :
//   · un monde ENTIÈREMENT VIDE garde son écran de démarrage (`leerStarten`,
//     doctrine n°105 : « la Disposition commence DANS l'app », par un geste
//     humain qui dit ce qu'il fait). Écrire une semaine dans une base neuve
//     au premier boot venu la remplirait à l'insu de tous ;
//   · la semaine n'est créée que si elle n'existe NI dans les semaines
//     chargées NI dans l'index complet — une semaine courante qui dort
//     hors de la fenêtre de chargement ne doit pas être écrasée par une
//     jumelle vide.
//
//  Cette fonction ne fabrique QUE la décision et l'objet ; elle n'écrit
//  rien. C'est l'appelant qui persiste — et c'est pour cela qu'elle se
//  mesure sans DOM ni magasin.
// ============================================================
/** Le lundi 00:00 de la semaine (ISO) qui contient `d`. */
export function montagVon(d) {
  const x = revDate(d);
  if (!x || isNaN(x)) return null;
  const m = new Date(x.getTime());
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

/** La semaine courante à créer, ou `null` s'il n'y a rien à faire.
 *  Rendu : `{ tag, monday, blocks: [] }` — la forme exacte d'`addWeek`. */
export function laufendeWocheFehlt(weeks, heute = today0(), idx = []) {
  const geladen = Array.isArray(weeks) ? weeks.filter(Boolean) : [];
  if (!geladen.length) return null;            // monde vide : `leerStarten` a la main
  const m = montagVon(heute);
  if (!m) return null;
  // Déjà chargée ? (même question que `weekIndexForDate`, mêmes bornes — et,
  // depuis le 13.10.2026, la même façon de compter : des JOURS DE BERLIN.
  // Annexe n°101, paire 8 : en millisecondes, un lundi stocké en date seule
  // n'était pas reconnu, et cette fonction voulait créer une SECONDE semaine
  // pour le même vrai lundi. Le doublon ne sortait que parce que la
  // comparaison de tag, plus bas, le rattrapait — une garde qui travaillait
  // sans savoir pourquoi.)
  const t = berlinTag(m);
  for (const w of geladen) {
    const mo = berlinTag(w.monday);
    if (t && mo && t >= mo && t <= berlinTagPlus(mo, 6)) return null;
  }
  const tag = weekTagFor(m);
  if (!tag) return null;
  if ((idx || []).includes(tag)) return null;  // elle existe, hors fenêtre de chargement
  if (geladen.some((w) => w.tag === tag)) return null;
  return { tag, monday: m.toISOString(), blocks: [] };
}

// ============================================================
//  06.09.2026 · S61 (confirmation KONF2) — LA SEMAINE AFFICHÉE DÉRIVAIT.
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN. Le mesureur de la voie 5 sème un Kasten
//  `P-KETTE-S61-KONF2` (lundi de la semaine suivante), le confirme présent
//  juste après le geste — capture à l'appui — puis change de profil
//  (Administrator → Einsatzleitung → Teamleiter) et la fiche du Kasten
//  n'est plus dans KOMMUNIKATION › Mitteilungen. Trois fois. Son constat,
//  écrit dans le motif : « la position de semaine affichée n'est pas
//  recalculée depuis la date du jour à chaque page mais PERSISTÉE — et
//  “Profil wechseln” la fait dériver de façon imprévisible. »
//
//  IL A RAISON, ET LE DÉFAUT EST ICI, PAS DANS LE CHAT. `wi` (App.jsx)
//  est un INDEX dans `data.weeks` ; il naît une fois au chargement et
//  survit à tous les démontages de l'écran Dispo (« Profil wechseln » ne
//  remonte que la coquille : `zurProfilwahl` ne touche pas `wi`). Or
//  `data.weeks` CHANGE DE LONGUEUR sous lui, et deux chemins le recalaient
//  à l'aveugle :
//   ① le rafraîchissement `plan:index` / complet (filet de 120 s,
//     `visibilitychange` — donc à CHAQUE retour au premier plan, c'est-à-dire
//     entre deux captures d'une sonde) relit l'index ENTIER, alors que le
//     démarrage n'avait chargé qu'une FENÊTRE (`wochenFenster`, −240 j).
//     Toutes les archives antérieures s'insèrent DEVANT la semaine affichée,
//     et l'ancien `setWi(i => min(i, n−1))` gardait le MÊME NUMÉRO : l'écran
//     glissait de N semaines en arrière sans un mot ;
//   ② une semaine encore inconnue arrivant par le temps réel était glissée
//     dans l'ordre des lundis sans toucher à `wi` — un cran de dérive par
//     semaine créée ailleurs (et la décision 25 en crée).
//
//  La règle était DÉJÀ écrite en tête de ce fichier (« la semaine affichée
//  se ré-ancre par TAG, jamais par index numérique ») et DÉJÀ tenue par la
//  vague d'hydratation. Elle n'avait simplement pas d'autorité unique : les
//  deux autres chemins l'ignoraient. La voici, avec le bord que la décision
//  25 impose — quand le TAG a disparu pour de bon, on ne retombe pas sur un
//  numéro voisin : on retourne à la semaine d'AUJOURD'HUI.
// ============================================================
/** L'index de la semaine à afficher après que `weeks` a changé.
 *  `vorher[i]` donne le TAG que l'homme regardait ; on le retrouve dans
 *  `nachher`. S'il a disparu : la semaine qui contient `heute` (mêmes
 *  bornes que `weekIndexForDate`), et en dernier recours seulement,
 *  l'ancien numéro borné. */
export function wocheNeuVerankern(vorher, nachher, i, heute = today0()) {
  const neu = Array.isArray(nachher) ? nachher.filter(Boolean) : [];
  if (!neu.length) return 0;
  const heuteIn = (liste) => { const h = berlinTag(heute); return h ? (liste || []).findIndex((w) => { const mo = w && berlinTag(w.monday); return !!mo && h >= mo && h <= berlinTagPlus(mo, 6); }) : -1; };
  if (heuteFehlteImPlan() && heuteIn(vorher) < 0) { const j = heuteIn(neu); if (j >= 0) return j; }   // MA-3 23.12 : die Woche von heute war nicht gelesen und kommt nach
  const alt = Array.isArray(vorher) ? vorher[i] : null;
  const tag = alt && alt.tag != null ? alt.tag : null;
  if (tag != null) {
    const j = neu.findIndex((w) => w.tag === tag);
    if (j >= 0) return j;
  }
  // Le repli, lui aussi en jours de Berlin (annexe n°101, paire 9) : la
  // fenêtre décalée rendait la semaine d'AVANT quand la correspondance de tag
  // n'avait rien trouvé.
  const t = berlinTag(heute);
  if (t) {
    const j = neu.findIndex((w) => {
      const mo = berlinTag(w.monday);
      return !!mo && t >= mo && t <= berlinTagPlus(mo, 6);
    });
    if (j >= 0) return j;
  }
  return Math.max(0, Math.min(Number.isInteger(i) ? i : 0, neu.length - 1));
}

/** Le tag glissé à SA place dans l'index, sans toucher au reste. L'ordre de
 *  `plan:index` fait foi pour `ordneNachIndex` : un tag ajouté à la fin
 *  ferait apparaître la semaine courante après les archives lointaines. */
export function indexMitWoche(idx, tag) {
  const liste = Array.isArray(idx) ? idx.slice() : [];
  if (!tag || liste.includes(tag)) return liste;
  const ende = tagEnde(tag);
  if (!ende) return [...liste, tag];
  const pos = liste.findIndex((t) => { const e = tagEnde(t); return e && e.getTime() > ende.getTime(); });
  return pos < 0 ? [...liste, tag] : [...liste.slice(0, pos), tag, ...liste.slice(pos)];
}

// ============================================================
//  26.10.2026 · W2 P17 — LES LECTURES INDÉPENDANTES DU DÉMARRAGE PARTENT
//  ENSEMBLE. Le boot attendait en série : la fenêtre des semaines, PUIS les
//  Stammdaten, puis (après la vague des 25 états) la migration du Brett, puis
//  les deux clefs de paie — autant d'allers-retours de 150 à 400 ms empilés
//  avant le premier écran métier. `bootVorab` les lance toutes au même
//  instant ; chacune est ATTENDUE à sa place d'avant (l'ordre des setters et
//  le moment de `setLoaded` ne bougent pas : aucune somme ne s'affiche sur des
//  données incomplètes). Un échec n'est pas avalé : il est rendu, tel quel, à
//  l'endroit où l'ancien `await` l'aurait levé — et il ne déclenche pas de
//  « unhandledrejection » pendant qu'on attend les semaines.
//    const vorab = bootVorab({ sd: () => lesen() }); … const sd = await vorab.sd();
// ============================================================
export function bootVorab(lesungen) {
  const aus = {};
  for (const [name, fn] of Object.entries(lesungen || {})) {
    const p = Promise.resolve().then(fn).then((v) => () => v, (e) => () => { throw e; });
    aus[name] = () => p.then((f) => f());
  }
  return aus;
}

// ============================================================
//  27.10.2026 · R3.3 PERF P1 — LA VAGUE DES ÉTATS PART AVEC LES SEMAINES,
//  EN UNE LECTURE GROUPÉE.
//
//  MESURÉ (banc scripts/r33/boot-bank, réseau Staging modélisé : http/1.1,
//  six connexions) : le démarrage lisait vingt-cinq clefs `state:` UNE PAR
//  UNE, et seulement APRÈS la fenêtre des semaines — vingt-cinq requêtes
//  derrière cinquante autres, ≈ 1,3 s de file sur six connexions. La relecture
//  du temps réel les groupait déjà (`leseBuendel(sGetViele)`, W2 P03) ; le
//  démarrage, non.
//
//  CE QUI NE CHANGE PAS : chaque clef rend exactement ce que `sGet(clef, repli)`
//  rendait — `sGetViele` pose, clef par clef, la même version (CAS), le même
//  miroir daté, la saisie en file qui passe devant le serveur ; absente ou
//  nulle → une COPIE neuve du repli. Les setters gardent leur ordre et
//  `setLoaded` son moment. La liste est l'ordre de déstructuration de l'hôte.
// ============================================================
export const BOOT_ZUSTAND = Object.freeze([
  ["state:antraege", []], ["state:hinweise", {}], ["state:conf", {}], ["state:conf2", {}],
  ["state:wa", {}], ["state:msgs", []], ["state:lohn", []], ["state:finanzen", null],
  ["state:fuelwk", {}], ["state:lohnabschluss", {}], ["state:abschluss", {}], ["state:qualis", null],
  ["state:rechnreg", { stand: "", rows: [] }], ["state:ln", {}], ["state:ist", {}], ["state:verf", {}],
  ["state:brett", []], ["state:brettack", {}], ["state:psaq", {}], ["state:anwesen", {}],
  ["state:dispoprofiles", {}], ["state:dispomsgs", []], ["state:showroom", []], ["state:durchfuehrung", {}],
  ["state:zeitbefunde", {}],   // ZEITBEFUND_KEY (modules/zeitbefund/logic.js) — le banc vérifie l'égalité
]);

const repli = (fb) => (fb == null || typeof fb !== "object" ? fb : JSON.parse(JSON.stringify(fb)));

/** Lit `liste` ([clef, repli]…) par `leseViele` (= storage.sGetViele) et rend
 *  les valeurs DANS L'ORDRE de la liste, chacune avec son repli. */
export async function bootZustandLesen(leseViele, liste = BOOT_ZUSTAND) {
  const werte = await leseViele(liste.map(([k]) => k));
  return liste.map(([k, fb]) => { const v = werte ? werte[k] : undefined; return v == null ? repli(fb) : v; });
}

// ============================================================
//  R3.5.5 · EXT-27 · H3 (28.10.2026) — DEMO-FLAGGE UND WOCHENINDEX IN EINER WELLE.
//  Der Boot las `app:demoglobal`, wartete, und las dann den Index : eine
//  Welle (RTT + Server) für eine Flagge, die fast nie wechselt. Hier starten
//  beide zugleich. Ändert die Flagge die Welt (Wortlaut 42 : dann kommt jede
//  Lesung aus der Parallelwelt), wird der Index NACH dem Setzen neu gelesen ;
//  das spekulative Ergebnis zählt nur, wenn die Welt dieselbe blieb.
//  Banc : src/__tests__/r355-flagge-index-parallel.test.js
// ============================================================
export async function flaggeUndIndex({ flagge, setzen, index, weltJetzt }) {
  const vorher = !!weltJetzt();
  const fang = () => Promise.resolve().then(index).then((v) => ({ v }), (e) => ({ e }));
  const spekulativ = fang();
  try { const gf = await flagge(); setzen(!!(gf && gf.aktiv)); } catch { /* boot : die Welt bleibt */ }
  const r = !!weltJetzt() === vorher ? await spekulativ : await fang();
  if (r.e) throw r.e;
  return r.v;
}

// ============================================================
//  L-REFUS-8 · G23 reste (12.11.2026 ; docs/AUDIT-1111/unterkunft-projekte.md:130).
//  Au boot, seule la fenêtre (−240 j / +420 j, `wochenFenster`) se charge ; le
//  reste arrive par vagues. Pendant ce temps, un écran qui somme le plan (l'Ist
//  d'un projet commencé il y a un an) rendait un chiffre TROP PETIT, sans un mot.
//  Le chargement est maintenant SU ici, sans rien changer à l'hôte :
//   · `wochenFenster` note les semaines laissées pour plus tard ;
//   · `ordneNachIndex` (chaque vague y range ses semaines) les retire.
//  `planLaedtNoch(von, bis)` dit si une semaine de cette période n'est pas encore
//  là (sans période : s'il en reste une) ; `aufPlanLadestand` prévient un écran
//  quand ça change. Une semaine illisible ou laissée « auf Abruf » reste
//  « pas là » : c'est vrai, et l'écran doit le dire (PLAN_LAEDT_TEXT).
// ============================================================
export const PLAN_LAEDT_TEXT = "Plan wird noch geladen — ältere Wochen fehlen noch, die Summe kann zu klein sein.";
const LADE_OFFEN = new Set();
const LADE_HOERER = new Set();
const ladeMelden = () => { const s = planLadestand(); for (const f of LADE_HOERER) { try { f(s); } catch { /* un écran ne casse pas le chargement */ } } };
function ladeOffenSetzen(tags) {
  LADE_OFFEN.clear();
  for (const t of tags || []) if (t != null) LADE_OFFEN.add(t);
  ladeMelden();
}
function ladeErledigt(weeks) {
  if (!LADE_OFFEN.size) return;
  let n = 0;
  for (const w of weeks || []) if (w && LADE_OFFEN.delete(w.tag)) n++;
  if (n) ladeMelden();
}
/** `{ laedt, offen }` : reste-t-il des semaines de l'index à charger, et lesquelles. */
export function planLadestand() { return { laedt: LADE_OFFEN.size > 0, offen: [...LADE_OFFEN] }; }
/** S'abonne aux changements ; rend la fonction qui désabonne. */
export function aufPlanLadestand(f) { LADE_HOERER.add(f); return () => LADE_HOERER.delete(f); }
const tagOderDatum = (x) => {
  if (x == null || x === "") return null;
  if (x instanceof Date) return isNaN(x) ? null : x;
  const d = revDate(x) || new Date(x);
  return d && !isNaN(d) ? d : null;
};
/** Une semaine de [von, bis] manque-t-elle encore ? `von`/`bis` : Date, ISO ou
 *  « JJ.MM.AAAA » ; absents = ouverts. Un tag illisible compte comme manquant. */
export function planLaedtNoch(von = null, bis = null) {
  if (!LADE_OFFEN.size) return false;
  const a = tagOderDatum(von), b = tagOderDatum(bis);
  for (const tag of LADE_OFFEN) {
    const ende = tagEnde(tag);
    if (!ende) return true;
    const start = new Date(ende.getTime() - 6 * 86400000);
    if (a && ende.getTime() < a.getTime() - 86400000) continue;
    if (b && start.getTime() > b.getTime() + 86400000) continue;
    return true;
  }
  return false;
}
/** Pour les bancs : rien en cours. */
export function _planLadestandLeeren() { LADE_OFFEN.clear(); }
