// R3.3 · Anschläge
//  ① « Erinnern » an einem abgelaufenen Aushang schickte Glocken zu einer
//    Bestätigung, die kein Leser mehr geben kann (er sieht den Aushang nicht).
//  ② ✎ mit geleertem Titel brachte still den alten Titel zurück.
//  ③ « gelesen & verstanden » verschluckte die Ablehnung der Porte.
import { it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anschlaegeRepository } from "../repository.js";
import { offeneLeser } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Silke Arndt", rolle: "material" });
});

const quellen = { mitarbeiter: [{ id: "m1", name: "Ayşe Kaya" }, { id: "m2", name: "Marek Nowak" }] };

it("① ein abgelaufener Aushang hat niemanden mehr offen", () => {
  const a = { id: "a1", titel: "x", zielgruppe: "alle", gueltigBis: "2026-10-20" };
  expect(offeneLeser(a, {}, { ...quellen, jetzt: new Date(2026, 9, 21) })).toEqual([]);
  expect(offeneLeser(a, {}, { ...quellen, jetzt: new Date(2026, 9, 20) }).length).toBeGreaterThan(0);
});

it("② ein geleerter Titel wird aus dem Text gebildet", async () => {
  const r = await anschlaegeRepository.erstellen({ titel: "Alter Titel", text: "Neue Öffnungszeiten Lager",
    zielgruppe: "alle", gueltigBis: "2099-10-31", von: "Silke Arndt", vonRolle: "material" });
  const r2 = await anschlaegeRepository.aendern({ id: r.anschlag.id, titel: "", text: "Neue Öffnungszeiten Lager",
    von: "Silke Arndt", vonRolle: "material", grund: "Titel weg" });
  expect(r2.anschlag.titel).toBe("Neue Öffnungszeiten Lager");
});

it("③ beide Leser-Ansichten fangen die Ablehnung der Bestätigung und sagen sie", () => {
  for (const f of ["SchwarzesBrett.jsx", "MaAnschlaege.jsx"]) {
    const src = readFileSync(new URL(`../components/${f}`, import.meta.url), "utf8");
    expect(src, f).not.toMatch(/onClick=\{\(\) => an\.alsGelesen\(a\.id\)\}/);
    expect(src, f).toMatch(/const lesen = async \(a\) => \{\s*try \{ await an\.alsGelesen\(a\.id\); \}\s*catch \(e\) \{ toast && toast\(/);
  }
});
