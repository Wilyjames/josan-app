// ============================================================
//  LOT D · FELD-MERGE (11.11.2026) — der Client, vor UND nach der Migration.
//   ① Schalter AUS (Standard) : GENAU der heutige Aufruf (kv_zeilen_setzen, dieselben Argumente), nichts sonst
//   ② EIN : die neue Tür ; fehlt sie (PGRST202 / 42883, Code vor der Migration) → dieselben Argumente an die
//     heutige Tür, und die Frage wird in dieser Sitzung nicht wiederholt
//   ③ Antwort « sensibel » → eine Kollision mit dem Feld, dem aktuellen Wert und einem klaren deutschen Satz ;
//     sie wird NICHT still wiederholt (storage.js mitWiederholung), eine gewöhnliche Kollision schon (wie heute)
//   ④ Antwort « fusion » → ok, nachlesen, die Basis bleibt das GESENDETE ; ein Ereignis für den Bildschirm
//   ⑤ der leise Hinweis der anderen Person : gelesen, quittiert ; vor der Migration : keiner
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

let rufe, antworten;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name]; return typeof a === "function" ? a(args) : a; } } }));

import * as flag from "../../data/backendFlag.js";
import { zeileSchreiben } from "../../lib/schreibZeile.js";
import { ZEILE_BLOB, sSeriell } from "../../lib/storage.js";
import { feldMergeRpc, feldMergeAn, feldMergeHinweise, _feldMergeZuruecksetzen, FELD_MERGE_EREIGNIS } from "../../lib/feldMerge.js";

const SPEC = { domaene: "lotd", teile: [{ teil: "", pfad: null, form: "liste" }] };
const KEY = "state:lotdprobe";
const BASIS = [{ id: "e1", ort: "Gleis 4", stunden: 8 }];
const WERT = [{ id: "e1", ort: "Gleis 5", stunden: 8 }];
const FEHLT = { data: null, error: { code: "PGRST202", message: "Could not find the function public.kv_zeilen_setzen_felder" } };
const OK = { data: { ok: true, version: 7, zeilen: [] }, error: null };

beforeEach(() => { rufe = []; antworten = { kv_zeilen_setzen: OK, kv_zeilen_setzen_felder: OK }; _feldMergeZuruecksetzen(); flag._readFromFuerBank(null); });
afterEach(() => { flag._readFromFuerBank(null); vi.unstubAllGlobals(); });

describe("① Schalter AUS : der heutige Aufruf, Zeichen für Zeichen", () => {
  it("kein Schalter, oder nur schreib_zeile : kv_zeilen_setzen mit denselben Argumenten, ein einziger Aufruf", async () => {
    for (const karte of [null, { "schreib_zeile.lotd": "ein" }, { "schreib_zeile.lotd": "ein", "feld_merge.lotd": "aus" }, { "feld_merge.andere": "ein" }]) {
      rufe = []; flag._readFromFuerBank(karte);
      expect(feldMergeAn("lotd")).toBe(false);
      const r = await zeileSchreiben(KEY, WERT, BASIS, SPEC);
      expect(r).toEqual({ ok: true, version: 7, zeilen: [], nachlesen: true });
      expect(rufe).toEqual([["kv_zeilen_setzen", { p_key: KEY, p_aenderungen: [{ teil: "", id: "e1", alt: BASIS[0], neu: JSON.stringify(WERT[0]) }] }]]);
    }
  });
  it("AUS : die Kollision der Tür bleibt der heutige Satz, ohne feldSensibel", async () => {
    antworten.kv_zeilen_setzen = { data: { ok: false, grund: "konflikt", teil: "", id: "e1" }, error: null };
    const e = await zeileSchreiben(KEY, WERT, BASIS, SPEC).catch((x) => x);
    expect(e.message).toBe(`Kollision: ${KEY} — Eintrag e1 wurde inzwischen geändert, nichts wurde überschrieben`);
    expect(e.kollision).toBe(true); expect(e.feldSensibel).toBeUndefined();
    expect(e.zeilenKonflikt).toEqual({ teil: "", id: "e1" });
  });
});

