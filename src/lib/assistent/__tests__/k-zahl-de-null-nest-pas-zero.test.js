// ============================================================
//  LOT K · `zahl(null)` N'EST PAS ZÉRO.
//
//  LE DÉFAUT, TROUVÉ LE 02.10.2026 DANS MES TROIS VERBES À LA FOIS. Chacun
//  portait sa copie de
//
//      const zahl = (x) => (Number.isFinite(+x) ? +x : null);
//
//  et `+null === 0`. Donc `zahl(null)` rendait ZÉRO. Dans `anomalien.js`, un
//  point écrit `{ gemessen: true, wert: null }` passait le filtre « lu » et
//  entrait dans la médiane comme un zéro : exactement ce que ces modules
//  existent pour empêcher, posé par la fonction la plus courte des trois
//  fichiers. Dans `simulieren.js`, un horaire illisible comptait zéro minute au
//  lieu d'être nommé.
//
//  CE BANC TIENT DEUX CHOSES :
//   ① la fonction refuse tout ce qui n'est pas un nombre, et chaque refus a sa
//     raison ;
//   ② AUCUN DES TROIS VERBES NE REDÉCLARE SA PROPRE COPIE. C'est le garde qui
//     compte vraiment : une règle juste dans un fichier ne garde rien si le
//     voisin en garde une version périmée. Trois copies avaient déjà divergé de
//     leur intention dès la première écriture.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { zahl, txt, zahlOder0 } from "../zahlen.js";

describe("K · la fonction refuse ce qui n'est pas un nombre", () => {
  it("rien de lu n'est pas zéro", () => {
    // LE CAS QUI A TOUT CAUSÉ : `+null === 0`.
    expect(zahl(null), "null rendu comme zero").toBe(null);
    expect(zahl(undefined)).toBe(null);
  });

  it("un champ vide n'est pas zéro", () => {
    expect(zahl(""), "la chaine vide rendue comme zero").toBe(null);
    expect(zahl("   ")).toBe(null);
  });

  it("un booléen ne vaut ni une heure ni un euro", () => {
    expect(zahl(false), "false rendu comme zero").toBe(null);
    expect(zahl(true), "true rendu comme un").toBe(null);
  });

  it("un tableau ou un objet n'est pas un nombre, même vide", () => {
    // `+[]` vaut zéro et `+[7]` vaut sept : une liste vide deviendrait un zéro
    // et une liste d'un élément sa valeur.
    expect(zahl([]), "la liste vide rendue comme zero").toBe(null);
    expect(zahl([7]), "une liste d'un element rendue comme sa valeur").toBe(null);
    expect(zahl({})).toBe(null);
    expect(zahl(new Date(0)), "une date rendue comme un nombre").toBe(null);
  });

  it("NaN et les infinis sont des refus, pas des valeurs", () => {
    expect(zahl(NaN)).toBe(null);
    expect(zahl(Infinity)).toBe(null);
    expect(zahl(-Infinity)).toBe(null);
    expect(zahl("abc")).toBe(null);
  });

  it("un nombre, et une chaîne qui en porte un, se lisent", () => {
    expect(zahl(0)).toBe(0);
    expect(zahl(-7.5)).toBe(-7.5);
    expect(zahl("480")).toBe(480);
    expect(zahl(" 480 ")).toBe(480);
    expect(zahl("-0.5")).toBe(-0.5);
  });

  it("zéro reste zéro : la fonction ne confond pas l'absence et la valeur", () => {
    expect(zahl(0)).not.toBe(null);
    expect(zahl("0")).toBe(0);
  });

  it("`zahlOder0` dit qu'il CHOISIT le zéro, là où `|| 0` le choisissait en silence", () => {
    expect(zahlOder0(null)).toBe(0);
    expect(zahlOder0("")).toBe(0);
    expect(zahlOder0(5)).toBe(5);
    // Et il ne détruit pas un zéro légitime au passage.
    expect(zahlOder0(0)).toBe(0);
  });

  it("le texte s'élague, et ce qui n'est pas du texte rend la chaîne vide", () => {
    expect(txt("  a  ")).toBe("a");
    expect(txt(null)).toBe("");
    expect(txt(7)).toBe("");
  });
});

// ============================================================
//  LE GARDE QUI EMPÊCHE LA COPIE DE REVENIR.
// ============================================================
const VERBES = ["vergleichen.js", "anomalien.js", "simulieren.js"];
const lire = (f) => fs.readFileSync(path.resolve(process.cwd(), "src/lib/assistent", f), "utf8");

describe("K · aucun verbe ne redéclare sa propre lecture de nombre", () => {
  it("les trois verbes lisent `zahl` chez sa source unique", () => {
    for (const f of VERBES) {
      const src = lire(f);
      expect(src.includes('from "./zahlen.js"'), `${f} ne lit pas zahlen.js`).toBe(true);
      // Une déclaration locale, sous n'importe quelle forme.
      expect(/(?:const|let|function)\s+zahl\b/.test(src), `${f} redeclare zahl`).toBe(false);
      expect(/(?:const|let|function)\s+txt\b/.test(src), `${f} redeclare txt`).toBe(false);
    }
  });

  it("et la forme fautive n'est revenue nulle part dans le lot", () => {
    // La ligne exacte qui rendait zéro pour null. On la cherche par sa
    // signature, pas par son nom : la prochaine copie s'appellera autrement.
    const dossier = path.resolve(process.cwd(), "src/lib/assistent");
    const fautive = [];
    for (const f of fs.readdirSync(dossier).filter((x) => x.endsWith(".js"))) {
      const src = fs.readFileSync(path.join(dossier, f), "utf8");
      // `Number.isFinite(+x)` sur une valeur dont on n'a pas écarté null
      // d'abord : c'est la signature du défaut.
      for (const m of src.matchAll(/Number\.isFinite\(\+(\w+)\)/g)) {
        if (f === "zahlen.js") continue;
        fautive.push(`${f} : Number.isFinite(+${m[1]})`);
      }
    }
    expect(fautive, `la forme qui rend zero pour null est revenue : ${fautive.join(", ")}`).toEqual([]);
  });
});
