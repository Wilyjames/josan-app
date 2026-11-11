// ============================================================
//  K1-UMZUG-D6 (U6, 31.10.2026) — DIE ANMELDUNG DER D6-DOMÄNEN AM KERN
//  (066f9191b, lib/schreibZeile.js + storage.js zeilenTuerSetzen).
//
//  Seiteneffekt beim Import (main.jsx) : 14 Domänen an der generischen Tür
//  kv_zeilen_setzen (KERN zeileSchreiben, zeilenTuerSetzen), plan:index über
//  seine eigene Tür plan_index_setzen (Liste von Texten, keine Form des
//  KERNS ; Muster : eventlog in U1). Danach gilt NUR bei
//  read_from["schreib_zeile.<domaene>"] = "ein" (Standard AUS) : jede
//  Schreibstelle, die über sSet geht — Repositories, App.jsx
//  (spiegelSchreiben), Kaskade, Backup/Reset, Demo, Nachsenden der Schlange —
//  schreibt die Zeile, nicht den Blob. Schalter AUS : nichts ändert sich.
// ============================================================
import { zeileSchreibenAn, zeileSchreiben, netzFehler } from "../schreibZeile.js";
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET } from "../storage.js";
import { D6_ZIELE, planIndexAenderung, D6_POSITIONS_SCHLUESSEL, positionsGeste, positionsUmbauLaeuft, D6_WERT_INDEX_SCHLUESSEL, schichtIndexGeburt } from "./d6Ziele.js";

// Ein Schlüssel, den DIESES Konto « en part » gelesen hat (Mitarbeiter :
// state:msgs, state:anwesen, state:psaq, state:zeitbefunde — lib/kvEigen.js
// EIGEN_SCHLUESSEL), geht NIE durch die Tür : er schreibt über
// app_state_eigen_schreiben, wie heute (Review R14 #43 6542491639 ; Muster D5,
// lib/umzug/d5Zeilen.js). Die Tür würde die ganze Zeile mit den Rechten des
// MA sperren (RLS : unsichtbar → 42501), nichts würde geschrieben.
export const alsTeilGelesen = (key) => {
  try { const st = typeof window !== "undefined" && window.storage; return !!(st && typeof st.alsTeilGelesen === "function" && st.alsTeilGelesen(key)); }
  catch { return false; }
};

// state:zeitbefunde steht unter der Listen-Wache (trg_19, 20261030290000) : ein
// Entfernen gilt dort nur, wenn die Lösch-Geste es ANKÜNDIGT
// (app_state_setzen_mit_entfernen setzt josan.eintraege_entfernen). Die Tür
// des KERNS kündigt seit v2 (⑦, p_entfernen) an, was die Geste ankündigt
// (`ent`, aus sSet … { entfernen }). Ein Entfernen OHNE Ankündigung nimmt den
// heutigen Weg (der Server verweigert es dort wie heute) ; ein angekündigtes
// Entfernen und jede andere Geste die Zeile.
export const D6_LISTEN_WACHE = Object.freeze(["state:zeitbefunde"]);
export function entferntEintraege(basis, wert, ent = null) {
  if (!basis || typeof basis !== "object" || Array.isArray(basis)) return false;
  if (!wert || typeof wert !== "object" || Array.isArray(wert)) return true;
  const angekuendigt = new Set(ent && Array.isArray(ent.ids) ? ent.ids.map(String) : []);
  return Object.keys(basis).some((k) => !Object.prototype.hasOwnProperty.call(wert, k) && !angekuendigt.has(k));
}

