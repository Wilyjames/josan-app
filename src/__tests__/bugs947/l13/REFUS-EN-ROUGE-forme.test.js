// ============================================================
//  BUGS-947 · L13 — UN REFUS SE PEINT EN ROUGE, ET ON LE MESURE PAR SA
//  FORME, PAS PAR SON ORTHOGRAPHE.
//
//  LE DEFAUT MESURE. Quatre exports de `StatistikBereich.jsx` annoncaient
//  leur reussite puis, en cas d'echec, « Export fehlgeschlagen » SANS le
//  type : un seul argument, donc la couleur d'un succes. Vu de l'ecran,
//  l'export rate et l'export reussi se ressemblaient. Deux autres gestes
//  faisaient la meme chose dans `UnterkunftEntscheidung.jsx` (« Kopieren
//  nicht möglich »), ou le `.then` et le `.catch` du MEME bouton peignent
//  de la meme couleur.
//
//  POURQUOI CE BANC N'EST PAS UNE COPIE DE n°437. Le temoin negatif de
//  n°437 cherche UN LITTERAL : l'appel nu qui peint le message de
//  l'exception. Ces six-la peignent une phrase traduite, pas le message —
//  meme defaut, autre orthographe, donc invisibles. Et une orthographe
//  DEFENSIVE du meme geste lui echappe aussi : L09 en a trouve une, par
//  cette mesure-ci, dans un autre lot. D'ou la loi qu'on inscrit ici :
//
//    UN BANC QUI INTERDIT UN LITTERAL LAISSE PASSER L'ORTHOGRAPHE LA PLUS
//    PRUDENTE DU MEME DEFAUT. Celui qui ecrit vite se fait prendre, celui
//    qui ecrit soigneusement passe — l'inverse de ce qu'un banc doit
//    faire. On epingle donc la FORME : un `toast` dont l'argument unique
//    ne porte aucune virgule DE PROFONDEUR ZERO, dans le corps d'un
//    `catch`. Chaines sautees, commentaires blanchis.
//
//  ET LA MESURE SE PROUVE AVANT DE RENDRE SON ZERO. Le premier cas fait
//  tourner le detecteur sur un temoin ECRIT ICI, qui contient les trois
//  pieges qui ont fait echouer deux versions de cet outil dans la
//  journee : une phrase a virgule (faux negatif — le plus couteux, c'est
//  celui qui autorise un zero tranquille), un exemple cite dans un
//  commentaire (faux positif), et un voisin legitime a deux arguments.
//  Un zero rendu par un outil non prouve n'est pas un resultat.
//
//  Aucune donnee reelle : ce banc ne lit que du texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const RACINE = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
  "..", "..", "..", "modules");

/** Les modules de ce lot. */
const MEINE = ["statistik", "unterkunft", "projekte", "notation"];

/** Blanchit commentaires et chaines EN GARDANT les longueurs, pour que les
 *  index restent comparables au texte d'origine. Un `//` dans une chaine ne
 *  doit pas ouvrir un commentaire, et un exemple de code cite dans un
 *  commentaire ne doit pas compter comme du code. */
export function blanchir(src) {
  const out = src.split("");
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const q = c; i += 1;
      while (i < n && src[i] !== q) {
        if (src[i] === "\\") { out[i] = " "; i += 1; }
        if (i < n) { out[i] = " "; i += 1; }
      }
      i += 1; continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") { out[i] = " "; i += 1; }
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      while (i + 1 < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] !== "\n") out[i] = " ";
        i += 1;
      }
      out[i] = " "; out[i + 1] = " "; i += 2; continue;
    }
    i += 1;
  }
  return out.join("");
}

/** L'index du delimiteur fermant, et le nombre d'arguments de profondeur
 *  zero. Appele sur un texte DEJA blanchi : pas de chaine a sauter ici. */
