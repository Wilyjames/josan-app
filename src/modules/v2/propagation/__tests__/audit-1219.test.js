// ============================================================
//  AUDIT 19.12 (fenêtre P) — A13, A18, A22, chacune derrière sa clé AUS (propagation/audit1219.js) :
//   ① AUS (absente, « aus », « ja ») : le calcul d'hier — porteur = 1er profil du serveur, escalade jamais si ce profil
//      réagit déjà, « was » = ids, verdicts tous « personal » ; v2Signale identique avec ou sans les clés d'à côté ;
//   ② A13 AN : « Schicht ohne Besetzung » et « Schwere Meldung » : le porteur et l'escalade viennent du catalogue
//      (schicht_ohne_ersatz, ma_notfall ; paliersVon) ; l'escalade part à l'échéance, jamais avant, jamais avec le contenu
//      d'un dossier de santé ; aucun nom de rôle dans audit1219.js ;
//   ③ A18 AN : « was » = les titres allemands du catalogue §12.1, plus aucun id interne ;
//   ④ A22 AN : les verdicts Fahrzeug, Bett, Material, Büro de la semaine gardent leur domaine et font leurs événements ;
//      v2Signale garde tous les dossiers d'hier ;
//   ⑤ les fichiers : lignes complétées, aucune ajoutée (benachrichtigung.js, signale.js).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { dossiersBilden, signaleBilden, ESKALATION_AN } from "../index.js";
import { ereignisseAusVerdikten, EREIGNISSE } from "../ereignisse.js";
import { signalVon, paliersVon } from "../../../signale1216/signalPlan.js";
import { ESKALATION_KATALOG_SCHALTER as A13, SIGNAL_WAS_SCHALTER as A18, SIGNAL_DOMAENEN_SCHALTER as A22, andereVerdikte, KATALOG_TYP } from "../audit1219.js";
import { v2Signale } from "../../anschluss/signale.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_KARTEN = [{}, { [A13]: "aus", [A18]: "aus", [A22]: "aus" }, { [A13]: "ja", [A18]: "ja", [A22]: "ja" }];
const FRIST = 1000000;
const dossierVon = (typ) => dossiersBilden({ ereignisse: [{ typ, objektRef: `x|${typ}`, objektArt: "schicht", engagementIds: ["E1"], frist: FRIST }] }).dossiers;
const katalogLetzte = (t) => { const p = paliersVon(signalVon(t)); return p.stufen[p.stufen.length - 1].an; };

describe("① AUS : la règle d'hier", () => {
  it("porteur = 1er profil du serveur, pas d'escalade, « was » = ids", () => {
    for (const k of AUS_KARTEN) {
      karte(k);
      for (const typ of ["nicht_verfuegbar", "terrain_alarm"]) {
        const d = dossierVon(typ);
        const s = signaleBilden(d, { jetzt: FRIST + 60 });
        const traeger = s.find((x) => x.handeln === "du");
        expect([k, typ, traeger.an.profil]).toEqual([k, typ, d[0].reagieren[0]]);
        expect(s.every((x) => x.eskalation === null)).toBe(true);
      }
      const d = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "v1", engagementIds: ["A"], frist: FRIST }] }).dossiers;
      expect(signaleBilden(d, { jetzt: FRIST - 1 })[0].was).toBe("panne");
      expect(andereVerdikte({ g: { jeEngagement: [{ engagementId: "A", domaene: { fahrzeug: { zustand: "nicht_moeglich" } } }] } })).toEqual([]);
    }
  });
  it("v2Signale : identique, clés AUS ou absentes", () => {
    const jetzt = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
    karte({});
    const vorher = JSON.stringify(v2Signale(echtStand(), { jetzt }));
    for (const k of AUS_KARTEN) { karte(k); expect(JSON.stringify(v2Signale(echtStand(), { jetzt }))).toBe(vorher); }
  });
});

