// ============================================================
//  TAGESBERICHT · G2 — LA LOGIQUE PURE DES CHAÎNES DE FONCTIONS (ablauf.js). Données inventées.
//   ① le modèle : une liste de 1 à 8 étapes, sans retour, sans récursion, sans lien — un refus nommé par règle
//   ② la copie figée (gelée en profondeur, indépendante du modèle) ; le contexte du dossier (rekursion, anlass)
//   ③ jours ouvrés (week-end, fériés RP) pour la Frist
//   ④ le porteur : 0 → nicht_besetzt, ≥ 2 → mehrdeutig (jamais un choix au hasard), illisible → empfaenger_ungelesen
//   ⑤ la tâche d'une étape : liste FERMÉE de champs, aucun lien (P5, fonction Lohn comprise)
//   ⑥ l'état vivant (folgeLage) et le relais par geste décidé avant toute écriture (weitergabePruefen)
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ablaufPruefen, ablaufKopie, ablaufNutzlast, kennungAus, folgeKontextFehler, folgeDossierTeil, folgeAufgabeId,
  werktagePlus, istWerktag, empfaengerAus, folgeAufgabeEntwurf, FOLGE_AUFGABE_FELDER, meineFolgeAufgaben, folgeLage,
  weitergabePruefen, weitergebenText, folgeNrVonAufgabe, ABLAUF_REFUS, ABLAUF_MAX_SCHRITTE, FOLGE_KETTE,
} from "../ablauf.js";

const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }, { id: "lohn", name: "Lohn" },
  { id: "weg", name: "Weg", archiviert: true }];
const s = (nr, funktion_id, titel = "Schritt", frist_werktage = 2) => ({ nr, funktion_id, titel, frist_werktage });
const M = { id: "monatsabschluss", name: "Monatsabschluss", version: 3, schritte: [s(1, "tank"), s(2, "ln", "LN", 1), s(3, "lohn", "An Lohn", 3)] };
const code = (r) => (r && r.refus ? r.refus.code : "ok");

describe("① le modèle — refus nommés", () => {
  it("TÉMOIN POSITIF : un modèle de 3, puis de 8 étapes passe", () => {
    expect(ablaufPruefen(M, { funktionen: F })).toEqual({ ok: true });
    expect(code(ablaufPruefen({ ...M, schritte: Array.from({ length: 8 }, (_, i) => s(i + 1, "tank")) }, { funktionen: F }))).toBe("ok");
  });
  const FAELLE = [
    ["ohne_modell", null],
    ["id", { ...M, id: "Monat!" }],
    ["name", { ...M, name: " " }],
    ["leer", { ...M, schritte: [] }],
    ["zu_lang", { ...M, schritte: Array.from({ length: ABLAUF_MAX_SCHRITTE + 1 }, (_, i) => s(i + 1, "tank")) }],
    ["reihenfolge", { ...M, schritte: [s(1, "tank"), s(1, "ln")] }],
    ["reihenfolge", { ...M, schritte: [s(2, "tank"), s(1, "ln")] }],
    ["unbekanntes_feld", { ...M, schritte: [s(1, "tank"), { ...s(2, "ln"), zurueck: 1 }] }],
    ["unbekanntes_feld", { ...M, schritte: [{ ...s(1, "tank"), ablauf: "monatsabschluss" }] }],
    ["unbekanntes_feld", { ...M, schritte: [{ ...s(1, "lohn"), link: "lohn" }] }],
    ["funktion_unbekannt", { ...M, schritte: [s(1, "gibt_es_nicht")] }],
    ["funktion_archiviert", { ...M, schritte: [s(1, "weg")] }],
    ["titel", { ...M, schritte: [s(1, "tank", "")] }],
    ["titel", { ...M, schritte: [s(1, "tank", "x".repeat(121))] }],
    ["frist", { ...M, schritte: [s(1, "tank", "T", 31)] }],
    ["frist", { ...M, schritte: [s(1, "tank", "T", -1)] }],
    ["frist", { ...M, schritte: [s(1, "tank", "T", 1.5)] }],
  ];
  for (const [c, m] of FAELLE) {
    it(`refus · ${c}${m && m.schritte && m.schritte[0] ? " · " + JSON.stringify(m.schritte.at(-1)).slice(0, 50) : ""}`, () => {
      const r = ablaufPruefen(m, { funktionen: F });
      expect(code(r)).toBe(c);
      expect(r.refus.text).toBe(ABLAUF_REFUS[c]);
      expect(r.refus.text).not.toMatch(/\d/);
    });
  }
  it("la charge utile : seulement les clés du contrat, étapes renumérotées", () => {
    const n = ablaufNutzlast({ ...M, extra: 1, schritte: [{ ...s(5, "tank"), link: "x" }] });
    expect(Object.keys(n).sort()).toEqual(["archiviert", "id", "name", "schritte", "version"]);
    expect(n.schritte).toEqual([{ nr: 1, funktion_id: "tank", titel: "Schritt", frist_werktage: 2 }]);
  });
  it("kennungAus : nom → kennung lisible", () => {
    expect(kennungAus("Monatsabschluss Büro")).toBe("monatsabschluss_buero");
    expect(kennungAus("Ä")).toBe("ae");
    expect(kennungAus("!")).toBe("");
  });
});

