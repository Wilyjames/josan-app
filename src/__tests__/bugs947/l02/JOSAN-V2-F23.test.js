// ============================================================
//  BUGS-947 · L02 · JOSAN-V2-F23 (C-SUR)
//  L'INDEX DE PAGE N'ÉTAIT BORNÉ QU'À LA NAISSANCE.
//
//  LE FAIT. `DokumentLeser` garde la page courante dans un `useState` dont
//  l'INITIALISEUR borne la valeur :
//
//      const [idx, setIdx] = useState(() => {
//        const s = Number.isInteger(startSeite) ? startSeite : 0;
//        return Math.min(Math.max(0, s), Math.max(0, liste.length - 1));
//      });
//      const seite = liste[idx] || null;
//
//  Un initialiseur ne tourne qu'UNE fois. Quand l'hôte repasse une liste de
//  pages PLUS COURTE — une version relue du document, un aperçu qui se vide,
//  un Leistungsnachweis de trois feuilles devenu d'une seule — l'index
//  d'avant survit. `liste[2]` d'une liste de 1 rend `undefined`, `seite`
//  devient `null`, et le rendu continue : la porte « sans page » (l.364) ne
//  se referme pas, puisque `liste.length` vaut 1. Trois lignes plus bas,
//  `seite.bild` LÈVE. Le lecteur plein écran disparaît sur un écran blanc,
//  au moment précis où quelqu'un allait signer.
//
//  CE QUE CE BANC MESURE. La borne, désormais posée À L'USAGE
//  (`leserSeiteSicher`, dans `components/leserGeometrie.js` — « la géométrie
//  du lecteur, sans DOM »), et le fait que le composant la lise partout où
//  il lisait `idx`. Le TÉMOIN ① rejoue l'ancienne lecture et montre la levée.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { leserSeiteSicher } from "../../../components/leserGeometrie.js";

/** Une page, comme l'hôte la passe. */
const seite = (n) => ({ nr: n, bild: `data:image/png;base64,p${n}`, pdfBreite: 842, pdfHoehe: 595 });

// ------------------------------------------------------------
//  ① TÉMOIN — L'ANCIENNE LECTURE LÈVE SUR UNE LISTE RACCOURCIE.
// ------------------------------------------------------------
describe("① TÉMOIN — `liste[idx]` sur une liste devenue plus courte", () => {
  it("l'ancien chemin rend `null`, puis `seite.bild` lève — l'écran blanc, mesuré", () => {
    const idxDAvant = 2;                  // on était à la page 3 de 3
    const liste = [seite(1)];             // l'hôte repasse UNE page
    const alt = liste[idxDAvant] || null; // la ligne 114 d'avant
    expect(alt, "la feuille n'existe pas").toBe(null);
    // Et la porte « sans page » ne protège pas : la liste n'est PAS vide.
    expect(liste.length, "la porte `if (!liste.length)` reste ouverte").toBe(1);
    expect(() => alt.bild, "c'est exactement la levée du rendu").toThrow(TypeError);
  });

  it("⭐ la borne corrigée ramène sur la DERNIÈRE page existante — rien ne lève", () => {
    const liste = [seite(1)];
    const i = leserSeiteSicher(2, liste.length);
    expect(i).toBe(0);
    expect(liste[i], "une feuille réelle").toEqual(seite(1));
    expect(() => liste[i].bild).not.toThrow();
  });
});

// ------------------------------------------------------------
//  ② LA BORNE, PAR SES CAS.
// ------------------------------------------------------------
describe("② `leserSeiteSicher` — les cas", () => {
  it("un index déjà dans la liste n'est pas déplacé", () => {
    expect(leserSeiteSicher(0, 3)).toBe(0);
    expect(leserSeiteSicher(1, 3)).toBe(1);
    expect(leserSeiteSicher(2, 3)).toBe(2);
  });

  it("⭐ un index au-delà retombe sur la dernière page, pour toutes les longueurs", () => {
    expect(leserSeiteSicher(2, 1)).toBe(0);
    expect(leserSeiteSicher(7, 3)).toBe(2);
    expect(leserSeiteSicher(3, 3)).toBe(2);
  });

  it("une liste vide rend 0 — jamais −1, qui voyagerait dans `data-seite` et `alt`", () => {
    // Le lecteur a sa propre porte pour ce cas (clause 449 : il DIT que
    // l'original manque). Un index négatif ne doit pas sortir d'ici.
    expect(leserSeiteSicher(0, 0)).toBe(0);
    expect(leserSeiteSicher(5, 0)).toBe(0);
  });

  it("un index absurde retombe sur la PREMIÈRE page : on montre une feuille, jamais rien", () => {
    for (const mauvais of [-1, -40, NaN, null, undefined, "x", {}])
      expect(leserSeiteSicher(mauvais, 4), String(mauvais)).toBe(0);
    expect(leserSeiteSicher(1.9, 4), "un index fractionnaire se plancherise").toBe(1);
  });

  it("une longueur abîmée ne lève pas et ne rend jamais plus que 0", () => {
    for (const mauvaise of [null, undefined, NaN, -3, "x"])
      expect(leserSeiteSicher(2, mauvaise), String(mauvaise)).toBe(0);
  });
});

// ------------------------------------------------------------
//  ③ CHAÎNE — LE COMPOSANT LIT LA BORNE, PARTOUT.
//  Une borne juste que le composant n'emploierait qu'à un endroit laisserait
//  l'écran blanc revenir par l'autre (n°340 : « une règle juste, sur un
//  seul appelant »). Les lignes qui rendaient la feuille, sa peinture nette,
//  le numéro affiché et les deux boutons doivent TOUTES la lire.
// ------------------------------------------------------------
describe("③ CHAÎNE — `DokumentLeser.jsx` n'a plus de lecture non bornée", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/DokumentLeser.jsx"), "utf8");
  const lignes = src.split("\n");

  it("la borne est importée et posée une fois, juste avant la feuille", () => {
    expect(src).toContain("leserSeiteSicher");
    expect(src).toContain("const idxSicher = leserSeiteSicher(idx, liste.length);");
    expect(src).toContain("const seite = liste[idxSicher] || null;");
  });

  it("⭐ `idx` ne sert plus qu'à l'ÉCRIRE — aucune autre lecture nue ne subsiste", () => {
    // `idx` n'a le droit d'apparaître que dans sa déclaration, dans la ligne
    // qui le borne, et dans les commentaires. Partout ailleurs : `idxSicher`.
    const fautes = [];
    lignes.forEach((l, i) => {
      const code = l.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
      if (!/\bidx\b/.test(code)) return;
      if (/const \[idx, setIdx\] = useState/.test(code)) return;
      if (/leserSeiteSicher\(idx, liste\.length\)/.test(code)) return;
      fautes.push(`${i + 1}: ${l.trim()}`);
    });
    expect(fautes, "chacune de ces lignes peut rendre la feuille absente").toEqual([]);
  });

  it("la peinture nette et ses dépendances suivent la borne", () => {
    expect(src).toContain("setScharfStand({ seite: idxSicher, breite: c.width });");
    expect(src).toContain("}, [pdf, seite, idxSicher, ansicht.s, PB, PH, scharf]);");
  });

  it("le numéro montré à l'œil et aux ancres est celui de la page RÉELLE", () => {
    expect(src).toContain('alt={`${t("Seite")} ${idxSicher + 1}`}');
    expect(src).toContain("data-seite={idxSicher + 1}");
    expect(src).toContain('{t("Seite")} {idxSicher + 1} / {liste.length}');
  });
});
