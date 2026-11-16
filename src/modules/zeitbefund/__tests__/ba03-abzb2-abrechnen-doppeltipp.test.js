// M1.ba-03b · AB-ZB2 (geste terrain au banc local, profil lohn) — double tap sur « Abrechnen » : UNE écriture, mais
// le second appel toastait « Für diesen Tag wurde inzwischen anders abgerechnet — nichts wurde geändert ; bitte neu
// ansehen » (faux : personne d'autre n'avait abrechnet). Attendu : le second tap ne repart pas. Banc de texte (pas de
// DOM dans ce banc) ; mesuré au banc local : 1 écriture, 1 toast « Abrechnung eingetragen. ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
describe("AB-ZB2 · Abrechnen : un double tap ne repart pas", () => {
  it("la porte d'écran garde un drapeau synchrone avant l'écriture", () => {
    const Z = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const i = Z.indexOf("const speichernGesperrt = async () =>");
    expect(i).toBeGreaterThan(0);
    const kopf = Z.slice(i, i + 260);
    expect(kopf).toContain("imFlug.current) return");
    expect(kopf).toContain("imFlug.current = true");
    expect(Z.slice(i, i + 400)).toContain("finally { imFlug.current = false; }");
    expect(Z).toContain("onClick={speichernGesperrt}>");   // le bouton passe par la porte
  });
});
