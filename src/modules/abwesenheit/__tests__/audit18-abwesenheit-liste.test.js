// ============================================================
//  AUDIT 18 · K3-FIX-ABWESENHEIT-LISTE (30.10.2026) — 18-M3, 18-K2, 18-K3.
//
//  18-M3 · L'Übersicht n'avait ni filtre (Mitarbeiter, Monat), ni grille du
//          mois (MA × Tage), ni export. Avec le bouton « nur aktuelle »
//          éteint, toute l'histoire tombait d'un bloc.
//  18-K2 · La liste « Urlaub (genehmigt) » ne disait pas combien de jours :
//          `mach` ne livrait pas `tage`, et `mitQuelle` remplaçait la colonne.
//  18-K3 · « AU nachreichen » écrivait le fichier (`saveFile`) AVANT de
//          demander à la porte (`auNachreichenFehler`) : un refus laissait
//          une pièce orpheline dans le stockage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abwesenheitsListe, abwesenheitenFiltern, abwesenheitsNamen,
  monatsRaster, abwesenheitenCsv } from "../logic.js";

const VIEW = readFileSync(new URL("../components/AbwesenheitenView.jsx", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");

const ANTRAEGE = [
  // lundi 24.08 → vendredi 28.08 : 5 jours ouvrés, 5 calendaires
  { id: "u1", typ: "urlaub", status: "genehmigt", name: "MA Eins", von: "2026-08-24", bis: "2026-08-28" },
  // vendredi 28.08 → mardi 01.09 : 3 jours ouvrés sur 5 calendaires
  { id: "u2", typ: "urlaub", status: "genehmigt", name: "MA Zwei", von: "2026-08-28", bis: "2026-09-01" },
  { id: "k1", typ: "krank", status: "genehmigt", name: "MA Eins", von: "2026-08-26", bis: "2026-08-27", fileId: "x" },
  { id: "u3", typ: "urlaub", status: "genehmigt", name: "MA Drei", von: "2026-10-05", bis: "2026-10-05" },
];
const VERF = { m9: { "2026-08-03": "nein", "2026-08-04": "nein" } };
const MA = [{ id: "m9", name: "MA Neun" }];
const liste = () => abwesenheitsListe({ antraege: ANTRAEGE, verf: VERF, mitarbeiter: MA, heute: "2026-10-30" });

describe("18-K2 · la liste des congés dit ses jours", () => {
  it("chaque Urlaub porte `tage` = jours ouvrés (règle `urlaubstage`)", () => {
    const u = liste().urlaub;
    expect(u.find((z) => z.antragId === "u1").tage).toBe(5);
    expect(u.find((z) => z.antragId === "u2").tage).toBe(3);
    expect(u.find((z) => z.antragId === "u3").tage).toBe(1);
  });

  it("l'écran montre les jours aussi quand la colonne « Quelle » est là", () => {
    expect(VIEW).toMatch(/mitQuelle && z\.tage != null/);
  });
});

describe("18-M3 · filtre, grille du mois, export", () => {
  it("le filtre par Mitarbeiter garde ses lignes dans les quatre familles", () => {
    const f = abwesenheitenFiltern(liste(), { name: "MA Eins" });
    expect(f.urlaub.map((z) => z.antragId)).toEqual(["u1"]);
    expect(f.krank.map((z) => z.antragId)).toEqual(["k1"]);
    expect(f.nichtVerfuegbar).toEqual([]);
  });

  it("le filtre par mois garde toute période qui TOUCHE le mois", () => {
    const sept = abwesenheitenFiltern(liste(), { monat: "2026-09" });
    expect(sept.urlaub.map((z) => z.antragId)).toEqual(["u2"]);
    const aug = abwesenheitenFiltern(liste(), { monat: "2026-08" });
    expect(aug.urlaub.map((z) => z.antragId)).toEqual(["u1", "u2"]);
    expect(aug.nichtVerfuegbar).toHaveLength(1);
  });

  it("sans critère, la liste reste entière", () => {
    const l = liste();
    expect(abwesenheitenFiltern(l, {})).toEqual(l);
  });

  it("les noms du filtre sont uniques et triés", () => {
    expect(abwesenheitsNamen(liste())).toEqual(["MA Drei", "MA Eins", "MA Neun", "MA Zwei"]);
  });

  it("la grille du mois : une ligne par MA, une colonne par jour, Krank passe avant Urlaub", () => {
    const r = monatsRaster(liste(), "2026-08");
    expect(r.tage).toHaveLength(31);
    expect(r.tage[0]).toBe("2026-08-01");
    const eins = r.zeilen.find((z) => z.name === "MA Eins");
    expect(eins.zellen["2026-08-24"]).toBe("Urlaub");
    expect(eins.zellen["2026-08-26"]).toBe("Krank");
    expect(eins.zellen["2026-08-29"]).toBeUndefined();
    expect(r.zeilen.find((z) => z.name === "MA Zwei").zellen["2026-08-31"]).toBe("Urlaub");
    expect(r.zeilen.find((z) => z.name === "MA Neun").zellen["2026-08-03"]).toBe("Nicht verfügbar");
    expect(r.zeilen.map((z) => z.name)).not.toContain("MA Drei");
  });

  it("la grille garde la catégorie la plus forte, pas la dernière lue (Krank avant « Nicht verfügbar »)", () => {
    // Auflage K4-PRÜFER-ABW (#43 6524238770) : Krank est lu AVANT « Nicht
    // verfügbar » — une grille où le dernier gagne écrirait « Nicht verfügbar ».
    const l = abwesenheitsListe({
      antraege: [{ id: "k9", typ: "krank", status: "genehmigt", name: "MA Neun", von: "2026-08-03", bis: "2026-08-03", fileId: "x" }],
      verf: VERF, mitarbeiter: MA, heute: "2026-10-30" });
    const neun = monatsRaster(l, "2026-08").zeilen.find((z) => z.name === "MA Neun");
    expect(neun.zellen["2026-08-03"]).toBe("Krank");
    expect(neun.zellen["2026-08-04"]).toBe("Nicht verfügbar");
  });

  it("un mois mal formé rend une grille vide, sans planter", () => {
    expect(monatsRaster(liste(), "")).toEqual({ tage: [], zeilen: [] });
    expect(monatsRaster(liste(), "2026-13")).toEqual({ tage: [], zeilen: [] });
  });

  it("l'export CSV : en-tête allemand, une ligne par période, `;` et guillemets", () => {
    const csv = abwesenheitenCsv(abwesenheitenFiltern(liste(), { monat: "2026-08" }));
    const z = csv.split("\n");
    expect(z[0]).toBe("Art;Mitarbeiter;von;bis;Tage;Status;Quelle");
    expect(z).toContain("Urlaub;MA Eins;24.08.2026;28.08.2026;5;vorbei;vom Mitarbeiter beantragt");
    expect(z).toContain("Nicht verfügbar;MA Neun;03.08.2026;04.08.2026;2;vorbei;");
    expect(z).toHaveLength(1 + 2 + 1 + 1);
  });

  it("l'écran porte le filtre, la grille, l'export et l'impression — commandes hors impression", () => {
    expect(VIEW).toMatch(/abwesenheitenFiltern\(liste, \{ name: filterName, monat: filterMonat \}\)/);
    expect(VIEW).toMatch(/<MonatsRaster /);
    expect(VIEW).toMatch(/downloadText\(/);
    expect(VIEW).toMatch(/window\.print\(\)/);
    expect(VIEW).toMatch(/className="abw-filter no-print"/);
  });
});

describe("18-K3 · la porte d'abord, le fichier ensuite", () => {
  const DEBUT = VIEW.indexOf("const nachreichen = async");
  const BLOC = VIEW.slice(DEBUT, VIEW.indexOf("\n  };", DEBUT + 20));

  it("`auNachreichenFehler` est demandé AVANT `prepFile` et `saveFile`", () => {
    const porte = BLOC.indexOf("auNachreichenFehler(");
    expect(porte).toBeGreaterThan(0);
    expect(porte).toBeLessThan(BLOC.indexOf("prepFile("));
    expect(porte).toBeLessThan(BLOC.indexOf("saveFile("));
  });

  it("la porte est relue après l'envoi (S089-6 reste en place)", () => {
    const apres = BLOC.slice(BLOC.indexOf("saveFile("));
    expect(apres).toMatch(/auNachreichenFehler\(antrag, \{ fileId \}\)/);
  });
});
