// MA-1 · 24.12.2026 — le conducteur dont le Führerschein court à sa fin : la ligne et « Im Team melden » restent en haut (22.12.), la première de la liste vient après elle.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("react-dom", async (orig) => ({ ...(await orig()), createPortal: (el) => <main>{el}</main> }));
vi.mock("../../modules/zwillingMa/schalter.js", async (orig) => ({ ...(await orig()), maZwillingSichtbarAn: () => true, maErweitertAn: () => false }));
const { DeinStandKetteKarte } = await import("../../modules/maHeute/components/DeinStand.jsx");
const { maKette } = await import("../../modules/maHeute/maKette.js");
const { fuehrerscheinStatus } = await import("../../modules/fuhrpark/logic.js");

const kette = (bis) => maKette({ schicht: { datum: "2026-12-23", von: "06:00", ort: "Testdorf BÜ", duFaehrst: true }, fahrt: null, fahrzeug: { kennzeichen: "XX-UE 103" },
  fuehrerschein: fuehrerscheinStatus({ nummer: "ERFUNDEN", gueltigBis: bis }, new Date("2026-12-23T12:00:00")), unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-23" });
const LN = { id: "ln-1", verb: "Leistungsnachweise offen", zahl: 5, g: 0, sub: "", tuer: () => {} };
const zeig = (k, naechste) => { const h = renderToStaticMarkup(<DeinStandKetteKarte kette={k} ein={{ bereit: false, naechste, zeilen: [], anzahl: 1, nichtGelesen: [] }} tueren={{ chat: () => {} }} danach={{}} />), i = h.indexOf("<main>"); return { oben: i < 0 ? h : h.slice(0, i), unten: i < 0 ? "" : h.slice(i) }; };

describe("Heute · ce que la chaîne du conducteur demande", () => {
  it("reste en haut quand la liste commence par autre chose ; la ligne de la liste vient après, une fois", () => {
    const { oben, unten } = zeig(kette("2027-01-05"), LN);
    expect(oben).toContain("Führerschein verlängern"); expect(oben).toContain("Im Team melden"); expect(oben).not.toContain("Leistungsnachweise offen");
    expect(unten).toContain("Leistungsnachweise offen"); expect(unten).not.toContain("Führerschein verlängern");
  });
  it("rien à demander dans sa chaîne : pas de ligne en haut", () => {
    const { oben, unten } = zeig(kette("2030-01-05"), LN);
    expect(oben).not.toContain("Als Nächstes"); expect(unten).toContain("Leistungsnachweise offen");
  });
});
