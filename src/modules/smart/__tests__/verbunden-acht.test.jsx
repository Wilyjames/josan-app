// ============================================================
//  PLAN SMART 12.11 · CH5 — « VERBUNDEN » SUR LES HUIT OBJETS (verbunden-montage).
//
//  Fin du chantier : les huit objets du §2.4 (personne, Baustelle, Schicht,
//  LN, Fahrzeug, Monat, Dossier, Dokument) ont un volet monté dans leur écran.
//  Avant : 3 sur 8 (personne et Schicht dans App.jsx, Baustelle dans l'Akte).
//
//  Trois étages :
//  ① SOURCE — chaque écran hôte monte le volet pour SON objet (8/8).
//  ② RENDU — AUS : rien ; EIN : le bouton `data-anker="verbunden"`, et, ouvert,
//     le volet commun, pour chacun des cinq objets neufs.
//  ③ PROFILS — pour chaque profil qui voit ces objets, le volet lit la file
//     sous SES droits (jamais « ohne Profil »).
//  Monde inventé, aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import VerbundenKnopf from "../components/VerbundenKnopf.jsx";
import DossierSchirm from "../components/DossierSchirm.jsx";
import { verbundenAlleAn, SMART_VERBUNDEN_ALLE, VERBUNDEN_NEUE_OBJEKTE } from "../verbundenSchalter.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { dossierFuer } from "../../../lib/smart/dossier.js";

const ROOT = resolve(__dirname, "../../../..");
const quelle = (p) => readFileSync(resolve(ROOT, p), "utf8");
const html = (c, p) => renderToStaticMarkup(createElement(c, p));

