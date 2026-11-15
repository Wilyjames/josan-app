// ============================================================
//  08.10.2026 · Wortlaut 440. Proprietaire : « n oublie pas aussi d adapter
//  l import du einsatzplannung par rapport au fichier excel que j ai mis
//  ici.. », le classeur « Einsatzplanung Dispo 2026 (3).xlsx », état du 07.10 à 23 h 28.
//
//  Le lecteur a tourné à blanc sur les 54 onglets de semaine (et non plus sur
//  les seules KW 41 et 42). Chaque cas ci-dessous est une écriture MESURÉE,
//  avec son onglet et son adresse ; l'inventaire complet est dans
//  docs/AUTOPILOT/IMPORT-440-INVENTAR.md. Avant l'adaptation : 6 639 cellules
//  « à classifier » dans un Kasten, 12 cellules de la KW 41 et 42 inconnues
//  ou hors Kasten, une heure perdue par l'écran, et chaque personne doublée
//  par un réimport.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { dispoLesen, dispoZusammenfuehren, dispoRestErkennen, dispoTagGruppen,
  dispoMengeTeilen, kennungLesen } from "../dispoImport.js";
import { packWeek, unpackWeek } from "../woche.js";
import { funktionsCode } from "../funktionen.js";
import { lnwZeile } from "../lnw.js";
import { rateFor } from "../lohn.js";

const SP = (tag) => 1 + tag * 6;

function blatt(bau, kopf) {
  const z = {};
  const setze = (c, r, v) => {
    z[XLSX.utils.encode_cell({ r: r - 1, c: c - 1 })] = v instanceof Date ? { t: "d", v }
      : typeof v === "number" ? { t: "n", v } : { t: "s", v };
  };
  const titel = (tag, r, name, zeit, kunde, b = SP(tag)) => {
    setze(b, r, name); setze(b + 1, r, "LN"); setze(b + 2, r, "LO"); setze(b + 3, r, "RE");
    if (zeit !== "") setze(b + 4, r, zeit);
    if (kunde) setze(b + 5, r, kunde);
  };
  const zeile = (tag, r, kopfText, gm, ab, b = SP(tag)) => {
    if (kopfText) setze(b, r, kopfText);
    if (gm) setze(b + 4, r, gm);
    if (ab) setze(b + 5, r, ab);
  };
  if (kopf) kopf(setze);
  else {
    z.A1 = { t: "d", v: new Date(2026, 9, 5) };
    setze(3, 1, "MO"); setze(5, 1, "Gemeldet als"); setze(6, 1, "Abgerechnet als");
  }
  bau({ setze, titel, zeile });
  z["!ref"] = "A1:BB260";
  return z;
}
const NAME = "05.10.26-11.10.26";
const lesen = (bau, kopf) => dispoLesen({ SheetNames: [NAME], Sheets: { [NAME]: blatt(bau, kopf) } },
  { von: "2026-10-05", bis: "2026-10-11" }).wochen[0];
const kasten = (w, titel) => w.week.blocks.find((b) => (b.titles || []).includes(titel));
const leute = (b, d) => (b.pers || []).map((p) => p.perDay[d]).filter((x) => x.funktion || x.gemeldet || x.abgerechnet);
const zelle = (w, adr) => w.zellen.filter((z) => z.adresse === adr);
const unbekannt = (w) => w.zellen.filter((z) => z.art === "unbekannt").map((z) => `${z.adresse} ${z.wert}`);

