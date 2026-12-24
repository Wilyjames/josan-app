// ============================================================
//  ZWILLING · « Was wäre » COMPLET (lot T9, M10 04.12 ; clé client zwilling:was_waere_komplett_1204, AUS).
//  Mini-rendu sans DOM (mod-1111) pour l'écran ; DONNÉES INVENTÉES (ids d'Abläufe du câblage réel), aucun nom de personne.
//   ① simuliereSignal : sous-Abläufe `schritt:`, étapes bloquées et celles qui les attendent, durées, file (kapazitaet)
//   ② « Mehr Arbeit » : la cascade des suites, datée, fin, étapes bloquées, charge × N ; kapazitaet = file d'attente
//   ③ « Ereignis und Ausfall » : un fait ET une absence (simuliereSignal + verfuegbar) ; fin avec / sans l'absence
//   ④ câblage en vigueur : drahtKatalog (liens QE sous netz:draht_qe_1202) ; `schritt:` dans simNetz, jamais la paie
//   ⑤ « Jemand fällt aus » : les étapes suivies par le moteur (verlauf), hors celles d'un dossier ; illisible = « nicht gelesen »
//   ⑥ durées mesurées : médiane (≥ 5 cas) sinon délai ; l'écran le dit ; défaut = délais déclarés
//   ⑦ Besetzung : ni titulaire ni Vertretung = bloquée ; affectations non lues = « nicht gelesen », jamais « 0 »
//   ⑧ écran (clé AN) : 4 scénarios, calcul au clic, UNE lecture (le verlauf), 0 écriture ; ⑨ clé ; ⑩ garde-fous du source
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {   // la liste de la maison, réduite à son contrat (value, onChange) — comme le banc du lot S
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { DRAHT_VORSCHLAEGE, DRAHT_QE_SCHALTER } from "../../../lib/zwilling/drahtVorschlaege.js";
import { simuliereSignal, netzBauen } from "../../../lib/zwilling/ablaufNetz.js";
import { simNetz, ereignisListe } from "../wasWaere.js";
import { WAS_WAERE_KOMPLETT_SCHALTER, wasWaereKomplettAn, komplettDraehte, besetzungPruefer, dauerQuelle, motorLaeufe,
  ausfallKomplett, ereignisKomplett, mehrKomplett } from "../wasWaereKomplett.js";
import { LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const HEUTE = "2026-12-03";   // un jeudi
const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "qm", name: "QM" }, { id: "sicherung", name: "Sicherung" }];
const M = [
  { id: "neue_baustelle", name: "Neue Baustelle", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Sicherungspläne erstellen", frist_werktage: 3 }, { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2 }] },
  { id: "sicherungsplan", name: "Sicherungsplan", schritte: [{ nr: 1, funktion_id: "sicherung", titel: "Plan zeichnen", frist_werktage: 4 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Plan prüfen", frist_werktage: 1 }] },
  { id: "mietmaterial", name: "Mietmaterial", schritte: [{ nr: 1, funktion_id: "qm", titel: "Bestellen", frist_werktage: 2 }] },
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 2 }] },
  { id: "abwesenheit_ersatz", name: "Ersatz", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Ersatz suchen", frist_werktage: 1 }] },
  { id: "qm_jahresbewertung", name: "QM-Jahresbewertung", schritte: [{ nr: 1, funktion_id: "qm", titel: "Bewerten", frist_werktage: 2 }] },
  { id: "prozess_verbesserung", name: "Prozess verbessern", schritte: [{ nr: 1, funktion_id: "qm", titel: "Maßnahme", frist_werktage: 1 }] },
];
const haupt = (fid, extra = {}) => ({ funktion_id: fid, art: "haupt", gueltig_ab: "2026-01-01", ...extra });
const ZU = [haupt("verwaltung"), haupt("einsatzleitung"), haupt("qm"), haupt("sicherung")];
const ohne = (fid) => ZU.filter((z) => z.funktion_id !== fid);
const kette = (id, lage, modell = { id: "neue_baustelle", name: "Neue Baustelle" }) => ({ kette: { id, kontext: { folge: { modell } } }, lage });
const LAUFEND = [kette("k1", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2, stand: "erledigt" },
  { nr: 2, funktion_id: "einsatzleitung", titel: "Sicherungspläne erstellen", frist_werktage: 3, stand: "offen", aufgabe: { deadline: "2026-12-07" } },
  { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2, stand: "wartet" }])];
const VERLAUF = { stand: "x", vorgaenge: [
  { id: "v1", ablauf_id: "sicherungsplan", nr: 1, anlass: "a1", herkunft: "motor", funktion_id: "sicherung", frist: "2026-12-04", stand: "offen" },
  { id: "v2", ablauf_id: "neue_baustelle", nr: 3, anlass: "a2", herkunft: "motor", funktion_id: "verwaltung", frist: "2026-12-04", stand: "offen" },
  { id: "v2b", ablauf_id: "neue_baustelle", nr: 2, anlass: "a2", herkunft: "motor", funktion_id: "einsatzleitung", frist: "2026-12-03", stand: "geschlossen" },
  { id: "v3", ablauf_id: "neue_baustelle", nr: 2, anlass: "k1", herkunft: "dossier", funktion_id: "einsatzleitung", frist: "2026-12-07", stand: "offen" },
  { id: "v4", ablauf_id: "mietmaterial", nr: 1, anlass: "a3", herkunft: "motor", funktion_id: "qm", frist: null, stand: "geschlossen" }] };
