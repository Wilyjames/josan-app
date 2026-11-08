// ============================================================
//  EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LE REFUS DE LA SCHRUMPF-WACHE.
//
//  Le serveur (Notbremse 20261030250000, trg_19) refuse toute écriture de
//  `state:dokumente` qui RETIRERAIT des fiches, sauf la geste nommée
//  `dokumente_entfernen` (20261030250100). Le refus : SQLSTATE P0001, message
//  « dokumente_schrumpfen_verboten … ».
//
//  Ce que le client en fait (storage.js) : il NE réécrit PAS. La liste qu'il
//  tenait était partielle ou périmée — la réécrire, même plus tard depuis la
//  file, retirerait les mêmes fiches. La saisie sort de la file, la version
//  est oubliée (n°428 : aucune écriture avant relecture) et les lecteurs de
//  la clé relisent le serveur (`schrumpfRefusMelden`).
//
//  SANS IMPORT STATIQUE : storage.js l'importe, et ce module ne doit pas le
//  réimporter (leçon n°98, ordre d'évaluation des chunks). Le client des
//  requêtes n'arrive qu'à l'appel, par import dynamique.
// ============================================================

// 3.5.4 (Listen-Wache, 20261030290000) : la marque commune — « dokumente_schrumpfen_verboten » la contient.
export const SCHRUMPF_MARKE = "schrumpfen_verboten";
export const SCHRUMPF_SCHLUESSEL = /^(demo:)?state:dokumente$/;

/** Le refus de la Notbremse ou de la Listen-Wache (P0001 est le code générique de RAISE : c'est la MARQUE du message qui le nomme). */
export const istSchrumpfRefus = (e) => !!e && String((e && e.message) || "").includes(SCHRUMPF_MARKE);

