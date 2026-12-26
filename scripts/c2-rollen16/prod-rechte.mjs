// C2-ROLLEN16 · 23.12.2026 — pose dans le monde inventé les droits de la PRODUCTION (relevé supabase/baseline/rollenrechte-produktion.json :
//  l'éditeur des droits a changé des listes que les migrations ne connaissent pas). Droits seulement : aucun nom, aucune donnée.
//  Un droit né après le relevé garde les listes de sa migration ; NACHHER = les lignes posées en production depuis, par migration.
import fs from "node:fs";
const NACHHER = [["ln_manager", "ansicht.projekte"],   // 04.12.2026 (roles.js, ligne lnb)
  ["teamleiter", "lohn.select"], ["teamleiter", "lohnsatz.select"], ["teamleiter", "lohn.saetze_lesen"]];   // Migration 20261113433690, nach dem Abzug gelegt (MA-TELEFON, 26.12.2026)
export async function prodRechtePosen(db) {
  const { zeilen, stand } = JSON.parse(fs.readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8"));
  const rolleLnb = (await db.query("select rolle::text r from public.role_permissions where permission = 'ln.bearbeiten' and rolle::text <> 'administrator' limit 1")).rows[0].r;
  const alle = [...zeilen, ...NACHHER.map(([r, p]) => [r === "ln_manager" ? rolleLnb : r, p])], rechte = [...new Set(alle.map((z) => z[1]))];
  await db.exec("alter table public.role_permissions disable trigger user");
  await db.query("delete from public.role_permissions where permission = any($1::text[])", [rechte]);
  await db.query("insert into public.role_permissions (rolle, permission) select (x->>0)::public.rolle, x->>1 from jsonb_array_elements($1::jsonb) x on conflict do nothing", [JSON.stringify(alle)]);
  await db.exec("alter table public.role_permissions enable trigger user");
  // PERSON=<erfundener Name> : das Konto « mitarbeiter » gehört dann dieser Person (ohne: die Aufsicht/Sakra der Welt).
  if (process.env.PERSON) await db.query("update public.profiles set mitarbeiter_id = (select m->>'id' from public.app_state a, jsonb_array_elements(a.value::jsonb->'mitarbeiter') m where a.key = 'app:stammdaten' and m->>'name' = $1) where role = 'mitarbeiter'", [process.env.PERSON]);
  return `droits de production (${stand}) : ${alle.length} lignes, ${rechte.length} droits`;
}
