// ============================================================
//  UMZUG D9 (31.10.2026, Los U9/D9 « Rest ») — JEDE DOMÄNE IHRE ZEILE.
//  Auf dem KERN K1-UMZUG-U1 (c52db4b7b, 161100–161500 : kv_zeilen_setzen, storage.js
//  zeilenTuerSetzen, lib/schreibZeile.js). Schalter je Domäne :
//  read_from["schreib_zeile.<d>"] = "ein", Standard AUS (heutiger Weg).
//
//  ① D9_KERN : die Domänen, die über die GENERISCHE Tür schreiben
//    (kv_zeilen_setzen) — dieselben Spezifikationen wie die Server-Anmeldung
//    (Migration 20261031540200, kv_zeilen_domaenen, los 'D9').
//  ② die INDEX-Tür für state:fileindex / state:chatindex (Listen von
//    Kennungen, d9_index_setzen, Migration 20261031540100), am selben Haken
//    (zeilenTuerSetzen) : jeder Schreiber (lib/files.js, chat, Kaskade,
//    Backup) schickt bei EIN nur die geänderten Kennungen.
//  ③ D9_EIGENER_SCHLUESSEL : file:/foto:/geo:/geoadr:/route: — jede
//    Entität ist schon ein eigener KV-Schlüssel ; der CAS des Schlüssels IST
//    der CAS je Zeile (Zeilen : kv_dateien_stand, geo_cache). Nichts zu bauen,
//    Beweis in der Bank. Ebenso statistik_wirtschaftregeln (ein Wert).
//  QUERSCHREIBER (Kaskade, Backup/Reset, Demo, Duplikation, Löschgeste) gehen
//  alle durch sSet → den Haken ; demo: bleibt immer beim heutigen Weg.
//  Runbook : docs/schalter/umzug-u9.md.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET } from "../storage.js";
import { ZEILEN_DOMAENEN, zeileSchreiben, zeileSchreibenAn, netzFehler } from "../schreibZeile.js";
import { ZEILE_A_DOMAENEN, zeileAWaechterBereiche } from "./zeileA.js";

