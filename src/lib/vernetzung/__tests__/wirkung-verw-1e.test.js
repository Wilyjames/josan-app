// ============================================================
//  VERNETZUNG V6.verw.1e (17.12.2026) — Datencenter (wirkung/verwDatencenter.js), sous vernetzung:wirkung_verw_1217 :
//   ① 6 gestes (6 pas de la dissection, 3 Abläufe), 2 déclencheurs, seulement sous la clé ; plafonds dits en allemand
//   ② Zeiger vers un objet disparu : seulement sur un index lu EN ENTIER et non vide (jamais « tout manque ») ;
//      report échu (date atteinte, Berlin)
//   ③ le passage complet au niveau 4 : Zeiger après Ja (3) ; report seul après le délai (4) ; Rückgängig des deux
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ quellen: null, zeiger: [], report: {}, aufrufe: [] }));
vi.mock("../../../modules/datencenter/repository.js", () => ({ datencenterRepository: { quellen: async (o) => { R.aufrufe.push(["quellen", o.nur]); return R.quellen; } } }));
vi.mock("../../../modules/datencenter/registerRepository.js", () => ({ registerRepository: {
  zeiger: async () => R.zeiger,
  zeigerSchliessen: async (id, o) => { R.aufrufe.push(["zeigerSchliessen", id, o.grund]); return { id }; },
  zeigerWiederOeffnen: async (id, o) => { R.aufrufe.push(["zeigerWiederOeffnen", id, o.grund]); return { id }; } } }));
vi.mock("../../../modules/datencenter/zurueckRepository.js", () => ({
  reportLesen: async () => ({ modus: "geteilt", report: R.report }),
  zurueckholen: async (id) => { R.aufrufe.push(["zurueckholen", id]); return { ok: true, modus: "geteilt" }; },
  zurueckstellen: async (a) => { R.aufrufe.push(["zurueckstellen", a]); return { ok: true, modus: "geteilt" }; } }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: { fotosList: async () => ({}) } }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: { liste: async () => [] } }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => d }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_DATENCENTER_GESTEN, VERW_DATENCENTER_AUSLOESER, zielIndex } from "../wirkung/verwDatencenter.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const finden = async (id, jetzt = JETZT) => VERW_DATENCENTER_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);
const Q = (x = {}) => ({ mitarbeiter: [{ id: "MA-1" }, { id: "MA-2" }], fuhrpark: { fahrzeuge: [{ id: "FZ-1" }] }, _stand: { fehlendeQuellen: [], nichtGelesen: ["state:ln"] }, ...x });
const ZEIGER = [{ id: "z1", wurzel: "w1", ziel: { art: "person", id: "MA-1" } }, { id: "z2", wurzel: "w2", ziel: { art: "person", id: "MA-9" } },
  { id: "z3", wurzel: "w3", ziel: { art: "fahrzeug", id: "FZ-7" } }, { id: "z4", wurzel: "w4", ziel: { art: "kasten", id: "K-1" } },
  { id: "z5", wurzel: "w5", ziel: { art: "person", id: "MA-8" }, geschlossenAm: "2026-12-01" }];

function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => { for (const a of db.values()) if (a.status === "einspruch_frist") a.status = "faellig"; } };
}
beforeEach(() => { Object.assign(R, { quellen: null, zeiger: [], report: {}, aufrufe: [] }); _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.1e · ① gestes et plafonds", () => {
  it("clé AUS : rien chargé, rien lu", async () => {
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); R.quellen = Q(); R.zeiger = ZEIGER;
    expect(await wirkungLaden()).toEqual([]);
    expect(gesteVon("dc.zeigerSchliessen")).toBeNull();
    expect((await vernetzungLauf(server())).gelesen).toBe(0); expect(R.aufrufe).toEqual([]);
  });
  it("6 gestes sur 3 Abläufe, 2 déclencheurs ; plafonds", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_DATENCENTER_GESTEN.length).toBe(6);
    expect(new Set(VERW_DATENCENTER_GESTEN.map((g) => g.ablauf)).size).toBe(3);
    expect(ausloeserAlle().filter((a) => VERW_DATENCENTER_AUSLOESER.some((b) => b.id === a.id)).length).toBe(2);
    expect(Object.fromEntries(VERW_DATENCENTER_GESTEN.map((g) => [g.id, gesteDeckel(gesteVon(g.id), {})]))).toEqual({
      "dc.zeigerSchliessen": 3, "dc.zurueckholen": 4, "dc.standSetzen": 1, "dc.suiviWieder": 1, "dc.dublette": 1, "dc.wiederherstellen": 1 });
    expect(gesteGrenzeText(gesteVon("dc.zeigerSchliessen"))).toBe("Seit wann das Objekt fehlt, wird nicht festgehalten: höchstens Stufe 3");
  });
});

