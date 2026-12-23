// MA-2 · 23.12.2026 — « Verlust melden » : JosanWahl liest nur <option> als Kinder ; mit <optgroup> war die Artikelliste leer. Welt erfunden.
import { it, expect, vi } from "vitest"; import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server"; import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const H = vi.hoisted(() => ({ texte: null }));
vi.mock("../../modules/fuhrpark/auditFix1208.js", async (o) => ({ ...(await o()), auditFix1208An: () => true }));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async (o) => { const m = await o(); const { optionenVon } = await import("../../modules/gemeinsam/josanWahlOptionen.js"); return { ...m, default: (p) => { H.texte = optionenVon(p.children).map((x) => x.text); return null; } }; });
const { VerlustMaBlatt } = await import("../../modules/material/components/VerlustMaMelden.jsx");
it("alle Artikel wählbar, der eigene zuerst", () => {
  const daten = { inventar: [{ id: "a", name: "Absperrgitter", einheit: "Stück" }, { id: "z", name: "Zange", einheit: "Stück" }], bewegungen: [{ id: "b", artikelId: "z", typ: "ausgabe", menge: 1, baustelle: "Musterstadt", empfaenger: "Berta Muster", ts: "2026-12-20T08:00:00.000Z" }] };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(VerlustMaBlatt, { maName: "Berta Muster", daten, onClose: () => {} })));
  expect(H.texte).toEqual(["— Artikel wählen —", "Zange · bei dir", "Absperrgitter"]);
});
it("Verlust ohne Netz : der Satz behauptet nicht, das Büro habe die Meldung schon", async () => {
  const { verlustWort } = await import("../../modules/material/verlustWort.js"); const da = [{ key: "state:material" }];
  expect(verlustWort([], (x) => x)).toBe("✓ Verlust gemeldet — das Büro prüft deine Meldung"); expect(verlustWort([{ key: "state:ln" }], (x) => x)).toMatch(/^✓/);
  expect(verlustWort(da, (x) => x)).toBe("⏳ Auf diesem Gerät gespeichert. Die Meldung geht hinaus, sobald Netz da ist."); });
