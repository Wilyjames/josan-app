// MA v22 · B.k5 point 1 — règles pures de Team-Kanäle (hors composant : fast refresh).
import { istSakra } from "../../ln/logic.js";

/** Wortlaut de la maquette (team.html#ma, l. 2596-2597). */
export const SAKRA_KANAL_TEXT = Object.freeze({
  titel: "Sakra-Kanal",
  unter: "LN-Management und alle Sakras",
  // P106 (14.11.2026) — QUI ÉCRIT ICI, DIT EN ENTIER. L'ancienne phrase
  // (« LN-Management schreibt hier allen Sakras ») laissait croire que seul le
  // LN-Management écrit, et oubliait les BÜPs. L'écran du LN le dit juste
  // depuis toujours (ln/components/SakraKanal.jsx:103) : le canal porte les
  // Sakras ET les BÜPs, et la Geschäftsführung, l'Administrator et la
  // Teamleitung en sont membres et écrivent aussi. Les deux phrases disent
  // maintenant la même chose, et un banc les tient ensemble
  // (src/__tests__/rappels-1114/p106-sakra-kanal-phrase.test.js).
  hinweis: "Sakra-Kanal: der gemeinsame Kanal des LN-Managements mit allen, die einen Leistungsnachweis tragen — Sakras und BÜPs. "
    + "Geschäftsführung, Administrator und Teamleitung sind Mitglieder und schreiben hier ebenfalls. "
    + "Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.",
});

/** Qui voit l'entrée Sakra-Kanal : un Sakra, hors Nur-Ansicht. */
export const zeigtSakraKanal = ({ data, name, nurLesen }) => !nurLesen && !!istSakra(data, name);
