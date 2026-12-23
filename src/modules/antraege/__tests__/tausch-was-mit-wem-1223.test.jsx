// MA-TELEFON 23.12.2026 — la carte de sa propre demande de Tausch nomme la Schicht et le collègue. Données inventées.
import { it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";
import TauschWasMitWem from "../components/TauschWasMitWem.jsx";
const a = { typ: "tausch", zielMitarbeiterId: "m-2", schichtRef: { label: "Do., 24.12.2026 · Musterstadt Gbf · 07:00" } }; const text = (x, m = [{ id: "m-2", name: "Alba Testmann" }]) => r(h(TauschWasMitWem, { a: x, mitarbeiter: m })).replace(/<[^>]+>/g, "");
it("nomme la Schicht et le collègue ; dit quand le nom n'est pas lu ; rien pour un Vorschuss ou une demande ancienne vide", () => {
  expect(text(a)).toBe("Do., 24.12.2026 · Musterstadt Gbf · 07:00 · mit Alba Testmann"); expect(text(a, null)).toMatch(/mit Name nicht geladen$/);
  expect(text({ ...a, typ: "vorschuss" })).toBe(""); expect(text({ typ: "tausch" })).toBe("");
  expect(readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8")).toContain("<TauschWasMitWem a={a} mitarbeiter={mitarbeiter} />");
});