const texte = (r, art) => ((r.listen || []).find((l) => l.art === art) || { zeilen: [] }).zeilen.map((z) => z.text);

afterEach(() => { schalterLeserSetzen(null); });

describe("① simuliereSignal — options neuves (absentes : le calcul d'hier, banc AUS)", () => {
  const netz = simNetz(M, DRAHT_VORSCHLAEGE, { unter: true });
  const sig = (opts = {}) => simuliereSignal(netzBauen({ ablaeufe: netz.ablaeufe, verknuepfungen: [...netz.verknuepfungen, { art: "startet", von: "x:start", nach: "neue_baustelle" }] }),
    { signal: "x:start", am: HEUTE, unter: true, ...opts });
  it("une étape qui EST un sous-Ablauf (schritt:neue_baustelle#2 → sicherungsplan) finit avec lui ; la fin démarre la suite (ende:)", () => {
    const r = sig();
    const z = (a, nr) => r.zeitlinie.find((x) => x.ablauf === a && x.nr === nr);
    expect([z("neue_baustelle", 1).tag, z("neue_baustelle", 1).faellig]).toEqual(["2026-12-03", "2026-12-07"]);
    // propre délai 3 → 10.12 ; le sous-Ablauf (4 + 1 jours ouvrés) → 14.12 : l'étape finit le 14.12
    expect(z("neue_baustelle", 2)).toMatchObject({ tag: "2026-12-07", faellig: "2026-12-14", unter: ["sicherungsplan"] });
    expect([z("sicherungsplan", 1).tag, z("sicherungsplan", 2).faellig]).toEqual(["2026-12-07", "2026-12-14"]);
    expect(z("neue_baustelle", 3).faellig).toBe("2026-12-16");
    expect(z("mietmaterial", 1)).toMatchObject({ tag: "2026-12-16", faellig: "2026-12-18" });   // F21 ende:neue_baustelle
    expect(r.signale.map((s) => s.signal)).toContain("schritt:neue_baustelle#2");
    // sans `unter` (le calcul d'hier) : aucun sous-Ablauf
    const hier = simuliereSignal(netzBauen({ ablaeufe: netz.ablaeufe, verknuepfungen: [...netz.verknuepfungen, { art: "startet", von: "x:start", nach: "neue_baustelle" }] }), { signal: "x:start", am: HEUTE });
    expect(hier.zeitlinie.some((x) => x.ablauf === "sicherungsplan")).toBe(false);
  });
  it("bloquée (verfuegbar → ab null) : l'étape, celles qui l'attendent (folgeBlockiert), et ni fin ni suite", () => {
    const r = sig({ verfuegbar: (f, t) => (f === "sicherung" ? { ab: null, grund: "unbesetzt" } : { ab: t }), folgeBlockiert: true });
    const st = Object.fromEntries(r.zeitlinie.map((x) => [`${x.ablauf}#${x.nr}`, x.stand]));
    expect(st).toEqual({ "neue_baustelle#1": "geplant", "neue_baustelle#2": "wartet", "neue_baustelle#3": "wartet", "sicherungsplan#1": "blockiert", "sicherungsplan#2": "wartet" });
    expect(r.blockiert).toEqual([{ ablauf: "sicherungsplan", nr: 1, funktion_id: "sicherung", ab: "2026-12-07", ebene: 1, bis: null, grund: "unbesetzt" }]);
    expect(r.zeitlinie.some((x) => x.ablauf === "mietmaterial")).toBe(false);
  });
  it("attente (ab plus tard) : l'étape commence ce jour-là, la suite se décale ; durée par étape (dauer)", () => {
    const r = sig({ verfuegbar: (f, t) => (f === "verwaltung" && t < "2026-12-10" ? { ab: "2026-12-10", grund: "ausfall" } : { ab: t }) });
    expect(r.zeitlinie[0]).toMatchObject({ ablauf: "neue_baustelle", nr: 1, tag: "2026-12-10", faellig: "2026-12-14", wartetBis: "2026-12-10" });
    expect(r.blockiert[0]).toMatchObject({ ab: "2026-12-03", bis: "2026-12-10", grund: "ausfall" });
    const d = sig({ dauer: (s) => (s.funktion_id === "verwaltung" ? 0 : 1) });
    expect(d.zeitlinie.find((x) => x.ablauf === "neue_baustelle" && x.nr === 1).faellig).toBe("2026-12-03");
  });
  it("kapazitaet : au plus n débuts par jour et par fonction — les suivants attendent (file) ; absente : aucune file", () => {
    const zwei = netzBauen({ ablaeufe: netz.ablaeufe, verknuepfungen: [...netz.verknuepfungen, { art: "startet", von: "x:2", nach: "mietmaterial" }, { art: "startet", von: "x:2", nach: "mietmaterial" }] });
    expect(simuliereSignal(zwei, { signal: "x:2", am: HEUTE }).zeitlinie.map((x) => x.tag)).toEqual([HEUTE, HEUTE]);
    expect(simuliereSignal(zwei, { signal: "x:2", am: HEUTE, kapazitaet: { qm: 1 } }).zeitlinie.map((x) => x.tag)).toEqual([HEUTE, "2026-12-04"]);
  });
});

