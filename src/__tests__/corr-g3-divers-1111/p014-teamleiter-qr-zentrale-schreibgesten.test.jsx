// ROUGE VOULU : le Teamleiter (lecture seule sur Material, roles.js:930 MATERIAL_SCHREIBT,
// ordre du propriétaire du 24.10) voit dans Material-QR des gestes d'écriture ACTIFS —
// « Ganze Position stornieren », « Transferieren », la « Sammel-Rückgabe » et les
// commandes des Vorschläge du radar (Übernehmen / Ablehnen). Il remplit motif et mot de
// confirmation, puis la garde (torwache.js) le refuse : « Keine Berechtigung … ».
// — à verdir par la correction dans src/modules/material/components/MaterialVerfolgung.jsx
//   (l.905 Sammel-Rückgabe, l.1079 Storno, l.1083 Transfer, l.1124 MaterialVorschlaege)
//   et src/modules/material/components/MaterialVorschlaege.jsx (rangée l.216-241).
//
// Parcours 014 (Teamleiter · Material), 11.11.2026 : joué dans l'app construite, monde de banc
// local (PGlite), 1366×768 et 390×844. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import MaterialVerfolgung from "../../modules/material/components/MaterialVerfolgung.jsx";

const vor = (t) => new Date(Date.now() - t * 864e5).toISOString();
const BS = "Bank-Baustelle Parcours 014";

function mat() {
  const m = {
    laedt: false,
    inventar: [
      { id: "p14-sh2", name: "Sh2 Schutzhaltscheibe P14", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, preis: 40, standort: "Regal 1", createdAt: vor(60) },
      { id: "p14-funk", name: "Funkgerät P14", kategorie: "Kommunikation", einheit: "Stück", bestand: 6, mindest: 1, preis: 300, standort: "Regal 2", createdAt: vor(60) },
      { id: "p14-lampe", name: "Warnleuchte P14", kategorie: "Sicherung", einheit: "Stück", bestand: 1, mindest: 3, preis: 80, standort: "Regal 3", createdAt: vor(60) },
    ],
    bewegungen: [
      { id: "p14-b1", artikelId: "p14-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager Bank", empfaenger: "Bank Person A", empfaengerId: "bank-a", einheitNr: null, ts: vor(20) },
      { id: "p14-b2", artikelId: "p14-funk", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Lager Bank", empfaenger: "Bank Person B", empfaengerId: "bank-b", einheitNr: null, ts: vor(18) },
    ],
    rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], miete: [],
    refresh: () => {},
  };
  for (const k of ["inventarSpeichern", "inventarFeld", "inventarLoeschen", "bewegungBuchen", "bewegungLoeschen", "bewegungenLeeren",
    "uebergabeBestaetigen", "transferBuchen", "ausgabeStornieren", "fehlschlagVerbuchen", "fehlschlagAufheben", "qrEinzelKategorieSetzen",
    "vorschlagEntscheiden", "rueckgabeEinreichen", "rueckgabeEntscheiden", "rueckgabeNeuEntscheiden", "bewegungMengeKorrigieren",
    "annahmeKorrigieren", "stornoAufheben", "verlustBuchen"]) m[k] = async () => {};
  return m;
}

const rendern = (drole, startTab) => renderToStaticMarkup(createElement(MaterialVerfolgung, {
  mat: mat(), weeks: [], mitarbeiter: [], wer: "Bank", toast: () => {}, drole, startTab,
  admin: drole === "master", darfStorno: ["master", "chefin", "einsatzleiter", "material"].includes(drole) }));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("Parcours 014 · Material-QR, Übersicht — le profil qui ÉCRIT voit les gestes (témoin)", () => {
  it("Materialwirtschaft : Storno, Transfer et Sammel-Rückgabe sont là", () => {
    const html = rendern("material", "uebersicht");
    expect(html).toContain('data-anker="material.material.ausgabe-stornieren"');
    expect(html).toContain('data-anker="material-transferieren"');
    expect(html).toContain("Sammel-Rückgabe: Baustelle wählen");
  });
});

describe("Parcours 014 · Material-QR, Übersicht — le Teamleiter LIT seulement", () => {
  const html = () => rendern("teamleiter", "uebersicht");
  it("il voit la position dehors (lecture)", () => {
    expect(html()).toContain("Sh2 Schutzhaltscheibe P14");
  });
  it("« Ganze Position stornieren » ne lui est pas offert", () => {
    expect(html()).not.toContain('data-anker="material.material.ausgabe-stornieren"');
  });
  it("« Transferieren » ne lui est pas offert", () => {
    expect(html()).not.toContain('data-anker="material-transferieren"');
  });
  it("la « Sammel-Rückgabe » ne lui est pas offerte", () => {
    expect(html()).not.toContain("Sammel-Rückgabe: Baustelle wählen");
  });
});

describe("Parcours 014 · Material-QR, Vorschläge — le Teamleiter lit, ne décide pas", () => {
  it("témoin : la Materialwirtschaft a les commandes du radar", () => {
    const html = rendern("material", "vorschlaege");
    expect(html).toContain('data-anker="material-vorschlaege-radar"');
    expect(html).toMatch(/class="bst-ok"(?![^>]*disabled)/);
  });
  it("le Teamleiter voit les Vorschläge mais aucun bouton actif Übernehmen / Ablehnen", () => {
    const html = rendern("teamleiter", "vorschlaege");
    expect(html).toContain("VORSCHLÄGE DES RADARS");
    const aktiv = (html.match(/<button class="bst-(ok|nein)"(?![^>]*disabled)[^>]*>/g) || []);
    expect(aktiv, "boutons de décision actifs offerts à un profil en lecture seule").toEqual([]);
  });
});
