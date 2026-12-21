// ============================================================
//  BANC · la fusion d'un import Excel avec ce que la maison a déjà
//  (src/lib/excel.js — stammdatenZusammenfuehren / wochenZusammenfuehren).
//
//  Né du 16.09.2026 : l'import de « Josan-Baukasten-KW37-KW38.xlsx » partait
//  du blob du fichier et effaçait kunden, funktionen, dokumentRegel,
//  istToleranz, urlaubTage, pausenregel, remettait verbrauch/preis à 8/2 et
//  remplaçait la fiche entière d'un Mitarbeiter connu. Chaque contrôle ici
//  nomme une perte mesurée ce soir-là.
//
//  UNIT : chaque champ, chaque cas. KETTE : le monde de production du 16.09
//  (forme réduite) traverse la fusion avec un classeur SANS feuille
//  Stammdaten, puis avec une feuille — rien de la maison ne part.
// ============================================================
import { describe, it, expect } from "vitest";
import { stammdatenZusammenfuehren, wochenZusammenfuehren, parseWorkbook, EXCEL_IMPORT_BACKUP_KEY } from "../lib/excel.js";
import { ROLLEN_DEF } from "../lib/roles.js";
import * as XLSX from "xlsx";

const JETZT = new Date("2026-09-16T20:26:04.389Z");

/** Le blob de la maison, tel qu'il vivait en production le 16.09 (réduit). */
function maison() {
  return {
    verbrauch: 9.5, preis: 1.85, dispoPin: "4711",
    psa: { "SIPO": ["Weste"] }, rollen: { ...ROLLEN_DEF, chefin: { ...ROLLEN_DEF.chefin, label: "Chefin (Josan)" } },
    baustellenAdr: { "Lohr Am Main": "Bahnhofstr. 1" }, chefTel: "+49 170 1", fuelBudget: 500, zielStunden: 42,
    kunden: ["InfraGo", "Arge Stölting", "FWG"], funktionen: [{ code: "SAS", kuerzel: "SAS", name: "Sicherungsaufsicht" }],
    dokumentRegel: "auch_fehlend", istToleranz: 10, urlaubTage: 28, pausenregel: [{ h: 6, min: 30 }],
    zuschlaege: [{ id: "z-nacht", proz: 25 }], loehne: { "tuzuro-dunetu": { std: 19 } },
    imports: [{ name: "JOSAN_Einsatzplanung_DB_Import.xlsx", ts: "2026-09-14T07:42:56.564Z", n: 2 }],
    mitarbeiter: [
      { id: "tuzuro-dunetu", name: "Tuzuro Dunetu", start: "Mannheim", tel: "+49 171 1", pin: "1111", geburtstag: "1990-01-01", sprache: "fr", email: "reza@example.org", vertrag: "vollzeit", setupOk: true },
      { id: "pn1accl", name: "Gerugur Mefedi Giber", start: "", tel: "+49 172 2", pin: "2222", sprache: "de", email: "w@example.org" },
    ],
  };
}
/** Ce que parseWorkbook rend pour un classeur SANS feuille Stammdaten. */
function ohneBlatt() {
  return { stammdaten: { mitarbeiter: [], verbrauch: 8, preis: 2, dispoPin: "2026", loehne: {}, psa: {}, rollen: { ...ROLLEN_DEF } }, blatt: { stammdaten: false, verbrauch: null, preis: null } };
}
/** … et AVEC une feuille : un connu (cellules partiellement vides), un nouveau. */
function mitBlatt() {
  return {
    stammdaten: { mitarbeiter: [
      { id: "tuzuro-dunetu", name: "Tuzuro Dunetu", start: "Heidelberg", tel: "+49 171 9", pin: "1719", geburtstag: "", sprache: "", notfallName: "", notfallTel: "" },
      { id: "neuer-mann", name: "Neuer Mann", start: "Köln", tel: "+49 173 3", pin: "7333", geburtstag: "", sprache: "", notfallName: "", notfallTel: "" },
    ], verbrauch: 7, preis: 2, dispoPin: "2026", loehne: {}, psa: {}, rollen: { ...ROLLEN_DEF } },
    blatt: { stammdaten: true, verbrauch: 7, preis: null },
  };
}

