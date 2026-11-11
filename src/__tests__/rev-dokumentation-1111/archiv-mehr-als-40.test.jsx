// rev-dokumentation 12 (11.11.2026) — l'archive d'une Abteilung n'affichait
// que ses 40 pièces les plus récentes, SANS LE DIRE : le résumé annonçait
// « 57 », le tableau en montrait 40, et les 17 plus anciennes ne pouvaient
// plus s'ouvrir depuis l'écran. Le tableau dit maintenant combien il en
// montre et offre « Alle anzeigen ». Rendu statique (pas de DOM dans le dépôt).
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArchivTabelle } from "../../modules/dokumentation/components/DokumentationBereich.jsx";

const eintrag = (i) => ({ id: `DOK-2026-FP-${i}-v1`, nummer: `DOK-2026-FP-${String(i).padStart(4, "0")}`, version: 1, art: "monat", schluessel: "2026-09",
  erstelltAm: `2026-09-${String((i % 28) + 1).padStart(2, "0")}T10:00:00Z`, von: "Fuhrpark", stand: "vorlaeufig", dateiId: "f" + i });
const zeilen = (html) => (html.match(/<tr>/g) || []).length;

describe("ArchivTabelle — plus de 40 pièces", () => {
  it("57 pièces : 40 lignes, et le pied dit « 40 von 57 » avec « Alle anzeigen »", () => {
    const html = renderToStaticMarkup(createElement(ArchivTabelle, { archiv: Array.from({ length: 57 }, (_, i) => eintrag(i + 1)) }));
    expect(zeilen(html.split("<tbody>")[1].split("</tbody>")[0])).toBe(40);
    expect(html).toContain("Die neuesten 40 von 57 Dokumentationen");
    expect(html).toContain("Alle anzeigen");
  });
  it("40 pièces ou moins : aucun pied, comme avant", () => {
    const html = renderToStaticMarkup(createElement(ArchivTabelle, { archiv: Array.from({ length: 40 }, (_, i) => eintrag(i + 1)) }));
    expect(html).not.toContain("<tfoot>");
    expect(zeilen(html.split("<tbody>")[1].split("</tbody>")[0])).toBe(40);
  });
});