describe("② Mehr Arbeit — la cascade complète", () => {
  it("sous-Abläufe et suites, datés ; fin ; charge × N ; aujourd'hui compté", () => {
    const r = mehrKomplett({ modelle: M, funktionen: F, laufend: LAUFEND, draehte: DRAHT_VORSCHLAEGE, ablaufId: "neue_baustelle", anzahl: 3, heute: HEUTE, zuordnungen: ZU });
    expect(r).toMatchObject({ gueltig: true, ende: "2026-12-18", ablaeufe: 3, schritteJeStart: 6, summe: 18, nichtGelesen: [], blockiert: { dauerhaft: 0, wartend: 0, zeitweise: 0 } });
    expect(r.satz).toBe("Mit 3 weiteren «Neue Baustelle» ab 03.12. laufen 3 Abläufe je Start mit zusammen 18 Schritten; fertig am 18.12. "
      + "Am stärksten belastet: Einsatzleitung (7 offene Schritte, heute 1). Kein Schritt ist gesperrt.");
    expect(texte(r, "last")).toEqual(["Einsatzleitung: +6 → 7 (heute 1)", "Verwaltung: +6 → 7 (heute 1)", "QM: +3 → 3 (heute 0)", "Sicherung: +3 → 3 (heute 0)"]);
    expect(texte(r, "tage")).toEqual(["03.12. Verwaltung: Angebot (Neue Baustelle)",
      "07.12. Einsatzleitung: Sicherungspläne erstellen (Neue Baustelle) — eigener Ablauf: Sicherungsplan",
      "07.12. Sicherung: Plan zeichnen (Sicherungsplan)", "11.12. Einsatzleitung: Plan prüfen (Sicherungsplan)",
      "14.12. Verwaltung: Rechnung (Neue Baustelle)", "16.12. QM: Bestellen (Mietmaterial)"]);
    expect(r.listen.map((l) => l.titel)).toEqual(["Belastung je Funktion", "Tag für Tag (ein Start)"]);
  });
  it("une fonction sans titulaire ni Vertretung : l'étape bloquée, celles qui l'attendent ; « planbar bis »", () => {
    const r = mehrKomplett({ modelle: M, funktionen: F, laufend: [], draehte: DRAHT_VORSCHLAEGE, ablaufId: "neue_baustelle", anzahl: 2, heute: HEUTE, zuordnungen: ohne("sicherung") });
    expect(r.blockiert).toEqual({ dauerhaft: 2, wartend: 6, zeitweise: 0 });
    expect(r.satz).toContain("planbar bis 07.12.");
    expect(r.satz).toContain("2 Schritte sind blockiert, 6 weitere warten darauf — dort ist kein Ende absehbar.");
    expect(texte(r, "blockiert")).toEqual(["Sicherung: Plan zeichnen (Sicherungsplan) — blockiert: keine Besetzung (weder Haupt noch Vertretung)",
      "Einsatzleitung: Sicherungspläne erstellen (Neue Baustelle) — wartet auf einen blockierten Schritt",
      "Verwaltung: Rechnung (Neue Baustelle) — wartet auf einen blockierten Schritt", "Einsatzleitung: Plan prüfen (Sicherungsplan) — wartet auf einen blockierten Schritt"]);
    expect(r.ende).toBe("2026-12-07");
  });
  it("kapazitaet (sans écran, pour T7) : les N départs se partagent la fonction — la fin recule ; absent : comportement d'hier (aucune file)", () => {
    const a = { modelle: M, funktionen: F, laufend: [], draehte: DRAHT_VORSCHLAEGE, ablaufId: "neue_baustelle", anzahl: 3, heute: HEUTE, zuordnungen: ZU };
    expect(mehrKomplett(a).ende).toBe("2026-12-18");
    const k = mehrKomplett({ ...a, kapazitaet: { einsatzleitung: 1 } });
    expect(k.ende).toBe("2026-12-22");
    expect(k.summe).toBe(18);
    expect(k.schritteJeStart).toBeNull();
  });
  it("dossiers non lus : « nicht gelesen », jamais 0 ; plafonds d'hier", () => {
    const r = mehrKomplett({ modelle: M, funktionen: F, laufend: null, draehte: DRAHT_VORSCHLAEGE, ablaufId: "mietmaterial", anzahl: 2, heute: HEUTE, zuordnungen: ZU });
    expect(r.nichtGelesen).toEqual(["laufende Abläufe"]);
    expect(texte(r, "last")).toEqual(["QM: +2 (heute nicht gelesen)"]);
    expect(mehrKomplett({ modelle: M, funktionen: F, ablaufId: "mietmaterial", anzahl: 51, heute: HEUTE }).gueltig).toBe(false);
    expect(mehrKomplett({ modelle: null, funktionen: F, ablaufId: "mietmaterial", anzahl: 1, heute: HEUTE }).nichtGelesen).toEqual(["Abläufe"]);
  });
});

