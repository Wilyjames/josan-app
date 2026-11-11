// ============================================================
//  LOT I (11.11.2026) — LA VORSCHAU JUGE UNE SCHICHT SANS FONCTION COMME LA PORTE.
//
//  L'écart signalé : `ablaufVorschau` (lib/vorschauAblauf.js) jugeait une
//  Schicht dont la cellule ne porte PAS de fonction avec `[]`, alors que la
//  porte (`darfEingeplantWerden`) prend les fonctions INSCRITES de l'homme, et
//  Helfer à défaut (Meldung 10). Un Sipo inscrit dont le Schein tombe avant une
//  Schicht sans fonction était refusé à la porte et absent de la Vorschau.
//
//  Ce banc joue la RÈGLE, homme par homme : pour chaque pièce qui arrive à
//  échéance avant la Schicht, « la Vorschau la nomme » ⇔ « la porte refuse ».
//  Et la couverture du Datencenter (lib/dokument/deckung.js) : un homme sans
//  fonction ne doit aucune exigence à fonctions, mais garde l'exemption.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { ablaufVorschau } from "../../lib/vorschauAblauf.js";
import { vorschauFuerPerson } from "../../lib/smart/vorschauMitarbeiter.js";
import { darfEingeplantWerden } from "../../modules/einsatzsteuerung/logic.js";
import { anforderungenAusTypen, deckungAusLesung } from "../../lib/dokument/deckung.js";

const MONTAG = "2026-10-12T00:00:00.000Z";
const JETZT = "2026-09-30T08:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
/** Une semaine : chaque personne tient la Schicht du lundi, avec ou sans fonction dans la cellule. */
function woche(zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  b.days[0] = { ...b.days[0], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const [name, funktion] of zeilen) {
    const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    p.perDay[0] = { funktion, gemeldet: name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return { tag: "12.10-18.10.26", monday: MONTAG, blocks: [b] };
}

const BA = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true };
const AUF = { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true };
const SIPO = { id: "t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"] };
const HS = { id: "t-hs", name: "Prüfungsschein 200 HELFER Helfer", kategorie: "pruefung", voraussetzungFuerFunktionen: ["200"] };
const TYPEN = [BA, AUF, SIPO, HS];
const geprueft = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
const FAELLT = "2026-10-10", HAELT = "2027-12-31";

// [clé, fonctions au registre de la Verwaltung, fonctions sur la fiche, pièce qui tombe le 10.10]
const LEUTE = [
  ["sipoSchein", ["100 SI"], null, "t-sipo"],        // Sipo inscrit, son Schein tombe
  ["sipoArzt", ["100 SI"], null, "t-ba"],            // Sipo inscrit, le Bahnarzt tombe
  ["sipoFiche", null, ["100 SI"], "t-ba"],           // Sipo inscrit sur la FICHE seulement (pas de registre Verwaltung)
  ["sipoHelferSchein", ["100 SI"], null, "t-hs"],    // le Schein du Helfer ne regarde pas un Sipo
  ["helferArzt", ["200 HELFER"], null, "t-ba"],      // Helfer inscrit : le Bahnarzt ne le ferme pas
  ["helferSchein", ["200 HELFER"], null, "t-hs"],    // Helfer inscrit : son Schein le ferme
  ["ohneArzt", null, null, "t-ba"],                  // sans fonction : exempté du Bahnarzt
  ["ohneAuf", null, null, "t-auf"],                  // sans fonction : l'Aufenthaltstitel le ferme
  ["ohneSipo", null, null, "t-sipo"],                // sans fonction : le Schein du Sipo ne le regarde pas
  ["leerArzt", [], [], "t-ba"],                      // liste vide inscrite : pareil que « sans »
];
const name = (k) => `Muster ${k}`;
const MA = LEUTE.map(([k, , fiche]) => ({ id: `m-${k}`, name: name(k), start: "Musterstadt", ...(fiche ? { funktionen: fiche } : {}) }));
const MA_FN = Object.fromEntries(LEUTE.filter(([, reg]) => reg).map(([k, reg]) => [`m-${k}`, reg]));
const DOKS = LEUTE.flatMap(([k, , , faellt]) => TYPEN.map((t) => ({ id: `d-${k}-${t.id}`, mitarbeiterId: `m-${k}`, typId: t.id,
  ausgestelltAm: "2026-01-15", ablaufAm: t.id === faellt ? FAELLT : HAELT, deletedAt: null, pruefung: geprueft })));
const SD = { mitarbeiter: MA };
const lesen = (funktionInZelle, extra = {}) => ablaufVorschau({ weeks: [woche(LEUTE.map(([k]) => [name(k), funktionInZelle]))], sd: SD,
  maDokumente: DOKS, dokumentTypen: TYPEN, qualis: [], jetzt: JETZT, maFunktionen: MA_FN, ...extra });
/** Par personne : les noms des pièces que la Vorschau annonce. */
const genannt = (v) => Object.fromEntries(LEUTE.map(([k]) => [k, v.dossiers.filter((d) => d.person && d.person.maId === `m-${k}`)
  .map((d) => d.stueck.name).sort()]));
