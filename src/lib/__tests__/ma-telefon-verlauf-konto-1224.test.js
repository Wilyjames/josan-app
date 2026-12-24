// 24.12.2026 — J6 de MA-RECETTE : la ligne de Verlauf que A garde sans réseau n'est ni envoyée sans compte, ni sous B, ni montrée à B ; elle part quand A revient.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const netz = { art: "ok", gesendet: [] };
vi.mock("../storage.js", async (orig) => ({ ...(await orig()),
  istTeamModus: () => true, DEMO: false, frischGelesen: () => true,
  sGet: async (_k, d) => d, sSeriell: async (_k, fn) => fn(), sSet: async () => ({ ok: true }) }));
vi.mock("../verlaufTabelle.js", async (orig) => ({ ...(await orig()),
  verlaufModus: () => "tables", verlaufNurEinfuegen: () => true, kvJournalOffen: async () => true,
  tabelleAnhaengen: async (ev) => {
    if (netz.art === "offline") throw new TypeError("Failed to fetch");
    if (netz.art === "timeout") throw Object.assign(new Error("verlauf_anhaengen : canceling statement due to statement timeout"), { cause: { code: "57014", message: "canceling statement due to statement timeout" } });
    if (netz.art === "refus") throw Object.assign(new Error("verlauf_anhaengen : 42501"), { cause: { code: "42501" } });
    netz.gesendet.push(ev.id); return [ev];
  } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), konfigAusstehend: () => false, konfigZuletzt: () => ({ verlauf: "tables" }), verlaufKvAus: () => true }));

function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m };
}
const offen = (ls) => JSON.parse(ls.getItem("verlauf:offen") || "[]");
const E = (aktion, ref) => ({ aktion, akteur: "Bank Person", rolle: "material", domaene: "material", ref });
const A = "konto-a", B = "konto-b"; let ls, V, konto = A;
beforeEach(async () => {
  vi.resetModules(); netz.art = "ok"; netz.gesendet = [];
  konto = A; globalThis.window = { storage: { kontoId: () => konto } };
  ls = speicher(); vi.stubGlobal("localStorage", ls);
  V = await import("../verlauf.js");
});

afterEach(() => vi.useRealTimers());
const ohneNetz = async (aktion) => { netz.art = "offline"; const e = await V.logEreignis(E(aktion, "x")); netz.art = "ok"; return e.id; };

describe("Une ligne qui attend est à quelqu'un", () => {
  it("personne n'est connecté : rien ne part, la ligne reste", async () => {
    await ohneNetz("antrag_gestellt"); expect(offen(ls)[0].konto).toBe(A);
    konto = null; expect(await V.verlaufNachholen()).toBe(0); expect(netz.gesendet).toEqual([]); expect(offen(ls).length).toBe(1);
  });
  it("B est connecté : rien ne part, B ne la voit pas ; sa propre ligne à lui part", async () => {
    const a = await ohneNetz("antrag_gestellt"); konto = B;
    expect(V.verlaufOffen()).toEqual([]); const b = await ohneNetz("miete_erfasst"); expect(V.verlaufOffen().length).toBe(1);
    expect(await V.verlaufNachholen()).toBe(1); expect(netz.gesendet).toEqual([b]); expect(offen(ls).map((z) => z.konto)).toEqual([A]);
    konto = A; expect(await V.verlaufNachholen()).toBe(1); expect(netz.gesendet).toEqual([b, a]); expect(offen(ls)).toEqual([]);
  });
  it("A revient : la ligne part seule, sans « online » ni autre écriture", async () => {
    const a = await ohneNetz("antrag_gestellt"); vi.useFakeTimers(); V.setVerlaufAkteur({ name: "Bank Person", drole: "material" }); await vi.advanceTimersByTimeAsync(3500); vi.useRealTimers();
    await vi.waitFor(() => expect(netz.gesendet).toEqual([a])); await vi.waitFor(() => expect(offen(ls)).toEqual([]));
  });
  it("une ligne d'avant ce jour, sans compte, part dès que quelqu'un est connecté", async () => {
    await ohneNetz("alt"); const l = offen(ls); delete l[0].konto; ls.setItem("verlauf:offen", JSON.stringify(l));
    konto = null; expect(await V.verlaufNachholen()).toBe(0); konto = B; expect(await V.verlaufNachholen()).toBe(1);
  });
});
