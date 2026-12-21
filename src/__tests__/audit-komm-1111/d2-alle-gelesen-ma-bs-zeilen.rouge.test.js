// AUDIT-1111 komm D2 (MINEURE) — dispoteam/komm/KommTeam.jsx : la puce « Ungelesen N »
// (chatsU = lignes non archivées avec u > 0) compte aussi les fils Mitarbeiter (« ma: ») et
// chantier (« bs: ») ; mais « Alle als gelesen markieren » (gelesenKann) ne garde que
// alle / team / g: / dm:. Avec seulement des non-lus ma:/bs:, le geste dit
// « Keine ungelesenen Chats » alors que la puce montre N. (≠ P057-1 : c'est l'écran Team.)
// Banc : chatZeilen (pur) produit bien ces lignes non lues ; le prédicat (source) les écarte.
// Cas inventés. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chatZeilen } from "../../modules/dispoteam/komm/kommAnsicht.js";

const src = readFileSync(fileURLToPath(new URL("../../modules/dispoteam/komm/KommTeam.jsx", import.meta.url)), "utf8");

describe("AUDIT komm D2 — ce que la puce compte, « Alle gelesen » le traite", () => {
  it("témoin : chatZeilen rend des lignes ma:/bs: non lues (comptées par chatsU)", () => {
    const z = chatZeilen({ maFaeden: [{ ma: { id: "7", name: "Max Erfunden" }, letzte: { ts: "2026-11-11T09:00:00Z", text: "Hallo", from: "ma" }, u: 2 }],
      baustellen: [{ faden: { id: "k1", baustelle: "BS-Erf" }, u: 3 }] });
    const offen = z.filter((x) => x.u > 0 && !x.archiviert).map((x) => String(x.id).slice(0, 3));
    expect(offen.length).toBeGreaterThan(0);
  });
  it("gelesenKann accepte les fils ma: et bs:", () => {
    const m = src.match(/const gelesenKann = \(z\) => ([^;]+);/);
    expect(m).toBeTruthy();
    expect(m[1]).toMatch(/"ma:"/);
    expect(m[1]).toMatch(/"bs:"/);
  });
});
