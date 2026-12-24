// 24.12.2026 (COORD 19:39) : in der Produktion fehlen Eingaben, keine Rechnung. Jede fehlende Quelle steht EINMAL in der Zeile « In diesen Kosten fehlt »
// und führt mit einem Klick zu ihrem eigenen Schirm. Stand der Produktion nachgestellt : 16 Artikel ohne Preis, nichts in Unterkunft, Fuhrpark-Kosten, Schulungen, PSA.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { kostenFehlen, eineZeile } from "../../modules/statistik/kostenFehlen1224.js";
import { fehltInKosten } from "../../modules/statistik/fehltInKosten1224.js";
import FehltInKosten from "../../modules/statistik/components/FehltInKosten.jsx";

const HEUTE = "2026-12-24";
const artikel = Array.from({ length: 16 }, (_, i) => ({ id: "a" + i, name: "Artikel " + (i + 1), einheit: "Stück" }));
const WELT = { material: { inventar: artikel, bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "a0", menge: 2 }], miete: [] },
  fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", name: "Bus" }], kfzKosten: [], versicherungen: [{ id: "v1", fahrzeugId: "f1", beitrag: 120 }], ereignisse: [] },
  unterkunft: { liste: [], vertraege: [], zahlungen: [] }, schulungen: [], psa: [] };
const liste = () => eineZeile(fehltInKosten({ st: { alleKosten: [{ id: "v", quelle: "fuhrpark_versicherung", kategorie: "steuern", betrag: 120, datum: "2026-12-01" }], ungelesen: {}, erfassung: { material: { bewegungen: 1, ohnePreis: ["2026-12-03"] } } },
  periode: "monat", anker: "2026-12-15", heute: HEUTE }), kostenFehlen(WELT, HEUTE));

describe("eine Zeile, jede fehlende Quelle einmal, mit ihrem Schirm", () => {
  it("die fünf Quellen der Produktion stehen da, jede genau einmal", () => {
    const l = liste(), je = (k) => l.filter((x) => x.key === k);
    for (const k of ["material", "unterkunft", "fuhrpark", "schulungen", "psa"]) expect(je(k).length, k).toBe(1);
    expect(new Set(l.map((x) => x.wort)).size, "kein Wort zweimal").toBe(l.length);
  });
  it("jede führt zu ihrem eigenen Schirm, nicht zu Finanzen", () => {
    const ziel = Object.fromEntries(liste().map((x) => [x.key, x.view]));
    expect(ziel).toMatchObject({ material: "material", unterkunft: "unterkunft", fuhrpark: "fzkosten", schulungen: "schulungen", psa: "psakleidung" });
  });
  it("Material nennt die Artikel ohne Preis ; Schulungen und PSA sagen « nichts erfasst »", () => {
    const l = liste(), m = l.find((x) => x.key === "material");
    expect((m.teile || []).map((t) => t.text).join(" ")).toContain("16 Artikel ohne Preis");
    expect(l.find((x) => x.key === "schulungen").grund).toBe("nichts erfasst");
    expect(l.find((x) => x.key === "psa").grund).toBe("nichts erfasst");
  });
  it("ist etwas eingetragen und hat einen Betrag, steht das Modul nicht mehr da", () => {
    const voll = { ...WELT, schulungen: [{ id: "s1", thema: "Sipo", kosten: 80, datum: "2026-12-02" }], psa: [{ id: "p1", artikelName: "Weste", betrag: 25, datum: "2026-12-03" }] };
    const l = eineZeile([], kostenFehlen(voll, HEUTE));
    expect(l.some((x) => x.key === "schulungen" || x.key === "psa")).toBe(false);
  });
  it("am Schirm : fünf Knöpfe mit dem Ziel, für ein Profil mit diesen Schirmen", () => {
    const html = renderToStaticMarkup(<FehltInKosten fehlt={{ liste: liste() }} drole="chefin" goto={() => {}} />);
    for (const v of ["material", "unterkunft", "fzkosten", "schulungen", "psakleidung"]) expect(html, v).toContain(`data-ziel="${v}"`);
  });
});
