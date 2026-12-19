// ============================================================
//  K-DOSSIER-WARUM · dossierwarum/kontext.js — le retour au MÊME contexte (concept 10.1 : « Le retour restitue la vue,
//  les filtres et la position de lecture si le dossier reste accessible ») : avant d'ouvrir un dossier, le Wochenplan
//  retient sa semaine, sa ligne choisie, son filtre (l'adresse sans les paramètres du lot) et sa position ; au retour,
//  tout est rendu si c'est la même semaine et le même filtre, sinon on le dit et on ne choisit rien à l'aveugle.
//  Le lien de dossier : `?v2dossier=<engagement>` (jamais le # : la bibliothèque d'auth le consomme).
//  Mémoire du module (onglet) : rien n'est écrit, aucun stockage, aucun écouteur. `fenster` injectable (bancs).
// ============================================================

export const DOSSIER_PARAM = "v2dossier";
const OHNE = ["v2dossier", "v2fall"];
const fensterStd = () => (typeof window !== "undefined" ? window : null);
let PUNKT = null;

/** Le filtre de la vue = sa requête, sans les paramètres de lien (v2dossier, v2fall), triée. Pur. */
export function filterAus(search = "") {
  try {
    const p = new URLSearchParams(String(search || "").replace(/^\?/, ""));
    for (const k of OHNE) p.delete(k);
    p.sort();
    return p.toString();
  } catch { return ""; }
}
const suche = (f) => { try { return f && f.location ? f.location.search || "" : ""; } catch { return ""; } };

/** Avant d'ouvrir : la semaine (lundi ISO), la ligne, le geste de départ, le filtre, la position. */
export function kontextMerken({ woche = "", auswahl = null, anker = "" } = {}, fenster = fensterStd()) {
  PUNKT = Object.freeze({ woche: String(woche || ""), auswahl, anker: String(anker || ""), filter: filterAus(suche(fenster)),
    scrollY: fenster && Number.isFinite(fenster.scrollY) ? fenster.scrollY : 0 });
  return PUNKT;
}
export const kontextJetzt = () => PUNKT;

/** Au retour : le point retenu, jugé contre la vue de maintenant. → { …point, gleicheWoche, gleicherFilter, ganz } | null. */
export function kontextZurueck({ woche = "" } = {}, fenster = fensterStd()) {
  const p = PUNKT;
  PUNKT = null;
  if (!p) return null;
  const gleicheWoche = p.woche === String(woche || "");
  const gleicherFilter = p.filter === filterAus(suche(fenster));
  return { ...p, gleicheWoche, gleicherFilter, ganz: gleicheWoche && gleicherFilter };
}

/** Rend la position et le focus (après le rendu). Ne lève jamais. */
export function kontextAnwenden(p, fenster = fensterStd()) {
  if (!p || !fenster) return false;
  try {
    const doc = fenster.document;
    const el = doc && p.anker ? doc.querySelector(`[data-dossier-start="${String(p.anker).replace(/"/g, "")}"]`) : null;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
    if (p.ganz && typeof fenster.scrollTo === "function") fenster.scrollTo({ top: p.scrollY || 0, behavior: "instant" });   // après le focus : la position de lecture fait foi
    return true;
  } catch { return false; }
}

/** L'engagement visé par l'adresse (`?v2dossier=`), ou null. Pur sur la requête. */
export function dossierAusSuche(search = "") {
  try { const s = new URLSearchParams(String(search || "").replace(/^\?/, "")).get(DOSSIER_PARAM); return s ? String(s) : null; } catch { return null; }
}
export const dossierAusAdresse = (fenster = fensterStd()) => dossierAusSuche(suche(fenster));

/** L'adresse du dossier : la vue d'aujourd'hui (son filtre gardé) + `v2dossier`. */
export function dossierUrl(id, fenster = fensterStd()) {
  if (!id) return "";
  try {
    const loc = fenster && fenster.location;
    const p = new URLSearchParams(String((loc && loc.search) || "").replace(/^\?/, ""));
    p.delete("v2fall"); p.set(DOSSIER_PARAM, String(id));
    return `${loc ? `${loc.origin || ""}${loc.pathname || "/"}` : ""}?${p.toString()}`;
  } catch { return ""; }
}

/** Retire `v2dossier` de l'adresse sans recharger (dossier fermé). Ne lève jamais. */
export function dossierAdresseVergessen(fenster = fensterStd()) {
  try {
    if (!fenster || !fenster.location || !fenster.history || typeof fenster.history.replaceState !== "function") return false;
    const u = new URL(fenster.location.href);
    if (!u.searchParams.has(DOSSIER_PARAM)) return false;
    u.searchParams.delete(DOSSIER_PARAM);
    fenster.history.replaceState(fenster.history.state, "", `${u.pathname}${u.search}${u.hash}`);
    return true;
  } catch { return false; }
}

/** Bancs seulement. */
export function _kontextLeeren() { PUNKT = null; }
