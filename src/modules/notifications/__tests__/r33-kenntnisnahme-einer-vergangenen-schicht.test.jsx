// ============================================================
//  R33 · Etappe 3 — „ZUR KENNTNIS GENOMMEN“ AUF EINER VERGANGENEN SCHICHT
//  BLIEB OHNE WIRKUNG, DER ZÄHLER HING FÜR IMMER.
//
//  Weg (Mitarbeiter): „Schicht geändert“ ist `kritisch`
//  (ereignisse.js, schicht_aenderung). Der Mitarbeiter reagiert nicht vor dem
//  Einsatztag. Danach nimmt `aktionenFuer` (n°191) Bestätigen/Ablehnen weg und
//  setzt das §5-Pflichtaccusé „Zur Kenntnis genommen“ (kind bestaetigen) ein —
//  ausdrücklich „accuser réception n'est pas confirmer une Schicht“.
//  Die Glocke schickte aber JEDES `bestaetigen` auf einer Schicht-Meldung an
//  `onEntscheidung` (die echte Schicht-Bestätigung); die lehnt nach Schicht-
//  ende ab („nachträglich bestätigt nur die Einsatzleitung“) → kein Accusé.
//  `zaehleUngelesen` zählt kritisch ohne `bestaetigt_am` → Badge bleibt.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const spion = vi.hoisted(() => ({ props: null, bestaetigen: [], liste: [] }));
vi.mock("../hooks.js", () => ({
  useNotifications: () => ({
    list: spion.liste, laedt: false, bereit: true,
    markGelesen: () => {}, markAlleGelesen: () => {},
    bestaetigen: (id) => { spion.bestaetigen.push(id); },
    ablehnen: () => {}, erinnern: () => {}, refresh: () => {},
    markUngelesen: () => {}, quittungZuruecknehmen: () => {},
    letzteLesemarkierungZuruecknehmen: () => {}, ablehnungGrundKorrigieren: () => {},
  }),
}));
vi.mock("../components/NotificationCenter.jsx", () => ({
  default: (props) => { spion.props = props; return null; },
}));

const { queryClient } = await import("../../../data/queryClient.js");
const { aktionenFuer, zaehleUngelesen } = await import("../logic.js");
const { default: NotificationBell } = await import("../components/NotificationBell.jsx");

const WHO = { art: "ma", id: "dorian-hellmann" };
// Montag 05.10.2026, Tag 0 → längst vorbei am 27.10.
const MELDUNG = { id: "schicht-aend:1", an: "ma:dorian-hellmann", typ: "schicht_aenderung",
  prioritaet: "kritisch", titel: "Schicht geändert", text: "",
  ziel: { tab: "plan", weekTag: "05.10-11.10.26", block: 0, tag: 0 },
  created_at: "2026-10-01T08:00:00.000Z", gelesen_am: "2026-10-01T09:00:00.000Z", bestaetigt_am: null };

beforeEach(() => {
  spion.props = null; spion.bestaetigen = []; spion.liste = [MELDUNG];
  vi.stubGlobal("window", { location: { href: "https://app.example/?notif=schicht-aend:1" } });
});
afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

describe("R33 · Kenntnisnahme einer vergangenen Schicht-Änderung", () => {
  it("die Glocke zählt die Meldung, und angeboten wird nur „Zur Kenntnis genommen“", () => {
    expect(zaehleUngelesen([MELDUNG])).toBe(1);
    const akt = aktionenFuer(MELDUNG, { now: new Date("2026-10-27T10:00:00") });
    expect(akt.filter((a) => a.kind === "bestaetigen").map((a) => a.label)).toEqual(["Zur Kenntnis genommen"]);
  });

  it("der Klick quittiert die Meldung — ohne die abgelaufene Schicht-Bestätigung zu verlangen", async () => {
    const entscheidung = vi.fn(async () => false); // wie App.jsx nach Schichtende
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(NotificationBell, { who: WHO, onEntscheidung: entscheidung, toast: () => {} })));
    expect(spion.props, "Panel offen").toBeTruthy();
    const ack = aktionenFuer(MELDUNG, { now: new Date("2026-10-27T10:00:00") })
      .find((a) => a.kind === "bestaetigen");
    await spion.props.onAktion(MELDUNG, ack);
    expect(entscheidung, "Kenntnisnahme ist keine Schicht-Bestätigung").not.toHaveBeenCalled();
    expect(spion.bestaetigen, "das Accusé wird gesetzt — der Zähler fällt").toEqual(["schicht-aend:1"]);
  });
});
