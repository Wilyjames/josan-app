// PLANSPIEL-2 · 19.12.2026 — une source non lue s'écrit avec son MOT allemand, jamais avec sa clé de code
// (vu par PLANSPIEL : « material: nicht gelesen. », « ln: nicht gelesen. » dans un intérieur de Baustelle).
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { QUELLE_WORT, quelleWort, nichtGelesenText, nichtGelesenAnzeige } from "../quelleWort.js";
import { nichtGelesenEintrag } from "../_innen.js";
import { lesenInnenBaustelle, QUELLEN as Q_BAU } from "../baustelle.js";
import { lesenInnenMitarbeiter, QUELLEN as Q_MA } from "../mitarbeiter.js";
import InnenAnsicht from "../ansicht/InnenAnsicht.jsx";

const DIR = path.resolve(__dirname, "..");
const CLE = /(^|>)[a-z][a-zA-Z]*: nicht gelesen\./;   // une clé de code (minuscule) devant « nicht gelesen »

/** Toutes les clés de source que les lecteurs déclarent non lues. */
function deklariert() {
  const k = new Set([...Q_BAU, ...Q_MA]);
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith(".js"))) {
    const s = fs.readFileSync(path.join(DIR, f), "utf8");
    for (const m of s.matchAll(/nichtGelesenEintrag\("([A-Za-z]+)"\)/g)) k.add(m[1]);
    for (const m of s.matchAll(/\[\["[a-zA-Z]+", [A-Z]+\](?:, \["[a-zA-Z]+", [A-Z]+\])*\]\) if \(!v\) nichtGelesen\.push/g)) for (const n of m[0].matchAll(/"([a-zA-Z]+)"/g)) k.add(n[1]);
  }
  return [...k].sort();
}

describe("QUELLE_WORT des intérieurs", () => {
  it("chaque source déclarée par un lecteur a son mot allemand (une clé neuve sans mot rougit)", () => {
    const d = deklariert();
    expect(d.length).toBeGreaterThan(30);
    const ohne = d.filter((k) => !Object.prototype.hasOwnProperty.call(QUELLE_WORT, k));
    expect(ohne).toEqual([]);
    for (const w of Object.values(QUELLE_WORT)) expect(w).toMatch(/^[A-ZÄÖÜ]/);
  });

  it("mot, texte, clé inconnue rendue telle quelle", () => {
    expect(quelleWort("material")).toBe("Material");
    expect(quelleWort("ln")).toBe("Leistungsnachweise");
    expect(quelleWort("antraege")).toBe("Anträge");
    expect(quelleWort("xyz")).toBe("xyz");
    expect(quelleWort("ablaufStufen")).toBe("Stufen der Abläufe");   // lecteurs de l'essai B (ablauf.js, _kw.js)
    expect(quelleWort("auftraege")).toBe("Aufträge");
    expect(quelleWort("plan")).toBe("Plan");
    expect(nichtGelesenText("ln")).toBe("Leistungsnachweise: nicht gelesen.");
    expect(nichtGelesenEintrag("unterkuenfte")).toEqual({ id: "unterkuenfte", text: "Unterkünfte: nicht gelesen." });
  });

  it("Baustelle sans sources : aucun texte ne montre une clé", () => {
    const r = lesenInnenBaustelle({ baustellen: [{ id: "b1", name: "B" }], schichten: [] }, { profil: "chefin", heute: "2026-12-18", ziel: "b1", kw: "2026-W51" });
    expect(r.verweigert).not.toBe(true);
    const t = r.nichtGelesen.map((n) => n.text);
    expect(t).toContain("Material: nicht gelesen.");
    expect(t).toContain("Leistungsnachweise: nicht gelesen.");
    for (const x of t) expect(x).not.toMatch(CLE);
    expect(r.nichtGelesen.map((n) => n.id)).toContain("ln");   // l'id reste la clé (contrat)
  });

  it("Mitarbeiter sans sources : aucun texte ne montre une clé", () => {
    const r = lesenInnenMitarbeiter({ mitarbeiter: [{ id: "m1", name: "M" }] }, { profil: "chefin", heute: "2026-12-18", ma: "m1", kw: "2026-W51" });
    expect(r.verweigert).not.toBe(true);
    const t = r.nichtGelesen.map((n) => n.text);
    expect(t).toContain("Anträge: nicht gelesen.");
    for (const x of t) expect(x).not.toMatch(CLE);
  });

  it("la vue : un texte à l'ancienne forme prend le mot ; un autre texte reste tel quel ; sans texte → le mot", () => {
    expect(nichtGelesenAnzeige({ id: "material", text: "material: nicht gelesen." })).toBe("Material: nicht gelesen.");
    expect(nichtGelesenAnzeige({ id: "kw", text: "Keine Kalenderwoche gewählt: die Woche ist nicht gelesen." })).toBe("Keine Kalenderwoche gewählt: die Woche ist nicht gelesen.");
    expect(nichtGelesenAnzeige({ id: "ln" })).toBe("Leistungsnachweise: nicht gelesen.");
    expect(nichtGelesenAnzeige({ id: "zzz", text: "zzz: nicht gelesen." })).toBe("zzz: nicht gelesen.");
    const innen = { domaene: "baustelle", titel: "B", stand: { heute: "2026-12-18", kw: "2026-W51" }, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [],
      nichtGelesen: [{ id: "material", text: "material: nicht gelesen." }, { id: "ln", text: "ln: nicht gelesen." }] };
    const s = renderToStaticMarkup(h(InnenAnsicht, { innen }));
    expect(s).toContain("Material: nicht gelesen.");
    expect(s).toContain("Leistungsnachweise: nicht gelesen.");
    expect(s).not.toMatch(CLE);
  });

  it("module pur : aucun import", () => {
    expect(fs.readFileSync(path.join(DIR, "quelleWort.js"), "utf8")).not.toMatch(/^\s*import /m);
  });
});
