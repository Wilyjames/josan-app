// ============================================================
//  AUDIT · UNE SOURCE QUI NE SE PARSE PLUS, ET UNE PROP POSÉE DEUX FOIS
//  (30.09.2026 — le trou qu'une fusion a ouvert, et qu'aucun banc ne voyait)
//
//  CE QUI S'EST PASSÉ. La fusion de v2-socle dans la branche W5 a recollé
//  les DEUX côtés du même ajout (Wortlaut 258, « PDF ansehen ») : les deux
//  branches avaient écrit le même geste, avec un commentaire différent
//  au-dessus. Git n'a vu aucun conflit — deux ajouts à des endroits
//  différents ne se contredisent pas pour lui — et a gardé les deux. Il en
//  est resté, dans src/modules/phasec/PhaseCSchirme.jsx :
//
//    · `const ansehenGeste = …` DEUX FOIS dans la même fonction : le
//      fichier ne se parsait plus du tout, et l'écran entier de la Dispo
//      serait tombé au build ;
//    · `onAnsehen={ansehenGeste}` DEUX FOIS sur le même `<DokumentAnsicht>` :
//      la première est muette, JSX ne garde que la dernière. Un fil qui a
//      l'air branché et qui ne l'est pas est pire qu'un fil absent — on ne
//      le cherche plus.
//
//  ET LA SUITE EST RESTÉE VERTE. C'est cela qui justifie ce banc. Le fichier
//  cassé a traversé `audit-schirm-rendu` sans le faire rougir : ce banc-là
//  lit la SOURCE comme du texte, il ne la parse pas. Seuls `eslint` et
//  `vite build` ont vu la panne, et ni l'un ni l'autre n'est un banc : on
//  peut rendre la main sans les avoir joués. La règle était juste, rien ne
//  l'appelait (leçon « le déclencheur manquant »).
//
//  CE QUE CE BANC MESURE, ET RIEN D'AUTRE. Toutes les sources de `src`
//  (`.js` et `.jsx`, les bancs exceptés : un banc cassé rougit tout seul) :
//
//    ① chacune se PARSE (@babel/parser, module + JSX) ;
//    ② aucune balise JSX ne porte deux fois le même attribut.
//
//  Il n'épingle aucune forme d'écriture, aucun nom, aucun ordre : deux
//  règles de langage, vraies hier et vraies demain, que n'importe quelle
//  fusion peut casser à nouveau. Environ huit secondes pour 471 fichiers.
//
//  ③ TÉMOIN POSITIF. Un banc qui ne peut pas voir le défaut qu'il garde ne
//  garde rien : deux sources FABRIQUÉES ici, une par règle, doivent être
//  vues. Si l'instrument devient aveugle, ce cas-là rougit le premier.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { describe, expect, it } from "vitest";

const traverse = traverseModule.default || traverseModule;

//  LA RACINE SE DÉDUIT DE CE FICHIER, JAMAIS DU DOSSIER D'OÙ ON LANCE.
//  Deux bancs de la campagne sont déjà morts sur un `process.cwd()` : lancé
//  depuis un sous-dossier, le parcours ne voyait plus rien et le banc était
//  vert pour zéro fichier lu.
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ------------------------------------------------------------
//  PARCOURS — tout `src/**/*.{js,jsx}`, les bancs exceptés.
// ------------------------------------------------------------
function* quellen(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "__tests__" || e.name === "node_modules") continue;
      yield* quellen(p);
    } else if (e.name.endsWith(".js") || e.name.endsWith(".jsx")) yield p;
  }
}

const attributName = (a) => (a.name.type === "JSXNamespacedName"
  ? a.name.namespace.name + ":" + a.name.name.name
  : a.name.name);

/** Rend `{ ast, fehler }` : `fehler` est une chaîne, ou `null` si la source
 *  se parse. Jamais d'exception vers le haut — un fichier qui tombe doit
 *  être NOMMÉ dans le relevé, pas faire tomber le relevé entier. */
