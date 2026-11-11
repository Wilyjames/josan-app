// ============================================================
//  K1-UMZUG-U1 · KERN (31.10.2026, Koordinator #43 6541892984, KV-PLAN
//  « Étape 6 ») — DIE ZEILE STATT DES BLOBS, für jede Domäne.
//
//  Eine Domäne meldet sich mit EINEM Aufruf an :
//
//    zeilenDomaeneAnmelden({ domaene: "dossiers", re: /^state:dossiers$/,
//      teile: [{ teil: "", pfad: null, form: "liste" }] });
//
//  (dieselbe Spezifikation wie lib/kvEintraege.js SPEC ; auf dem Server
//  dieselbe Zeile in `kv_zeilen_domaenen`, Migration 20261031161100, in der
//  Migration DES LOSES). Danach gilt, NUR bei
//  `read_from["schreib_zeile.<domaene>"] = "ein"` (Standard AUS) :
//    · `sSet(key, wert)` rechnet die Änderungen je Eintrag gegen den Wert, den
//      dieser Browser zuletzt gelesen/geschrieben hat, und schickt NUR sie an
//      `kv_zeilen_setzen` (CAS je Zeile über `alt`). Der Server schreibt die
//      Zeile (`kv_zeilen`, mit Version) und zieht die KV-Kopie in derselben
//      Transaktion nach — mit den Rechten des Aufrufers (Rechte unverändert).
//    · zwei Geräte an zwei Einträgen : keine Kollision mehr ;
//    · dieselbe Zeile inzwischen geändert : Kollision (`k.kollision`,
//      `k.zeilenKonflikt`), NICHTS wird überschrieben ;
//    · nicht als Einträge ausdrückbar (Struktur, kein gelesener Stand) oder
//      Server noch AUS : der heutige Weg (ZEILE_BLOB), unverändert ;
//    · Netz weg : die Schlange wie heute (ZEILE_WARTET) ; die RPC fehlt
//      (PGRST202/42883) : der heutige Weg (ZEILE_BLOB, v2 ⑧) ;
//    · angekündigte Entfernungen (entfernenAnkuendigen / teil.entfernen)
//      gehen als `p_entfernen` mit (Listen-Wache, v2 ⑦).
//  Schalter AUS : nichts davon läuft (storage.js prüft nur `an()`).
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET, DEMO, istTeamModus, zeileGeste, zeileBasisVersion } from "./storage.js";
import { schreibZeile } from "../data/backendFlag.js";
import { eintragAenderungenNachSpec, eintragAltNachSpec, basisMitGespeichert } from "./kvEintraege.js"; import { feldMergeRpc, feldKonfliktFehler, feldMergeErfolg } from "./feldMerge.js";   // LOT D : Feld-Merge (Schalter feld_merge.<d>, Standard AUS)

export const ZEILEN_DOMAENEN = new Map();

// v2f : les lignes réécrites par un déclencheur, par clé : { gesendet (texte envoyé), gespeichert (texte stocké) }
const UMGESCHRIEBEN = new Map();
function umschreibungMerken(key, unterschiede) {
  let m = UMGESCHRIEBEN.get(key);
  if (!m) { m = new Map(); UMGESCHRIEBEN.set(key, m); }
  for (const u of unterschiede) if (u.alt != null && u.neu != null) m.set((u.teil || "") + "\u0000" + u.id, { gesendet: JSON.stringify(u.alt), gespeichert: u.neu });
  while (m.size > 500) m.delete(m.keys().next().value);
}

/** Der Schalter der Domäne, für DIESEN Browser (nur im Team-Modus). */
export function zeileSchreibenAn(domaene) {
  if (DEMO || !istTeamModus()) return false;
  try { return schreibZeile(domaene); } catch { return false; }
}

/** Netz statt Antwort : kein Code, oder der Fehler des Browsers. */
export function netzFehler(error) {
  const m = String((error && error.message) || error || "");
  return !(error && error.code) && /fetch|network|netz|load failed|timeout/i.test(m);
}

const leer = (teile) => (teile[0] && teile[0].pfad === null && teile[0].form === "liste" ? [] : {});

