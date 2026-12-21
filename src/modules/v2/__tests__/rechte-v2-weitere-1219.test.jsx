// ============================================================
//  C2-RECHTE (E7, plan 1217, compte 2, lot F4) — PREUVE DES DROITS, suite : les écrans V2 qui ne sont pas dans
//  rechte-v2-1219 (Lage complète, Mein Zwilling, Terrain Leitung et Mitarbeiter, Krise 16:40 / Chronik / Belastung,
//  Ergebniskontrolle, couche Stadt du Planspiel). Mêmes règles, mêmes secrets plantés, mêmes 16 profils.
//  Le compte Mitarbeiter : sa propre vue (Terrain « Heute ») ne garde que la liste blanche de SES Schichten — aucun
//  collègue, aucune adresse, aucun motif, aucune paie — même si la source lui en passe.
//  Uniquement un banc : aucun changement de code. Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";
import { V2_ECRAN_LAGE, V2_ECRAN_STADT } from "../ansicht/schalter.js";
import { V2_LAGE_VOLL } from "../ansicht/lage/schalter.js";
import { V2_ECRAN_MZ } from "../ansicht/mz/schalter.js";
import { V2_ECRAN_TERRAIN } from "../ansicht/terrain/schalter.js";
import { V2_KRISE_VOLL } from "../ansicht/krise/schalter.js";
import { V2_ERGEBNIS } from "../ansicht/ergebnis/schalter.js";
import { V2_ECHTE_DATEN } from "../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../anschluss/appStand.js";
import { V2LageVoll } from "../ansicht/lage/V2LageVoll.jsx";
import { V2MeinZwilling } from "../ansicht/mz/V2MeinZwilling.jsx";
import { V2TerrainLeitung } from "../ansicht/terrain/V2TerrainLeitung.jsx";
import { TerrainMaKarte } from "../ansicht/terrain/V2TerrainMa.jsx";
import { schichtenAusWoche, ohneAbwesenheit } from "../ansicht/terrain/maEcht.js";
import { maSicht, nurEigenes } from "../ansicht/terrain/maModell.js";
import { Krise1640 } from "../ansicht/krise/Krise1640.jsx";
import { KriseChronik } from "../ansicht/krise/KriseChronik.jsx";
import { KriseBelastung } from "../ansicht/krise/KriseBelastung.jsx";
import { V2Ergebniskontrolle } from "../ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2StadtSchicht } from "../ansicht/stadt/V2StadtSchicht.jsx";
import { echtStand, echtWoche, PERSONEN } from "../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../anschluss/__tests__/_rechte.js";

const HEUTE = "2026-12-16";
const STADT = "Quellstadt";
const GEHEIM = Object.freeze({
  wohnort: STADT, ort: STADT, stadt: STADT, plz: "99871", adresse: `Lindenweg 3, 99871 ${STADT}`, start: `${STADT} Bahnhof`,
  tel: "0170 5550101", telefon: "0170 5550101", pin: "4711", stundensatz: 17.25, lohnStufe: "Lohnstufe B", iban: "DE00 1234 5678",
});
// La paie : la valeur plantée, et toute forme de taux ou de salaire. Un coût de lit ou de mission (« Bett C: 70 € »,
// exemple inventé de Krise 16:40) n'est pas de la paie ; le mot « Lohn » seul (« kein Lohn im Zwilling ») est une garantie.
const VERBOTEN = /Quellstadt|Lindenweg|99871|0170 5550101|4711|17[,.]25|Lohnstufe|DE00 1234|Grippe|Krankmeld|Arzt|Attest|Stundenlohn|Stundensatz|Lohnsatz|Lohnsätze|Gehalt|€\s*(je|pro)\s*Std|€\s*\/\s*Std/;
const MOTIV = /Krank|krank|Urlaub|urlaub|Grippe|Arzt|Attest|Elternzeit|Mutterschutz/;
const stand = () => {
  const s = echtStand();
  s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, ...GEHEIM })) };
  s.antraege = [{ id: "a1", typ: "krank", maId: "e04", name: "Person MA-04", von: HEUTE, bis: HEUTE, status: "genehmigt",
    grund: "Grippe, Krankmeldung vom Arzt", bemerkung: "Attest folgt" }];
  return s;
};
const NAMEN = PERSONEN.flatMap(([k]) => [`Person ${k}`, k]);
const PROFILE = Object.values(ROLLE_ZU_DROLE);
const BUERO = PROFILE.filter((p) => p !== "mitarbeiter");
const AN = Object.fromEntries([V2_ECRAN_LAGE, V2_LAGE_VOLL, V2_ECRAN_MZ, V2_ECRAN_TERRAIN, V2_KRISE_VOLL, V2_ERGEBNIS, V2_ECRAN_STADT, V2_ECHTE_DATEN].map((k) => [k, "an"]));

