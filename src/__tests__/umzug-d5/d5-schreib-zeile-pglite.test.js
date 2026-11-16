// ============================================================
//  K1-UMZUG-D5 · JEDE ENTITÄT IHRE ZEILE für app:stammdaten, state:verwaltung,
//  state:personalakte, state:qualis, state:fuhrpark, state:dispoprofiles.
//  Am KERN von K1-UMZUG-U1 (v2c, c52db4b7b : kv_zeilen_setzen + storage.js-Haken),
//  Anmeldung 20261031500100 + lib/umzug/d5Zeilen.js. Echte supabase.js +
//  storage.js gegen PGlite. Je Domäne :
//   (a) zwei Geräte, VERSCHIEDENE Entitäten → beide bleiben, 0 Kollision, A
//       schreibt nicht mehr den ganzen Wert ; Parität : kv_zeilen = KV-Kopie
//       (kv_zeilen_paritaet) und Spiegel-Tabelle = KV je Zeile (d5_schreib_zeile_gleich) ;
//   (b) dieselbe Entität → Kollision gemeldet (nur diese Zeile) oder die
//       Fassung von B steht, nie still verloren ;
//   (d) Schalter AUS → der ganze Wert wie heute.
//  Dazu (r) app:stammdaten : ein Mitarbeiter-Konto bekommt über die Tür KEIN
//  Schreibrecht (Prod : 3 « verweigert » eines MA-Kontos).
//  Dazu (k) Kaskade/Backup/Demo/Outbox schreiben über sSet : bei EIN keine
//  Blob-Schreibung (stellvertretend : Löschkaskade-Form baustellenAdr).
//  Basis 6da8927e0 ohne KERN : (a) und (r) ROT (« Kollision: <key> »). Mit KERN v2c :
//  alles grün, KERN_ROT leer ((f) RPC fehlt → ZEILE_BLOB, Fehler 8 behoben). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, bSchreibt, ganz, nachweis, roh, als, admin, M } from "./_buehne.js";
import { WERTE } from "./_werte.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const gleich = async (key, teil, id, neu) =>
  (await roh("select public.d5_schreib_zeile_gleich($1, $2, $3, $4) as g", [key, teil, id, neu === undefined ? null : JSON.stringify(neu)]))[0].g;

// je Domäne : Schlüssel, Spiegel-Domäne, Teil, zwei Entitäten (ids), Zugriff, Änderung
const DOM = [
  { key: "app:stammdaten", d: "stammdaten", teil: "mitarbeiter", ids: ["ma-1", "ma-2"],
    hol: (w, id) => w.mitarbeiter.find((m) => m.id === id), setz: (w, id, e) => { w.mitarbeiter = w.mitarbeiter.map((m) => (m.id === id ? e : m)); },
    aend: (e, s) => ({ ...e, tel: "0170 " + s }) },
  { key: "state:verwaltung", d: "verwaltung", teil: "urlaubKonto", ids: ["ma-1", "ma-2"],
    hol: (w, id) => w.urlaubKonto[id], setz: (w, id, e) => { w.urlaubKonto = { ...w.urlaubKonto, [id]: e }; }, aend: (e, s) => ({ ...e, genommen: { A: 5, B: 7 }[s] ?? 9 }) },   // verschiedene Ergebnisse : gleiche wären idempotent (KERN v2d ③)
  { key: "state:verwaltung", d: "verwaltung", teil: "maDokumente", ids: ["d-1", "d-2"],
    hol: (w, id) => w.maDokumente.find((x) => x.id === id), setz: (w, id, e) => { w.maDokumente = w.maDokumente.map((x) => (x.id === id ? e : x)); },
    aend: (e, s) => ({ ...e, ablaufAm: s === "A" ? "2030-01-01" : "2031-01-01" }) },
  { key: "state:personalakte", d: "personalakte", teil: "dokumente", ids: ["d-1", "d-2"],
    hol: (w, id) => w.dokumente[id], setz: (w, id, e) => { w.dokumente = { ...w.dokumente, [id]: e }; }, aend: (e, s) => ({ ...e, notiz: s }) },
  { key: "state:qualis", d: "qualis", teil: "", ids: ["q-1", "q-2"],
    hol: (w, id) => w.find((x) => x.id === id), setz: (w, id, e) => { w.splice(w.findIndex((x) => x.id === id), 1, e); },
    aend: (e, s) => ({ ...e, ablauf: s === "A" ? "2030-01-01" : "2031-01-01" }) },
  { key: "state:fuhrpark", d: "fuhrpark", teil: "fahrzeuge", ids: ["f-1", "f-2"],
    hol: (w, id) => w.fahrzeuge.find((x) => x.id === id), setz: (w, id, e) => { w.fahrzeuge = w.fahrzeuge.map((x) => (x.id === id ? e : x)); },
    aend: (e, s) => ({ ...e, notiz: s }) },
  { key: "state:fuhrpark", d: "fuhrpark", teil: "versicherungen", ids: ["v-1", "v-2"],
    hol: (w, id) => w.versicherungen.find((x) => x.id === id), setz: (w, id, e) => { w.versicherungen = w.versicherungen.map((x) => (x.id === id ? e : x)); },
    aend: (e, s) => ({ ...e, nummer: s }) },
  { key: "state:dispoprofiles", d: "dispoprofile", teil: "", ids: ["a@d5.test", "b@d5.test"],
    hol: (w, id) => w[id], setz: (w, id, e) => { w[id] = e; }, aend: (e, s) => ({ ...e, name: "Profil " + s }) },
];
// Wie die Setter der Anwendung : die neue Fassung TEILT die unveränderten Knoten mit dem gelesenen Wert
// (KERN v2c ⑤ : die Erzeugungsbasis wird an der Herkunft der Knoten erkannt ; eine tiefe Kopie wäre « unbekannt » → ganzer Wert).
const mit = (x, w, id, s) => { const n = Array.isArray(w) ? [...w] : { ...w }; x.setz(n, id, x.aend(x.hol(w, id), s)); return n; };

