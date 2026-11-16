// ============================================================
//  06.11.2026 · hotfix Schicht — points b) (m2) et d) (m3) de la coordinatrice.
//
//  b) « après un update … ce n'est que l'update qu'on bestätigt » (Proprietaire,
//     06.11, Wortlaut 558). Cas R7 du relecteur : une Schicht en « pendeln »
//     (le MA a répondu « unsicher »), une autre « geändert ». Le clic
//     emportait les deux. Une réponse donnée par le MA n'est jamais écrasée
//     par le clic d'un update : en mode update, le clic confirme les
//     Schichten mises à jour et celles jamais répondues (ajoutées), pas le
//     « pendeln ». Le bouton compte ce que le clic confirme (même juge).
//  d) m3 — le filtre `ausser` (absence accordée, AUD-D06-G2-007) : un jour
//     d'Urlaub ou de Krank n'est jamais confirmé par le clic (mutant M9).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wochenplanListe } from "../wochenplanBestaetigen.js";
import { wKey, sKey } from "../logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { naechsteAktion } from "../../ma/maPlanLogik.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ANNA = "Anna Muster";
const NOW = new Date("2026-11-04T10:00:00Z");
const woche = () => ({
  tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z",
  blocks: [{
    titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 4 ? "07:00-15:00" : "" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 4 ? { gemeldet: ANNA } : {})) }],
  }],
});
const W = woche();
const E = weekEinsaetze(W).filter((x) => x.name === ANNA);
const karte = (st) => new Map(E.map((x, i) => [x.id, { st: st[i] || "bestaetigt" }]));
const tage = (l) => l.map((x) => x.tag);

describe("b) m2 · après un update, le clic ne confirme que l'update", () => {
  it("R7 : pendeln + geändert → seul le geändert part", () => {
    const l = wochenplanListe(W, ANNA, karte(["pendeln", "geaendert"]), { now: NOW });
    expect(tage(l.aktualisiert)).toEqual([1]);
    expect(tage(l.faellige)).toEqual([]);
  });
  it("une Schicht AJOUTÉE (jamais répondue) fait partie de l'update", () => {
    const l = wochenplanListe(W, ANNA, karte(["pendeln", "geaendert", "offen"]), { now: NOW });
    expect(tage(l.aktualisiert)).toEqual([1]);
    expect(tage(l.faellige)).toEqual([2]);
  });
  it("sans update, « Wochenplan bestätigen » garde sa règle : offen ET pendeln", () => {
    const l = wochenplanListe(W, ANNA, karte(["pendeln", "offen", "offen", "offen"]), { now: NOW });
    expect(tage(l.faellige)).toEqual([0, 1, 2, 3]);
    expect(l.aktualisiert).toEqual([]);
  });
  it("le bouton dit l'update (pas « 2 warten ») quand seul un pendeln reste à côté", () => {
    const l = wochenplanListe(W, ANNA, karte(["pendeln", "geaendert"]), { now: NOW });
    const a = naechsteAktion({ schichten: 4, faellige: l.faellige.length, geaenderte: l.aktualisiert.length });
    expect(a.update).toBe(true);
    expect(a.text).toBe("1 Schicht wurde geändert");
  });
  it("le hook rend au bouton le MÊME juge que le clic (best.faellige = wochenplanListe)", () => {
    const src = lies("../hooks.js");
    expect(src).toMatch(/faellige:\s*name\s*\?\s*wochenplanListe\(week,\s*(?:name|wer),\s*statusMap,\s*\{\s*ausser(?:,\s*conf2:\s*daten\.conf2)?\s*\}\)\.faellige/);   // D5 (39) : épingle hotfix-0611 name|wer (OUI chef-37) — wer = name sous AUS
  });
});

describe("d) m3 · `ausser` : jamais un jour d'absence accordée", () => {
  const krankDi = (e) => e.tag === 1;
  it("faellige sans le jour d'absence", () => {
    const l = wochenplanListe(W, ANNA, karte(["offen", "offen", "offen", "offen"]), { now: NOW, ausser: krankDi });
    expect(tage(l.faellige)).toEqual([0, 2, 3]);
  });
  it("aktualisiert sans le jour d'absence", () => {
    const l = wochenplanListe(W, ANNA, karte(["bestaetigt", "geaendert", "geaendert"]), { now: NOW, ausser: krankDi });
    expect(tage(l.aktualisiert)).toEqual([2]);
  });
  it("`ausser` absent ou non-fonction : rien n'est retiré", () => {
    const l = wochenplanListe(W, ANNA, karte(["offen", "offen", "offen", "offen"]), { now: NOW, ausser: "x" });
    expect(tage(l.faellige)).toEqual([0, 1, 2, 3]);
  });
});

describe("b) R7' (contre-relecture) · le mode update se lit AUSSI à la semaine déjà confirmée", () => {
  //  « Wochenplan bestätigen » cliqué une fois (conf2 gedeckt : lundi, mardi),
  //  puis mardi répondu « pendeln », puis mercredi AJOUTÉ et renvoyé.
  const conf2 = { [wKey(W.tag, ANNA)]: { gedeckt: { am: "2026-11-03T10:00:00.000Z", schluessel: [sKey(E[0]), sKey(E[1])] } } };
  it("pendeln + Schicht ajoutée après la confirmation → seule l'ajoutée part", () => {
    const l = wochenplanListe(W, ANNA, karte(["bestaetigt", "pendeln", "offen"]), { now: NOW, conf2 });
    expect(tage(l.faellige)).toEqual([2]);
    expect(l.aktualisiert).toEqual([]);
  });
  it("sans confirmation antérieure (pas de conf2), la règle du premier clic reste : offen ET pendeln", () => {
    const l = wochenplanListe(W, ANNA, karte(["bestaetigt", "pendeln", "offen"]), { now: NOW });
    expect(tage(l.faellige)).toEqual([1, 2]);
  });
  it("le hook passe conf2 au juge, pour le clic ET pour le bouton", () => {
    const src = lies("../hooks.js");
    expect((src.match(/wochenplanListe\(week, (?:name|wer), statusMap, \{ ausser, conf2: daten\.conf2 \}\)/g) || []).length).toBe(2);
  });
});
