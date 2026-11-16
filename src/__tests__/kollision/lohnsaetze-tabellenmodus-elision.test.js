// ============================================================
//  K3-KOLL-LOHN · Delta zu K4-PRÜFER-KL (#43 6523117215, ROT ③) —
//  `read_from.lohn = tables` (Prod-Stand). `lohnZuerst` schickt den Unterschied
//  zwischen dem ROHEN KV-Stand und der normSd-Form des Schirms an die Tabelle.
//  Wird danach die KV-Schreibung elidiert, rückt `letzteLohnsaetze` nicht nach :
//  die nächste Speicherung schickt dieselbe Liste mit veraltetem `alt`, der
//  Server antwortet `satz_geaendert` — dauerhaft, auch nach dem Neuladen.
//
//  Der Fake-Server prüft `alt` wie `20261010150000_w532_lohnsaetze.sql:179`
//  gegen SEINEN Stand. Drei Fiche-Speicherungen je Fall. Erfundene Daten.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, lohnRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const server = vi.hoisted(() => ({ stand: new Map(), aufrufe: 0, kollisionen: 0 }));
vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "lohn" ? "tables" : "kv") };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: () => ({ select: () => ({ then: (ok, nein) => Promise.resolve({ data: [], error: null }).then(ok, nein) }) }),
    rpc: async (nom, args) => {
      if (nom !== "lohnsatz_schreiben") return { data: { ok: true }, error: null };
      server.aufrufe++;
      const gl = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
      for (const z of args.p_liste) {
        const k = [z.ref, z.art, z.funktion].join("|");
        const ist = server.stand.has(k) ? server.stand.get(k) : z.alt;   // erste Berührung : die Tabelle stimmt mit dem KV
        if (!gl(ist, z.alt)) { server.kollisionen++; return { data: null, error: { code: "PT409", message: "satz_geaendert", details: k } }; }
      }
      for (const z of args.p_liste) server.stand.set([z.ref, z.art, z.funktion].join("|"), z.satz);
      return { data: { ok: true }, error: null };
    },
  },
}));

const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const SD = () => ({ mitarbeiter: [{ id: "x1", name: "Erfunden Eins", tel: "0" }] });

async function dreiSpeicherungen(rohLs) {
  MEM[STAMMDATEN_KEY] = SD(); MEM[LOHNSAETZE_KEY] = rohLs;
  let sd = normSd(await stammdatenLesen());   // der Schirm trägt die normSd-Form
  const ergebnis = [];
  for (let i = 1; i <= 3; i++) {
    sd = { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => ({ ...m, tel: String(i) })) };
    try { await stammdatenSchreiben(sd, { schreiben: schreiber, drole: "lohn" }); ergebnis.push("ok"); }
    catch (e) { ergebnis.push(e && e.kollision ? "kollision" : "fehler:" + (e && e.message)); }
  }
  return ergebnis;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); lohnRechtVergessen();
  server.stand = new Map(); server.aufrufe = 0; server.kollisionen = 0;
  setVerlaufAkteur({ name: "Erfunden", drole: "lohn" });
});
afterEach(() => { setVerlaufAkteur(null); lohnsaetzeVergessen(); setDemo(true); });

describe("K3-KOLL-LOHN · Tabellenmodus : keine satz_geaendert-Schleife durch die Elision", () => {
  it("Rohform im KV (nackte Zahl) : drei Fiche-Speicherungen gehen alle durch", async () => {
    expect(await dreiSpeicherungen({ loehne: { x1: 15 } })).toEqual(["ok", "ok", "ok"]);
    expect(server.kollisionen).toBe(0);
  });
  it("Rohform im KV (Alt-Schlüssel einer Funktion) : drei Fiche-Speicherungen gehen alle durch", async () => {
    expect(await dreiSpeicherungen({ loehne: { x1: { std: 15, zusaetze: { "100": 1, " ": 2 } } }, funktionsZusaetze: { "100": 1 } })).toEqual(["ok", "ok", "ok"]);
    expect(server.kollisionen).toBe(0);
  });
  it("saubere Kontrolle : der KV ist schon in Schirm-Form — nach dem ersten Mal geht nichts mehr an Tabelle und KV", async () => {
    const sauber = { loehne: { x1: { std: 15 } }, funktionsZusaetze: {} };
    const roh = normSd({ ...SD(), ...sauber });
    expect(await dreiSpeicherungen({ loehne: roh.loehne, funktionsZusaetze: roh.funktionsZusaetze, zuschlaege: roh.zuschlaege })).toEqual(["ok", "ok", "ok"]);
    expect(server.kollisionen).toBe(0);
    expect(server.aufrufe, "kein Satz geändert : die Tabelle wird nicht angefragt").toBe(0);
  });
});

describe("K3-KOLL-LOHN · `stabil` unterscheidet den Typ", () => {
  it("15 → \"15\" ist eine Änderung und wird geschrieben (KV-Weg)", async () => {
    vi.resetModules();
    vi.doMock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), backendFuer: () => "kv" }));
    const S = await import("../../lib/storage.js"); const L = await import("../../lib/lohnsaetze.js");
    const V = await import("../../lib/verlauf.js");
    S.setDemo(false); L.lohnsaetzeVergessen(); V.setVerlaufAkteur({ name: "Erfunden", drole: "lohn" });
    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    S.MEM[L.STAMMDATEN_KEY] = SD(); S.MEM[L.LOHNSAETZE_KEY] = { loehne: { x1: { std: 15 } } };
    await L.stammdatenLesen();
    const geschrieben = [];
    await L.stammdatenSchreiben({ ...SD(), loehne: { x1: { std: "15" } } },
      { schreiben: async (k, v) => { geschrieben.push(k); S.MEM[k] = v; return true; }, drole: "lohn" });
    expect(geschrieben).toContain(L.LOHNSAETZE_KEY);
    V.setVerlaufAkteur(null); vi.doUnmock("../../data/backendFlag.js");
  });
});
