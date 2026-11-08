// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 2 — le Schwarzes Brett comme CANAL.
//  Référence : maquettes/team.html#ma (« Schwarzes Brett · nur lesen »,
//  « Aushänge der Firma », « Gelesen & verstanden »).
//  Un contexte, et rien d'autre : sous <BrettAlsKanal> (Team MA), le même
//  MaAnschlaege se montre en ligne de canal qui ouvre le fil en lecture
//  seule ; ailleurs (Heute), il reste la bannière d'avant. La signature
//  passe par la MÊME porte (alsGelesen) et la MÊME garde (quittiert).
// ============================================================
import { createContext, createElement } from "react";

export const BrettKanalKontext = createContext(false);

export const BRETT_KANAL_TEXT = Object.freeze({
  titel: "Schwarzes Brett",
  unter: "Aushänge der Firma",
  hinweis: "Aushänge der Firma. Bei einer Lesebestätigung tippst du auf „Gelesen & verstanden“.",
  fuss: "Schwarzes Brett · nur lesen",
  knopf: "Gelesen & verstanden",
});

// La feuille des lignes .brk-* vit dans MaAnschlaege.jsx, le fichier qui les porte
// (charte : design.klassen-existieren juge la classe là où elle est écrite).
export function BrettAlsKanal({ children }) {
  return createElement(BrettKanalKontext.Provider, { value: true }, children);
}
