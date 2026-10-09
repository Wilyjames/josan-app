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
export function aenderungsAbgleich({ marge = ABGLEICH_MARGE_MS } = {}) {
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
        const t = Date.parse(z.updated_at || "");
        if (Number.isFinite(t) && (curseur == null || t > curseur)) curseur = t;
      }
      erster = false;
      return geaendert;
    },
  };
}