describe("① l'étiquette avec ses deux points, sa valeur dans la même cellule, ses fautes de frappe", () => {
  // 29.12!A33 « Treffpunkt: 07:00 » (199 fois), A38 « Treffpunkt: » (200),
  // 26.01!Y124 « Ansprechpartner: Ismail Dagasan 0162 1956784 », et
  // « Trefpunkt » (9), « Ansprecchpartner » (30), « Ansprehpartner » (16).
  const w = lesen(({ titel, zeile }) => {
    titel(0, 29, "Kaiserslautern", "07:00-19:00", "FWD A613779");
    zeile(0, 30, "BüP", "Yasar Yaman", "Sverre Morgental");
    zeile(0, 33, "Treffpunkt: 07:00");
    titel(1, 29, "Osthofen", "07:00-19:00", "Infrago A434195");
    zeile(1, 31, "Ansprechpartner: Ismail Dagasan 0162 1956784");
    zeile(1, 32, "Trefpunkt", "BÜ Osthofen");
    titel(2, 29, "Hochheim", "22:00-06:00", "FWD A626377");
    zeile(2, 31, "Ansprecchpartner", "Dennis Döpfner 015237449617");
  });
  it("« Treffpunkt: 07:00 » donne le Treffpunkt « 07:00 »", () => {
    expect(kasten(w, "Kaiserslautern").days[0].tp).toBe("07:00");
  });
  it("« Ansprechpartner: … 0162 … » donne l'Ansprechpartner ET le contact", () => {
    const D = kasten(w, "Osthofen").days[1];
    expect(D.ap).toBe("Ismail Dagasan 0162 1956784");
    expect(D.z.kontakte[0]).toMatchObject({ art: "ansprechpartner", name: "Ismail Dagasan", tel: "0162 1956784" });
  });
  it("« Trefpunkt » et « Ansprecchpartner » sont les mêmes étiquettes", () => {
    expect(kasten(w, "Osthofen").days[1].tp).toBe("BÜ Osthofen");
    expect(kasten(w, "Hochheim").days[2].ap).toBe("Dennis Döpfner 015237449617");
  });
  it("aucune de ces cellules ne reste « à classifier »", () => {
    expect(unbekannt(w)).toEqual([]);
  });
});

describe("② le numéro de facture va dans la Rechnungs-Nr. du Kasten", () => {
  // 29.12!F50 « RE2175 » (lundi à mercredi), X50 « RE2205 » (jeudi), AJ50
  // « RE2205 01.01 -11.01 » : la colonne « Abgerechnet als » de la ligne du
  // Treffpunkt. 2 185 cellules sur l'année.
  const w = lesen(({ titel, zeile }) => {
    for (const d of [0, 3]) {
      titel(d, 47, "Osthofen", "07:00-19:00", "Infrago. A434195");
      zeile(d, 48, "SA", "Sebastian Piatek", "Sebastian Piatek");
    }
    zeile(0, 50, "Treffpunkt", "BÜ Osthofen", "RE2175");
    zeile(3, 50, "Treffpunkt", "BÜ Osthofen", "RE2205 01.01 -11.01");
  });
  const b = kasten(w, "Osthofen");
  it("le premier numéro devient `rechnr`, et ne se prend plus pour le Treffpunkt", () => {
    expect(b.rechnr).toBe("RE2175");
    expect(b.days[0].tp).toBe("BÜ Osthofen");
  });
  it("un second numéro d'un autre jour ne s'écrase pas : il reste écrit sur SON jour", () => {
    expect(b.rechnr).toBe("RE2175");
    expect(JSON.stringify(b.days[3].z.hinweise)).toContain("RE2205 01.01 -11.01");
  });
  it("kennungLesen : la période et « STORNO » reviennent en reste", () => {
    expect(kennungLesen("RE2238 26.01 STORNO")).toEqual({ felder: [{ feld: "rechnr", wert: "RE2238", kasten: true }], rest: "26.01 STORNO" });
    expect(kennungLesen("RE 2283 19.01-31.01").felder[0].wert).toBe("RE2283");
  });
});

