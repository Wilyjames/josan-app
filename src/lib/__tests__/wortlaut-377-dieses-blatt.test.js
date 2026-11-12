// ============================================================
//  07.10.2026 · Wortlaut 377, la seconde fois. le propriétaire : « le lecteur import
//  n était pas adapter pour ce fichier excel … il faudra soit trouver une
//  autre solution soit adapter l import uniquement a ce fichier excel », puis
//  « il ya certain detail du baustelle qui entre pluot dans schichtdetail ».
//
//  Le lecteur a tourné à blanc sur « Einsatzplanung Dispo 2026 (3).xlsx »,
//  fenêtre 05.10 au 18.10, et chaque cas ci-dessous est une cellule MESURÉE
//  de ces deux onglets, à son adresse. Avant la correction, il perdait cinq
//  personnes, tous les postes ouverts, une heure, quatre longueurs de
//  matériel et les numéros SAP et Share-ID.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { dispoLesen, kennungLesen, dispoMengeTeilen } from "../dispoImport.js";

const SP = (tag) => 1 + tag * 6;

function blatt(bau) {
  const z = {};
  const setze = (c, r, v) => {
    z[XLSX.utils.encode_cell({ r: r - 1, c: c - 1 })] = typeof v === "number" ? { t: "n", v } : { t: "s", v };
  };
  const titel = (tag, r, name, zeit, kunde) => {
    const b = SP(tag);
    setze(b, r, name); setze(b + 1, r, "LN"); setze(b + 2, r, "LO"); setze(b + 3, r, "RE");
    if (zeit !== "") setze(b + 4, r, zeit);
    if (kunde) setze(b + 5, r, kunde);
  };
  const zeile = (tag, r, kopf, gm, ab) => {
    const b = SP(tag);
    setze(b, r, kopf);
    if (gm) setze(b + 4, r, gm);
    if (ab) setze(b + 5, r, ab);
  };
  z.A1 = { t: "d", v: new Date(2026, 9, 5) };
  setze(3, 1, "MO"); setze(5, 1, "Gemeldet als"); setze(6, 1, "Abgerechnet als");
  bau({ setze, titel, zeile });
  z["!ref"] = "A1:AP140";
  return z;
}
const lesen = (bau) => dispoLesen({ SheetNames: ["05.10.26-11.10.26"], Sheets: { "05.10.26-11.10.26": blatt(bau) } },
  { von: "2026-10-05", bis: "2026-10-11" }).wochen[0];
const kasten = (w, titel) => w.week.blocks.find((b) => (b.titles || []).includes(titel));
const leute = (b, d) => (b.pers || []).map((p) => p.perDay[d]).filter((x) => x.funktion || x.gemeldet || x.abgerechnet);

describe("① le poste ouvert : une fonction seule sur sa ligne est un poste à pourvoir", () => {
  // 12.10!G24 à G31 : « ( FSG ) Ludwigshafen », sept postes, aucun nom.
  const w = lesen(({ titel, zeile }) => {
    titel(1, 24, "( FSG ) Ludwigshafen", "22:00 - 05:00", "");
    for (const [i, f] of ["SA", "SA", "SA", "SAS/BAE", "BED", "HFE", "HFE"].entries()) zeile(1, 25 + i, f);
    zeile(1, 33, "Ansprechpartner"); zeile(1, 34, "Treffpunkt");
    zeile(1, 35, "ATWS 60 M");
  });
  const b = kasten(w, "( FSG ) Ludwigshafen");
  it("les sept postes entrent, sans nom", () => {
    const p = leute(b, 1);
    expect(p).toHaveLength(7);
    expect(p.every((x) => !x.gemeldet && !x.abgerechnet)).toBe(true);
    expect(p.filter((x) => x.funktion === "SA")).toHaveLength(3);
    // 07.10.2026 : le sigle est rendu avec son code et dans la graphie de la maison (« 300 SAS », « 250 BAE », clause BE→BAE) ; la paire se reconnaît au sigle.
    expect(p.find((x) => /\bSAS\b/.test(x.funktion)).zweitfunktion).toMatch(/BAE/);
  });
  it("« ATWS 60 M » n'est jamais un poste : c'est soixante mètres d'ATWS", () => {
    expect(leute(b, 1).some((x) => /ATWS/.test(x.funktion) && !x.gemeldet && x.funktion !== "400 ATWS BED")).toBe(false);
    expect(b.mat).toEqual(expect.arrayContaining([expect.objectContaining({ tag: 1, name: "ATWS", menge: "60", einheit: "m" })]));
  });
});

