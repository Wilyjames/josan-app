// B3 · ein gesperrter Knopf sagt warum (audit-knopf-ohne-grund, S38) : jeder <button … disabled=…> von MaterialMa / TankMa trägt ein title.
// Mutant : ein title entfernt → ROT.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");
const ohneGrund = (q) => (q.match(/<button\b[^>]*\bdisabled=\{[^>]*>/g) || []).filter((b) => !/\btitle=/.test(b));
describe("B3 · Knopf ohne Grund", () => {
  for (const [datei, anzahl] of [["MaterialMa.jsx", 3], ["TankMa.jsx", 0]]) {
    it(datei + " : " + anzahl + " gesperrte Knöpfe, alle mit title", () => {
      const q = lies(datei);
      expect((q.match(/<button\b[^>]*\bdisabled=\{[^>]*>/g) || []).length).toBe(anzahl);
      expect(ohneGrund(q)).toEqual([]);
    });
    if (anzahl > 0) it(datei + " Mutant : ein title entfernt → ROT", () => {
      const q = lies(datei); const mut = q.replace(/ title=\{\(!!b\.fotoId[^}]*\}/, "");
      expect(mut).not.toBe(q); expect(ohneGrund(mut).length).toBe(1);
    });
  }
});