// Un objet est « monté » quand son écran hôte appelle le volet pour SON art.
const MONTAGE = [
  { art: "person", datei: "src/modules/stammdaten/StammdatenSchirm.jsx", muster: /<VerbundenTiroir name=\{clean\(m\.name\)\} welt=\{verbundenWelt\}/ },   // T36 (train 35) : la fiche MA quitte App.jsx ; le tiroir appelle verbundenFuer({ art: "person" }) — épingle RÉÉCRITE ET DÉCLARÉE
  { art: "schicht", datei: "src/legacy/App.jsx", muster: /verbundenFuer\(\{art:"schicht"/ },
  { art: "baustelle", datei: "src/modules/projekte/components/AkteAnsicht.jsx", muster: /verbundenFuer\(\{ art: "baustelle"/ },
  { art: "ln", datei: "src/modules/ln/components/LnwTab.jsx", muster: /<VerbundenKnopf objekt=\{\{ art: "ln"/ },
  { art: "fahrzeug", datei: "src/modules/fuhrpark/components/FuhrparkBereich.jsx", muster: /<VerbundenKnopf objekt=\{\{ art: "fahrzeug"/ },
  { art: "monat", datei: "src/modules/lohn/components/LohnBereich.jsx", muster: /<VerbundenKnopf objekt=\{\{ art: "monat"/ },
  { art: "dossier", datei: "src/modules/smart/components/DossierSchirm.jsx", muster: /<VerbundenKnopf objekt=\{\{ art: "dossier"/ },
  { art: "dokument", datei: "src/modules/verwaltung/components/VerwaltungBereich.jsx", muster: /<VerbundenKnopf objekt=\{\{ art: "dokument"/ },
];

// Les profils qui voient ces objets (plan CH5) : PM, TL, Einsatzleitung,
// LN-Management, Fuhrpark, Lohn, Verwaltung, GF, Admin, QM.
const PROFILE = ["projektmanager", "teamleiter", "einsatzleiter", "lnb", "fuhrpark", "lohn", "verwaltung", "chefin", "master", "qm"];

const WELT = {
  jetzt: "2026-11-12T08:00:00.000Z",
  weeks: [],
  fahrzeuge: [{ id: "fz1", kennzeichen: "XX-YY 1", tuevBis: "2027-01-01" }],
  fzZuordnungen: [], stammdaten: { mitarbeiter: [] }, fzEreignisse: [], fzKosten: [],
  maDokumente: [{ id: "d1", mitarbeiterId: "m1", maName: "Person Eins", typId: "t1", ablaufAm: "2027-02-01" }],
  dokumentTypen: [{ id: "t1", name: "Ausweis" }],
};
const OBJEKTE = {
  ln: { art: "ln", baustelle: "Baustelle A", weekTag: "2026-W46" },
  fahrzeug: { art: "fahrzeug", id: "fz1" },
  monat: { art: "monat", monat: "2026-11" },
  dossier: { art: "dossier", id: "fakt-1" },
  dokument: { art: "dokument", id: "d1" },
};

afterEach(() => _readFromFuerBank(null));

describe("verbunden-montage : les huit objets ont leur volet", () => {
  it("8 objets montés sur 8", () => {
    const montiert = MONTAGE.filter((m) => m.muster.test(quelle(m.datei))).map((m) => m.art);
    expect(montiert).toEqual(["person", "schicht", "baustelle", "ln", "fahrzeug", "monat", "dossier", "dokument"]);
    expect(montiert.length).toBe(8);
  });
  for (const m of MONTAGE.filter((x) => VERBUNDEN_NEUE_OBJEKTE.includes(x.art))) {
    it(`${m.art} : l'hôte importe le bouton commun`, () => {
      expect(quelle(m.datei)).toMatch(/import VerbundenKnopf from "[./a-zA-Z/]*VerbundenKnopf\.jsx"/);
    });
  }
});

describe("l'interrupteur smart.verbunden_alle", () => {
  it("AUS par défaut : absent, vide, ou toute valeur autre que « ein »", () => {
    expect(SMART_VERBUNDEN_ALLE).toBe("smart.verbunden_alle");
    expect(verbundenAlleAn({})).toBe(false);
    expect(verbundenAlleAn(null)).toBe(false);
    expect(verbundenAlleAn({ [SMART_VERBUNDEN_ALLE]: "an" })).toBe(false);
    expect(verbundenAlleAn({ [SMART_VERBUNDEN_ALLE]: "ein" })).toBe(true);
  });
  it("lit read_from : sans valeur, rien ne s'affiche", () => {
    _readFromFuerBank({});
    expect(html(VerbundenKnopf, { objekt: OBJEKTE.fahrzeug, welt: WELT })).toBe("");
    _readFromFuerBank({ [SMART_VERBUNDEN_ALLE]: "ein" });
    expect(html(VerbundenKnopf, { objekt: OBJEKTE.fahrzeug, welt: WELT })).toContain('data-anker="verbunden"');
  });
});

describe("le rendu des cinq objets neufs", () => {
  for (const art of VERBUNDEN_NEUE_OBJEKTE) {
    it(`${art} : AUS rien ; EIN fermé le bouton seul ; ouvert le volet`, () => {
      const o = OBJEKTE[art];
      expect(html(VerbundenKnopf, { objekt: o, welt: WELT, an: false })).toBe("");
      const zu = html(VerbundenKnopf, { objekt: o, welt: WELT, an: true });
      expect(zu).toContain('data-anker="verbunden"');
      expect(zu).toContain(`data-objekt="${art}"`);
      expect(zu).not.toContain('data-anker="verbunden-schirm"');
      const auf = html(VerbundenKnopf, { objekt: o, welt: WELT, an: true, offenAnfang: true, profil: "chefin" });
      expect(auf).toContain('data-anker="verbunden-schirm"');
      expect(auf).toContain('data-anker="verbunden-gruppe"');
      expect(auf).not.toContain('data-anker="verbunden-kein-objekt"');
    });
  }
  it("le véhicule : son TÜV est lu, pas « nicht gelesen »", () => {
    const auf = html(VerbundenKnopf, { objekt: OBJEKTE.fahrzeug, welt: WELT, an: true, offenAnfang: true });
    expect(auf).toContain("TÜV gültig");
  });
  it("le document : sa personne et sa sorte", () => {
    const auf = html(VerbundenKnopf, { objekt: OBJEKTE.dokument, welt: WELT, an: true, offenAnfang: true, profil: "verwaltung" });
    expect(auf).toContain("Person Eins");
    expect(auf).toContain("Ausweis");
  });
  it("sans objet, rien", () => {
    expect(html(VerbundenKnopf, { objekt: null, an: true })).toBe("");
  });
});

describe("chaque profil prévu lit le volet sous ses droits", () => {
  for (const profil of PROFILE) {
    it(`${profil} : dossier et document lisent la file (jamais « ohne Profil »)`, () => {
      for (const art of ["dossier", "dokument"]) {
        const auf = html(VerbundenKnopf, { objekt: OBJEKTE[art], welt: WELT, an: true, offenAnfang: true, profil });
        expect(auf).toContain('data-anker="verbunden-schirm"');
        expect(auf).not.toContain("Ohne Profil");
      }
    });
  }
});

describe("le dossier : le volet sous la page, seulement avec un monde", () => {
  // Un vrai dossier, bâti par la vraie chaîne (même recette que smart-f3).
  const SCHICHT = { sid: "s1-ch5-erfunden", baustelle: "Baustelle (erfunden)", titel: "AC23", tag: "2026-10-09" };
  const LEER = {
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
    materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
    lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
    materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
    berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
  };
  const MIT = { ...LEER, jetzt: "2026-10-08T08:00:00.000Z", materialNichtBereit: [SCHICHT] };
  const FAKT = entscheidungenFuer("master", MIT).find((e) => !e.nichtGemessen && e.sid === SCHICHT.sid);
  const dossier = dossierFuer(FAKT.id, { welt: MIT, profil: "master" });

  it("le dossier de banc est lisible", () => {
    expect(dossier.gelesen).toBe(true);
    expect(dossier.id).toBe(FAKT.id);
  });
  it("EIN avec le monde : bouton ; sans monde : rien ; AUS : rien", () => {
    _readFromFuerBank({ [SMART_VERBUNDEN_ALLE]: "ein" });
    expect(html(DossierSchirm, { dossier, verbundenWelt: MIT, profil: "master" })).toContain('data-objekt="dossier"');
    expect(html(DossierSchirm, { dossier })).not.toContain('data-anker="verbunden"');
    _readFromFuerBank({});
    expect(html(DossierSchirm, { dossier, verbundenWelt: MIT, profil: "master" })).not.toContain('data-anker="verbunden"');
  });
  it("ouvert, le volet du dossier retrouve sa tâche d'origine dans la file", () => {
    const auf = html(VerbundenKnopf, { objekt: { art: "dossier", id: FAKT.id }, welt: MIT, profil: "master", an: true, offenAnfang: true });
    expect(auf).toContain("Ursprung");
    expect(auf).not.toContain("Die Aufgabe steht nicht mehr in der Liste");
  });
});