describe("stammdatenZusammenfuehren — KETTE : le 16.09, classeur sans feuille Stammdaten", () => {
  const alt = maison();
  const p = ohneBlatt();
  const neu = stammdatenZusammenfuehren(alt, p.stammdaten, { blatt: p.blatt, dateiName: "Josan-Baukasten-KW37-KW38.xlsx", wochen: 2, jetzt: JETZT });
  it("chaque réglage de la maison reste — ce qui partait ce soir-là", () => {
    for (const k of ["kunden", "funktionen", "dokumentRegel", "istToleranz", "urlaubTage", "pausenregel", "zuschlaege", "loehne", "psa", "baustellenAdr", "chefTel", "fuelBudget", "zielStunden"])
      expect(neu[k], k).toEqual(alt[k]);
  });
  it("verbrauch et preis ne retombent pas à 8/2 sans cellule", () => {
    expect(neu.verbrauch).toBe(9.5); expect(neu.preis).toBe(1.85);
  });
  it("le PIN de la Disposition et les rôles de la maison restent", () => {
    expect(neu.dispoPin).toBe("4711");
    expect(neu.rollen.chefin.label).toBe("Chefin (Josan)");
    expect(Object.keys(neu.rollen).sort()).toEqual(Object.keys(ROLLEN_DEF).sort());
  });
  it("les Mitarbeiter sont intacts, fiche par fiche", () => {
    expect(neu.mitarbeiter).toEqual(alt.mitarbeiter);
  });
  it("le journal des imports s'allonge d'une entrée nommée, datée, comptée", () => {
    expect(neu.imports).toEqual([...alt.imports, { name: "Josan-Baukasten-KW37-KW38.xlsx", ts: "2026-09-16T20:26:04.389Z", n: 2 }]);
  });
  it("ne mute ni la maison ni le fichier", () => {
    expect(alt).toEqual(maison()); expect(p).toEqual(ohneBlatt());
  });
});

describe("stammdatenZusammenfuehren — avec une feuille Stammdaten", () => {
  const alt = maison();
  const p = mitBlatt();
  const neu = stammdatenZusammenfuehren(alt, p.stammdaten, { blatt: p.blatt, dateiName: "Dispo.xlsx", wochen: 1, jetzt: JETZT });
  it("un Mitarbeiter connu garde sa fiche ; les cellules non vides la mettent à jour ; son PIN reste", () => {
    const reza = neu.mitarbeiter.find((m) => m.id === "tuzuro-dunetu");
    expect(reza).toEqual({ id: "tuzuro-dunetu", name: "Tuzuro Dunetu", start: "Heidelberg", tel: "+49 171 9", pin: "1111",
      geburtstag: "1990-01-01", sprache: "fr", email: "reza@example.org", vertrag: "vollzeit", setupOk: true });
  });
  it("une cellule vide n'efface jamais une valeur posée (langue, anniversaire)", () => {
    const reza = neu.mitarbeiter.find((m) => m.id === "tuzuro-dunetu");
    expect(reza.sprache).toBe("fr"); expect(reza.geburtstag).toBe("1990-01-01");
  });
  it("un Mitarbeiter nouveau entre tel quel, langue « de » à défaut", () => {
    const n = neu.mitarbeiter.find((m) => m.id === "neuer-mann");
    expect(n).toMatchObject({ id: "neuer-mann", name: "Neuer Mann", start: "Köln", sprache: "de" });
    expect(n.pin, "27.10.2026 (R3.2) : un PIN du fichier n'entre plus").toBeUndefined();
  });
  it("celui que la feuille ne nomme pas reste", () => {
    expect(neu.mitarbeiter.find((m) => m.id === "pn1accl")).toEqual(alt.mitarbeiter[1]);
    expect(neu.mitarbeiter.length).toBe(3);
  });
  it("verbrauch vient de la cellule S7 ; preis, sans cellule, reste celui de la maison", () => {
    expect(neu.verbrauch).toBe(7); expect(neu.preis).toBe(1.85);
  });
  it("un même nom de fichier ré-importé remplace son entrée au journal", () => {
    const encore = stammdatenZusammenfuehren(neu, p.stammdaten, { blatt: p.blatt, dateiName: "Dispo.xlsx", wochen: 3, jetzt: new Date("2026-09-17T08:00:00Z") });
    expect(encore.imports.filter((x) => x.name === "Dispo.xlsx")).toEqual([{ name: "Dispo.xlsx", ts: "2026-09-17T08:00:00.000Z", n: 3 }]);
    expect(encore.imports.length).toBe(2);
  });
});

describe("stammdatenZusammenfuehren — le premier import, et les formes dégradées", () => {
  it("sans blob en place, le fichier fait tout (défauts de parseWorkbook), langue « de » à défaut", () => {
    const p = mitBlatt();
    const neu = stammdatenZusammenfuehren(null, p.stammdaten, { blatt: p.blatt, dateiName: "Erst.xlsx", wochen: 4, jetzt: JETZT });
    expect(neu).toMatchObject({ verbrauch: 7, preis: 2, imports: [{ name: "Erst.xlsx", ts: JETZT.toISOString(), n: 4 }] });
    expect(neu.dispoPin, "27.10.2026 (R3.2) : plus de dispoPin « 2026 » par défaut").toBeUndefined();
    expect(neu.mitarbeiter.map((m) => m.sprache)).toEqual(["de", "de"]);
  });
  it("un blob sans imports, sans rollen, sans mitarbeiter ne casse rien", () => {
    const neu = stammdatenZusammenfuehren({ kunden: ["X"] }, ohneBlatt().stammdaten, { blatt: ohneBlatt().blatt, jetzt: JETZT });
    expect(neu.kunden).toEqual(["X"]); expect(neu.mitarbeiter).toEqual([]); expect(neu.rollen).toEqual(ROLLEN_DEF);
    expect(neu.verbrauch).toBe(8); expect(neu.preis).toBe(2); expect(neu.dispoPin).toBeUndefined();   // 27.10.2026 (R3.2)
    expect(neu.imports).toEqual([{ name: "Import", ts: JETZT.toISOString(), n: 0 }]);
  });
  it("un `blatt` absent vaut « rien lu dans une cellule »", () => {
    const neu = stammdatenZusammenfuehren(maison(), ohneBlatt().stammdaten, { jetzt: JETZT });
    expect(neu.verbrauch).toBe(9.5);
  });
});

