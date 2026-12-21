// C2-EINSTELLEN-A (lot 22) — concept 7.6 · 7.3 : les sources obligatoires du personnel sont « eingestellt » (§2bis).
// Moteur AKTIVIERT : motor.js inchangé ; ce banc prouve que le voisin voreinstellung.js (1) prend ses valeurs à leur
// source, (2) donné à la main = l'ancien résultat exact, (3) ne remplace jamais une valeur de l'appelant,
// (4) clé AUS : aucun fichier de l'app ne l'importe → app identique à l'octet (même sortie qu'avant).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync as readdirRoh, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { VOREINSTELLUNG, personalPruefenEingestellt } from "../voreinstellung.js";
import { personalPruefen, ZUSTAND, RUHE_STANDARD, GRENZE_KNOTEN } from "../motor.js";
import { personalEingabeAusApp } from "../lesen/quellen.js";
import { GELESEN, person, bedarf } from "./_welt.js";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const readdirSync = (d, o) => readdirRoh(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`));

const SRC = resolve(__dirname, "../../../..");
const P = VOREINSTELLUNG.pflichtQuellen.wert;
const ALLE = Object.fromEntries(P.map((q) => [q, "gelesen"]));
const eingabe = (quellen) => ({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"])], quellen });

describe("concept 7.6 — sources des valeurs par défaut (personal)", () => {
  it("Pflichtquellen = genau die Quellen, die der App-Leser liefert (quellen.js + personenLesen.js)", () => {
    const e = personalEingabeAusApp({});
    expect(Object.keys(e.quellen).sort()).toEqual([...P]);
  });
  it("Ruhe und Knotengrenze: bereits im Motor gesetzt, unverändert", () => {
    expect(VOREINSTELLUNG.ruheMinuten.wert).toBe(RUHE_STANDARD);
    expect(RUHE_STANDARD).toBe(660);
    expect(VOREINSTELLUNG.grenzeKnoten.wert).toBe(GRENZE_KNOTEN);
  });
});

describe("concept 7.3 — eine fehlende Pflichtquelle verhindert « bereit »", () => {
  it("vorher: nur 3 Quellen gegeben → bereit (die übrigen waren nicht Pflicht)", () => {
    expect(personalPruefen(eingabe(GELESEN)).verdikte[0].zustand).toBe(ZUSTAND.BEREIT);
  });
  it("eingestellt: die 4 fehlenden Quellen sind Pflicht → nicht bereit, Grund genannt", () => {
    const r = personalPruefenEingestellt(eingabe(GELESEN));
    expect(r.voreingestellt).toEqual(["pflichtQuellen"]);
    expect(r.verdikte[0].zustand).not.toBe(ZUSTAND.BEREIT);
    expect(r.quellen).toMatchObject({ Stammdaten: "nicht gelesen", Schulungen: "nicht gelesen", "Verfügbarkeit": "nicht gelesen", "Mitarbeiter-Dokumente": "nicht gelesen" });
  });
  it("von Hand gegebene Voreinstellung = altes Ergebnis exakt", () => {
    const { voreingestellt, ...r } = personalPruefenEingestellt(eingabe(GELESEN));
    expect(voreingestellt.length).toBe(1);
    expect(r).toEqual(personalPruefen({ ...eingabe(GELESEN), pflichtQuellen: [...P] }));
  });
  it("alle 7 Quellen gelesen → dasselbe wie der Motor ohne pflichtQuellen (App-Weg unverändert)", () => {
    const { voreingestellt, ...r } = personalPruefenEingestellt(eingabe(ALLE));
    expect(r).toEqual(personalPruefen(eingabe(ALLE)));
    expect(r.verdikte[0].zustand).toBe(ZUSTAND.BEREIT);
    expect(voreingestellt).toEqual(["pflichtQuellen"]);
  });
  it("gegebene pflichtQuellen bleiben", () => {
    const x = { ...eingabe(GELESEN), pflichtQuellen: ["Wochenplan"] };
    expect(personalPruefenEingestellt(x)).toEqual({ ...personalPruefen(x), voreingestellt: [] });
  });
});

describe("Schlüssel AUS — App identisch (Motor aktiviert, nur Nachbar)", () => {
  const dateien = [];
  const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "__tests__" || f === "node_modules") continue; const s = statSync(p); if (s.isDirectory()) lauf(p); else if (/\.(jsx?|mjs)$/.test(f)) dateien.push(p); } };
  lauf(SRC);
  it("kein Quellfile importiert personal/voreinstellung.js", () => {
    const hier = join(SRC, "modules/v2/personal");
    const treffer = dateien.filter((p) => p !== join(hier, "voreinstellung.js")).filter((p) => {
      const t = readFileSync(p, "utf8");
      return /personal\/voreinstellung(\.js)?["']/.test(t) || (p.startsWith(hier + "/") && /\.\/voreinstellung(\.js)?["']/.test(t));
    });
    expect(treffer).toEqual([]);
  });
});