describe("② EIN : die neue Tür, mit Rückfall vor der Migration", () => {
  beforeEach(() => flag._readFromFuerBank({ "schreib_zeile.lotd": "ein", "feld_merge.lotd": "ein" }));
  it("nach der Migration : nur kv_zeilen_setzen_felder, dieselben Argumente", async () => {
    await zeileSchreiben(KEY, WERT, BASIS, SPEC);
    expect(rufe.map((r) => r[0])).toEqual(["kv_zeilen_setzen_felder"]);
    expect(rufe[0][1]).toEqual({ p_key: KEY, p_aenderungen: [{ teil: "", id: "e1", alt: BASIS[0], neu: JSON.stringify(WERT[0]) }] });
  });
  it("vor der Migration (PGRST202, als Antwort oder als Wurf ; 42883) : die heutige Tür mit denselben Argumenten, danach ohne erneute Frage", async () => {
    for (const fehlt of [FEHLT, { data: null, error: { code: "42883", message: "function does not exist" } }, () => { throw Object.assign(new Error("fehlt"), { code: "PGRST202" }); }]) {
      rufe = []; _feldMergeZuruecksetzen(); antworten.kv_zeilen_setzen_felder = fehlt;
      const r = await zeileSchreiben(KEY, WERT, BASIS, SPEC);
      expect(r.ok).toBe(true);
      expect(rufe.map((x) => x[0])).toEqual(["kv_zeilen_setzen_felder", "kv_zeilen_setzen"]);
      expect(rufe[1][1]).toEqual(rufe[0][1]);
      await zeileSchreiben(KEY, WERT, BASIS, SPEC);
      expect(rufe.map((x) => x[0])).toEqual(["kv_zeilen_setzen_felder", "kv_zeilen_setzen", "kv_zeilen_setzen"]);
    }
  });
  it("ein anderer Fehler der neuen Tür ist KEIN Rückfall ; Server sagt « aus » → der heutige Blob-Weg", async () => {
    antworten.kv_zeilen_setzen_felder = { data: null, error: { code: "42501", message: "verweigert" } };
    await expect(zeileSchreiben(KEY, WERT, BASIS, SPEC)).rejects.toMatchObject({ code: "42501" });
    expect(rufe.map((x) => x[0])).toEqual(["kv_zeilen_setzen_felder"]);
    antworten.kv_zeilen_setzen_felder = { data: { ok: false, grund: "aus" }, error: null };
    expect(await zeileSchreiben(KEY, WERT, BASIS, SPEC)).toBe(ZEILE_BLOB);
  });
  it("feldMergeRpc ohne Domäne : die heutige Tür", async () => {
    await feldMergeRpc({ rpc: async (n) => { rufe.push([n]); return OK; } }, undefined, {});
    expect(rufe).toEqual([["kv_zeilen_setzen"]]);
  });
});

describe("③ dasselbe sensible Feld : abgelehnt, klar gesagt, nicht still wiederholt", () => {
  beforeEach(() => flag._readFromFuerBank({ "schreib_zeile.lotd": "ein", "feld_merge.lotd": "ein" }));
  const SENSIBEL = { data: { ok: false, grund: "konflikt", teil: "", id: "e1", feld: "stunden", sensibel: true, aktuell: JSON.stringify({ id: "e1", ort: "Gleis 4", stunden: 9 }) }, error: null };
  it("der Fehler nennt das Feld, trägt den aktuellen Wert und meldet sich dem Bildschirm", async () => {
    const ereignisse = [];
    vi.stubGlobal("window", { dispatchEvent: (e) => { ereignisse.push(e); return true; } });
    vi.stubGlobal("CustomEvent", class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } });
    antworten.kv_zeilen_setzen_felder = SENSIBEL;
    const e = await zeileSchreiben(KEY, [{ id: "e1", ort: "Gleis 4", stunden: 7 }], BASIS, SPEC).catch((x) => x);
    expect(e.kollision).toBe(true); expect(e.feldSensibel).toBe(true);
    expect(e.message).toBe(`Kollision: ${KEY} — das Feld „stunden“ wurde gerade von jemand anderem geändert. Deine Änderung wurde NICHT gespeichert, der aktuelle Wert wird geladen.`);
    expect(e.feldKonflikt).toEqual({ teil: "", id: "e1", feld: "stunden", sensibel: true, aktuell: { id: "e1", ort: "Gleis 4", stunden: 9 } });
    expect(ereignisse.map((x) => [x.type, x.detail.art, x.detail.feld])).toEqual([[FELD_MERGE_EREIGNIS, "abgelehnt", "stunden"]]);
  });
  it("mitWiederholung : die sensible Ablehnung läuft EINMAL ; eine gewöhnliche Kollision wird wie heute wiederholt", async () => {
    let n = 0;
    const sensibel = Object.assign(new Error("Kollision: x"), { kollision: true, feldSensibel: true });
    await expect(sSeriell("state:lotd-a", async () => { n++; throw sensibel; })).rejects.toBe(sensibel);
    expect(n).toBe(1);
    let m = 0;
    await expect(sSeriell("state:lotd-b", async () => { if (m++ < 2) throw Object.assign(new Error("Kollision: y"), { kollision: true }); return "ok"; })).resolves.toBe("ok");
    expect(m).toBe(3);
  });
});

