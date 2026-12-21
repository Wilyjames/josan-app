// 09.11.2026 · FIX-TEAM — PARITÉ HEUTE (a), lot repris à 2c (A 01:46Z) : l'ancien SakraMappe.jsx (407c22c317 l.251-275) montrait
// les Kopfpunkte et les faits de CHAQUE Schicht de la Mappe ; Heute palette ne montrait que celle du jour. Rétabli : les AUTRES
// Schichten, repliables, au dessin palette. Capture (aperçu __vorschau__/VWeitereSchichten.jsx dans la coque, 412).
//  ① weitereSchichten : toutes sauf celle que Heute montre ; ② la carte : Kopfpunkte (rouge pour « rot »), « nicht gemessen »
//  quand la file n'est pas lue, « nichts mehr offen » quand elle est vide ; faits ; ③ Heute la monte, après « Alles zur Schicht ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import WeitereSchichtenKarte, { weitereSchichten } from "../WeitereSchichten.jsx";

const S1 = { einsatz: { id: "e1", baustelle: "BS-014", uhrzeit: "07:00–16:00" }, kopf: { gelesen: true, punkte: [], stumm: [] } };
const S2 = { einsatz: { id: "e2", baustelle: "BS-021 Hafenblock", uhrzeit: "22:00–06:00", treffpunkt: "Tor 3", funktion: "Sakra", zweitfunktion: "BÜP", kunde: "DB Netz", anr: "A-48812" },
  kopf: { gelesen: true, punkte: [{ id: "p1", regel: "R1", schwere: "rot", ic: "⚠", text: "Betra fehlt noch" }], stumm: [] } };
const S3 = { einsatz: { id: "e3", baustelle: "BS-009", uhrzeit: "06:00–14:00" }, kopf: { gelesen: false } };

describe("Heute · Weitere Schichten der Mappe (parité a)", () => {
  it("① toutes les Schichten sauf celle du jour", () => {
    const mappe = { schichten: [S1, S2, S3] };
    expect(weitereSchichten(mappe, S1)).toEqual([S2, S3]);
    expect(weitereSchichten(mappe, { einsatz: { id: "e1" } })).toEqual([S2, S3]);
    expect(weitereSchichten(mappe, null)).toEqual([S1, S2, S3]);
    expect(weitereSchichten(null, S1)).toEqual([]);
    expect(weitereSchichten({ schichten: [S1] }, S1)).toEqual([]);
  });
  it("② Kopfpunkte, états muets et faits ; rien sans autre Schicht", () => {
    const h = renderToStaticMarkup(<WeitereSchichtenKarte liste={[S2, S3, { ...S1, kopf: { gelesen: true, punkte: [] } }]} />);
    expect(h).toContain('data-anker="heute.weitere-schichten"');
    expect((h.match(/<details class="mx-ws-s"/g) || []).length).toBe(3);
    expect(h).toMatch(/<li data-regel="R1" class="mx-ws-rot"><span aria-hidden="true">⚠ <\/span>Betra fehlt noch<\/li>/);
    expect(h).toContain('data-anker="heute.weitere.kopf-stumm"');
    expect(h).toContain("Vor dieser Schicht ist nichts mehr offen.");
    expect(h).toContain("<dt>Funktion</dt><dd>Sakra / BÜP</dd>");
    expect(h).toContain("<dt>A-Nr.</dt><dd>A-48812</dd>");
    expect(renderToStaticMarkup(<WeitereSchichtenKarte liste={[]} />)).toBe("");
  });
  it("③ Heute monte la carte après « Alles zur Schicht », téléphone et bureau", () => {
    const src = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(src).toContain("const weitere = <WeitereSchichtenKarte liste={ohneHomonymSchichten(weitereSchichten(q && q.mappe, ms), q && q.data, name, meId)} />;");
    // Fusion 2c (décision A 02:00Z) : la carte occupe la case `{weitere}` de 2c, juste après « Alles zur Schicht ».
    expect(src).toContain("{zu}{alles}{weitere}{woche}{neu}");
    expect(src).toContain("{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}");   // HOTFIX 11.11 (propriétaire) : au téléphone, Alles zur Schicht + Diese Woche montent en 2e/3e ; weitere reste derrière alles
  });
});
