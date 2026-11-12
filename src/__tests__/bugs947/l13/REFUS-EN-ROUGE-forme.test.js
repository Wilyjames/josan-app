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

describe("② LE LOT — plus un seul refus peint en neutre, et la liste est VIDE", () => {
  // ============================================================
  //  LA LISTE NOMMEE EST TOMBEE A VIDE. Elle a porte deux lignes pendant
  //  une demi-heure — les deux echecs d'`UnterkunftEntscheidung.jsx`,
  //  mesures et rapportes, dont la pose n'etait pas encore routee. Le banc
  //  ne s'est pas tu dessus : il les a NOMMEES, par fichier et par compte,
  //  jamais par numero de ligne. Elles sont posees, la liste est vide, et
  //  ce cas est redevenu « aucun ».
  //
  //  POURQUOI ON GARDE LA FORME « LISTE » PLUTOT QU'UN SIMPLE ZERO : un
  //  zero ne dit pas ce qu'il a cesse de compter. Si une exemption devait
  //  revenir, elle devra se nommer ici, une ligne par fichier — jamais une
  //  tolerance de colonne. Mesure faite ailleurs dans la campagne : deux
  //  lignes de declaration generale effacaient quatre-vingts pertes sans
  //  les compter. Un budget nomme pardonne exactement ce qu'il nomme.
  // ============================================================
  const RESTE_NOMME = [];

  it("l'ensemble des refus neutres du lot est EXACTEMENT la liste nommee (vide)", () => {
    const fautifs = [];
    for (const mod of MEINE) {
      for (const f of jsxDateien(join(RACINE, mod))) {
        const lignes = refusNeutres(readFileSync(f, "utf8"));
        if (lignes.length) fautifs.push(`${f.split(/[\\/]/).slice(-2).join("/")} ×${lignes.length}`);
      }
    }
    expect(fautifs.sort(), "un refus attrape ne se peint jamais comme un succes").toEqual(RESTE_NOMME.sort());
  });

  for (const mod of MEINE) {
    it(`${mod} : aucun`, () => {
      const fautifs = [];
      for (const f of jsxDateien(join(RACINE, mod))) {
        if (refusNeutres(readFileSync(f, "utf8")).length)
          fautifs.push(f.split(/[\\/]/).slice(-2).join("/"));
      }
      expect(fautifs).toEqual([]);
    });
  }
});

