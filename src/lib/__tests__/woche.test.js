// Tests de CARACTÉRISATION : comportement ACTUEL de src/lib/woche.js
// (sérialisation semaine, flatten des Einsätze, agrégats, Ruhezeit-Radar, absences).
import { describe, it, expect } from "vitest";
import { namensSchluessel } from "../format.js"; // n°345 : les cartes par personne sont a cle abaissee
import { funktionsCode } from "../funktionen.js";
import {
  FUNKTIONEN, STATUS, emptyBlock, packWeek, unpackWeek,
  weekEinsaetze, computeWeek, allEinsaetze, weekIndexForDate,
  ruheVerstoesse, buildAbsences, isAbsent, nextShifts,
  weekAuslastung, auslastungStufe, noteStufe, AUSLASTUNG_SEUIL_H,
  blockHatEinsatz, aktiveBaustellenNamen,
} from "../woche.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Köln Süd";
  b.rechnr = "R-100";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz", anr: "A123", ln: "x", status: "" };
  b.pers = [mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Eva Beispiel", abgerechnet: "Ole Ersatz", auto: "" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}

describe("constantes métier", () => {
  it("catalogue des fonctions : chaque fonction porte son code officiel", () => {
    // Wortlaut 25.07 : « toutes les fonctions doivent avoir les numéro comme
    // dans ce pdf ». Ce test gardait l'ANCIENNE liste (« 100 SiPO », « SA-UV »,
    // « ATWS-BED » sans code) — c'est justement ce que le cahier corrige.
    // Il garde maintenant la règle neuve : treize fonctions, toutes numérotées.
    expect(FUNKTIONEN).toHaveLength(13);
    expect(FUNKTIONEN.every((f) => /^\d{3} /.test(f)), "toutes numérotées").toBe(true);
    expect(FUNKTIONEN).toContain("100 SI");
    expect(FUNKTIONEN).toContain("400 ATWS BED");   // n'avait aucun code avant
    expect(FUNKTIONEN).toContain("425 WS HFE");   // idem
    // Les anciennes écritures ne sont plus PROPOSÉES, mais restent LISIBLES —
    // sinon des mois de planning perdraient le sens de leurs fonctions.
    expect(FUNKTIONEN, "l'ancienne graphie disparaît du menu").not.toContain("100 SiPO");
    expect(funktionsCode("100 SiPO"), "…mais reste comprise").toBe("100");
    expect(funktionsCode("SA-UV"), "…comme les trois fonctions hors Nachweis").toBe("150");
  });

  it("la LECTURE réécrit toute vieille graphie en fonction codée (Wortlaut 04.08)", () => {
    // « pas de fonction sans code..les anciennes fonctions sans code doivent
    // etre effacées » — la migration se fait au goulot par lequel passe toute
    // semaine : unpackWeek (stockage) et weekEinsaetze (calculs).
    const w = mkWeek();
    w.blocks[0].pers[0].perDay[0].funktion = "ATWS-BED";       // sans code
    w.blocks[0].pers[0].perDay[1] = { funktion: "100 SiPO", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    w.blocks[0].days[1].uhrzeit = "07:00 - 15:00";
    const eins = weekEinsaetze(w);
    expect(eins[0].funktion, "l'ancienne sans code devient l'officielle").toBe("400 ATWS BED");
    expect(eins.find((e) => e.tag === 1).funktion).toBe("100 SI");
    const zurueck = unpackWeek(packWeek(w));
    expect(zurueck.blocks[0].pers[0].perDay[0].funktion, "le STOCKAGE aussi est réécrit").toBe("400 ATWS BED");
    // Une chaîne qui ne désigne aucune fonction codée est effacée, pas devinée.
    w.blocks[0].pers[0].perDay[0].funktion = "Chef de chantier";
    expect(unpackWeek(packWeek(w)).blocks[0].pers[0].perDay[0].funktion).toBe("");
  });

  it("statuts inchangés", () => {
    expect(STATUS).toEqual(["", "Erfolgreich", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert", "Problem"]);
  });
});

describe("Baustellen actives", () => {
  it("ignore un ancien titre sans Einsatz et garde les blocs réellement planifiés", () => {
    const fantome=emptyBlock();fantome.titles[0]="Ancien chantier";fantome.mat=[{name:"GMSR",menge:2}];
    const actif=emptyBlock();actif.titles[0]="Hamburg";actif.days[0].uhrzeit="07:00 - 15:00";
    expect(blockHatEinsatz(fantome)).toBe(false);
    expect(blockHatEinsatz(actif)).toBe(true);
    expect(aktiveBaustellenNamen([{blocks:[fantome,actif]}])).toEqual(["Hamburg"]);
  });
});

describe("packWeek / unpackWeek — aller-retour sans perte", () => {
  it("unpack(pack(w)) restitue la semaine à l'identique", () => {
    const w = mkWeek();
    expect(unpackWeek(packWeek(w))).toEqual(w);
  });
  it("unpackWeek tolère un objet minimal (blocks manquants)", () => {
    expect(unpackWeek({ tag: "x", monday: null })).toEqual({ tag: "x", monday: null, blocks: [] });
  });
});

describe("weekEinsaetze — flatten ; le nom est ABGERECHNET puis repli GEMELDET", () => {
  it("2 Einsätze le lundi, net 450 chacun (07:00-15:00, pause 30)", () => {
    const E = weekEinsaetze(mkWeek());
    expect(E).toHaveLength(2);
    expect(E[0]).toMatchObject({
      id: "13.07-19.07.26_0_0_0", tag: 0, name: "Max Muster", gm: "Max Muster", ab: "",
      funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
      baustelle: "Köln Süd", anr: "A123", auto: true, ln: true, re: false,
    });
    expect(E[1].name).toBe("Ole Ersatz"); // abgerechnet prime sur gemeldet
    expect(E[1].gm).toBe("Eva Beispiel");
    expect(E[1].auto).toBe(false);
  });
  it("jour sans uhrzeit/kunde/anr/titre → ignoré", () => {
    const w = mkWeek();
    expect(weekEinsaetze(w).filter(e => e.tag === 1)).toHaveLength(0);
  });
});

describe("computeWeek — agrégats de la semaine", () => {
  it("compteurs de base", () => {
    const c = computeWeek(mkWeek());
    expect(c.schichten).toBe(2);
    expect(c.net).toBe(900);
    expect(c.bstTage).toBe(1);
    expect(c.maCount).toBe(2);
    expect(c.oLN).toBe(0);  // LN coché
    expect(c.oRE).toBe(1);  // RE non coché
    expect(c.kritisch).toBe(0);
    expect(c.doppel).toEqual([]);
    expect(c.perMA[namensSchluessel("Max Muster")].net).toBe(450); // n°345 (Wortlaut 169)
    expect(c.perFn["150 SA"].count).toBe(1);
  });
  it("Doppelschicht : détectée sur le GEMELDET, même jour", () => {
    const w = mkWeek();
    w.blocks[0].pers.push(mkPers());
    w.blocks[0].pers[2].perDay[0] = { funktion: "200 ARB", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    const c = computeWeek(w);
    expect(c.doppel).toHaveLength(1);
    expect(c.doppel[0]).toMatchObject({ name: "Max Muster", tag: 0 });
  });
  it("Einsatz Storniert ne compte nulle part", () => {
    const w = mkWeek();
    w.blocks[0].days[0].status = "Storniert";
    const c = computeWeek(w);
    expect(c.schichten).toBe(0);
    expect(c.net).toBe(0);
    expect(c.bstTage).toBe(1); // le jour de chantier reste listé
    expect(c.status).toEqual({ Storniert: 1 });
  });
});

describe("weekIndexForDate / allEinsaetze", () => {
  const data = { weeks: [mkWeek()] };
  it("date dans la semaine → index ; hors semaine → -1", () => {
    expect(weekIndexForDate(data, new Date(2026, 6, 15))).toBe(0);
    expect(weekIndexForDate(data, new Date(2026, 6, 25))).toBe(-1);
  });
  it("allEinsaetze enrichit avec wi + monday", () => {
    const all = allEinsaetze(data);
    expect(all).toHaveLength(2);
    expect(all[0].wi).toBe(0);
    expect(all[0].monday).toBe(data.weeks[0].monday);
  });
});

describe("ruheVerstoesse — repos < 11 h entre deux Schichten", () => {
  it("nuit 22:00-06:00 puis reprise 12:00 le lendemain → écart 6 h signalé", () => {
    const w = mkWeek();
    w.blocks[0].days[1] = { ...w.blocks[0].days[1], uhrzeit: "12:00 - 20:00", kunde: "DB Netz" };
    w.blocks[0].days[0].uhrzeit = "22:00 - 06:00";
    w.blocks[0].pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    const v = ruheVerstoesse({ weeks: [w] });
    expect(v).toHaveLength(1);
    expect(v[0].name).toBe("Max Muster");
    expect(v[0].gap).toBeCloseTo(6, 5);
  });
  it("journées normales espacées → aucun signalement", () => {
    expect(ruheVerstoesse({ weeks: [mkWeek()] })).toEqual([]);
  });
});

describe("buildAbsences / isAbsent — seuls urlaub/krank GENEHMIGT comptent", () => {
  const abs = buildAbsences([
    { typ: "urlaub", status: "genehmigt", von: "2026-07-13", bis: "2026-07-15", name: "Max", art: "Urlaub" },
    { typ: "krank", status: "genehmigt", von: "2026-07-14", name: "Eva" },
    { typ: "urlaub", status: "offen", von: "2026-07-13", name: "Ole" },
  ]);
  it("plage d'Urlaub jour par jour, libellé = art", () => {
    expect(isAbsent(abs, "Max", new Date(2026, 6, 14))).toBe("Urlaub");
    expect(isAbsent(abs, "Max", new Date(2026, 6, 16))).toBeUndefined();
  });
  it("Krank sur un seul jour → 'Krank'", () => {
    expect(isAbsent(abs, "Eva", new Date(2026, 6, 14))).toBe("Krank");
  });
  it("demande non genehmigt → ignorée ; date null → null", () => {
    expect(isAbsent(abs, "Ole", new Date(2026, 6, 13))).toBeUndefined();
    expect(isAbsent(abs, "Max", null)).toBeNull();
  });
});

describe("weekAuslastung — Netto-Minuten je Mitarbeiter de la semaine affichée", () => {
  it("somme les Einsätze zählend, convention Abgerechnet-first", () => {
    const a = weekAuslastung(mkWeek());
    expect(a[namensSchluessel("Max Muster")]).toBe(450); // n°345
    expect(a[namensSchluessel("Ole Ersatz")]).toBe(450); // abgerechnet prime sur gemeldet · n°345
    expect(a[namensSchluessel("Eva Beispiel")]).toBeUndefined();
  });
  it("Storniert / Ausfall unbezahlt ne comptent pas", () => {
    const w = mkWeek();
    w.blocks[0].days[0].status = "Storniert";
    expect(weekAuslastung(w)).toEqual({});
  });
  it("cumule plusieurs jours pour le même Mitarbeiter", () => {
    const w = mkWeek();
    w.blocks[0].days[1] = { ...w.blocks[0].days[1], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
    w.blocks[0].pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    expect(weekAuslastung(w)[namensSchluessel("Max Muster")]).toBe(900); // n°345
  });
});

describe("auslastungStufe — Ampel (défaut 48 h/W, warn dès 40 h)", () => {
  it("AUSLASTUNG_SEUIL_H = 48 (référence ArbZG)", () => {
    expect(AUSLASTUNG_SEUIL_H).toBe(48);
  });
  it("grün sous le seuil confortable (< 40 h)", () => {
    expect(auslastungStufe(0)).toBe("ok");
    expect(auslastungStufe(39 * 60)).toBe("ok");
  });
  it("orange en approche (40..48 h)", () => {
    expect(auslastungStufe(40 * 60)).toBe("warn");
    expect(auslastungStufe(47 * 60 + 59)).toBe("warn");
  });
  it("rouge au seuil et au-delà (>= 48 h)", () => {
    expect(auslastungStufe(48 * 60)).toBe("over");
    expect(auslastungStufe(60 * 60)).toBe("over");
  });
  it("seuil configurable (warn = seuil - 8 h)", () => {
    expect(auslastungStufe(30 * 60, 40)).toBe("ok");
    expect(auslastungStufe(35 * 60, 40)).toBe("warn");
    expect(auslastungStufe(40 * 60, 40)).toBe("over");
  });
});

describe("noteStufe — Ampel de la note de performance (0–5)", () => {
  it("gut >= 4, mittel 3..4, schwach < 3", () => {
    expect(noteStufe(4.6)).toBe("gut");
    expect(noteStufe(4)).toBe("gut");
    expect(noteStufe(3.2)).toBe("mittel");
    expect(noteStufe(3)).toBe("mittel");
    expect(noteStufe(2.8)).toBe("schwach");
  });
  it("valeur vide / invalide → null", () => {
    expect(noteStufe(null)).toBeNull();
    expect(noteStufe("")).toBeNull();
    expect(noteStufe(undefined)).toBeNull();
    expect(noteStufe("abc")).toBeNull();
  });
});

describe("nextShifts", () => {
  it("liste triée des prochaines Schichten d'un employé (heure de début résolue)", () => {
    const data = { weeks: [mkWeek()] };
    const list = nextShifts(data, "Max Muster", new Date(2026, 6, 1));
    expect(list).toHaveLength(1);
    expect(list[0].start.getHours()).toBe(7);
    expect(nextShifts(data, "Personne", new Date(2026, 6, 1))).toEqual([]);
  });
});