const HOERER = new Set();
/** Banc / écran : être prévenu d'un refus (rend la fonction de retrait). */
export function aufSchrumpfRefus(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** NEU LADEN : les requêtes qui lisent la clé repartent du serveur. Jamais de réécriture. */
export function schrumpfRefusMelden(key, { invalidieren = standardInvalidieren } = {}) {
  console.warn("[storage] Dokumente-Schutz: Schreiben abgelehnt (würde Dokumente entfernen) — neu laden, nicht erneut senden:", key);
  for (const f of [...HOERER]) { try { f(key); } catch { /* un écouteur ne bloque pas les autres */ } }
  try { return Promise.resolve(invalidieren(key)).catch(() => undefined); } catch { return Promise.resolve(); }
}

async function standardInvalidieren(key) {
  const [{ queryClient }, { ECHTZEIT_KARTE }] = await Promise.all([import("../data/queryClient.js"), import("./echtzeitKarte.js")]);
  const wurzeln = ECHTZEIT_KARTE[String(key || "").replace(/^demo:/, "")] || [];
  if (!wurzeln.length) return queryClient.invalidateQueries();
  for (const qk of wurzeln) queryClient.invalidateQueries({ queryKey: qk });
}

/** Les ids de `alt` qui manquent à `neu` (fiches sans id ignorées : le serveur les compte, la geste ne peut pas les nommer). */
export function fehlendeIds(alt, neu) {
  const bleibt = new Set((Array.isArray(neu) ? neu : []).map((d) => d && d.id).filter(Boolean));
  return [...new Set((Array.isArray(alt) ? alt : []).map((d) => d && d.id).filter((id) => id && !bleibt.has(id)))];
}

// ============================================================
//  EXT-19 · 28.10.2026 — 3.5.4 · LA LISTEN-WACHE CÔTÉ CLIENT.
//  Les formes des clés gardées : la copie de `app_state_listen_wache`
//  (20261030290000), elle-même celle de src/data/kvLeseQuellen.js. Le banc
//  ext19/listen-wache-client les compare à la table.
//  Une écriture qui RETIRE des entrées d'une de ces clés les ANNONCE :
//    · `sSet(clé, valeur, { entfernen: [ids], grund })`, ou
//    · `entfernenAnkuendigen(clé, ids, grund)` juste avant un écrivain qui ne
//      passe pas d'argument (les setters de l'écran) ; le prochain `sSet` de
//      la clé le prend.
//  storage.js écrit alors par la geste `app_state_setzen_mit_entfernen` : le
//  serveur n'admet que la perte des ids annoncés. Sans annonce, la perte est
//  refusée (P0001 schrumpfen_verboten) et l'onglet relit.
// ============================================================
const id_ = (f) => ({ teil: "", pfad: [], form: "liste", id: f });
export const LISTEN_FORMEN = Object.freeze({
  "state:ln": [{ teil: "", pfad: [], form: "objekt" }],
  "state:zeitbefunde": [{ teil: "", pfad: [], form: "objekt" }],
  "state:dokumentregister": [id_("wurzel")],
  "state:dokumentregister_zeiger": [id_("id")],
  "state:akten": [{ teil: "", pfad: ["eintraege"], form: "liste", id: "nummer" }],
  "state:lnanfragen": [id_("id")],
  "state:antraege": [id_("id")],
  "state:sonstige_antraege": [{ teil: "antraege", pfad: ["antraege"], form: "liste", id: "id" },
    { teil: "checkins", pfad: ["checkins"], form: "liste", id: "id" }],
  // AUD-D14-006 (04.11.2026, migration 20261104070000) : un projet supprimé et ses Nachträge vont au Papierkorb.
  "state:projekte": [id_("id")],
  "state:nachtraege": [id_("id")],
});
export const grundSchluessel = (k) => String(k || "").replace(/^demo:/, "");
export const listenFormen = (k) => LISTEN_FORMEN[grundSchluessel(k)] || null;

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const unter = (v, pfad) => pfad.reduce((x, p) => (istObj(x) ? x[p] : undefined), v);
const eintragId = (f, e) => (f.form === "liste" ? (istObj(e) && e[f.id] != null && e[f.id] !== "" ? String(e[f.id]) : null) : null);
/** Les ids (liste) ou clés (objekt) d'une partie de la valeur. */
function ids(f, v) {
  const c = unter(v, f.pfad);
  if (f.form === "objekt") return istObj(c) ? Object.keys(c).filter((k) => k !== "") : [];
  return Array.isArray(c) ? c.map((e) => eintragId(f, e)).filter(Boolean) : [];
}
/** Les entrées de `alt` absentes de `neu`, pour une clé gardée (sinon []). */
export function fehlendeEintraege(key, alt, neu) {
  const formen = listenFormen(key);
  if (!formen) return [];
  const weg = new Set();
  for (const f of formen) { const bleibt = new Set(ids(f, neu)); for (const i of ids(f, alt)) if (!bleibt.has(i)) weg.add(i); }
  return [...weg];
}

const ANGEKUENDIGT = new Map();
/** L'annonce d'une perte VOULUE, prise par le prochain `sSet` de la clé. */
export function entfernenAnkuendigen(key, eintraege, grund = null) {
  const g = grundSchluessel(key), alt = ANGEKUENDIGT.get(g);
  const liste = [...new Set([...(alt ? alt.ids : []), ...(Array.isArray(eintraege) ? eintraege : [eintraege]).map((x) => String(x || "")).filter(Boolean)])];
  if (liste.length) ANGEKUENDIGT.set(g, { ids: liste, grund: grund != null ? grund : alt ? alt.grund : null });
}
/** Pour storage.js : l'annonce de CETTE écriture (argument + annonce en attente), consommée. null si rien. */
export function entfernenNehmen(key, teil) {
  const g = grundSchluessel(key), a = ANGEKUENDIGT.get(g);
  ANGEKUENDIGT.delete(g);
  const eigen = teil && Array.isArray(teil.entfernen) ? teil.entfernen : [];
  const liste = [...new Set([...eigen, ...(a ? a.ids : [])].map((x) => String(x || "")).filter(Boolean))];
  if (!liste.length) return null;
  return { ids: liste, grund: (teil && teil.grund != null ? teil.grund : a ? a.grund : null) };
}

const tief = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
function setzePfad(v, pfad, wert) {
  if (!pfad.length) return wert;
  const out = istObj(v) ? { ...v } : {};
  out[pfad[0]] = setzePfad(out[pfad[0]], pfad.slice(1), wert);
  return out;
}
/** Les changements d'une écriture composée sur `alt` (→ `neu`) rejoués sur `frisch` : les entrées
 *  retirées partent, les changées/nées prennent leur valeur de `neu`, les autres restent celles de
 *  `frisch` (une entrée née ailleurs entre-temps n'est pas perdue). Hors parties : les champs changés. */
export function diffAnwenden(key, alt, neu, frisch) {
  const formen = listenFormen(key);
  if (!formen) return neu;
  let out = frisch == null ? tief(alt) : tief(frisch);
  const wurzel = formen.some((f) => !f.pfad.length);
  if (!wurzel && istObj(neu)) {
    const koepfe = new Set(formen.map((f) => f.pfad[0]));
    out = istObj(out) ? out : {};
    for (const k of Object.keys(neu)) if (!koepfe.has(k) && JSON.stringify(istObj(alt) ? alt[k] : undefined) !== JSON.stringify(neu[k])) out[k] = tief(neu[k]);
    for (const k of Object.keys(istObj(alt) ? alt : {})) if (!koepfe.has(k) && !(k in neu)) delete out[k];
  }
  for (const f of formen) {
    const a = unter(alt, f.pfad), n = unter(neu, f.pfad), c = f.pfad.length ? unter(out, f.pfad) : out;
    let teil;
    if (f.form === "objekt") {
      const A = istObj(a) ? a : {}, N = istObj(n) ? n : {};
      teil = istObj(c) ? { ...c } : {};
      for (const k of Object.keys(A)) if (!(k in N)) delete teil[k];
      for (const k of Object.keys(N)) if (JSON.stringify(A[k]) !== JSON.stringify(N[k])) teil[k] = tief(N[k]);
    } else {
      const A = Array.isArray(a) ? a : [], N = Array.isArray(n) ? n : [], C = Array.isArray(c) ? c : [];
      const vorher = new Map(A.map((e) => [eintragId(f, e), JSON.stringify(e)]).filter(([i]) => i));
      const nIds = new Set(N.map((e) => eintragId(f, e)).filter(Boolean));
      const weg = new Set([...vorher.keys()].filter((i) => !nIds.has(i)));
      const geaendert = new Map(N.filter((e) => { const i = eintragId(f, e); return i && vorher.get(i) !== JSON.stringify(e); }).map((e) => [eintragId(f, e), e]));
      teil = C.filter((e) => !weg.has(eintragId(f, e))).map((e) => {
        const i = eintragId(f, e);
        if (i && geaendert.has(i)) { const x = geaendert.get(i); geaendert.delete(i); return tief(x); }
        return e;
      });
      for (const x of geaendert.values()) teil.push(tief(x));
    }
    out = setzePfad(out, f.pfad, teil);
  }
  return out;
}