function bal(t, i) {
  let d = 0; let j = i; let args = 1;
  while (j < t.length) {
    const c = t[j];
    if (c === "(" || c === "[" || c === "{") d += 1;
    else if (c === ")" || c === "]" || c === "}") {
      d -= 1;
      if (d === 0) return { fin: j, args };
    } else if (c === "," && d === 1) args += 1;
    j += 1;
  }
  return { fin: -1, args: 0 };
}

const CATCH = /\bcatch\b\s*(\([^)]*\))?\s*\{|\.catch\s*\(/g;
const TOAST = /\btoast\s*\(/g;

/** Les refus peints en NEUTRE : un `toast` a un seul argument, dans le
 *  corps d'un `catch` ou d'un `.catch(...)`. Rend des numeros de ligne. */
export function refusNeutres(src) {
  const B = blanchir(src);
  const lignes = [0];
  for (let i = 0; i < src.length; i += 1) if (src[i] === "\n") lignes.push(i + 1);
  const ligneDe = (i) => {
    let lo = 0; let hi = lignes.length - 1;
    while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (lignes[m] <= i) lo = m; else hi = m - 1; }
    return lo + 1;
  };
  const vus = new Set();
  CATCH.lastIndex = 0;
  let m = CATCH.exec(B);
  while (m) {
    let fin;
    if (m[0].startsWith(".catch")) fin = bal(B, m.index + m[0].length - 1).fin;
    else fin = bal(B, B.indexOf("{", m.index)).fin;
    if (fin > 0) {
      const corps = B.slice(m.index, fin + 1);
      TOAST.lastIndex = 0;
      let t = TOAST.exec(corps);
      while (t) {
        const r = bal(corps, t.index + t[0].length - 1);
        if (r.fin > 0 && r.args === 1) vus.add(ligneDe(m.index + t.index));
        t = TOAST.exec(corps);
      }
    }
    m = CATCH.exec(B);
  }
  return [...vus].sort((a, b) => a - b);
}

function jsxDateien(dir, aus = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== "__tests__") jsxDateien(p, aus); }
    else if (/\.jsx$/.test(e)) aus.push(p);
  }
  return aus;
}

describe("① SAIN — le detecteur se prouve sur un temoin ecrit ici, avec ses trois pieges", () => {
  // Les lignes sont numerotees pour que les attentes soient lisibles.
  const TEMOIN = [
    "const f = async () => {",                                        // 1
    "  try {",                                                        // 2
    '    await tun(); toast(tt("Fertig."));',                         // 3  succes, hors catch
    "  } catch (e) {",                                                // 4
    '    toast(String(e.message), "err");',                           // 5  BIEN peint
    "  }",                                                            // 6
    "  try { await tun(); }",                                         // 7
    '  catch { toast(tt("Export fehlgeschlagen")); }',                // 8  NEUTRE  <-
    "  try { await tun(); }",                                         // 9
    '  catch { toast("Nicht gespeichert, die Regel bleibt."); }',     // 10 NEUTRE a VIRGULE  <-
    "  // un exemple cite dans un commentaire :",                      // 11
    '  //   catch { toast(tt("Export fehlgeschlagen")); }',           // 12 ne compte PAS
    '  p.then(() => toast(tt("Ok."))).catch(() => toast(tt("Nein.")));', // 13 NEUTRE (.catch)  <-
    "};",                                                             // 14
  ].join("\n");

  it("il voit les trois refus neutres, et SEULEMENT eux", () => {
    expect(refusNeutres(TEMOIN)).toEqual([8, 10, 13]);
  });

  it("il ne manque pas une phrase A VIRGULE — le faux negatif qui autorise un zero tranquille", () => {
    // Compter les virgules sans sauter les chaines faisait voir « deux
    // arguments » a la ligne 10, donc « il peint ». C'est l'erreur qui a
    // failli valider un zero ailleurs dans la journee.
    expect(refusNeutres(TEMOIN)).toContain(10);
  });

  it("il ne crie pas sur un exemple cite dans un COMMENTAIRE", () => {
    expect(refusNeutres(TEMOIN)).not.toContain(12);
  });

  it("il ne crie ni sur un succes voisin, ni sur un refus DEJA peint", () => {
    const r = refusNeutres(TEMOIN);
    expect(r).not.toContain(3);
    expect(r).not.toContain(5);
  });
});

