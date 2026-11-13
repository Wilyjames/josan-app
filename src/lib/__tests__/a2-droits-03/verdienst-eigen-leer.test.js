// ============================================================
//  FAUTE-A2-droits-03 (13.11.2026, M2.a2-droits ; porté par M2.s-droits37, ordre M1)
//  `sonder.verdienst_eigen` (rechteKatalog.js) : un Haken sans lecteur.
//  ① le label et l'erklaerung ne bougent pas ici (saat W4 byte-égale ; migration à part) ;
//  ② AUS (défaut, aujourd'hui) : standard ["mitarbeiter"] — la saat 20261028030000,
//     parité Alt = Neu des bancs w4 inchangée ;
//  ③ AN (read_from["rechte:verdienst_eigen_leer"] = "an") : standard [] — la décision ②
//     de 20261028030100 ; aucun autre droit ne bouge ;
//  ④ toute autre valeur = AUS ;
//  ⑤ aucun lecteur : seul le catalogue nomme le droit dans le code (hors bancs et commentaires).
//  Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rechteKatalog, standardRollen, standardMatrix, SONDERRECHTE, VERDIENST_EIGEN_LEER_SCHALTER } from "../../rechteKatalog.js";

const R = "sonder.verdienst_eigen";
afterEach(() => _readFromFuerBank({}));
const ohne = (k) => k.filter((e) => e.recht !== R).map((e) => [e.recht, [...e.standard].sort().join(",")]);

describe("FAUTE-A2-droits-03 · sonder.verdienst_eigen", () => {
  it("① label et erklaerung inchangés (= saat W4 030000 byte-égale ; leur correction passe par une migration à part)", () => {
    const e = SONDERRECHTE.find((x) => x.recht === R);
    expect(e.label).toBe("Eigenen Verdienst in € sehen (Mitarbeiter-App)");
    _readFromFuerBank({ [VERDIENST_EIGEN_LEER_SCHALTER]: "an" });
    expect(rechteKatalog().find((x) => x.recht === R).label).toBe(e.label);
  });
  it("② AUS (défaut) : standard [\"mitarbeiter\"], comme la saat 030000", () => {
    _readFromFuerBank({});
    expect(VERDIENST_EIGEN_LEER_SCHALTER).toBe("rechte:verdienst_eigen_leer");
    expect(standardRollen(R)).toEqual(["mitarbeiter"]);
    expect(standardMatrix().mitarbeiter.has(R)).toBe(true);
  });
  it("③ AN : standard [] ; tous les autres droits gardent leur standard", () => {
    const vorher = ohne(rechteKatalog());
    _readFromFuerBank({ [VERDIENST_EIGEN_LEER_SCHALTER]: "an" });
    expect(standardRollen(R)).toEqual([]);
    expect(standardMatrix().mitarbeiter.has(R)).toBe(false);
    expect(ohne(rechteKatalog())).toEqual(vorher);
  });
  it("④ toute autre valeur = AUS", () => {
    for (const v of ["ein", "AN", true, "aus", null]) {
      _readFromFuerBank({ [VERDIENST_EIGEN_LEER_SCHALTER]: v });
      expect(standardRollen(R), String(v)).toEqual(["mitarbeiter"]);
    }
  });
  it("⑤ aucun lecteur : hors bancs, seul rechteKatalog.js nomme le droit dans du code", () => {
    const treffer = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "node_modules") lauf(p); continue; }
      if (!/\.(m?js|jsx|ts|tsx)$/.test(n.name)) continue;
      const code = fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
      if (code.includes(R)) treffer.push(path.relative(process.cwd(), p));
    } };
    lauf(path.join(process.cwd(), "src"));
    lauf(path.join(process.cwd(), "supabase", "functions"));
    expect(treffer).toEqual([path.join("src", "lib", "rechteKatalog.js")]);
  });
});
