// ZWILLING-SMART-2 (25.12.2026) · Z4, essais 4 et 5 : la ville nomme la source et les motifs. Erfundene Welt.
import { expect, it } from "vitest";
import { machbarSatz } from "../machbarSatz1225.js";
const g = (grund, anzahl, text) => ({ grund, anzahl, text }), aus = (...x) => ({ antwort: "gesperrt", gruende: x, quellen: [] });
it("eine Quelle fehlt : sie steht einmal da, auch bei vier Schichten", () => {
  const u = { antwort: "ungeprueft", quellen: ["Fuhrpark"], satz: "Nicht gelesen: Fuhrpark." }; expect(machbarSatz({ satz: "alt", je: { a: u, b: u, c: u, d: { antwort: "bereit" } } })).toBe("3 Schichten nicht geprüft: Fuhrpark nicht gelesen · 1 bereit");
  expect(machbarSatz({ je: { a: { antwort: "ungeprueft", quellen: [], satz: "Funktion fehlt." }, b: { ...u, quellen: ["Fuhrpark", "Zusagen"] } } })).toBe("2 Schichten nicht geprüft: Fuhrpark und Zusagen nicht gelesen");
});
it("zwei Gründe : beide genannt, derselbe Grund einmal mit seiner größten Zahl", () => {
  expect(machbarSatz({ je: { a: aus(g("abwesend", 12, "12 abwesend"), g("fahrzeug", 1, "Fahrzeug fehlt.")), b: aus(g("abwesend", 14, "14 abwesend")), c: { antwort: "bedingung" } } })).toBe("2 Schichten gesperrt: 14 Personen abwesend und Fahrzeug fehlt · 1 mit Bedingung");
  expect(machbarSatz({ je: { a: aus(), b: aus() } })).toBe("2 gesperrt");
});
it("eine Schicht : ihr eigener Satz ; nichts : leer", () => { expect(machbarSatz({ satz: "Ada ist frei.", je: { a: { antwort: "bereit" } } })).toBe("Ada ist frei."); expect(machbarSatz(null)).toBe(""); });
