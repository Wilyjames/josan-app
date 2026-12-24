// JUMEAU-2 · 24.12.2026 — der ganze Weg : echtes Register, echter Durchlauf (faelligeAusfuehren), das Verzeichnis der Gesten « Dokument anfordern ». Erfundene Namen.
import { describe, it, expect, vi, afterEach } from "vitest";
const R = vi.hoisted(() => ({ rufe: [] }));
vi.mock("../../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: {
  dokumentAnfordern: async (a) => { R.rufe.push(["einzeln", a.mitarbeiterId, a.typId]); return { angefordert: true }; },
  dokumenteAnfordern: async (a) => { R.rufe.push(["liste", a.mitarbeiterId, a.stuecke.map((s) => s.typId).join("+")]); return a.stuecke.map((s) => ({ typId: s.typId })); } } }));
import { AUSFUEHRER_SCHALTER, vernetzungLeserKarteSetzen } from "../leser.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { gesteRegistrieren, gesteVon, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren } from "../ausfuehren.js";
import { VERW_VERWALTUNG_DOK_GESTEN } from "../wirkung/verwVerwaltungDok.js";

afterEach(() => { vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });
describe("eine Glocke je Person und Durchlauf", () => {
  it("fünf Aufträge, zwei Personen : eine Liste und eine einzelne Anforderung ; jeder Auftrag hat sein Ergebnis", async () => {
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k)); const G = "vw.nachweisAblauf.dokumentAnfordern"; gesteRegistrieren(VERW_VERWALTUNG_DOK_GESTEN.find((g) => g.id === G));
    expect(typeof gesteVon(G).sammelAusfuehren).toBe("function");
    const l = [["1", "ma-1", "a"], ["2", "ma-1", "b"], ["3", "ma-2", "a"], ["4", "ma-1", "c"]].map(([id, ma, typ]) => ({ id, geste: G, status: "faellig", stufe: 3, entwurf: { ma, typ, dok: `d${id}`, stufe: "30" } })), erledigt = [];
    const r = await faelligeAusfuehren({}, { lesen: async () => l, erledigt: async (a) => { erledigt.push(a); return { status: "ausgefuehrt" }; } });
    expect(r).toMatchObject({ gelesen: 4, ausgefuehrt: 4, fehler: 0 }); expect(R.rufe).toEqual([["liste", "ma-1", "a+b+c"], ["einzeln", "ma-2", "a"]]);
    expect(erledigt.map((x) => [x.p_id, x.p_ok, x.p_ergebnis.ma, x.p_ergebnis.typ]).sort()).toEqual([["1", true, "ma-1", "a"], ["2", true, "ma-1", "b"], ["3", true, "ma-2", "a"], ["4", true, "ma-1", "c"]]);
  });
});
