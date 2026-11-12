// PR-ma-c-03 (M2.p-ma-c) — banc du profil, VERT depuis m2/zero-pr-ma-c-03-1111 (M2.ouv-profils) : planGesten.js standortSenden : verrou standortLaeuft pendant la localisation et l'écriture. Rouge sur la prod 32b @59df7dbdb8. Assertions inchangées.
// Texte d'origine :
// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-03 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur (360×740, candidate train 30) : Plan › Notfall › « 📍 Meinen Standort senden » tapé 3 fois à 300 ms
// → 3 messages « 🚨 NOTFALL-STANDORT » dans state:msgs et 9 cloches (3 × chefin, einsatzleiter, master). Attendu : 1 et 3.
// Cause : src/modules/maDesign2/plan/planGesten.js `standortSenden` — aucun verrou pendant getCurrentPosition + écriture,
// un `uid()` neuf par tap ; le bouton (Plan.jsx, `mitarbeiter-notfall`) reste actif.
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const gesten = fs.readFileSync(new URL("../../modules/maDesign2/plan/planGesten.js", import.meta.url), "utf8");
const standort = gesten.slice(gesten.indexOf("export function standortSenden"), gesten.indexOf("export async function ablehnen"));
const plan = fs.readFileSync(new URL("../../modules/maDesign2/plan/Plan.jsx", import.meta.url), "utf8");
const knopf = (plan.split("\n").find((l) => l.includes("standortSenden(")) || "");

describe("PR-ma-c-03 · un seul Notfall-Standort par geste", () => {
  it("garde-fou : on lit la bonne fonction et le bon bouton", () => {
    expect(standort).toContain("getCurrentPosition");
    expect(knopf).toContain("Meinen Standort senden");
  });
  it("ROUGE : un verrou (en cours / ref / disabled) empêche le 2e envoi pendant la localisation et l'écriture", () => {
    const verrou = /\b(laeuft|unterwegs|standortLaeuft|busy|inFlug|gesperrt)\b|\.current\s*=\s*true/.test(standort) || /disabled=\{[^}]*(sendet|laeuft|busy|standort)/i.test(knopf);
    expect(verrou, "3 taps = 3 alertes Notfall et 9 cloches").toBe(true);
  });
});