describe("② la copie figée et le contexte du dossier", () => {
  it("gelée en profondeur, indépendante du modèle, avec les noms des fonctions", () => {
    const m = JSON.parse(JSON.stringify(M));
    const k = ablaufKopie(m, F);
    m.schritte[0].titel = "geändert"; m.name = "neu";
    expect(k.modell).toEqual({ id: "monatsabschluss", version: 3, name: "Monatsabschluss" });
    expect(k.schritte[0]).toEqual({ nr: 1, funktion_id: "tank", funktion_name: "Tank", titel: "Schritt", frist_werktage: 2 });
    expect(Object.isFrozen(k) && Object.isFrozen(k.schritte) && Object.isFrozen(k.schritte[0]) && Object.isFrozen(k.modell)).toBe(true);
  });
  it("le contexte : complet → null ; refus · sans modèle, sans anlass, récursion (tâche née d'une chaîne), > 8", () => {
    const folge = ablaufKopie(M, F);
    expect(folgeKontextFehler({ folge, anlass: "KW 48" })).toBeNull();
    expect(folgeKontextFehler({ anlass: "x" })).toBe("ohne_modell");
    expect(folgeKontextFehler({ folge, anlass: " " })).toBe("ohne_anlass");
    expect(folgeKontextFehler({ folge, anlass: "KW 48", ausloeser: { refTabelle: "ketten", refId: "funktion_folge:a:b" } })).toBe("rekursion");
    const neun = ablaufKopie({ ...M, schritte: Array.from({ length: 9 }, (_, i) => s(i + 1, "tank")) }, F);
    expect(folgeKontextFehler({ folge: neun, anlass: "KW 48" })).toBe("zu_lang");
    expect(folgeDossierTeil({ folge, anlass: "KW 48" })).toBe("monatsabschluss:kw_48");
  });
});

describe("③ jours ouvrés (lundi–vendredi, hors fériés RP)", () => {
  it("vendredi + 1 → lundi ; + 0 un samedi → lundi ; Noël et le 26 sautés", () => {
    expect(werktagePlus("2026-11-20", 1)).toBe("2026-11-23");
    expect(werktagePlus("2026-11-21", 0)).toBe("2026-11-23");
    expect(werktagePlus("2026-11-20", 0)).toBe("2026-11-20");
    expect(werktagePlus("2026-12-23", 1)).toBe("2026-12-24");
    expect(werktagePlus("2026-12-24", 1)).toBe("2026-12-28");
    expect(istWerktag("2026-12-25")).toBe(false);
    expect(istWerktag("2026-11-01")).toBe(false);
    expect(werktagePlus("kein Datum", 1)).toBe("");
  });
});

describe("④ le porteur du jour : jamais un choix au hasard", () => {
  it("un → son id ; refus · aucun → nicht_besetzt ; refus · deux → mehrdeutig ; refus · illisible → empfaenger_ungelesen", () => {
    expect(empfaengerAus({ besetzt: true, empfaenger: ["u1"] })).toEqual({ id: "u1" });
    expect(code(empfaengerAus({ besetzt: false, empfaenger: [] }))).toBe("nicht_besetzt");
    expect(code(empfaengerAus({ besetzt: true, empfaenger: ["u1", "u2"] }))).toBe("mehrdeutig");
    // E1 (28.11) : le refus du serveur (42501, pas le porteur de SON étape ce jour) n'est pas une panne de lecture
    expect(code(empfaengerAus({ fehler: "Keine Berechtigung", code: "42501" }))).toBe("nicht_traeger_heute");
    expect(code(empfaengerAus({ fehler: "Netz weg", code: null }))).toBe("empfaenger_ungelesen");
    expect(code(empfaengerAus(null))).toBe("empfaenger_ungelesen");
  });
});

