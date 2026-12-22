// ============================================================
//  C2-VITESSE P1a (22.12.2026) — perf:lage_zuerst_1222, brique 1 : LA PREMIÈRE VAGUE DE LECTURES DU DÉMARRAGE PART
//  DÈS LE PROFIL, ET APP LA REPREND AU LIEU DE LA RELIRE.
//  Interrupteur de BUILD `VITE_PERF_LAGE_ZUERST_1222` (« an » seul), AUS par défaut : `lz1222(nom, fn)` appelle `fn()`,
//  rien d'autre — App lit comme hier, au même moment, dans le même ordre.
//
//  AN : `ersteWelle.js` (chargé par AuthGate quand le profil Büro est là) lance la vague que lance App au montage
//  (`planungBackendBereit`, `flaggeUndIndex`, `wochenFenster`, `wochenLesen(fenster.sofort)`, et dans `bootVorab` :
//  `sd`, `lohn`, `ui`, `zust`) avec les MÊMES fonctions, et dépose ici chaque promesse sous un nom. App, au montage,
//  prend chaque promesse par `lz1222(nom, fn, opt)` :
//   · une promesse n'est prise qu'UNE fois, par le MÊME compte (window.storage.kontoId), au plus MAX_ALTER_MS après le
//     départ de la vague, et si son contrôle (`opt.pruef`, ex. les semaines demandées) est le même ; sinon `fn()` ;
//   · `opt.nach(wert)` rejoue chez App ce que la vague a posé hors d'App (le drapeau de la démo globale → l'état d'App) ;
//   · tout événement d'authentification efface la vague (ersteWelle.js) ;
//   · `mig` (migration du Brett) n'est JAMAIS reprise : elle dépend de l'acteur que pose App.
//  Aucune lecture de plus : la vague lit ce qu'App aurait lu ; une promesse non prise (trop vieille, autre compte) est
//  relue par App — c'est le seul cas où le serveur voit deux fois la même lecture.
// ============================================================

export const LAGE_ZUERST_SCHALTER = "VITE_PERF_LAGE_ZUERST_1222";
export const MAX_ALTER_MS = 15000;

// Lecture DIRECTE de la clé (remplacée au build) : l'objet import.meta.env n'entre jamais dans le paquet.
const BUILD_WERT = (() => { try { return import.meta.env.VITE_PERF_LAGE_ZUERST_1222; } catch { return undefined; } })();
export function lageZuerstAn(env) {
  const v = env === undefined ? BUILD_WERT : (env ? env[LAGE_ZUERST_SCHALTER] : undefined);
  return String(v || "").toLowerCase() === "an";
}
const AN = lageZuerstAn();

const kontoJetzt = () => { try { const s = globalThis.window && globalThis.window.storage; return s && typeof s.kontoId === "function" ? s.kontoId() || null : null; } catch { return null; } };

let begonnen = false;   // App a déjà lancé sa vague elle-même : une vague tardive relirait tout → elle ne part plus
let welle = null;   // { konto, start, eintraege: Map(nom → { p, pruef, gesetzt }) }
const zahlen = { genommen: 0, selbst: 0, verworfen: 0 };
let uhr = () => Date.now();

/** Pour ersteWelle.js et les bancs : ouvre une vague pour `konto`. `an` forcé par les bancs seulement. */
export function welleOeffnen(konto, { an = AN, jetzt } = {}) {
  if (!an || begonnen) return null;
  if (typeof jetzt === "function") uhr = jetzt;
  welle = { konto: konto || null, start: uhr(), eintraege: new Map(), an: true };
  return welle;
}
/** Dépose la promesse `p` sous `nom` dans la vague ouverte (rien si aucune). Un rejet n'est jamais « non traité » ici :
 *  App, qui la prend, le traite comme le sien. */
export function welleAblegen(nom, p, pruef) {
  if (!welle) return p;
  Promise.resolve(p).catch(() => {});
  welle.eintraege.set(nom, { p, pruef: pruef === undefined ? undefined : JSON.stringify(pruef), gesetzt: undefined });
  return p;
}
/** Ce que la vague a posé hors d'App (ex. le drapeau de la démo globale), à rejouer par App en reprenant `nom`. */
export function welleGesetzt(nom, wert) { const e = welle && welle.eintraege.get(nom); if (e) e.gesetzt = wert; }
/** Efface la vague (authentification, changement de compte). */
export function welleVerwerfen() { if (welle) { zahlen.verworfen++; welle = null; } begonnen = false; }   // déconnexion : le compte suivant aura sa vague
export function welleZahlen() { return { ...zahlen, offen: welle ? [...welle.eintraege.keys()] : [] }; }
export const _welleJetzt = () => welle;
export const appHatBegonnen = () => begonnen;
/** Bancs seulement : tout remettre à zéro. */
export function _uebergabeLeeren() { welle = null; begonnen = false; zahlen.genommen = zahlen.selbst = zahlen.verworfen = 0; uhr = () => Date.now(); }

/** Le point de reprise d'App. AUS : `fn()`, exactement. */
export function lz1222(nom, fn, opt) {
  if (!welle || !welle.an) { begonnen = true; return fn(); }
  const e = welle.eintraege.get(nom);
  const pruef = opt && opt.pruef !== undefined ? JSON.stringify(opt.pruef) : undefined;
  if (!e || uhr() - welle.start > MAX_ALTER_MS || welle.konto !== kontoJetzt() || e.pruef !== pruef) { zahlen.selbst++; return fn(); }
  welle.eintraege.delete(nom);
  zahlen.genommen++;
  const nach = opt && typeof opt.nach === "function" ? opt.nach : null;
  if (!nach) return e.p;
  const rejouer = () => { if (e.gesetzt !== undefined) nach(e.gesetzt); };
  return Promise.resolve(e.p).then((v) => { rejouer(); return v; }, (f) => { rejouer(); throw f; });
}
