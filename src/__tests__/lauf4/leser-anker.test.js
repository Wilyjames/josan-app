// ============================================================
//  LAUF 4 · LOT K7 · L'ARBRE DE RENDU DOIT TRAVERSER LES BARILS (14.10.2026).
//
//  LA FAUTE, trouvée en lisant le tas des 159 noms avec mon propre instrument.
//  `leser-anker.mjs` suit les balises JSX d'un écran vers les composants qu'il
//  rend, dans le fichier et à travers les imports. Mais le monolithe importe
//  par BARIL : `import { SchichtBestaetigung, … } from "../modules/
//  bestaetigung/index.js"` (src/legacy/App.jsx:409). Le baril n'est qu'une
//  liste de ré-exports : il ne DÉFINIT pas le composant et ne rend aucun JSX,
//  donc la chaîne s'arrêtait là. `<SchichtBestaetigung …/>` est pourtant rendu
//  dans l'onglet Plan du Mitarbeiter (src/legacy/App.jsx:20797), avec ses
//  ancres `bestaetigung.zeile`, `.ja` et `.nein`.
//
//  POURQUOI C'EST GRAVE, et c'est la leçon du push 18 retournée contre moi :
//  SOUS-COUVRIR fait déclarer « ancre à poser » un écran qui en porte déjà
//  une. La table des propositions aurait demandé de poser une ancre là où
//  l'app en a trois. Sur-couvrir se refuse à la lecture ; sous-couvrir se
//  signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { leseBaum, portee, schirmWurzeln, pruefeTabelle, TABELLE_DATEI } from "../../../scripts/v10/lauf4/leser-anker.mjs";

const B = leseBaum();

describe("LAUF 4 · l'arbre de rendu du lecteur", () => {
  it("① traverse un baril de ré-exports jusqu'au composant rendu", () => {
    const p = portee(B, [["src/legacy/App.jsx", "MA"]]);
    const dateien = new Set(p.map((x) => x.datei));
    expect([...dateien], "l'onglet Plan du Mitarbeiter rend <SchichtBestaetigung/> (App.jsx:20797)")
      .toContain("src/modules/bestaetigung/components/SchichtBestaetigung.jsx");
  });

  it("② le baril lui-même est bien un baril (la preuve de la faute)", () => {
    const baril = B.dateien.get("src/modules/bestaetigung/index.js");
    expect(baril, "src/modules/bestaetigung/index.js doit exister").toBeTruthy();
    expect(baril.defs.some((d) => d.nom === "SchichtBestaetigung"), "le baril NE DÉFINIT PAS le composant").toBe(false);
    expect(B.dateien.get("src/legacy/App.jsx").imports.get("SchichtBestaetigung"))
      .toBe("../modules/bestaetigung/index.js");
  });

  it("③ un composant importé en direct reste atteint (rien n'est cassé)", () => {
    const p = portee(B, [["src/modules/statistik/components/StatistikBereich.jsx", null]]);
    const dateien = new Set(p.map((x) => x.datei));
    expect([...dateien]).toContain("src/modules/statistik/components/Wirtschaft.jsx");
  });

  it("④ « ma:plan » est l'onglet du Mitarbeiter, pas la vue de la Disposition", () => {
    // `ma:plan` était rabattu sur « plan » et `kopfAufloesen` rend alors l'ID DE
    // VUE (le Wochenplan de la Dispo, PlanEdit) avant de regarder les onglets du
    // Mitarbeiter. Le lecteur qui écrit « ma:plan » lit pourtant SON onglet, où
    // vivent `bestaetigung.*`, `ma-anwesenheit-*` et `ma-plan-naechste`.
    for (const [schirm, art, id] of [["ma:plan", "ma-tab", "plan"], ["ma:antr", "ma-tab", "antr"], ["ma:material", "ma-tab", "material"]]) {
      const w = schirmWurzeln(schirm, "mitarbeiter");
      expect(w.art, `« ${schirm} » doit être un onglet du Mitarbeiter`).toBe(art);
      expect(w.id).toBe(id);
      expect(w.wurzeln.map((x) => x.join("#"))).toContain("src/legacy/App.jsx#MA");
    }
  });

  it("⑤ un composant chargé en paresseux mène à SON fichier, pas à sa ligne d'import", () => {
    // `const MaterialMaBereich = faul(() => import("…/MaterialMaBereich.jsx"))`
    // (src/legacy/App.jsx:739) était pris pour une DÉFINITION locale par la
    // regex des composants : la portée devenait la seule ligne de l'import et
    // l'onglet Material du Mitarbeiter paraissait sans ancre, alors qu'il porte
    // `ma-material-scan`. Un import ne se confond pas avec une définition.
    const p = portee(B, [["src/legacy/App.jsx", "MA"]]);
    expect([...new Set(p.map((x) => x.datei))])
      .toContain("src/modules/material/components/MaterialMaBereich.jsx");
  });

  it("⑥ un nom qu'aucun baril ne porte ne crée pas de portée fantôme", () => {
    const p = portee(B, [["src/legacy/App.jsx", "NExistePasDuTout"]]);
    expect(p).toEqual([]);
  });
});

