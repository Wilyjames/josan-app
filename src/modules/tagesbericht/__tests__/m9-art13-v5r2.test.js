// ============================================================
//  TAGESBERICHT · Art. 13 Textfassung 5, correction DSGVO2 (20261128413000 ; ordres de la propriétaire et du
//  coordinateur du 28.11). Le texte seul, sans écran :
//   ① le texte ne nomme plus les champs retirés de l'Aufgabe (ordre de la propriétaire : jamais réintroduits) ;
//   ② le Vermerk d'un Anhang entfernt : « ohne Person — wann, wie viele Bytes, welche Art ; nie wer » (411000) ;
//   ③ la Fassung RESTE 5 (personne n'a confirmé la v5 : clé datenschutz AUS ; une confirmation ne stocke que deux
//      numéros — dsgvo2-pglite ⑨) ; le reste ne bouge pas : les paires défaites redonnent la v5 de a4bd41e9d2 à
//      l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { HINWEIS_TEXT, HINWEIS_TEXT_FASSUNG } from "../konstanten.js";
import { PAARE_V5R2, V5R2_ZURUECK, SHA_TEXTFASSUNG_5_VOR_KORREKTUR } from "./_art13-v5r2.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const absaetze = () => HINWEIS_TEXT.split(/\n\s*\n/);

describe("Art. 13 Textfassung 5 · correction DSGVO2", () => {
  it("① aucun des deux mots, ni au texte, ni dans les autres textes de konstanten.js", () => {
    expect(HINWEIS_TEXT).not.toMatch(/zielbezug|hindernis/i);
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/konstanten.js"), "utf8");
    const i = src.indexOf("export const HINWEIS_TEXT = [");
    const block = src.slice(i, src.indexOf("].join(", i));
    expect(block.length).toBeGreaterThan(5000);
    expect(block).not.toMatch(/zielbezug|hindernis/i);
  });
  it("② le Vermerk d'un Anhang entfernt : sans personne", () => {
    const a = absaetze().find((x) => x.startsWith("Anhänge: "));
    expect(a).toContain("ein Vermerk ohne Inhalt und ohne Person — wann, wie viele Bytes und welche Art von Löschung, nie wer und nie der Dateiname.");
    expect(a).not.toMatch(/wer wann/);
  });
  it("③ Fassung 5 ; chaque correction une fois ; défaites, elles redonnent la v5 d'avant à l'octet", () => {
    expect(HINWEIS_TEXT_FASSUNG).toBe(5);
    expect(absaetze()).toHaveLength(14);
    for (const [alt, neu] of PAARE_V5R2) {
      expect(HINWEIS_TEXT.split(neu).length - 1, neu.slice(0, 40)).toBe(1);
      expect(HINWEIS_TEXT.includes(alt), alt.slice(0, 40)).toBe(false);
    }
    expect(sha(V5R2_ZURUECK(HINWEIS_TEXT))).toBe(SHA_TEXTFASSUNG_5_VOR_KORREKTUR);
  });
});
