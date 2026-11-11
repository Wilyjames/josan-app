// Audit métier 10.11.2026 · tank-fuhrpark m10 — dans la Führerschein-Datenbank, la colonne « Auto » voulait dire
// « voiture privée » : Dorian y avait « — » alors qu'il conduit GG-JS 214 (Firmenfahrzeug). Elle s'appelle « Privatauto ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url";

const src = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../components/FuhrparkBereich.jsx"), "utf8");
const i = src.indexOf('data-anker="fuhrpark-fuehrerschein-datenbank"');
const tabelle = src.slice(src.lastIndexOf("<thead>", i), src.indexOf("</tbody>", i));

describe("audit 10.11 tank m10 — colonne « Privatauto »", () => {
  it("l'en-tête et la cellule disent « Privatauto », plus « Auto »", () => {
    expect(tabelle).toMatch(/<th>\{tt\("Privatauto"\)\}<\/th>/);
    expect(tabelle).toMatch(/data-l=\{tt\("Privatauto"\)\}[^>]*>\{f\?\.privatAuto/);
    expect(tabelle).not.toMatch(/tt\("Auto"\)/);
  });
});
