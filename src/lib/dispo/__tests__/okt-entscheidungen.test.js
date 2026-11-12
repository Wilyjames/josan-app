// OKT-ENTSCHEIDUNGEN (06.11.2026) — les décisions d'octobre du coordinateur
// (le propriétaire absent : « gère tout seul »), prises sur l'essai à blanc. Les
// listes sont littérales et gelées ; le banc lit chaque décision par son
// identifiant de fiche ou d'article, et le MÉCANISME sur des données
// inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { NAMEN_ENTSCHIEDEN, FICHES_ANLEGEN, OHNE_FICHE, OFFEN_BLEIBEN, MATERIAL_ENTSCHIEDEN,
  namenAnwenden, namenZuordnen, alleNamenAufloesen, fichenPlanen, materialAnwenden } from "../wocheErsetzenPlan.js";

const zelle = (gm) => ({ funktion: "200 HELFER", gemeldet: gm, abgerechnet: "", auto: "" });
const woche = (namen, mat = []) => ({ tag: "28.09-04.10.26", monday: "2026-09-28", blocks: [{
  addr: "", rechnr: "", titles: ["Baustelle Probe", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d === 0 ? "07:00-15:00" : "", kunde: "", anr: "A-1", sid: "" })),
  pers: namen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? zelle(n) : zelle(""))) })), mat }] });
const ziel = (von) => NAMEN_ENTSCHIEDEN.filter((n) => n.von === von);

describe("① NAMEN_ENTSCHIEDEN : les décisions du 06.11", () => {
  it("chaque écriture du classeur vise la fiche décidée, une seule fois", () => {
    const attendu = { "Demeuni Prado Dimitri": "uv0sq6l", "Dimitri Deumeni": "uv0sq6l", "Arten Zuntin": "artem-zuentin", "Fabian Manga Ndi": "v7entnk",
      "Medard Keitchoum": "ioucze1", "Medard Keitchoum Nyanda": "ioucze1", "Josan und Bezad": "80ziq1g" };
    for (const [von, id] of Object.entries(attendu)) {
      expect(ziel(von)).toHaveLength(1);
      expect(ziel(von)[0].maId).toBe(id);
    }
    expect(NAMEN_ENTSCHIEDEN.some((n) => n.maId === "0pufre4")).toBe(false);
  });
  it("la case reçoit le nom et l'identifiant de la fiche", () => {
    const w = woche(["Arten Zuntin"]);
    namenAnwenden(w);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Artem Zuentin", maId: "artem-zuentin" });
  });
});

describe("② FICHES_ANLEGEN", () => {
  it("les deux fiches décidées naissent, une seule fois", () => {
    const namen = fichenPlanen([], (() => { let i = 0; return () => `f${++i}`; })()).map((f) => f.name);
    expect(namen).toEqual(expect.arrayContaining(["Ringo Fischer", "Tchapda Romeo"]));
    expect(fichenPlanen(FICHES_ANLEGEN.map((f, i) => ({ id: `x${i}`, name: f.name })), () => "y")).toEqual([]);
  });
});

describe("③ OHNE_FICHE et OFFEN_BLEIBEN", () => {
  it("la liste est littérale et gelée", () => {
    expect([...OHNE_FICHE]).toEqual(["78", "Josan", "JOSAN", "Saif", "Nya Wilfried"]);
    expect(Object.isFrozen(OHNE_FICHE)).toBe(true);
    expect([...OFFEN_BLEIBEN]).toEqual(["Kaka Yaffo Thierry"]);
  });
  it("aucune fiche n'est créée ni reliée, même proche ou égale ; la case reste telle quelle et est listée", () => {
    const fiches = [{ id: "j1", name: "Josan" }, { id: "s1", name: "Saif Beispiel" }];
    const w = woche(["Josan", "Saif", "78"]);
    const r = alleNamenAufloesen(w, fiches, () => "neu");
    expect(r.neueFiches).toEqual([]);
    expect(r.verknuepft).toEqual([]);
    expect(r.ohneFiche.map((x) => x.roh).sort()).toEqual(["78", "Josan", "Saif"]);
    namenZuordnen(w, fiches);
    expect(w.blocks[0].pers.map((p) => p.perDay[0])).toEqual([zelle("Josan"), zelle("Saif"), zelle("78")]);
  });
  it("le nom laissé ouvert reste ouvert, comme mehrdeutig, sans fiche, même sans candidat", () => {
    const w = woche(["Kaka Yaffo Thierry"]);
    const r = alleNamenAufloesen(w, [], () => "neu");
    expect(r.neueFiches).toEqual([]);
    expect(r.offen).toEqual([expect.objectContaining({ roh: "Kaka Yaffo Thierry", art: "mehrdeutig" })]);
    expect(w.blocks[0].pers[0].perDay[0]).toEqual(zelle("Kaka Yaffo Thierry"));
  });
  it("un nom inventé sans candidat reçoit toujours sa fiche (la règle d'avant ne change pas)", () => {
    expect(alleNamenAufloesen(woche(["Zed Erfunden"]), [], () => "neu").neueFiches.map((f) => f.name)).toEqual(["Zed Erfunden"]);
  });
});

