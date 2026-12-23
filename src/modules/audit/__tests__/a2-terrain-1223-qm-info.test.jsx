// A2-TERRAIN · lot 23 (23.12.2026) — QM-Übersicht : une règle = une ligne, et ce qui vient d'être mesuré n'est jamais « nichts offen ». Données inventées.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zaehlen } from "../../gemeinsam/info/info.js";
import { qmLage, QM_RAEUME } from "../qmLage.js";
import { qmPunkte, qmSatz, qmInfoAn, QM_INFO_SCHALTER, QM_WORTE } from "../qmInfo.js";
import QmUebersicht from "../components/QmUebersicht.jsx";

const fehlt = vi.hoisted(() => ({ noch: false }));
vi.mock("../../zwillingZustand/zustand.js", async (orig) => ({ ...(await orig()), zustandFehltNoch: (ids) => (fehlt.noch && ids.length > 0 ? "unterwegs" : false) }));
const JETZT = new Date(2026, 11, 23, 12);
const f = (id, regel, x = {}) => ({ id, regel, schwere: "orange", text: "Text der Regel", objekte: [], ...x });
const lage = (fakten, x = {}) => ({ raeume: [{ code: "a", fakten, beiAnderen: 0 }], offen: fakten.length, stumm: 0, ...x });
const NK = { nkBewertungOffen: [{ id: "nk-1", titel: "Absperrung unvollständig (Übung)" }] }, AN = { "qm:nk_bewertung_offen": "an" };

describe("QM-Übersicht : was jetzt zählt", () => {
  afterEach(() => { _readFromFuerBank({}); fehlt.noch = false; });
  it("ausgeliefert AUS ; AUS : keine neue Zeile", () => {
    _readFromFuerBank(AN); expect(qmInfoAn()).toBe(false); expect(renderToStaticMarkup(h(QmUebersicht, { welt: NK, profil: "qm" }))).not.toContain("qm.lage-zuerst");
    _readFromFuerBank({ ...AN, [QM_INFO_SCHALTER]: "an" }); const t = renderToStaticMarkup(h(QmUebersicht, { welt: NK, profil: "qm" }));
    expect(t).toContain("1 Abweichung noch nicht bewertet"); expect(t).toContain("1 Fall wartet in deinen sechs Räumen.");
  });
  it("jede Regel der sechs Räume hat ihre Worte", () => { for (const r of QM_RAEUME.flatMap((x) => x.regeln)) expect(QM_WORTE[r], r).toHaveLength(5); });
  it("eine Regel = eine Zeile ; die Zahl ist ihre Liste ; was heute drängt, steht als heute", () => {
    const p = qmPunkte(lage([f("1", "nachweis_laeuft_ab", { person: "Falk Demowski", baustelle: "Probeheim Strecke", tag: "2026-12-23", frist: "2026-12-18" }), f("2", "nachweis_laeuft_ab", { person: "Ida Alt", baustelle: "Testdorf BÜ", tag: "2027-01-05", frist: "2027-01-04" }), f("3", "nk_bewertung_offen", { objekte: ["Absperrung unvollständig"] })]), { jetzt: JETZT });
    expect(p.map((x) => [x.id, x.anzahl, x.gruppe])).toEqual([["nachweis_laeuft_ab", 2, "heute"], ["nk_bewertung_offen", 1, "woche"]]);
    expect(p[0].wen).toBe("Falk Demowski, Ida Alt · Probeheim Strecke, Testdorf BÜ"); expect(p[0].eintraege).toHaveLength(2); expect(zaehlen(p[0])).toBe(7); expect([p[0].seit, p[0].bis]).toEqual(["2026-12-18", "zur Schicht am 2026-12-23"]);
    expect(p[1].wen).toBe("Absperrung unvollständig"); expect(p[1].tun.dran).toBeTruthy();
  });
  it("eine Zahl ohne Liste erfindet keine Liste", () => { const [p] = qmPunkte(lage([f("ln_fehlt:gesamt", "ln_fehlt", { anzahl: 3 })]), { jetzt: JETZT }); expect(p.was).toBe("3 Leistungsnachweise fehlen"); expect(p.eintraege).toEqual([]); });
  it("ein vergangener Tag, eine vergangene Frist ; gleiche Zeilen bleiben zählbar", () => {
    const [p] = qmPunkte(lage([1, 2].map((i) => f(String(i), "ln_fehlt", { baustelle: "Probeheim Strecke", tag: "2026-12-21", frist: "2026-12-21" }))), { jetzt: JETZT });
    expect([p.seit, p.bis]).toEqual(["2026-12-21", "überfällig"]); expect(p.eintraege.map((e) => e.text)).toEqual(["Probeheim Strecke · 21.12.2026", "Probeheim Strecke · 21.12.2026 · Nr. 2"]);
  });
  it("der Satz : wartet, liegt bei anderen, nicht geantwortet", () => {
    expect(qmSatz({ raeume: [{ beiAnderen: 4 }], offen: 0, stumm: 0 })).toBe("In deinen sechs Räumen wartet nichts. 4 weitere liegen bei anderen Profilen.");
    expect(qmSatz({ raeume: [{ beiAnderen: 0 }], offen: 0, stumm: 2 })).toBe("In dem, was gelesen ist, wartet nichts auf dich. 2 Quellen haben nicht geantwortet.");
  });
  it("die Schlange des Servers kommt später : das gerade Gemessene steht schon da, und nie doppelt", () => {
    _readFromFuerBank(AN); const raum = () => qmLage(NK, { profil: "qm" }).raeume.find((r) => r.code === "abweichungen").offen;
    expect(raum()).toBe(1); fehlt.noch = true; expect(raum()).toBe(1);
  });
});