const ECRANS = (p) => [
  ["V2LageVoll", () => r(h(V2LageVoll, { daten: null, faelle: [], heute: HEUTE }))],
  ["V2MeinZwilling", () => r(h(V2MeinZwilling, { profile: [p] }))],
  ["V2TerrainLeitung", () => r(h(V2TerrainLeitung, {}))],
  ["Krise1640", () => r(h(Krise1640, { start: "faellig" }))],
  ["KriseChronik", () => r(h(KriseChronik, { start: 3 }))],
  ["KriseBelastung", () => r(h(KriseBelastung, { start: "vl-weg" }))],
  ["V2Ergebniskontrolle", () => r(h(V2Ergebniskontrolle, {}))],
  ["V2StadtSchicht", () => r(h(V2StadtSchicht, {}))],
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
  _appStandLeeren(); schalterLeserSetzen(() => AN); appStandMelden(stand(), { an: () => true });
});
afterAll(() => { vi.useRealTimers(); schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

describe("① chaque profil du bureau : jamais ville, motif ni paie ; les noms sur les vues réelles", () => {
  for (const p of BUERO) {
    it(p, () => {
      alsProfil(p);
      const html = Object.fromEntries(ECRANS(p).map(([n, f]) => [n, f()]));
      for (const [n, x] of Object.entries(html)) {
        expect(x, `${p} · ${n}`).not.toMatch(VERBOTEN);
        expect(x, `${p} · ${n} : aucun motif d'absence`).not.toMatch(MOTIV);
      }
      // règle du 18.12 : le Terrain de la Leitung nomme les personnes au bureau ; la Lage montre les Baustellen
      // réelles (leurs noms s'ouvrent au toucher, par la même porte filtrée que rechte-v2-1219 a prouvée). Mein Zwilling
      // dépend du profil (Verwaltung, Lohn : pas de Baustelle) : rien d'exigé, sinon l'absence de secret.
      expect(html.V2TerrainLeitung, `${p} : le Terrain nomme`).toMatch(/MA-0\d/);
      expect(html.V2LageVoll, `${p} : la Lage, les Baustellen`).toMatch(/Nord|Süd|Ost|West/);
    });
  }
});

describe("② le compte Mitarbeiter, sur les vues du bureau : personne, aucun secret", () => {
  it("aucun nom, aucune ville, aucun motif, aucune paie", () => {
    alsProfil("mitarbeiter");
    for (const [n, f] of ECRANS("mitarbeiter")) {
      const x = f();
      expect(x, n).not.toMatch(VERBOTEN);
      expect(x, n).not.toMatch(MOTIV);
      for (const nm of NAMEN) expect(x, `${n} · ${nm}`).not.toContain(nm);
    }
  });
});

describe("③ la vue du Mitarbeiter (Terrain « Heute ») : lui seul, la liste blanche", () => {
  // la porte rend SES Schichten, mais trop riches : collègues, adresse, paie, motif — rien ne doit passer
  const woche = echtWoche();
  const porte = { alleSchichtenVon: (w, name) => (name === "Person MA-01" ? [
    { id: "s1", tag: 0, block: 0, uhrzeit: "22:00-06:00", baustelle: "Nord", kollegen: ["Person MA-02"], team: ["Person MA-02", "Person MA-03"],
      adresse: GEHEIM.adresse, wohnort: STADT, tel: GEHEIM.tel, stundensatz: 17.25, lohn: "Lohnstufe B", grund: "Grippe" },
    { id: "s2", tag: 2, block: 0, uhrzeit: "06:00-14:00", baustelle: "Ost", kollegen: ["Person MA-04"] },
  ] : []), selbstAntwortErlaubt: () => true };
  const status = (e) => ({ st: e.id === "s1" ? "geaendert" : "offen", aenderungen: [
    { feld: "Treffpunkt", alt: "Tor 1", neu: "Tor 2" }, { feld: "Kollege", alt: "Person MA-02", neu: "Person MA-03" }, { feld: "Lohn", alt: "17,25 €", neu: "18 €" }] });
  const jetzt = new Date("2026-12-13T12:00:00Z");

  it("un autre nom que le sien : rien ; le sien : ses Schichten seulement", () => {
    expect(schichtenAusWoche(woche, "Person MA-02", status, { jetzt, porte })).toEqual([]);
    expect(schichtenAusWoche(woche, "Person MA-01", status, { jetzt, porte }).map((s) => s.id)).toEqual(["s1", "s2"]);
  });
  it("la liste blanche : ni collègue, ni adresse, ni paie, ni motif ; les changements hors des 6 champs sont tus", () => {
    const eigene = schichtenAusWoche(woche, "Person MA-01", status, { jetzt, porte });
    const js = JSON.stringify(eigene.map(nurEigenes));
    expect(js).not.toMatch(VERBOTEN);
    expect(js).not.toMatch(MOTIV);
    for (const nm of ["Person MA-02", "Person MA-03", "Person MA-04"]) expect(js).not.toContain(nm);
    const html = r(h(TerrainMaKarte, { sicht: maSicht({ schichten: eigene, jetztMs: jetzt.getTime() }) }));
    expect(html).toContain("Tor 2");   // ce qui le regarde passe
    expect(html).not.toMatch(VERBOTEN);
    for (const nm of ["MA-02", "MA-03", "MA-04"]) expect(html).not.toContain(nm);
  });
  it("son absence accordée retire la Schicht du jour, sans jamais en dire le motif", () => {
    const s = [{ id: "x", datum: HEUTE }, { id: "y", datum: "2026-12-17" }];
    const a = [{ typ: "krank", maId: "e01", von: HEUTE, bis: HEUTE, status: "genehmigt", grund: "Grippe" }];
    const rest = ohneAbwesenheit(s, { id: "e01", name: "Person MA-01" }, a);
    expect(rest.map((x) => x.id)).toEqual(["y"]);
    expect(JSON.stringify(maSicht({ schichten: rest }))).not.toMatch(MOTIV);
  });
});
