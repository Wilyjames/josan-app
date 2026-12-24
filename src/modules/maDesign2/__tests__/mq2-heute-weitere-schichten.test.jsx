// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:35Z, audit de parité, « gêne ») — l'ancienne Mappe montrait CHAQUE Schicht du jour
//  (en-tête, Kopfpunkte, Treffpunkt / Funktion / Kunde / A-Nr.) ; Heute palette ne montrait que la principale.
//  « Weitere Schichten heute » (MaWeitereSchichten.jsx) rend les autres ; une seule Schicht → rien (images inchangées).
//   ① rendu : en-tête, Kopfpunkte (liste, vide, non mesurés), faits avec « nicht angegeben » ; rien sans autre Schicht ;
//   ② MaHeute la branche sur la Mappe mesurée à plus d'une Schicht, sans la principale, sur les deux mises en page ;
//   ③ sonde (scripts/css-mobil/ma-heute-weitere.mjs) : les mondes à une Schicht n'ont pas la carte ; 0 ;
//   ④ mutants : la condition « plus d'une Schicht » retirée, le filtre de la principale retiré → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaWeitereSchichten from "../../ma-design/MaWeitereSchichten.jsx";

const HEUTE = readFileSync(new URL("../../ma-design/MaHeute.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
// DÉCISION A 09.11 02:00Z (doublon de FIX-TEAM) : la case `{weitere}` de 2c porte la carte de FIX-TEAM (WeitereSchichten.jsx).
// Son branchement remplace BED/FILTER : weitereSchichten(mappe, ms) retire la principale et ne rend rien à une seule Schicht
// (banc ma-design/heute-weitere-schichten ①). MaWeitereSchichten reste dans le dépôt (rendu ①), non montée.
const BRANCHE = "const weitere = <WeitereSchichtenKarte liste={ohneHomonymSchichten(weitereSchichten(mappeH, ms), q && q.data, name, meId)} />;";   // 24.12 (a520d0be899) : mappeH = la Mappe sans les jours d'absence accordée
const IMPORT = 'import WeitereSchichtenKarte, { weitereSchichten } from "./WeitereSchichten.jsx";';
const S2 = { einsatz: { id: "e2", baustelle: "BS-040 · BÜ Lindenweg", uhrzeit: "22:00 – 06:10", treffpunkt: "Bahnhof Süd", funktion: "Sakra", zweitfunktion: "", kunde: "", anr: "A-77" },
  kopf: { gelesen: true, punkte: [{ id: "k1", regel: "r1", text: "Einweisung fehlt", schwere: "rot", objekte: ["Gleis 3"] }], stumm: [{ id: "s1", regel: "r2", text: "PSA" }] } };
const S3 = { einsatz: { id: "e3", baustelle: "", uhrzeit: "" }, kopf: { gelesen: false } };

describe("MA-DESIGN-2c · « Weitere Schichten heute » (parité Mappe)", () => {
  it("① rendu", () => {
    const html = renderToStaticMarkup(createElement(MaWeitereSchichten, { schichten: [S2, S3] }));
    expect(html.startsWith('<section class="mx-card mx-q-ws" data-anker="ma-heute-weitere-schichten">')).toBe(true);
    expect((html.match(/data-anker="ma-heute-ws-schicht"/g) || []).length).toBe(2);
    expect(html).toContain("<b>BS-040 · BÜ Lindenweg</b>"); expect(html).toContain('class="rot">Einweisung fehlt<span> · Gleis 3</span>');
    expect(html).toContain("Nicht gemessen: PSA"); expect(html).toContain("Bahnhof Süd"); expect(html).toContain("A-77");
    expect(html).toContain("<em>nicht angegeben</em>"); expect(html).toContain("Noch offen vor der Schicht · nicht gemessen");
    expect(renderToStaticMarkup(createElement(MaWeitereSchichten, { schichten: [] }))).toBe("");
  });
  it("② MaHeute la branche", () => {
    expect(HEUTE).toContain(BRANCHE); expect(HEUTE).toContain(IMPORT);
    expect((HEUTE.match(/<WeitereSchichtenKarte /g) || []).length).toBe(1); expect(HEUTE).not.toContain("<MaWeitereSchichten");   // une seule carte
    expect(HEUTE).toContain("{zu}{alles}{weitere}{woche}"); expect(HEUTE).toContain("{alles}{weitere}{woche}{aushaenge}");   // HOTFIX 11.11 (propriétaire) : ordre du téléphone
  });
  it("③ sonde : 0", () => {
    const j = json("ma-heute-weitere.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    const mu = json("ma-heute-weitere-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
  });
  it("④ mutants → rouge", () => {
    expect(HEUTE.replace(BRANCHE, BRANCHE.replace(", ms)", ", null)"))).not.toContain(BRANCHE);   // principale non retirée
    expect(HEUTE.replace(BRANCHE, "const weitere = <WeitereSchichtenKarte liste={q.mappe.schichten} />;")).not.toContain(BRANCHE);
  });
});