describe("③ les identifiants écrits autrement : SAP ID, Share ID, Share-ID seule, ligne d'ordre", () => {
  it("les écritures mesurées sur l'année", () => {
    expect(kennungLesen("SAP ID : 133499505").felder).toEqual([{ feld: "sap", wert: "133499505" }]);
    expect(kennungLesen("SAP-Nr : 501323970").felder).toEqual([{ feld: "sap", wert: "501323970" }]);
    expect(kennungLesen("Share ID : 3861").felder).toEqual([{ feld: "shareId", wert: "3861" }]);
    expect(kennungLesen("SHAREPLAN: KAR-2243").felder).toEqual([{ feld: "shareId", wert: "KAR-2243" }]);
    expect(kennungLesen("FFM-12868")).toEqual({ felder: [{ feld: "shareId", wert: "FFM-12868" }], rest: "" });
    expect(kennungLesen("FFM-12714 >> Aschaffenburg Hbf | alle W+Gl > > 1x Sakra"))
      .toEqual({ felder: [{ feld: "shareId", wert: "FFM-12714" }], rest: "Aschaffenburg Hbf | alle W+Gl > > 1x Sakra" });
    expect(kennungLesen("KAR 3710").felder).toEqual([{ feld: "shareId", wert: "KAR-3710" }]);
    expect(kennungLesen("133211432, 133240925").felder).toEqual([{ feld: "sap", wert: "133211432,133240925" }]);
    expect(kennungLesen("SAP: 132994987, 133313587").felder).toEqual([{ feld: "sap", wert: "132994987,133313587" }]);
    expect(kennungLesen("133306853").felder).toEqual([{ feld: "sap", wert: "133306853" }]);
    expect(kennungLesen("133 714949").felder).toEqual([{ feld: "sap", wert: "133714949" }]);
    expect(kennungLesen("133207874 - 501347784").felder).toEqual([{ feld: "sap", wert: "133207874,501347784" }]);
    expect(kennungLesen("202128273")).toBeNull();
    expect(kennungLesen("Projekt Nr: G.016181911 & G.016181912").felder).toEqual([{ feld: "pnr", wert: "G.016181911 & G.016181912" }]);
  });
  it("« VEG 1208 » n'est pas une Share-ID : la région n'est jamais écrite avec trait d'union", () => {
    expect(kennungLesen("VEG 1208")).toBeNull();
  });
  it("la ligne d'ordre : Share-ID et SAP dans leurs champs, la ligne entière en remarque", () => {
    expect(kennungLesen("260409 F6563333 KAR-3333 133520026 LU EP")).toEqual({
      felder: [{ feld: "shareId", wert: "KAR-3333" }, { feld: "sap", wert: "133520026" }],
      rest: "260409 F6563333 KAR-3333 133520026 LU EP" });
    expect(kennungLesen("260319 F656D008 Büp Kandel NW")).toEqual({ felder: [], rest: "260319 F656D008 Büp Kandel NW" });
  });
});

describe("④ la fonction suivie d'un numéro ou d'un « + » garde sa fonction et ses noms", () => {
  // 18.05!A164 « SIPO 1 », « SIPO 1 (07:00-17:00) » ; 12.01!G70 « SAS +6 STD
  // Einweisung » ; 20.04!G203 « ATWS   200 M  TD  » (une longueur).
  const w = lesen(({ titel, zeile, setze }) => {
    titel(0, 160, "Stuttgart", "07:00-17:00", "Infrago A700001");
    zeile(0, 161, "SIPO 1 (07:00-17:00)", "Wagner, Dorian", "Wagner, Dorian");
    zeile(0, 162, "SAS +6 STD Einweisung", "Linus Tannreich", "Linus Tannreich");
    zeile(0, 163, "ATWS   200 M  TD  ");
    setze(SP(0) + 1, 163, "ATWS 2 (km34,330-34,530)200 M");
  });
  const b = kasten(w, "Stuttgart");
  it("SIPO et SAS, les deux noms, et le reste en remarque", () => {
    const p = leute(b, 0);
    expect(p.find((x) => x.gemeldet === "Wagner, Dorian")).toMatchObject({ funktion: "SIPO" });
    expect(p.find((x) => x.gemeldet === "Linus Tannreich")).toMatchObject({ funktion: "SAS" });
    const bem = JSON.stringify(b.days[0].z.bemerkungen);
    expect(bem).toContain("1 (07:00-17:00): Wagner, Dorian");
    expect(bem).toContain("+6 STD Einweisung: Linus Tannreich");
  });
  it("« ATWS 200 M TD » n'est pas une fonction, et sa voisine n'est pas une croix", () => {
    expect(leute(b, 0)).toHaveLength(2);
    expect(b.days[0].ln).toBe("");
  });
});