describe("V6.verw.1e · ② les déclencheurs", () => {
  it("Zeiger ouverts vers une personne ou un véhicule absents ; Kasten non jugé ; seulement les index de personnes et de véhicules sont lus", async () => {
    R.quellen = Q(); R.zeiger = ZEIGER;
    expect(await finden("dc.zeigerSchliessen")).toEqual([
      { schluessel: "dc.zeigerSchliessen:z2", ctx: { zeiger: "z2", art: "person" } },
      { schluessel: "dc.zeigerSchliessen:z3", ctx: { zeiger: "z3", art: "fahrzeug" } }]);
    expect(R.aufrufe).toEqual([["quellen", ["app:stammdaten", "state:fuhrpark"]]]);
  });
  it("un index illisible ou vide ne fait jamais fermer un Zeiger", async () => {
    R.zeiger = ZEIGER;
    R.quellen = Q({ mitarbeiter: [], fuhrpark: { fahrzeuge: [] } });
    expect(await finden("dc.zeigerSchliessen")).toEqual([]);
    R.quellen = Q({ _stand: { fehlendeQuellen: ["app:stammdaten"], nichtGelesen: [] } });
    expect((await finden("dc.zeigerSchliessen")).map((x) => x.ctx.zeiger)).toEqual(["z3"]);
    expect(zielIndex(null)).toEqual({});
    R.quellen = null; expect(await finden("dc.zeigerSchliessen")).toEqual([]);
  });
  it("report échu : date atteinte au jour de Berlin", async () => {
    R.report = { "a1": { bis: "2026-12-17", fakt: "f1" }, "a2": { bis: "2026-12-18", fakt: "f2" }, "a3": { bis: "x" } };
    expect(await finden("dc.zurueckholen")).toEqual([{ schluessel: "dc.zurueckholen:a1:2026-12-17", ctx: { id: "a1", bis: "2026-12-17", fakt: "f1" } }]);
    expect((await finden("dc.zurueckholen", new Date("2026-12-17T23:30:00Z"))).map((x) => x.ctx.id)).toEqual(["a1", "a2"]);   // 00:30 à Berlin
  });
});

describe("V6.verw.1e · ③ le passage complet (niveau 4 du domaine)", () => {
  it("Zeiger après Ja ; report seul après le délai ; Rückgängig des deux", async () => {
    karte(ALLE); autopilot(4); await wirkungLaden();
    R.quellen = Q(); R.zeiger = ZEIGER.slice(0, 2); R.report = { a1: { bis: "2026-12-10", fakt: "f1" } };
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ wartet_ja: 1, einspruch_frist: 1 });
    R.aufrufe = [];
    S.tick(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 1 });
    const von = (g) => [...S.db.values()].find((x) => x.geste === g);
    expect(await jaSagen(von("dc.zeigerSchliessen"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(await rueckgaengigMachen(von("dc.zeigerSchliessen"), {}, S)).toMatchObject({ lief: true });
    expect(await rueckgaengigMachen(von("dc.zurueckholen"), {}, S)).toMatchObject({ lief: true });
    expect(R.aufrufe).toEqual([
      ["zurueckholen", "a1"],
      ["zeigerSchliessen", "z2", "Ziel (person) gibt es nicht mehr (Vorschlag des Zwillings)"],
      ["zeigerWiederOeffnen", "z2", "Rückgängig: vom Zwilling geschlossener Zeiger wieder geöffnet"],
      ["zurueckstellen", { id: "a1", bis: "2026-12-10", fakt: "f1" }]]);
  });
});
