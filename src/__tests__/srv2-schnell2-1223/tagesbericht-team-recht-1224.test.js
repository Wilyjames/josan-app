// SRV2-SCHNELL (24.12.2026) — 20261224001400 : tagesbericht_team, le droit d'écrire demandé une fois par personne. MÊME RÉPONSE au caractère.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltEineFrage } from "./_eine-frage-welt-1224.js";

const FRAGEN = ["tagesbericht_team('2026-12-01', '2026-12-31')", "tagesbericht_team('2027-01-01', '2026-12-01')", "tagesbericht_team(null, '2026-12-01')"];
let W;
beforeAll(async () => { W = await weltEineFrage({ name: "20261224001400_tagesbericht_team_recht_je_person_1224", funktionen: ["tagesbericht_team"], fragen: FRAGEN }); }, 900000);
afterAll(async () => { await W?.db.close(); });

it("chaque compte, chaque demande : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  const team = JSON.parse((await W.gleich())[`chefin ${FRAGEN[0]}`]); expect(team.personen.length).toBeGreaterThan(5); expect(team.personen.some((p) => p.profil_id === W.chefin)).toBe(false);
}, 900000);
it("un compte éteint : même réponse avant et après", () => W.ausgeschaltet(), 900000);
it("la garde : un autre texte reste en place", () => W.fremderText(), 900000);
