// JUMEAU-2 (24.12.2026) — 20261224006800 : la cloche « Aufgabe eskaliert » naît avec le nom du profil, à l'écran et au serveur.
// La carte des noms posée dans la migration est celle de DROLE_LABEL, au mot près ; un mot inconnu reste tel quel. DONNÉES INVENTÉES.
import fs from "node:fs";
import { it, expect } from "vitest";
import { DROLE_LABEL } from "../../lib/roles.js";
import { aufgabeEskalationNotifikationen } from "../../modules/notifications/ereignisse.js";

const SQL = fs.readFileSync("supabase/migrations/20261224006800_eskalation_profilname_1224.sql", "utf8");

it("la carte de la migration égale DROLE_LABEL (quinze profils)", () => {
  const m = /coalesce\(''(\{.*?\})''::jsonb ->> v_wer, v_wer\)/.exec(SQL);
  expect(m).not.toBe(null);
  expect(JSON.parse(m[1].replace(/''/g, "'"))).toEqual(DROLE_LABEL);
  expect(Object.keys(DROLE_LABEL).length).toBe(15);
});

it("l'inverse remet le motif d'avant et rien d'autre", () => {
  const inv = fs.readFileSync("supabase/rollback/20261224006800_eskalation_profilname_1224_inverse.sql", "utf8");
  expect(inv).toContain("execute replace(d, c_neu, c_alt);");
  expect(inv).toContain("c_alt constant text := ''' — '' || v_wer';");
});

it("à l'écran : le nom du profil, jamais son code ; un mot inconnu reste ; sans profil : « die zuständige Abteilung »", () => {
  const basis = { titel: "Material bestellen", zugewiesenVon: "chefin", deadline: "2026-12-23" };
  const text = (rolle) => { const n = aufgabeEskalationNotifikationen([{ ...basis, id: "t-" + (rolle || "ohne"), besitzerRolle: rolle }]); return n.length ? n[0].text : null; };
  for (const [code, name] of Object.entries(DROLE_LABEL)) { const t = text(code); expect(t).toContain(`Material bestellen — ${name} hat seit über`); if (code !== name.toLowerCase()) expect(t).not.toContain(`— ${code} hat`); }
  expect(text("material")).toContain("— Materialwirtschaft hat seit über");
  expect(text("sonderteam")).toContain("— sonderteam hat seit über");
  expect(text("")).toContain("— die zuständige Abteilung hat seit über");
});
