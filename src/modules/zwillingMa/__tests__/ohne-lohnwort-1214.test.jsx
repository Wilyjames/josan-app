// AUTO-LN pour DOK · 14.12.2026 — sous ma:mein_zwilling_sichtbar_1214, la vue du Mitarbeiter ne dit plus aucun mot de paie
// ni « nicht lesbar » ; AUS (et vue du bureau) : le rendu d'aujourd'hui à l'octet. Données fictives.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ketteBauen } from "../kette.js";
import { ZwillingMaDarstellung } from "../ZwillingMaAnsicht.jsx";
import { maKetteOhneLohnwort, ohneLohnwort } from "../ohneLohnwort.js";
import { MA_ZWILLING_SICHTBAR_SCHALTER } from "../schalter.js";

afterEach(() => { schalterLeserSetzen(null); });
const karte = (k) => schalterLeserSetzen(k === null ? null : () => k);
const HEUTE = "2026-12-14";
const QUELLEN = {
  schichten: { ok: true, daten: { faellige: [], bestaetigt: 2 } },
  ln: { ok: false, grund: "42501" },
  kraftstoff: { ok: true, daten: { anfragen: [], lohnabzuege: [{ id: "l1", status: "vorgeschlagen", monat: "2026-11", betrag: 40, createdAt: "2026-12-01" }] } },
  fuhrpark: { ok: true, daten: { pannen: [] } },
  unterkunft: { ok: true, daten: {} },
  glocken: { ok: true, daten: [] },
};
const kette = (sicht = "ma") => ketteBauen({ quellen: QUELLEN, heute: HEUTE, sicht, ma: { id: "ma-1" } });
const html = (sicht = "ma") => renderToStaticMarkup(<ZwillingMaDarstellung kette={kette(sicht)} sicht={sicht} titel="T" />);
const LOHN = /lohn/i;

describe("AUS : à l'octet", () => {
  for (const [wie, k] of [["sans carte", null], ["absente", {}], ["aus", { [MA_ZWILLING_SICHTBAR_SCHALTER]: "aus" }]]) {
    it(wie, () => {
      karte(k);
      const k0 = kette();
      expect(maKetteOhneLohnwort(k0, { an: false })).toBe(k0);
      const h = html();
      expect(h).toMatch(LOHN);            // le constat d'aujourd'hui : le mot y est
      expect(h).toContain("nicht lesbar");
    });
  }
});

describe("AN, vue du Mitarbeiter", () => {
  it("aucun mot de paie, aucun « nicht lesbar » ; le domaine illisible ne s'affiche pas ; la retenue reste, dite « Abzug »", () => {
    karte({ [MA_ZWILLING_SICHTBAR_SCHALTER]: "an" });
    const h = html();
    expect(h).not.toMatch(LOHN);
    expect(h).not.toMatch(/nicht lesbar/i);
    expect(h).not.toContain('data-bereich="ln"');
    expect(h).toContain("Abzug Kraftstoff");
    expect(h).toMatch(/Einbehalt/);
  });
  it("la vue du bureau ne change pas (le mot reste là où il est un métier)", () => {
    karte({ [MA_ZWILLING_SICHTBAR_SCHALTER]: "an" });
    const an = html("buero");
    karte(null);
    expect(an).toBe(html("buero"));
  });
  it("aucun calcul touché : mêmes fils, mêmes montants, mêmes compteurs hors « nicht lesbar »", () => {
    const k0 = kette();
    const k1 = maKetteOhneLohnwort(k0, { an: true, sicht: "ma" });
    const f0 = k0.bereiche.filter((b) => b.lesbar).flatMap((b) => b.faeden);
    const f1 = k1.bereiche.flatMap((b) => b.faeden);
    expect(f1.map((f) => [f.id, f.betrag, f.am, f.erledigt])).toEqual(f0.map((f) => [f.id, f.betrag, f.am, f.erledigt]));
    expect({ ...k1.zusammenfassung, nichtLesbar: null }).toEqual({ ...k0.zusammenfassung, nichtLesbar: null });
    expect(k0.bereiche.some((b) => !b.lesbar)).toBe(true);   // l'entrée n'est pas modifiée
  });
  it("les libellés", () => {
    expect(ohneLohnwort("genehmigt — wird vom Lohn einbehalten")).toBe("genehmigt — wird einbehalten");
    expect(ohneLohnwort("Lohnabzug vorgeschlagen — die Lohnbuchhaltung entscheidet")).toBe("Abzug vorgeschlagen — das Büro entscheidet");
    expect(ohneLohnwort("Lohnbuchhaltung")).toBe("Büro");
    expect(ohneLohnwort("Schicht")).toBe("Schicht");
  });
});
