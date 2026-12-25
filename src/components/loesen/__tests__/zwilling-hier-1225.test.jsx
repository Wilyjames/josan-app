// ZWILLING-SMART-2 (25.12.2026) · Der Zwilling in jedem Schirm : Satz, Lösung, « Im Zwilling ansehen ». Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { hierBleibt, hierNach, hierWar } from "../hierBleibt.js";
import ZwillingHier from "../ZwillingHier.jsx";
import Teil from "../ZwillingHierTeil.jsx";
import { loestSetzen } from "../schalter.js";
import { folgenVorGesteSetzen } from "../../../modules/zwillingFolgen/schalter.js";
import "../../../lib/zwilling/loesen/ausfuehren.js";
const D = [{ id: "anfrage:1", name: "Probe" }], wer = (drole) => () => ({ drole, id: "k", name: "Test", jetzt: new Date() });
afterEach(() => { loestSetzen(null); folgenVorGesteSetzen(null); });
describe("ZwillingHier", () => {
  it("ein Schalter aus, keine Sache oder keine Ursache : nichts", () => {
    const h = (p) => renderToStaticMarkup(<ZwillingHier ursache="beleg" dinge={D} satz="S" {...p} />); expect(h()).toBe(""); loestSetzen(true); folgenVorGesteSetzen(false); expect(h()).toBe(""); loestSetzen(false); folgenVorGesteSetzen(true); expect(h()).toBe(""); loestSetzen(true); expect(h({ dinge: [] })).toBe(""); expect(h({ ursache: "" })).toBe("");
  });
  it("der Satz des Schirms steht da ; ohne Lösung und ohne Satz : nichts, nie ein leerer Kasten", () => {
    expect(renderToStaticMarkup(<Teil ursache="beleg" dinge={D} satz="Ohne Beleg bleibt die Ausgabe offen." wer={wer("kraftstoff")} />)).toContain("Ohne Beleg bleibt die Ausgabe offen."); expect(renderToStaticMarkup(<Teil ursache="gibtsnicht" dinge={D} wer={wer("")} />)).toBe("");
  });
  it("der Schirm nimmt die Sache aus seiner Liste : Ergebnis und « Rückgängig » bleiben, bis es zurückgenommen ist", () => {
    const A = { id: "a" }, B = { id: "b" }, C = { id: "c" }; expect(hierBleibt(null, [A, null])).toEqual({ alle: [A], weg: false }); const war = hierNach(null, [A, B], { getan: ["a", "b"] }); expect(hierBleibt(war, [])).toEqual({ alle: [A, B], weg: true });
    expect(hierBleibt(war, [B, C])).toEqual({ alle: [A, B, C], weg: false }); expect(hierNach(null, [A], { getan: [] })).toBe(null); const z = hierNach(war, war, { getan: ["a"], zurueckgenommen: true }); expect(hierBleibt(hierWar(z, []), []).alle).toEqual([A, B]); expect(hierWar(z, [A])).toBe(z); expect(hierWar(z, [B, A, C])).toBe(null); expect(hierWar(war, [A, B])).toBe(war);
  });
});