describe("⑤ Wortlaut 463 : Absperrposten est SIPO, le Helfer paie selon la légende de l'original", () => {
  // 12.10!S26 et S27 « Absperrposten », W26/X26 « Artem, Zuentin », W27
  // « Annie Begue », X27 « Frau von Juri » ; 02.02!A164 « Atws Helfer » ;
  // 02.02!S159 « Helfer ATWS » ; 16.03!G190 « HFE Helfer » ; 09.03!AK136
  // « Helfer HFE ».
  const w = lesen(({ titel, zeile }) => {
    titel(3, 24, "Pforzheim Bf", "22:00-06:00", "Infrago A645599");
    zeile(3, 25, "SA", "Juri Karavasileiadis Georgios", "Juri Karavasileiadis Georgios");
    zeile(3, 26, "Absperrposten", "Artem, Zuentin", "Artem, Zuentin");
    zeile(3, 27, "Absperrposten", "Annie Begue", "Frau von Juri");
    zeile(3, 28, "Atws Helfer", "Noute Michel", "Noute Michel");
    zeile(3, 29, "Helfer ATWS", "Honnore Nzoupet", "Honnore Nzoupet");
    zeile(3, 30, "HFE Helfer", "Fabian Manga", "Fabian Manga");
    zeile(3, 31, "Helfer HFE", "Engin Muhacir", "Engin Muhacir");
    zeile(3, 32, "BED Zöllner", "Diffi Nidelle", "Diffi Nidelle");
  });
  const b = kasten(w, "Pforzheim Bf");
  const fn = (name) => leute(b, 3).find((x) => x.gemeldet === name);
  it("« oui » : les deux Absperrposten sont SIPO, code 100", () => {
    expect(fn("Artem, Zuentin")).toMatchObject({ funktion: "100 SI", abgerechnet: "Artem, Zuentin" });
    expect(fn("Annie Begue")).toMatchObject({ funktion: "100 SI", abgerechnet: "Frau von Juri" });
  });
  it("« Helfer » avec ATWS : 200 ARB, Arbeiter (Wortlaut 466 : « je crois  que Helfer atws = arbeiter »)", () => {
    expect(funktionsCode(fn("Noute Michel").funktion)).toBe("200");
    expect(funktionsCode(fn("Honnore Nzoupet").funktion)).toBe("200");
    expect(JSON.stringify(b.days[3].z.bemerkungen)).toContain("Helfer ATWS: Honnore Nzoupet");
    expect(JSON.stringify(b.days[3].z.bemerkungen)).toContain("Atws Helfer: Noute Michel");
  });
  it("« Helfer » avec HFE : 425, la lettre « V: HFE-Bediener ATWS »", () => {
    expect(fn("Fabian Manga").funktion).toMatch(/HFE/);
    expect(fn("Engin Muhacir").funktion).toMatch(/HFE/);
  });
  it("« BED Zöllner » ne change pas : la fonction BED, « Zöllner » en remarque", () => {
    expect(fn("Diffi Nidelle").funktion).toBe("400 ATWS BED");
  });
});

describe("⑥ les croix sans fonction, et les croix d'une ligne de rôle", () => {
  // 26.01!K181 « | X | X | | Saron Afewerki | Saron Afewerki » ; « SA UVV »
  // avec ses trois croix (300 lignes sur l'année).
  const w = lesen(({ titel, zeile, setze }) => {
    titel(1, 180, "Bad Friedrichshall", "08:00-17:00", "Infrago A649170");
    zeile(1, 181, "", "Saron Afewerki", "Saron Afewerki");
    setze(SP(1) + 1, 181, "X"); setze(SP(1) + 2, 181, "X");
    zeile(1, 182, "SA UVV", "Ephraim Okbai", "Ephraim Okbai");
    setze(SP(1) + 1, 182, "X"); setze(SP(1) + 2, 182, "X"); setze(SP(1) + 3, 182, "X");
  });
  const b = kasten(w, "Bad Friedrichshall");
  it("la personne aux croix entre sans fonction", () => {
    expect(leute(b, 1).find((x) => x.gemeldet === "Saron Afewerki")).toMatchObject({ funktion: "" });
  });
  it("les croix LN, LO, RE se posent sur le jour, et aucune ne reste à classifier", () => {
    expect(b.days[1]).toMatchObject({ ln: "X", lo: "X", re: "X" });
    expect(unbekannt(w)).toEqual([]);
  });
});

