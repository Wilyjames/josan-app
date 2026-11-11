// l-revue-b (11.11.2026) · revue de src/lib/fileindex.js et src/lib/kaskade-journal.js.
//  ① Datei-Integrität (SystemLupe) : une lecture tombée de `file:b` donnait
//    « 1 Zeile(n) ohne Datei » (ligne morte inventée) ; une lecture tombée de
//    l'INDEX donnait « 0 Dateien, Index stimmt » avec la coche verte.
//  ② Journal des cascades : une lecture tombée du journal (repli `[]`) puis une
//    écriture remplaçait le journal du serveur — l'intention ouverte d'une
//    suppression interrompue disparaissait, plus jamais signalée.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { fileindexZeilenPruefen } from "../../lib/fileindex.js";
import { absichtSchreiben as kaskadeOeffnen, KASKADE_JOURNAL_KEY } from "../../lib/kaskade-journal.js";
import { _leseFehlerVergessen } from "../../lib/leseFehler.js";

let echt, store, faellt, lauf = 0;
const D = (n) => JSON.stringify({ name: n, type: "application/pdf", data: "data:application/pdf;base64,QUJD" });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen(); setDemo(false);
  const v = (++lauf) * 100;
  store = new Map([
    ["state:fileindex", { value: JSON.stringify(["a", "b"]), version: v }],
    ["file:a", { value: D("a.pdf"), version: v }], ["file:b", { value: D("b.pdf"), version: v }],
    [KASKADE_JOURNAL_KEY, { value: JSON.stringify([{ id: "baustelle_loeschen:koln-hbf", art: "baustelle_loeschen", ziele: ["koln-hbf"], offen: true, begonnenAm: "2026-11-10T08:00:00.000Z", schritte: [] }]), version: v }],
  ]);
  faellt = new Set();
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage;
  globalThis.window.storage = {
    async get(k) { if (faellt.has(k)) throw new TypeError("Failed to fetch"); const r = store.get(k); return r ? { key: k, value: r.value, version: r.version } : null; },
    async set(k, json, erw) { const alt = store.get(k); if (erw && erw.v != null && alt && alt.version !== erw.v) return { ok: false, grund: "kollision" }; const nv = (alt ? alt.version : 0) + 1; store.set(k, { value: json, version: nv }); return { ok: true, version: nv }; },
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); });

describe("① Datei-Integrität : une lecture tombée n'est pas une ligne morte", () => {
  it("`file:b` illisible : pas de « Zeile ohne Datei », pas de « stimmt », le fait est dit", async () => {
    faellt.add("file:b");
    const r = await fileindexZeilenPruefen();
    expect(r.zeilenOhneDatei).not.toContain("b");
    expect(r.nichtLesbar).toEqual(["b"]);
    expect(r.stimmt).not.toBe(true);
    expect(r.text).toMatch(/nicht lesbar/);
  });
  it("l'index illisible : « nicht geprüft », jamais « Index stimmt »", async () => {
    faellt.add("state:fileindex");
    const r = await fileindexZeilenPruefen();
    expect(r.stimmt).not.toBe(true);
    expect(r.ungeprueft).toBe(true);
    expect(r.text).not.toMatch(/stimmt/);
  });
  it("témoin : tout lisible → « 2 Dateien, Index stimmt »", async () => {
    const r = await fileindexZeilenPruefen();
    expect(r.stimmt).toBe(true);
    expect(r.text).toBe("2 Dateien, Index stimmt");
    expect(r.nichtLesbar).toEqual([]);
  });
});

describe("② le journal des cascades n'est pas réécrit sur une lecture tombée", () => {
  it("l'intention ouverte du serveur reste", async () => {
    faellt.add(KASKADE_JOURNAL_KEY);
    await kaskadeOeffnen({ art: "ma_loeschen", ziele: ["ali"] }).catch(() => {});
    const amServer = JSON.parse(store.get(KASKADE_JOURNAL_KEY).value);
    expect(amServer.map((e) => e.id)).toContain("baustelle_loeschen:koln-hbf");
  });
});

// S-INDEX-14 (M2.s-index) : la vérification rapatriait chaque binaire ENTIER (base64,
// jusqu'à 3,4 Mo) pour un booléen. Quand l'hôte sait donner le reçu (`kopf`), on
// ne lit plus un seul binaire.
describe("③ S-INDEX-14 · un reçu au lieu du binaire entier", () => {
  it("avec `kopf` : aucun `get` de file:*, même verdict", async () => {
    const gelesen = [];
    const get0 = globalThis.window.storage.get;
    globalThis.window.storage.get = async (k) => { gelesen.push(k); return get0(k); };
    globalThis.window.storage.kopf = async (k) => { const r = store.get(k); return { da: !!(r && r.value && r.value !== "null"), version: r ? r.version : null }; };
    store.delete("file:b");
    const r = await fileindexZeilenPruefen();
    expect(gelesen.filter((k) => k.startsWith("file:"))).toEqual([]);
    expect(r.zeilenOhneDatei).toEqual(["b"]);
    expect(r.text).toBe("1 Zeile(n) ohne Datei");
  });
});
