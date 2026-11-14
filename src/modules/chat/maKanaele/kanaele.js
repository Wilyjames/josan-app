// MA v22 · B.k5 point 1 — règles pures de Team-Kanäle (hors composant : fast refresh).
import { istSakra } from "../../ln/logic.js";
import { p106An } from "./p106Schalter.js";   // P106 : la phrase qui nomme aussi GF, Admin et Teamleiter

/** Wortlaut de la maquette (team.html#ma, l. 2596-2597). */
export const SAKRA_KANAL_TEXT = Object.freeze({
  titel: "Sakra-Kanal",
  unter: "LN-Management und alle Sakras",
  hinweis: "Sakra-Kanal: LN-Management schreibt hier allen Sakras. Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.",
});

//  P106 (14.11.2026) — LA PHRASE NE DISAIT PAS TOUTE LA VÉRITÉ. Elle nomme
//  « LN-Management » seul, alors que le canal des Sakras a quatre membres
//  permanents. La source n'est pas inventée : PLAN-V2.md l.68 — « canal Sakras
//  unique (membres permanents : Chefin/GF, Admin, Teamleiter, LN-Manager) ».
//  Les trois noms ajoutés sont écrits EXACTEMENT comme le plan les écrit ; le
//  mot déjà à l'écran (« LN-Management ») reste tel quel, on ne le renomme pas.
//  Pourquoi cela compte : un Sakra qui croit n'écrire qu'au LN-Management ne
//  sait pas que la direction lit — l'écran lui doit cette phrase-là.
export const SAKRA_KANAL_HINWEIS_ERWEITERT =
  "Sakra-Kanal: LN-Management, Chefin/GF, Admin und Teamleiter schreiben hier allen Sakras."
  + " Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.";

/** La phrase du Sakra-Kanal : sous AUS celle d'aujourd'hui, sous AN celle qui nomme les quatre. */
export function sakraKanalHinweis(opts) {
  return p106An(opts) ? SAKRA_KANAL_HINWEIS_ERWEITERT : SAKRA_KANAL_TEXT.hinweis;
}

/** Qui voit l'entrée Sakra-Kanal : un Sakra, hors Nur-Ansicht. */
export const zeigtSakraKanal = ({ data, name, nurLesen }) => !nurLesen && !!istSakra(data, name);