describe("⑦ ce qui reste se relit une dernière fois : contact, lieu, travaux, identifiant, Betra", () => {
  it("les règles, une par une, sur les textes mesurés", () => {
    expect(dispoRestErkennen(" Marco Wahl  +49 6324 93678 - 22")).toMatchObject({ art: "kontakt", regel: "kontakt-ohne-etikett" });
    expect(dispoRestErkennen("TB:Temmes, Caroline Tel:0171-6025384")).toMatchObject({ art: "kontakt" });
    expect(dispoRestErkennen("01523-3361000")).toMatchObject({ art: "kontakt", regel: "telefon-allein" });
    expect(dispoRestErkennen("G.016183825")).toMatchObject({ art: "hinweis", regel: "kennung-sonstige" });
    expect(dispoRestErkennen("P.Nr : G.016263855")).toBeNull();
    // Un numéro SAP n'est pas un téléphone, et « SAP ID » n'est pas une personne.
    expect(dispoRestErkennen("202128273")).toBeNull();
    expect(dispoRestErkennen("SAP ID : 133499505 / 501320803")).toBeNull();
    expect(dispoRestErkennen("km 310,600 - 319,200 ")).toMatchObject({ regel: "ortsangabe", kategorie: "organisation" });
    expect(dispoRestErkennen("73079 Süßen")).toMatchObject({ regel: "ortsangabe" });
    expect(dispoRestErkennen("Gleislagemessung")).toMatchObject({ regel: "organisation-wort" });
    expect(dispoRestErkennen("NOCH ZU KLÄREN ")).toMatchObject({ regel: "organisation-wort" });
    expect(dispoRestErkennen("TD")).toMatchObject({ regel: "material-zusatz", kategorie: "material" });
    expect(dispoRestErkennen("Betra Antrag-Nr.: 454655")).toMatchObject({ regel: "betra", betra: true });
    expect(dispoRestErkennen("RE2250 19.01-27.01 STORNO")).toMatchObject({ art: "warnung", kritisch: true });
    expect(dispoRestErkennen("liogkas@gral-rail.de")).toMatchObject({ regel: "e-mail" });
  });
  it("« RINGO » n'est pas une règle de texte : c'est un nom que Proprietaire a nommé (⑮)", () => {
    expect(dispoRestErkennen("RINGO")).toBeNull();
  });
  it("dans un Kasten : un contact, le nom à gauche d'un numéro seul, la Betra dans son champ", () => {
    const w = lesen(({ titel, zeile, setze }) => {
      titel(3, 24, "Pforzheim Bf", "22:00-06:00", "Infrago A645599");
      zeile(3, 25, "SA", "Arvid Brachfeld", "Arvid Brachfeld");
      setze(SP(3) + 4, 31, " Marco Wahl  +49 6324 93678 - 22");
      zeile(3, 32, "", "Marwah Alqadhi", "01523-3361000");
      setze(SP(3), 33, "Betra Antrag-Nr.: 454655");
      setze(SP(3), 34, "G.011605238");
    });
    const D = kasten(w, "Pforzheim Bf").days[3];
    expect(D.z.kontakte).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "Marco Wahl", tel: "+49 6324 93678 - 22" }),
      expect.objectContaining({ name: "Marwah Alqadhi", tel: "01523-3361000" })]));
    expect(D.z.betra).toBe("Betra Antrag-Nr.: 454655");
    expect(D.z.hinweise.find((h) => h.text === "G.011605238")).toMatchObject({ kategorie: "organisation", klassifizierung: "vorgeschlagen" });
    expect(unbekannt(w)).toEqual([]);
  });
});

