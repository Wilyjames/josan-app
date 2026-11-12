// ============================================================
//  10.11.2026 · TEAM CONFORT 1 — LES LISTES NE TRANSPORTENT PLUS LES PHOTOS DE GROUPE.
//  le propriétaire : « Photos de groupe : elles sont stockées entières dans la base, et la liste les
//  renvoie toutes à chaque rafraîchissement. Avec beaucoup de groupes, la liste peut devenir
//  lente, surtout sur un réseau mobile faible. »
//
//  MESURÉ : la photo d'un groupe est une data-URL (JPEG 256 px, 20 à 35 ko de texte ; le
//  serveur en admet 400 000) dans team_gruppen.bild, dispo_gruppe_profil.bild et
//  alle_kanal_profil.bild ; trois lectures la renvoient entière à chaque passage
//  (team_gruppen_meine, dispo_gruppe_lesen, alle_kanal_profil_lesen).
//
//  ICI (lecteur TOLÉRANT, posé AVANT la migration 20261110111000) :
//   · chaque lecture essaie d'abord sa version « schlank » (une empreinte `bild_v` à la place
//     de `bild`) ; si le serveur ne la connaît pas encore, on appelle la lecture d'origine,
//     EXACTEMENT comme avant, et on ne réessaie que dix minutes plus tard ;
//   · les photos se gardent par (lieu, empreinte) — mémoire, et localStorage borné — et
//     seules celles dont l'empreinte a changé sont demandées, ensemble, en UNE lecture
//     (team_bilder_lesen) ;
//   · ce que ces fonctions rendent a la forme d'AVANT (`bild` rempli, pas de `bild_v`) :
//     aucun écran ne change, dans les deux états.
//  Lieux : "g:<uuid>" (groupe Team), "dispo" (Ganzes Team), "alle" (Alle Mitarbeiter).
// ============================================================
export const BILDER_LS = "josan:team-bilder";
export const BILDER_MAX = 48;                 // photos gardées au plus dans localStorage (les plus récentes)
export const BILDER_MAX_ZEICHEN = 1_500_000;  // et pas plus que cela en tout
export const BILDER_MAX_SPEICHER = 600;       // photos gardées en mémoire, le temps de la page
export const SCHLANK_WIEDER_MS = 10 * 60_000; // « la fonction manque » : on redemande après ce délai
export const BUENDEL_MS = 20;                 // les demandes d'un même instant partent ensemble

const gueltig = (b) => (typeof b === "string" && b.startsWith("data:image/") ? b : null);
const hat = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);

// ------------------------------------------------------------
// La mémoire : "lieu|empreinte" → data-URL (ordre d'insertion = ancienneté).
// ------------------------------------------------------------
let speicher = null;
const lager = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
function geladen() {
  if (speicher) return speicher;
  speicher = new Map();
  try {
    const roh = JSON.parse((lager() && lager().getItem(BILDER_LS)) || "null");
    if (roh && typeof roh === "object") for (const [k, v] of Object.entries(roh)) if (k.includes("|") && gueltig(v)) speicher.set(k, v);
  } catch { /* un magasin illisible = pas de magasin */ }
  return speicher;
}
function sichern() {
  const m = geladen();
  while (m.size > BILDER_MAX_SPEICHER) m.delete(m.keys().next().value);   // la mémoire : large (aucune photo relue à chaque liste)
  // le magasin : les plus récentes seulement, dans les deux bornes
  const paare = [...m]; let ab = paare.length, summe = 0;
  while (ab > 0 && paare.length - ab < BILDER_MAX && summe + paare[ab - 1][1].length <= BILDER_MAX_ZEICHEN) { ab--; summe += paare[ab][1].length; }
  try { const l = lager(); if (l) l.setItem(BILDER_LS, JSON.stringify(Object.fromEntries(paare.slice(ab)))); } catch { /* plein ou interdit : la mémoire suffit */ }
}
function merken(ort, v, bild) {
  const m = geladen();
  for (const k of [...m.keys()]) if (k.startsWith(ort + "|")) m.delete(k);   // une seule empreinte par lieu
  m.set(ort + "|" + v, bild);
  sichern();
}

// ------------------------------------------------------------
// La lecture groupée des photos qui manquent.
// ------------------------------------------------------------
const rpcMitCode = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Bilder nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};
const serverLader = (f) => rpcMitCode("team_bilder_lesen", { p_gruppen: f.gruppen, p_dispo: f.dispo, p_alle: f.alle });
let lader = serverLader;
let lot = null;                 // le lot en attente : { orte: Map(lieu → empreinte), antwort: Promise }
const unterwegs = new Map();    // "lieu|empreinte" → promesse partagée

