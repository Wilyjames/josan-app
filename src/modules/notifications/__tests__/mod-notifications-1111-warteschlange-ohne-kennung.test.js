// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DIE GLOCKE OHNE KENNUNG KAM ZWEIMAL.
//
//  Eine Glocke ohne eigene Kennung (Statistik-Versand, Backup-Hinweis …)
//  bekommt unter « Tabelle allein » (kvAus) eine erfundene (`nx-<zeit>-<zufall>`).
//  Weg : ① Senden im Funkloch → Fehler am Schirm, das Lot bleibt in der
//  Warteschlange (A5). ② Der Mensch tippt, wieder im Netz, NOCH EINMAL → neue
//  erfundene Kennung, gesendet. ③ Gleich danach spielt die Warteschlange das
//  erste Lot nach : für den Server zwei verschiedene Kennungen → der Empfänger
//  liest dieselbe Glocke ZWEIMAL. (Mit fester Kennung räumt `vergessen(ids)`
//  das längst auf ; ohne Kennung fand es nichts.)
//  Erwartet : was eben mit GLEICHEM Inhalt gesendet wurde und keine eigene
//  Kennung trägt, verlässt die Warteschlange — eine Glocke, einmal.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const netz = vi.hoisted(() => ({ rufe: [], antwort: () => ({ data: { geschrieben: 1, empfaenger: 1 }, error: null }) }));
vi.mock("../../../supabase.js", () => ({ supabase: {
  auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
  rpc: async (name, arg) => { netz.rufe.push([name, JSON.parse(JSON.stringify(arg || null))]); return netz.antwort(name, arg); },
} }));

let speicher;
const W = await import("../warteschlange.js");
const { _tablesBackend } = await import("../repository.js");
const { setDemo } = await import("../../../lib/storage.js");

const FUNKLOCH = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
const glocke = (id, o = {}) => ({ ...(id ? { id } : {}), created_at: "2026-11-11T08:00:0" + (id ? id.length % 10 : 0) + ".000Z", prioritaet: "info",
  an: "dispo:verwaltung", typ: "statistik_bericht", titel: "Monatsbericht Oktober", text: "Der Bericht liegt bereit.", ...o });
const gesendeteLots = () => netz.rufe.filter((r) => r[0] === "glocke_senden").map((r) => r[1].p_liste);
const ruhe = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0)); };

beforeEach(() => {
  speicher = new Map(); netz.rufe = []; netz.antwort = () => ({ data: { geschrieben: 1, empfaenger: 1 }, error: null });
  vi.stubGlobal("window", { localStorage: {
    getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
    setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) } });
  setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("die Regel der Warteschlange, rein", () => {
  it("gleicher Inhalt ohne eigene Kennung (erfunden oder keine) → geht ; die Nachbarn bleiben", () => {
    W.merken("u1", [glocke("nx-1762850000000-ab12cd"), glocke("nx-1762850000001-zz99zz", { titel: "Etwas anderes" })], 1000);
    W.vergessenGleiche("u1", [glocke("nx-1762850009999-qq11qq")]);
    const rest = JSON.parse(speicher.get(W.WS_KEY));
    expect(rest.length).toBe(1);
    expect(rest[0].liste.map((n) => n.titel)).toEqual(["Etwas anderes"]);
    W.vergessenGleiche("u1", [glocke(null, { titel: "Etwas anderes" })]);
    expect(W.anzahl()).toBe(0);
  });
  it("eine FESTE Kennung wird nie über den Inhalt vergessen (dafür ist `vergessen(ids)` da)", () => {
    W.merken("u1", [glocke("uk-bedarf:2026-11")], 1000);
    W.vergessenGleiche("u1", [glocke("nx-1762850009999-qq11qq")]);
    W.vergessenGleiche("u1", [glocke("uk-leerstand:2026-11")]);
    expect(W.anzahl()).toBe(1);
  });
  it("ein anderes Konto auf demselben Gerät bleibt unberührt ; leere Eingaben werfen nicht", () => {
    W.merken("u2", [glocke("nx-1762850000000-ab12cd")], 1000);
    W.vergessenGleiche("u1", [glocke("nx-1762850009999-qq11qq")]);
    expect(W.anzahl()).toBe(1);
    expect(() => { W.vergessenGleiche(null, null); W.vergessenGleiche("u1", []); W.vergessenGleiche("u1", [null]); }).not.toThrow();
  });
});

describe("an der echten Tür (tabelleSenden)", () => {
  it("Funkloch, dann derselbe Tipp im Netz : EINE Glocke beim Server, die Warteschlange ist leer", async () => {
    netz.antwort = () => ({ data: null, error: FUNKLOCH });
    await expect(_tablesBackend.tabelleSenden([glocke("nx-1762850000000-ab12cd")])).rejects.toThrow(/glocke_senden/);
    expect(W.anzahl(), "A5 : das Lot bleibt auf dem Gerät").toBe(1);
    netz.rufe = []; netz.antwort = () => ({ data: { geschrieben: 1, empfaenger: 1 }, error: null });
    await _tablesBackend.tabelleSenden([glocke("nx-1762850009999-qq11qq")]);
    await ruhe();
    expect(gesendeteLots().map((l) => l.map((n) => n.id))).toEqual([["nx-1762850009999-qq11qq"]]);
    expect(W.anzahl()).toBe(0);
  });
  it("ohne jede Kennung (Kopie im Magazin an) : dasselbe — kein zweites Senden desselben Inhalts", async () => {
    netz.antwort = () => ({ data: null, error: FUNKLOCH });
    await expect(_tablesBackend.tabelleSenden([glocke(null)])).rejects.toThrow();
    netz.rufe = []; netz.antwort = () => ({ data: { geschrieben: 1, empfaenger: 1 }, error: null });
    await _tablesBackend.tabelleSenden([glocke(null)]);
    await ruhe();
    expect(gesendeteLots().length).toBe(1);
    expect(W.anzahl()).toBe(0);
  });
  it("Kontrolle : eine ANDERE Glocke aus dem Funkloch wird weiter nachgespielt (nichts geht verloren)", async () => {
    netz.antwort = () => ({ data: null, error: FUNKLOCH });
    await expect(_tablesBackend.tabelleSenden([glocke("nx-1762850000000-ab12cd", { titel: "Absage Schicht Mi" })])).rejects.toThrow();
    netz.rufe = []; netz.antwort = () => ({ data: { geschrieben: 1, empfaenger: 1 }, error: null });
    await _tablesBackend.tabelleSenden([glocke("nx-1762850009999-qq11qq")]);
    await ruhe();
    expect(gesendeteLots().map((l) => l[0].titel)).toEqual(["Monatsbericht Oktober", "Absage Schicht Mi"]);
    expect(W.anzahl()).toBe(0);
  });
});
