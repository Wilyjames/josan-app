// ============================================================
//  22.11.2026 — plan/schicht_entfernt (et planung/aus_schicht_entfernt) PORTENT LE maId.
//
//  Vider une case du Wochenplan écrit au journal le NOM seul. Avec deux
//  homonymes, la ligne ne dit pas lequel a été retiré. La référence en place :
//  StammdatenSchirm.jsx (plan/aus_schicht_entfernt) pose déjà details.maId.
//  Sous read_from["plan:schicht_entfernt_maid_1122"] = "an" : details.maId est
//  AJOUTÉ, le nom reste, rien n'est retiré. ÉTEINT : les details d'aujourd'hui.
//  DONNÉES INVENTÉES (deux « Berta Muster »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { zellenEntscheidung } from "../../modules/einsatzsteuerung/logic.js";
import { effektivePerson } from "../../modules/einsatzsteuerung/personen.js";

const KLE = "plan:schicht_entfernt_maid_1122";
const SD = { mitarbeiter: [{ id: "m-1", name: "Berta Muster" }, { id: "m-2", name: "Berta Muster" }, { id: "m-3", name: "Anton Beispiel" }] };
const ZELLE = { funktion: "100 SI", gemeldet: "Berta Muster", abgerechnet: "Berta Muster", auto: "", maId: "m-2", abMaId: "m-2" };
const DETAILS = () => ({ woche: "2026-11-23", block: 0, tag: 2, baustelle: "Baustelle Hom", funktion: "100 SI", zweitfunktion: null });

let M = null;
beforeEach(async () => {
  _readFromFuerBank({ [KLE]: "an" });
  const pfad = "../../modules/einsatzsteuerung/entferntMaId.js";
  M = await import(/* @vite-ignore */ pfad).catch(() => null);
});
const mit = (details, wer) => { expect(M, "le module du correctif (entferntMaId.js)").not.toBeNull(); return M.entferntMitMaId(details, wer); };

