// ============================================================
//  10.10.2026 · Wortlaut 531 — « arrange la cloche interne, la
//  synchronisation, notification dans l app ».
//
//  Deux règles de la synchronisation entre navigateurs, sans aucun import,
//  pour qu'un banc les lise sans monter de client Supabase ni de DOM.
//
//  ① LE COLLECTEUR. Le temps réel (`window.storage.subscribe`) annonce chaque
//     écriture d'un autre navigateur par sa clé, et App.jsx attend 180 ms
//     avant de relire, pour qu'une rafale ne fasse qu'une relecture. Le minuteur
//     était relancé avec le DERNIER changement seulement : un geste qui écrit
//     trois clés d'affilée (la donnée, la cloche, le Verlauf) ne faisait relire
//     que la dernière, et les deux autres attendaient le filet de deux minutes.
//     Le collecteur garde TOUTES les clés de la rafale ; un changement sans clé
//     veut dire « tout relire », comme avant.
//
//  ② LE RELEVÉ DES CLÉS QUI ONT BOUGÉ, quand le canal temps réel n'est pas
//     vivant (« SUBSCRIBED ») : toutes les vingt secondes, jamais dans un onglet
//     caché, l'app demande quelles lignes ont été écrites depuis le dernier
//     relevé (clé, version, heure, aucune valeur) et ne relit que celles-là.
//     L'heure est posée par le navigateur qui écrit : on relit donc avec une
//     marge de dix minutes, et c'est la VERSION (ou, sans elle, l'heure) qui
//     dit si une ligne a changé. Le premier relevé ne fait que noter l'état :
//     ce que l'app vient de charger n'est pas un changement.
// ============================================================

import { ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX, ECHTZEIT_OHNE_LESER, ECHTZEIT_OHNE_LESER_PRAEFIX } from "./echtzeitKarte.js";   // W2 P04 — données pures, sans client

export const ABGLEICH_MS = 20_000;
export const ABGLEICH_MARGE_MS = 10 * 60_000;

/** ① Les clés d'une rafale du temps réel, rendues toutes ensemble. */
export function echtzeitSammler() {
  let tout = false;
  const keys = new Set();
  return {
    add(change) {
      const k = change && typeof change.key === "string" ? change.key : "";
      if (k) keys.add(k); else tout = true;
    },
    leer() { return !tout && keys.size === 0; },
    /** Rend la rafale et vide le collecteur. */
    nimm() {
      const r = { tout, keys: [...keys] };
      tout = false;
      keys.clear();
      return r;
    },
  };
}

/** Un appel de relecture, ancien ou nouveau, ramené à `{ tout, keys }`.
 *  L'ancienne forme `{ key }` reste lue : la relecture ciblée (n°460 ③)
 *  l'emploie, et une forme vide veut dire « tout ». */
export function relesenAuftrag(arg) {
  if (arg && Array.isArray(arg.keys)) {
    const keys = arg.keys.filter((k) => typeof k === "string" && k);
    return { tout: !!arg.tout || (!keys.length && arg.tout !== false), keys };
  }
  const k = arg && typeof arg.key === "string" ? arg.key : "";
  return k ? { tout: false, keys: [k] } : { tout: true, keys: [] };
}

/** 26.10.2026 · W2 P03 — deux demandes de relecture fusionnées en une
 *  (`einzelLauf`, lib/refreshLauf.js) : « tout » l'emporte, sinon l'union des clés. */
export function relesenVereinen(a, b) {
  const x = relesenAuftrag(a), y = relesenAuftrag(b);
  if (x.tout || y.tout) return { tout: true, keys: [] };
  return { tout: false, keys: [...new Set([...x.keys, ...y.keys])] };
}

/** ② Le relevé est-il dû ? Seulement onglet visible ET canal pas vivant. */
export function abgleichNoetig({ kanal = null, versteckt = false } = {}) {
  if (versteckt) return false;
  return !(kanal && kanal.status === "SUBSCRIBED");
}

