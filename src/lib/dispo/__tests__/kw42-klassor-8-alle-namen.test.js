// 09.10.2026 · KW 42 depuis le classeur (8) : « tu dois prendre tous les noms…
// écrire les noms avant de mettre la fonction pour que ça ne bloque pas ».
import { describe, it, expect } from "vitest";
import { alleNamenAufloesen, namenAnwenden, namenZuordnen } from "../wocheErsetzenPlan.js";

const woche = (namen) => ({ blocks: [{ pers: namen.map((n) => ({ perDay: [{ gemeldet: n, abgerechnet: n }] })) }] });
const FICHES = [
  { id: "b1", name: "Behzad Rahimi" },
  { id: "k1", name: "Kamal Soulimani" },
  { id: "a1", name: "Ali Yaman" }, { id: "a2", name: "Mehmet Yaman" },
];
let n = 0; const idGeber = () => `neu${++n}`;

describe("KW 42 (8) · aucun nom ne reste sans fiche", () => {
  it("une seule fiche proche : le nom incomplet y est relié", () => {
    const w = woche(["Behzad"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber);
    expect(r.verknuepft).toEqual([{ roh: "Behzad", nach: "Behzad Rahimi", maId: "b1", zellen: 2 }]);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Behzad Rahimi", maId: "b1", abgerechnet: "Behzad Rahimi", abMaId: "b1" });
  });

  it("aucune fiche proche : la fiche est créée, et la case la nomme", () => {
    const w = woche(["Blend Lushaku"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber);
    expect(r.neueFiches).toHaveLength(1);
    expect(r.neueFiches[0]).toMatchObject({ name: "Blend Lushaku", start: "", tel: "", email: "" });
    expect(w.blocks[0].pers[0].perDay[0].maId).toBe(r.neueFiches[0].id);
    // Après coup, la règle commune le trouve « égal » : plus rien d'inconnu.
    expect(namenZuordnen(w, [...FICHES, ...r.neueFiches]).every((x) => x.art !== "unbekannt")).toBe(true);
  });

  it("un nom écrit « Nom, Prénom » donne une fiche sans la virgule", () => {
    const r = alleNamenAufloesen(woche(["Reza, Ansari"]), [], idGeber);
    expect(r.neueFiches[0].name).toBe("Reza Ansari");
  });

  it("plusieurs fiches proches : rien n'est deviné, le nom reste écrit et nommé", () => {
    const w = woche(["Yasar Yaman"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber);
    expect(r.offen.map((x) => x.roh)).toEqual(["Yasar Yaman"]);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Yasar Yaman" });
    expect(w.blocks[0].pers[0].perDay[0].maId).toBeUndefined();
  });

  it("plusieurs fiches proches, une seule porte tous les mots : reliée (classeur 8)", () => {
    const f = [{ id: "uvcsb1x", name: "Yves Fabrice Ngassom Tchoukouassi" }, { id: "ym", name: "Yves Mendoza" }];
    const w = woche(["Ngassom Yves Fabrice"]);
    const r = alleNamenAufloesen(w, f, idGeber);
    expect(r.verknuepft.map((x) => x.maId)).toEqual(["uvcsb1x"]);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Yves Fabrice Ngassom Tchoukouassi", maId: "uvcsb1x" });
  });

  it("un nom déjà sur sa fiche n'est pas touché", () => {
    const w = woche(["Kamal Soulimani"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber);
    expect(r).toEqual({ neueFiches: [], verknuepft: [], offen: [] });
  });

  it("« Honnore Nzoupet » (classeur 8) rejoint la fiche déjà tranchée", () => {
    const w = woche(["Honnore Nzoupet"]);
    namenAnwenden(w);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Honnore Nzoupet Kaptuemen", maId: "honnore-nzoupet-kaptuemen" });
  });
});
