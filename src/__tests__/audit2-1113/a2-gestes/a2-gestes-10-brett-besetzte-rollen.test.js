// AUDIT2-1113 · A2-gestes-10 (moyenne) — le Brett ne compte pas des rôles que personne n'occupe.
// Sous l'interrupteur `anschlaege:nur_besetzte_rollen` ; AUS = la prod d'aujourd'hui. L'interrupteur est lu par
// SchwarzesBrett.jsx, qui pose `nurBesetzteRollen: true` dans les quellen ; logic.js reste pur.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DROLE_ORDER } from "../../../lib/roles.js";
import { anschlagEmpfaenger, offeneLeser, NUR_BESETZTE_ROLLEN_SCHALTER } from "../../../modules/anschlaege/logic.js";

const DROLES = ["master", ...DROLE_ORDER];
const annuaire = { "a@x": { drole: "master", name: "P1", email: "a@x" }, "b@x": { drole: "einsatzleiter", name: "P2", email: "b@x" } };
const a = { id: "a1", zielgruppe: "alle", titel: "T", text: "x" };

it("AUS : les 15 rôles restent visés (aujourd'hui)", () => {
  const z = anschlagEmpfaenger(a, { droles: DROLES, dispoProfile: annuaire });
  expect(z.filter((x) => x.startsWith("dispo:")).length).toBe(new Set(DROLES).size);
});
it("EIN : seuls les rôles portés (et master) sont visés, et « ohne Lesebestätigung » ne liste pas de rôle vide", () => {
  const z = anschlagEmpfaenger(a, { droles: DROLES, dispoProfile: annuaire, nurBesetzteRollen: true });
  expect(z.sort()).toEqual(["dispo:einsatzleiter", "dispo:master"]);
  const offen = offeneLeser(a, {}, { droles: DROLES, dispoProfile: annuaire, nurBesetzteRollen: true });
  expect(offen.map((p) => p.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:master"]);
});
it("EIN sans annuaire : rien ne change (cas voulu du banc s62)", () => {
  const z = anschlagEmpfaenger(a, { droles: DROLES, nurBesetzteRollen: true });
  expect(z.filter((x) => x.startsWith("dispo:")).length).toBe(new Set(DROLES).size);
});
it("le Brett lit l'interrupteur et le passe aux quellen (AUS = l'objet reçu tel quel)", () => {
  const src = readFileSync(new URL("../../../modules/anschlaege/components/SchwarzesBrett.jsx", import.meta.url), "utf8");
  expect(NUR_BESETZTE_ROLLEN_SCHALTER).toBe("anschlaege:nur_besetzte_rollen");
  expect(src).toMatch(/schalterAn\(NUR_BESETZTE_ROLLEN_SCHALTER\)[\s\S]{0,80}nurBesetzteRollen: true[\s\S]{0,40}: empfaengerQuellenRoh/);
});