describe("② un rôle entre parenthèses ne fait pas disparaître la personne", () => {
  // 05.10!A52 : « SA ( KOORDINATOR ) » Antoine Kamdem, Lohr am Main.
  const w = lesen(({ titel, zeile }) => {
    titel(0, 51, "Lohr Am Main", "21:00 - 07:45", "Infrago A639419");
    zeile(0, 52, "SA ( KOORDINATOR )", "Antoine Kamdem", "Antoine Kamdem");
    zeile(0, 53, "SA", "Reza, Ansari", "Reza, Ansari");
  });
  const b = kasten(w, "Lohr Am Main");
  it("Antoine Kamdem est SA, et le rôle reste écrit dans le détail de la Schicht", () => {
    expect(leute(b, 0)[0]).toMatchObject({ funktion: "SA", gemeldet: "Antoine Kamdem", abgerechnet: "Antoine Kamdem" });
    expect(JSON.stringify(b.days[0].z.bemerkungen)).toContain("KOORDINATOR: Antoine Kamdem");
  });
});

describe("③ un nom sous un mot qui n'est pas une fonction entre dans la Schicht", () => {
  const w = lesen(({ titel, zeile }) => {
    // 05.10!M22 « Fahrer » Foko Yannick ; A88 « Scheibensteller ? » Blend
    // Lushaku ; A106 « BED Zöllner » Honore Kaptuemen Nzoupet.
    titel(2, 9, "Niederbrechen/Bad Camberg", "22:00-06:00", "Infrago A837457");
    zeile(2, 10, "SA", "Alain Nguemnang", "Alain Nguemnang");
    zeile(2, 11, "Fahrer", "Foko Yannick", "Foko Yannick");
    titel(0, 86, "FSG (NW)", "21:00 - 06:00", "FWD A831495");
    zeile(0, 87, "SA", "Behzad", "Behzad");
    zeile(0, 88, "Scheibensteller ?", "Blend Lushaku", "Blend Lushaku");
    titel(1, 60, "(FSG) Gelnhausen 5.17", "06:30 - 18:00", "Projekt");
    zeile(1, 61, "BED Zöllner", "Honore Kaptuemen Nzoupet", "Honore Kaptuemen Nzoupet");
  });
  it("le Fahrer entre avec la croix Auto, sans fonction inventée", () => {
    const foko = leute(kasten(w, "Niederbrechen/Bad Camberg"), 2).find((x) => x.gemeldet === "Foko Yannick");
    expect(foko).toMatchObject({ funktion: "", auto: "X", abgerechnet: "Foko Yannick" });
  });
  it("le Scheibensteller entre sans fonction, et son mot reste dans le détail de la Schicht", () => {
    const b = kasten(w, "FSG (NW)");
    expect(leute(b, 0).find((x) => x.gemeldet === "Blend Lushaku")).toMatchObject({ funktion: "" });
    expect(JSON.stringify(b.days[0].z.bemerkungen)).toContain("Scheibensteller ?: Blend Lushaku");
  });
  it("« BED Zöllner » : la fonction BED, et « Zöllner » en remarque", () => {
    const b = kasten(w, "(FSG) Gelnhausen 5.17");
    expect(leute(b, 1)[0]).toMatchObject({ funktion: "400 ATWS BED", gemeldet: "Honore Kaptuemen Nzoupet" });
    expect(JSON.stringify(b.days[1].z.bemerkungen)).toContain("Zöllner: Honore Kaptuemen Nzoupet");
  });
  it("une remarque libre dans la colonne des noms ne devient pas une personne", () => {
    // 05.10!M29 et Q29 : « FFM-16115 / DUA Stopfen », « Strecke 3610 Niederbrechen - Bad Camberg ».
    const w2 = lesen(({ titel, zeile }) => {
      titel(2, 9, "Niederbrechen/Bad Camberg", "22:00-06:00", "Infrago A837457");
      zeile(2, 10, "SA", "Alain Nguemnang", "Alain Nguemnang");
      zeile(2, 29, "Strecke Niederbrechen", "Strecke 3610 Niederbrechen - Bad Camberg");
      zeile(2, 30, "Hinweis", "ACHTUNG  MAßNAHME IST NICHT VON JOSAN");
    });
    expect(leute(kasten(w2, "Niederbrechen/Bad Camberg"), 2)).toHaveLength(1);
  });
});

