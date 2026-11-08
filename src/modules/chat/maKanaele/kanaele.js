// MA v22 · B.k5 point 1 — règles pures de Team-Kanäle (hors composant : fast refresh).
import { istSakra } from "../../ln/logic.js";

/** Wortlaut de la maquette (team.html#ma, l. 2596-2597). */
export const SAKRA_KANAL_TEXT = Object.freeze({
  titel: "Sakra-Kanal",
  unter: "LN-Management und alle Sakras",
  hinweis: "Sakra-Kanal: LN-Management schreibt hier allen Sakras. Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.",
});

/** Qui voit l'entrée Sakra-Kanal : un Sakra, hors Nur-Ansicht. */
export const zeigtSakraKanal = ({ data, name, nurLesen }) => !nurLesen && !!istSakra(data, name);
