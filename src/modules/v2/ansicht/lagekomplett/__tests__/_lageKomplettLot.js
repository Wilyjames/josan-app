// ============================================================
//  K-EMPREINTES-2 (compte 3) — la LISTE FERMÉE des blocs du lot concept:v2_lage_komplett_1219, pour calculer l'« avant » du banc
//  lage-komplett-aus sur l'arbre TESTÉ (train, essai ou branche) : chaque bloc [aujourd'hui, avant] doit se trouver EXACTEMENT une fois
//  dans le fichier ; il est remplacé par « avant » ("" = ajouté par le lot). Un bloc à variantes (tableaux) : la somme des occurrences = 1
//  (l'arbre peut porter ou non K-OHNE-ID-NULL sur les deux lignes de l'identifiant). null = fichier créé par le lot (ôté).
//  Aucun sha, aucune empreinte. Une ligne du lot changée → bloc introuvable → ROUGE. Relevé du diff du lot (6155fb0764 + 81e4dfe8cd).
// ============================================================
export const LOT_DATEIEN = Object.freeze({
  "src/modules/v2/ansicht/lagekomplett/LageKomplett.jsx": null,
  "src/modules/v2/ansicht/lagekomplett/modell.js": null,
  "src/modules/v2/ansicht/lagekomplett/schalter.js": null,
  "src/modules/v2/ansicht/lage/V2LageVoll.jsx": Object.freeze([
    ["import { komplettStilDazu, komplettZeileDazu, komplettVoletDazu, kennungText, kennungAttr } from \"../lagekomplett/LageKomplett.jsx\";   /* K-LAGE (concept:v2_lage_komplett_1219 ; AUS : rien, à l'octet) */ ", ""],
    ["{komplettStilDazu()}", ""],
    ["{komplettZeileDazu(v, { einsaetze, jetzt: q.jetzt })}", ""],
    [["<span className=\"v2e-id\" {...kennungAttr(v.id)}>{kennungText(kennungTextOhne(v.kurz))}</span>", "<span className=\"v2e-id\" {...kennungAttr(v.id)}>{kennungText(v.kurz)}</span>"],
     ["<span className=\"v2e-id\">{kennungTextOhne(v.kurz)}</span>", "<span className=\"v2e-id\">{v.kurz}</span>"]],
    [["<span className=\"v2e-id\" {...kennungAttr(e.id)}>{kennungText(kennungTextOhne(e.kurz))}</span>", "<span className=\"v2e-id\" {...kennungAttr(e.id)}>{kennungText(e.kurz)}</span>"],
     ["<span className=\"v2e-id\">{kennungTextOhne(e.kurz)}</span>", "<span className=\"v2e-id\">{e.kurz}</span>"]],
    ["{komplettVoletDazu({ v: gewaehlt, einsaetze, jetzt: q.jetzt, dossierAn, setDossier, onGehZu })}", ""],
  ]),
});