async function holen(orte) {
  const aus = {};
  try {
    const roh = await lader({ gruppen: [...orte.keys()].filter((o) => o.startsWith("g:")).map((o) => o.slice(2)), dispo: orte.has("dispo"), alle: orte.has("alle") });
    for (const [ort, v] of orte) {
      const e = roh && roh[ort]; const bild = gueltig(e && e.bild);
      if (bild) { merken(ort, (e && e.v) || v, bild); aus[ort] = bild; }
    }
  } catch (e) { console.warn("[team] Gruppenbilder", e); }   // un échec ne se retient pas : la prochaine liste redemande
  return aus;
}
function anfordern(ort, v) {
  const k = ort + "|" + v;
  if (unterwegs.has(k)) return unterwegs.get(k);
  if (!lot) {
    const l = { orte: new Map() };
    l.antwort = new Promise((ok) => setTimeout(ok, BUENDEL_MS)).then(() => { if (lot === l) lot = null; return holen(l.orte); });
    lot = l;
  }
  lot.orte.set(ort, v);
  const p = lot.antwort.then((a) => a[ort] || null);
  unterwegs.set(k, p); p.then(() => unterwegs.delete(k));
  return p;
}

/** { lieu → data-URL | null } pour ces [{ ort, v }] ; ne demande au serveur que ce qui manque. */
export async function bilderEinsetzen(eintraege) {
  const m = geladen(); const aus = {}; const warten = [];
  for (const { ort, v } of eintraege || []) {
    if (!ort || !v) { if (ort) aus[ort] = null; continue; }
    const da = m.get(ort + "|" + v);
    if (da) aus[ort] = da; else warten.push(anfordern(ort, v).then((b) => { aus[ort] = b; }));
  }
  await Promise.all(warten);
  return aus;
}

// ------------------------------------------------------------
// « schlank » d'abord, la lecture d'origine sinon.
// ------------------------------------------------------------
const fehltBis = new Map();
/** Le serveur ne connaît pas (encore) cette fonction : PostgREST PGRST202, ou Postgres 42883. */
export const funktionFehlt = (e) => !!e && (e.code === "PGRST202" || e.code === "42883"
  || /could not find the function|function .* does not exist/i.test(String(e.message || "")));
export async function schlankRufen(rpc, neu, alt, args, jetzt = Date.now()) {
  if (!(fehltBis.get(neu) > jetzt)) {
    try { return await rpc(neu, args); }
    catch (e) { if (!funktionFehlt(e)) throw e; fehltBis.set(neu, jetzt + SCHLANK_WIEDER_MS); }
  }
  return rpc(alt, args);
}
const mitBild = (o, bild) => { const rest = { ...o }; delete rest.bild_v; return { ...rest, bild: bild || null }; };

/** team_gruppen_meine, dans sa forme d'avant (chaque groupe avec `bild`). */
export async function gruppenMeineSchlank(rpc, jetzt) {
  const r = await schlankRufen(rpc, "team_gruppen_meine_schlank", "team_gruppen_meine", {}, jetzt);
  const gs = r && Array.isArray(r.gruppen) ? r.gruppen : null;
  if (!gs || !gs.some((g) => hat(g, "bild_v"))) return r;   // la réponse d'avant : rien à faire
  const fotos = await bilderEinsetzen(gs.filter((g) => hat(g, "bild_v")).map((g) => ({ ort: "g:" + g.id, v: g.bild_v })));
  return { ...r, gruppen: gs.map((g) => (hat(g, "bild_v") ? mitBild(g, fotos["g:" + g.id]) : g)) };
}
/** dispo_gruppe_lesen, dans sa forme d'avant (`gruppe.bild`). */
export async function dispoGruppeSchlank(rpc, jetzt) {
  const r = await schlankRufen(rpc, "dispo_gruppe_lesen_schlank", "dispo_gruppe_lesen", {}, jetzt);
  if (!r || !hat(r.gruppe, "bild_v")) return r;
  const fotos = await bilderEinsetzen([{ ort: "dispo", v: r.gruppe.bild_v }]);
  return { ...r, gruppe: mitBild(r.gruppe, fotos.dispo) };
}
/** team_gruppe_lesen (le fil d'un groupe), dans sa forme d'avant (`bild`) — SERVEUR RAPIDE, 20261110110900. */
export async function gruppeLesenSchlank(rpc, g, jetzt) {
  const r = await schlankRufen(rpc, "team_gruppe_schlank_lesen", "team_gruppe_lesen", { p_gruppe: g }, jetzt);
  if (!hat(r, "bild_v")) return r;
  const ort = "g:" + (r.id || g);
  return mitBild(r, (await bilderEinsetzen([{ ort, v: r.bild_v }]))[ort]);
}
/** alle_kanal_profil_lesen, dans sa forme d'avant (`bild`). */
export async function alleProfilSchlank(rpc, jetzt) {
  const r = await schlankRufen(rpc, "alle_kanal_profil_lesen_schlank", "alle_kanal_profil_lesen", {}, jetzt);
  if (!hat(r, "bild_v")) return r;
  const fotos = await bilderEinsetzen([{ ort: "alle", v: r.bild_v }]);
  return mitBild(r, fotos.alle);
}

/** Pour les bancs : mémoire vidée, « manque » oublié, chargeur remplacé (null = celui du serveur). */
export function _bilderZuruecksetzen({ laden = null, lagerAuch = true } = {}) {
  speicher = null; lot = null; unterwegs.clear(); fehltBis.clear(); lader = laden || serverLader;
  if (lagerAuch) { try { const l = lager(); if (l) l.removeItem(BILDER_LS); } catch { /* rien */ } }
}
