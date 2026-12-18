// V2 · R9.1 (fenêtre V2, 18.12.2026) — Josan « Personal einstellen? » (concept 15.3, E2-272 à E2-277), sous
// concept:v2_assistent_1218 (domaine V2 de l'Assistent, AUS). Chiffres du moteur seulement ; besoin durable OUVERT tant que
// les semaines suivantes ne sont pas lues ; deux gestes (contrôle commun, exercice) ; contexte filtré par droits.
import { describe, it, expect, afterAll } from "vitest";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { v2Antworten, V2_DOMAENE, v2DomaeneDazu } from "../assistent.js";
import { _laufLeeren } from "../echt.js";
import { istEinstellenFrage, einstellenAntwort, ZIEL_GEMEINSAM, ZIEL_UEBUNG } from "../../gedaechtnis/einstellen.js";
import { frageTyp, FRAGETYPEN } from "../../gedaechtnis/assistent.js";

afterAll(() => { rechteLeeren(); _laufLeeren(); });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const welt = (s, extra = {}) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG * 60000), ...extra });

describe("① la question et le moteur pur", () => {
  it("reconnue ; les six types du tableau restent six et passent d'abord", () => {
    for (const t of ["Müssen wir 53 Leute einstellen?", "Sollen wir Personal einstellen?", "Brauchen wir neue Mitarbeiter?", "Sollen wir rekrutieren?"]) expect(istEinstellenFrage(t), t).toBe(true);
    for (const t of ["Welche Schichten sind nicht möglich?", "Wie ist das Wetter?"]) expect(istEinstellenFrage(t), t).toBe(false);
    expect(FRAGETYPEN).toHaveLength(6);
    expect(frageTyp("Sollen wir Personal einstellen?")).toBeNull();
  });
  it("trois chiffres qui mesurent des choses différentes, dates et fonctions, hypothèses, conclusion ouverte (E2-274…277)", () => {
    const a = einstellenAntwort({
      deckung: { personentageFehlen: 53, kw: 51 }, v1: { gelesen: true, posten: 6, luecken: 0 },
      verdikte: [{ zustand: "nicht_moeglich", tag: "Mi 16.12.", baustelle: "Ost", fehlend: ["SIPO"] }, { zustand: "zu_bestaetigen", tag: "Do", baustelle: "West", fehlend: [] }, { zustand: "bereit", tag: "Fr", baustelle: "Nord", fehlend: [] }],
      vergleich: { vorher: 5, nachher: 6 },
    });
    expect(a.zeilen.map((z) => z.text)).toEqual([
      "53 Personentage fehlen rechnerisch · KW 51 · nach Funktion",
      "6 offene Stellen einzeln geprüft",
      "2 von 3 Schichten gemeinsam besetzbar · 1 nicht",
      "Beide Zahlen stimmen: sie messen Verschiedenes. Wie viele Personen fehlen, sagt erst die gemeinsame Prüfung nach Tag, Ort und Funktion.",
      "Begründet Verstärkung: Mi 16.12. · Ost · fehlt SIPO",
      "Annahme: 1 Schicht hängt an noch offenen Bestätigungen (Verfügbarkeit, Qualifikation) – nicht als sicher gezählt",
      "Schon geprüft (Kopie): mit Verstärkung je offenem Posten 5 → 6 Posten besetzt, Kosten nicht gemessen",
    ]);
    expect(a.schluss).toBe("Diese Woche fehlen gemeinsam 1 Schicht. Ob der Bedarf dauerhaft ist, bleibt offen: die Folgewochen sind nicht gelesen. Eine Einstellung entscheidest du.");
    expect(a.offen).toBe(true);
    expect(a.aktionen).toEqual([{ text: "Gemeinsame Prüfung dieser Woche öffnen", ziel: ZIEL_GEMEINSAM }, { text: "Als Übung öffnen (Kopie)", ziel: ZIEL_UEBUNG }]);
    expect(a.fehlendeDaten).toEqual(["Folgewochen nicht gelesen"]);
  });
  it("rien n'est inventé : sources absentes → « nicht gelesen », semaine besetzbar → aucune embauche déduite", () => {
    const a = einstellenAntwort({ verdikte: [{ zustand: "bereit" }] });
    expect(a.zeilen.map((z) => z.text).slice(0, 3)).toEqual(["Deckung je Funktion: nicht gelesen", "Offene Stellen einzeln (V1): nicht gelesen", "1 von 1 Schichten gemeinsam besetzbar · 0 nicht"]);
    expect(a.schluss).toBe("Diese Woche ist gemeinsam besetzbar: aus dieser Woche folgt keine Einstellung.");
    expect(a.zahlen.map((z) => z.name)).toEqual(["Schichten", "nicht gemeinsam besetzbar"]);
  });
});

