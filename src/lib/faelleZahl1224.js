// Z5 (24.12.2026) — à part, sans import : les mots des lignes (components/zeilenWorte.js) servent aussi au bloc unique (gemeinsam/einBlock.js), donc à
// presque chaque écran ; par entscheidungZeilen.js, ils y amenaient tout entscheidungen.js et, derrière lui, des fichiers de paie.
/** Les cas derrière des lignes, comptés comme la pastille du menu (Wortlaut 294, zaehlerFuerMenue) : une source qui ne rend qu'un nombre (`anzahl: 7`) fait sept cas. */
export const faelleZahl = (faelle) => (Array.isArray(faelle) ? faelle : []).reduce((n, f) => (!f || f.nichtGemessen ? n : n + (Number.isFinite(f.anzahl) && f.anzahl > 0 ? f.anzahl : 1)), 0);