describe("④ der Server hat zusammengeführt", () => {
  it("ok + nachlesen ; KEINE neue Basis (das Gesendete bleibt die Basis : fremde Felder gehören nie dazu) ; Ereignis", async () => {
    flag._readFromFuerBank({ "schreib_zeile.lotd": "ein", "feld_merge.lotd": "ein" });
    const ereignisse = [];
    vi.stubGlobal("window", { dispatchEvent: (e) => { ereignisse.push(e); return true; } });
    vi.stubGlobal("CustomEvent", class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } });
    const fusion = [{ teil: "", id: "e1", hinweise: ["ort"], daten: JSON.stringify({ id: "e1", ort: "Gleis 5", stunden: 9 }) }];
    antworten.kv_zeilen_setzen_felder = { data: { ok: true, version: 8, zeilen: [], fusion }, error: null };
    const r = await zeileSchreiben(KEY, WERT, BASIS, SPEC);
    expect(r).toEqual({ ok: true, version: 8, zeilen: [], nachlesen: true, fusion });
    expect("basis" in r).toBe(false);
    expect(ereignisse[0].detail).toEqual({ art: "zusammengefuehrt", key: KEY, eintraege: [{ teil: "", id: "e1", ueberschrieben: ["ort"] }] });
  });
});

describe("⑤ der leise Hinweis", () => {
  it("liest die eigenen Hinweise, quittiert bis zur höchsten Nummer, gibt den deutschen Satz", async () => {
    const sb = { rpc: async (n, a) => { rufe.push([n, a]); return n === "kv_feld_merge_hinweise_lesen" ? { data: [{ id: 3, schluessel: KEY, teil: "", eintrag: "e1", feld: "ort", am: "x" }, { id: 5, schluessel: KEY, teil: "", eintrag: "e2", feld: "kontakt", am: "y" }], error: null } : { data: 2, error: null }; } };
    const h = await feldMergeHinweise(sb);
    expect(h.map((x) => x.text)).toEqual(["Hinweis: Das Feld „ort“ wurde gleichzeitig von jemand anderem geändert — der neuere Wert gilt.", "Hinweis: Das Feld „kontakt“ wurde gleichzeitig von jemand anderem geändert — der neuere Wert gilt."]);
    expect(rufe).toEqual([["kv_feld_merge_hinweise_lesen", { p_seit: null }], ["kv_feld_merge_hinweise_gesehen", { p_bis: 5 }]]);
  });
  it("vor der Migration, ohne Netz, ohne Hinweise : leer, kein Wurf, keine Quittung", async () => {
    expect(await feldMergeHinweise({ rpc: async () => FEHLT })).toEqual([]);
    expect(await feldMergeHinweise({ rpc: async () => { throw new TypeError("Failed to fetch"); } })).toEqual([]);
    expect(await feldMergeHinweise({ rpc: async (n) => { rufe.push(n); return { data: [], error: null }; } })).toEqual([]);
    expect(rufe).toEqual(["kv_feld_merge_hinweise_lesen"]);
  });
});
