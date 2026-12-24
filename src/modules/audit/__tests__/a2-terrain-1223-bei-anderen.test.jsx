// A2-TERRAIN · 23.12.2026 — QM-Übersicht : ein gemessener Fall, den der Katalog einem anderen Profil gibt, ist nicht « nichts offen ».
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { verteilungStandSetzen } from "../../zwillingRegler/stand.js";
import { REGEL_ANKER } from "../../zwillingRegler/anker.js";
import { qmLage } from "../qmLage.js";
import QmUebersicht from "../components/QmUebersicht.jsx";

const WELT = { maNichtPlanbar: 2, einweisungFehlt: 1 };
const raum = (l, c) => l.raeume.find((r) => r.code === c);
const an = (profile) => {
  _readFromFuerBank({ "zwilling:katalog_verteilung_1213": "an", "zwilling:alt_rueckbau_1213": "an" });
  verteilungStandSetzen({ zeilen: ["ma_nicht_planbar", "einweisung_fehlt"].map((r) => ({ id: REGEL_ANKER[r].id, v: profile })), vertreten: [] });
};
describe("QM : bei anderen Profilen", () => {
  afterEach(() => { verteilungStandSetzen(null); _readFromFuerBank({}); });
  it("der Katalog gibt die Regeln der Verwaltung : 0 bei der QM, aber die Fälle werden genannt, ohne Namen", () => {
    an(["verwaltung"]);
    const l = qmLage(WELT, { profil: "qm" });
    expect([raum(l, "qualifikationen").offen, raum(l, "qualifikationen").beiAnderen]).toEqual([0, 2]);
    expect(l.phasen.find((p) => p.code === "plan").beiAnderen).toBe(1);
    const t = renderToStaticMarkup(h(QmUebersicht, { welt: WELT, profil: "qm", anfragen: [], antraege: [] }));
    expect(t).toContain("liegen bei anderen Profilen, nicht bei dir."); expect(t).toContain("Fall liegt bei einem anderen Profil");
  });
  it("gibt er sie der QM, oder ist er aus : nichts « bei anderen »", () => {
    an(["qm"]); expect(raum(qmLage(WELT), "qualifikationen")).toMatchObject({ offen: 2, beiAnderen: 0 });
    verteilungStandSetzen(null); _readFromFuerBank({}); expect(raum(qmLage(WELT), "qualifikationen").beiAnderen).toBe(0);
  });
  it("Wunsch vom 24.12. : jeder Raum zeigt seine Aufgaben, die Regeln ohne Raum stehen offen da", () => {
    const t = renderToStaticMarkup(h(QmUebersicht, { welt: WELT, profil: "qm", anfragen: [], antraege: [] }));
    const l = qmLage(WELT, { profil: "qm" });
    expect(t.split('data-anker="qm.raum.aufgaben"').length - 1).toBe(l.raeume.length);
    if (l.ungeordnet.length) expect(t).toContain('<section class="qmu-rest" data-anker="qm.ungeordnet">');
    expect(t).not.toContain("Mehr dazu");
  });
});
