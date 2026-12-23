// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P2 — host/entscheidung1221.js, branchements (spaet.js, innenMotor.jsx, ville). INVENTÉ.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { entscheidungAnlegen, ANSICHTEN, ENTSCHEIDUNG_SCHALTER, planRecht, planspielTor } from "../entscheidung1221.js";
import { setRechteZeilen, ROLLE_ZU_DROLE } from "../../../../lib/rechteSpeicher.js";
import { INVENTAR } from "../../../autopilotRessourcen/inventar.js";

describe("hôte P2", () => {
  it("clé AUS : rien n'est posé", () => {
    const app = { a: 1 };
    entscheidungAnlegen(app, { an: () => false });
    expect("entscheidung" in app).toBe(false); expect("entscheidungOeffnen" in app).toBe(false);
    expect(Object.keys(app)).toEqual(["a"]);
  });
  it("clé AN : non énumérable ; sans Einsatzzusagen → « aus »", () => {
    const app = { a: 1, _q: {}, _profil: "chefin", _heute: "2026-12-16" };
    entscheidungAnlegen(app, { an: () => true });
    expect(Object.keys(app)).toEqual(["a", "_q", "_profil", "_heute"]);
    expect(app.entscheidung.einsatzzusagen).toBe("aus");
  });
  it("ouvrir = la porte EXISTANTE de l'app (zuSchirm), seulement les écrans listés", () => {
    const geoeffnet = [];
    const app = {};
    entscheidungAnlegen(app, { an: () => true, oeffnen: (v) => { geoeffnet.push(v); return "weg"; } });
    expect(app.entscheidungOeffnen("plan")).toBe("weg");
    expect(app.entscheidungOeffnen("lohn")).toBe(false);
    expect(geoeffnet).toEqual(["plan"]);
    expect(ANSICHTEN).not.toContain("lohn");
  });
  it("aucune écriture d'ici ; branché dans spaet.js sans toucher la ligne appDatenLaden ; innenMotor ouvre le Dossier existant", () => {
    expect(ENTSCHEIDUNG_SCHALTER).toBe("planspiel:konzept_entscheidung_1221");
    const src = fs.readFileSync(new URL("../entscheidung1221.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/supabase|\.rpc\(|\binsert\b|\bupsert\b|\bupdate\(/);
    const sp = fs.readFileSync(new URL("../spaet.js", import.meta.url), "utf8");
    expect(sp).toMatch(/const engagementAnlegen = \(app\) => entscheidungAnlegen\(engagement0\(app\)\)/);
    expect(sp).toMatch(/datenLaden0\(engagementAnlegen\(flussAnlegen\(app\)\), \.\.\.r\)/);
    const im = fs.readFileSync(new URL("../innenMotor.jsx", import.meta.url), "utf8");
    expect(im).toMatch(/id === ENTSCHEIDUNG_DOSSIER_ID && .*ENTSCHEIDUNG_SCHALTER.*dossierInnenAn\(an\)\) return \{ art: "innen", ref: DOSSIER_ZIEL \}/);
    const gen = fs.readFileSync(new URL("../planspiel.gen.js", import.meta.url), "utf8");
    expect(gen).toMatch(/KONZEPT-ENTSCHEIDUNG P2/);
  });
  describe("le droit annoncé = le droit d'écrire le plan", () => {
    afterEach(() => setRechteZeilen(null));
    const PROFILE = Object.values(ROLLE_ZU_DROLE), mit = () => PROFILE.filter((p) => planRecht(p)).sort();
    it("table pas lue : le standard de l'app ; le Teamleiter n'en est pas", () => { expect(mit()).toEqual(["chefin", "einsatzleiter", "master"]); });
    it("les droits relevés en production : les mêmes", () => {
      const { zeilen } = JSON.parse(fs.readFileSync(new URL("../../../../../supabase/baseline/rollenrechte-produktion.json", import.meta.url), "utf8"));
      setRechteZeilen(zeilen.map(([rolle, permission]) => ({ rolle, permission }))); expect(mit()).toEqual(["chefin", "einsatzleiter", "master"]);
    });
    it("un droit donné ou retiré dans la table vaut ici aussi ; sans profil : pas lu", () => {
      setRechteZeilen([{ rolle: "teamleiter", permission: "schreiben.plan" }]); expect(planRecht("teamleiter")).toBe(true); expect(planRecht("einsatzleiter")).toBe(false);
      expect(planRecht("")).toBe(undefined); expect(planRecht(null)).toBe(undefined);
    });
    it("à l'écran : « Recht fehlt » pour le Teamleiter, pas pour l'Einsatzleitung", () => {
      const g = INVENTAR.find((x) => !["mensch", "server", "netz"].includes(x.entscheid)).id, grund = (p) => planspielTor({ geste: g, modul: "x" }, { stufen: { x: 3 } }, { recht: planRecht(p) }).grund;
      expect(grund("teamleiter")).toBe("Recht fehlt für diesen Schritt."); expect(grund("einsatzleiter")).toMatch(/dein Ja/);
    });
  });
});
