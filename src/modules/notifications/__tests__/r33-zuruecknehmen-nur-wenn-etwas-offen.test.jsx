// ============================================================
//  R33 · Etappe 3 — « ↩ Alle-gelesen zurücknehmen » ohne etwas zum Zurücknehmen.
//
//  Gemessen im Browser (Demo, Mitarbeiter Milan Alder, erster Besuch): die
//  offene Glocke bot den Knopf an, obwohl nie „Alle als gelesen“ geklickt
//  wurde. Der Klick verlangte einen Grund und endete in « Keine
//  Lesemarkierung zum Zurücknehmen ». Jetzt fragt die Glocke vorher dasselbe
//  Journal (lesemarkierungOffen.js), mit den drei Regeln der Porte.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { notifKey } from "../repository.js";
import NotificationBell from "../components/NotificationBell.jsx";
import { offenerLot, lesemarkierungNs } from "../lesemarkierungOffen.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const MELDUNG = { id: "antrag:a1", an: "ma:dorian-hellmann", typ: "antrag", prioritaet: "wichtig",
  titel: "Antrag genehmigt", text: "", created_at: new Date().toISOString(), gelesen_am: null, bestaetigt_am: null };

function rendere(offen) {
  queryClient.setQueryData(["notifications", notifKey(WHO)], [MELDUNG]);
  if (offen !== undefined) queryClient.setQueryData(["notifications", "lesemarkierung-offen", lesemarkierungNs(WHO)], offen);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who: WHO, quittiert: true, toast: () => {} })));
}

beforeEach(() => {
  vi.stubGlobal("window", { location: { href: "https://app.example/?notif=antrag:a1" } });
});
afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

describe("die Glocke bietet das Zurücknehmen nur an, wenn ein Lot offen ist", () => {
  it("nie „Alle als gelesen“ geklickt → kein Knopf", () => {
    const html = rendere(false);
    expect(html).toContain("Antrag genehmigt");
    expect(html).not.toContain("Alle-gelesen zurücknehmen");
  });
  it("Journal noch nicht gelesen → kein Knopf (nichts wird versprochen)", () => {
    expect(rendere(undefined)).not.toContain("Alle-gelesen zurücknehmen");
  });
  it("ein offener Lot → der Knopf steht da", () => {
    expect(rendere(true)).toContain("Alle-gelesen zurücknehmen");
  });
});

describe("offenerLot spricht die drei Ablehnungen der Porte", () => {
  const ns = "ma:dorian-hellmann";
  const lot = { aktion: "notifications_alle_gelesen", ref: ns, ts: "t2", details: { ids: ["x"] } };
  it("kein Lot, ein fremder Lot, ein leerer Lot → null", () => {
    expect(offenerLot([], ns)).toBe(null);
    expect(offenerLot([{ ...lot, ref: "ma:anderer" }], ns)).toBe(null);
    expect(offenerLot([{ ...lot, details: { ids: [] } }], ns)).toBe(null);
  });
  it("schon zurückgenommen → null; sonst der Lot", () => {
    const zurueck = { aktion: "notifications_lesemarkierung_zurueckgenommen", ref: ns, details: { lot: "t2" } };
    expect(offenerLot([zurueck, lot], ns)).toBe(null);
    expect(offenerLot([lot], ns)).toBe(lot);
  });
  it("derselbe Schlüssel wie nsVon der Porte", () => {
    expect(lesemarkierungNs({ art: "ma", id: "a" })).toBe("ma:a");
    expect(lesemarkierungNs({ art: "dispo", drole: "qm" })).toBe("dispo:qm");
    expect(lesemarkierungNs(null)).toBe("global");
  });
});