// WRITE-SKEW (Pflicht-Nachtrag Review U5) : state:warueck — « derselbe Rückruf
// wird nicht zweimal erfasst » (repository.js erfassen : gleiche id ODER gleiche
// clientRequestId → der vorhandene Eintrag) ist eine Eindeutigkeit über ein
// Nicht-id-Feld. Je Zeile würden zwei gleichzeitige Erfassungen (zwei neue ids)
// beide durchgehen. Lösung (a) : eine Geste, die einen Eintrag GEBIERT, nimmt
// den heutigen Weg (CAS des ganzen Schlüssels) ; Statuswechsel an einem
// vorhandenen Eintrag (validieren / verwerfen / zurücknehmen) gehen je Zeile.
export function neueEintraege(basis, wert) {
  if (!Array.isArray(wert)) return false;
  // 11.11.2026 (l-revue-d, candidate 3) : clé jamais écrite (base null/absente) — toute entrée
  // EST une naissance ; zeileSchreiben lirait cette base comme vide et passerait ligne par ligne.
  if (!Array.isArray(basis)) return wert.length > 0;
  const da = new Set(basis.map((e) => e && e.id));
  return wert.some((e) => !e || !da.has(e.id));
}
// R8 (Auflage A5) : positionsindizierte Schlüssel (d6Ziele.js positionsGeste) —
// Geburt, ABA-Änderung und die Verschiebung der Baustellen-Löschkaskade nehmen
// den heutigen Weg ; jede andere Änderung die Zeile.
const positionsWeg = (basis, wert) => positionsUmbauLaeuft() || positionsGeste(basis, wert);
// R9 (Auflage A6) : Kasten-Index im WERT (conf2, durchfuehrung) — ein neuer
// Index in einem Eintrag und jede Umnummerierung nehmen den heutigen Weg.
const wertIndexWeg = (basis, wert) => positionsUmbauLaeuft() || schichtIndexGeburt(basis, wert);
// je Schlüssel : welche Geste den heutigen Weg nimmt (sonst die Zeile)
export const D6_BLOB_GESTEN = Object.freeze({
  "state:zeitbefunde": entferntEintraege,   // Listen-Wache (Ankündigung)
  "state:warueck": neueEintraege,           // Write-Skew clientRequestId
  ...Object.fromEntries(D6_POSITIONS_SCHLUESSEL.map((k) => [k, positionsWeg])),   // Write-Skew R8 : Index des Kastens im Schlüssel
  ...Object.fromEntries(D6_WERT_INDEX_SCHLUESSEL.map((k) => [k, wertIndexWeg])),   // Write-Skew R9 : Index des Kastens im Wert
});

// Die 14 Domänen der generischen Tür (kv_zeilen_setzen) : wie zeilenDomaeneAnmelden,
// plus die Wache « en part » und die Gesten des heutigen Wegs.
for (const [key, z] of Object.entries(D6_ZIELE)) {
  if (!z.form) continue;
  const spec = { domaene: z.domaene, teile: [{ teil: "", pfad: null, form: z.form }] };
  const blob = D6_BLOB_GESTEN[key] || null;
  zeilenTuerSetzen({
    domaene: z.domaene,
    passt: (k) => String(k || "") === key && !alsTeilGelesen(k),
    an: () => zeileSchreibenAn(z.domaene),
    schreiben: (k, wert, basis, ent, pruefen) => (blob && blob(basis, wert, ent) ? ZEILE_BLOB : zeileSchreiben(k, wert, basis, spec, ent, pruefen)),   // KERN v2e : Prüfzeilen durchreichen
    // KERN v2 (D5 e) : eine offline an der Tür gehangene Geste geht als ZEILE nach, gegen ihre Basis von
    // vor der Unterbrechung ; dieselben Gesten des heutigen Wegs (R2, R8, R9, Listen-Wache) bleiben Blob.
    nachsenden: (k, json, eintrag) => {
      if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      const ent = eintrag.entfernen || null;   // KERN v2c ② : die Ankündigung wartet mit dem Wert
      return blob && blob(basis, wert, ent) ? ZEILE_BLOB : zeileSchreiben(k, wert, basis, spec, ent, eintrag.zeilePruefen || null);
    },
  });
}

