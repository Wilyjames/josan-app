// ============================================================
//  R10 · IST-ZEITEN — L'AMPEL RÉCLAME LE RÉEL ET LIT LE PLAN.
//
//  CE QUI L'A FAIT NAÎTRE. §5.2 pose un point ROUGE, celui sans quoi la paie
//  serait fausse : « Ist-Zeiten fehlen — die Schicht zählt sonst 0 Stunden »
//  (abschluss.js l.40). Le dossier R10 le double de sa loi d'entrée 109,
//  « L'IST SE CORRIGE À LA MAIN » : le réel ne se déduit pas du plan, il se
//  saisit. Et le n°194, dix lignes plus bas dans le même fichier, a déjà payé
//  une fois le prix d'une question posée à la mauvaise donnée — `durchgefuehrt`
//  et `statusGesetzt` lisaient tous deux le statut du jour.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la chaîne complète, de la source du
//  chiffre à la question posée. `arbeitsliste` (logic.js l.156) construit chaque
//  ligne par `{ ...e }` — `e` est l'Einsatz du PLAN, et le dossier de constat
//  relu ligne 155 n'ajoute que `st`, `grundId`, `notiz`, `akteur`, `ts` : aucune
//  heure réelle. `abschlussDatenJeSchicht` (abschluss.js l.198) juge ensuite
//  `mitZeit` sur `z.von` / `z.bis`. Ce sont donc les heures PRÉVUES qui
//  répondent à la question « les heures réelles ont-elles été saisies ? ».
//
//  R10 · A2 (un chiffre suivi de bout en bout), A11 (l'argent), A15 (entrée 109).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { arbeitsliste } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel } from "../abschluss.js";

const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const APRES = new Date("2026-07-20T23:30:00");
const week = { tag: "T", monday: MONTAG };
// Une Schicht PRÉVUE 07:00-15:00, constatée « durchgeführt », et pour laquelle
// personne n'a jamais saisi la moindre heure réelle.
const E = [{ block: 0, tag: 0, pi: 0, name: "Anna", von: "07:00", bis: "15:00", baustelle: "Hafen" }];
const STATE_OHNE_IST = { "T_anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } };

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

describe("R10 · A2 — KETTE : d'où vient l'heure que l'Ampel regarde", () => {
  it("la ligne de travail est bâtie sur l'Einsatz du PLAN, le constat n'ajoute pas d'heure", () => {
    expect(process.cwd()).toBeTruthy();
    const src = lies("../logic.js");
    expect(src).toContain("...e,");
    // le dossier relu n'apporte que ces cinq champs — aucun `von` / `bis`
    expect(src).toContain('status: (rec && rec.st) || "offen"');
    expect(src).toContain('grundId: (rec && rec.grundId) || ""');
    expect(src).not.toMatch(/von:\s*\(rec/);
    expect(src).not.toMatch(/bis:\s*\(rec/);
  });

  it("et l'Ampel pose sa question du réel à ces champs-là", () => {
    const src = lies("../abschluss.js");
    expect(src).toContain('if (String(z.von || "").trim() && String(z.bis || "").trim()) g.mitZeit += 1;');
    expect(src).toContain("Ist-Zeiten fehlen");
  });

  it("le constat sans heures réelles produit bien une ligne, avec les heures du plan (SAIN)", () => {
    const [z] = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    expect(z.status).toBe("durchgefuehrt");
    expect(z.von).toBe("07:00"); // celles du PLAN — le constat n'en a saisi aucune
    expect(z.bis).toBe("15:00");
  });

  // DÉFAUT — le point ROUGE « Ist-Zeiten fehlen » ne peut jamais se lever pour
  // une Schicht dont le PLAN portait un horaire, c'est-à-dire pour toutes.
  // La clôture se déclare complète sur des heures que personne n'a constatées,
  // et c'est ce chiffre-là qui paie (entrée 109, frontière R2/R1).
  it.fails("aucune heure réelle saisie ⇒ zeitenErfasst est FAUX", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich");
    expect(d.zeitenErfasst).toBe(false);
  });

  it.fails("et l'Ampel refuse de clôturer tant que le réel manque", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const a = abschlussAmpel(abschlussDatenJeSchicht(liste, () => "Erfolgreich")[0]);
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
  });

  it("la règle §5.2 elle-même est bien câblée quand la donnée dit non (SAIN)", () => {
    const a = abschlussAmpel({ zeitenErfasst: false });
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });
});

describe("R10 · A5/A14 — les bords de l'Ampel de clôture (SAIN)", () => {
  it("un chantier sans matériel n'a pas de matériel manquant", () => {
    const a = abschlussAmpel({});
    expect(a.ampel).toBe("gruen");
    expect(a.punkte).toEqual([]);
  });

  it("ZÉRO position sans affectation n'est pas un blocage", () => {
    expect(abschlussAmpel({ kostenOhneZuordnung: 0 }).ampel).toBe("gruen");
  });

  it("une journée dont AUCUNE ligne n'est constatée n'ouvre pas de dossier", () => {
    const liste = arbeitsliste(week, {}, APRES, E);
    expect(liste[0].status).toBe("offen");
    expect(abschlussDatenJeSchicht(liste, () => "Erfolgreich")).toEqual([]);
  });

  it("une ligne encore ouverte tient le point ROUGE « Durchführung nicht bestätigt »", () => {
    const misch = [...E, { block: 0, tag: 0, pi: 1, name: "Bernd", von: "07:00", bis: "15:00" }];
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, misch);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich");
    expect(d.durchgefuehrt).toBe(false);
    expect(abschlussAmpel(d).ampel).toBe("rot");
  });
});