describe("② dans Josan (domaine V2, clé concept:v2_assistent_1218)", () => {
  it("réponse sur la semaine réelle : cadre complet, aucun chiffre sans source, rien exécuté, gestes vers le contrôle commun", () => {
    alsProfil("chefin");
    const a = v2Antworten({ text: "Müssen wir Personal einstellen?" }, welt(MITTWOCH_NEIN()));
    expect(a.gemessen).toBe(true);
    expect(a.kopf).toBe("Personal einstellen? Drei Zahlen, die Verschiedenes messen:");
    expect(a.zeilen.some((z) => /^Begründet Verstärkung: .*Ost/.test(z.text))).toBe(true);
    expect(a.zeilen.some((z) => /Ob der Bedarf dauerhaft ist, bleibt offen/.test(z.text))).toBe(true);
    expect(a.zeilen.at(-2)).toEqual({ text: "Gemeinsame Prüfung dieser Woche öffnen", ziel: ZIEL_GEMEINSAM });
    expect(a.ziel).toEqual(ZIEL_GEMEINSAM);
    expect(a.rahmen.ausgefuehrt).toBe(false);
    expect(a.rahmen.entfernt).toBe(0);
    expect(a.rahmen.fehlendeDaten).toContain("Deckung je Funktion (Personentage) nicht gelesen");
    expect(JSON.stringify(a)).not.toMatch(/\d+\s?h\b|€/);
  });
  it("exercice demandé → la copie ; demande d'exécution → refusée", () => {
    alsProfil("chefin");
    expect(v2Antworten({ text: "Was wäre wenn wir Personal einstellen?" }, welt(MITTWOCH_NEIN())).ziel).toEqual(ZIEL_UEBUNG);
    expect(v2Antworten({ text: "Stell jetzt neue Mitarbeiter ein, bitte einstellen" }, welt(MITTWOCH_NEIN())).kopf).toMatch(/Personal einstellen\?/);
  });
  it("E2-272 : la 2e question ne garde que ce que le profil courant peut voir", () => {
    alsProfil("chefin");
    const erste = v2Antworten({ text: "Sollen wir Personal einstellen?" }, welt(MITTWOCH_NEIN()));
    expect(erste.zeilen.length).toBeGreaterThan(3);
    alsProfil(null);
    const zweite = v2Antworten({ text: "Und wie viele Leute einstellen?" }, welt(MITTWOCH_NEIN()));
    expect(zweite.verweigert).toBe(true);
    expect(zweite.zeilen).toEqual([]);
    expect(JSON.stringify(zweite)).not.toMatch(/Ost|Nord|West/);
  });
  it("le domaine se trouve par « einstellen » ; clé AUS : la liste des domaines est le même objet", () => {
    expect(V2_DOMAENE.objekte.de).toEqual(expect.arrayContaining(["einstellen", "neue mitarbeiter", "mehr personal"]));
    const liste = [{ id: "x" }];
    expect(v2DomaeneDazu(liste, () => false)).toBe(liste);
  });
});