describe("ALLUMÉ · deux homonymes, chacun son maId", () => {
  it("vider la case à la main (setP → zellenEntscheidung) : la ligne porte le maId de CELLE qui était dans la case", () => {
    const e = zellenEntscheidung({ zelle: ZELLE, feld: "gemeldet", wert: "", stammdaten: SD, funktion: "100 SI", zweitfunktion: "" });
    expect(e.entfernt).toBe("Berta Muster");
    const d = mit(DETAILS(), { maId: M && M.zellenKennung ? M.zellenKennung(ZELLE, "gemeldet") : e.entferntId, name: e.entfernt, stammdaten: SD });
    expect(d).toEqual({ ...DETAILS(), maId: "m-2" });
  });
  it("la corbeille (delP → effektivePerson) : idem, et l'autre homonyme donne l'autre identifiant", () => {
    const eff = effektivePerson(ZELLE, SD);
    expect(mit({ ...DETAILS(), quelle: "zelle_geleert" }, { maId: eff.maId, name: eff.name, stammdaten: SD }).maId).toBe("m-2");
    const eff1 = effektivePerson({ ...ZELLE, maId: "m-1", abMaId: "m-1" }, SD);
    expect(mit(DETAILS(), { maId: eff1.maId, name: eff1.name, stammdaten: SD }).maId).toBe("m-1");
  });
  it("REVUE M8 · setP, case SANS identifiant, nom partagé : zellenEntscheidung rend un homonyme (entferntId) — la ligne ne le prend PAS", () => {
    //  « abgerechnet » : la colonne porte une AUTRE personne que « gemeldet » (sinon la vider ne retire personne : « wie gemeldet »).
    const FAELLE = { gemeldet: { funktion: "100 SI", gemeldet: "Berta Muster", abgerechnet: "Berta Muster", auto: "" },
      abgerechnet: { funktion: "100 SI", gemeldet: "Anton Beispiel", maId: "m-3", abgerechnet: "Berta Muster", auto: "" } };
    for (const feld of ["gemeldet", "abgerechnet"]) {
      const ohneId = FAELLE[feld];
      const e = zellenEntscheidung({ zelle: ohneId, feld, wert: "", stammdaten: SD, funktion: "100 SI", zweitfunktion: "" });
      expect(e.entfernt, feld).toBe("Berta Muster");
      expect(e.entferntId, "le fait mesuré : personDerZelle rend le premier homonyme").toBe("m-1");
      expect(M && typeof M.zellenKennung, "zellenKennung (entferntMaId.js)").toBe("function");
      //  Ce que setP passe (App.jsx) : l'identifiant que la CASE porte, jamais celui que le nom a fait deviner.
      const d = mit(DETAILS(), { maId: M.zellenKennung(ohneId, feld), name: e.entfernt, stammdaten: SD });
      expect(d.maId, feld + " : deux « Berta Muster », case sans id → personne n'est désigné").toBeNull();
    }
  });
  it("REVUE M8 · zellenKennung : l'identifiant de la colonne écrite, tel que la case le porte", () => {
    expect(M && typeof M.zellenKennung).toBe("function");
    expect(M.zellenKennung(ZELLE, "gemeldet")).toBe("m-2");
    expect(M.zellenKennung({ ...ZELLE, maId: "m-1", abMaId: "m-2" }, "gemeldet")).toBe("m-1");
    expect(M.zellenKennung({ ...ZELLE, maId: "m-1", abMaId: "m-2" }, "abgerechnet")).toBe("m-2");
    //  « wie gemeldet » : une colonne abgerechnet VIDE désigne la personne de gemeldet.
    expect(M.zellenKennung({ gemeldet: "Berta Muster", abgerechnet: "", maId: "m-2", abMaId: "" }, "abgerechnet")).toBe("m-2");
    expect(M.zellenKennung({ gemeldet: "Berta Muster", abgerechnet: "Anton Beispiel", maId: "m-2" }, "abgerechnet")).toBe("");
    expect(M.zellenKennung(null, "gemeldet")).toBe("");
  });
  it("REVUE M8 · la corbeille (effektivePerson) ne devine pas non plus : case sans id, nom partagé → null", () => {
    const eff = effektivePerson({ funktion: "100 SI", gemeldet: "Berta Muster", abgerechnet: "Berta Muster", auto: "" }, SD);
    expect(mit(DETAILS(), { maId: eff.maId, name: eff.name, stammdaten: SD }).maId).toBeNull();
  });
  it("case sans identifiant : un nom d'homonymes ne désigne personne (null) ; un nom unique se résout", () => {
    expect(mit(DETAILS(), { maId: "", name: "Berta Muster", stammdaten: SD }).maId).toBeNull();
    expect(mit(DETAILS(), { maId: null, name: "Anton Beispiel", stammdaten: SD }).maId).toBe("m-3");
    expect(mit(DETAILS(), { name: "Unbekannt Niemand", stammdaten: SD }).maId).toBeNull();
    expect(mit(DETAILS(), {}).maId).toBeNull();
  });
  it("rien n'est retiré : tous les champs d'avant restent, l'objet d'entrée n'est pas modifié", () => {
    const vor = { wirkung: { bestaetigungenZurueck: 1, betroffene: ["Berta Muster"] }, folgen: ["x"] };
    const kopie = JSON.parse(JSON.stringify(vor));
    const d = mit(vor, { maId: "m-2", name: "Berta Muster", stammdaten: SD });
    expect(d).toEqual({ ...kopie, maId: "m-2" });
    expect(vor).toEqual(kopie);
  });
});

describe("ÉTEINT · exactement les details d'aujourd'hui", () => {
  it("clé absente, « ein », true : le MÊME objet, sans maId", () => {
    for (const karte of [{}, { [KLE]: "ein" }, { [KLE]: true }, { [KLE]: "AN" }]) {
      _readFromFuerBank(karte);
      const d = DETAILS();
      expect(mit(d, { maId: "m-2", name: "Berta Muster", stammdaten: SD })).toBe(d);
      expect("maId" in d).toBe(false);
    }
  });
});

describe("la forme · App.jsx", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8");
  it("22520 lignes ; les trois lignes de journal passent par entferntMitMaId avec l'identifiant de la case", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app.split("details:entferntMitMaId(").length - 1).toBe(3);
    //  DELTA NOMMÉ (revue M8, 22.11) : setP ne passe plus e.entferntId (un homonyme deviné) mais l'identifiant de la case.
    expect(app).toContain("{maId:zellenKennung(zelle,f),name:e.entfernt,stammdaten:data.stammdaten}");
    expect(app).not.toContain("maId:e.entferntId");
    expect(app).toContain("{maId:eff.maId,name:altName,stammdaten:data.stammdaten}");
    expect(app).toContain("{maId:altId,name:altName,stammdaten:data.stammdaten}");
  });
  it("le nom reste dans la ligne (vorher / nachher inchangés)", () => {
    expect(app).toContain('aktion:"schicht_entfernt",ref:week.tag,vorher:e.entfernt,nachher:null,');
    expect(app).toContain('aktion:"schicht_entfernt",ref:week.tag,vorher:altName,nachher:null,');
    expect(app).toContain("ref:{weekTag:week.tag,block:bi,tag:d,baustelle},nachher:clean(altName),");
  });
});
