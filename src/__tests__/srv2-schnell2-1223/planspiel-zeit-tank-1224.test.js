// SRV2-SCHNELL (24.12.2026) — 20261224001500 : planspiel_zeit_lesen_1223, le droit sur les demandes de plein demandé une fois. MÊME RÉPONSE au caractère.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltEineFrage, KONTEN } from "./_eine-frage-welt-1224.js";

const FRAGEN = ["planspiel_zeit_lesen_1223('2027-12-31')", "planspiel_zeit_lesen_1223(null)"];
let W;
beforeAll(async () => { W = await weltEineFrage({ name: "20261224001500_planspiel_zeit_tank_eine_frage_1224", funktionen: ["planspiel_zeit_lesen_1223", "planspiel_zeit_tank_1224"], fragen: FRAGEN }); }, 900000);
afterAll(async () => { await W?.db.close(); });

it("chaque compte, chaque demande : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  const zeit = JSON.parse((await W.gleich())[`chefin ${FRAGEN[0]}`]); expect(Object.keys(zeit.tank).length).toBeGreaterThanOrEqual(300);
}, 900000);
it("un compte éteint : même réponse avant et après", () => W.ausgeschaltet(), 900000);
it("la lecture du plein ne rend jamais plus que la table elle-même ; l'anonyme n'y entre pas", async () => {
  const tabelle = "select coalesce(jsonb_object_agg(k.id, k.tag), '{}'::jsonb) from (select e.eintrag_id id, (max(e.updated_at) at time zone 'Europe/Berlin')::date tag from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen' group by 1) k";
  const gesehen = new Set(), fremd = "11111111-1111-4111-8111-111111111111";
  for (const k of [...KONTEN.map((x) => x.id), fremd]) { const a = await W.als(k, "public.planspiel_zeit_tank_1224()"), b = await W.als(k, tabelle); expect(a, k).toBe(b); gesehen.add(a === "{}" ? "leer" : "voll"); }
  expect(gesehen.has("voll")).toBe(true); expect(await W.als(fremd, "public.planspiel_zeit_tank_1224()")).toBe("{}");
  expect(await W.q("select has_function_privilege('anon', 'public.planspiel_zeit_tank_1224()', 'execute') x")).toEqual([{ x: false }]);
}, 900000);
it("la garde : un autre texte reste en place", () => W.fremderText(), 900000);
