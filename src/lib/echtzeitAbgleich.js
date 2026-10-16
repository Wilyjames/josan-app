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
export const ECHTZEIT_ZIELE = {
  "state:eventlog": [["eventlog"]],
  "state:notifv2": [["notifications"]],
  "state:notifstatus": [["notifications"]],
};

/** ③ Ce qu'une rafale `{ tout, keys }` fait relancer : `{ alle }` ou `{ alle:false, queryKeys }`. */
export function invalidierungFuer({ tout = false, keys = [] } = {}) {
  if (tout) return { alle: true, queryKeys: [] };
  const qk = new Map();
  for (const k of keys) {
    if (typeof k !== "string" || !k) return { alle: true, queryKeys: [] };
    if (ECHTZEIT_LEISE.some((p) => k.startsWith(p))) continue;
    const ziele = ECHTZEIT_ZIELE[k];
    if (!ziele) return { alle: true, queryKeys: [] };   // inconnue : comme avant
    for (const z of ziele) qk.set(JSON.stringify(z), z);
  }
  return { alle: false, queryKeys: [...qk.values()] };
}
