// ============================================================
//  21.10.2026 · WORTLAUT 552 — CE QUE LA SCHICHT DIT AU MITARBEITER.
//
//  Proprietaire, mot pour mot : « dans l info du schicht que le mitarbeiter
//  recoit dans son app ..tu dois ajouter le materiel planifier pour le
//  baustelle. ce n est que le Sakra , le SAS , et le Büp qui recoit tout les
//  infos avec les ansprechpartner et tout les autres infos. mais tout les
//  autres fonctions ne recois que sa fonctions dans le baustelle avec juste
//  les noms des collegues ( et leur fnction) biensur en signifiant tjrs qui
//  est le sakra, treffpunkt et materiel du schicht. chaque schichtdoit tjrs
//  souligner qui a la voiture. la fonction 200 Arb tu la remplace par 200
//  Helfer.. et lorsqu on veut planifier et qu on choisi un nom qui n est pas
//  zugeordnet a la fonction la couleur du nom doit etre Violet ».
//
//  Ce banc tient les six exigences, une par une, sur les vraies portes :
//  `volleSchichtInfo` (qui reçoit tout), `schichtModell` (le seul fabricant
//  du texte, de l'image et de la carte de l'app), le catalogue des
//  fonctions, et `fremdEingeplant` (la marque violette).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { volleSchichtInfo, VOLLE_SCHICHT_CODES, funktionsLabel, normFunktion, funktionKurz, FRUEHERE_KUERZEL, funktionsCode, abrechnungsCode } from "../funktionen.js";
import { schichtModell, planModell, planNachricht, fahrzeugText, teamText, materialText } from "../planNachricht.js";
import { planStatusSetzen } from "../nachweis.js";
import { rateFor } from "../lohn.js";
import { HELFER_CODES } from "../lnw.js";
import { normFin, kostenmodellRechnen } from "../geld.js";
import { sollAbgleich, sollNormalisieren } from "../sollBesetzung.js";
import { schichtDifferenz } from "../../modules/durchfuehrung/differenz.js";
import { kartenRubriken } from "../planBild.js";
import { psaFor, safeFor } from "../psa.js";
import { emptyBlock, weekEinsaetze, buildICS, gleicherFingerprint, schnappschuss, fingerprint, setBestaetigungsTor } from "../woche.js";
import { funktionsSchluessel } from "../funktionen.js";
import { bestaetigungErneutNoetig } from "../../modules/bestaetigung/versionierung.js";
import { wochenStatus, sKey, wKey } from "../../modules/bestaetigung/logic.js";
import { fremdEingeplant, eintragDerZelle } from "../../modules/einsatzsteuerung/namenKern.js";
import { namenEintraege } from "../../modules/einsatzsteuerung/namen.js";
import { scheinSiglenNachziehen, pruefungsscheinNameVon } from "../../modules/verwaltung/repository.js";
import { FUNKTION_SCHEIN } from "../planungsAssistent.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const MO = 0;
const SD = { mitarbeiter: [
  { id: "m1", name: "Ida Sipo", tel: "49111", funktionen: ["100 SI"] },
  { id: "m2", name: "Sam Sakra", tel: "49222", funktionen: ["150 SA"] },
  { id: "m3", name: "Hugo Helfer", tel: "49333", funktionen: ["200 ARB"] },
  { id: "m4", name: "Sara Schalt", tel: "49444", funktionen: ["300 SAS"] },
  { id: "m5", name: "Bea Buep", tel: "49555" },
] };
const zelle = (funktion, name, auto = "") => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion, gemeldet: name, abgerechnet: "", auto };
  return { perDay };
};
function woche({ autoHugo = "X", mat = true } = {}) {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, 50667 Köln";
  b.titles[MO] = "P-552";
  b.days[MO] = { ...b.days[MO], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-552",
    tp: "Parkplatz Nord", ap: "Herr Bauleiter 0170 1234567",
    z: { kontakte: [{ art: "bauueberwacher", name: "Frau Aufsicht", tel: "0171 7654321" }],
      betra: "Betra 12/26", sipla: "SiPla 4", artDerArbeit: "Schienenwechsel",
      bemerkungen: [{ text: "Schlüssel beim Pförtner" }] } };
  b.pers = [zelle("100 SI", "Ida Sipo"), zelle("150 SA", "Sam Sakra"), zelle("200 ARB", "Hugo Helfer", autoHugo),
    zelle("300 SAS", "Sara Schalt"), zelle("325 BÜP", "Bea Buep")];
  b.mat = mat ? [{ tag: MO, name: "Warnkegel", menge: 3, standort: "LKW 7" }] : [];
  return { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
const HINWEISE = { "0_0": "Warnweste Pflicht" };
const modellFuer = (name, w = woche()) => {
  const eins = weekEinsaetze(w);
  const e = eins.find((x) => x.name === name);
  return schichtModell(e, { week: w, eins, name, sd: SD, wi: 0, hinweise: HINWEISE });
};

describe("Wortlaut 552 ② · seuls le Sakra, le SAS et le BÜP reçoivent tout", () => {
  it("les quatre codes, et pas un de plus", () => {
    expect([...VOLLE_SCHICHT_CODES]).toEqual(["150", "175", "300", "325"]);
    for (const f of ["150 SA", "175 SA W", "300 SAS", "325 BÜP", "SAKRA", "BÜP"]) expect(volleSchichtInfo(f), f).toBe(true);
    for (const f of ["100 SI", "200 HELFER", "250 BAE", "350 HBÜP", "375 HIB", "400 ATWS BED", "", "Quatsch"])
      expect(volleSchichtInfo(f), f).toBe(false);
  });
  it("une paire compte par ses deux moitiés, une combinaison par ses deux fonctions", () => {
    expect(volleSchichtInfo("250 BAE", "150 SA")).toBe(true);
    expect(volleSchichtInfo("150 SA / 250 BAE")).toBe(true);
    expect(volleSchichtInfo("302 SAS/BAE")).toBe(true);
    expect(volleSchichtInfo("200 HELFER", "250 BAE")).toBe(false);
  });
});

describe("Wortlaut 552 ③ · la Schicht courte : fonction, équipe par nom et fonction, Sakra, Treffpunkt, matériel", () => {
  const m = modellFuer("Ida Sipo");
  it("le SI ne reçoit ni client, ni adresse, ni Ansprechpartner, ni Zusatz, ni Hinweis", () => {
    expect(m.voll).toBe(false);
    expect([m.kunde, m.anr, m.addr, m.ap, m.betra, m.sipla, m.artDerArbeit, m.unterlagen, m.hinweis]).toEqual(["", "", "", "", "", "", "", "", ""]);
    expect(m.kontakte).toEqual([]);
    expect(m.bemerkungen).toEqual([]);
    expect(m.einweisung).toBeNull();
  });
  it("…mais il reçoit sa fonction, le Treffpunkt, le Sakra et le matériel", () => {
    expect(m.funktion).toBe("100 SI");
    expect(m.treffpunkt).toBe("Parkplatz Nord");
    expect(m.route, "la route mène au Treffpunkt").toBeTruthy();
    expect(m.sakra).toMatchObject({ du: false, name: "Sam Sakra" });
    expect(m.material).toEqual([{ name: "Warnkegel", menge: 3, einheit: "", tagesStatus: "", standort: "LKW 7" }]);
  });
  it("l'équipe : des noms et des fonctions, le Sakra et le conducteur marqués, aucun numéro de collègue", () => {
    expect(m.team.map((p) => [p.name, p.funktion, p.sakra, p.auto])).toEqual([
      ["Sam Sakra", "150 SA", true, false], ["Hugo Helfer", "200 HELFER", false, true],
      ["Sara Schalt", "300 SAS", false, false], ["Bea Buep", "325 BÜP", false, false]]);
    expect(m.team.every((p) => p.tel === "")).toBe(true);
    expect(m.fahrzeug).toEqual({ du: false, mit: [{ name: "Hugo Helfer", tel: "" }], keins: false });
  });
  it("DÉCISION : le numéro du Sakra reste chez tous, c'est lui qu'on joint sur le chantier", () => {
    expect(m.sakra.tel).toBe("49222");
  });
  it("le texte WhatsApp du SI le dit pareil, sans un numéro de collègue", () => {
    const w = woche();
    const text = planNachricht("Ida Sipo", w, weekEinsaetze(w), 0, HINWEISE, SD);
    expect(text).toContain("🏗 P-552 — 100 SI");
    expect(text).toContain("📍 Treffpunkt: Parkplatz Nord");
    expect(text).toContain("⭐ Sakra: Sam Sakra (+49222)\n");
    expect(text).toContain("👥 Team: Sam Sakra ⭐ (150 SA), Hugo Helfer 🚗 (200 HELFER), Sara Schalt (300 SAS), Bea Buep (325 BÜP)");
    expect(text).toContain("🚗 Fahrgemeinschaft: mit Hugo Helfer\n");
    expect(text).toContain("🧰 Material: Warnkegel ×3 (LKW 7)");
    for (const weg of ["Ansprechpartner", "DB Netz", "A-552", "Bahnhofstr", "Betra", "SiPla", "Bauüberwacher", "Warnweste", "Schlüssel",
      "+49111", "+49333", "+49444", "+49555"])
      expect(text, weg).not.toContain(weg);
  });
  it("l'image du SI suit le même modèle", () => {
    const tout = kartenRubriken(m, (s) => s).flatMap((r) => r.zeilen.map((z) => z.text)).join("\n");
    expect(tout).toContain("Material: Warnkegel ×3 (LKW 7)");
    expect(tout).toContain("Fahrgemeinschaft: Hugo Helfer");
    expect(tout).not.toContain("Ansprechpartner");
    expect(tout).not.toContain("Herr Bauleiter");
  });
});

describe("Wortlaut 552 ② · le Sakra, le SAS et le BÜP reçoivent tout", () => {
  for (const name of ["Sam Sakra", "Sara Schalt", "Bea Buep"]) {
    it(name + " reçoit client, adresse, Ansprechpartner, contacts, Betra, SiPla, Hinweis et numéros", () => {
      const m = modellFuer(name);
      expect(m.voll).toBe(true);
      expect(m.kunde).toBe("DB Netz");
      expect(m.anr).toBe("A-552");
      expect(m.addr).toBe("Bahnhofstr. 1, 50667 Köln");
      expect(m.ap).toBe("Herr Bauleiter 0170 1234567");
      expect(m.kontakte.map((k) => k.name)).toEqual(["Frau Aufsicht"]);
      expect([m.betra, m.sipla, m.artDerArbeit, m.hinweis]).toEqual(["Betra 12/26", "SiPla 4", "Schienenwechsel", "Warnweste Pflicht"]);
      expect(m.bemerkungen).toEqual(["Schlüssel beim Pförtner"]);
      expect(m.material.length).toBe(1);
      expect(m.team.find((p) => p.name === "Ida Sipo").tel).toBe("49111");
    });
  }
});

describe("Wortlaut 552 ④ · chaque Schicht dit toujours qui a la voiture", () => {
  it("celui qui conduit le lit, et lit aussi les autres voitures du jour", () => {
    const w = woche();
    w.blocks[0].pers[1].perDay[MO].auto = "X";
    const eins = weekEinsaetze(w);
    const e = eins.find((x) => x.name === "Sam Sakra");
    const m = schichtModell(e, { week: w, eins, name: "Sam Sakra", sd: SD, wi: 0, hinweise: {} });
    expect(m.fahrzeug).toEqual({ du: true, mit: [{ name: "Hugo Helfer", tel: "49333" }], keins: false });
    expect(fahrzeugText(m.fahrzeug, (s) => s)).toBe("🚗 Fahrzeug: Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren · mit Auto: Hugo Helfer (+49333)");
  });
  it("sans personne en voiture, la ligne est là et le dit", () => {
    const m = modellFuer("Ida Sipo", woche({ autoHugo: "" }));
    expect(m.fahrzeug).toEqual({ du: false, mit: [], keins: true });
    const w = woche({ autoHugo: "" });
    expect(planNachricht("Ida Sipo", w, weekEinsaetze(w), 0, {}, SD)).toContain("🚗 Ohne Fahrzeug");
    expect(kartenRubriken(m, (s) => s).find((r) => r.titel === "Fahrzeug").zeilen[0].text).toBe("Fahrzeug: Ohne Fahrzeug");
  });
  it("deux lignes du même homme le même jour : une présence, la voiture et le droit à tout se lisent sur les deux", () => {
    // Vu à l'écran le 21.10 (démo, Mannheim Rbf) : la carte « 200 HELFER »
    // disait « Ohne Fahrzeug » à l'homme qui conduisait sous « 300 SAS ».
    const w = woche({ autoHugo: "" });
    w.blocks[0].pers.push(zelle("300 SAS", "Hugo Helfer", "X"));
    const eins = weekEinsaetze(w);
    const alsHelfer = eins.find((x) => x.name === "Hugo Helfer" && x.funktion === "200 HELFER");
    const m = schichtModell(alsHelfer, { week: w, eins, name: "Hugo Helfer", sd: SD, wi: 0, hinweise: {} });
    expect(m.fahrzeug.du).toBe(true);
    expect(m.voll, "il tient le SAS ce jour-là").toBe(true);
    expect(m.ap).toBe("Herr Bauleiter 0170 1234567");
    expect(m.team.map((p) => p.name), "et il ne se lit pas dans son équipe").not.toContain("Hugo Helfer");
  });
  it("le coéquipier en voiture porte sa marque dans l'équipe", () => {
    expect(teamText({ name: "Hugo Helfer", funktion: "200 HELFER", auto: true })).toBe("Hugo Helfer 🚗 (200 HELFER)");
    expect(teamText({ name: "Sam Sakra", funktion: "150 SA", zweitfunktion: "250 BAE", sakra: true, tel: "49222" }))
      .toBe("Sam Sakra ⭐ (150 SA / 250 BAE · +49222)");
  });
});

describe("Wortlaut 552 ① · le matériel planifié entre dans la carte de l'app", () => {
  const APP = quelle();
  const KARTE = fs.readFileSync(new URL("../../components/MaSchichtInfo.jsx", import.meta.url), "utf8");
  it("la carte de l'onglet Plan lit le MÊME modèle que le texte et l'image", () => {
    expect(APP).toContain("const sm=schichtModell(e,{week,eins:all,name,sd:data.stammdaten,wi,hinweise,wochen:data.weeks});");
    expect(APP).toContain("<MaSchichtInfo m={sm} tt={tt}/>");
    expect(APP, "l'Ansprechpartner de la carte vient du modèle").toContain("{sm.ap&&<div className=\"mc-line\">");
    expect(APP, "le Hinweis de la Dispo : Sakra, SAS, BÜP").toContain("{sm.voll&&hw&&<div className=\"mc-hinweis\">");
  });
  it("la carte peint l'équipe, la voiture (toujours) et le matériel", () => {
    expect(KARTE).toContain("data-anker=\"ma-schicht-team\"");
    expect(KARTE).toContain("data-anker=\"ma-schicht-fahrzeug\"");
    expect(KARTE).toContain("data-anker=\"ma-schicht-material\"");
    expect(KARTE).toMatch(/className=\{"autochip mc-fahrzeug"/);
  });
  it("le plan de la semaine porte le même modèle, jour par jour", () => {
    const w = woche();
    const P = planModell("Ida Sipo", w, weekEinsaetze(w), 0, HINWEISE, SD);
    // Seule la date du jour vient de l'appelant (le texte l'écrit, la carte non).
    expect(P.tage[0].einsaetze[0]).toEqual({ ...modellFuer("Ida Sipo"), datum: "26.10." });
  });
});

describe("Wortlaut 552 ② · le calendrier (.ics) de l'app suit la même règle", () => {
  const W = woche();
  W.blocks[0].days[MO].uhrzeit = "07:00-15:00";
  const data = { weeks: [W], stammdaten: SD };
  const lese = (name) => buildICS(name, data, HINWEISE);
  it("le SI : fonction et Treffpunkt, ni Ansprechpartner, ni client, ni Hinweis", () => {
    const ics = lese("Ida Sipo");
    expect(ics).toContain("Funktion: 100 SI");
    expect(ics).toContain("Treffpunkt: Parkplatz Nord");
    for (const weg of ["Ansprechpartner", "Kunde:", "DB Netz", "HINWEIS"]) expect(ics, weg).not.toContain(weg);
  });
  it("le SAS : tout", () => {
    const ics = lese("Sara Schalt");
    for (const da of ["Ansprechpartner: Herr Bauleiter", "Kunde: DB Netz · A-Nr. A-552", "HINWEIS: Warnweste Pflicht"]) expect(ics, da).toContain(da);
  });
});

describe("Wortlaut 552 ⑤ · la fonction 200 s'appelle HELFER", () => {
  it("le code ne bouge pas, le sigle change, l'ancien reste lu", () => {
    expect(funktionsLabel("200")).toBe("200 HELFER");
    for (const alt of ["200 ARB", "ARB", "ARBEITER", "Helfer", "200"]) expect(normFunktion(alt), alt).toBe("200 HELFER");
    expect(FRUEHERE_KUERZEL["200"]).toEqual(["ARB"]);
    expect(funktionKurz("200 ARB", "250 BE")).toBe("HELFER/BAE");
    expect(normFunktion("225 ARB W"), "le 225 n'est pas nommé par la dictée").toBe("225 ARB W");
  });
  it("la PSA et les consignes suivent le sigle", () => {
    expect(psaFor({}, "200 ARB")).toContain("Gehörschutz");
    expect(safeFor({}, "200 HELFER")).toContain("Werkzeuge sichern");
  });
  it("le Prüfungsschein semé sous l'ancien nom prend le nouveau, par la porte de BE → BAE", () => {
    const alt = { id: "t200", name: "Prüfungsschein 200 ARB Arbeiter", kategorie: "pruefung", voraussetzungFuerFunktionen: ["200", "225"] };
    const { dokumentTypen, umbenannt } = scheinSiglenNachziehen([alt]);
    expect(pruefungsscheinNameVon("200")).toBe("Prüfungsschein 200 HELFER Helfer");
    expect(dokumentTypen[0]).toEqual({ ...alt, name: "Prüfungsschein 200 HELFER Helfer" });
    expect(umbenannt).toEqual([{ id: "t200", vorher: "Prüfungsschein 200 ARB Arbeiter", nachher: "Prüfungsschein 200 HELFER Helfer" }]);
    expect(scheinSiglenNachziehen(dokumentTypen).umbenannt, "idempotent").toEqual([]);
  });
  it("le papier renommé couvre toujours le 200 et le 225 qu'il absorbe", () => {
    const papier = "PRÜFUNGSSCHEIN 200 HELFER HELFER";
    for (const code of ["200", "225"]) expect(FUNKTION_SCHEIN[code].some((w) => papier.includes(w)), code).toBe(true);
  });
});

describe("21.10 · « le statut du materiel ... si c est vorhalten usw ... et aussi le einheit »", () => {
  const DI = 1, MI = 2;
  // Une semaine où le Warnkegel reste du lundi au mercredi, en Stück, et où
  // un ATWS de 4 Box ne vient que le mardi.
  function wocheMitMaterial({ status = null } = {}) {
    const w = woche();
    const b = w.blocks[0];
    for (const d of [DI, MI]) {
      b.titles[d] = "P-552";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", tp: "Parkplatz Nord" };
      b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Ida Sipo", abgerechnet: "", auto: "" };
    }
    b.mat = [MO, DI, MI].map((d) => ({ tag: d, name: "Warnkegel", menge: 3, einheit: "Stück", standort: "LKW 7" }))
      .concat([{ tag: DI, name: "ATWS", menge: 1, boxen: 4, standort: "BÜ km 4,2" }]);
    if (status) b.nachweis = planStatusSetzen(null, "warnkegel", "2026-10-27", status);
    return w;
  }
  const amTag = (w, tag, wochen) => {
    const eins = weekEinsaetze(w);
    const e = eins.find((x) => x.name === "Ida Sipo" && x.tag === tag);
    return schichtModell(e, { week: w, eins, name: "Ida Sipo", sd: SD, wi: 0, hinweise: {}, wochen }).material;
  };
  it("le statut se déduit sur les semaines du chantier, comme au Schicht-Detail : Aufbau, Vorhaltung, Abbau", () => {
    const w = wocheMitMaterial();
    expect(amTag(w, MO, [w])[0].tagesStatus).toBe("Aufbau");
    expect(amTag(w, DI, [w])[0].tagesStatus).toBe("Vorhaltung");
    expect(amTag(w, MI, [w])[0].tagesStatus).toBe("Abbau");
    expect(amTag(w, DI, [w])[1].tagesStatus, "un seul jour : posé et repris").toBe("Aufbau und Abbau");
  });
  it("le statut POSÉ par l'Einsatzleitung pour le jour prime sur la déduction", () => {
    const w = wocheMitMaterial({ status: "Abbau" });
    expect(amTag(w, DI, [w])[0].tagesStatus).toBe("Abbau");
  });
  it("sans les semaines du chantier, seul le statut posé se dit : jamais un Aufbau inventé", () => {
    expect(amTag(wocheMitMaterial(), MO, null)[0].tagesStatus).toBe("");
    expect(amTag(wocheMitMaterial({ status: "Vorhaltung" }), DI, null)[0].tagesStatus).toBe("Vorhaltung");
  });
  it("la ligne dit l'unité, les Box de l'ATWS et le statut, au texte, à l'image et dans l'app", () => {
    const w = wocheMitMaterial();
    const [kegel, atws] = amTag(w, DI, [w]);
    expect(materialText(kegel)).toBe("Warnkegel 3 Stück, Vorhaltung (LKW 7)");
    expect(materialText(atws)).toBe("ATWS ×1 · 4 Box, Aufbau und Abbau (BÜ km 4,2)");
    const text = planNachricht("Ida Sipo", w, weekEinsaetze(w), 0, {}, SD, { wochen: [w] });
    expect(text).toContain("🧰 Material: Warnkegel 3 Stück, Vorhaltung (LKW 7); ATWS ×1 · 4 Box, Aufbau und Abbau (BÜ km 4,2)");
    const P = planModell("Ida Sipo", w, weekEinsaetze(w), 0, {}, SD, { wochen: [w] });
    const bild = kartenRubriken(P.tage.find((t) => t.tag === DI).einsaetze[0], (s) => s)
      .find((r) => r.titel === "Material").zeilen.map((z) => z.text);
    expect(bild).toEqual(["Material: Warnkegel 3 Stück, Vorhaltung (LKW 7)", "ATWS ×1 · 4 Box, Aufbau und Abbau (BÜ km 4,2)"]);
    const KARTE = fs.readFileSync(new URL("../../components/MaSchichtInfo.jsx", import.meta.url), "utf8");
    expect(KARTE).toContain("materialText(mm, tt)");
  });
  it("la carte de l'app, le texte et la relance reçoivent les semaines du chantier", () => {
    const APP = quelle();
    expect(APP).toContain("schichtModell(e,{week,eins:all,name,sd:data.stammdaten,wi,hinweise,wochen:data.weeks})");
    expect(APP).toContain("planNachrichtenAlle(week,eins,wi,hinweise,data.stammdaten,data.weeks)");
    expect((APP.match(/wochen:data\.weeks/g) || []).length).toBe(5);   // Z5 23.12 : + l'envoi du plan au remplaçant (ErsatzKetteHost senden)
    const BOARD = fs.readFileSync(new URL("../../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");
    expect(BOARD).toContain("wochen: (data && data.weeks) || null");
  });
});

describe("21.10 · « regarde la répercussion de tout ces changement dans tout l app » : Lohn, Finanzen, Soll, Durchführung", () => {
  it("Lohn : le Helfer est payé — barème encore clé « 200 ARB », code 200 au Nachweis", () => {
    const sd = { loehne: { m1: { "200 ARB": 18 } } };
    expect(rateFor(sd, "m1", "200 HELFER")).toBe(18);
    expect(abrechnungsCode("200 HELFER")).toBe("200");
  });
  it("Leistungsnachweis : le Helfer n'y entre toujours pas (déjà pauschal dans la Bestellung)", () => {
    expect(HELFER_CODES).toContain(funktionsCode("200 HELFER"));
    expect(HELFER_CODES).toContain(funktionsCode("200 ARB"));
  });
  it("Finanzen : une Pauschale enregistrée « 200 ARB » s'applique aux Schichten « 200 HELFER »", () => {
    const F = normFin({ kostenmodell: [{ id: "k1", kat: "PSA/Kleidung", funktion: "200 ARB", betrag: 10, einheit: "tag" }],
      ausgaben: [{ id: "a1", typ: "Ausrüstung/PSA", funktion: "250 BE", betrag: 5 }] });
    expect(F.kostenmodell[0].funktion).toBe("200 HELFER");
    expect(F.ausgaben[0].funktion, "le renommage du 07.10 aussi").toBe("250 BAE");
    const pe = [{ id: "e1", name: "Hugo", funktion: "200 HELFER", net: 480, auto: false, wirk: { fuel: false } }];
    expect(kostenmodellRechnen(F, pe, "monat").zeilen.map((z) => z.soll)).toEqual([10]);
    expect(normFin({ kostenmodell: [{ id: "k2", funktion: "Eigenes Ding" }] }).kostenmodell[0].funktion,
      "une écriture inconnue garde son texte").toBe("Eigenes Ding");
  });
  it("Sollbesetzung : « 1 × 200 ARB » est rempli par un 200 HELFER, la Schicht n'est pas incomplète", () => {
    const zelle = (funktion) => ({ perDay: [{ funktion, gemeldet: "Hugo", abgerechnet: "" }] });
    expect(sollAbgleich({ soll: [{ funktion: "200 ARB", anzahl: 1 }], pers: [zelle("200 HELFER")] }, 0)).toEqual([]);
    expect(sollAbgleich({ soll: [{ funktion: "250 BE", anzahl: 1 }], pers: [zelle("250 BAE")] }, 0)).toEqual([]);
    expect(sollAbgleich({ soll: [{ funktion: "200 ARB", anzahl: 2 }], pers: [zelle("200 HELFER")] }, 0)
      .map((x) => [x.funktion, x.fehlt]), "un vrai manque reste nommé").toEqual([["200 HELFER", 1]]);
    expect(sollNormalisieren([{ funktion: "200 ARB", anzahl: 1 }, { funktion: "200 HELFER", anzahl: 1 }]))
      .toEqual([{ funktion: "200 HELFER", anzahl: 2 }]);
  });
  it("Durchführung : un réel saisi « 200 ARB » n'est pas un changement de fonction face au plan « 200 HELFER »", () => {
    const plan = { personen: [{ name: "Hugo", funktion: "200 HELFER" }] };
    const arten = (ist) => schichtDifferenz({ plan, ist: { personen: [{ name: "Hugo", ...ist }] } }).unterschiede.map((u) => u.art);
    expect(arten({ funktion: "200 ARB" })).not.toContain("funktion");
    expect(arten({ funktion: "325 BÜP" }), "un vrai changement reste dit").toContain("funktion");
  });
});

describe("21.10 · « tt ce qui AVAI ETE BESTÄTIGT DOIS RESTER BESTÄTIGT » malgré ARB → HELFER", () => {
  const alt = { d: "2026-10-26", u: "07:00-15:00", b: "P-552", t: "Parkplatz Nord" };
  it("un sigle renommé n'est pas un changement : même code, même Schicht", () => {
    expect(funktionsSchluessel("200 ARB")).toBe("200");
    expect(funktionsSchluessel("200 HELFER")).toBe("200");
    expect(funktionsSchluessel("ARBEITER")).toBe("200");
    expect(funktionsSchluessel("250 BE"), "le renommage du 07.10 aussi").toBe(funktionsSchluessel("250 BAE"));
    expect(funktionsSchluessel("ATWS B")).toBe(funktionsSchluessel("400 ATWS BED"));
    expect(funktionsSchluessel("Quatsch  X"), "sans code : le texte plié, comme avant").toBe("quatsch x");
    expect(gleicherFingerprint("2026-10-26|07:00-15:00|P-552|Parkplatz Nord|200 ARB",
      "2026-10-26|07:00-15:00|P-552|Parkplatz Nord|200 HELFER")).toBe(true);
    expect(bestaetigungErneutNoetig({ alt: { ...alt, f: "200 ARB" }, neu: { ...alt, f: "200 HELFER" } }).noetig).toBe(false);
  });
  it("un VRAI changement de fonction redemande toujours la confirmation", () => {
    expect(gleicherFingerprint("2026-10-26|07:00-15:00|P-552|Parkplatz Nord|100 SI",
      "2026-10-26|07:00-15:00|P-552|Parkplatz Nord|325 BÜP")).toBe(false);
    expect(bestaetigungErneutNoetig({ alt: { ...alt, f: "200 ARB" }, neu: { ...alt, f: "325 BÜP" } }).noetig).toBe(true);
  });
  it("la porte : confirmée sous « 200 ARB », la Schicht reste bestätigt et ses heures comptent", () => {
    const w = woche();
    setBestaetigungsTor(null);
    const e = weekEinsaetze(w).find((x) => x.name === "Hugo Helfer");
    expect(e.funktion, "le plan lit déjà le nouveau sigle").toBe("200 HELFER");
    // L'empreinte telle qu'elle a été enregistrée AVANT ce matin.
    const snap = { ...schnappschuss(e, w.monday), f: "200 ARB" };
    const conf2 = { [wKey(w.tag, "Hugo Helfer")]: { ts: "2026-10-20T08:00:00Z", schichten: {
      [sKey(e)]: { st: "bestaetigt", ts: "2026-10-20T08:00:00Z", quelle: "app", v: fingerprint(snap), snap } } } };
    try {
      setBestaetigungsTor({ conf: {}, conf2 });
      const e2 = weekEinsaetze(w).find((x) => x.name === "Hugo Helfer");
      expect(e2.wirk.zaehlt, "ses heures comptent").toBe(true);
      expect(e2.unbestaetigt, "aucune confirmation n'est redemandée").toBeFalsy();
      expect(wochenStatus(w, {}, conf2).get(e2.id).st).toBe("bestaetigt");
    } finally { setBestaetigungsTor(null); }
  });
});

describe("Wortlaut 552 ⑥ · le nom planifié hors de sa fonction se peint en violet", () => {
  const sd = { mitarbeiter: [
    { id: "a", name: "Ida Sipo", funktionen: ["100 SI"] },
    { id: "b", name: "Neu Ling" },
    { id: "c", name: "Sam Sakra", funktionen: ["150 SA"] },
  ] };
  it("sur la fonction de la ligne : d'autres fonctions ou pas encore classé, c'est violet", () => {
    const e = namenEintraege(sd, { funktion: "150 SA" });
    expect(fremdEingeplant(e, "Ida Sipo")).toBe(true);
    expect(fremdEingeplant(e, "Neu Ling")).toBe(true);
    expect(fremdEingeplant(e, "Sam Sakra")).toBe(false);
    expect(fremdEingeplant(e, "  sam   SAKRA ")).toBe(false);
    expect(fremdEingeplant(e, "")).toBe(false);
  });
  it("sans fonction demandée, rien ne marque ; deux entrées de même valeur, la marque se tait", () => {
    expect(fremdEingeplant(namenEintraege(sd), "Ida Sipo")).toBe(false);
    expect(eintragDerZelle([{ wert: "X", passt: false }, { wert: "x", passt: false }], "X")).toBeNull();
  });
  it("la cellule et la liste portent le violet, dans les deux thèmes, par un jeton", () => {
    const CSS = fs.readFileSync(new URL("../../styles.js", import.meta.url), "utf8");
    const KASTEN = fs.readFileSync(new URL("../../modules/einsatzsteuerung/components/NamensWahl.jsx", import.meta.url), "utf8");
    expect(CSS).toContain(":root{--lila:${C.lilac};--lila-fl:${C.lilacSoft}}");
    expect(CSS).toContain("[data-theme=dark]{--lila:#C3B2DE;--lila-fl:#1F1A2B}");
    const VIOLETT = ".k2-team input.k2-in.nwahl-in-fremd,[data-theme=dark] .k2-team input.k2-in.nwahl-in-fremd{color:var(--lila);font-weight:var(--fw-stark)}";
    expect(CSS).toContain(VIOLETT);
    // Vu à l'écran le 21.10 : posée avant elles, la règle était battue par les
    // trois couleurs de réponse du bloc premium. Elle vient APRÈS la dernière.
    expect(CSS.indexOf(VIOLETT), "après la dernière couleur de réponse")
      .toBeGreaterThan(CSS.lastIndexOf(".k2-team input.k2-in.bst-nm-"));
    expect(CSS).toContain(".nwahl-zeile.nwahl-fremd .nwahl-nam{color:var(--lila)");
    expect(KASTEN).toContain("${fremd ? \" nwahl-in-fremd\" : \"\"}");
  });
});