describe("③ Ereignis und Ausfall (combiné)", () => {
  const liste = ereignisListe(M, DRAHT_VORSCHLAEGE);
  const unfall = liste.find((e) => e.text === "Arbeitsunfall").id;
  it("l'absence sans Vertretung décale la cascade ; la fin sans l'absence est dite", () => {
    const r = ereignisKomplett({ modelle: M, funktionen: F, draehte: DRAHT_VORSCHLAEGE, ereignisId: unfall, heute: HEUTE, zuordnungen: ZU,
      ausfall: { funktionId: "verwaltung", abTag: 0, tage: 5 } });
    expect(r).toMatchObject({ gueltig: true, ende: "2026-12-11", endeOhne: "2026-12-09", von: "2026-12-03", bis: "2026-12-07", gedeckt: false, blockiert: { zeitweise: 1, dauerhaft: 0, wartend: 0 } });
    expect(r.satz).toBe("Wenn am 03.12. «Arbeitsunfall» passiert und Verwaltung vom 03.12. bis 07.12. fehlt, laufen 2 Abläufe mit 3 Schritten; fertig am 11.12. "
      + "(ohne den Ausfall: 09.12.). Am meisten Arbeit: Verwaltung (2 Schritte). 1 Schritt wartet auf Besetzung.");
    expect(texte(r, "tage")).toEqual(["03.12. Einsatzleitung: Aufnehmen (Arbeitsunfall)", "08.12. Verwaltung: Melden (Arbeitsunfall) — erst nach dem Ausfall",
      "10.12. Verwaltung: Ersatz suchen (Ersatz)"]);
    expect(texte(r, "blockiert")).toEqual(["Verwaltung: Melden (Arbeitsunfall) — kann erst am 08.12. beginnen statt am 04.12. (Ausfall ohne Vertretung)"]);
  });
  it("avec une Vertretung : rien ne bouge, la Vertretung est dite (comptée, jamais nommée)", () => {
    const zu = [...ZU, { funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", profil_id: "p-geheim" }];
    const r = ereignisKomplett({ modelle: M, funktionen: F, draehte: DRAHT_VORSCHLAEGE, ereignisId: unfall, heute: HEUTE, zuordnungen: zu,
      ausfall: { funktionId: "verwaltung", abTag: 0, tage: 5 } });
    expect([r.ende, r.endeOhne]).toEqual(["2026-12-09", "2026-12-09"]);
    expect(r.satz).toContain("(wie ohne den Ausfall).");
    expect(texte(r, "tage")[1]).toBe("04.12. Verwaltung: Melden (Arbeitsunfall) — Vertretung");
    expect(texte(r, "ausserdem")).toEqual(["Vertretung für Verwaltung: ja (1)"]);
    expect(JSON.stringify(r)).not.toMatch(/p-geheim|profil/);
  });
  it("entrées hors bornes refusées ; sans absence : le scénario ② complet", () => {
    expect(ereignisKomplett({ modelle: M, funktionen: F, draehte: DRAHT_VORSCHLAEGE, ereignisId: unfall, heute: HEUTE, ausfall: { funktionId: "verwaltung", tage: 61 } }).gueltig).toBe(false);
    const r = ereignisKomplett({ modelle: M, funktionen: F, draehte: DRAHT_VORSCHLAEGE, ereignisId: unfall, heute: HEUTE, zuordnungen: ZU });
    expect([r.ende, r.endeOhne, r.von]).toEqual(["2026-12-09", null, undefined]);
  });
});

describe("④ câblage en vigueur : drahtKatalog (QE) et schritt:", () => {
  it("netz:draht_qe_1202 AN : la fin de la QM-Jahresbewertung démarre « Prozess verbessern » (F22) ; AUS : non", () => {
    const lauf = () => mehrKomplett({ modelle: M, funktionen: F, laufend: [], ablaufId: "qm_jahresbewertung", anzahl: 1, heute: HEUTE, zuordnungen: ZU });
    schalterLeserSetzen(() => ({ [DRAHT_QE_SCHALTER]: "aus" }));
    expect(komplettDraehte()).toBe(DRAHT_VORSCHLAEGE);
    expect(texte(lauf(), "tage")).toEqual(["03.12. QM: Bewerten (QM-Jahresbewertung)"]);
    schalterLeserSetzen(() => ({ [DRAHT_QE_SCHALTER]: "an" }));
    expect(komplettDraehte().map((d) => d.id)).toContain("F22");
    expect(texte(lauf(), "tage")).toEqual(["03.12. QM: Bewerten (QM-Jahresbewertung)", "07.12. QM: Maßnahme (Prozess verbessern)"]);
  });
  it("simNetz : les sous-Abläufe `schritt:` seulement avec `unter` ; jamais un lien de paie", () => {
    const d = [...DRAHT_VORSCHLAEGE, { id: "U99", von: "schritt:neue_baustelle#3", nach: "mietmaterial", wirkung: "startet", schutz: ["paie"] }];
    const hier = simNetz(M, d).verknuepfungen.filter((v) => v.von.startsWith("schritt:"));
    const voll = simNetz(M, d, { unter: true }).verknuepfungen.filter((v) => v.von.startsWith("schritt:"));
    expect(hier).toEqual([]);
    expect(voll.length).toBe(DRAHT_VORSCHLAEGE.filter((x) => x.von.startsWith("schritt:")).length);
    expect(voll.some((v) => v.von === "schritt:neue_baustelle#3" && v.nach === "mietmaterial")).toBe(false);
    expect(voll.some((v) => v.von === "schritt:neue_baustelle#3" && v.nach === "fahrzeug_nehmen")).toBe(true);   // U02
  });
});

describe("⑤ Jemand fällt aus — dossiers ET étapes suivies par le moteur", () => {
  it("motorLaeufe : étapes ouvertes, hors dossier et hors fermées ; une par (Ablauf, anlass), suivie du modèle ; illisible = null", () => {
    const m = motorLaeufe(VERLAUF, M);
    expect(m.map((x) => [x.kette.kontext.folge.modell.id, x.lage.map((s) => `${s.nr}:${s.stand}`)])).toEqual([
      ["neue_baustelle", ["3:offen"]], ["sicherungsplan", ["1:offen", "2:wartet"]]]);
    for (const v of [null, undefined, { fehler: "x" }, { vorgaenge: "x" }, []]) expect(motorLaeufe(v, M)).toBeNull();
  });
  it("l'absence touche aussi une étape du moteur ; une fonction sans titulaire y est dite bloquée", () => {
    const r = ausfallKomplett({ modelle: M, funktionen: F, laufend: LAUFEND, motor: VERLAUF, zuordnungen: ohne("sicherung"), funktionId: "verwaltung", abTag: 0, tage: 10, heute: HEUTE });
    expect(r).toMatchObject({ gueltig: true, schritte: 2, ablaeufe: 2, motorSchritte: 1, motorOffen: 2, ende: "2026-12-16", blockiert: { dauerhaft: 1, wartend: 1, zeitweise: 0 } });
    expect(r.satz).toBe("Wenn Verwaltung vom 03.12. bis 12.12. fehlt, bleiben 2 Schritte in 2 Abläufen liegen, davon 1 vom Netz verfolgt; spätestes Ende: 16.12. "
      + "Außerdem sind 2 weitere Schritte ohne Besetzung gesperrt.");
    expect(texte(r, "betroffen")).toEqual(["Neue Baustelle: Rechnung — Ende 09.12. → 16.12.", "Neue Baustelle (vom Netz verfolgt): Rechnung — Ende 04.12. → 16.12."]);
    expect(texte(r, "blockiert")).toEqual(["Sicherung: Plan zeichnen (Sicherungsplan (vom Netz verfolgt)) — blockiert: keine Besetzung (weder Haupt noch Vertretung)",
      "Einsatzleitung: Plan prüfen (Sicherungsplan (vom Netz verfolgt)) — wartet auf einen blockierten Schritt"]);
    expect(texte(r, "ausserdem")).toContain("Vom Netz verfolgte Schritte: 2 offen (ohne die aus laufenden Abläufen)");
  });
  it("verlauf illisible : « nicht gelesen » (jamais 0) ; les dossiers restent comptés ; tout illisible : la phrase d'hier", () => {
    const r = ausfallKomplett({ modelle: M, funktionen: F, laufend: LAUFEND, motor: null, zuordnungen: ZU, funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(r.nichtGelesen).toEqual(["vom Netz verfolgte Schritte"]);
    expect(r.motorOffen).toBeNull();
    expect(texte(r, "ausserdem")).toContain("Vom Netz verfolgte Schritte: nicht gelesen");
    expect(r.schritte).toBe(1);
    const b = ausfallKomplett({ modelle: M, funktionen: F, laufend: null, motor: null, zuordnungen: ZU, funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(b.satz).toBe("Wenn Verwaltung 10 Tage fehlt: die laufenden Abläufe sind nicht gelesen.");
    expect(b.nichtGelesen).toEqual(["laufende Abläufe", "vom Netz verfolgte Schritte"]);
  });
  it("avec une Vertretung : elle reprend, la fin reste ; les mêmes entrées refusées qu'hier", () => {
    const r = ausfallKomplett({ modelle: M, funktionen: F, laufend: LAUFEND, motor: VERLAUF, zuordnungen: [...ZU, { funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01" }],
      funktionId: "verwaltung", tage: 10, heute: HEUTE });
    expect(r.satz).toBe("Wenn Verwaltung vom 03.12. bis 12.12. fehlt, übernimmt die Vertretung 2 Schritte in 2 Abläufen, davon 1 vom Netz verfolgt.");
    expect(texte(r, "betroffen")).toEqual(["Neue Baustelle: Rechnung — die Vertretung übernimmt, Ende bleibt 09.12.",
      "Neue Baustelle (vom Netz verfolgt): Rechnung — die Vertretung übernimmt, Ende bleibt 04.12."]);
    expect(ausfallKomplett({ modelle: M, funktionen: F, laufend: [], funktionId: "verwaltung", abTag: 61, heute: HEUTE }).gueltig).toBe(false);
    expect(ausfallKomplett({ modelle: M, funktionen: F, laufend: [], funktionId: "", heute: HEUTE }).gueltig).toBe(false);
  });
});

describe("⑥ durées mesurées", () => {
  const MESS = { tage: 30, schritte: [{ ablauf_id: "neue_baustelle", nr: 1, n: 6, median_wt: 5 }, { ablauf_id: "sicherungsplan", nr: 1, n: 3, median_wt: 1 }] };
  const a = { modelle: M, funktionen: F, laufend: [], draehte: DRAHT_VORSCHLAEGE, ablaufId: "neue_baustelle", anzahl: 1, heute: HEUTE, zuordnungen: ZU };
  it("défaut : les délais déclarés (le comportement d'hier) ; dit à l'écran", () => {
    const r = mehrKomplett({ ...a, messung: MESS });
    expect(r.ende).toBe("2026-12-18");
    expect(r.dauerText).toBe("Dauer: jeder Schritt so lange wie seine Frist (Werktage, Feiertage RP).");
  });
  it("« gemessen » : la médiane là où c’est mesuré, dès le premier cas (24.12, hier 5) (Angebot 5 j. au lieu de 2, Sicherungsplan 1 j.) ; sinon le délai ; l'écran compte les deux", () => {
    const r = mehrKomplett({ ...a, messung: MESS, dauerModus: "gemessen" });
    expect(texte(r, "tage")[0]).toBe("03.12. Verwaltung: Angebot (Neue Baustelle)");
    expect(texte(r, "tage")[1]).toBe("10.12. Einsatzleitung: Sicherungspläne erstellen (Neue Baustelle) — eigener Ablauf: Sicherungsplan");
    expect(r.ende).toBe("2026-12-21");
    expect(r.dauerText).toBe("Dauer: 2 Schritte wie gemessen (Median), 4 nach Frist (keine Messung).");
    expect(r.nichtGelesen).toEqual([]);
  });
  it("mesure illisible ou absente : tout au délai, et « nicht gelesen » ; sans cas suffisants : dit", () => {
    for (const m of [undefined, null, { fehler: "x" }]) {
      const r = mehrKomplett({ ...a, messung: m, dauerModus: "gemessen" });
      expect(r.ende).toBe("2026-12-18");
      expect(r.dauerText).toBe("Dauer: Messung nicht gelesen — jeder Schritt so lange wie seine Frist.");
      expect(r.nichtGelesen).toContain("Messung");
    }
    const w = dauerQuelle({ modus: "gemessen", messung: { tage: 30, schritte: [] } });
    w.dauer({ nr: 1, frist_werktage: 2 }, "x");
    expect(w.text()).toBe("Dauer: für diese Schritte gibt es noch keine Messung — jeder Schritt so lange wie seine Frist.");
  });
  it("les dossiers d'une absence suivent la même durée (Angebot mesuré 5 j. : l'étape suivante sort de l'absence)", () => {
    const lauf = [kette("k9", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2, stand: "offen" }, { nr: 2, funktion_id: "einsatzleitung", titel: "S", frist_werktage: 1, stand: "wartet" }])];
    const b = { modelle: M, funktionen: F, laufend: lauf, motor: { vorgaenge: [] }, zuordnungen: ZU, funktionId: "einsatzleitung", abTag: 20, tage: 1, heute: HEUTE };
    expect(ausfallKomplett(b).satz).toContain("bleibt in den laufenden Abläufen nichts liegen");
    // absence le 07.12 : au délai, « S » commence le 07.12 (touchée) ; mesurée, le 10.12 (hors absence)
    expect(ausfallKomplett({ ...b, abTag: 4 }).satz).toContain("bleibt 1 Schritt in 1 Ablauf liegen");
    expect(ausfallKomplett({ ...b, abTag: 4, messung: MESS, dauerModus: "gemessen" }).satz).toContain("bleibt in den laufenden Abläufen nichts liegen");
  });
});

describe("⑦ Besetzung", () => {
  it("titulaire, Vertretung, personne, fonction archivée, affectation future", () => {
    const zu = [haupt("verwaltung"), { funktion_id: "qm", art: "vertretung", gueltig_ab: "2026-01-01" }, haupt("sicherung", { gueltig_ab: "2026-12-15" }),
      haupt("einsatzleitung", { archiviert_am: "2026-05-01" })];
    const { pruefer, gelesen } = besetzungPruefer({ zuordnungen: zu, funktionen: [...F, { id: "alt", name: "Alt", archiviert: true }] });
    expect(gelesen).toBe(true);
    expect(pruefer("verwaltung", HEUTE)).toEqual({ ab: HEUTE });
    expect(pruefer("qm", HEUTE)).toEqual({ ab: HEUTE, vertreten: true });
    expect(pruefer("einsatzleitung", HEUTE)).toEqual({ ab: null, grund: "unbesetzt" });
    expect(pruefer("sicherung", HEUTE)).toEqual({ ab: "2026-12-15", grund: "unbesetzt" });
    expect(pruefer("alt", HEUTE)).toEqual({ ab: null, grund: "funktion_fehlt" });
  });
  it("affectations non lues : personne n'est déclaré bloqué, l'écran dit « nicht gelesen » — jamais « Kein Schritt ist gesperrt »", () => {
    const r = mehrKomplett({ modelle: M, funktionen: F, laufend: [], draehte: DRAHT_VORSCHLAEGE, ablaufId: "neue_baustelle", anzahl: 1, heute: HEUTE, zuordnungen: null });
    expect(r.nichtGelesen).toEqual(["Besetzung"]);
    expect(r.satz).toContain("Gesperrte Schritte: nicht gelesen (Besetzung).");
    expect(r.satz).not.toContain("Kein Schritt ist gesperrt");
    expect(texte(r, "blockiert")[0]).toBe("Besetzung (Haupt / Vertretung): nicht gelesen — gesperrte Schritte unbekannt");
    const a = ausfallKomplett({ modelle: M, funktionen: F, laufend: LAUFEND, motor: VERLAUF, zuordnungen: null, funktionId: "verwaltung", tage: 2, heute: HEUTE });
    expect(a.satz).toContain("Weitere gesperrte Schritte: nicht gelesen (Besetzung).");
  });
});

// ------------------------------------------------------------
//  ⑧ L'ÉCRAN (clé AN)
// ------------------------------------------------------------
const KARTE_AN = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", [WAS_WAERE_KOMPLETT_SCHALTER]: "an" };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, wasWaere: true };
const MESS_START = { tage: 30, von: "2026-11-03", bis: "2026-12-02", gesamt: { n: 10, median_wt: 2, mit_frist: 9, im_soll: 8 },
  schritte: [{ ablauf_id: "neue_baustelle", nr: 1, n: 6, median_wt: 5 }], funktionen: [], engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
const START = { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: MESS_START };
const karte = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "was-waere");
const knopf = (r, attr, wert) => r.finde((k) => k.tag === "button" && k.props[attr] === wert)[0];
let schreibt; let rufe;
beforeEach(() => {
  zuruecksetzen(); schreibt = vi.fn(); rufe = [];
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem: schreibt } };
  _bancNetzClientSetzen({ rpc: async (n, a) => { rufe.push([n, a]); return { data: {}, error: null }; } });
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); delete globalThis.window; });

describe("⑧ écran, clé AN", () => {
  const el = (repo, extra = {}) => createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: ohne("sicherung"), an: AN, jetzt: JETZT, start: START, steuerungRepo: repo, ...extra });
  it("quatre scénarios ; calcul au clic ; UNE lecture (le verlauf, au 1er « Durchspielen » de ①) ; 0 écriture, 0 geste", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    const repo = { verlauf: vi.fn(async () => VERLAUF), versionen: vi.fn() };
    const gesten = { starten: vi.fn(), weitergeben: vi.fn(), liste: vi.fn() };
    const e = el(repo, { gesten });
    zeichnen(e); await ruhe(); let r = zeichnen(e);
    const vorher = { rufe: rufe.length, schreibt: schreibt.mock.calls.length };
    expect(karte(r).length).toBe(1);
    expect(r.finde((k) => k.tag === "button" && k.props["data-wasw-szenario"]).map((k) => k.props["data-wasw-szenario"])).toEqual(["ausfall", "ereignis", "kombi", "mehr"]);
    expect(repo.verlauf).not.toHaveBeenCalled();
    for (const a of ["ausfall", "ereignis", "kombi", "mehr"]) {
      knopf(r, "data-wasw-szenario", a).props.onClick(); r = zeichnen(e);
      expect(r.finde((k) => k.props && k.props["data-wasw-feld"] === "dauer").length, a).toBe(1);
      expect(r.finde((k) => k.props && k.props["data-wasw-satz"] !== undefined).length, a).toBe(0);
      knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(e); await ruhe(); r = zeichnen(e);
      expect(r.finde((k) => k.props && k.props["data-wasw-ergebnis"] === a).length, a).toBe(1);
      expect(r.finde((k) => k.props && k.props["data-wasw-dauer"] !== undefined).length, a).toBe(1);
    }
    knopf(r, "data-wasw-szenario", "ausfall").props.onClick(); r = zeichnen(e);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); await ruhe(); r = zeichnen(e);
    expect(repo.verlauf).toHaveBeenCalledTimes(1);   // lu une fois, gardé
    expect(repo.verlauf).toHaveBeenCalledWith(28);
    expect(r.allesText()).toContain("davon 1 vom Netz verfolgt");
    expect(r.finde((k) => k.props && k.props["data-wasw-teil"] === "blockiert").length).toBe(1);
    expect(rufe.length).toBe(vorher.rufe);
    expect(schreibt.mock.calls.length).toBe(vorher.schreibt);
    for (const f of Object.values(gesten)) expect(f).not.toHaveBeenCalled();
    expect(repo.versionen).not.toHaveBeenCalled();
  });
  it("kombi : la phrase combinée ; durées mesurées choisies : l'écran le dit", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    const e = el({ verlauf: async () => VERLAUF });
    let r = zeichnen(e);
    knopf(r, "data-wasw-szenario", "kombi").props.onClick(); r = zeichnen(e);
    const feld = (n) => r.finde((k) => k.props && k.props["data-wasw-feld"] === n)[0];
    expect(["ereignis", "ab", "funktion", "ausAb", "tage", "dauer"].every((n) => feld(n))).toBe(true);
    feld("dauer").props.onChange({ target: { value: "gemessen" } }); r = zeichnen(e);
    feld("ereignis").props.onChange({ target: { value: ereignisListe(M, DRAHT_VORSCHLAEGE).find((x) => x.text === "Neue Baustelle").id } }); r = zeichnen(e);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(e); await ruhe(); r = zeichnen(e);
    expect(r.allesText()).toMatch(/Wenn am \d\d\.12\. «.*» passiert und .* fehlt, laufen/);
    expect(r.allesText()).toContain("wie gemessen (Median)");
  });
  it("verlauf illisible : « nicht gelesen » ; relu au clic suivant", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    const repo = { verlauf: vi.fn(async () => ({ fehler: "Die Steuerung konnte nicht geladen werden.", code: "55000" })) };
    const e = el(repo);
    let r = zeichnen(e);
    knopf(r, "data-wasw-szenario", "ausfall").props.onClick(); r = zeichnen(e);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); await ruhe(); r = zeichnen(e);
    expect(r.allesText()).toContain("Vom Netz verfolgte Schritte: nicht gelesen");
    expect(r.allesText()).toContain("nicht gelesen: vom Netz verfolgte Schritte");
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); await ruhe(); r = zeichnen(e);
    expect(repo.verlauf).toHaveBeenCalledTimes(2);
  });
  it("pendant la lecture : « Wird gelesen … », bouton gris", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    let los; const repo = { verlauf: vi.fn(() => new Promise((res) => { los = res; })) };
    const e = el(repo);
    let r = zeichnen(e);
    knopf(r, "data-wasw-szenario", "ausfall").props.onClick(); r = zeichnen(e);
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(e);
    expect(r.finde((k) => k.props && k.props["data-wasw-liest"] !== undefined).length).toBe(1);
    expect(knopf(r, "data-wasw-geste", "rechnen").props.disabled).toBe(true);
    los(VERLAUF); await ruhe(); r = zeichnen(e);
    expect(r.finde((k) => k.props && k.props["data-wasw-liest"] !== undefined).length).toBe(0);
    expect(r.finde((k) => k.props && k.props["data-wasw-ergebnis"] === "ausfall").length).toBe(1);
  });
});

