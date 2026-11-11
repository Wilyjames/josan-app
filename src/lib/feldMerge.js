// ============================================================
//  LOT D · FELD-MERGE (11.11.2026) — zwei Personen, DIESELBE Zeile.
//
//  Inhaber-Entscheid : verschiedene Felder → beide Änderungen bleiben ;
//  dasselbe gewöhnliche Feld → die letzte Schreibung gilt, die andere Person
//  bekommt einen leisen Hinweis ; dasselbe SENSIBLE Feld (Stunden, Lohn, Geld,
//  Mengen, Freigabe-Status) → die zweite Schreibung wird abgelehnt, benannt,
//  der aktuelle Wert wird geladen. Nie ein stilles Überschreiben.
//
//  Die Zusammenführung geschieht AM SERVER (kv_zeilen_setzen_felder,
//  Migration 20261111104000) : er hat beim Konflikt die drei Stände in der
//  Hand (alt gelesen, neu gewollt, gespeichert). Dieses Modul wählt nur die Tür :
//    · Schalter `read_from["feld_merge.<domaene>"]` ≠ "ein" (Standard) :
//      `kv_zeilen_setzen`, derselbe Aufruf wie vor diesem Los ;
//    · "ein" : `kv_zeilen_setzen_felder` ; fehlt sie (PGRST202 / 42883 — der
//      Code ist vor der Migration in Produktion), dieselben Argumente an
//      `kv_zeilen_setzen`, und für diese Sitzung wird nicht erneut gefragt.
//  Runbook : docs/schalter/feld-merge.md.
// ============================================================
import { readFromKarte } from "../data/backendFlag.js";

export const FELD_MERGE_RPC = "kv_zeilen_setzen_felder";
export const FELD_MERGE_EREIGNIS = "josan:feld-merge";
const WIEDER_MS = 10 * 60 * 1000;
let fehltSeit = 0;

/** Der Schalter der Domäne (geladene Karte, kein Netz). Standard AUS. */
export function feldMergeAn(domaene) {
  if (!domaene) return false;
  try { return readFromKarte()["feld_merge." + domaene] === "ein"; } catch { return false; }
}

const funktionFehlt = (error) => {
  const c = String((error && error.code) || (error && error.cause && error.cause.code) || "");
  return c === "PGRST202" || c === "42883";
};

/** Die Schreibung je Zeile : die neue Tür, wenn der Schalter an ist und sie da ist ; sonst die heutige. */
export async function feldMergeRpc(supabase, domaene, args) {
  if (!feldMergeAn(domaene) || (fehltSeit && Date.now() - fehltSeit < WIEDER_MS)) return supabase.rpc("kv_zeilen_setzen", args);
  let antwort;
  try { antwort = await supabase.rpc(FELD_MERGE_RPC, args); }
  catch (e) { if (!funktionFehlt(e)) throw e; antwort = { data: null, error: e }; }
  if (antwort && antwort.error && funktionFehlt(antwort.error)) {
    fehltSeit = Date.now();   // vor der Migration : der heutige Weg, ohne die Frage bei jeder Geste zu wiederholen
    return supabase.rpc("kv_zeilen_setzen", args);
  }
  return antwort;
}

/** Für die Bänke : das Gedächtnis « die Tür fehlt » löschen. */
export function _feldMergeZuruecksetzen() { fehltSeit = 0; }

/** Der Satz der Ablehnung eines sensiblen Feldes (Deutsch, für den Bildschirm). */
export function feldKonfliktText(key, data) {
  const feld = String((data && data.feld) || "").trim();
  return `Kollision: ${key} — ${feld ? `das Feld „${feld}“` : "dieser Eintrag"} wurde gerade von jemand anderem geändert. `
    + "Deine Änderung wurde NICHT gespeichert, der aktuelle Wert wird geladen.";
}

/** Der Fehler der Ablehnung : eine Kollision wie heute (`kollision`), dazu das Feld und der gespeicherte Eintrag.
 *  `feldSensibel` : die Geste wird NICHT still wiederholt (storage.js mitWiederholung) — eine Wiederholung auf
 *  dem neu gelesenen Stand überschriebe genau den Wert, den die Ablehnung schützt. */
export function feldKonfliktFehler(key, data) {
  const k = new Error(feldKonfliktText(key, data));
  k.kollision = true;
  k.feldSensibel = true;
  let aktuell = null;
  try { aktuell = typeof data.aktuell === "string" ? JSON.parse(data.aktuell) : null; } catch { /* nur Anzeige */ }
  k.zeilenKonflikt = { teil: (data && data.teil) || "", id: (data && data.id) || "", feld: (data && data.feld) || "", sensibel: true };
  k.feldKonflikt = { ...k.zeilenKonflikt, aktuell };
  feldMergeMelden({ art: "abgelehnt", key, ...k.feldKonflikt });
  return k;
}

/** Ein Ereignis für den Bildschirm (Toast, Neu-Laden) ; ohne Fenster : nichts. */
export function feldMergeMelden(detail) {
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent(FELD_MERGE_EREIGNIS, { detail }));
    }
  } catch { /* nur Anzeige */ }
}

/** Nach einer Schreibung, die der Server zusammengeführt hat : `fusion` = [{teil, id, hinweise, daten}]. */
export function feldMergeErfolg(key, fusion) {
  if (!Array.isArray(fusion) || !fusion.length) return;
  feldMergeMelden({ art: "zusammengefuehrt", key, eintraege: fusion.map((f) => ({ teil: f.teil || "", id: f.id || "", ueberschrieben: Array.isArray(f.hinweise) ? f.hinweise : [] })) });
}

/** Der leise Hinweis an die ANDERE Person : « dein Feld wurde gleichzeitig neu gesetzt ».
 *  Liest die eigenen, ungesehenen Hinweise ; vor der Migration (PGRST202) : keine. */
export async function feldMergeHinweise(supabase, { quittieren = true } = {}) {
  let antwort;
  try { antwort = await supabase.rpc("kv_feld_merge_hinweise_lesen", { p_seit: null }); }
  catch { return []; }
  const { data, error } = antwort || {};
  if (error || !Array.isArray(data) || !data.length) return [];
  if (quittieren) {
    const bis = Math.max(...data.map((h) => Number(h.id) || 0));
    try { await supabase.rpc("kv_feld_merge_hinweise_gesehen", { p_bis: bis }); } catch { /* beim nächsten Mal */ }
  }
  return data.map((h) => ({ ...h, text: feldHinweisText(h) }));
}

/** Der Satz des leisen Hinweises. */
export function feldHinweisText(h) {
  const feld = String((h && h.feld) || "").trim();
  return `Hinweis: ${feld ? `Das Feld „${feld}“` : "Ein Feld"} wurde gleichzeitig von jemand anderem geändert — der neuere Wert gilt.`;
}