export const D9_KERN = Object.freeze([
  { domaene: "dispomsgs", re: /^state:dispomsgs$/, teile: [{ teil: "", pfad: null, form: "liste" }] },
  { domaene: "baustellenfotos", re: /^state:baustellenfotos$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "dateien_status", re: /^state:dateien_status$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "dateien_archiv", re: /^state:dateien_archiv$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "dokumentation_regeln", re: /^state:dokumentation_regeln$/, teile: [{ teil: "schwellen", pfad: "schwellen", form: "wert" }] },
  { domaene: "kundenkataloge", re: /^state:kundenkataloge$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "qm_freigaben", re: /^state:qm_freigaben$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "nachfassen", re: /^state:nachfassen$/, teile: [{ teil: "eintraege", pfad: "eintraege", form: "objekt" }] },
  { domaene: "anschlag_lesungen", re: /^state:anschlag_lesungen$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "brett", re: /^state:brett$/, teile: [{ teil: "", pfad: null, form: "liste" }] },
  { domaene: "brettack", re: /^state:brettack$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "ketten", re: /^state:ketten$/, teile: [{ teil: "", pfad: null, form: "liste" }] },
  { domaene: "lehren", re: /^state:lehren$/, teile: [{ teil: "", pfad: null, form: "liste" }] },
  { domaene: "steuerfaelle", re: /^state:steuerfaelle$/, teile: [{ teil: "faeden", pfad: "faeden", form: "objekt" }] },
  { domaene: "distanzmatrix", re: /^state:distanzmatrix$/, teile: [{ teil: "eintraege", pfad: "eintraege", form: "objekt" }] },
  { domaene: "aufgabenerinnerung", re: /^state:aufgabenerinnerung$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "aufgabenerinnerung_zurueck", re: /^state:aufgabenerinnerung-zurueck$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "bueroabschluss", re: /^state:bueroabschluss$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "buerokonfig", re: /^state:buerokonfig$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "monatsabschluss", re: /^state:monatsabschluss$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "showroom", re: /^state:showroom$/, teile: [{ teil: "", pfad: null, form: "liste" }] },
  { domaene: "abschluss", re: /^state:abschluss$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { domaene: "app_ui", re: /^app:ui$/, teile: [{ teil: "lang", pfad: "lang", form: "wert" }, { teil: "standard", pfad: "standard", form: "wert" }] },
  { domaene: "erloeszuordnung", re: /^state:erloeszuordnung$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
]);

export const D9_INDEX = Object.freeze({ "state:fileindex": "fileindex", "state:chatindex": "chatindex" });

export const D9_EIGENER_SCHLUESSEL = Object.freeze([
  { domaene: "file", praefix: "file:", tabelle: "kv_dateien_stand" },
  { domaene: "foto", praefix: "foto:", tabelle: "kv_dateien_stand" },
  { domaene: "geo", praefix: "geo:", tabelle: "geo_cache" },
  { domaene: "geoadr", praefix: "geoadr:", tabelle: "geo_cache" },
  { domaene: "route", praefix: "route:", tabelle: "geo_cache" },
  { domaene: "statistik_wirtschaftregeln", schluessel: "state:statistik_wirtschaftregeln", tabelle: "statistik_kv_eintraege" },
]);

/** Offen (Runbook) : bis 01.11. dokumentkatalog, baustellenfotos_papierkorb (zusammengesetzte Kennung).
 *  K1-BAU-ZEILE-A : der KERN liest `id` der Spezifikation (v2b, kv_zeilen_eid) — beide sind jetzt am KERN
 *  (ZEILE_A_DOMAENEN, gruppe "offen"). Nichts bleibt offen. */
export const D9_OFFEN = Object.freeze([]);

// WRITE-SKEW — bis 01.11. blieben hier 17 Domänen BLOB (Lösung a). K1-BAU-ZEILE-A (Inhaber-Weisung 01.11.
// ~01:55 Paris : « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block ») :
// alle 17 schreiben bei EIN je Zeile über den KERN ; die Regel über mehrere Einträge hält eine WÄCHTER-ZEILE
// je Bereich (KERN v2i, Migration 20261101565000 ; Bereiche in ./zeileA.js). Keine Domäne bleibt BLOB.
export const D9_BLOB_WRITE_SKEW = Object.freeze([]);
export { ZEILE_A_DOMAENEN, ZEILE_A_SCHON_AM_KERN, zeileAWaechterBereiche, zeileAServerSpec } from "./zeileA.js";

const kennung = (z) => (z && typeof z === "object" ? String(z.id || "") : String(z == null ? "" : z));

/** Die Änderungen je Kennung zwischen zwei Index-Listen ; null = nicht je
 *  Kennung ausdrückbar (keine Liste ; ein neuer Eintrag in Objekt-Form ; eine
 *  Reihenfolge, die der Server aus den Änderungen nicht genauso bauen würde)
 *  → der Aufrufer nimmt den heutigen Weg (ganzer Wert), nie still verworfen.
 *  `dazu` trägt `pos` (Stelle in der Zielliste) und KEIN `erwartet` : eine
 *  Kennung, die schon da ist (Server-Schreiber trg_97_chatindex_folgen), ist
 *  kein Konflikt. `weg` trägt `erwartet: true` (CAS je Kennung). */
export function indexAenderungen(basis, neu) {
  if (!Array.isArray(basis) || !Array.isArray(neu)) return null;
  const b = basis.map(kennung), n = neu.map(kennung);
  if (n.some((x) => !x) || new Set(n).size !== n.length) return null;
  const bs = new Set(b), ns = new Set(n);
  const ops = [];
  for (const id of new Set(b)) if (id && !ns.has(id)) ops.push({ op: "weg", id, erwartet: true });
  n.forEach((id, pos) => { if (!bs.has(id)) { if (typeof neu[pos] !== "string") ops.push(null); else ops.push({ op: "dazu", id, pos }); } });
  if (ops.includes(null)) return null;
  // dieselbe Rechnung wie der Server (d9_index_setzen ② ③) : ergibt sie genau `neu` ?
  let sim = b.filter((id) => ns.has(id));
  for (const o of ops.filter((x) => x.op === "dazu").sort((x, y) => x.pos - y.pos)) {
    if (sim.includes(o.id)) continue;
    const p = Math.min(o.pos, sim.length); sim = [...sim.slice(0, p), o.id, ...sim.slice(p)];
  }
  if (sim.length !== n.length || sim.some((id, i) => id !== n[i])) return null;   // Reihenfolge allein geändert : der ganze Wert
  return ops;
}

/** Die Index-Tür (am KERN-Haken). */
export async function indexSchreiben(key, wert, basis) {
  if (basis === undefined) return ZEILE_BLOB;   // nichts gelesen : der heutige Weg (wie der KERN)
  const ops = indexAenderungen(basis === null ? [] : basis, wert);
  if (!ops || ops.length > 200) return ZEILE_BLOB;
  if (!ops.length) return { ok: true, nachlesen: true };
  const { supabase } = await import("../../supabase.js");
  let antwort;
  try { antwort = await supabase.rpc("d9_index_setzen", { p_key: key, p_ops: ops }); }
  catch (e) { if (netzFehler(e)) return ZEILE_WARTET; throw e; }
  const { data, error, status } = antwort || {};
  if (error) {
    if (netzFehler(error)) return ZEILE_WARTET;
    if (error.code === "PGRST202" || error.code === "42883" || status === 404) return ZEILE_BLOB;   // Tür nicht eingespielt
    throw Object.assign(new Error("d9_index_setzen : " + (error.message || error.code)), { cause: error, code: error.code });
  }
  if (data && data.ok) return { ok: true, version: data.version, zeilen: data.zeilen || [], nachlesen: true };
  if (data && data.grund === "konflikt") {
    const k = new Error(`Kollision: ${key} — Kennung ${data.id || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
    k.kollision = true; k.zeilenKonflikt = { teil: "", id: data.id || "" };
    throw k;
  }
  return ZEILE_BLOB;   // aus (nur hier umgelegt) / refus / unlesbar : der heutige Weg, der den Refus nennt wie bisher
}

/** Hat DIESES Konto den Schlüssel « en part » gelesen (Eigen-Weg, lib/kvEigen.js) ?
 *  Dann NIE eine Tür : der Mitarbeiter-Teil geht den Eigen-Weg wie heute (sonst
 *  42501 bei EIN). Gleiche Wache wie D5 (d5Zeilen.js). */
export const alsTeilGelesen = (key) => {
  try { const st = typeof window !== "undefined" && window.storage; return !!(st && typeof st.alsTeilGelesen === "function" && st.alsTeilGelesen(key)); }
  catch { return false; }
};

let waechterAn = true;
/** NUR Bank (Mutationsprobe) : ohne Wächter-Zeilen schreiben — beweist den Write-Skew. */
export function _waechterFuerBank(an) { waechterAn = !!an; }
/** Die Tür einer ZEILE-A-Domäne : die Änderungen je Eintrag wie der KERN, dazu je berührtem Bereich die
 *  Wächter-Zeile ({ teil: "*waechter", id }) und die Prüfung « keine Schreibung an der Tür vorbei » (*blob). */
export function zeileASchreiben(d, spec, key, wert, basis, ent, pruefen) {
  if (basis === undefined || !d.waechter) return zeileSchreiben(key, wert, basis, spec, ent, pruefen);
  const bereiche = waechterAn ? zeileAWaechterBereiche(d, basis, wert) : [];
  if (!bereiche.length) return zeileSchreiben(key, wert, basis, spec, ent, pruefen);
  const p = [...(Array.isArray(pruefen) ? pruefen.filter((x) => x && x.teil !== "*waechter") : []), ...bereiche.map((b) => ({ teil: "*waechter", id: b }))];
  return zeileSchreiben(key, wert, basis, spec, ent, p);
}

let angemeldet = false;
/** Meldet alle D9-Domänen am KERN an (einmal ; main.jsx). Wie
 *  zeilenDomaeneAnmelden, plus die Teil-Wache (alsTeilGelesen). */
export function d9Anmelden() {
  if (angemeldet) return;
  angemeldet = true;
  for (const d of D9_KERN) {
    const spec = { domaene: d.domaene, teile: d.teile };
    ZEILEN_DOMAENEN.set(d.domaene, { domaene: d.domaene, re: d.re, teile: d.teile });
    zeilenTuerSetzen({
      domaene: d.domaene,
      passt: (key) => !String(key || "").startsWith("demo:") && d.re.test(String(key || "")) && !alsTeilGelesen(key),
      an: () => zeileSchreibenAn(d.domaene),
      schreiben: (key, wert, basis) => zeileSchreiben(key, wert, basis, spec),
    });
  }
  // K1-BAU-ZEILE-A : die letzten Blob-Domänen (17 Write-Skew, 2 offen, W4-Spiegel), mit Wächter-Zeilen
  for (const d of ZEILE_A_DOMAENEN) {
    const spec = { domaene: d.domaene, teile: d.teile };
    ZEILEN_DOMAENEN.set(d.domaene, { domaene: d.domaene, re: d.re, teile: d.teile });
    zeilenTuerSetzen({
      domaene: d.domaene,
      passt: (key) => !String(key || "").startsWith("demo:") && d.re.test(String(key || "")) && !alsTeilGelesen(key),
      an: () => zeileSchreibenAn(d.domaene),
      schreiben: (key, wert, basis, ent, pruefen) => zeileASchreiben(d, spec, key, wert, basis, ent, pruefen),
      nachsenden: (key, json, eintrag) => {   // wie der KERN (v2 D5 e) : die Attente geht als Zeilen nach, MIT ihren Wächtern
        if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
        let wert, basis;
        try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
        return zeileASchreiben(d, spec, key, wert, basis, eintrag.entfernen || null, eintrag.zeilePruefen || null);
      },
    });
  }
  for (const [key, domaene] of Object.entries(D9_INDEX)) {
    zeilenTuerSetzen({
      domaene,
      passt: (k) => k === key && !alsTeilGelesen(k),
      an: () => zeileSchreibenAn(domaene),
      schreiben: (k, wert, basis) => indexSchreiben(k, wert, basis),
    });
  }
}
d9Anmelden();
