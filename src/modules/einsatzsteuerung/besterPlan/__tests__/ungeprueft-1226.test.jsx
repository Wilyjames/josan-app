// 26.12.2026 · planung:plan_ungeprueft_1226 : wer die Mitarbeiter-Dokumente nicht lesen darf, liest neben den Stunden, dass sie ohne Nachweise gerechnet sind. Erfundene Welt.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as R } from "react-dom/server";
import { besterPlanSicht, ohneNachweise } from "../sicht.js";
import { besterPlanAntwortAus } from "../josan.js";
import { planUngeprueftSetzen } from "../schalter.js";
import { BesterPlanZeile } from "../BesterPlanVorSenden.jsx";
import { planKarte } from "../../../wilyPlattform1224/daten/smartPlan.js";

const SATZ = "Ohne Nachweise gerechnet. Es können mehr Stunden offen sein.", S1 = "21.12-27.12.26|1|4";
const stand = { weeks: [], sd: { mitarbeiter: [{ id: "m7", name: "Ida Beispiel" }] }, fuhrpark: { fahrzeuge: [], zuordnungen: [] } };
const option = (mehr = {}) => ({ id: "option-1", rang: 1, titel: "1 Person springt ein", minutenGerettet: 450, minutenOffen: 9450, stunden: { gerettet: "7,5 Std.", offen: "157,5 Std." }, woche: [{ schichtId: S1, baustelle: "Beispielhausen Bf", segment: { von: 1000, bis: 1480 } }],
  schritte: [{ schichtId: S1, personId: "m7", text: "200 HELFER auf „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: [] }], handarbeit: [], ...mehr });
const V = (nichtGelesen, o = option()) => ({ gelesen: true, lage: { danach: { minutenOffen: 9900, stunden: { offen: "165 Std." } } }, optionen: o ? [o] : [], ueberblick: "", nichtGelesen });
const FUHRPARK = ["Fahrzeiten", "Mitarbeiter-Dokumente"], LEITUNG = ["Fahrzeiten"];
const alles = (v) => { const k = planKarte({ V: v, stand, titelVon: (o) => o.titel }), f = besterPlanAntwortAus({ V: v, stand }), sicht = besterPlanSicht(v, {});
  return { smart: `${k.satz} ${k.danach}`, wily: f.saetze.map((x) => x.text).join(" "), karte: R(h(BesterPlanZeile, { sicht, ungeprueft: ohneNachweise(v) })), mitSenden: R(h(BesterPlanZeile, { sicht, senden: { kopf: "15 Personen bekommen den Plan.", offen: "165 Std. bleiben offen in 8 Schichten.", wer: [] }, ungeprueft: ohneNachweise(v) })) }; };
const mal = (t) => t.split(SATZ).length - 1;
afterEach(() => planUngeprueftSetzen(null));

describe("planung:plan_ungeprueft_1226", () => {
  it("an, Dokumente nicht gelesen : an jeder Stelle genau einmal, mit und ohne besseren Plan", () => {
    planUngeprueftSetzen(true);
    for (const v of [V(FUHRPARK), V(FUHRPARK, null), V(FUHRPARK, option({ titel: "" }))]) for (const [wo, t] of Object.entries(alles(v))) expect(mal(t), wo).toBe(1);
    expect(planKarte({ V: V(FUHRPARK, option({ titel: "" })), stand, titelVon: (o) => o.titel }).satz).toBe(`157,5 Std. blieben offen. ${SATZ}`);   // ohne Titel steht die Zahl im ersten Satz, auch in der Schublade (lade.js)
  });
  it("an, alles gelesen : kein Wort mehr als vorher", () => { planUngeprueftSetzen(false); const vorher = alles(V(LEITUNG)); planUngeprueftSetzen(true); expect(alles(V(LEITUNG))).toEqual(vorher); });
  it("aus : wie vorher, auch ohne Dokumente", () => { planUngeprueftSetzen(false); for (const t of Object.values(alles(V(FUHRPARK)))) expect(mal(t)).toBe(0); expect(alles(V(FUHRPARK)).smart).toBe("1 Person könnte einspringen. 157,5 Std. blieben offen."); });
  it("nichts gelesen : die Karte sagt das, nicht diesen Satz", () => { planUngeprueftSetzen(true); expect(ohneNachweise(null)).toBe(""); expect(ohneNachweise({ gelesen: false, nichtGelesen: FUHRPARK })).toBe(""); });
});
