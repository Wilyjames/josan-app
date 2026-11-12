// ============================================================
//  27.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « rien ne doit être redondant » ; choix du
//  jour pour les Berichte : « un composant, deux places ». La boîte vit chez
//  la GF (GfCockpit › Berichte) et chez le Teamleiter (Koordination) — deux
//  copies, et elles avaient DÉJÀ divergé : BUGS-947 S141-6 (« la personne
//  signe, le rôle ouvre la porte ») n'avait corrigé que la copie du
//  Teamleiter. Archiver ou restaurer depuis la GF posait `archiviertVon:
//  "chefin"` — un métier, pas quelqu'un (n°159).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const portenAufrufe = (src, porte) => [...src.matchAll(new RegExp(`ko\\.${porte}\\(\\{[^}]*\\}`, "g"))].map((m) => m[0]);

describe("les deux boîtes de Berichte signent du même nom", () => {
  for (const porte of ["berichtArchivieren", "berichtWiederherstellen", "berichtStatusSetzen"]) {
    it(`${porte} : la personne (\`akteur: wer\`) et le profil, chez la GF comme chez le Teamleiter`, () => {
      for (const datei of ["../components/GfCockpit.jsx", "../components/TeamleiterBereich.jsx"]) {
        const aufrufe = portenAufrufe(lies(datei), porte);
        expect(aufrufe.length, `${porte} dans ${datei}`).toBeGreaterThan(0);
        for (const a of aufrufe) expect(a, `${datei} : ${a}`).toContain("akteur: wer");
      }
    });
  }
});