/** ② La mémoire du relevé : ce qu'on a déjà vu, et d'où repartir. */
export function aenderungsAbgleich({ marge = ABGLEICH_MARGE_MS, jetztMs = () => Date.now() } = {}) {
  const gesehen = new Map();
  let curseur = null;     // la plus récente `updated_at` lue, en ms
  let erster = true;
  const stempel = (z) => (z.version != null ? "v" + z.version : "t" + (z.updated_at || ""));
  return {
    /** L'instant à demander au serveur (ISO), marge comprise. */
    seit(jetzt = Date.now()) {
      const basis = curseur == null ? jetzt : curseur;
      return new Date(basis - marge).toISOString();
    },
    /** Les lignes rendues par le serveur → les clés qui ont changé. */
    aufnehmen(zeilen) {
      const geaendert = [];
      for (const z of Array.isArray(zeilen) ? zeilen : []) {
        if (!z || typeof z.key !== "string" || !z.key) continue;
        const s = stempel(z);
        if (gesehen.get(z.key) !== s) {
          if (!erster) geaendert.push(z.key);
          gesehen.set(z.key, s);
        }
        // S060-2 — UNE HORLOGE EN AVANCE FAISAIT SAUTER DES ECRITURES.
        // `updated_at` est pose par le NAVIGATEUR qui ecrit (supabase.js : pas
        // de declencheur en base), et le curseur ne recule jamais. Un poste
        // dont l'horloge avance de dix minutes posait donc un curseur dix
        // minutes dans le futur, et tous les releves suivants demandaient au
        // serveur « depuis ce futur » : les ecritures des autres postes, elles
        // a l'heure, tombaient dans le trou jusqu'au relevE complet des deux
        // minutes. Le curseur ne depasse plus MAINTENANT.
        const t = Date.parse(z.updated_at || "");
        const begrenzt = Number.isFinite(t) ? Math.min(t, jetztMs()) : NaN;
        if (Number.isFinite(begrenzt) && (curseur == null || begrenzt > curseur)) curseur = begrenzt;
      }
      erster = false;
      return geaendert;
    },
  };
}

// ============================================================
//  15.10.2026 · URGENCE « l'application doit être plus Echtzeit, elle est
//  très très lente » — ③ CE QU'UNE RAFALE FAIT RELIRE AUX REPOSITORIES.
//
//  MESURÉ (staging, 15.10) : `state:eventlog` compte 17 496 versions,
//  `state:sentinelle` 4 827, `state:notifv2` 3 612, et `plan:praesenz:*` part
//  toutes les 60 s par onglet ouvert. Chacune de ces écritures arrive par le
//  temps réel chez TOUS les navigateurs, et `refresh` finissait par
//  `queryClient.invalidateQueries()` SANS argument : chaque geste de n'importe
//  qui faisait relire toutes les requêtes TanStack de tous les écrans ouverts
//  (Verwaltung, Material, Kraftstoff, Statistik, Unterkunft…), des dizaines
//  d'allers-retours par navigateur et par geste. Les vraies mises à jour
//  faisaient la queue derrière ce bruit.
//
//  LA RÈGLE. Une clé dont on SAIT les lecteurs ne relance que leurs requêtes ;
//  une clé qui n'a aucun lecteur TanStack (présence, sentinelle, journaux
//  d'audit, archives du Verlauf) ne relance rien ; une clé INCONNUE garde le
//  comportement d'avant (tout relire), et « tout relire » (filet des deux
//  minutes, retour au premier plan) garde le sien. Rien n'est désabonné :
//  le canal, le collecteur ① et le relevé ② ne changent pas.
// ============================================================

/** Les clés que personne ne lit par TanStack : rien à relancer. */
export const ECHTZEIT_LEISE = [
  "plan:praesenz:",            // qui planifie : relu par le plan lui-même, toutes les 30 s
  "state:sentinelle",          // compteurs de la sentinelle
  "state:kaskade_journal",     // journal de la cascade
  "state:baustelle_delete_audit",
  "state:eventlog_archiv",     // archives du Verlauf (et _tag_*, _stand)
];

