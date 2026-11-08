// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DIE ANMELDUNG
//  DER U3-DOMÄNEN (lohnsaetze, kaskade_journal, praesenz, notifv2) AM KERN
//  (K1-UMZUG-U1, lib/schreibZeile.js, KERN v2c).
//
//  Wie `zeilenDomaeneAnmelden`, dazu :
//   · die WACHE der Teilsicht (D5/D6) : ein Browser, der den Schlüssel
//     « en part » liest (window.storage.alsTeilGelesen), bleibt beim heutigen
//     Weg (ZEILE_BLOB). Seit KERN v2c prüft storage.js das selbst ; die Wache
//     hier bleibt als zweite Sicherung (Muster U5) ;
//   · `fluechtig` (Deploy-Urteil U3, Befund 2, praesenz) : eine Schreibung, die
//     das Netz nicht erreicht, kommt NICHT in die Warteschlange — sie ist eine
//     Pastille, kein Datum ; die Geste erfährt es (Fehler `fluechtig`), der
//     nächste Herzschlag setzt neu. Was dennoch wartet (vor dem Schalter, ein
//     Absturz zwischen Ablage und Tür), wird beim Nachsenden verworfen und der
//     Schlüssel neu gelesen — nie gegen eine alte Basis nachgesendet ;
//   · `saetze` (Befund 1, lohnsaetze) : die Sätze, die lib/lohnsaetze.js für
//     DIESE Geste vorgemerkt hat, gehen mit der Zeile in EINER Transaktion
//     (rpc lohnsaetze_zeile_setzen, Migration 20261031173310) : Tabelle = KV.
//  Schalter je Domäne `read_from["schreib_zeile.<d>"] = "ein"`, STANDARD AUS.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET } from "./storage.js";
import { zeileSchreibenAn, zeileSchreiben, ZEILEN_DOMAENEN, netzFehler, tuerFehlt } from "./schreibZeile.js";
import { eintragAenderungenNachSpec } from "./kvEintraege.js";

/** Liest DIESER Browser den Schlüssel « en part » ? Im Zweifel ja (= heutiger Weg). */
export function alsTeilGelesen(key) {
  try {
    const s = typeof window !== "undefined" ? window.storage : null;
    return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(key));
  } catch { return true; }
}

const fluechtigFehler = (key) => Object.assign(new Error("Präsenz nicht gesetzt — kein Netz (flüchtig, nicht in der Warteschlange): " + key),
  { kollision: true, fluechtig: true });   // `kollision` : storage.js nimmt die Ablage aus der Schlange und meldet es der Geste

// ---------- Befund 1 : die vorgemerkten Sätze einer Fiche-Geste ----------
let vorgemerkt = null;
/** lib/lohnsaetze.js : die Sätze DIESER Geste (lohnAenderungen) und der Weg von heute (lohnZuerst), falls die Tür nicht schreibt. */
export function saetzeVormerken(key, neuWert, liste, heute) { vorgemerkt = { key, text: JSON.stringify(neuWert), liste: liste || [], heute }; }
function vormerkungNehmen(key, wert) {
  const v = vorgemerkt; vorgemerkt = null;
  return v && v.key === key && v.text === JSON.stringify(wert) ? v : null;
}
const leer = (teile) => (teile[0] && teile[0].pfad === null && teile[0].form === "liste" ? [] : {});
async function zeileMitSaetzen(key, wert, basis, spec, ent, v) {
  const heute = async () => { if (v.heute) await v.heute(); return ZEILE_BLOB; };   // der Weg von heute : Sätze zuerst, dann der Blob
  if (basis === undefined) return heute();
  const d = eintragAenderungenNachSpec(spec, JSON.stringify(basis === null ? leer(spec.teile) : basis), JSON.stringify(wert));
  if (!d) return heute();
  const { supabase } = await import("../supabase.js");
  const args = { p_liste: v.liste, p_aenderungen: d.aenderungen };
  if (ent && Array.isArray(ent.ids) && ent.ids.length) args.p_entfernen = { ids: ent.ids, grund: ent.grund ?? null };
  let antwort;
  try { antwort = await supabase.rpc("lohnsaetze_zeile_setzen", args); }
  catch (e) { if (netzFehler(e)) return ZEILE_WARTET; if (tuerFehlt(e)) return heute(); throw e; }
  const { data, error } = antwort || {};
  if (error) {
    if (netzFehler(error)) return ZEILE_WARTET;   // nichts geschrieben ; die Schlange sendet die Zeile nach, die Tabelle folgt dem KV (Spiegel)
    if (tuerFehlt(error)) return heute();
    throw Object.assign(new Error("lohnsaetze_zeile_setzen : " + (error.message || error.code)), { cause: error, code: error.code });
  }
  if (data && data.ok) return { ok: true, version: data.version, zeilen: data.zeilen || [], nachlesen: true };
  if (data && data.grund === "aus") return heute();
  const k = new Error(`Kollision: ${key} — Eintrag ${(data && data.id) || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
  k.kollision = true; k.zeilenKonflikt = { teil: (data && data.teil) || "", id: (data && data.id) || "" };
  throw k;
}

export function u3ZeilenAnmelden({ domaene, re, teile, fluechtig = false, saetze = false }) {
  const spec = { domaene, teile };
  ZEILEN_DOMAENEN.set(domaene, { domaene, re, teile });
  zeilenTuerSetzen({
    domaene,
    passt: (key) => !String(key || "").startsWith("demo:") && re.test(String(key || "")),
    an: () => zeileSchreibenAn(domaene),
    schreiben: async (key, wert, basis, ent) => {
      const v = saetze ? vormerkungNehmen(key, wert) : null;
      if (alsTeilGelesen(key)) { if (v && v.heute) await v.heute(); return ZEILE_BLOB; }
      const r = v ? await zeileMitSaetzen(key, wert, basis, spec, ent, v) : await zeileSchreiben(key, wert, basis, spec, ent);
      if (fluechtig && r === ZEILE_WARTET) throw fluechtigFehler(key);
      return r;
    },
    // r363.7.1 (Deploy LOW 1, #43 6543585902) : ohne als Basis gelesenen Stand schreibt die Tür nie (KERN v2h) ;
    // storage.js ruft dann DIES statt `schreiben` : die vorgemerkten Sätze gehen den Weg von heute (lohnZuerst :
    // lohnsatz_schreiben mit Rechten und geaendert_von) VOR dem Blob, und die Vormerkung bleibt nicht liegen.
    ...(saetze ? { ohneBasis: async (key, wert) => { const v = vormerkungNehmen(key, wert); if (v && v.heute) await v.heute(); return ZEILE_BLOB; } } : {}),
    nachsenden: (key, json, eintrag) => {
      if (fluechtig) return { ok: true, verworfen: true, nachlesen: true };   // Befund 2 : eine wartende Pastille wird verworfen, der Schlüssel neu gelesen
      if (!eintrag || typeof eintrag.zeileBasis !== "string" || alsTeilGelesen(key)) return ZEILE_BLOB;
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return zeileSchreiben(key, wert, basis, spec, null);
    },
  });
}
