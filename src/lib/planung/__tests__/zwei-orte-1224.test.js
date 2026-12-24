// ZWILLING-SMART-2 (24.12.2026) · eine Person zur selben Zeit auf zwei Baustellen : gezählt, gesagt, gelöst. Erfundene Welt.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { zweiOrteDerWoche, zweiOrteGruppen, zweiOrtePunkte, zweiOrteInListe, zweiOrteKommend, zweiOrteWarnung, zweiOrteSetzen, ZWEI_ORTE_TEXT } from "../zweiOrte1224.js";
import { computeWeek } from "../../woche.js";
import { voll, KARTE, materialWerkzeuge } from "../../../modules/planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../modules/v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../../modules/fuhrpark/logic.js";
import { zweiOrteRechnen, _workerFabrik } from "../../../modules/zwillingFolgen/rechnen.js"; import { zweiOrteGeste } from "../../../modules/zwillingFolgen/FolgenKopie.jsx";
import { besterPlanSicht, fahrzeugeAus, namenAus } from "../../../modules/einsatzsteuerung/besterPlan/sicht.js"; import { beifahrerPlan } from "../../smart/beifahrerPlan.js";
beforeAll(() => zweiOrteSetzen(true)); afterAll(() => zweiOrteSetzen(null));
const kasten = (ort, zeiten, name, x = {}) => ({ titles: zeiten.map((z) => (z ? ort : "")), days: zeiten.map((z) => ({ uhrzeit: z || "" })), pers: [{ perDay: zeiten.map((z) => (z ? { funktion: "100 SI", gemeldet: name, maId: "", abgerechnet: "", ...x } : { funktion: "", gemeldet: "", abgerechnet: "" })) }] });
const T = (z, n = 6) => Array.from({ length: 7 }, (_, d) => (d > 0 && d <= n ? z : null)), woche = (...blocks) => ({ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks });

describe("eine Person zur selben Zeit auf zwei Baustellen", () => {
  it("jeden Tag um 06:00 auf beiden : sechs Konflikte, ein Fall", () => {
    const w = woche(kasten("Nord", T("06:00-14:00"), "Carl Probe"), kasten("Süd", T("06:00-14:00"), "Carl Probe")), k = zweiOrteDerWoche({ week: w });
    expect(k).toHaveLength(6); expect(k[0]).toMatchObject({ name: "Carl Probe", d: 1, a: { baustelle: "Nord" }, b: { baustelle: "Süd", zeit: "06:00–14:00" } });
    expect(zweiOrteGruppen(k)).toHaveLength(1); expect(zweiOrtePunkte({ week: w, art: "tuer" })[0]).toMatchObject({ art: "tuer", bi: 1, pi: 0, d: 1, funktion: "100 SI", grund: "zur selben Zeit auf Nord (06:00–14:00)" });
  });
  it("14:00 bis 22:30, dann 22:00 bis 06:00 : eine halbe Stunde reicht", () => {
    const w = woche(kasten("Nord", T("14:00-22:30", 1), "Carl Probe"), kasten("Süd", T("22:00-06:00", 1), "Carl Probe")); expect(zweiOrteDerWoche({ week: w })).toHaveLength(1);
    expect(zweiOrteInListe(computeWeek(w).doppel[0].list)).toBe(true);
  });
  it("kein Konflikt : hintereinander, dieselbe Baustelle, schon ersetzt, storniert, zwei Personen mit demselben Namen", () => {
    const N = kasten("Nord", T("06:00-14:00", 1), "Carl Probe"), nein = (b) => expect(zweiOrteDerWoche({ week: woche(structuredClone(N), b) })).toEqual([]);
    nein(kasten("Süd", T("14:00-22:00", 1), "Carl Probe")); nein(kasten("Nord", T("06:00-14:00", 1), "Carl Probe")); nein(kasten("Süd", T("06:00-14:00", 1), "Carl Probe", { abgerechnet: "Dora Probe" }));
    const st = kasten("Süd", T("06:00-14:00", 1), "Carl Probe"); st.days[1].status = "Storniert"; nein(st);
    const a = kasten("Nord", T("06:00-14:00", 1), "Carl Probe", { maId: "m1" }), b = kasten("Süd", T("06:00-14:00", 1), "Carl Probe", { maId: "m2" }); expect(zweiOrteDerWoche({ week: woche(a, b) })).toEqual([]);
  });
  it("was noch kommt, und nur eine Person : eine begonnene Schicht wird hier nicht mehr geregelt", () => {
    const w = woche(kasten("Nord", T("06:00-14:00"), "Carl Probe"), kasten("Süd", T("06:00-14:00"), "Carl Probe")), n = (jetzt, name = "Carl Probe") => zweiOrteKommend({ week: w, nur: { name }, jetzt: new Date(jetzt) }).length;
    expect(n("2026-12-24T04:00:00Z")).toBe(4); expect(n("2026-12-24T06:00:00Z")).toBe(3); expect(n("2026-12-20T06:00:00Z", "Dora Probe")).toBe(0);
  });
  it("Tagesübersicht und Band : rot und beim Namen ; Schalter aus : die Zeile von gestern", () => {
    const w = woche(kasten("Nord", T("06:00-14:00", 1), "Carl Probe"), kasten("Süd", T("06:00-14:00", 1), "Carl Probe")), d = computeWeek(w).doppel[0];
    expect(zweiOrteWarnung(d, { rot: "R", tagWort: "Dienstag", nach: " — Nord + Süd" })).toEqual({ t: `${ZWEI_ORTE_TEXT}: Carl Probe am Dienstag — Nord + Süd`, c: "R" });
    const s = () => (beifahrerPlan({ week: w, jetzt: "2026-12-20T08:00:00Z" }).saetze || []).find((x) => x.regel === "plan_doppelschicht"); expect(s()).toMatchObject({ text: ZWEI_ORTE_TEXT, schwere: "rot", zweiOrte: true });
    zweiOrteSetzen(false); expect(zweiOrteWarnung(d, { rot: "R" })).toEqual({}); expect(zweiOrteDerWoche({ week: w })).toEqual([]); expect(s()).toMatchObject({ schwere: "orange" }); zweiOrteSetzen(true);
  });
});
describe("der Zwilling löst es", () => {
  let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); });
  it("die Person bleibt auf einer Baustelle, jemand anderes übernimmt die andere ; der Plan der App bleibt unberührt", async () => {
    const st = voll(), w = st.weeks[0], c = w.blocks[1].pers.map((p) => p.perDay[2]).find((x) => x && x.gemeldet === "Person p3");   // mercredi « Süd » 06–14
    const neu = structuredClone(w.blocks[1]); neu.titles = neu.titles.map((t) => (t ? "Ost" : "")); neu.days = neu.days.map((d) => (d ? { ...d, ...(d.sid ? { sid: `${d.sid}-ost` } : {}) } : d)); for (const p of neu.pers) if (p.perDay[2] && p.perDay[2].gemeldet === "Person p4") Object.assign(p.perDay[2], { gemeldet: "Person p6", maId: "p6" }); w.blocks.push(neu); expect(c).toBeTruthy();
    const g = zweiOrteGruppen(zweiOrteDerWoche({ week: w })).find((x) => x.name === "Person p3"), vorher = JSON.stringify(st.weeks), e = await zweiOrteRechnen(g, { standVon: () => st, jetzt: Date.parse("2026-12-21T08:00:00Z") });
    expect(JSON.stringify(st.weeks)).toBe(vorher); expect(e.sicht.satz).toMatch(/^[\d,]+ Std\. ungeklärt in 1 Schicht\. Beste Lösung: /);
    const plan = besterPlanSicht(e.r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon }), x = zweiOrteGeste(e, plan, g, "r");
    expect(x.saetze[0]).toBe(`Person p3 bleibt auf ${e.bleibt.baustelle}.`); expect(x.saetze[1]).toMatch(new RegExp(`übernimmt ${e.frei.baustelle}, Mi, von Person p3\\.$`)); expect(x.g.faelltAus).toEqual([{ name: "Person p3", id: "p3", von: "2026-12-23", bis: "2026-12-23" }]);
    for (const s of x.g.schichten) for (const p of s.personen) expect(p.name).not.toBe("Person p3");
  });
});