function lies(datei) {
  const code = fs.readFileSync(datei, "utf8");
  try {
    return { ast: parse(code, { sourceType: "module", plugins: ["jsx"] }), fehler: null };
  } catch (e) {
    return { ast: null, fehler: String(e.message).split("\n")[0] };
  }
}

/** Les attributs posés deux fois sur une même balise, dans un AST déjà lu. */
function doppelteProps(ast, etikett) {
  const treffer = [];
  traverse(ast, {
    JSXOpeningElement(chemin) {
      const gesehen = new Map();
      for (const a of chemin.node.attributes) {
        if (a.type !== "JSXAttribute") continue;      // `{...rest}` ne compte pas
        const nom = attributName(a);
        if (gesehen.has(nom)) {
          treffer.push(etikett + ":" + a.loc.start.line + " — « " + nom
            + " » déjà posé l. " + gesehen.get(nom));
        } else gesehen.set(nom, a.loc.start.line);
      }
    },
  });
  return treffer;
}

// ------------------------------------------------------------
//  LE RELEVÉ — une seule lecture du disque pour les deux règles.
// ------------------------------------------------------------
const DATEIEN = [...quellen(SRC)];
const UNPARSBAR = [];
const DOPPELT = [];
for (const f of DATEIEN) {
  const kurz = path.relative(SRC, f).split(path.sep).join("/");
  const { ast, fehler } = lies(f);
  if (fehler) { UNPARSBAR.push(kurz + " :: " + fehler); continue; }
  DOPPELT.push(...doppelteProps(ast, kurz));
}

describe("Audit · la fusion ne laisse ni source illisible ni prop muette", () => {
  it("⓪ le parcours a vraiment lu des sources (un banc vert sur zéro fichier ne prouve rien)", () => {
    expect(DATEIEN.length, "aucune source lue sous " + SRC).toBeGreaterThan(300);
  });

  it("① chaque source de src se parse (module + JSX)", () => {
    expect(UNPARSBAR,
      "source(s) que le parseur refuse — au build, l'écran entier tombe :\n  "
      + UNPARSBAR.join("\n  ")).toEqual([]);
  });

  it("② aucune balise JSX ne porte deux fois le même attribut (la première est muette)", () => {
    expect(DOPPELT,
      "prop(s) posée(s) deux fois — JSX ne garde que la dernière :\n  "
      + DOPPELT.join("\n  ")).toEqual([]);
  });

  it("③ TÉMOIN POSITIF — l'instrument voit les deux défauts sur des sources fabriquées", () => {
    //  (a) le geste déclaré deux fois : le parseur doit refuser.
    const zweimalDeklariert = [
      "export default function Muster() {",
      "  const ansehenGeste = async () => 1;",
      "  const ansehenGeste = async () => 2;",
      "  return <div onAnsehen={ansehenGeste} />;",
      "}",
    ].join("\n");
    let gesehen = null;
    try {
      parse(zweimalDeklariert, { sourceType: "module", plugins: ["jsx"] });
    } catch (e) { gesehen = String(e.message); }
    expect(gesehen,
      "le parseur ne voit plus une déclaration en double : la règle ① ne garde plus rien")
      .toMatch(/already been declared/i);

    //  (b) la prop posée deux fois : le parseur l'accepte, c'est la relecture
    //      de l'AST qui doit la voir — sans elle, rien ne la verrait jamais.
    const zweimalGesetzt = [
      "export default function Beispiel() {",
      "  const geste = () => 1;",
      "  return <Ansicht onAnsehen={geste} onDrucken={geste} onAnsehen={geste} />;",
      "}",
    ].join("\n");
    const ast = parse(zweimalGesetzt, { sourceType: "module", plugins: ["jsx"] });
    const treffer = doppelteProps(ast, "temoin.jsx");
    expect(treffer.length,
      "la relecture de l'AST ne voit plus une prop en double : la règle ② est aveugle")
      .toBe(1);
    expect(treffer[0]).toContain("onAnsehen");
  });
});