/** Les clés dont les lecteurs TanStack sont connus : seules leurs requêtes. */
// 26.10.2026 · PERF WP3 : l'union du Postfach (`["postfach","union"]`,
// notifications/postfach.js) a quitté la racine `notifications` — ces deux
// clés, ses seules sources, la relancent nommément.
export const ECHTZEIT_ZIELE = {
  "state:eventlog": [["eventlog"]],
  "state:notifv2": [["notifications"], ["postfach", "union"]],
  "state:notifstatus": [["notifications"], ["postfach", "union"]],
  // 22.10 · ABW-CPU-SIGNAL-FANOUT : écrite à CHAQUE geste journalisé
  // (verlauf.js), elle n'est pas couverte par le préfixe `state:eventlog_archiv`
  // et passait pour inconnue — chaque geste relançait toutes les requêtes.
  "state:eventlog_stand": [["eventlog"]],
  // 26.10.2026 · W2 P04 : la cloche dérivée du planning — lue par la liste
  // des notifications (et l'union du Postfach qui la reprend), pas par les
  // modules qui ne font qu'ENVOYER une cloche (la carte générée les y met).
  "state:hinweise": [["notifications"], ["postfach"]],
};

/** Les FAMILLES de clés dont les lecteurs sont connus (préfixe → requêtes).
 *  26.10.2026 · PERF WP3 — `state:eventlog_tag_<jour>` (les tranches vives du
 *  Verlauf, n°484) n'était couverte ni par `state:eventlog_archiv` ni par une
 *  cible : chaque rotation et chaque paquet de cinquante sorti de la fenêtre
 *  vive (toutes les ~65 s au repos, sous l'écriture d'une session MA) passait
 *  pour INCONNU et relançait TOUTES les requêtes de tous les navigateurs. Ses
 *  seuls lecteurs sont ceux du Verlauf. */
export const ECHTZEIT_PRAEFIX_ZIELE = {
  "state:eventlog_tag_": [["eventlog"]],
};

/** ③ Ce qu'une rafale `{ tout, keys }` fait relancer : `{ alle }` ou `{ alle:false, queryKeys }`.
 *  Avec une `drossel` (`alleDrossel`), une relecture TOTALE due à une clé
 *  inconnue ne part qu'une fois par intervalle : entre-temps on relance les
 *  lecteurs connus et on rend `aufgeschoben: true`, à l'appelant de la
 *  reporter (`drossel.nachholen`). Sans drossel, la règle d'avant, mot pour mot. */