/** Die Tür der generischen Domäne : Änderungen je Eintrag → kv_zeilen_setzen. */
/** v2 (Deploy-Review ⑧) : la porte MANQUE (client plus neuf que la base, rollback) — le chemin d'aujourd'hui. */
export function tuerFehlt(error) {
  const c = String((error && error.code) || (error && error.cause && error.cause.code) || "");
  return c === "PGRST202" || c === "42883";
}

export async function zeileSchreiben(key, wert, basis, spec, ent = null, pruefen = null) {
  const geste = zeileGeste();   // v2g (C) : l'identifiant de la geste, lu AVANT tout await
  const basisV = zeileBasisVersion();   // v2h (D) : la version KV de la base, lue AVANT tout await
  if (basis === undefined) return ZEILE_BLOB;   // nichts gelesen : keine Basis, der heutige Weg
  const d = eintragAenderungenNachSpec(spec, JSON.stringify(basis === null ? leer(spec.teile) : basis), JSON.stringify(wert));
  if (!d) return ZEILE_BLOB;
  // v2f (U2 B2, généralisé) : une ligne que le déclencheur a réécrite et que la geste porte encore telle qu'ENVOYÉE
  // (vieux cache) n'est pas un changement de la personne — elle ne repart pas (pas de double écriture, la réécriture reste)
  const um = UMGESCHRIEBEN.get(key);
  if (um && um.size) {
    d.aenderungen = d.aenderungen.filter((x) => { const u = um.get((x.teil || "") + "\u0000" + x.id); return !(u && x.alt != null && x.neu === u.gesendet && JSON.stringify(x.alt) === u.gespeichert); });
    if (!d.aenderungen.length) return { ok: true, zeilen: [], nichts: true };
  }
  // v2e (Write-Skew) : lignes de CONTRÔLE — {teil, id, alt?} ; alt absent = l'entrée telle que la base de génération la montre
  if (Array.isArray(pruefen) && pruefen.length) {
    const basisText = JSON.stringify(basis === null ? leer(spec.teile) : basis);
    const schon = new Set(d.aenderungen.map((x) => (x.teil || "") + "\u0000" + x.id));
    for (const p of pruefen) {
      if (p && p.teil === "*blob") { if (!schon.has("*blob\u0000")) { d.aenderungen.push({ teil: "*blob", id: "", pruefen: true }); schon.add("*blob\u0000"); } continue; }   // v2h (D) : aucune écriture à côté de la porte depuis ma base
      if (p && p.teil === "*waechter") { const w = String(p.id || ""); if (!w) continue; if (basisV == null) return ZEILE_BLOB; if (!schon.has("*waechter\u0000" + w)) { d.aenderungen.push({ teil: "*waechter", id: w }); schon.add("*waechter\u0000" + w); } continue; }   // v2i (ZEILE-A) : la ligne-gardienne du domaine (CAS contre basis_v, KERN 20261101565000) ; base sans version = le chemin d'aujourd'hui
      if (!p || p.id == null) continue;
      const teil = p.teil || "", id = String(p.id);
      if (schon.has(teil + "\u0000" + id)) continue;   // déjà écrite par la geste : son CAS la couvre
      const alt = p.alt !== undefined ? p.alt : eintragAltNachSpec(spec, basisText, teil, id);
      if (alt === undefined) return ZEILE_BLOB;           // pas exprimable : le chemin d'aujourd'hui (CAS de la clé)
      d.aenderungen.push({ teil, id, alt, pruefen: true });
      schon.add(teil + "\u0000" + id);
    }
    if (d.aenderungen.length > 200) return ZEILE_BLOB;
  }
  if (geste) for (const x of d.aenderungen) if (!x.pruefen && x.teil !== "*waechter") x.geste = geste;   // v2g (C) : idempotent seulement pour la MÊME geste
  if (basisV != null) for (const x of d.aenderungen) x.basis_v = basisV;   // v2h (D)
  const { supabase } = await import("../supabase.js");
  let antwort;
  const args = { p_key: key, p_aenderungen: d.aenderungen };
  if (ent && Array.isArray(ent.ids) && ent.ids.length) args.p_entfernen = { ids: ent.ids, grund: ent.grund ?? null };   // v2 (⑦) : pour la Listen-Wache
  try { antwort = await feldMergeRpc(supabase, spec && spec.domaene, args); }   // LOT D : AUS = supabase.rpc("kv_zeilen_setzen", args) wie bisher
  catch (e) { if (netzFehler(e)) return ZEILE_WARTET; if (tuerFehlt(e)) return ZEILE_BLOB; throw e; }
  const { data, error } = antwort || {};
  if (error) {
    if (netzFehler(error)) return ZEILE_WARTET;
    if (tuerFehlt(error)) { console.warn("[schreibZeile] kv_zeilen_setzen fehlt — der heutige Weg", key); return ZEILE_BLOB; }
    throw Object.assign(new Error("kv_zeilen_setzen : " + (error.message || error.code)), { cause: error, code: error.code });
  }
  if (data && data.ok) {
    // v2d (B5) + v2f (R13 B1) : un déclencheur a réécrit → la base suivante = l'ENVOYÉ, où seules NOS lignes prennent le texte stocké
    let basisNeu;
    if (typeof data.basis === "string") {
      const schreib = d.aenderungen.filter((x) => !x.pruefen && x.teil !== "*waechter");   // v2i : la gardienne n'est pas une entrée de la valeur
      // la base D'OÙ la geste est partie (G), où ses lignes écrites prennent leur texte stocké — les autres lignes restent celles de G
      // (une réécriture connue y reste ; les lignes étrangères du texte stocké n'y entrent jamais)
      basisNeu = basisMitGespeichert(spec, JSON.stringify(basis === null ? leer(spec.teile) : basis), data.basis, schreib);
      const k = eintragAenderungenNachSpec(spec, JSON.stringify(wert), basisNeu || "null");
      if (k) umschreibungMerken(key, k.aenderungen);
    }
    if (data.fusion) feldMergeErfolg(key, data.fusion);   /* LOT D : der Server hat Felder zusammengeführt — die Basis bleibt das GESENDETE (fremde Felder gehören nie zur Basis), der Schlüssel wird nachgelesen */ return { ok: true, version: data.version, zeilen: data.zeilen || [], nachlesen: true, ...(typeof basisNeu === "string" ? { basis: basisNeu } : {}), ...(data.fusion ? { fusion: data.fusion } : {}) };
  }
  if (data && data.grund === "aus") return ZEILE_BLOB; if (data && data.sensibel === true) throw feldKonfliktFehler(key, data);   // LOT D : dasselbe sensible Feld — abgelehnt, benannt · Server noch AUS (Schalter nur hier umgelegt) : der heutige Weg
  const k = new Error(data && data.fremd ? `Kollision: ${key} — inzwischen an der Tür vorbei geschrieben (z. B. ein älterer Client), nichts wurde überschrieben` : `Kollision: ${key} — Eintrag ${(data && data.id) || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
  k.kollision = true; k.zeilenKonflikt = { teil: (data && data.teil) || "", id: (data && data.id) || "", ...(data && data.pruefen ? { pruefen: true } : {}) };
  throw k;
}

/** Meldet eine Domäne an (Client-Seite). `re` auf den Schlüssel ohne `demo:` ;
 *  `demo:` bleibt immer beim heutigen Weg. */
export function zeilenDomaeneAnmelden({ domaene, re, teile }) {
  const spec = { domaene, teile };
  ZEILEN_DOMAENEN.set(domaene, { domaene, re, teile });
  zeilenTuerSetzen({
    domaene,
    passt: (key) => !/^demo:/.test(String(key || "")) && re.test(String(key || "")),   // regex, pas de chaîne « demo: » : la carte temps réel (scripts/echtzeit-karte.mjs) ne doit pas prêter demo: aux lecteurs du verlauf
    an: () => zeileSchreibenAn(domaene),
    schreiben: (key, wert, basis, ent, pruefen) => zeileSchreiben(key, wert, basis, spec, ent, pruefen),
    // v2 (D5 e) : l'attente repart EN LIGNES depuis la base d'avant la coupure ; sans base (attente d'avant la porte) : le rejeu d'aujourd'hui
    nachsenden: (key, json, eintrag) => {
      if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return zeileSchreiben(key, wert, basis, spec, eintrag.entfernen || null, eintrag.zeilePruefen || null);   // v2c ② : l'annonce attend AVEC la valeur (Listen-Wache)
    },
  });
}