let S; let start;
beforeAll(async () => { ({ S, start } = await buehne({ werte: WERTE })); }, 300000);
afterAll(abbau);

describe.each(DOM)("D5 · $key · $teil — zwei Geräte, eine Zeile je Entität", (x) => {
  const [e1, e2] = x.ids;
  it("(a) B ändert Entität 1, A Entität 2 → beide bleiben, 0 Kollision, nicht der ganze Wert, Parität je Zeile", async () => {
    const r = await start(x.key, x.d, true, WERTE[x.key]);
    expect(await bSchreibt(x.key, mit(x, WERTE[x.key], e1, "B"))).toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet(x.key, mit(x, r, e2, "A")).then(() => null, (f) => f);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(x.key), "der Client schreibt nur noch die Zeile, nie den ganzen Wert").toEqual([]);
    const w = (await zeile(x.key)).wert;
    expect(x.hol(w, e1), "B bleibt").toEqual(x.aend(x.hol(WERTE[x.key], e1), "B"));
    expect(x.hol(w, e2), "A steht").toEqual(x.aend(x.hol(WERTE[x.key], e2), "A"));
    expect(await gleich(x.key, x.teil, e1, x.hol(w, e1)), "Parität Zeile 1").not.toBe(false);
    expect(await gleich(x.key, x.teil, e2, x.hol(w, e2)), "Parität Zeile 2").not.toBe(false);
    const z = await roh("select daten from public.kv_zeilen where schluessel = $1 and teil = $2 and eintrag_id = $3", [x.key, x.teil, e2]);
    expect(z.map((y) => y.daten), "kv_zeilen trägt die Zeile von A").toEqual([x.hol(w, e2)]);
  });

  it("(b) dieselbe Entität : Kollision nur dieser Zeile gemeldet, oder die Fassung von B steht — nie still verloren", async () => {
    const r = await start(x.key, x.d, true, WERTE[x.key]);
    await bSchreibt(x.key, mit(x, WERTE[x.key], e2, "B"));
    const e = await S.sSet(x.key, mit(x, r, e2, "A")).then(() => null, (f) => f);
    const w = (await zeile(x.key)).wert;
    const hatB = JSON.stringify(x.hol(w, e2)) === JSON.stringify(x.aend(x.hol(WERTE[x.key], e2), "B"));
    expect(!!(e && e.kollision) || hatB, nachweis(e) + " · " + JSON.stringify(x.hol(w, e2))).toBe(true);
    expect(e && e.kollision, "genau eine benannte Kollision").toBe(true);
    expect(e.zeilenKonflikt, "die Kollision nennt genau diese Zeile").toEqual({ teil: x.teil, id: e2 });
    expect(hatB, "die Fassung von B steht, nichts überschrieben").toBe(true);
  });

  it("(d) Schalter AUS : der ganze Wert wie heute", async () => {
    const r = await start(x.key, x.d, false, WERTE[x.key]);
    G.protokoll.length = 0;
    await S.sSet(x.key, mit(x, r, e2, "C"));
    expect(ganz(x.key).length, "heute : der ganze Wert").toBeGreaterThan(0);
    expect(x.hol((await zeile(x.key)).wert, e2)).toEqual(x.aend(x.hol(WERTE[x.key], e2), "C"));
  });
});

