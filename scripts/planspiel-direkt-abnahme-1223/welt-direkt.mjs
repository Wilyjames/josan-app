// C2-PLAN-ABNAHME · 23.12.2026 — le monde du direct : la semaine commune, avec UNE Schicht encore à confirmer chez la personne du compte
// « mitarbeiter » (sa prochaine Schicht après aujourd'hui). Tout est inventé, tout part d'aujourd'hui, aucune date en dur.
import { HEUTE, BAUSTELLEN } from "../planspiel-abnahme-1222/woche.mjs";
import { wKey } from "../../src/modules/bestaetigung/logic.js";
export { HEUTE, BAUSTELLEN };
export const PERSON = { id: "enno-sandmark", name: "Enno Sandmark" };
export async function weltDirekt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const r = (await db.query("select value from public.app_state where key = 'state:conf2'")).rows[0], c = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  // toutes ses Schichten après aujourd'hui (semaine en cours et suivantes) redeviennent « zu bestätigen »
  const ende = wKey("", PERSON.name); let weg = 0;
  for (const [wk, w] of Object.entries(c)) if (wk.endsWith(ende)) for (const [k, z] of Object.entries((w && w.schichten) || {})) if (z && z.snap && z.snap.d > HEUTE) { delete w.schichten[k]; weg++; }
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [JSON.stringify(c)]);
  for (const d of Object.keys((await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]?.value || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [d]).catch((e) => console.error(`[direkt] Spiegel ${d}: ${e.message.slice(0, 90)}`));
  console.error(`[direkt] ${weg} Schichten von ${PERSON.name} wieder „zu bestätigen“`);
  return weg;
}