describe("④ MATERIAL_ENTSCHIEDEN", () => {
  const m = (name) => ({ tag: "0", name, menge: "2", status: "", standort: "" });
  it("les écritures décidées prennent le nom et l'identifiant du Lager", () => {
    const w = woche([], [m("erdungsgarniture"), m("Erungsgarnituren"), m("Sh2 Scheiben"), m("Sh2 Sheiben"), m("Sh2 scheiben")]);
    const r = materialAnwenden(w);
    expect(w.blocks[0].mat.map((x) => [x.name, x.artikelId])).toEqual([
      ["Erdungsgarnitur", "std-erdungsgarnitur"], ["Erdungsgarnitur", "std-erdungsgarnitur"],
      ["SH2 Scheibe", "std-sh2-scheibe"], ["SH2 Scheibe", "std-sh2-scheibe"], ["SH2 Scheibe", "std-sh2-scheibe"]]);
    expect(r.treffer).toHaveLength(5);
  });
  it("le reste du texte ne se perd pas : sans champ libre, le texte du classeur est gardé et déclaré", () => {
    const w = woche([], [m("Erdungsgarnitur + 10 Seilen"), m("Erdungsgarniture + 4 Seilen"), m("Sh2 Scheiben MIT SCHIENENBEFESTIGUNG")]);
    const r = materialAnwenden(w);
    expect(w.blocks[0].mat.map((x) => [x.name, x.artikelId])).toEqual([
      ["Erdungsgarnitur + 10 Seilen", "std-erdungsgarnitur"], ["Erdungsgarniture + 4 Seilen", "std-erdungsgarnitur"],
      ["Sh2 Scheiben MIT SCHIENENBEFESTIGUNG", "std-sh2-scheibe"]]);
    expect(r.textGehalten.map((x) => x.rest)).toEqual(["+ 10 Seilen", "+ 4 Seilen", "MIT SCHIENENBEFESTIGUNG"]);
  });
  it("tout autre matériel reste tel quel, sans artikelId", () => {
    const autres = ["ATWS", "TD", "FA", "El6 Tafel", "RADAR", "Büp Material", "Schranbänder", "Erdungsgarnitur-Koffer"];
    const w = woche([], autres.map(m));
    expect(materialAnwenden(w).treffer).toEqual([]);
    expect(w.blocks[0].mat).toEqual(autres.map(m));
  });
  it("la liste est littérale et gelée", () => {
    expect(Object.isFrozen(MATERIAL_ENTSCHIEDEN)).toBe(true);
    expect(MATERIAL_ENTSCHIEDEN.map((x) => x.von)).toHaveLength(10);
  });
});

describe("⑤ l'outil imprime les décisions dans le plan à blanc", () => {
  it("OHNE_FICHE, OFFEN_BLEIBEN et le matériel sont imprimés avant « Rien n'a été écrit »", () => {
    const src = readFileSync(new URL("../../../../scripts/dispo/woche-ersetzen.mjs", import.meta.url), "utf8");
    const blanc = src.indexOf("Rien n'a été écrit. Ajouter --anwenden");
    for (const marke of ["NOMS SANS FICHE PAR DÉCISION", "NOMS LAISSÉS OUVERTS PAR DÉCISION", "MATÉRIEL RATTACHÉ AU LAGER", "TEXTE DU CLASSEUR GARDÉ"]) {
      const i = src.indexOf(marke);
      expect(i).toBeGreaterThan(0);
      expect(i).toBeLessThan(blanc);
    }
    expect(src).toMatch(/materialAnwenden\(neu\)/);
  });
});