describe("D5 · app:stammdaten — Rechte der Tür = Rechte von heute", () => {
  it("(r) ein Mitarbeiter-Konto schreibt über die Tür nichts (heute : verweigert)", async () => {
    await start("app:stammdaten", "stammdaten", true, WERTE["app:stammdaten"]);
    const vor = await zeile("app:stammdaten");
    const heute = await als(M, "update public.app_state set value = value where key = 'app:stammdaten' returning key").catch(() => []);
    expect(heute, "heute : RLS lässt das MA-Konto nicht schreiben").toHaveLength(0);
    const fiche = WERTE["app:stammdaten"].mitarbeiter[0];
    const r = await als(M, "select public.kv_zeilen_setzen($1, $2::jsonb) as r",
      ["app:stammdaten", JSON.stringify([{ teil: "mitarbeiter", id: "ma-1", alt: fiche, neu: JSON.stringify({ ...fiche, tel: "MA" }) }])])
      .then((z) => z[0].r, (f) => ({ ok: false, fehler: String(f.message || f) }));
    expect(r.ok, JSON.stringify(r)).not.toBe(true);
    expect(await zeile("app:stammdaten"), "nichts geschrieben").toEqual(vor);
    expect(await roh("select 1 from public.kv_zeilen where schluessel = 'app:stammdaten' and eintrag_id = 'ma-1' and daten ->> 'tel' = 'MA'")).toHaveLength(0);
  });

  it("(r) ein « en part » gelesener Schlüssel (Eigen-Weg des MA) geht nie durch die Tür", async () => {
    const st = globalThis.window.storage;
    expect(typeof st.alsTeilGelesen, "Eigen-Gedächtnis des Hosts").toBe("function");
    const vorher = st.alsTeilGelesen;
    st.alsTeilGelesen = (k) => k === "app:stammdaten";
    try {
      const r = await start("app:stammdaten", "stammdaten", true, WERTE["app:stammdaten"]);
      G.protokoll.length = 0;
      await S.sSet("app:stammdaten", mit(DOM[0], r, "ma-2", "E")).catch(() => null);
      expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "keine Tür").toEqual([]);
    } finally { st.alsTeilGelesen = vorher; }
  });
});

describe("D5 · Kaskade / Backup / Demo / Outbox — bei EIN keine Blob-Schreibung", () => {
  it("(k) die Geste der Löschkaskade (baustellenAdr ohne eine Baustelle) geht als Zeile", async () => {
    const r = await start("app:stammdaten", "stammdaten", true, WERTE["app:stammdaten"]);
    await bSchreibt("app:stammdaten", mit(DOM[0], WERTE["app:stammdaten"], "ma-1", "B"));
    G.protokoll.length = 0;
    const e = await S.sSet("app:stammdaten", { ...r, baustellenAdr: {} }).then(() => null, (f) => f);
    expect(nachweis(e)).toBeNull();
    expect(ganz("app:stammdaten"), "kein Blob").toEqual([]);
    const w = (await zeile("app:stammdaten")).wert;
    expect(w.baustellenAdr).toEqual({});
    expect(w.mitarbeiter[0].tel, "die Fiche von B bleibt").toBe("0170 B");
  });
});