/** Die Tür von plan:index (Migration 20261031510000 ⑦). */
async function planIndexRpc(key, d) {
  const { supabase } = await import("../../supabase.js");
  let antwort;
  try { antwort = await supabase.rpc("plan_index_setzen", { p_hinzu_j: d.hinzu, p_weg_j: d.weg }); }
  catch (e) { if (netzFehler(e)) return ZEILE_WARTET; throw e; }
  const { data, error } = antwort || {};
  if (error) {
    if (netzFehler(error)) return ZEILE_WARTET;
    if (error.code === "PGRST202" || error.code === "42883") return ZEILE_BLOB;   // Tür noch nicht eingespielt : der heutige Weg
    throw Object.assign(new Error("plan_index_setzen : " + (error.message || error.code)), { cause: error, code: error.code });
  }
  if (data && data.ok) return { ok: true, version: data.version, nachlesen: true };
  if (data && data.grund === "aus") return ZEILE_BLOB;
  const k = new Error(`Kollision: ${key} — Woche ${(data && data.id) || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
  k.kollision = true; k.zeilenKonflikt = { teil: "", id: (data && data.id) || "" };
  throw k;
}

// Die Schlange : hängt eine Geste offline an der Tür (ZEILE_WARTET), merkt sich
// die Tür die BASIS dieser Geste (die erste, solange nichts gesendet ist ;
// localStorage, überlebt das Neuladen). Nur dann bietet sie `nachsenden` an :
// die wartende Fassung geht als Wochen-Tags nach, nicht als Blob (der Blob
// würde die Wochen eines anderen Geräts überschreiben). Ohne gemerkte Basis :
// der heutige Weg der Schlange, unverändert.
const BASIS_LS = "josan:d6:plan_index_basis";
const basisLesen = () => { try { const t = globalThis.localStorage && globalThis.localStorage.getItem(BASIS_LS); return t ? JSON.parse(t) : undefined; } catch { return undefined; } };
const basisSetzen = (b) => { try { if (!globalThis.localStorage) return; if (b === undefined) globalThis.localStorage.removeItem(BASIS_LS); else globalThis.localStorage.setItem(BASIS_LS, JSON.stringify(b)); } catch { /* ohne Gedächtnis : der heutige Weg */ } };

export async function planIndexSchreiben(key, wert, basis) {
  if (basis === undefined || basis === null) return ZEILE_BLOB;
  const gemerkt = basisLesen();
  const b = gemerkt !== undefined ? gemerkt : basis;   // eine wartende Geste : die neue rechnet gegen DIESELBE Basis
  const d = planIndexAenderung(b, wert);
  if (!d) return ZEILE_BLOB;
  const r = await planIndexRpc(key, d);
  if (r === ZEILE_WARTET) { if (gemerkt === undefined) basisSetzen(b); anmelden(); }
  else if (r !== ZEILE_BLOB && gemerkt !== undefined) { basisSetzen(undefined); anmelden(); }
  return r;
}

export async function planIndexNachsenden(key, json) {
  const b = basisLesen();
  const d = b === undefined ? null : planIndexAenderung(b, JSON.parse(json));
  if (d) {
    const r = await planIndexRpc(key, d).catch((e) => { if (e && e.kollision) { basisSetzen(undefined); anmelden(); } throw e; });
    if (r === ZEILE_WARTET) throw new TypeError("Failed to fetch");   // noch offline : bleibt in der Schlange
    if (r === ZEILE_BLOB) { basisSetzen(undefined); anmelden(); throw new Error("plan_index : Tür aus — nächster Lauf über den heutigen Weg"); }
  }
  basisSetzen(undefined); anmelden();
}

function anmelden() {
  const tuer = {
    domaene: "plan_index",
    passt: (key) => String(key || "") === "plan:index" && !alsTeilGelesen(key),
    an: () => zeileSchreibenAn("plan_index"),
    schreiben: planIndexSchreiben,
  };
  if (basisLesen() !== undefined) tuer.nachsenden = planIndexNachsenden;
  zeilenTuerSetzen(tuer);
}
anmelden();