describe("⑧ la note juste au-dessus du premier titre d'un jour entre dans ce Kasten", () => {
  // 12.10!AE7 « NOCH ZU KLÄREN », deux lignes au-dessus de AE9 « Lohr Am Main ».
  const w = lesen(({ titel, zeile, setze }) => {
    setze(SP(5), 7, "NOCH ZU KLÄREN ");
    titel(5, 9, "Lohr Am Main", "21:00-07:45", "Infrago A639419");
    zeile(5, 10, "SA", "Arvid Brachfeld", "Arvid Brachfeld");
    setze(SP(5), 2, "loin du titre");
  });
  it("elle est une consigne du samedi de Lohr, et non une cellule « kein Kasten »", () => {
    expect(JSON.stringify(kasten(w, "Lohr Am Main").days[5].z.hinweise)).toContain("NOCH ZU KLÄREN");
    expect(zelle(w, "AE7")[0]).toMatchObject({ ziel: "feld", kasten: 0 });
  });
  it("une cellule à plus de trois lignes du titre ne se rattache à rien", () => {
    expect(zelle(w, "AE2")[0]).toMatchObject({ ziel: null, regel: "kein Kasten" });
  });
});

describe("⑨ une absence ne se lit pas à l'intérieur d'un Kasten", () => {
  // 19.01!A109 : « Treffpunkt ist am Montag 19.1.2026 22:00 Uhr am Haltepunkt in Zwingen ».
  const w = lesen(({ titel, zeile, setze }) => {
    setze(1, 3, "Mitarbeiter Abwesendheit");
    setze(1, 4, "Boris Mbatchou  06.10.2026  Bahnarzt");
    titel(0, 105, "Zwingen", "22:00-06:00", "Infrago A700002");
    zeile(0, 106, "SA", "Ringo Fischer", "Ringo Fischer");
    setze(1, 109, "Treffpunkt ist am Montag 19.1.2026 22:00 Uhr am Haltepunkt in Zwingen");
  });
  it("l'absence du haut reste une absence, la phrase du Kasten reste au Kasten", () => {
    expect(w.absenzen.map((a) => a.name)).toEqual(["Boris Mbatchou"]);
    expect(JSON.stringify(kasten(w, "Zwingen").days[0].z)).toContain("Treffpunkt ist am Montag");
  });
});

describe("⑩ les groupes de colonnes se lisent sur la ligne 1 : le vendredi écrit deux fois", () => {
  // 31.08.26-06.09.26 : Y1 et AE1 portent la même date (04.09), AA1 et AG1
  // disent « FR », AK1 est le samedi et AQ1 le dimanche.
  const SERIE = 46265;   // 31.08.2026
  const kopf = (setze) => {
    [0, 1, 2, 3, 4, 4, 5, 6].forEach((d, i) => { setze(1 + i * 6, 1, SERIE + d); setze(5 + i * 6, 1, "Gemeldet als"); });
  };
  const ws = blatt(({ titel, zeile }) => {
    titel(0, 31, "Lohr Am Main", "21:00 - 07:45", "Infrago A639419", 1 + 6 * 6);
    zeile(0, 32, "SA", "Arvid Brachfeld", "Arvid Brachfeld", 1 + 6 * 6);
    titel(0, 31, "Lohr Am Main", "21:00 - 07:45", "Infrago A639419", 1 + 7 * 6);
    zeile(0, 32, "SA", "Arvid Brachfeld", "Arvid Brachfeld", 1 + 7 * 6);
  }, kopf);
  it("dispoTagGruppen rend huit groupes, deux le vendredi, AK le samedi, AQ le dimanche", () => {
    expect(dispoTagGruppen(ws, new Date(2026, 7, 31))).toEqual([
      { b: 1, d: 0 }, { b: 7, d: 1 }, { b: 13, d: 2 }, { b: 19, d: 3 }, { b: 25, d: 4 }, { b: 31, d: 4 }, { b: 37, d: 5 }, { b: 43, d: 6 }]);
  });
  it("le Kasten de AK est au samedi, celui de AQ (jamais lu avant) au dimanche", () => {
    const N = "31.08.26-06.09.26";
    const w = dispoLesen({ SheetNames: [N], Sheets: { [N]: ws } }, { von: "2026-08-31", bis: "2026-09-06" }).wochen[0];
    const b = kasten(w, "Lohr Am Main");
    expect(b.titles[5]).toBe("Lohr Am Main");
    expect(b.titles[6]).toBe("Lohr Am Main");
    expect(leute(b, 6)[0]).toMatchObject({ funktion: "SA", gemeldet: "Arvid Brachfeld" });
  });
  it("sans en-tête (les fixtures, l'onglet du 02.03), la grille mesurée reste", () => {
    expect(dispoTagGruppen({}, new Date(2026, 2, 2)).map((g) => g.b)).toEqual([1, 7, 13, 19, 25, 31, 37]);
  });
});