const KETTE = { id: "funktion_folge:monatsabschluss:kw_48", kette: FOLGE_KETTE, abgebrochen: null,
  kontext: { folge: ablaufKopie(M, F), anlass: "KW 48" }, schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] };

describe("⑤ la tâche d'une étape : liste fermée, aucun lien (P5)", () => {
  it("vers Lohn : un texte de tâche, sans lien, sans vue, sans cible, sans porte", () => {
    const t = folgeAufgabeEntwurf({ kette: KETTE, nr: 3, empfaengerId: "u-lohn", von: "Person A", drole: "verwaltung", heute: "2026-11-20", vorgaengerId: folgeAufgabeId(KETTE.id, 2) });
    expect(Object.keys(t)).toEqual([...FOLGE_AUFGABE_FELDER]);
    expect(t).toMatchObject({ id: "kette:funktion_folge:monatsabschluss:kw_48:folge_3", titel: "An Lohn", besitzerId: "u-lohn",
      status: "zugewiesen", quelle: "zugewiesen", refTabelle: "ketten", refId: KETTE.id, deadline: "2026-11-25",
      abhaengigVon: "kette:funktion_folge:monatsabschluss:kw_48:folge_2", gesetztVon: "Person A", zugewiesenVon: "verwaltung" });
    const j = JSON.stringify(t);
    expect(j).not.toMatch(/"(link|view|ansicht|zielTor|ziel|bezug|href|url|route)"/i);
    expect(j).not.toMatch(/https?:|\/lohn|lohn_/i);
    expect(folgeNrVonAufgabe(t)).toBe(3);
  });
  it("une étape inconnue → null", () => {
    expect(folgeAufgabeEntwurf({ kette: KETTE, nr: 9, empfaengerId: "u", heute: "2026-11-20" })).toBeNull();
  });
});

describe("⑥ l'état vivant et le relais par geste", () => {
  const t1 = { id: folgeAufgabeId(KETTE.id, 1), refTabelle: "ketten", refId: KETTE.id, besitzerId: "u-a", status: "erledigt", gesetztVon: "GF", zugewiesenVon: "chefin" };
  const t2 = { id: folgeAufgabeId(KETTE.id, 2), refTabelle: "ketten", refId: KETTE.id, besitzerId: "u-b", status: "zugewiesen", gesetztVon: "Person A", zugewiesenVon: "verwaltung" };
  it("étape 1 faite, 2 posée par geste (à inscrire au dossier), 3 plus tard", () => {
    const l = folgeLage(KETTE, [t1, t2]);
    expect(l.map((z) => [z.nr, z.stand, z.nachziehen])).toEqual([[1, "erledigt", false], [2, "offen", true], [3, "spaeter", false]]);
  });
  it("relais sans geste = attente : 1 faite, 2 non posée → « wartet »", () => {
    expect(folgeLage(KETTE, [t1]).map((z) => z.stand)).toEqual(["erledigt", "wartet", "spaeter"]);
  });
  it("mes étapes : seulement les miennes, ouvertes, de chaînes de fonctions", () => {
    const fremd = { ...t2, id: "kette:neuer_auftrag:x:baustelle_anlegen", refId: "neuer_auftrag:x" };
    expect(meineFolgeAufgaben([t1, t2, fremd], "u-b").map((t) => t.id)).toEqual([t2.id]);
    expect(meineFolgeAufgaben([t1, t2], "u-a")).toEqual([]);
    expect(meineFolgeAufgaben([t2], "")).toEqual([]);
  });
  it("relais : la mienne → l'étape suivante ; refus · pas la mienne, chaîne abgebrochen, chaîne inconnue", () => {
    const r = weitergabePruefen({ kette: KETTE, aufgabe: t2, kontoId: "u-b" });
    expect(r.nr).toBe(2);
    expect(r.naechster.funktion_name).toBe("Lohn");
    expect(weitergebenText(r.naechster)).toBe("Erledigt melden und an Lohn weitergeben");
    expect(weitergebenText(null)).toBe("Erledigt melden");
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: t2, kontoId: "u-a" }))).toBe("nicht_dein_schritt");
    expect(code(weitergabePruefen({ kette: { ...KETTE, abgebrochen: { grund: "x" } }, aufgabe: t2, kontoId: "u-b" }))).toBe("kette_abgebrochen");
    expect(code(weitergabePruefen({ kette: null, aufgabe: t2, kontoId: "u-b" }))).toBe("kette_unbekannt");
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: { ...t2, id: "kette:autre:folge_2" }, kontoId: "u-b" }))).toBe("nicht_dein_schritt");
  });
});