describe("wochenZusammenfuehren — on accumule, on remplace par tag, on nomme", () => {
  const w = (tag, monday) => ({ tag, monday, blocks: [] });
  it("les semaines ré-importées sont remplacées, les autres restent, le tout trié par lundi", () => {
    const alte = [w("31.08-06.09.26", "2026-08-31T00:00:00.000Z"), w("07.09-13.09.26", "2026-09-07T00:00:00.000Z"), w("14.09-20.09.26", "2026-09-13T22:00:00.000Z")];
    const neue = [w("14.09-20.09.26", "2026-09-13T22:00:00.000Z"), w("07.09-13.09.26", "2026-09-06T22:00:00.000Z"), w("21.09-27.09.26", "2026-09-20T22:00:00.000Z")];
    const r = wochenZusammenfuehren(alte, neue);
    expect(r.weeks.map((x) => x.tag)).toEqual(["31.08-06.09.26", "07.09-13.09.26", "14.09-20.09.26", "21.09-27.09.26"]);
    expect(r.weeks[1]).toBe(neue[1]);
    expect(r.ersetzt).toEqual(["14.09-20.09.26", "07.09-13.09.26"]);
    expect(r.neu).toEqual(["21.09-27.09.26"]);
  });
  it("sans semaine en place, tout est nouveau", () => {
    const r = wochenZusammenfuehren([], [w("07.09-13.09.26", "2026-09-07T00:00:00.000Z")]);
    expect(r.ersetzt).toEqual([]); expect(r.neu).toEqual(["07.09-13.09.26"]); expect(r.weeks.length).toBe(1);
  });
  it("supporte l'absence des deux listes", () => {
    expect(wochenZusammenfuehren(undefined, undefined)).toEqual({ weeks: [], ersetzt: [], neu: [] });
  });
});

describe("parseWorkbook — ce que le classeur a VRAIMENT fourni", () => {
  const classeur = (stammdaten) => {
    const wb = XLSX.utils.book_new();
    const ws = {}; ws["C4"] = { v: new Date(2026, 8, 7), t: "d" }; ws["A36"] = { v: "T", t: "s" }; ws["B36"] = { v: "Lohr Am Main", t: "s" }; ws["A37"] = { v: "■", t: "s" }; ws["!ref"] = "A1:B37";
    XLSX.utils.book_append_sheet(wb, ws, "07.09-13.09.26");
    if (stammdaten) { const sd = {}; Object.assign(sd, stammdaten); sd["!ref"] = "A1:W10"; XLSX.utils.book_append_sheet(wb, sd, "Stammdaten"); }
    return wb;
  };
  it("sans feuille Stammdaten : blatt vide, défauts 8/2 dans le blob (premier import)", () => {
    const p = parseWorkbook(classeur(null));
    expect(p.blatt).toEqual({ stammdaten: false, verbrauch: null, preis: null });
    expect(p.stammdaten).toMatchObject({ verbrauch: 8, preis: 2, mitarbeiter: [] });
    expect(p.weeks.map((x) => x.tag)).toEqual(["07.09-13.09.26"]);
  });
  it("avec une feuille : S7 lu, S8 absent, la langue reste vide quand la colonne l'est", () => {
    const p = parseWorkbook(classeur({ H4: { v: "Tuzuro Dunetu", t: "s" }, J4: { v: "0171 9", t: "s" }, S7: { v: 7, t: "n" } }));
    expect(p.blatt).toEqual({ stammdaten: true, verbrauch: 7, preis: null });
    expect(p.stammdaten.verbrauch).toBe(7); expect(p.stammdaten.preis).toBe(2);
    expect(p.stammdaten.mitarbeiter[0]).toMatchObject({ id: "tuzuro-dunetu", name: "Tuzuro Dunetu", sprache: "" });
  });
  it("la clé de la photo est celle de la convention backup:<geste>:latest", () => {
    expect(EXCEL_IMPORT_BACKUP_KEY).toBe("backup:excel-import:latest");
  });
});
