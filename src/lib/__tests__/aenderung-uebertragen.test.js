// ============================================================
//  14.10.2026 · ÜBERTRAGEN — une modification d'un jour du Kasten, portée
//  poste par poste sur les autres jours planifiés de la même Baustelle.
//  « on doit aussi pouvoir choisir quel changement übertragen...ca doit etre
//  le plus confortable possible ».
// ============================================================
import { describe, it, expect } from "vitest";
import { aenderungUebertragen, uebertragbares, zielStand, uebZielTage, UEB_MODUS } from "../aenderungUebertragen.js";

const tag = (x = {}) => ({ uhrzeit: "", kunde: "", anr: "", pnr: "", shareId: "", sap: "", tp: "", ap: "",
  status: "", kritisch: "", ln: "", lo: "", re: "", ...x });
const kasten = () => ({
  titles: ["Gleis 7", "Gleis 7", "Gleis 7", "", "", "", ""],
  days: [
    tag({ uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", tp: "Bahnhof Nord", ap: "Herr Klein 0171", status: "Erfolgreich", ln: "x" }),
    tag({ uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", ap: "", status: "Erfolgreich" }),
    tag({ uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-1", ap: "Frau Groß" }),
    tag(), tag(), tag(), tag(),
  ],
  pers: [
    { perDay: [{ funktion: "SAKRA", gemeldet: "Max Muster", maId: "m1", abgerechnet: "", auto: "x" }, { funktion: "", gemeldet: "", abgerechnet: "" }, { funktion: "SAKRA", gemeldet: "Ali Veli", maId: "m2", abgerechnet: "" }, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SIPO", gemeldet: "Jan Kurz", maId: "m3", abgerechnet: "Tom Lang", abMaId: "m4" }, {}, {}, {}, {}, {}, {}] },
  ],
  mat: [
    { tag: 0, artikelId: "a1", name: "ATWS", menge: "130", einheit: "m", boxen: 4, status: "Draußen", standort: "Lager" },
    { tag: 0, artikelId: "a2", name: "Absperrgitter", menge: "10", einheit: "Stk", status: "", standort: "" },
    { tag: 2, artikelId: "a2", name: "Absperrgitter", menge: "4", einheit: "Stk", status: "", standort: "" },
  ],
});

describe("ce que la feuille propose", () => {
  it("seuls les postes non vides du jour source, groupés", () => {
    const u = uebertragbares(kasten(), 0);
    expect(u.infos.map((x) => x.posten)).toEqual(["titel", "info:uhrzeit", "info:kunde", "info:anr", "info:tp", "info:ap"]);
    expect(u.team.map((x) => x.posten)).toEqual(["person:0", "person:1"]);
    expect(u.team[1].wert, "la personne qui part réellement").toBe("Tom Lang");
    expect(u.material.map((x) => x.label)).toEqual(["ATWS", "Absperrgitter"]);
  });

  it("dit pour chaque jour cible si le poste est vide, égal ou différent", () => {
    const b = kasten();
    expect(zielStand(b, 0, 1, "info:ap")).toBe("leer");
    expect(zielStand(b, 0, 1, "info:anr")).toBe("gleich");
    expect(zielStand(b, 0, 2, "info:ap")).toBe("abweichend");
    expect(zielStand(b, 0, 2, "material:1"), "même nom, autre quantité").toBe("abweichend");
    expect(zielStand(b, 0, 1, "material:0")).toBe("leer");
  });

  it("les jours cibles sont les AUTRES jours planifiés, avant comme après", () => {
    expect(uebZielTage(kasten(), 1, "alle")).toEqual([0, 2]);
    expect(uebZielTage(kasten(), 1, "danach")).toEqual([2]);
    expect(uebZielTage(kasten(), 1, "davor")).toEqual([0]);
  });
});

describe("un seul changement transféré, rien d'autre ne bouge", () => {
  it("l'Ansprechpartner seul part sur un jour précis", () => {
    const b = kasten();
    const r = aenderungUebertragen(b, 0, 1, { posten: ["info:ap"] });
    expect(r.block.days[1].ap).toBe("Herr Klein 0171");
    expect(r.block.days[1].tp, "non coché, non touché").toBe("");
    expect(r.block.days[1].status, "le vécu reste").toBe("Erfolgreich");
    expect(b.days[1].ap, "l'entrée n'est pas mutée").toBe("");
  });

  it("une ligne de matériel s'ajoute sans son état, les autres lignes de la cible restent", () => {
    const r = aenderungUebertragen(kasten(), 0, 2, { posten: ["material:0"] });
    const am2 = r.block.mat.filter((m) => m.tag === 2);
    expect(am2.map((m) => m.name)).toEqual(["Absperrgitter", "ATWS"]);
    const atws = am2.find((m) => m.name === "ATWS");
    expect(atws.status, "sorti, scanné : du vécu").toBe("");
    expect(atws.boxen).toBe(4);
  });

  it("la ligne de même nom est mise à jour en écrasant, laissée en complétant", () => {
    const ue = aenderungUebertragen(kasten(), 0, 2, { posten: ["material:1"] });
    expect(ue.block.mat.filter((m) => m.tag === 2 && m.name === "Absperrgitter").map((m) => m.menge)).toEqual(["10"]);
    const er = aenderungUebertragen(kasten(), 0, 2, { posten: ["material:1"], modus: UEB_MODUS.ERGAENZEN });
    expect(er.block.mat.filter((m) => m.tag === 2 && m.name === "Absperrgitter").map((m) => m.menge)).toEqual(["4"]);
  });

  it("une personne, avec « abgerechnet als », vers un jour où sa ligne est vide", () => {
    const r = aenderungUebertragen(kasten(), 0, 1, { posten: ["person:1"] });
    const z = r.block.pers[1].perDay[1];
    expect([z.funktion, z.gemeldet, z.abgerechnet, z.abMaId]).toEqual(["SIPO", "Jan Kurz", "Tom Lang", "m4"]);
    expect(r.bericht.personen).toEqual([1]);
    expect(r.block.pers[0].perDay[1].gemeldet, "ligne non cochée").toBe("");
  });

  it("en complétant, une cellule occupée garde son homme", () => {
    const r = aenderungUebertragen(kasten(), 0, 2, { posten: ["person:0"], modus: UEB_MODUS.ERGAENZEN });
    expect(r.block.pers[0].perDay[2].gemeldet).toBe("Ali Veli");
    const e = aenderungUebertragen(kasten(), 0, 2, { posten: ["person:0"] });
    expect(e.block.pers[0].perDay[2].gemeldet).toBe("Max Muster");
  });

  it("le mode compléter ne remplit que le vide", () => {
    const r = aenderungUebertragen(kasten(), 0, 2, { posten: ["info:ap", "info:tp", "info:uhrzeit"], modus: UEB_MODUS.ERGAENZEN });
    expect(r.block.days[2].ap).toBe("Frau Groß");
    expect(r.block.days[2].tp).toBe("Bahnhof Nord");
    expect(r.block.days[2].uhrzeit).toBe("08:00-16:00");
  });
});

describe("un poste ouvert ne chasse personne", () => {
  it("une Funktion sans nom n'efface pas l'homme planifié sur le jour cible, même en écrasant", () => {
    const b = kasten();
    b.pers[0].perDay[1] = { funktion: "SAKRA", gemeldet: "", abgerechnet: "" };
    b.pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "", abgerechnet: "" };
    const r = aenderungUebertragen(b, 0, 2, { posten: ["person:0"] });
    expect(r.block.pers[0].perDay[2].gemeldet).toBe("Ali Veli");
    expect(r.block.pers[0].perDay[2].funktion).toBe("SAKRA");
    expect(r.bericht.personen).toEqual([]);
  });
  it("le nom ajouté après coup remplit la Funktion seule du jour cible, même en complétant (15.10)", () => {
    const b = kasten();
    b.pers[0].perDay[1] = { funktion: "SIPO", gemeldet: "", abgerechnet: "" };
    b.pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "Max Muster", abgerechnet: "" };
    const r = aenderungUebertragen(b, 0, 1, { posten: ["person:0"], modus: UEB_MODUS.ERGAENZEN });
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("Max Muster");
    expect(r.block.pers[0].perDay[1].funktion).toBe("SIPO");
    expect(r.bericht.personen).toEqual([0]);
  });
  it("sur une ligne libre, le poste ouvert pose sa Funktion", () => {
    const b = kasten();
    b.pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "", abgerechnet: "" };
    const r = aenderungUebertragen(b, 0, 1, { posten: ["person:0"] });
    expect(r.block.pers[0].perDay[1].funktion).toBe("SIPO");
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("");
  });
});

describe("15.10.2026 — une Löschung se transfère", () => {
  it("la feuille propose ce que le jour source n'a plus et qu'un autre jour porte", () => {
    const b = kasten();
    b.pers[0].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "" };   // Max retiré du lundi
    b.days[0].ap = "";                                                        // Ansprechpartner effacé
    b.mat = b.mat.filter((m) => m.name !== "Absperrgitter" || m.tag !== 0);  // gitter retiré du lundi
    const u = uebertragbares(b, 0);
    expect(u.team.find((x) => x.posten === "person:0")).toMatchObject({ geloescht: true, label: "SAKRA", wert: "Ali Veli" });
    expect(u.infos.find((x) => x.posten === "info:ap")).toMatchObject({ geloescht: true });
    expect(u.material.find((x) => x.posten === "materialweg:absperrgitter")).toMatchObject({ geloescht: true, label: "Absperrgitter" });
    expect(zielStand(b, 0, 2, "person:0")).toBe("abweichend");
    expect(zielStand(b, 0, 1, "person:0")).toBe("gleich");
  });
  it("une personne retirée du jour source est retirée du jour cible, et rendue pour être prévenue", () => {
    const b = kasten();
    b.pers[0].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "" };
    const r = aenderungUebertragen(b, 0, 2, { posten: ["person:0"], modus: UEB_MODUS.ERGAENZEN });
    expect(r.block.pers[0].perDay[2].gemeldet).toBeUndefined();
    expect(r.block.pers[0].perDay[2].funktion).toBeUndefined();
    expect(r.bericht.geloescht).toBe(1);
    expect(r.bericht.entfernt).toEqual([{ pi: 0, gemeldet: "Ali Veli", abgerechnet: "", maId: "m2", abMaId: "" }]);
    expect(r.bericht.personen).toEqual([]);
  });
  it("un matériel retiré du jour source disparaît du jour cible ; un info effacé s'efface", () => {
    const b = kasten();
    b.mat = b.mat.filter((m) => m.name !== "Absperrgitter" || m.tag !== 0);
    b.days[0].ap = "";
    const r = aenderungUebertragen(b, 0, 2, { posten: ["materialweg:absperrgitter", "info:ap"] });
    expect(r.block.mat.some((m) => m.tag === 2 && m.name === "Absperrgitter")).toBe(false);
    expect(r.block.mat.some((m) => m.tag === 0 && m.name === "ATWS")).toBe(true);
    expect(r.block.days[2].ap).toBeUndefined();
    expect(r.bericht.geloescht).toBe(2);
  });
  it("un poste vide des deux côtés n'écrit rien", () => {
    const b = kasten();
    b.pers[0].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "" };
    const r = aenderungUebertragen(b, 0, 1, { posten: ["person:0", "info:tp"] });
    expect(r.bericht.geloescht).toBe(0);
    expect(r.bericht.entfernt).toEqual([]);
  });
});

describe("les refus", () => {
  it("un jour non planifié ne reçoit rien : il s'active d'abord", () => {
    expect(aenderungUebertragen(kasten(), 0, 4, { posten: ["info:ap"] }).refus.code).toBe("ziel_nicht_geplant");
  });
  it("rien de coché, rien d'écrit", () => {
    expect(aenderungUebertragen(kasten(), 0, 1, { posten: [] }).refus.code).toBe("nichts_gewaehlt");
  });
  it("même jour", () => {
    expect(aenderungUebertragen(kasten(), 1, 1, { posten: ["info:ap"] }).refus.code).toBe("gleicher_tag");
  });
});
