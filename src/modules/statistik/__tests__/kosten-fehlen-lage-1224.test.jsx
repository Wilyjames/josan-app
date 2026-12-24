// Z0 (24.12.2026) — « Welche Kosten fehlen? » in der Lage der Geschäftsführung : dieselbe Rechnung wie Wily und die Statistik ; nichts fehlt : nichts zu sehen. Erfunden.
import { it, expect } from "vitest"; import { renderToStaticMarkup } from "react-dom/server"; import fs from "node:fs";
import { kostenLageSicht, KostenLageBild } from "../components/KostenFehlenLage.jsx"; import { kostenFehlen } from "../kostenFehlen1224.js";
const artikel = (n, preis = 0) => Array.from({ length: n }, (_, i) => ({ id: `a${i}`, name: `Artikel ${i}`, preis }));
const M = kostenFehlen({ material: { inventar: artikel(10), bewegungen: [], miete: [] }, fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101" }], kfzKosten: [], versicherungen: [], ereignisse: [] }, psa: null, schulungen: [{ id: "s", thema: "X", kosten: 5 }] }, "2026-12-24");
const html = (p) => renderToStaticMarkup(<KostenLageBild {...p} />), klar = (h) => h.replace(/<style>[^<]*<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
it("die Phrase nennt die Bereiche ; ein nicht gelesener Bereich steht dabei und zählt nie als 0 ; was einen Betrag hat, fehlt in der Liste", () => {
  const s = kostenLageSicht(M);
  expect(s.satz).toBe("Es fehlen Beträge in 2 Bereichen: Material und Fuhrpark. Nicht gelesen: PSA.");
  expect(s.zeilen.map((z) => [z.key, z.text, z.stand])).toEqual([["material", "10 Artikel ohne Preis", "fehlt"], ["fuhrpark", "1 Fahrzeug ohne Kosten", "fehlt"], ["psa", "nicht gelesen", "ungelesen"]]);
});
it("nichts fehlt, alles gelesen : nichts zu sehen ; nur Ungelesenes : es wird gesagt, keine Zahl", () => {
  expect(kostenLageSicht(kostenFehlen({ material: { inventar: artikel(3, 2), bewegungen: [], miete: [] } }, "2026-12-24"))).toBe(null); expect(kostenLageSicht(null)).toBe(null); expect(html({ sicht: null })).toBe("");
  expect(kostenLageSicht(kostenFehlen({ material: null }, "2026-12-24")).satz).toBe("Nicht gelesen: Material.");
});
it("zu : eine Zeile und « Ansehen » ; auf : je Bereich, was fehlt ; « Eintragen » nur zu einem Schirm des eigenen Menüs, nie bei Ungelesenem", () => {
  const sicht = kostenLageSicht(M), zu = html({ sicht, onAuf: () => {} }), auf = html({ sicht, auf: true, onAuf: () => {}, geh: () => {}, kann: (v) => v === "material" });
  expect(zu).not.toContain("<ul"); expect(klar(zu)).toBe("Es fehlen Beträge in 2 Bereichen: Material und Fuhrpark. Nicht gelesen: PSA. Ansehen");
  expect(klar(auf)).toBe("Es fehlen Beträge in 2 Bereichen: Material und Fuhrpark. Nicht gelesen: PSA. Schließen Material 10 Artikel ohne Preis Eintragen Fuhrpark 1 Fahrzeug ohne Kosten PSA nicht gelesen");
  expect(auf.match(/data-geste="kosten-fehlen-oeffnen"/g)).toHaveLength(1);
});
it("die Lage : das Stück steht unter « Bei dir », nach dem Bericht ; nur die Geschäftsführung, hinter dem Schalter der Statistik", () => {
  const lage = fs.readFileSync("src/modules/smart/components/LageNeu.jsx", "utf8"), q = fs.readFileSync("src/modules/statistik/components/KostenFehlenLage.jsx", "utf8");
  expect(lage.indexOf("<KostenFehlenLage")).toBeGreaterThan(lage.indexOf("<BerichtZeile")); expect(q).toContain('kostenFehlenAn() && profil === "chefin"');
});
it("nie etwas eingetragen : der leere Bereich wird genannt, wie in der Statistik", () => {
  const s = kostenLageSicht(kostenFehlen({ unterkunft: { liste: [], vertraege: [], zahlungen: [] }, schulungen: [] }, "2026-12-24"));
  expect(s.satz).toBe("Nichts erfasst: Unterkunft und Schulungen."); expect(s.zeilen.map((z) => [z.key, z.text])).toEqual([["unterkunft", "nichts erfasst"], ["schulungen", "nichts erfasst"]]);
});