describe("④ une heure saisie comme heure Excel se relit en heure", () => {
  // 05.10!E30 : une cellule de type heure, « 21:00:00 », valeur brute 0,875.
  const w = lesen(({ titel }) => titel(0, 30, "Bf Offenbach (Main) Hbf", 0.875, "Infrago A757260"));
  it("« 21:00 », et non « 0.875 »", () => {
    expect(kasten(w, "Bf Offenbach (Main) Hbf").days[0].uhrzeit).toBe("21:00");
  });
});

describe("⑤ l'article avant sa longueur est du matériel ; sans unité, non", () => {
  it("« FA 55 M », « FA 300 M », « ATWS 400 M »", () => {
    expect(dispoMengeTeilen("FA 55 M")).toMatchObject({ name: "FA", menge: "55", einheit: "m" });
    expect(dispoMengeTeilen("FA 300 M")).toMatchObject({ name: "FA", menge: "300", einheit: "m" });
    expect(dispoMengeTeilen("ATWS 400 M")).toMatchObject({ name: "ATWS", menge: "400", einheit: "m" });
  });
  it("« Altschotter 2600587 » et « Strecke 3610 » ne sont pas du matériel", () => {
    expect(dispoMengeTeilen("Altschotter 2600587")).toBeNull();
    expect(dispoMengeTeilen("Strecke 3610 Niederbrechen - Bad Camberg")).toBeNull();
  });
  it("la forme mesurée d'avant marche toujours", () => {
    expect(dispoMengeTeilen("4 X Sh2 Scheiben")).toMatchObject({ menge: "4", name: "Sh2 Scheiben" });
    expect(dispoMengeTeilen("150m FA")).toMatchObject({ menge: "150", einheit: "m", name: "FA" });
  });
});

describe("⑥ SAP, Share-ID et numéro de projet vont dans leurs champs", () => {
  it("les sept écritures mesurées", () => {
    expect(kennungLesen("SAP:133088103")).toEqual({ felder: [{ feld: "sap", wert: "133088103" }], rest: "" });
    expect(kennungLesen("SAP : 133733589").felder[0].wert).toBe("133733589");
    expect(kennungLesen("Share-ID :KAR-2271").felder[0]).toEqual({ feld: "shareId", wert: "KAR-2271" });
    expect(kennungLesen("ShareID: KAR - 3600").felder[0].wert).toBe("KAR-3600");
    expect(kennungLesen("Share : KAR-4502").felder[0].wert).toBe("KAR-4502");
    expect(kennungLesen("Projekt Nr: 07352").felder[0]).toEqual({ feld: "pnr", wert: "07352" });
    expect(kennungLesen("KAR-2815 / 130490121-133522723").felder).toEqual([
      { feld: "shareId", wert: "KAR-2815" }, { feld: "sap", wert: "130490121-133522723" }]);
  });
  it("ce qui suit la barre et n'est pas un numéro reste une remarque", () => {
    expect(kennungLesen("FFM-16115 / DUA Stopfen")).toEqual({ felder: [{ feld: "shareId", wert: "FFM-16115" }], rest: "DUA Stopfen" });
    expect(kennungLesen("Strecke 3610 Niederbrechen - Bad Camberg")).toBeNull();
    expect(kennungLesen("G.016183825")).toBeNull();
  });
  it("posés sur le jour du Kasten", () => {
    const w = lesen(({ titel, zeile, setze }) => {
      titel(1, 15, "( FSG ) Bf Lambrecht (Pfalz)", "21:30 - 05:30", "FWD A830746");
      zeile(1, 16, "SA", "Alain Nguemnang", "Alain Nguemnang");
      setze(SP(1), 23, "SAP:133088103");
      setze(SP(1), 24, "Share-ID :KAR-2271");
    });
    expect(kasten(w, "( FSG ) Bf Lambrecht (Pfalz)").days[1]).toMatchObject({ sap: "133088103", shareId: "KAR-2271" });
  });
});

describe("⑦ « Art de Arbeit », sans r, est la même étiquette", () => {
  // 05.10!AE45 « Art de Arbeit », AI45 « ASS ».
  const w = lesen(({ titel, zeile }) => {
    titel(5, 32, "FSG (Erzhausen)", "21:00 - 05:00", "FWD 833357");
    zeile(5, 33, "SA", "Alain Pierre Nguemnang", "Alain Pierre Nguemnang");
    zeile(5, 45, "Art de Arbeit", "ASS");
  });
  it("sa valeur va dans « Art der Arbeit » du détail de la Schicht", () => {
    expect(kasten(w, "FSG (Erzhausen)").days[5].z.artDerArbeit).toBe("ASS");
  });
});