describe("③ LES SIX, NOMMEMENT — et ce que le type change VRAIMENT", () => {
  // 28.10.2026 · EXT-06b · E06-3 (b) (Inhaber-Entscheid, Koordinator #23) — la Statistik ne
  // fabrique plus que TROIS fichiers (PDF, Excel, DATEV Buchungsstapel ; le CSV a sa porte à lui).
  // Le quatrième bouton, « DATEV Lohn → Lohn-Monat », ne produit plus de fichier : il ouvre
  // Lohn › Monat, où l'unique DATEV-Lohn naît — et c'est LÀ que son échec se dit en rouge
  // (`exportFehler`, LohnBereich). La règle reste entière : aucun échec d'export n'est gris.
  it("StatistikBereich.jsx : les trois exports qui fabriquent un fichier disent leur echec en rouge ; le DATEV-Lohn le dit au Lohn-Monat", () => {
    const t = readFileSync(join(RACINE, "statistik", "components", "StatistikBereich.jsx"), "utf8");
    expect((t.match(/toast\(tt\("Export fehlgeschlagen"\), "err"\)/g) || []).length).toBe(3);
    expect((t.match(/toast\(tt\("Export fehlgeschlagen"\)\)/g) || []).length).toBe(0);
    const datevLohn = t.slice(t.indexOf("const datevLohn = () => {"), t.indexOf("const datevBuchungen = () => {"));
    expect(datevLohn).toMatch(/goto\(ziel\.view, \{ tab: ziel\.tab, monat: ziel\.monat \}\)/);
    expect(datevLohn).not.toMatch(/csvDownload|catch/);
    const lb = readFileSync(join(RACINE, "lohn", "components", "LohnBereich.jsx"), "utf8");
    expect(lb).toMatch(/const exportFehler = \(e\) => \{[\s\S]{0,120}toast\(tt\("Export fehlgeschlagen"\), "err"\)/);
    expect(lb.slice(lb.indexOf("const datev = async () => {"), lb.indexOf("const gesamt = async () => {"))).toMatch(/catch \(e\) \{ exportFehler\(e\); \}/);
  });

  it("UnterkunftEntscheidung.jsx : LES DEUX chemins d'echec du meme bouton", () => {
    const t = readFileSync(join(RACINE, "unterkunft", "components", "UnterkunftEntscheidung.jsx"), "utf8");
    expect(t, "le succes reste tel quel").toMatch(/toast\(tt\("Suchfiche kopiert\."\)\)/);
    // Le `.catch` de la promesse ET le `catch` du bloc : n'en peindre qu'un
    // laisserait la moitie des echecs ressembler a un succes.
    expect((t.match(/toast\(tt\("Kopieren nicht möglich[^"]*"\), "err"\)/g) || []).length).toBe(2);
  });

  it("CE QUE « err » CHANGE, mesure la ou la maison l'ecrit — et pas seulement la couleur", () => {
    // Deux couts, deux fichiers. On les epingle parce qu'une justification
    // sans son LIEU invite a chercher au mauvais endroit : la feuille de
    // style de cette maison n'est pas un `.css`, c'est un gabarit
    // JavaScript, et une recherche menee sur `*.css` conclut a tort que la
    // couleur n'existe pas. Un grep vide ne prouve rien tant qu'on n'a pas
    // montre qu'il aurait trouve quelque chose s'il y en avait.
    const STYLES = readFileSync(join(RACINE, "..", "styles.js"), "utf8");
    expect(STYLES, "la regle du refus rouge existe").toMatch(/\.toast\.err\{background:\$\{C\.red\}\}/);
    expect(readFileSync(join(RACINE, "..", "styles", "tokens.js"), "utf8"), "et le rouge est une vraie couleur").toMatch(/red:\s*"#8E2A2A"/); // palette canvas v32 validée par le propriétaire le 05.11.2026 // 26.10.2026 · P18 : la palette vit dans styles/tokens.js
    const APP = readFileSync(join(RACINE, "..", "legacy", "App.jsx"), "utf8");
    const m = APP.match(/export const TOAST_MS=\{ok:(\d+),warn:(\d+),err:(\d+)\}/);
    expect(m, "les trois durees sont nommees").toBeTruthy();
    // Un refus doit rester a l'ecran PLUS LONGTEMPS qu'une confirmation.
    expect(+m[3]).toBeGreaterThan(+m[1]);
    // 16.10.2026 — CORRECTION DE MECANISME, ET ELLE AGGRAVE LE DEFAUT
    // D'ORIGINE. Ce cas disait « un toast sans type RETOMBE sur la duree
    // d'un succes », en citant le `||`. Le RESULTAT etait juste, le CHEMIN
    // faux : `toast` a une VALEUR PAR DEFAUT (`type="ok"`, App.jsx:1209),
    // donc un appel nu n'atteint jamais le `||` — il arrive deja TYPE
    // « ok ». Le `||` ne protege que d'un type INCONNU (« info »), jamais
    // d'un type absent. Mesure de L01, verifiee ici a sa source.
    //
    // CE QUE CA CHANGE POUR n°437, ET C'EST PIRE QUE CE QU'ON CROYAIT : un
    // refus non type n'etait pas « sans couleur ». IL ENTRAIT COMME UN
    // SUCCES. Sa classe etait `toast ok` — jamais `toast undefined` — et
    // `.toast.ok` n'a AUCUNE regle dans la feuille, donc rien ne le
    // repeignait ensuite. Le refus n'etait donc pas seulement NON PEINT :
    // il etait peint en SUCCES, c'est-a-dire le CONTRAIRE, et non le
    // neutre. La doctrine n°158 (« le silence n'est pas une couleur
    // neutre ») se lit ici un cran plus loin : ce silence-la avait deja
    // une couleur, et c'etait la mauvaise.
    //
    // LE CORRECTIF NE BOUGE PAS D'UN CARACTERE — c'est la troisieme fois
    // que ce dossier gagne en exactitude sans que le `, "err"` change. On
    // epingle donc les DEUX chemins, pour qu'aucune relecture ne refasse
    // ma confusion : la valeur par defaut (le type ABSENT) et le `||` (le
    // type INCONNU).
    expect(APP, "le type a une valeur par defaut : un appel nu arrive type ok")
      .toContain('(msg,type="ok")');
    expect(APP, "et le || ne couvre que le type INCONNU, pas l'absent")
      .toContain("TOAST_MS[type]||TOAST_MS.ok");
    expect(STYLES.match(/\.toast\.ok/g), "et rien ne repeint un `toast ok`").toBeNull();
  });
});
