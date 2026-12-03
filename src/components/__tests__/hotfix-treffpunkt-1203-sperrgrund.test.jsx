// ============================================================
//  HOTFIX TREFFPUNKT (03.12, M9) — UN CHAMP FERMÉ PAR UN DROIT LE DIT EN CLAIR.
//  Propriétaire : « les treffpunkt ne sont pas einstellbar au niveau du planning… quand on écrit ça ne donne pas ».
//  Cause (M3) : plan:treffpunkt_nur_uk_kraft AN → le champ Kasten est readOnly pour qui n'est ni master, chefin,
//  unterkunft ni kraftstoff ; le motif ne vivait que dans le `title`, invisible au téléphone.
//  `sperrGrund` : dit sous le champ (🔒 + motif) et dans le title, SEULEMENT si le champ est fermé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GeduldigesFeld from "../GeduldigesFeld.jsx";

const GRUND = "Treffpunkt: nur Unterkunft- und Kraftstoff-Verwaltung";
const rendu = (p) => renderToStaticMarkup(createElement(GeduldigesFeld, { value: "Tor 3", onCommit: () => {}, ankerName: "kasten-treffpunkt", ...p }));

describe("GeduldigesFeld · sperrGrund (hotfix Treffpunkt 03.12)", () => {
  it("fermé (readOnly) : la ligne 🔒 + motif est VISIBLE sous le champ, et le title porte le même motif", () => {
    const html = rendu({ readOnly: true, sperrGrund: GRUND });
    expect(html).toContain('data-anker="kasten-treffpunkt-gesperrt"');
    expect(html).toContain(`🔒 ${GRUND}`);
    expect(html).toContain(`title="${GRUND}"`);
    expect(html).not.toContain("Wird geprüft, wenn das Feld verlassen wird");
    expect(html).not.toContain("sperrGrund");   // la prop n'atterrit pas dans le DOM
  });
  it("fermé (disabled) : même ligne", () => {
    expect(rendu({ disabled: true, sperrGrund: GRUND })).toContain(`🔒 ${GRUND}`);
  });
  it("ouvert : sperrGrund ne dit RIEN — le champ est celui d'hier, à l'octet", () => {
    const hier = rendu({});
    expect(rendu({ sperrGrund: GRUND })).toBe(hier);
    expect(rendu({ readOnly: false, sperrGrund: GRUND })).toBe(rendu({ readOnly: false }));
  });
  it("sans sperrGrund : un champ fermé est rendu comme hier (aucun autre champ ne change)", () => {
    expect(rendu({ readOnly: true, title: "Projektnummer" })).not.toContain("🔒");
    expect(rendu({ disabled: true, title: "Keine Berechtigung" })).not.toContain("gf-gesperrt");
  });
  it("un refus du magasin passe avant : une seule ligne, celle du refus", () => {
    const html = rendu({ readOnly: true, sperrGrund: GRUND, refusAussen: "Monat abgeschlossen" });
    expect(html).toContain("Monat abgeschlossen");
    expect(html).not.toContain("gf-gesperrt");
  });
});
