// AUDIT2-1113 · A2-gestes-10 (moyenne) — le Brett ne compte pas des rôles que personne n'occupe.
// Sous l'interrupteur `anschlaege:nur_besetzte_rollen` ; AUS = la prod d'aujourd'hui.
import { it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { DROLE_ORDER } from "../../../lib/roles.js";
import { anschlagEmpfaenger, offeneLeser, NUR_BESETZTE_ROLLEN_SCHALTER } from "../../../modules/anschlaege/logic.js";

const DROLES = ["master", ...DROLE_ORDER];
const annuaire = { "a@x": { drole: "master", name: "P1", email: "a@x" }, "b@x": { drole: "einsatzleiter", name: "P2", email: "b@x" } };
const a = { id: "a1", zielgruppe: "alle", titel: "T", text: "x" };
afterEach(() => _readFromFuerBank(null));

it("AUS : les 15 rôles restent visés (aujourd'hui)", () => {
  const z = anschlagEmpfaenger(a, { droles: DROLES, dispoProfile: annuaire });
  expect(z.filter((x) => x.startsWith("dispo:")).length).toBe(new Set(DROLES).size);
});
it("EIN : seuls les rôles portés (et master) sont visés, et « ohne Lesebestätigung » ne liste pas de rôle vide", () => {
  _readFromFuerBank({ [NUR_BESETZTE_ROLLEN_SCHALTER]: "an" });
  const z = anschlagEmpfaenger(a, { droles: DROLES, dispoProfile: annuaire });
  expect(z.sort()).toEqual(["dispo:einsatzleiter", "dispo:master"]);
  const offen = offeneLeser(a, {}, { droles: DROLES, dispoProfile: annuaire });
  expect(offen.map((p) => p.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:master"]);
});
it("EIN sans annuaire : rien ne change (cas voulu du banc s62)", () => {
  _readFromFuerBank({ [NUR_BESETZTE_ROLLEN_SCHALTER]: "an" });
  const z = anschlagEmpfaenger(a, { droles: DROLES });
  expect(z.filter((x) => x.startsWith("dispo:")).length).toBe(new Set(DROLES).size);
});
