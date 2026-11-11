// A.l-p028 (11.11.2026) wagon 2 · R1 — les textes RAISE / throw français sans
// mot-clé (« … n'est pas à moi », « … est un journal, il ne s'efface pas »,
// « préfixe vide ») sortaient tels quels. Relevés : RAISE des migrations
// (app_state_eigen, G41, D-4) et throw de src/lib (sGetPraefix, getBereich).
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R1 · un texte français ne sort jamais à l'écran", () => {
  const refus = [
    "app_state_eigen : « state:antraege.a1 » n'est pas à moi",
    "app_state_eigen : « state:qualis » ne reçoit pas d'entrée ici",
    "app_state_eigen : « state:ist.x » ne s'écrit qu'à mon nom",
    "G41 : state:eventlog est un journal, il ne s'efface pas",
    "G41 : state:kaskade_journal, une cascade ouverte ne disparaît pas",
    "D-4 : state:conf2 ne se réécrit que par son auteur",
    "app_state_eigen_schreiben : state:lohn ne s'ecrit pas ainsi",
  ];
  for (const roh of refus) it(`refus serveur « ${roh} » → Absage auf Deutsch`, () => {
    const t = k(roh);
    expect(t).toBe("Der Server hat diese Aktion abgelehnt.");
  });
  const panne = [
    "app_state_eigen : valeur illisible",
    "sGetPraefix : préfixe vide",
    "getBereich : bornes absentes ou inversées : a..b",
    "sGetPraefix : ce backend ne sait pas lire par préfixe",
    "Befund qui n'est pas un objet",
    "migration: localStorage bouge encore",
    "state:verwaltung ne se relit pas comme un registre : rien n est purge",
  ];
  for (const roh of panne) it(`panne « ${roh} » → deutscher Satz`, () => {
    const t = k(roh);
    expect(t).not.toBe(roh);
    expect(t).not.toMatch(FR);
    expect(t).not.toMatch(TECH);
    expect(t).toMatch(/fehlgeschlagen|abgelehnt/);
  });
  it("avec un Kopf allemand, le Kopf reste", () => {
    expect(k("Speichern fehlgeschlagen: app_state_eigen : valeur illisible")).toMatch(/^Speichern fehlgeschlagen — /);
  });
  const deutsch = ["Ende vor Beginn.", "Kunde angeben", "Wer sagt ab?", "Zeiten im Format HH:MM", "Checkliste : 1 bis 30 Punkte", "Marge Orange: Zahl ≥ 0.",
    "Le Mans GmbH gespeichert", "Baustelle La Rochelle angelegt", "Termin abgesagt", "Zwei bis vier Antworten", "Sans Souci 3 gespeichert", "Tour 4 par excellence"];
  for (const s of deutsch) it(`témoin : « ${s} » reste tel quel`, () => { expect(k(s)).toBe(s); });
});
