// ============================================================
//  LAUF 4 · ANC · DÉCISION A (05.11.2026) : les racines d'écran ne sont pas ancrées
//
//  Le lot ANC avait posé `data-anker="<vue>"` sur la racine de dix écrans
//  (et sur la barre des exports du Mitarbeiter-Verlauf). Décision A du
//  coordinateur : on ne les pose pas — la visite générée du Tutorial
//  (SeitenFuehrung relève les ancres de l'écran) en serait changée. Le banc
//  lit la SOURCE : chaque fichier porte exactement autant de ces ancres
//  qu'à 8da506a72 (aucune, sauf « projekte » sur le DÉTAIL d'un projet,
//  ProjekteBereich, présente avant le lot), et le fragment de UeberwachungTab
//  et de la vue rentab est redevenu un fragment.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";
import { istPaieName } from "../_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12

const M = "src/modules/";
const CAS = [
  { datei: M + "bestaetigung/components/UnbestaetigtBoard.jsx", anker: "unbest", fois: 0 },
  { datei: M + "koordination/components/Entscheidungsfeld.jsx", anker: "entscheidungen", fois: 0 },
  { datei: M + "koordination/components/GfCockpit.jsx", anker: "berichte", fois: 0 },
  { datei: M + "koordination/components/GfCockpit.jsx", anker: "gfcockpit", fois: 0 },
  { datei: M + "koordination/components/TeamleiterBereich.jsx", anker: "ueberwachung", fois: 0 },
  { datei: M + "diagnose/components/DiagnoseView.jsx", anker: "diagnose", fois: 0 },
  { datei: M + "statistik/components/StatistikBereich.jsx", anker: "rentab", fois: 0 },
  { datei: M + "projekte/components/ProjekteBereich.jsx", anker: "projekte", fois: 1 },
  { datei: M + "material/components/MaterialMaBereich.jsx", anker: "ma-material", fois: 0 },
  { datei: M + "unterkunft/components/UnterkunftBereich.jsx", anker: "unterkunft", fois: 0 },
  { datei: M + "lohn/components/LohnBereich.jsx", anker: "lohn-verlauf-exports", fois: 0 },
];

const lire = (f) => readFileSync(resolve(process.cwd(), f), "utf8");

describe("ANC · décision A : aucune racine d'écran posée par le lot", () => {
  // C3 K-BANCS-ATTRAPE 19.12 : un fichier de PAIE (par son NOM) n'est jamais lu — son cas est NON PROUVÉ, déclaré au rapport.
  it("paie : un seul cas écarté par le nom (lohn-verlauf-exports), aucun autre", () => {
    expect(CAS.filter((c) => istPaieName(c.datei)).map((c) => c.anker)).toEqual(["lohn-verlauf-exports"]);
  });
  for (const c of CAS.filter((x) => !istPaieName(x.datei))) {
    it(`${c.anker} : ${c.fois} fois dans ${c.datei.split("/").pop()}`, () => {
      const n = lire(c.datei).split(`data-anker="${c.anker}"`).length - 1;
      expect(n).toBe(c.fois);
    });
  }
  it("projekte : la seule ancre est celle du détail, pas la liste des cartes", () => {
    const Z = lire(M + "projekte/components/ProjekteBereich.jsx").split("\n");
    const i = Z.findIndex((l) => l.includes('data-pj-zentrale="ja"'));
    expect(i).toBeGreaterThan(-1);
    expect(Z[i]).not.toContain('data-anker="projekte"');
  });
  // Sur train 20 (ca85b48a4), la refonte enveloppe UeberwachungTab dans
  // <div className="ko-schirm ko-ueberwachung"> : l'enveloppe est celle de la
  // refonte, et ce qui compte pour la décision A est qu'elle ne porte AUCUN
  // data-anker (racine non ancrée). La vue rentab reste un fragment.
  it("UeberwachungTab : racine sans data-anker ; la vue rentab rend un fragment", () => {
    const T = lire(M + "koordination/components/TeamleiterBereich.jsx");
    const u = T.slice(T.indexOf("export function UeberwachungTab"));
    const i = u.indexOf("  return (\n") + "  return (\n".length;
    const racine = u.slice(i, u.indexOf("\n", i));
    expect(racine).toMatch(/^\s*<(>|div className="ko-schirm ko-ueberwachung">)\s*$/);
    expect(racine).not.toContain("data-anker");
    const S = lire(M + "statistik/components/StatistikBereich.jsx");
    expect(S).toContain('if (view === "rentab")    return (<>');
  });
  it("le registre d'Unterkunft ne déclare pas de racine", () => {
    expect(lire(M + "unterkunft/anker.js")).not.toContain("UNTERKUNFT_RACINE_ANKER");
  });
});
