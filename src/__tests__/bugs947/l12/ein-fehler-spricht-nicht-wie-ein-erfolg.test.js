//  16.10.2026, a la fonte : le fichier s appelait n437-… et entrait en
//  collision avec la serie n<NNN> de la maison (n340 ⑯). Le defaut qu il
//  documente RESTE le n°437 — la reference vit ici, pas dans le nom.
// ============================================================
//  BUGS-947 L12 · n°437 et les quatre voisines — UN ECHEC NE PARLE PAS
//  COMME UN SUCCES.
//
//  CE QUE LE DEFAUT EST VRAIMENT, mesure faite avant de corriger : la
//  maison appelle `toast(msg, type)` et le type vaut « ok » PAR DEFAUT
//  (`src/legacy/App.jsx:1209`). Un echec qui omet son type est donc
//  annonce comme un succes. L'effet mesure est TRIPLE :
//
//    · la DUREE — `TOAST_MS = {ok:2600, warn:7000, err:9000}` : un echec
//      d'export disparaissait en 2,6 s, comme une reussite, au lieu de
//      rester 9 s ;
//    · la COULEUR — `src/styles.js:173` porte
//      `.toast.warn{background:C.amber}.toast.err{background:C.red}`, donc un
//      echec qui n a pas nomme son type entrait avec `type="ok"` et restait
//      au fond nu (`.toast.ok` n a aucune regle) au lieu du rouge C.red #A2332F ;
//    · le TYPE LISIBLE — `data-typ` et `className` passent de « ok » a
//      « err », ce qu'un banc peut lire.
//
//  CORRECTION DE MA PROPRE MESURE (16.10, apres coup) : j'avais ecrit ici
//  qu'aucune regle de couleur n'existait, sur un `grep --include=*.css`
//  revenu vide. Il revenait vide parce que la feuille de style de cette
//  maison N'EST PAS un `.css` : c'est un gabarit JavaScript, `src/styles.js`,
//  importe par `legacy/App.jsx:15`. Les quatre `.css` du depot ne touchent
//  pas l'application. La regle de la l.173 survit d'ailleurs a la
//  redefinition de la l.1307 (`.toast{background:rgba(19,26,38,.92)}`)
//  parce que deux classes (0,2,0) battent une classe (0,1,0) quel que soit
//  l'ordre. Lecon, de L13 : un `grep` vide ne prouve rien tant qu'on n'a pas
//  montre qu'il aurait trouve quelque chose s'il y en avait.
//
//  POURQUOI CE BANC MESURE LA FORME ET NON LES CINQ LITTERAUX. Le banc
//  de la maison qui recense n°437 cherche la chaine `toast(String(e.message
//  || e));` ; la ligne de ce fichier ecrivait `String((e && e.message) || e)`
//  — l'orthographe DEFENSIVE du meme geste — et passait. Formule de L13 :
//  « un banc qui interdit un litteral laisse passer l'orthographe la plus
//  prudente du meme defaut. Celui qui ecrit vite se fait prendre, celui
//  qui ecrit soigneusement passe — l'inverse de ce qu'un banc doit faire. »
//  Ce banc-ci lit donc l'ARBRE DE SYNTAXE : tout `toast(...)` qui vit dans
//  un `catch` doit porter son type, quelle que soit la facon de l'ecrire.
//  Une sixieme cellule ecrite demain, dans n'importe quelle orthographe,
//  fait rougir ce banc sans que personne ait a l'inscrire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";

const FICHIER = new URL("../../../modules/lohn/components/LohnBereich.jsx", import.meta.url);
const SRC = readFileSync(FICHIER, "utf8");

const ast = parse(SRC, {
  sourceType: "module",
  plugins: ["jsx"],
  errorRecovery: false,
});

/** Tous les appels `toast(...)` qui vivent dans un `catch`, avec leur ligne. */
function toastsDansLesCatch() {
  const trouves = [];
  const visite = (noeud, dansCatch) => {
    if (!noeud || typeof noeud !== "object") return;
    if (Array.isArray(noeud)) { for (const n of noeud) visite(n, dansCatch); return; }
    if (!noeud.type) return;

    // `toast(...)` ou `toast && toast(...)` : on ne regarde que l'appel.
    if (dansCatch && noeud.type === "CallExpression"
      && noeud.callee && noeud.callee.type === "Identifier" && noeud.callee.name === "toast") {
      trouves.push({
        ligne: noeud.loc ? noeud.loc.start.line : -1,
        nbArgs: noeud.arguments.length,
        art: noeud.arguments[1] && noeud.arguments[1].type === "StringLiteral"
          ? noeud.arguments[1].value : null,
      });
    }

    const entreDansCatch = noeud.type === "CatchClause" ? true : dansCatch;
    for (const clef of Object.keys(noeud)) {
      if (clef === "loc" || clef === "start" || clef === "end" || clef === "leadingComments"
        || clef === "trailingComments" || clef === "innerComments") continue;
      visite(noeud[clef], entreDansCatch);
    }
  };
  visite(ast.program.body, false);
  return trouves;
}

describe("n°437 · LohnBereich : un toast de catch porte son type", () => {
  it("① le banc a bien de quoi mesurer — les catch de ce fichier parlent a l'ecran", () => {
    const t = toastsDansLesCatch();
    // Si ce compte tombe a zero, ce n'est pas que le defaut est repare :
    // c'est que le banc ne trouve plus son objet. On le dit.
    expect(t.length, "aucun toast de catch trouve : le banc a perdu son objet")
      .toBeGreaterThanOrEqual(5);
  });

  it("② AUCUN toast de catch n'omet son type — quelle que soit son orthographe", () => {
    const nus = toastsDansLesCatch().filter((t) => t.nbArgs < 2);
    expect(nus.map((t) => t.ligne),
      `un echec annonce comme un succes (2,6 s au lieu de 9 s) aux lignes : ${nus.map((t) => t.ligne).join(", ")}`)
      .toEqual([]);
  });

  it("③ et ce type est un type d'echec reconnu par la maison", () => {
    // TOAST_MS n'accepte que ok / warn / err ; un type inconnu retombe sur
    // la duree « ok », donc un mot invente rendrait la correction muette.
    const mauvais = toastsDansLesCatch().filter((t) => !["err", "warn"].includes(t.art));
    expect(mauvais.map((t) => `${t.ligne}:${t.art}`),
      "un type absent ou inconnu retombe sur TOAST_MS.ok — l'echec reparle comme un succes")
      .toEqual([]);
  });
});