describe("⑨ clé", () => {
  it("seul « an » allume, et seulement avec tagesbericht:netz", () => {
    expect(WAS_WAERE_KOMPLETT_SCHALTER).toBe("zwilling:was_waere_komplett_1204");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [WAS_WAERE_KOMPLETT_SCHALTER]: "an" }));
    expect(wasWaereKomplettAn()).toBe(true);
    for (const k of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, [WAS_WAERE_KOMPLETT_SCHALTER]: "AN" }, { ...KARTE_NETZ, [WAS_WAERE_KOMPLETT_SCHALTER]: "aus" },
      { ...KARTE_NETZ, "tagesbericht:netz": "aus", [WAS_WAERE_KOMPLETT_SCHALTER]: "an" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(wasWaereKomplettAn(), JSON.stringify(k)).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(wasWaereKomplettAn()).toBe(false);
  });
});

describe("⑩ garde-fous du source", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/wasWaereKomplett.js"), "utf8");
  it("aucun appel, aucune écriture, aucune horloge, aucun module de paie", () => {
    expect(src).not.toMatch(/\.rpc\(|(?<!Array)\.from\(|insert|upsert|\.update\(|\.delete\(|fetch\(|localStorage|Date\.now|new Date\(/);
    expect(src).not.toMatch(/from "[^"]*(lohn|abrechnung|stundenzettel|payroll)[^"]*"/i);
  });
});
