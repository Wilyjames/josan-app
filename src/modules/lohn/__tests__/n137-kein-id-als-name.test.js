// ============================================================
//  14.08 · DÉFAUT n°137 — UN IDENTIFIANT PRÉSENTÉ COMME UN NOM, SUR LA PAIE.
//
//  Mesuré au TEST 31, en production, onglet Lohn · Büro. Le tableau des heures
//  de bureau, colonne MITARBEITER :
//
//      DATUM        MITARBEITER   STD.   ERFASST VON   VALIDIERT
//      2026-08-26   22zxqsj       7,5    Admin         ✓ ADMIN
//
//  et le récapitulatif juste dessous :
//
//      22zxqsj   0   0,00 €   7,5   135,00 €
//
//  `22zxqsj` n'est aucun des 70 Mitarbeiter de la liste — c'est un ID interne.
//  Le Mitarbeiter a quitté les Stammdaten ; ses heures, elles, sont restées.
//
//  Le code disait `{(m && m.name) || e.maId}` : un repli silencieux qui fait
//  passer l'identifiant pour un nom. **Sur cet écran on VALIDE des heures qui
//  deviennent de l'argent** — ici 135,00 €. Approuver une ligne de paie sans
//  savoir à qui elle va n'est pas un défaut d'affichage, c'est un défaut de
//  contrôle.
//
//  La correction ne restaure pas le nom — il n'existe plus. Elle dit que le
//  nom manque, ce qui est la seule chose vraie, et laisse l'identifiant pour
//  retrouver l'enregistrement. Même famille que le n°136, une marche plus
//  haut : là c'était le journal, ici c'est la paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");

describe("n°137 · un ID ne s'affiche plus comme un nom", () => {
  it("① le repli silencieux du tableau des heures a disparu", () => {
    expect(SRC, "`(m && m.name) || e.maId` faisait passer l'ID pour un nom")
      .not.toMatch(/<td className="b">\{\(m && m\.name\) \|\| e\.maId\}<\/td>/);
  });

  it("② …remplacé par un repli qui se nomme", () => {
    expect(SRC).toMatch(/\{m \? m\.name\s*\n?\s*: <span className="wchip warn"/);
    expect(SRC).toMatch(/⚠ \{tt\("Unbekannt"\)\} · \{e\.maId\}/);
  });

  it("③ le récapitulatif porte le même doute — il ne le dissout plus", () => {
    expect(SRC, "le doute voyage avec la ligne").toMatch(/unbekannt: !m/);
    expect(SRC).toMatch(/\{z\.unbekannt/);
    expect(SRC).toMatch(/⚠ \{tt\("Unbekannt"\)\} · \{z\.maId\}/);
  });

  it("④ l'identifiant reste visible — l'enregistrement doit rester trouvable", () => {
    // On ne cache pas la donnée : on refuse seulement de la faire passer
    // pour ce qu'elle n'est pas.
    const n = (SRC.match(/· \{e\.maId\}|· \{z\.maId\}/g) || []).length;
    expect(n, "les deux tableaux").toBe(2);
  });

  it("⑤ le title dit ce qui s'est passé, et ce qui reste vrai", () => {
    const n = (SRC.match(/Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt\./g) || []).length;
    expect(n, "les deux tableaux portent l'explication").toBe(2);
  });

  it("⑥ un Mitarbeiter connu s'affiche exactement comme avant", () => {
    // La correction ne doit rien changer au cas normal : `m.name` nu,
    // et la puce « fix » reste accrochée à la même cellule.
    expect(SRC).toMatch(/: z\.name\}\{z\.fix &&/);
  });
});