describe("⑪ l'écran lit avec `cellDates: true` : l'heure et la date ne disparaissent plus", () => {
  // 05.10!E30 : 0,875 pour le script, un objet Date (« 21:00 ») pour l'écran.
  // 25.05!C28 : « 28-May », une date dans une cellule de contenu.
  const w = lesen(({ titel, setze }) => {
    titel(0, 30, "Bf Offenbach (Main) Hbf", new Date(Date.UTC(1899, 11, 31, 21, 0)), "Infrago A757260");
    setze(SP(0) + 2, 33, new Date(Date.UTC(2026, 4, 28)));
  });
  it("l'heure de l'écran est « 21:00 », comme celle du script", () => {
    expect(kasten(w, "Bf Offenbach (Main) Hbf").days[0].uhrzeit).toBe("21:00");
  });
  it("la date se garde en « 28.05.2026 »", () => {
    expect(zelle(w, "C33")[0].wert).toBe("28.05.2026");
  });
});

describe("⑫ un réimport sur la semaine écrite ne double plus personne", () => {
  // Mesuré en rejouant l'écran sur la semaine écrite à 23 h 28 : 145
  // personnes devenaient 279, parce que la maison garde « 150 SA » et le
  // classeur rend « SA ».
  const w = lesen(({ titel, zeile, setze }) => {
    titel(0, 51, "Lohr Am Main", "21:00 - 07:45", "Infrago A639419");
    zeile(0, 52, "SA ( KOORDINATOR )", "Mitarbeiter X", "Mitarbeiter X");
    zeile(0, 53, "SIPO", "Mustafa Al Baroodi", "Mustafa Al Baroodi");
    setze(SP(0), 54, "SAP : 133733589");
    zeile(0, 55, "Treffpunkt", "", "RE2672");
  });
  const geschrieben = unpackWeek(packWeek(unpackWeek(packWeek(w.week))));
  const wieder = dispoZusammenfuehren(geschrieben, JSON.parse(JSON.stringify(w.week)));
  it("les personnes restent deux", () => {
    expect(leute(wieder.blocks[0], 0)).toHaveLength(2);
  });
  it("SAP et Rechnungs-Nr. passent la fusion sur une semaine qui ne les portait pas", () => {
    const leer = JSON.parse(JSON.stringify(geschrieben));
    leer.blocks[0].rechnr = "";
    leer.blocks[0].days[0].sap = "";
    const f = dispoZusammenfuehren(leer, JSON.parse(JSON.stringify(w.week)));
    expect(f.blocks[0].rechnr).toBe("RE2672");
    expect(f.blocks[0].days[0].sap).toBe("133733589");
  });
});

describe("⑬ ce qui ressemblait à du matériel et n'en est pas", () => {
  it("« 4h20 - » (30.03!E26) est une heure, « 516B0191 / 133170896 / 501325751 » des numéros", () => {
    expect(dispoMengeTeilen("4h20 - ")).toBeNull();
    expect(dispoMengeTeilen(" 516B0191 / 133170896 / 501325751")).toBeNull();
  });
  it("le matériel mesuré reste du matériel", () => {
    expect(dispoMengeTeilen("4 X Sh2 Scheiben")).toMatchObject({ menge: "4", name: "Sh2 Scheiben" });
    expect(dispoMengeTeilen("4TD")).toMatchObject({ menge: "4", name: "TD" });
  });
});

