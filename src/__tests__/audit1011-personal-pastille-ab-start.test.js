// AUDIT 10.11.2026 · ÉCRANS m2 — la pastille « Personal » valait 3, puis 29 dès qu'on ouvrait l'écran : le catalogue
// des types de documents (semis + Hausfunktionen) ne se posait qu'à l'ouverture d'un écran de la Verwaltung, et la
// Pflicht-Deckung du menu comptait sur un catalogue incomplet. Mesuré à l'écran (5441, Administrator) : 29 dès t0.
// ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const A = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const V = readFileSync(new URL("../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");

describe("Écrans m2 · le catalogue des types se pose au démarrage de la coque", () => {
  it("① la coque appelle standardTypenSicherstellen, pour les mêmes profils (pflegeErlaubt)", () => {
    // 23.12 (A1, de152eec4da) : useVorausNachholen lit le même dossier, entre les deux ; l'effet lui-même est inchangé
    expect(A).toContain("const automatik=useAutomatikDarf();const vwSchale=useVerwaltung();");
    expect(A).toContain("useEffect(()=>{if(!automatik||!vwSchale.standardTypenSicherstellen||!pflegeErlaubt(drole))return;vwSchale.standardTypenSicherstellen().catch(()=>{});},[drole,automatik]);");
    expect(A).toContain('import { pflegeErlaubt } from "../modules/verwaltung/oeffnenPflege.js";');
  });
  it("② l'écran garde sa propre pose (idempotente), la porte n'a pas bougé", () => {
    expect(V).toContain("if (!automatik || !vw.standardTypenSicherstellen || !pflegeErlaubt(rolle)) return;");
  });
});
