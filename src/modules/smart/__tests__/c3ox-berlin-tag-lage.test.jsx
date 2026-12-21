// ============================================================
//  M3 c3ox (29.11.2026) · SMART — « Wartet auf dein Ja · seit JJ.MM.AAAA »
//
//  Lage.jsx l.139 : `anzeigeTag` sait lire un instant à Berlin ; on le coupait
//  avant (`String(e.seit).slice(0, 10)`), et un brouillon noté à 00:30 à Berlin
//  s'affichait « seit » la veille. Rendu réel (react-dom/server), comme le banc
//  G2 de modules/assistent/__tests__/handeln-g124.test.jsx.
//  Cas : hiver 00:30, été 01:30, bascule du 25.10, sans fuseau, jour seul, illisible.
//  Rouge sur 3cfd9a20df, vert sur la pointe, sous tout fuseau de machine.
//  Personnes inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { auftragNeu, STUFE } from "../../../lib/assistent/auftraege.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import { ENTWURF_PRAEFIX } from "../../assistent/handeln.js";
import Lage from "../components/Lage.jsx";

const JETZT = "2026-11-29T08:00:00.000Z";
const AKTEUR = { name: "Eva Einsatz", rolle: "einsatzleiter" };
// [cas, seit, jour de Berlin attendu (JJ.MM.AAAA)]
const FAELLE = [
  ["hiver, 00:30 à Berlin", "2026-11-28T23:30:00Z", "29.11.2026"],
  ["été, 01:30 à Berlin", "2026-07-14T23:30:00.000Z", "15.07.2026"],
  ["bascule du 25.10, 00:30 CEST", "2026-10-24T22:30:00Z", "25.10.2026"],
  ["bascule du 25.10, 00:30 CET le 26.10", "2026-10-25T23:30:00Z", "26.10.2026"],
  ["sans fuseau (lu en UTC)", "2026-11-28T23:30:00", "29.11.2026"],
];

function zeile(seit) {
  const e = auftragNeu({ titel: ENTWURF_PRAEFIX + "Erinnern", stufe: STUFE.VORBEREITEN, person: AKTEUR, zeit: seit });
  const html = renderToStaticMarkup(createElement(Lage, {
    lage: lageFuer("einsatzleiter", null, { jetzt: JETZT, quellen: { auftraege: [e] } }),
    drole: "einsatzleiter", jetzt: JETZT, relaisLaden: () => null, radarLaden: () => [], onGehZu: () => {},
  }));
  const ab = html.indexOf('data-anker="start.entwurf"');
  expect(ab, "la ligne du brouillon").toBeGreaterThan(-1);
  const sub = /<span class="sx-tun-sub"><span>([^<]*)<\/span>/.exec(html.slice(ab));
  return sub && sub[1];
}

describe("Lage · « Wartet auf dein Ja · seit … » : le jour de Berlin", () => {
  beforeEach(() => _readFromFuerBank({ "josan.handeln": "ein" }));
  afterEach(() => _readFromFuerBank({}));
  for (const [fall, seit, tag] of FAELLE) {
    it(`${fall} → seit ${tag}`, () => {
      expect(zeile(seit)).toBe(`Erinnern · seit ${tag}`);
    });
  }
  it("jour seul : inchangé", () => {
    expect(zeile("2026-11-20")).toBe("Erinnern · seit 20.11.2026");
  });
  it("illisible : passe tel quel, comme avant (anzeigeTag ne reformate pas ce qui n'est pas une date)", () => {
    expect(zeile("kaputt")).toBe("Erinnern · seit kaputt");
  });
});
