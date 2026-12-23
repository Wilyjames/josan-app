// MA-3 · 23.12.2026 — zwei Berührungen : Krank, Unfall, Panne, Tausch, Vorschuss stehen in Team ; und eine Dauer liest sich als Dauer.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SchnellMelden from "../SchnellMelden.jsx";
import { SCHNELL } from "../schnellMeldungen.js";
import { schnellStartSetzen, schnellStartNehmen, SCHNELL_MS } from "../../../lib/schnellStart.js";
import { dauerWort, checkinWort } from "../../antraege/logic.js";
import { checkinStatusStufe } from "../../antraege/checkinStatus.js";

beforeEach(() => schnellStartSetzen(null));
const knoepfe = (p) => SchnellMelden(p).props.children[1].props.children;

describe("Schnell melden", () => {
  it("fünf Meldungen, jede öffnet das bestehende Formular", () => {
    const ziele = [], blatt = []; const k = knoepfe({ einreichen: (z) => ziele.push(z), onBlatt: (b) => blatt.push(b) });
    expect(k.map((b) => b.props.children)).toEqual(["Krank", "Unfall", "Panne", "Tausch", "Vorschuss"]);
    k.forEach((b) => b.props.onClick());
    expect(ziele).toEqual([{ modal: "krank" }, { tab: "profil" }, { bereich: "tausch" }, { bereich: "vorschuss" }]); expect(blatt).toEqual(["unfall"]);
    expect(SCHNELL.length).toBe(5);
  });
  it("ohne Weg keine Knöpfe", () => expect(renderToStaticMarkup(<SchnellMelden />)).toBe(""));
  it("« Panne » startet einmal, und nicht mehr nach langer Zeit", () => {
    knoepfe({ einreichen: () => {} })[2].props.onClick();
    expect(schnellStartNehmen("unfall")).toBe(false); expect(schnellStartNehmen("panne")).toBe(true); expect(schnellStartNehmen("panne")).toBe(false);
    schnellStartSetzen("panne", 0); expect(schnellStartNehmen("panne", SCHNELL_MS)).toBe(false);
  });
});
it("Dauer : « 549′ » → « 9 Std. 9 Min. »", () => {
  expect([549, 60, 12, 0, -75].map(dauerWort)).toEqual(["9 Std. 9 Min.", "1 Std.", "12 Min.", "0 Min.", "1 Std. 15 Min."]);
  expect(checkinWort(549, "spaet")).toBe("9 Std. 9 Min. zu spät"); expect(checkinStatusStufe(549).label).toBe("verspätet · 9 Std. 9 Min.");
});
