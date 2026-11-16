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
    //  24.10 (relève KW44) : le retour porte une quatrième liste,
    //  `keineNamen` — les textes du classeur qui ne sont pas des noms.
    expect(r).toEqual({ neueFiches: [], verknuepft: [], offen: [], keineNamen: [], ohneFiche: [] });   // 06.11 (okt-entscheidungen) : cinquième liste
  });

  it("« Honnore Nzoupet » (classeur 8) rejoint la fiche déjà tranchée", () => {
    const w = woche(["Honnore Nzoupet"]);
    namenAnwenden(w);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Honnore Nzoupet Kaptuemen", maId: "honnore-nzoupet-kaptuemen" });
  });
});

// ============================================================
//  24.10.2026 (relève KW44) — UN TEXTE QUI N'EST PAS UN NOM NE DEVIENT PAS
//  UN SALARIÉ. « Kein Bestellung » (« pas de commande »), écrit par le
//  classeur dans une colonne de NOM, avait reçu une fiche Mitarbeiter
//  (`dzhwyb0`) : mesuré dans la sauvegarde de production du 16.10, quatre
//  cases de `blocks[8].p[1]` de la semaine 19.10-25.10.26.
// ============================================================
describe("la garde des textes qui ne sont pas des noms", () => {
  const semaine = (nom) => ({ blocks: [{ pers: [{ perDay: [
    { funktion: "300 SAS", gemeldet: nom, abgerechnet: "", auto: "" },
    { funktion: "300 SAS", gemeldet: nom, abgerechnet: "", auto: "" },
  ] }] }] });

  it("aucune fiche n'est créée pour « Kein Bestellung », et les cases sont DITES", () => {
    const w = semaine("Kein Bestellung");
    const r = alleNamenAufloesen(w, [], () => "neuf");
    expect(r.neueFiches).toEqual([]);
    expect(r.keineNamen).toEqual([{ roh: "Kein Bestellung", art: "unbekannt", maId: "", zellen: 2 }]);
    expect(w.blocks[0].pers[0].perDay[0].maId || "").toBe("");
  });
  it("la casse et les espaces ne la contournent pas", () => {
    const r = alleNamenAufloesen(semaine("  kein   bestellung "), [], () => "neuf");
    expect(r.neueFiches).toEqual([]);
    expect(r.keineNamen).toHaveLength(1);
  });
  it("la fiche DÉJÀ posée n'est pas défaite en silence : la garde la nomme avec son identifiant", () => {
    const w = { blocks: [{ pers: [{ perDay: [
      { funktion: "300 SAS", gemeldet: "Kein Bestellung", abgerechnet: "", auto: "", maId: "dzhwyb0" },
    ] }] }] };
    const r = alleNamenAufloesen(w, [{ id: "dzhwyb0", name: "Kein Bestellung" }], () => "neuf");
    expect(r.keineNamen).toEqual([{ roh: "Kein Bestellung", art: "schon-entschieden", maId: "dzhwyb0", zellen: 1 }]);
    expect(r.neueFiches).toEqual([]);
  });
  it("un VRAI nom qui commence par le même mot n'est pas pris pour elle", () => {
    const r = alleNamenAufloesen(semaine("Kein Bestellungen Mbappe"), [], () => "neuf");
    expect(r.neueFiches).toHaveLength(1);
    expect(r.keineNamen).toEqual([]);
  });
});
