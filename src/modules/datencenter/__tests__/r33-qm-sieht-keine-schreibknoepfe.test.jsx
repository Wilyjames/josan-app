// R3.3 · Datencenter — Rollen ohne Schreibrecht « dateien » (QM liest das ganze
// Haus nur) sahen Stand, Prüfen, Bearbeiten, 🗑, Bestätigen/Verwerfen und
// Vorschläge suchen ; jeder Klick endete in « Keine Berechtigung ». Und
// « Bearbeiten → Speichern » ohne Änderung markierte die Zeile als bearbeitet.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import DatencenterSituationen from "../components/DatencenterSituationen.jsx";
import { bearbeitungGeaendert } from "../logic.js";
import { darfSchreiben } from "../../../lib/roles.js";

const situationen = { vorschlaege: [{ zeiger: { id: "z1", wurzel: "w1", ziel: { art: "person", id: "m1" }, rolle: "betrifft", indizien: [] }, eintrag: null }],
  deckung: null, ohneZeiger: [], fehlendeQuellen: [], anzahl: 1 };

it("ohne Schreibrecht keine Register-Knöpfe, mit Schreibrecht wie bisher", () => {
  const ohne = renderToStaticMarkup(<DatencenterSituationen situationen={situationen} zielName={() => ""} darfSchreiben={false} />);
  expect(ohne).not.toMatch(/datencenter\.vorschlag\.bestaetigen|datencenter\.vorschlaege\.suchen/);
  const mit = renderToStaticMarkup(<DatencenterSituationen situationen={situationen} zielName={() => ""} />);
  expect(mit).toMatch(/datencenter\.vorschlag\.bestaetigen/);
  expect(mit).toMatch(/datencenter\.vorschlaege\.suchen/);
});

it("die Liste bindet Stand und Aktionen an dasselbe Recht wie die Porte", () => {
  expect(darfSchreiben("dateien", "qm")).toBe(false);
  const src = readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/const darfDateien = darfSchreiben\("dateien", drole, schreibRechteAktuell\(\)\);/);
  expect(src).toMatch(/disabled=\{!!dz\.papierkorb \|\| !darfDateien\}/);
  expect(src).toMatch(/\{!darfDateien \? null : dz\.papierkorb/);
  expect(src).toMatch(/darfSchreiben=\{darfDateien\}/);
});

it("Speichern ohne Änderung schreibt nichts", () => {
  const u = { name: "AU Müller", kategorie: "au" };
  expect(bearbeitungGeaendert({ ...u, urspruenglich: u })).toBe(false);
  expect(bearbeitungGeaendert({ name: "AU Müller ", kategorie: "au", urspruenglich: u })).toBe(false);
  expect(bearbeitungGeaendert({ name: "AU Meier", kategorie: "au", urspruenglich: u })).toBe(true);
  expect(bearbeitungGeaendert({ name: "AU Müller", kategorie: "lohn", urspruenglich: u })).toBe(true);
  const src = readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");
  const f = src.slice(src.indexOf("const bearbeitenSpeichern"), src.indexOf("const fondBearbVerlassen"));
  expect(f.indexOf("bearbeitungGeaendert(bearbeiten)")).toBeLessThan(f.indexOf("schichtSetzen("));
});