// ============================================================
//  26.10.2026 · W2 P04 — LA CARTE EST COMPLÈTE, ET UN BANC LA TIENT.
//  Après les cibles écrites à la main (ci-dessus, prioritaires), la carte
//  GÉNÉRÉE (`echtzeitKarte.js`, scripts/echtzeit-karte.mjs) dit pour chaque
//  clé nommée par le code les racines des requêtes qui la lisent, ou qu'aucune
//  requête ne la lit. Seule une clé que le code ne nomme NULLE PART reste
//  « inconnue » : relecture totale freinée comme avant, et un diagnostic
//  (`unbekannteSchluessel`) pour qu'elle entre dans la carte.
// ============================================================
const laengster = (liste, k) => {
  let best = null;
  for (const p of liste) if (k.startsWith(p) && (!best || p.length > best.length)) best = p;
  return best;
};
const UNBEKANNT_GESEHEN = new Set();
/** Les clés inconnues vues par cet onglet (diagnostic). */
export function unbekannteSchluessel() { return [...UNBEKANNT_GESEHEN]; }
// 11.11.2026 · R24-05 (Wortlaut (101) « la globale demo est multi-utilisateurs et en temps
// réel ») — en démo globale le magasin écrit sous `demo:<clé>` (storage.js `echteKey`, même
// liste que `inDemoWelt`) et le temps réel annonce cette clé brute : elle a les lecteurs de
// <clé>. `demo:push`, `demo:alleprofil`… ne sont pas d'un monde isolé et restent à part.
const ohneDemoWelt = (k) => k.replace(/^demo:(?=state:|plan:|app:stammdaten$|chat:|file:|foto:|backup:|geo:|route:)/, "");
/** Les lecteurs d'une clé : `[queryKey…]`, `[]` (personne), ou `null` (inconnue). */
export function zieleFuer(roh) {
  if (typeof roh !== "string" || !roh) return null;
  const k = ohneDemoWelt(roh);
  if (ECHTZEIT_LEISE.some((p) => k.startsWith(p))) return [];
  if (ECHTZEIT_ZIELE[k]) return ECHTZEIT_ZIELE[k];
  const pz = laengster(Object.keys(ECHTZEIT_PRAEFIX_ZIELE), k);
  if (pz) return ECHTZEIT_PRAEFIX_ZIELE[pz];
  if (ECHTZEIT_KARTE[k]) return ECHTZEIT_KARTE[k];
  const pk = laengster(Object.keys(ECHTZEIT_KARTE_PRAEFIX), k);
  if (pk) return ECHTZEIT_KARTE_PRAEFIX[pk];
  if (ECHTZEIT_OHNE_LESER.includes(k) || laengster(ECHTZEIT_OHNE_LESER_PRAEFIX, k)) return [];
  return null;
}

// 28.10.2026 · EXT-31 · Audit P04 (Entscheid Koordinator #38, 19:49Z) — une
// clé INCONNUE ne relit plus tout : seulement les lecteurs de sa FAMILLE (les
// deux premiers segments, `state:eventlog_neu` → `state:eventlog`), ou rien ;
// elle reste nommée au log. Le filet de 120 s et le retour au premier plan
// (`tout`) relisent tout, comme avant : rien n'est perdu, c'est retardé.
const familieVon = (k) => k.split(/[:_]/).slice(0, 2).join(":");
// Les cibles écrites à la main priment sur la carte générée, comme dans `zieleFuer`.
const familienAus = (karten) => {
  const aus = new Map();   // famille → Map(queryKey sérialisé → queryKey)
  for (const m of karten) for (const [schl, ziele] of Object.entries(m)) {
    const f = familieVon(schl);
    if (!aus.has(f)) aus.set(f, new Map());
    for (const z of ziele) aus.get(f).set(JSON.stringify(z), z);
  }
  return aus;
};
let FAMILIEN = null;   // [handgeschrieben, generiert], construit une fois
function familienZiele(k) {
  if (!FAMILIEN) FAMILIEN = [familienAus([ECHTZEIT_ZIELE, ECHTZEIT_PRAEFIX_ZIELE]), familienAus([ECHTZEIT_KARTE, ECHTZEIT_KARTE_PRAEFIX])];
  const f = familieVon(k);
  const g = FAMILIEN[0].get(f) || FAMILIEN[1].get(f);
  return g ? [...g.values()] : [];
}

export function invalidierungFuer({ tout = false, keys = [] } = {}, drossel = null) {
  if (tout) { if (drossel) drossel.merken(); return { alle: true, queryKeys: [] }; }
  const qk = new Map();
  for (const k of keys) {
    let ziele = zieleFuer(k);
    if (!ziele) {   // inconnue : sa famille, ou rien — et on la nomme
      ziele = typeof k === "string" && k ? familienZiele(ohneDemoWelt(k)) : [];
      if (typeof k === "string" && k && !UNBEKANNT_GESEHEN.has(k)) {
        UNBEKANNT_GESEHEN.add(k);
        try { console.info("[echtzeit] Schlüssel ohne Zuordnung (nur seine Familie):", k, ziele.length); } catch { /* sans console */ }
      }
    }
    for (const z of ziele) qk.set(JSON.stringify(z), z);
  }
  return { alle: false, queryKeys: [...qk.values()] };
}

