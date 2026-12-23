// Z2 (23.12.2026) — ein Stopp hält auch, was der Zwilling schon vorbereitet hat (clé zwilling:nach_planspiel_1223). Porten erfunden, kein Netz.
import { it, expect, beforeEach, vi } from "vitest";
let an = true, einmal = false; vi.mock("../../schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => (k === "zwilling:nach_planspiel_1223" ? an : k === "fix:vernetzung_einmal_1223" ? einmal : false) }));
import { auftragAusfuehren, faelligeAusfuehren, jaSagen } from "../ausfuehren.js"; import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js"; import { vernetzungLeserKarteSetzen } from "../leser.js"; import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
const PLAN = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "plan"), GELD = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "geld");
let n, a, P, stopp, migration, code;
const stand = () => ({ an: true, darf: true, gestoppt: Object.fromEntries([...stopp].map((d) => [d, { seit: null, grund: null }])) });
beforeEach(() => { n = 0; an = true; einmal = false; migration = true; code = null; stopp = new Set(["plan"]); _bancGestenLeeren(); vernetzungLeserKarteSetzen(() => true);
  gesteRegistrieren({ id: "p", text: "P", entwurf: () => ({}), ausfuehren: async () => { await new Promise((r) => setTimeout(r, 1)); n++; }, rueckgaengig: async () => {} });
  a = { id: "a1", geste: "p", ablauf: PLAN, status: "faellig", entwurf: {}, m: null, mal: 0 };
  P = { lesen: async () => (a.status === "faellig" ? [{ ...a }] : []), ja: async () => { a.status = "faellig"; return { ...a }; }, stopp: vi.fn(async () => (code != null ? { fehler: true, code } : stand())),
    erledigt: async ({ p_ok }) => { if (a.status !== "faellig") return { fehler: true, code: "22023" }; a.status = p_ok ? "ausgefuehrt" : "fehler"; return { ...a }; },
    reservieren: async () => { if (!migration) return { fehler: true, code: "PGRST202" }; if (a.status !== "faellig") return { reserviert: false, grund: "schon" }; if (stopp.has(ABLAUF_DOMAENE[a.ablauf])) return { reserviert: false, grund: "stopp" }; if (a.m) return { reserviert: false, grund: "laeuft" }; a.m = "m" + ++a.mal; return { reserviert: true, marke: a.m, wiederholt: a.mal > 1 }; },
    abschliessen: async ({ p_marke, p_ok }) => { if (p_marke !== a.m) return { fehler: true, code: "PT409" }; a.status = p_ok ? "ausgefuehrt" : "fehler"; return { ...a }; } }; });

for (const mit of [true, false]) it(`gestoppt: der vorbereitete Auftrag bleibt liegen; nach „Wieder starten“ läuft er (Migration ${mit ? "da" : "fehlt"})`, async () => {
  migration = mit; const r = await faelligeAusfuehren({}, P); expect([n, a.status]).toEqual([0, "faellig"]); expect(r).toMatchObject({ gelesen: 1, ausgefuehrt: 0, fehler: 0, angehalten: ["a1"] });
  stopp.clear(); expect(await faelligeAusfuehren({}, P)).toEqual({ gelesen: 1, ausgefuehrt: 1, fehler: 0 }); expect([n, a.status]).toEqual([1, "ausgefuehrt"]); });
it("nach dem Start: drei Sitzungen zugleich, der Auftrag läuft genau einmal", async () => { await faelligeAusfuehren({}, P); stopp.clear(); await Promise.all([1, 2, 3].map(() => faelligeAusfuehren({}, P))); expect([n, a.status]).toEqual([1, "ausgefuehrt"]); });
it("ein anderer Bereich läuft weiter", async () => { for (const mit of [true, false]) { migration = mit; a.status = "faellig"; a.m = null; a.mal = 0; a.ablauf = GELD; expect((await auftragAusfuehren({ ...a }, {}, P)).lief).toBe(true); } expect(n).toBe(2); });
it("Stopp nicht lesbar: nicht ausgeführt, der Auftrag bleibt, und es wird gesagt", async () => { migration = false;
  for (const kaputt of [async () => ({ fehler: true, code: "" }), async () => null, async () => ({ an: true }), async () => { throw new Error("x"); }]) { P.stopp = kaputt; const r = await auftragAusfuehren({ ...a }, {}, P); expect(r).toMatchObject({ lief: false, grund: "stopp_ungelesen" }); expect(r.text).toMatch(/Nicht gelesen/); }
  delete P.stopp; expect((await auftragAusfuehren({ ...a }, {}, P)).grund).toBe("stopp_ungelesen"); expect([n, a.status]).toEqual([0, "faellig"]);
  expect(await faelligeAusfuehren({}, P)).toMatchObject({ ausgefuehrt: 0, fehler: 1 }); });
it("Reservierung nicht lesbar: nicht ausgeführt, und es wird gesagt", async () => { P.reservieren = async () => ({ fehler: true, code: "" }); const r = await auftragAusfuehren({ ...a }, {}, P); expect(r).toMatchObject({ lief: false, grund: "server" }); expect(r.text).toMatch(/Nicht gelesen/); expect(n).toBe(0); });
it("kein Stopp auf diesem Server (Funktion fehlt oder aus): läuft wie gestern", async () => { migration = false; code = "PGRST202"; expect((await auftragAusfuehren({ ...a }, {}, P)).lief).toBe(true); a.status = "faellig"; code = null; P.stopp = async () => ({ an: false, gestoppt: {}, darf: false }); expect((await auftragAusfuehren({ ...a }, {}, P)).lief).toBe(true); });
for (const mit of [true, false]) it(`Ja während des Stopps: gespeichert, wartet, wird gesagt (Migration ${mit ? "da" : "fehlt"})`, async () => { migration = mit; a.status = "wartet_ja"; const r = await jaSagen({ ...a }, {}, P);
  expect(r).toMatchObject({ lief: false, grund: "stopp" }); expect(r.text).toMatch(/^Dein Ja ist gespeichert\./); expect(r.text).toMatch(/Wieder starten/); expect([n, a.status]).toEqual([0, "faellig"]); stopp.clear(); await faelligeAusfuehren({}, P); expect(n).toBe(1); });
it("Schlüssel AUS: wie gestern, der Stopp wird nicht gelesen", async () => { an = false; const r = await faelligeAusfuehren({}, P); expect(r).toEqual({ gelesen: 1, ausgefuehrt: 1, fehler: 0 }); expect(P.stopp).not.toHaveBeenCalled(); expect(n).toBe(1); });
