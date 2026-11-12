// P066-F3 (parcours 066) — Kompass du Zahlen-Cockpit GF : « ⛔ Mitarbeiter nicht planbar » doit
// nommer la personne. Le banc d'origine (p066-kompass-nicht-planbar-ohne-namen.rouge) rejoue la
// forme d'AVANT (`maNichtPlanbar: npl.length`) et ne peut pas verdir ; celui-ci lit la forme que
// GfCockpit.jsx et TeamleiterBereich.jsx donnent AUJOURD'HUI à la file, puis joue la carte.
// Données inventées.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { nichtPlanbar } from "../../modules/verwaltung/logic.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";
import { kompassFuerProfil } from "../../lib/kompass.js";

const JETZT = new Date("2026-11-11T09:00:00");
const MA = [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }];
const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const g = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-01-01T08:00:00Z" };
const DOK = [
  { id: "d-a", mitarbeiterId: "m-a", typId: "t-auf", ablaufAm: "2026-11-08", pruefung: g },
  { id: "d-b", mitarbeiterId: "m-b", typId: "t-auf", ablaufAm: "2028-01-01", pruefung: g },
];
const npl = nichtPlanbar(MA, DOK, [AUF], {}, JETZT, { mitarbeiter: MA });
const quelle = (f) => fs.readFileSync(path.resolve("src/modules/koordination/components", f), "utf8");
const sichtbar = (a) => [a.baustelle, a.person, ...(a.objekte || []), a.anzahl > 1 ? String(a.anzahl) : null].filter(Boolean).join(" · ");

describe("P066-F3 · la carte « nicht planbar » nomme la personne (forme de la prod)", () => {
  for (const datei of ["GfCockpit.jsx", "TeamleiterBereich.jsx"]) {
    it(`${datei} donne à la file la LISTE nommée, pas le compte`, () => {
      const zeilen = quelle(datei).split("\n").filter((z) => /^\s*maNichtPlanbar:/.test(z) && !/kz\.maNichtPlanbar/.test(z));
      const feed = zeilen.filter((z) => !/npl\.length/.test(z));
      expect(feed.length, zeilen.join("\n")).toBeGreaterThan(0);
      for (const z of feed) expect(z).toMatch(/npl\.map\(\(x\) => \(\{ title: x\.name, person: x\.name, id: x\.id \}\)\)/);
    });
  }
  it("avec cette forme, la carte du Kompass nomme « A. Muster » et elle seule", () => {
    expect(npl.map((x) => x.name)).toEqual(["A. Muster"]);
    const k = kompassFuerProfil("chefin", weltFuerKoordination({ jetzt: JETZT,
      maNichtPlanbar: npl.map((x) => ({ title: x.name, person: x.name, id: x.id })) }), { jetzt: JETZT });
    const liste = (k && (k.aufgaben || k.liste || k)) || [];
    const karten = (Array.isArray(liste) ? liste : []).filter((a) => a.regel === "ma_nicht_planbar");
    expect(karten.length).toBeGreaterThan(0);
    const text = karten.map(sichtbar).join(" | ");
    expect(text).toContain("A. Muster");
    expect(text).not.toContain("B. Beispiel");
  });
});