// ============================================================
//  LA TABLE DES 159, GARDÉE. Elle est écrite à la main, donc elle peut mentir ;
//  ce banc l'empêche de mentir en silence. Il ne juge PAS les propositions —
//  c'est à la coordination de les signer — il juge que chaque nom du tas a bien
//  une décision, qu'aucune décision n'est orpheline, et que chaque preuve se
//  rejoue sur l'arbre du jour.
// ============================================================
describe("LAUF 4 · la table des ancres de lecteur", () => {
  const signe = JSON.parse(readFileSync(TABELLE_DATEI, "utf8"));
  const r = pruefeTabelle(signe.decisions || {});

  it("① couvre le tas exactement, et chaque preuve se rejoue", () => {
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
    expect(r.zeilen.length).toBe(159);
    expect(r.zeilen.reduce((s, z) => s + z.n, 0)).toBe(642);
  });

  it("② chaque ligne porte UNE proposition et son motif", () => {
    for (const z of r.zeilen) {
      expect(["resolu", "ancre-a-poser"], z.nom).toContain(z.proposition);
      expect(String(z.motif).length, `${z.nom} : motif trop court`).toBeGreaterThan(80);
      if (z.proposition === "resolu") expect(z.preuveVerifiee.length, z.nom).toBeGreaterThan(0);
      else expect(z.poser && z.poser.datei, z.nom).toBeTruthy();
    }
  });

  it("③ une preuve de table gelée qui a GLISSÉ est une dérive, pas une régression", () => {
    // Le push 5 de K7 a posé la distinction dans torort.mjs ; la table la reprend,
    // sinon le premier commit qui déplace dix lignes la rendrait insignable.
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    const d = fausse["chefin-digest"];
    const [datei, zeile] = [d.preuve.slice(0, d.preuve.lastIndexOf(":")), Number(d.preuve.slice(d.preuve.lastIndexOf(":") + 1))];
    d.preuve = `${datei}:${zeile + 7}`;                       // le nom est ailleurs dans le fichier
    const g = pruefeTabelle(fausse);
    expect(g.fehler, "un glissement ne doit pas rougir").toEqual([]);
    expect(g.abweichungen.join(" ")).toContain("chefin-digest");
    expect(g.abweichungen.join(" ")).toContain("dérive");
  });

  it("④ une preuve VRAIMENT perdue rougit", () => {
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    fausse["chefin-digest"].preuve = "src/modules/koordination/logic.js:1";
    const g = pruefeTabelle(fausse);
    expect(g.fehler.join(" ")).toContain("RÉGRESSION");
  });

  it("⑤ un nom du tas sans décision rougit", () => {
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    delete fausse["statistiker-rentab-analysieren"];
    expect(pruefeTabelle(fausse).fehler.join(" ")).toContain("statistiker-rentab-analysieren");
  });
});
