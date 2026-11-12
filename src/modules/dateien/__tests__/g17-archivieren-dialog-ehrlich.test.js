// ============================================================
//  G17 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « archiver
//  seulement la version, avec suivi » (K4 Q9, réponse c = aujourd'hui).
//  Le comportement reste ; le dialogue, lui, mentait (« verlässt die Mappe »,
//  alors que la version précédente y revient et que le planFolger poursuit).
//  Le banc exige que les deux textes de l'écran disent les deux faits.
//  Mutant : remettre l'ancien texte → ROUGE.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

const SRC = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../components/DokumentAnsicht.jsx"), "utf8");

describe("G17 · le dialogue d'archivage dit ce qui se passe", () => {
  it("les deux textes (dialogue et infobulle) nomment la version précédente et la suite du plan", () => {
    const texte = [...SRC.matchAll(/tt\("([^"]*verlässt die Mappe[^"]*)"\)/g)].map((m) => m[1]);
    expect(texte).toHaveLength(2);
    for (const t of texte) {
      expect(t).toMatch(/frühere Fassung, gilt sie wieder als aktuell/);
      expect(t).toMatch(/führt die App die Kette mit einem neuen Entwurf weiter/);
    }
  });
});
