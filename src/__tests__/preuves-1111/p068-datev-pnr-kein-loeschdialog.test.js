// (vert depuis A.l-zero 11.11.2026, ex-.rouge) le refus DATEV (Personalnummer fehlt) s'ouvre en boîte « Gefahr » — icône 🗑 et bouton rouge « Zur Akte » — alors que rien n'est supprimé — à verdir par la correction dans src/lib/datevPersonalnr.js:121
// ============================================================
//  PARCOURS 068 (11.11.2026) — Geschäftsführung, Lohn-Monat › « DATEV-Export ».
//  Joué à l'écran (build local) : la boîte « DATEV-Export — keine Datei » porte
//  la poubelle et le bouton rouge des suppressions (FrageHost.jsx:67 :
//  `gefahr={aktuelle.gefahr !== false}` — sans `gefahr: false`, toute question
//  est une suppression). Le texte est juste ; seul l'habit ment : la personne
//  croit qu'« Zur Akte » efface quelque chose.
// ============================================================
import { describe, it, expect } from "vitest";
import { datevPnrVerweigern } from "../../lib/datevPersonalnr.js";

describe("PARCOURS 068 · le refus DATEV n'est pas une suppression", () => {
  it("la question part avec gefahr: false (pas de 🗑, pas de bouton rouge)", async () => {
    const gestellt = [];
    const frage = async (o) => { gestellt.push(o); return false; };
    const r = await datevPnrVerweigern([{ name: "P068-MA", text: "P068-MA — DATEV-Personalnummer fehlt", ziel: { view: "loehne" } }], { frage });
    expect(r).toBe(false);
    expect(gestellt.length).toBe(1);
    expect(gestellt[0].gefahr, JSON.stringify(gestellt[0])).toBe(false);
  });
});
