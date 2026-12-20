// ============================================================
//  K-TEAM-ECRAN (compte 3, 19.12.2026) — la carte « Neue Baustelle » sur le Wochenplan V2 réel (concept 7.7, 7.8 ; R40-R43).
//  Données INVENTÉES au format que l'app dépose dans appStand (_echtWelt.js) ; absences au format d'antraege (typ, status,
//  mitarbeiterId, von, bis). Scènes : AUS (trois clés), octet AUS du Wochenplan réel (HTML identique à un montage sans la
//  carte), AN + contre-épreuve, R40-R43 par l'écran, droits (Plan / Anträge / Unterkunft), noms, prix, règles d'écran.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
// La paie n'est jamais chargée : les modules de paie atteints par EchtAnsicht.jsx (rechteKatalog → roles.js…) sont remplacés
// PAR NOM (noms d'export relevés chez les importeurs, recopiés de anschluss/__tests__/namen-verdikt-1219.test.jsx:7-9).
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren, appStand } from "../../../anschluss/appStand.js";
import { echtStand, echtWoche } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { aktuellerLeser } from "../../../anschluss/sicht.js";
import NeueBaustelleKarte from "../NeueBaustelleKarte.jsx";
import { teamEcranModell, eingeplantAusWochen, PREIS_TEXT } from "../modell.js";
import { TEAM_ECRAN } from "../schalter.js";

const ECHT = "concept:v2_echte_daten_1217", MOTOR = "concept:v2_team_unterkunft_1219";
const ALLE = { [ECHT]: "an", [MOTOR]: "an", [TEAM_ECRAN]: "an" };
const karte = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
const sichtbar = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });

const urlaub = (maId, von, bis) => ({ id: `a-${maId}-${von}`, typ: "urlaub", status: "genehmigt", mitarbeiterId: maId, von, bis, grund: "Kur" });
const leer = () => ({ ...echtWoche(), blocks: [] });   // KW 51 sans Schicht : personne n'est déjà planifié
// R40 : e01 (X) libre lundi seulement, e02 (Y) libre mardi seulement
const R40 = () => echtStand({ weeks: [leer()], week: leer(), antraege: [urlaub("e01", "2026-12-15", "2026-12-20"), urlaub("e02", "2026-12-14", "2026-12-14"), urlaub("e02", "2026-12-16", "2026-12-20")] });
// R41 : les deux libres lundi seulement
const R41 = () => echtStand({ weeks: [leer()], week: leer(), antraege: [urlaub("e01", "2026-12-15", "2026-12-20"), urlaub("e02", "2026-12-15", "2026-12-20")] });
const haus = (bel) => [{ id: "h1", name: "Haus am See", ort: "Musterstadt", betten: ["B1", "B2"], belegungen: bel }];

const als = (p) => { alsProfil(p); return aktuellerLeser(); };
const karteHtml = (stand, L, anfang) => r(h(NeueBaustelleKarte, { stand, L, anfang }));

describe("clé AUS : rien n'est calculé ni rendu", () => {
  it("aucune clé, ou une des trois AUS → null", () => {
    const L = als("teamleiter");
    for (const k of [{}, { [ECHT]: "an", [MOTOR]: "an" }, { [ECHT]: "an", [TEAM_ECRAN]: "an" }, { [MOTOR]: "an", [TEAM_ECRAN]: "an" }, { ...ALLE, [TEAM_ECRAN]: "ein" }]) {
      karte(k);
      expect(karteHtml(R40(), L, { auswahl: ["e01", "e02"] }), JSON.stringify(k)).toBe("");
      expect(teamEcranModell(R40(), { auswahl: ["e01"], L })).toBeNull();
    }
  });
  it("octet AUS : le Wochenplan V2 réel AUS = le même rendu AN privé EXACTEMENT du HTML de la carte ; contre-épreuve AN : la carte y est", async () => {
    const BASIS = { [ECHT]: "an", "concept:v2_ecran_wochenplan_1217": "an" };
    const { EchtWochenplan } = await import("../../../anschluss/EchtAnsicht.jsx");
    alsProfil("teamleiter"); appStandMelden(echtStand({ antraege: [urlaub("e02", "2026-12-16", "2026-12-16")] }), { an: () => true });
    karte(BASIS);
    const aus = r(h(EchtWochenplan));
    expect(aus).not.toContain("data-v2-team-ecran");
    expect(aus).toContain('data-tabelle="wochenplan-v2-echt"');   // l'hôte rend bien la semaine (le banc ne compare pas deux vides)
    karte({ ...BASIS, ...ALLE });
    const an = r(h(EchtWochenplan));
    const karteAllein = karteHtml(appStand(), aktuellerLeser());
    expect(karteAllein).toContain("data-v2-team-ecran");
    expect(an).toContain(karteAllein);
    expect(an.replace(karteAllein, "")).toBe(aus);
    expect(an.length - aus.length).toBe(karteAllein.length);
  });
});

