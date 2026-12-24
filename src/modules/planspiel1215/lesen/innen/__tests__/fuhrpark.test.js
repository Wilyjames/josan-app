// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Fuhrpark (lecteur pur, contrat ../_innen.js).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { lesenInnenFuhrpark, INNEN_SCHLUESSEL, ABLAUF_IDS } from "../fuhrpark.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-18";
const RECHTE = ["fzliste", "msgs"];
const uebersicht = () => ({
  fahrzeuge: [
    { id: "fz-1", kennzeichen: "KL-JS 1", typ: "auto", status: "unterwegs", mitarbeiterId: "ma-1", tuevBis: "2026-12-01", adac: true, adacBis: "2027-06-30", adacNummer: "ADAC-GEHEIM-77" },
    { id: "fz-2", kennzeichen: "KL-JS 2", typ: "bus", status: "werkstatt", mitarbeiterId: null, tuevBis: "2027-01-05" },
    { id: "fz-3", kennzeichen: "KL-JS 3", typ: "auto", status: "verfuegbar", tuevBis: "2028-01-01" },
  ],
  zuordnungen: [
    { id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "ma-1", mitarbeiterName: "Erika Muster", von: "2026-12-01", bis: null },
    { id: "z0", fahrzeugId: "fz-1", mitarbeiterId: "ma-9", von: "2026-11-01", bis: "2026-11-30" },
  ],
  ereignisse: [
    { id: "e1", fahrzeugId: "fz-2", typ: "panne", panneStatus: "an_leitung", kosten: 4321.5, datum: "2026-12-10", meldungMaId: "ma-2", meldungVon: "Max Probe" },
    { id: "e2", fahrzeugId: "fz-1", typ: "panne", panneStatus: "erledigt", datum: "2026-11-10" },
    { id: "e3", fahrzeugId: "fz-1", typ: "bussgeld", kosten: 88.88, abzug: { betrag: 88.88 } },
  ],
  fahrzeugAnfragen: [{ id: "q1", maId: "ma-3", maName: "Ola Test", status: "offen", grund: "Baustelle weit" }, { id: "q2", maId: "ma-3", status: "erledigt" }],
  protokolle: [{ id: "p1", fahrzeugId: "fz-1", maId: "ma-1", maName: "Erika Muster", art: "uebernahme", km: 12000, ts: "2026-12-01T07:00:00Z" }],
  fuehrerscheine: { "ma-1": { klasse: "B", gueltigBis: "GEHEIM-FS" } },
  kfzKosten: [
    { id: "k1", fahrzeugId: "fz-1", art: "reparatur", betrag: 410.2, bezeichnung: "Bremsen bei Erika", datum: "2026-12-05" },
    { id: "k2", fahrzeugId: "fz-1", art: "lohnabzug", betrag: 6666.66, datum: "2026-12-06" },
    { id: "k3", fahrzeugId: "fz-2", art: "sonstiges", bezeichnung: "Bußgeld Abzug", betrag: 7777.77 },
  ],
  versicherungen: [
    { id: "v1", fahrzeugId: "fz-1", beitrag: 1234.5, von: "2026-01-01", bis: "2026-12-31", status: "aktiv", versicherungsnummer: "VN-GEHEIM-55" },
    { id: "v2", fahrzeugId: "fz-2", beitrag: 900, von: "2027-01-01", bis: null, status: "aktiv" },
  ],
  dokumente: [
    { id: "d1", fahrzeugId: "fz-1", art: "tuev", titel: "TÜV-Bericht Erika", dateiName: "erika.pdf", maName: "Erika Muster", ts: "2026-12-02T10:00:00Z" },
    { id: "d2", fahrzeugId: "fz-1", art: "fuehrerschein", titel: "FS", ts: "2026-12-02T10:00:00Z" },
  ],
});
const fahrten = [{ fahrzeug: { id: "fz-1" }, fahrten: [{ ma: "Erika Muster", tag: "2026-12-03", km: 40 }], summe: { anzahl: 3, km: 120, betrag: 36 } }];
const signale = [{ code: "fz_panne", fahrzeugId: "fz-2" }, { code: "fahrzeug_tuev_laeuft_ab", fahrzeugId: "fz-1" }];
const voll = (o = {}) => lesenInnenFuhrpark({ uebersicht: uebersicht(), signale, fahrten }, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE, ...o });