/** ③ bis — LE FREIN DE LA RELECTURE TOTALE, un par onglet.
 *  `darf()` : oui au plus une fois par `abstandMs`. `nachholen(fn)` : reporte
 *  UNE relecture totale à la fin de l'intervalle (les reports d'une même
 *  fenêtre n'en font qu'un) ; elle n'est jamais perdue. */
export function alleDrossel({ abstandMs = 15_000, jetztMs = () => Date.now(), setT = setTimeout } = {}) {
  let letzte = -Infinity;
  let geplant = false;
  return {
    merken() { letzte = jetztMs(); },
    darf() {
      if (jetztMs() - letzte < abstandMs) return false;
      letzte = jetztMs();
      return true;
    },
    nachholen(fn) {
      if (geplant) return;
      geplant = true;
      setT(() => { geplant = false; letzte = jetztMs(); fn(); }, Math.max(0, letzte + abstandMs - jetztMs()));
    },
  };
}

/** ④ LE PLANIFICATEUR DES RELECTURES d'un onglet (22.10 · ABW-CPU-SIGNAL-FANOUT).
 *  Une rafale regroupée relue après `ruheMs` plus une gigue propre à l'onglet,
 *  au plus `maxMs` après le premier signal, rien dans un onglet caché (le retour
 *  au premier plan relit tout), rien pour l'écho de sa propre écriture. */
export function echtzeitPlaner({ rafale = echtzeitSammler(), aufnehmen = (c) => rafale.add(c), ausfuehren, versteckt = () => false, eigen = () => false,
  zufall = Math.random, setT = setTimeout, clearT = clearTimeout, jetztMs = () => Date.now(),
  ruheMs = 180, gigueMs = 1500, maxMs = 2000, echoMs = 1700 } = {}) {
  const gigue = Math.floor(Math.max(0, Math.min(1, Number(zufall()) || 0)) * gigueMs);
  let timer = null;
  let erstes = null;
  const feuern = () => {
    timer = null; erstes = null;
    if (versteckt() || rafale.leer()) return;
    ausfuehren(rafale);   // l'appelant prend la rafale entière (`rafale.nimm()`)
  };
  // 11.11.2026 · PR-ma-c-01 (BLOQUANT) — un signal reçu dans la fenêtre de l'écho n'est pas
  // « rien », c'est « plus tard » : il peut venir d'un AUTRE (la Dispo lit le message → `rd`).
  // Jeté, rien ne le rattrapait et l'écriture suivante recevait 409. On le reporte : UNE
  // relance en attente par clé, rejouée après `echoMs` (reportée encore si on a réécrit
  // entre-temps). L'écho relu une fois de trop ne coûte qu'une lecture ; `antwortAnwenden`
  // protège la saisie.
  const reportes = new Map();   // clé → dernier changement reçu dans la fenêtre
  const planer = {
    planifie(change) {
      const k = change && typeof change.key === "string" ? change.key : "";
      if (k && eigen(k)) {
        const schon = reportes.has(k);
        reportes.set(k, change);
        if (!schon) {
          const nachher = () => {
            if (!reportes.has(k)) return;
            if (eigen(k)) { setT(nachher, echoMs); return; }
            const c = reportes.get(k); reportes.delete(k);
            planer.planifie(c);
          };
          setT(nachher, echoMs);
        }
        return;
      }
      aufnehmen(change);
      if (versteckt()) return;
      const jetzt = jetztMs();
      if (erstes == null) erstes = jetzt;
      if (timer) clearT(timer);
      timer = setT(feuern, Math.max(0, Math.min(ruheMs + gigue, erstes + maxMs + gigue - jetzt)));
    },
    stop() { if (timer) clearT(timer); timer = null; erstes = null; reportes.clear(); },
  };
  return planer;
}