const tuer = (funktion) => Object.fromEntries(LEUTE.map(([k], i) => [k, darfEingeplantWerden(MA[i], { datum: "2026-10-12", ...(funktion ? { funktion } : {}) },
  { maDokumente: DOKS, dokumentTypen: TYPEN, maFunktionen: MA_FN, stammdaten: SD }).erlaubt]));

describe("Lot I · la Vorschau d'une Schicht SANS fonction dit ce que la porte dit", () => {
  it("homme par homme : la pièce qui tombe est annoncée si, et seulement si, la porte refuse la Schicht", () => {
    const v = genannt(lesen("")), t = tuer("");
    expect(t).toEqual({ sipoSchein: false, sipoArzt: false, sipoFiche: false, sipoHelferSchein: true, helferArzt: true, helferSchein: false,
      ohneArzt: true, ohneAuf: false, ohneSipo: true, leerArzt: true });
    for (const [k, , , faellt] of LEUTE)
      expect(v[k], k).toEqual(t[k] ? [] : [TYPEN.find((x) => x.id === faellt).name]);
  });
  it("le défaut d'avant : un Sipo inscrit, Schicht sans fonction — son Schein et son Bahnarzt sont annoncés", () => {
    const v = genannt(lesen(""));
    expect([v.sipoSchein, v.sipoArzt, v.sipoFiche]).toEqual([[SIPO.name], [BA.name], [BA.name]]);
  });
  it("une Schicht QUI PORTE une fonction : jugée sur cette fonction, comme avant — le registre de l'homme n'y entre pas", () => {
    for (const fn of ["100 SI", "200 HELFER"]) {
      const v = genannt(lesen(fn)), t = tuer(fn);
      for (const [k, , , faellt] of LEUTE) expect(v[k], `${fn} · ${k}`).toEqual(t[k] ? [] : [TYPEN.find((x) => x.id === faellt).name]);
    }
    expect(genannt(lesen("200 HELFER"))).toMatchObject({ sipoSchein: [], sipoArzt: [], helferSchein: [HS.name], ohneAuf: [AUF.name] });
  });
  it("sans le registre de la Verwaltung (appelant d'avant) : la fiche de l'homme sert, Helfer à défaut — jamais d'erreur", () => {
    const v = genannt(lesen("", { maFunktionen: null }));
    // « sipoSchein » et « helferSchein » n'ont plus de registre : lus Helfer, comme la porte les lirait — le Schein du Sipo ne les regarde plus, celui du Helfer si
    expect(v).toEqual({ sipoSchein: [], sipoArzt: [], sipoFiche: [BA.name], sipoHelferSchein: [HS.name], helferArzt: [], helferSchein: [HS.name],
      ohneArzt: [], ohneAuf: [AUF.name], ohneSipo: [], leerArzt: [] });
  });
  it("la Vorschau d'UNE personne (écran du Mitarbeiter) passe le registre jusqu'au même juge", () => {
    const mit = vorschauFuerPerson({ weeks: [woche([[name("sipoSchein"), ""]])], sd: SD, maDokumente: DOKS, dokumentTypen: TYPEN, qualis: [],
      jetzt: JETZT, person: { id: "m-sipoSchein", name: name("sipoSchein") }, maFunktionen: MA_FN });
    expect(mit.dossiers.map((d) => d.stueck.name)).toEqual([SIPO.name]);
  });
});

describe("Lot I · la couverture du Datencenter : sans fonction, aucune exigence à fonctions — et l'exemption reste", () => {
  const nichtAnwendbar = (funktionen) => Object.fromEntries(deckungAusLesung({ eintraege: [], stand: { fehlendeQuellen: [] }, typen: TYPEN,
    regime: "auch_fehlend", ziel: { art: "person", id: "m1" }, stichtag: "2026-10-01", funktionen }).ergebnisse
    .map((r) => [r.anforderung.code, !!r.nichtAnwendbar]));
  it("les exigences du décor : Bahnarzt porte « ausser », les Scheine portent leurs fonctions", () => {
    const anf = Object.fromEntries(anforderungenAusTypen(TYPEN).map((a) => [a.code, a]));
    expect([anf["t-ba"].ausser, "ausser" in anf["t-auf"], anf["t-hs"].funktionen, anf["t-sipo"].funktionen]).toEqual([["200", "250", "300"], false, ["200"], ["100"]]);
  });
  it("homme sans fonction (`[]`) : ni Bahnarzt, ni Schein du Helfer, ni Schein du Sipo ; l'Aufenthaltstitel s'applique", () => {
    for (const fn of [[], [""]]) expect(nichtAnwendbar(fn), JSON.stringify(fn)).toEqual({ "t-ba": true, "t-auf": false, "t-sipo": true, "t-hs": true });
  });
  it("témoins : le Helfer inscrit doit son Schein, le Sipo le sien et le Bahnarzt ; sans liste (« pour quelqu'un ») tout s'applique", () => {
    expect(nichtAnwendbar(["200 HELFER"])).toEqual({ "t-ba": true, "t-auf": false, "t-sipo": true, "t-hs": false });
    expect(nichtAnwendbar(["100 SI"])).toEqual({ "t-ba": false, "t-auf": false, "t-sipo": false, "t-hs": true });
    expect(nichtAnwendbar(null)).toEqual({ "t-ba": false, "t-auf": false, "t-sipo": false, "t-hs": false });
  });
});
