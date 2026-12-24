// ============================================================
//  FAUTE-A2-droits-03 (13.11.2026, M2.a2-droits ; porté par M2.s-droits37, ordre M1)
//  `sonder.verdienst_eigen` (rechteKatalog.js) : un Haken sans lecteur.
//  ① le label et l'erklaerung disent « ohne Wirkung » ; ⑥ ce texte est porté par SA migration (TEXT_NACH_W4) ;
//  ② AUS (défaut, aujourd'hui) : standard ["mitarbeiter"] — la saat 20261028030000,
//     parité Alt = Neu des bancs w4 inchangée ;
//  ③ AN (read_from["rechte:verdienst_eigen_leer"] = "an") : standard [] — la décision ②
//     de 20261028030100 ; aucun autre droit ne bouge ;
//  ④ toute autre valeur = AUS ;
//  ⑤ aucun lecteur : seul le catalogue nomme le droit dans le code (hors bancs et commentaires).
//  Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rechteKatalog, standardRollen, standardMatrix, SONDERRECHTE, VERDIENST_EIGEN_LEER_SCHALTER } from "../../rechteKatalog.js";

const R = "sonder.verdienst_eigen";
afterEach(() => _readFromFuerBank({}));
const ohne = (k) => k.filter((e) => e.recht !== R).map((e) => [e.recht, [...e.standard].sort().join(",")]);

describe("FAUTE-A2-droits-03 · sonder.verdienst_eigen", () => {
  it("① label et erklaerung disent « ohne Wirkung » (sans interrupteur : texte seul, aucun droit)", () => {
    const e = SONDERRECHTE.find((x) => x.recht === R);
    expect(e.label).toBe("Eigenen Verdienst in € sehen (Mitarbeiter-App) — ohne Wirkung");
    expect(e.erklaerung).toMatch(/^Ohne Wirkung : kein Bildschirm liest dieses Recht\./);
    _readFromFuerBank({ [VERDIENST_EIGEN_LEER_SCHALTER]: "an" });
    expect(rechteKatalog().find((x) => x.recht === R).label).toBe(e.label);
  });
  it("⑥ le texte neuf est porté par SA migration (TEXT_NACH_W4) ; le bloc W4 garde le texte de 030000", async () => {
    const { textNachW4Fehlt, TEXT_NACH_W4 } = await import("../../../../scripts/w4/rechte-saat.mjs");
    expect(Object.keys(TEXT_NACH_W4)).toEqual([R, "sonder.josan_bilanz", "ansicht.assistent"]);   // + 2 : der Assistent heisst Wily (20261224007200), nur Wörter
    expect(TEXT_NACH_W4[R].label).toBe("Eigenen Verdienst in € sehen (Mitarbeiter-App)");
    expect(textNachW4Fehlt()).toEqual([]);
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
      const quelle = fs.readFileSync(p, "utf8");
      // rechner.gen.js (24.12) : le bundle du serveur emporte rechteKatalog.js. Ses deux mentions (la ligne du catalogue, le standard sous
      // l'interrupteur) sont retirées une fois chacune, à leur forme exacte ; une troisième mention, un vrai lecteur, rougit.
      const eigen = n.name === "rechner.gen.js" ? quelle.replace("{recht:`" + R + "`,gruppe:`Lohn`,", "").replace(new RegExp("return e\\.recht===`" + R.replace(".", "\\.") + "`&&\\w+\\(\\)\\?\\[\\]:"), "") : quelle;
      const code = eigen.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
      if (code.includes(R)) treffer.push(path.relative(process.cwd(), p));
    } };
    lauf(path.join(process.cwd(), "src"));
    lauf(path.join(process.cwd(), "supabase", "functions"));
    expect(treffer).toEqual([path.join("src", "lib", "rechteKatalog.js")]);
  });
});
