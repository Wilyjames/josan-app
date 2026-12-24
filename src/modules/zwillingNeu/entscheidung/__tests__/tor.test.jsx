import { it, expect } from "vitest";
import { entscheidungenNeuAn } from "../tor.jsx";
it("seulement la vue « entscheidungen », seulement clé AN", () => { expect(entscheidungenNeuAn("entscheidungen", () => true)).toBe(true); expect(entscheidungenNeuAn("gfcockpit", () => true)).toBe(false); expect(entscheidungenNeuAn("entscheidungen", () => false)).toBe(false); });

// Ordre du Chef (24.12.2026) : la recherche, les filtres et les boutons des cartes sont dans la page, à leur place d'avant, sans clic de plus.
import { renderToStaticMarkup } from "react-dom/server";
import EntscheidungenSchirm from "../Anschluss.jsx";
it("la file d'avant est en haut, sans rien à ouvrir ; un profil sans le cockpit ne la reçoit pas", () => {
  const mal = (profil, weiteres = () => <p>FRUEHER</p>) => renderToStaticMarkup(<EntscheidungenSchirm profil={profil} weiteres={weiteres} porten={{ quelle: () => ({ stop() {}, neu() {} }) }} />);
  const h = mal("chefin"); expect(h).not.toContain("Bisherige Ansicht");
  expect(h.indexOf("FRUEHER")).toBeGreaterThan(-1); expect(h.indexOf("FRUEHER")).toBeLessThan(h.indexOf("Entscheidungen mit Lösungsweg")); expect(h.slice(0, h.indexOf("FRUEHER"))).not.toContain("<details");
  expect(mal("teamleiter")).not.toContain("FRUEHER"); expect(mal("chefin", null)).not.toContain("mit Lösungsweg");
});