describe("R40 · deux jours-personnes dispersés, par l'écran", () => {
  it("X libre lundi, Y libre mardi → aucune équipe complète, 2 Personentage, « 0 von 16 Std. bereit »", () => {
    karte(ALLE);
    const t = sichtbar(karteHtml(R40(), als("teamleiter"), { auswahl: ["e01", "e02"] }));
    expect(t).toContain("0 von 16 Std. bereit");
    expect(t).toContain("2 Personentage frei — getrennte Angabe, keine Teamaussage.");
    expect(t).toContain("Kein gemeinsamer Termin für das ganze Team (2 Personen)");
    expect(t).toMatch(/Ganzes Team frei( nein){7}/);
    expect(t).toMatch(/Personen frei 1 \/ 2 1 \/ 2 0 \/ 2/);
    expect(t).toContain("Person MA-02: Abwesend");   // le premier manque du lundi, jamais le motif
    expect(t).not.toContain("Kur");
  });
  it("une colonne par date possible : Mo 14.12.2026 … So 20.12.2026", () => {
    karte(ALLE);
    const html = karteHtml(R40(), als("teamleiter"), { auswahl: ["e01", "e02"] });
    const kopf = html.match(/data-tabelle="neue-baustelle-tage"><thead><tr>(.*?)<\/tr>/)[1];
    expect([...kopf.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map((m) => m[1])).toEqual(["Tag", "Mo 14.12.2026", "Di 15.12.2026", "Mi 16.12.2026", "Do 17.12.2026", "Fr 18.12.2026", "Sa 19.12.2026", "So 20.12.2026"]);
  });
});

describe("R41 · lundi commun, puis date imposée au mardi ; le plan ne change pas", () => {
  it("date négociable : lundi possible, 16 von 16 Std. ; date imposée mardi : 0 von 16 Std. ; l'état lu est intact", () => {
    karte(ALLE);
    const s = R41(); const vorher = JSON.stringify(s);
    const L = als("teamleiter");
    const frei = sichtbar(karteHtml(s, L, { auswahl: ["e01", "e02"] }));
    expect(frei).toContain("Gemeinsame Termine für das ganze Team (2 Personen): Mo 14.12.2026");
    expect(frei).toContain("16 von 16 Std. bereit");
    const di = sichtbar(karteHtml(s, L, { auswahl: ["e01", "e02"], fest: "2026-12-15" }));
    expect(di).toContain("0 von 16 Std. bereit");
    expect(di).toMatch(/Ganzes Team frei nein/);
    expect(JSON.stringify(s)).toBe(vorher);   // R41 : aucune écriture dans l'état lu (donc dans le plan)
  });
  it("jours déjà tenus au plan : « schon eingeplant » (semaine réelle de _echtWelt : MA-01 lundi et mardi de nuit)", () => {
    karte(ALLE);
    expect(eingeplantAusWochen([echtWoche()]).e01).toEqual(["2026-12-14", "2026-12-15"]);
    const t = sichtbar(karteHtml(echtStand(), als("teamleiter"), { auswahl: ["e01"] }));
    expect(t).toContain("Person MA-01: schon eingeplant");
    expect(t).toContain("Gemeinsame Termine für das ganze Team (1 Person): Mi 16.12.2026");
  });
});

describe("R42-R43 · nuitées-personnes nuit par nuit", () => {
  it("R42 : une personne, 5 nuits, une Belegung d'une nuit → 1 / 1 la première nuit, fehlt ensuite ; séjour fini à l'arrivée : rien", () => {
    karte(ALLE);
    const s = echtStand({ weeks: [leer()], week: leer(), antraege: [], unterkuenfte: haus([
      { id: "b1", maId: "e03", von: "2026-12-14", bis: "2026-12-14", bett: "B1" }, { id: "b0", maId: "e03", von: "2026-12-10", bis: "2026-12-13", bett: "B2" }]) });
    const m = teamEcranModell(s, { auswahl: ["e03"], tageNoetig: 5, L: als("teamleiter") });
    expect(m.naechte.map((n) => `${n.tag}:${n.nachgewiesen}/${n.soll}`)).toEqual(["Mo 14.12.2026:1/1", "Di 15.12.2026:0/1", "Mi 16.12.2026:0/1", "Do 17.12.2026:0/1", "Fr 18.12.2026:0/1"]);
    const t = sichtbar(karteHtml(s, als("teamleiter"), { auswahl: ["e03"], tageNoetig: 5 }));
    expect(t).toContain("1 von 5 Personennächten nachgewiesen, 4 offen.");
    expect(t).toMatch(/Person MA-03 nachgewiesen fehlt fehlt fehlt fehlt/);
  });
  it("R43 : même lit deux occupants → doppelt, aucun prouvé ; annulation exclue ; capacité ≠ preuve ; aucun nom de maison ni ville", () => {
    karte(ALLE);
    const s = echtStand({ weeks: [leer()], week: leer(), antraege: [], unterkuenfte: haus([
      { id: "x1", maId: "e03", von: "2026-12-14", bis: "2026-12-14", bett: "B1" }, { id: "x2", maId: "e04", von: "2026-12-14", bis: "2026-12-14", bett: "B1" },
      { id: "x3", maId: "e04", von: "2026-12-14", bis: "2026-12-14", bett: "B2", status: "storniert" }]) });
    const t = sichtbar(karteHtml(s, als("teamleiter"), { auswahl: ["e03", "e04"] }));
    expect(t).toContain("0 von 2 Personennächten nachgewiesen, 2 offen.");
    expect(t).toContain("2 Personennächte doppelt eingetragen — nichts davon gilt als nachgewiesen.");
    expect(t).toContain("1 stornierte Belegungen nicht gezählt.");
    expect(t).not.toMatch(/Haus am See|Musterstadt/);
  });
});

describe("droits, noms, sources non lues, prix", () => {
  it("sans droit Anträge ni Unterkunft (statistiker) : « nicht gelesen », jamais « Abwesend » ni un 0 ; noms d'un profil du bureau", () => {
    karte(ALLE);
    const s = { ...R40(), unterkuenfte: haus([]) };
    const t = sichtbar(karteHtml(s, als("statistiker"), { auswahl: ["e01", "e02"] }));
    expect(t).toContain("Abwesenheiten: nicht gelesen");
    expect(t).toContain("Unterkünfte: nicht gelesen");
    expect(t).toContain("Std. bereit: nicht gelesen (16 Std. angefragt)");
    expect(t).not.toContain("Abwesend");
    expect(t).not.toMatch(/\b0 von 16/);
    expect(t).toContain("Person MA-01");
  });
  it("Mitarbeiter : pas de carte (pas de Planspiel) ; profil sans droit Plan ou sans profil : pas de carte", () => {
    karte(ALLE);
    expect(karteHtml(R40(), als("mitarbeiter"), { auswahl: ["e01"] })).toBe("");
    rechteLeeren();
    expect(karteHtml(R40(), aktuellerLeser(), { auswahl: ["e01"] })).toBe("");
  });
  it("Stammdaten non lues → « Stammdaten: nicht gelesen », aucune équipe ; aucun id technique dans le texte", () => {
    karte(ALLE);
    const t = sichtbar(karteHtml({ ...R40(), sd: null }, als("teamleiter")));
    expect(t).toContain("Stammdaten: nicht gelesen");
    const v = sichtbar(karteHtml(R40(), als("teamleiter"), { auswahl: ["e01", "e02"] }));
    expect(v).not.toMatch(/\be0\d\b/);
  });
  // Décision D3 adoptée (a7ac50fdee4, train 6, COORD2 sur délégation du Chef, clé concept:v2_team_unterkunft_1219) : le moteur
  //  rend « Preis je Nacht: 55 € (simuliert) » ; l'écran le relaie tel quel. Avant D3 : PREIS_TEXT (« nicht festgelegt »).
  const PREIS_D3 = "Preis je Nacht: 55 € (simuliert).";
  it("prix : décision D3 (55 €, simuliert) → la phrase exacte du moteur, aucun autre € ; « Std. », jamais « h »", () => {
    karte(ALLE);
    for (const a of [[], ["e01", "e02"]]) {
      const t = sichtbar(karteHtml(R40(), als("teamleiter"), { auswahl: a }));
      expect(t.split(PREIS_D3).length - 1).toBe(1);
      expect(t).not.toContain(PREIS_TEXT);
      expect(t.replace(PREIS_D3, "")).not.toMatch(/€|EUR|nicht gemessen/);
      expect(t).not.toMatch(/\d\s?h\b/);
    }
  });
});

describe("règles d'écran sur le code du lot", () => {
  const DIR = path.join(process.cwd(), "src/modules/v2/ansicht/teamEcran1219");
  const quellen = fs.readdirSync(DIR).filter((n) => /\.(js|jsx)$/.test(n)).map((n) => [n, fs.readFileSync(path.join(DIR, n), "utf8")]);
  it("ni <select>, ni champ date, ni px (sauf 1px), ni lookbehind, ni couleur en dur ; tailles par les classes V2", () => {
    expect(quellen.length).toBeGreaterThanOrEqual(3);
    for (const [n, t] of quellen) {
      expect(t, n).not.toMatch(/<select|type="date"|type="time"/);
      expect(t.replace(/\b1px\b/g, ""), n).not.toMatch(/\d+px\b/);
      expect(t, n).not.toMatch(/\(\?<[=!]/);
      expect(t, n).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(/i);
    }
  });
  it("aucun import de paie dans le lot ; l'hôte n'ajoute que l'import et la ligne de la carte", () => {
    for (const [n, t] of quellen) expect(t, n).not.toMatch(/from\s+["'][^"']*(lohn|woche\.js|vertretungQuelle|AbwesenheitenView)/i);
    const host = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/anschluss/EchtAnsicht.jsx"), "utf8");
    expect(host.split("\n").filter((z) => /NeueBaustelleKarte/.test(z)).length).toBe(2);   // deux lignes EXISTANTES complétées (heute-woche-1218 ③ : même nombre de lignes que la base)
  });
});
