// ============================================================
//  AUCUNE SONDE NE FIGE UNE DATE — 02.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE : deux sondes du Lohn portaient « 2026-08 » écrit à
//  la main pour dire « le mois courant ». C'était vrai le jour où elles ont été
//  écrites, et faux le 1er septembre à minuit. Le matin du 02.09, elles étaient
//  ROUGES en production sans qu'une seule ligne de l'application ait bougé.
//
//  C'EST LA MÊME FAUTE QUE LA CÉCITÉ DU MOIS (K-1414), VUE PAR L'AUTRE BOUT :
//  là, une sonde lisait le bon montant d'un autre mois ; ici, une sonde attend
//  un mois qui n'est plus le bon. Dans les deux cas la rougeur ne dit rien de
//  l'application, et coûte à qui la relit.
//
//  CE BANC GARDE LA RÈGLE : une sonde qui parle du « mois courant » le lit à
//  l'horloge. Il n'interdit pas toute date écrite — un ÉTALON est daté, et
//  doit l'être (« August 2026 » dans lohn-etalon-sechs-flaechen désigne le mois
//  du semis, pas le mois d'aujourd'hui). Il interdit qu'une date en dur soit
//  comparée à ce que l'écran appelle son mois courant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";

const DOSSIER = join(process.cwd(), "scripts", "v10", "schirm", "proben");
// 10.09.2026 : les sondes Lohn v6 sont archivées (proben/_archiv-v6-lohn-august) ;
// la loi « aucune sonde ne fige une date » vaut aussi pour elles.
const ARCHIV = join(DOSSIER, "_archiv-v6-lohn-august");
const SONDES = [...readdirSync(DOSSIER).filter((f) => f.endsWith(".schirm.mjs")),
  ...readdirSync(ARCHIV).filter((f) => f.endsWith(".schirm.mjs")).map((f) => join("_archiv-v6-lohn-august", f))];
const lies = (f) => { try { return readFileSync(join(DOSSIER, f), "utf8"); } catch { return readFileSync(join(ARCHIV, f), "utf8"); } };

describe("aucune sonde ne fige une date pour dire « le mois courant »", () => {
  it("① aucune sonde ne compare monatCourant à une date écrite en dur", () => {
    const coupables = [];
    for (const f of SONDES) {
      const s = lies(f);
      // monatCourant === "2026-08" et ses variantes : la faute exacte du 02.09
      if (/monatCourant\s*===\s*["'`]\d{4}-\d{2}["'`]/.test(s)) coupables.push(f);
    }
    expect(coupables).toEqual([]);
  });

  it("② les deux sondes corrigées lisent bien l'horloge", () => {
    for (const f of ["lohn-bord-mois-vide-taux-null.schirm.mjs", "lohn-bord-mois-un-jour.schirm.mjs"]) {
      const s = lies(f);
      expect(s, f).toMatch(/const monatJetzt = new Date\(\)\.toISOString\(\)\.slice\(0, 7\)/);
      expect(s, f).toMatch(/monatCourant === monatJetzt/);
    }
  });

  it("③ un ÉTALON reste daté — la règle ne s'applique qu'au « mois courant »", () => {
    // lohn-etalon-sechs-flaechen désigne août 2026 comme le mois de son semis :
    // c'est légitime, et ce banc ne doit pas le casser.
    const etalon = lies("lohn-etalon-sechs-flaechen.schirm.mjs");
    expect(etalon).toMatch(/August 2026/);
    expect(etalon).not.toMatch(/monatCourant\s*===\s*["'`]\d{4}-\d{2}["'`]/);
  });
});