// KERN-Nachtrag (Review U1, Fehler 7 und 8) : Entfernen über die Tür und Rückfall bei fehlender RPC.
// Der Client sendet nur `alt` (kein version-CAS).
describe.each(DOM)("D5 · $key · $teil — KERN-Nachtrag", (x) => {
  const [e1, e2] = x.ids;
  it("(e) Entfernen über die Tür : A entfernt Entität 2, B ändert Entität 1 → beide bleiben, 0 Kollision, kein Blob", async () => {
    const r = await start(x.key, x.d, true, WERTE[x.key]);
    await bSchreibt(x.key, mit(x, WERTE[x.key], e1, "B"));
    let ohne;   // strukturteilend, wie die Setter der Anwendung
    if (Array.isArray(r)) ohne = r.filter((y) => y.id !== e2);
    else if (x.teil === "") { ohne = { ...r }; delete ohne[e2]; }
    else if (Array.isArray(r[x.teil])) ohne = { ...r, [x.teil]: r[x.teil].filter((y) => y.id !== e2) };
    else { const t = { ...r[x.teil] }; delete t[e2]; ohne = { ...r, [x.teil]: t }; }
    // die echte Geste « Fahrzeug löschen » nimmt die Kinder mit (fuhrpark/repository.js:921 ; Regel R-F2)
    if (x.key === "state:fuhrpark" && x.teil === "fahrzeuge") ohne.versicherungen = ohne.versicherungen.filter((y) => y.fahrzeugId !== e2);
    G.protokoll.length = 0;
    const e = await S.sSet(x.key, ohne).then(() => null, (f) => f);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(x.key), "kein Blob").toEqual([]);
    const w = (await zeile(x.key)).wert;
    expect(x.hol(w, e2), "entfernt").toBeUndefined();
    expect(x.hol(w, e1), "B bleibt").toEqual(x.aend(x.hol(WERTE[x.key], e1), "B"));
    const z = await roh("select daten from public.kv_zeilen where schluessel = $1 and teil = $2 and eintrag_id = $3", [x.key, x.teil, e2]);
    expect(z.map((y) => y.daten), "Zeile als gelöscht markiert").toEqual([null]);
  });
});

// Erwartet ROT, solange der KERN einen Fehler trägt (it.fails). Ist er behoben,
// wird it.fails rot : dann den Eintrag streichen.
const KERN_ROT = Object.freeze({
  // leer seit KERN v2c (c52db4b7b) : f_rpc_fehlt (Fehler 8) behoben — tuerFehlt → ZEILE_BLOB.
});
const kernIt = (name) => (KERN_ROT[name] ? it.fails : it);

describe("D5 · KERN-Nachtrag — RPC fehlt (Server ohne KERN-Migration)", () => {
  kernIt("f_rpc_fehlt")("(f) ohne kv_zeilen_setzen fällt der Client auf den heutigen Weg zurück (ZEILE_BLOB), die Geste geht durch", async () => {
    const x = DOM[4];   // state:qualis
    const r = await start(x.key, x.d, true, WERTE[x.key]);
    const umbenennen = (von, nach) => admin(`do $$ declare f regprocedure; begin
      for f in select p.oid::regprocedure from pg_proc p where p.proname = '${von}' and p.pronamespace = 'public'::regnamespace loop
        execute format('alter function %s rename to ${nach}', f); end loop; end $$`);
    await umbenennen("kv_zeilen_setzen", "kv_zeilen_setzen_d5_weg");   // alle Überladungen (KERN v2 : 3 Argumente)
    try {
      G.protokoll.length = 0;
      const e = await S.sSet(x.key, mit(x, r, x.ids[1], "R")).then(() => null, (f) => f);
      expect(nachweis(e), "kein Fehler für die Geste").toBeNull();
      expect(ganz(x.key).length, "heute : der ganze Wert").toBeGreaterThan(0);
      expect(x.hol((await zeile(x.key)).wert, x.ids[1])).toEqual(x.aend(x.hol(WERTE[x.key], x.ids[1]), "R"));
    } finally { await umbenennen("kv_zeilen_setzen_d5_weg", "kv_zeilen_setzen"); }
  });
});