describe("② LE LOT — la liste des refus neutres est NOMMEE, et elle ne grandit pas", () => {
  // ============================================================
  //  UNE EXEMPTION NOMMEE, PAS UN PARDON. Deux refus neutres subsistent
  //  dans ce lot, mesures et rapportes : ils sont dans mon perimetre mais
  //  leur pose n'a pas ete routee — la coordination avait accorde les
  //  quatre de `statistik` avant de lire le relevé des six, et j'ai dit
  //  que je ne poserais pas les deux sans son mot. Le banc ne se taira
  //  donc pas dessus : il les NOMME, un par un, avec leur fichier et leur
  //  ligne.
  //
  //  POURQUOI UNE LISTE ET PAS UNE TOLERANCE. Une declaration qui pardonne
  //  « la colonne » pardonne aussi ce qu'elle n'a jamais vu : mesure faite
  //  ailleurs dans la campagne, deux lignes de declaration effacaient
  //  quatre-vingts pertes sans les compter. Une liste nommee pardonne
  //  exactement ce qu'elle nomme — tout refus neutre de plus, ou le
  //  deplacement d'un de ces deux, fait rougir ce cas. C'est un budget,
  //  pas une indulgence.
  //
  //  A RETIRER DES QUE LES DEUX SONT POSES : la liste doit tomber a vide,
  //  et ce cas devient « aucun ».
  // ============================================================
  //  ET LA LISTE NE PORTE PAS DE NUMERO DE LIGNE, volontairement : un
  //  temoin qui ancre une ligne rougit des qu'une correction DEPLACE, sans
  //  qu'aucun comportement ait change — c'est la jumelle de l'erreur
  //  d'orthographe nommee en tete. On nomme le FICHIER et le COMPTE.
  const RESTE_NOMME = [
    "components/UnterkunftEntscheidung.jsx ×2",
  ];

  it("l'ensemble des refus neutres du lot est EXACTEMENT la liste nommee", () => {
    const fautifs = [];
    for (const mod of MEINE) {
      for (const f of jsxDateien(join(RACINE, mod))) {
        const lignes = refusNeutres(readFileSync(f, "utf8"));
        if (lignes.length) fautifs.push(`${f.split(/[\\/]/).slice(-2).join("/")} ×${lignes.length}`);
      }
    }
    expect(fautifs.sort(), "un refus neutre de plus — ou un de moins — doit se voir ici").toEqual(RESTE_NOMME.sort());
  });

  it("statistik, projekte et notation : aucun", () => {
    const fautifs = [];
    for (const mod of ["statistik", "projekte", "notation"]) {
      for (const f of jsxDateien(join(RACINE, mod))) {
        if (refusNeutres(readFileSync(f, "utf8")).length)
          fautifs.push(f.split(/[\\/]/).slice(-2).join("/"));
      }
    }
    expect(fautifs).toEqual([]);
  });
});

describe("③ LES QUATRE POSES, NOMMEMENT", () => {
  it("StatistikBereich.jsx : les quatre exports disent leur echec en rouge", () => {
    const t = readFileSync(join(RACINE, "statistik", "components", "StatistikBereich.jsx"), "utf8");
    const peints = (t.match(/toast\(tt\("Export fehlgeschlagen"\), "err"\)/g) || []).length;
    expect(peints, "les quatre exports de l'ecran Statistik").toBe(4);
  });

  it("et aucun n'est reste sans son type", () => {
    const t = readFileSync(join(RACINE, "statistik", "components", "StatistikBereich.jsx"), "utf8");
    expect((t.match(/toast\(tt\("Export fehlgeschlagen"\)\)/g) || []).length).toBe(0);
  });
});
