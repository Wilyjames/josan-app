// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : les écrans posent leurs ancres eux-mêmes (attribut data-anker écrit dans le JSX) ; ce fichier ne les pose pas.
//  ----
//  P3 · LA COQUE — LES ANCRES (clause 232 du Wortlaut).
//  29.09.2026. « Tout écran que tu livres porte des ancres stables
//  (`data-anker` ou `id` sur chaque zone et chaque geste) » — et le rapport
//  en donne la recette, que l'intégrateur enregistre au registre des
//  191 pages (F7).
//
//  POURQUOI CE FICHIER EST À PART DU COMPOSANT. `SeitenGruppe.jsx` exportait
//  d'abord ce calcul à côté de son composant, et le lint l'a refusé
//  (`react-refresh/only-export-components`) : un fichier qui exporte à la
//  fois un composant et une constante casse le rechargement à chaud. La
//  règle est juste, et elle range bien les choses — l'ancre n'est pas un
//  détail de rendu, c'est un NOM, et un nom se partage.
//
//  CE QU'UNE ANCRE DOIT TENIR, ET QUI DICTE LA FORME CI-DESSOUS.
//   · STABLE : une recette enregistrée au registre doit survivre à un menu
//     qui bouge. L'ancre se tire donc du NOM du groupe, jamais de son rang :
//     insérer un groupe au milieu ne renomme pas les ancres de ses voisins.
//   · UNIQUE : deux groupes ne doivent pas tomber sur la même. C'est pour
//     cela que les signes allemands sont TRANSCRITS et non effacés —
//     « Büro » et « Bro » ne sont pas le même mot, et deux groupes dont les
//     noms ne diffèrent que par un tréma se confondraient.
//   · JAMAIS VIDE : `data-anker=""` ne se vise pas, et il se lirait comme
//     une ancre posée. Un groupe sans nom prend `ohne-namen`, qui se voit.
// ============================================================

/** Le nom d'ancre d'un groupe du menu, tiré de son nom. */
export function gruppenAnker(grp) {
  const s = String(grp == null ? "" : grp)
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "ohne-namen";
}