describe("⑭ l'invariant des comptes tient toujours", () => {
  const w = lesen(({ titel, zeile }) => {
    titel(0, 29, "Kaiserslautern", "07:00-19:00", "FWD A613779");
    zeile(0, 30, "SIPO 1", "Yasar Yaman", "Sverre Morgental");
    zeile(0, 33, "Treffpunkt: 07:00", "", "RE2194");
  });
  it("gelesen = zugeordnet + struktur + ohneZiel", () => {
    const s = w.statistik;
    expect(s.gelesen).toBe(s.zugeordnet + s.struktur + s.ohneZiel);
  });
});

describe("⑮ Wortlaut 463 ③ : « RINGO » est Ringo Fischer", () => {
  // 05.10!G30 : « RINGO », seul dans la colonne fonction du mardi de « Bf
  // Einsiedlerhof » (titre G29). Proprietaire : « oui ».
  const w = lesen(({ titel, setze }) => {
    titel(1, 29, "Bf Einsiedlerhof", "BETRA", "Infrago A748651");
    setze(SP(1), 30, "RINGO");
  });
  const b = kasten(w, "Bf Einsiedlerhof");
  it("la personne entre, gemeldet et abgerechnet, sans fonction inventée", () => {
    expect(leute(b, 1)).toEqual([expect.objectContaining({ funktion: "", gemeldet: "Ringo Fischer", abgerechnet: "Ringo Fischer" })]);
  });
  it("le mot d'origine reste écrit, et plus rien n'est inconnu", () => {
    expect(JSON.stringify(b.days[1].z.bemerkungen)).toContain("RINGO: Ringo Fischer");
    expect(unbekannt(w)).toEqual([]);
  });
  it("un autre mot seul n'est jamais pris pour un nom", () => {
    const w2 = lesen(({ titel, setze }) => { titel(1, 29, "Bf Einsiedlerhof", "BETRA", ""); setze(SP(1), 30, "PAUL"); });
    expect(leute(kasten(w2, "Bf Einsiedlerhof"), 1)).toEqual([]);
  });
});

describe("⑯ Wortlaut 466 et 467 : « Helfer ATWS » est Arbeiter, hors du Leistungsnachweis, compté en paie", () => {
  // Proprietaire : « je crois  que Helfer atws = arbeiter », puis « dans le
  // leistungsnachweis arbeiter ne remonte pas...mais ca monte au lohn... ».
  // La ligne importée passe par l'aller-retour de la maison (packWeek,
  // unpackWeek), puis par les deux portes : `lnwZeile` (lnw.js, clause 410 ④,
  // codes 200 et 225 hors du papier) et `rateFor` (lohn.js, le taux par code).
  const w = lesen(({ titel, zeile }) => {
    titel(0, 159, "Ashaffenburg", "22:00-05:00", "FWD A663705");
    zeile(0, 164, "Atws Helfer", "Mitarbeiter X", "Mitarbeiter X");
  });
  const gelesen = unpackWeek(packWeek(w.week));
  const p = leute(kasten({ week: gelesen }, "Ashaffenburg"), 0)[0];
  it("la ligne importée porte le code 200", () => {
    expect(funktionsCode(p.funktion)).toBe("200");
  });
  it("elle n'entre pas dans la préparation du Leistungsnachweis, et ne bloque rien", () => {
    const r = lnwZeile({ id: "e-1", sid: "s-1", datum: "2026-02-02", name: p.abgerechnet, funktion: p.funktion,
      von: "22:00", bis: "05:00", status: "" }, { kunde: { name: "FWD", lnwTyp: "fwd", rollenCodes: null } });
    expect(r.zeile.aufnehmen).toBe(false);
    expect(r.blockiert).toBe(false);
  });
  it("elle entre au compte de la paie : le taux du Mitarbeiter pour ce code n'est pas nul", () => {
    const sd = { loehne: { "ma-1": { std: 15 } } };
    expect(rateFor(sd, "ma-1", p.funktion, "2026-02-02")).toBeGreaterThanOrEqual(15);
  });
});