describe("② A13 AN : porteur et escalade du catalogue", () => {
  it("le porteur est le destinataire du catalogue, l'escalade le dernier palier, à l'échéance seulement", () => {
    karte({ [A13]: "an" });
    for (const typ of ["nicht_verfuegbar", "terrain_alarm"]) {
      const kat = signalVon(KATALOG_TYP[typ]);
      const d = dossierVon(typ);
      const vor = signaleBilden(d, { jetzt: FRIST - 1 });
      const traeger = vor.find((x) => x.handeln === "du");
      expect([typ, traeger.an.profil]).toEqual([typ, kat.an[0]]);
      expect(vor.every((x) => x.eskalation === null)).toBe(true);
      const nach = signaleBilden(d, { jetzt: FRIST + 60 });
      const e = nach.find((x) => x.eskalation);
      expect([typ, e.an.profil, e.eskalation.an.profil, e.eskalation.ohneInhalt]).toEqual([typ, kat.an[0], katalogLetzte(KATALOG_TYP[typ]), true]);
      expect(nach.filter((x) => x.eskalation)).toHaveLength(1);
      // les autres profils réagissent encore (la liste du serveur n'est pas réduite)
      expect(nach.map((x) => x.an.profil).sort()).toEqual([...d[0].reagieren].sort());
      // résultat vérifié par le porteur : pas d'escalade
      const fertig = signaleBilden(d, { jetzt: FRIST + 60, marken: { [`${d[0].id}|${kat.an[0]}`]: { ergebnisGeprueft: true } } });
      expect(fertig.every((x) => x.eskalation === null)).toBe(true);
    }
  });
  it("hors des deux types : la règle d'hier", () => {
    karte({ [A13]: "an" });
    const d = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "v1", engagementIds: ["A"], frist: FRIST }] }).dossiers;
    karte({});
    const aus = signaleBilden(d, { jetzt: FRIST + 60 });
    karte({ [A13]: "an" });
    expect(signaleBilden(d, { jetzt: FRIST + 60 })).toEqual(aus);
    expect(ESKALATION_AN).toBeTruthy();
  });
  it("aucun nom de rôle dans audit1219.js", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../audit1219.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/"(master|chefin|einsatzleiter|teamleiter|lohn|verwaltung|fuhrpark|projektmanager)"/);
  });
});

describe("③ A18 AN : « was » en allemand", () => {
  it("les titres du catalogue §12.1, aucun id interne", () => {
    karte({ [A18]: "an" });
    const d = dossiersBilden({ ereignisse: [
      { typ: "panne", objektRef: "v1", engagementIds: ["A"], frist: FRIST },
      { typ: "auftrag_geaendert", objektRef: "v1", engagementIds: ["A"], frist: FRIST },
    ] }).dossiers;
    const ids = new Set(EREIGNISSE.map((e) => e.id));
    for (const s of signaleBilden(d, { jetzt: FRIST - 1 })) {
      for (const teil of s.was.split(", ")) expect([teil, ids.has(teil)]).toEqual([teil, false]);
      expect(s.was).toMatch(/^[A-ZÄÖÜ]/);
    }
  });
});

describe("④ A22 AN : les autres domaines", () => {
  const V = (dom, gruende, fehlend = [{ typ: dom, segment: { von: FRIST, bis: FRIST + 60 } }]) => ({ zustand: "nicht_moeglich", gruende: gruende.map((code) => ({ code })), fehlend });
  const g = { jeEngagement: [
    { engagementId: "A", domaene: { personal: { zustand: "bereit" }, fahrzeug: V("fahrzeug", ["FZ_PANNE"]), bett: V("bett", ["BETT"]), material: V("material", ["MAT_FEHLT"]) } },
    { engagementId: "AUSSER", domaene: { fahrzeug: V("fahrzeug", ["FZ_PANNE"]) } },
  ] };
  const buero = { gelesen: true, verdikte: [{ ...V("buero", ["BUERO_UNGEDECKT"]), engagementId: "buero:f1:2026-12-15", funktionId: "f1" }] };
  it("les verdicts gardent leur domaine, la semaine seulement, et font leurs événements", () => {
    karte({ [A22]: "an" });
    const v = andereVerdikte({ g, buero, woche: new Set(["A"]) });
    expect(v.map((x) => `${x.engagementId}:${x.domaene}`)).toEqual(["A:fahrzeug", "A:bett", "A:material", "buero:f1:2026-12-15:buero"]);
    const arten = ereignisseAusVerdikten(v).map((e) => e.art).sort();
    expect(arten).toEqual(["panne", "unterkunft_weg", "material_fehlt", "verantwortlich_fehlt"].map((t) => (EREIGNISSE.find((e) => e.id === t || e.art === t) || {}).art || t).sort());
    expect(andereVerdikte({ g, buero: { gelesen: false, verdikte: buero.verdikte } }).some((x) => x.domaene === "buero")).toBe(false);
  });
  it("v2Signale : tous les dossiers d'hier restent", () => {
    const jetzt = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
    karte({});
    const aus = v2Signale(echtStand(), { jetzt }).dossiers.map((d) => d.id);
    karte({ [A22]: "an" });
    const an = v2Signale(echtStand(), { jetzt }).dossiers.map((d) => d.id);
    for (const id of aus) expect(an).toContain(id);
  });
});

describe("⑤ les fichiers", () => {
  const n = (p) => fs.readFileSync(path.resolve(__dirname, p), "utf8").split("\n").length;
  it("benachrichtigung.js et signale.js : lignes complétées, aucune ajoutée", () => {
    expect(n("../benachrichtigung.js")).toBe(BASIS.benachrichtigung);
    expect(n("../../anschluss/signale.js")).toBe(BASIS.signale);
  });
});
const BASIS = { benachrichtigung: 112, signale: 129 };
