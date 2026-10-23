// ============================================================
//  TRAIN 3 · CHANTIER DES FENETRES (17.10.2026) — LA BORNE D'UNE FENETRE SE
//  DERIVE DU CONTENU, JAMAIS D'UN CHIFFRE.
//
//  La forme malade : `SRC.slice(i, i + 900)`. Une telle fenetre est immunisee
//  aux commentaires (le banc lit la source telle quelle) mais FRAGILE AU CODE
//  INTERCALE : une ligne ajoutee entre ses deux reperes pousse la clause hors
//  de la fenetre et rougit un banc que personne n'a casse — la sixieme forme
//  de la taxinomie BUGS-947. Jurisprudence : 2da42ab5f (« je n'ai pas elargi
//  la garde, j'ai ote la cause »), p1.schirme-premium du 16.10 (la borne suit
//  `</table>`), registre TRAIN-3-DETTES §4.
//
//  Le remede : la fenetre court de son ancre au PROCHAIN REPERE STRUCTUREL du
//  texte cite — la fermeture du rappel, la tete de la methode suivante, la
//  fin de la section. Le repere se choisit en LISANT le texte vise, jamais a
//  l'aveugle ; ces aides ne font que l'ecrire d'une seule maniere.
// ============================================================

/** La fenetre de `i` (inclus) au prochain `marke` STRICTEMENT apres `i`
 *  (exclu). Repere introuvable = jusqu'a la fin : une fenetre trop large ne
 *  rend pas un faux vert — l'assertion du banc juge le contenu, et un repere
 *  disparu se voit au rouge de l'assertion, pas a une coupe muette. */
export function bisMarke(text, i, marke) {
  if (typeof text !== "string" || !(i >= 0)) return "";
  const fin = text.indexOf(marke, i + 1);
  return fin < 0 ? text.slice(i) : text.slice(i, fin);
}

/** Le corps d'un rappel React (useCallback, useEffect, useMemo) : de sa tete
 *  a la fermeture de ses dependances. */
export const bisDeps = (text, i) => bisMarke(text, i, "}, [");

/** Le corps d'une methode de depot (`async x(y) {`) : jusqu'a la tete de la
 *  methode suivante (l'indentation de deux espaces est celle de la maison). */
export const bisNaechsteMethode = (text, i) => bisMarke(text, i, "\n  async ");

/** Le corps d'une fonction de module : jusqu'a la prochaine declaration au
 *  bord gauche (`\nfunction ` / `\nexport `), la fin de fichier sinon. */
export function bisNaechsteFunktion(text, i) {
  if (typeof text !== "string" || !(i >= 0)) return "";
  const a = text.indexOf("\nfunction ", i + 1);
  const b = text.indexOf("\nexport ", i + 1);
  const fin = Math.min(...[a, b].filter((x) => x >= 0));
  return Number.isFinite(fin) ? text.slice(i, fin) : text.slice(i);
}

/** L'ELEMENT JSX depuis une ancre dans sa balise ouvrante : jusqu'au premier
 *  `/>` (auto-ferme) ou `</` (premiere borne d'enfant ou fermeture), selon ce
 *  qui vient d'abord — jamais `>` seul, qu'une fleche `=>` dans une prop
 *  couperait trop tot. */
export function bisElementende(text, i) {
  if (typeof text !== "string" || !(i >= 0)) return "";
  const kandidaten = [text.indexOf("/>", i), text.indexOf("</", i)].filter((x) => x > 0);
  if (!kandidaten.length) return text.slice(i);
  return text.slice(i, Math.min(...kandidaten));
}

/** LE CORPS ACCOLADE : de `i` (une tete dont l'accolade ouvre plus loin sur
 *  la meme construction) a l'accolade fermante APPARIEE, incluse. Le compteur
 *  saute les chaines (', ", `), leurs echappements et les commentaires — la
 *  meme familie que `klammerEnde` du Gate-Sweep, un cran plus soigneuse. Il
 *  ne connait PAS les litteraux regex : un `/{/` dans le corps fausserait la
 *  profondeur — l'echec se voit alors au ROUGE de l'assertion (fenetre coupee
 *  ou trop large sur le not.toContain), jamais en silence. Sans accolade
 *  apres `i`, ou texte epuise : jusqu'a la fin, et l'assertion juge. */
export function koerperAb(text, i) {
  if (typeof text !== "string" || !(i >= 0)) return "";
  const auf = text.indexOf("{", i);
  if (auf < 0) return text.slice(i);
  let tiefe = 0;
  let saite = "";
  for (let p = auf; p < text.length; p++) {
    const c = text[p];
    if (saite) {
      if (c === "\\") { p++; continue; }
      if (c === saite) saite = "";
      continue;
    }
    if (c === "'" || c === '"' || c === "`") { saite = c; continue; }
    if (c === "/" && text[p + 1] === "/") { p = text.indexOf("\n", p); if (p < 0) break; continue; }
    if (c === "/" && text[p + 1] === "*") { p = text.indexOf("*/", p + 2); if (p < 0) break; p += 1; continue; }
    if (c === "{") tiefe++;
    else if (c === "}") { tiefe--; if (tiefe <= 0) return text.slice(i, p + 1); }
  }
  return text.slice(i);
}
