// MOD-KOORDINATION 11.11.2026 · 07 — GF ▸ Berichte: der Kopf « BERICHTE DER
// ABTEILUNGEN (n) » zählte ALLE Berichte (auch archivierte) über einer Reihe von
// Kacheln, die nur den letzten je Abteilung zeigt. Zwilling von BUGS-947 S141-7.
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BerichteTab } from "../components/GfCockpit.jsx";

describe("mod-koordination 07 — der Kopf der Kacheln zählt, was er zeigt", () => {
  it("3 laufende Berichte von 2 Abteilungen + 1 archivierter: (2), nicht (4)", () => {
    const berichte = [
      { id: "b1", abteilung: "lohn", titel: "L1 (erfunden)", periode: "tag", datum: "2026-11-09", createdAt: "2026-11-09T16:00:00.000Z", status: "neu" },
      { id: "b2", abteilung: "lohn", titel: "L2 (erfunden)", periode: "tag", datum: "2026-11-10", createdAt: "2026-11-10T16:00:00.000Z", status: "neu" },
      { id: "b3", abteilung: "fuhrpark", titel: "F1 (erfunden)", periode: "tag", datum: "2026-11-10", createdAt: "2026-11-10T15:00:00.000Z", status: "neu" },
      { id: "b4", abteilung: "material", titel: "M1 (erfunden)", periode: "tag", datum: "2026-11-08", createdAt: "2026-11-08T15:00:00.000Z", archiviert: true },
    ];
    const html = renderToStaticMarkup(createElement(BerichteTab, { ko: { berichte, todos: [] }, toast: () => {}, akteur: "chefin" }));
    expect(html).toContain("BERICHTE DER ABTEILUNGEN (2)");
    expect(html).not.toContain("BERICHTE DER ABTEILUNGEN (4)");
  });
});
