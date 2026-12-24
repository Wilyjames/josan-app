// MA-3 · 24.12.2026 — la réponse arrivée trop tard se dit à la personne, même quand la carte a quitté la liste. Données inventées.
import { it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import UebergabeNichtGezaehlt from "../../modules/material/components/UebergabeNichtGezaehlt.jsx";
const W = { id: "b-1", details: { annahme: "voll" }, fehler: "Diese Übergabe wurde bereits beantwortet" };
const bild = (p) => r(h(UebergabeNichtGezaehlt, { warten: [W], offen: [], bewegungen: [{ id: "b-1", artikelId: "a-1", annahme: "abgelehnt" }], artikelVon: () => ({ name: "Probe-Kabel" }), ...p }));
it("nomme l'article, ma réponse et celle qui compte", () => { const t = bild().replace(/<[^>]+>/g, ""); expect(t).toContain("Probe-Kabel"); expect(t).toContain("Deine Antwort zählt nicht: „Alles angenommen“"); expect(t).toContain("„Abgelehnt“"); expect(t).toContain("Verstanden"); });
it("ancienne confirmation sans « annahme » = tout accepté ; remise introuvable : la phrase du serveur", () => {
  expect(bild({ warten: [{ ...W, details: { annahme: "abgelehnt" } }], bewegungen: [{ id: "b-1", empfangBestaetigt: "2027-01-05" }] })).toContain("„Alles angenommen“");
  expect(bild({ bewegungen: [] })).toContain("bereits beantwortet");
});
it("rien tant que la réponse attend, ou que la carte est encore là (elle le dit elle-même)", () => { expect(bild({ warten: [{ ...W, fehler: undefined }] })).toBe(""); expect(bild({ offen: [{ id: "b-1" }] })).toBe(""); expect(bild({ warten: [] })).toBe(""); });