describe("Intérieur Fuhrpark", () => {
  const r = voll();
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("sans droit : verweigert ; clé AUS", () => {
    expect(lesenInnenFuhrpark({ uebersicht: uebersicht() }, { profil: "kraftstoff", heute: HEUTE, rechte: ["fuel"] })).toEqual({ domaene: "fuhrpark", verweigert: true });
    expect(lesenInnenFuhrpark({}, { heute: HEUTE })).toEqual({ domaene: "fuhrpark", verweigert: true });
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_fuhrpark_1218");
  });
  it("véhicules : état, TÜV (abgelaufen / bald / gültig), fahrer", () => {
    expect(ob("fahrzeug:fz-1").zustandText).toBe("unterwegs");
    expect(ob("fahrzeug:fz-1").werte.tuev).toBe("abgelaufen");
    expect(ob("fahrzeug:fz-2").werte.tuev).toBe("läuft bald ab");
    expect(ob("fahrzeug:fz-3").werte.tuev).toBe("gültig");
    expect(r.links).toContainEqual({ von: "fahrzeug:fz-1", nach: "mitarbeiter:ma-1", art: "gefahren_von" });
  });
  it("Zuordnungen en cours seulement, pannes, Anfragen, protocoles", () => {
    expect(ob("zuordnung:z1").zustand).toBe("offen");
    expect(ob("zuordnung:z0")).toBeUndefined();
    expect(ob("ereignis:e1").zustandText).toBe("bei der Leitung");
    expect(ob("ereignis:e3")).toBeUndefined();
    expect(ob("fahrzeuganfrage:q1").zustand).toBe("offen");
    expect(ob("protokoll:p1").werte.km).toBe(12000);
    expect(r.links).toContainEqual({ von: "ereignis:e1", nach: "fahrzeug:fz-2", art: "betrifft" });
  });
  it("Abläufe en cours", () => {
    const ab = (id) => r.ablaeufe.find((a) => a.ablaufId === id);
    expect(ab("fuhrpark_ablauf_schaden").objekte).toEqual(["ereignis:e1"]);
    expect(ab("fuhrpark_ablauf_reparatur_freigabe").objekte).toEqual(["ereignis:e1"]);
    expect(ab("fuhrpark_ablauf_anfrage").objekte).toEqual(["fahrzeuganfrage:q1"]);
    expect(ab("fuhrpark_ablauf_flotte").objekte).toEqual(["fahrzeug:fz-1", "fahrzeug:fz-2"]);
    expect(ab("fuhrpark_ablauf_flotte").schritte.find((s) => s.nr === 10).offen).toBe(2);
    expect(ab("fuhrpark_ablauf_austritt").laufend).toBe("nicht gelesen");
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    for (const id of ABLAUF_IDS) expect(ids.has(id), id).toBe(true);
  });
  it("aucun pas ni geste de Lohnabzug ; gestes existants avec lien", () => {
    const alle = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const g of r.gesten) { expect(alle.has(g.gesteId)).toBe(true); expect(g.gesteId).not.toMatch(/abzug|lohn/i); }
    for (const a of r.ablaeufe) for (const s of a.schritte) expect(s.titel).not.toMatch(/lohn|abzug/i);
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["fuhrpark.panneStatusSetzen"].link).toBe("/?ort=%2Ffzliste");
    expect(g["fuhrpark.panneStatusSetzen"].fuer).toEqual(["ereignis:e1"]);
    expect(g["fuhrpark.reparaturFreigeben"].link).toBe("/?ort=%2Ffzereignis");
    expect(g["fuhrpark.fahrzeugAnfrageStellen"].link).toBe("/?ort=%2Fma%2Fprofil");
  });
  it("signaux du domaine", () => {
    const s = Object.fromEntries(r.signale.map((x) => [x.code, x]));
    expect(s.fz_panne.objekte).toEqual(["fahrzeug:fz-2"]);
    expect(s.fahrzeug_bedarf.anzahl).toBe(0);
  });
  it("Versicherung, Kfz-Kosten, Postfach, ADAC, Fahrten (somme seulement)", () => {
    expect(ob("versicherung:v1").zustand).toBe("läuft bald ab");
    expect(ob("versicherung:v1").werte).toEqual({ beitrag: 1234.5, von: "2026-01-01", bis: "2026-12-31", status: "aktiv" });
    expect(ob("versicherung:v2").zustand).toBe("künftig");
    expect(r.ablaeufe.find((a) => a.ablaufId === "fuhrpark_ablauf_einstellungen").objekte).toEqual(["versicherung:v1"]);
    expect(ob("kfzkosten:k1").werte).toEqual({ art: "reparatur", betrag: 410.2, datum: "2026-12-05" });
    expect(ob("kfzkosten:k2")).toBeUndefined();
    expect(ob("kfzkosten:k3")).toBeUndefined();
    expect(ob("dokument:d1").werte).toEqual({ art: "tuev", datum: "2026-12-02" });
    expect(ob("dokument:d2")).toBeUndefined();
    expect(r.links).toContainEqual({ von: "dokument:d1", nach: "fahrzeug:fz-1", art: "abgelegt_bei" });
    expect(ob("fahrzeug:fz-1").werte.adac).toBe("ja");
    expect(ob("fahrzeug:fz-1").werte.adacBis).toBe("2027-06-30");
    expect(ob("fahrzeug:fz-1").werte.fahrten).toEqual({ anzahl: 3, km: 120, betrag: 36 });
    expect(r.stand.keinInneres).toEqual(["fuehrerschein: kein Inneres : persönliches Dokument."]);
  });
  it("jamais : coût de panne, Bußgeld, Abzug, permis, numéros, trajets ; noms seulement dans `namen`", () => {
    const { namen, ...rest } = r;
    const s = JSON.stringify(r);
    for (const v of ["4321.5", "88.88", "6666.66", "7777.77", "GEHEIM-FS", "Baustelle weit", "ADAC-GEHEIM", "VN-GEHEIM", "erika.pdf", "Bremsen", "2026-12-03"]) expect(s).not.toContain(v);
    expect(JSON.stringify(rest)).not.toMatch(/Erika|Max Probe|Ola/);
    expect(namen["mitarbeiter:ma-1"]).toBe("Erika Muster");
    expect(namen["mitarbeiter:ma-3"]).toBe("Ola Test");
  });
  it("règle des noms : bureau = vrais noms ; Mitarbeiter = « Du » ; autre = rien", () => {
    expect(voll({ profil: "teamleiter" }).namen["mitarbeiter:ma-2"]).toBe("Max Probe");
    const m = voll({ profil: "mitarbeiter", selbst: "ma-3" });
    expect(m.namen).toEqual({ "mitarbeiter:ma-3": "Du" });
    expect(JSON.stringify(m)).not.toMatch(/Erika|Max Probe|Ola/);
    expect(voll({ profil: "gast" }).namen).toBeUndefined();
  });
  it("sans source : nicht gelesen ; déterministe", () => {
    const leer = lesenInnenFuhrpark({}, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE });
    expect(leer.objekte).toEqual([]);
    expect(leer.nichtGelesen.map((x) => x.id)).toEqual(["uebersicht", "signale", "mitarbeiter", "fahrten"]);
    expect(leer.stand.kw).toBe("2026-W51");
    for (const a of leer.ablaeufe) expect(a.laufend).toBe("nicht gelesen");
    expect(JSON.stringify(voll())).toBe(JSON.stringify(r));
  });
  it("pureté H4", () => {
    const d = "src/modules/planspiel1215/lesen/innen/fuhrpark.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
  });
  it("N8, 24.12. : la forme des trajets lue depuis le 23.12. ({ tank, wagen }) et l'écran fermé ({ zu }) sont LUS, jamais « Fahrten: nicht gelesen. »", () => {
    const neu = lesenInnenFuhrpark({ uebersicht: uebersicht(), signale, fahrten: { tank: true, wagen: [{ id: "fz-1", fahrten: [{ tag: "2026-12-03", km: 40 }, { tag: "2026-12-04", km: null }] }] } }, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE });
    expect(neu.nichtGelesen.map((x) => x.id)).not.toContain("fahrten");
    expect(neu.objekte.find((o) => o.id === "fahrzeug:fz-1").werte.fahrten).toEqual({ anzahl: 2, km: 40 });
    const ohneTank = lesenInnenFuhrpark({ uebersicht: uebersicht(), signale, fahrten: { tank: false, wagen: [{ id: "fz-1", fahrten: [{ tag: "2026-12-03", km: 40 }] }] } }, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE });
    expect(ohneTank.objekte.find((o) => o.id === "fahrzeug:fz-1").werte.fahrten).toEqual({ anzahl: 1 });
    const zu = lesenInnenFuhrpark({ uebersicht: uebersicht(), signale, fahrten: { zu: true } }, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE });
    expect(zu.nichtGelesen.map((x) => x.id)).not.toContain("fahrten");
    const nie = lesenInnenFuhrpark({ uebersicht: uebersicht(), signale }, { profil: "fuhrpark", heute: HEUTE, rechte: RECHTE });
    expect(nie.nichtGelesen.map((x) => x.id)).toContain("fahrten");
  });
});
