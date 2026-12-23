// C2-VITESSE-SERVEUR (23.12.2026) — 20261223130000 : l'ancien et le nouveau corps de v2_erinnerung_empfaenger_lauf rendent la même
// valeur et retirent les MÊMES cloches, sur l'arbre entier des migrations. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const M = "20261223130000_v2_erinnerung_lauf_schnell_1223";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NEU = lies(`supabase/migrations/${M}.sql`), ALT = lies(`supabase/rollback/${M}_inverse.sql`);
const sub = (k) => KONTEN[k].sub, WO = (i) => `W${i}-26`, KV = ["anna-a", "bernd-b", "frei-1", "frei-2"];
const FN = "public.v2_erinnerung_empfaenger_lauf(timestamptz)";
let W, q, bs;

const def = async () => (await q(`select pg_get_functiondef('${FN}'::regprocedure) d, proacl::text a, prosecdef s, proconfig::text c
  from pg_proc where oid = '${FN}'::regprocedure`))[0];
// un passage dans une transaction rendue : ce qui est rendu, ce qui est retiré, ce qui est transmis
const lauf = async (koerper) => {
  await W.exec("begin"); await W.exec(koerper);
  const t = performance.now(), r = (await q("select public.v2_erinnerung_empfaenger_lauf(now()) r"))[0].r, ms = performance.now() - t;
  const glocken = await q("select quelle_id i, empfaenger_id::text e, zurueckgezogen_am is not null w, titel, text from public.notifications order by 1, 2");
  const journal = await q("select art, ref, empfaenger::text e, stand from public.autopilot_terrain_1214_journal order by 1, 2");
  await W.exec("rollback");
  return { ms, r, glocken, journal };
};
const vergleich = async () => {
  const a = await lauf(ALT), n = await lauf(NEU);
  expect(n.r).toEqual(a.r); expect(n.glocken).toEqual(a.glocken); expect(n.journal).toEqual(a.journal);
  return { a, n };
};

beforeAll(async () => {
  W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows;
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [JSON.stringify({ "concept:v2_erinnerung_empfaenger_1222": "an", "zwilling:autopilot_1214": "an", "autopilot:terrain_1214": "an" })]);
  bs = (await q("insert into public.baustellen (name) values ('BS Banc') returning id"))[0].id;
  // un Mitarbeiter relié par son uuid seulement : la ligne ne porte pas sa clé
  const uuid = (await q("insert into public.mitarbeiter (name) values ('Probe Uuid') returning id"))[0].id;
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [uuid, sub("ma")]);
  for (let w = 0; w < 8; w++) {
    const wid = (await q("insert into public.plan_wochen (tag, monday, deleted_at) values ($1, date '2026-10-05' + $2::int * 7, case when $2 = 7 then now() end) returning id", [WO(w), w]))[0].id;
    for (let b = 0; b < 12; b++) for (let t = 0; t < 3; t++) {
      const st = ["geplant", "storniert", "abgeschlossen", "ausfall_bezahlt", "geplant"][(w + b + t) % 5];
      const s = (await q(`insert into public.schichten (baustelle_id, datum, typ, status, woche_id, block_index, wochentag)
        values ($1, date '2026-10-05' + $2::int * 7 + $3::int, 'Tag', $4::public.schicht_status, $5, $6, $3) returning id`, [bs, w, t, st, wid, b]))[0].id;
      for (let z = 0; z < 3; z++) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_kv_id, gemeldet_mitarbeiter_id) values ($1, $2, $3, 'Probe', $4, $5)",
        [s, z, ["SAS", "SA-UV", "100 SI"][(z + b) % 3], b % 4 === 3 && z === 0 ? null : KV[(w + b + z) % 4], b % 4 === 3 && z === 0 ? uuid : null]);
    }
  }
  const art = [["ma_checkin_erinnerung", "checkin-ma"], ["ma_checkin_fehlt", "checkin-sakra"], ["ma_checkin_fehlt", "checkin-einsatzleitung"], ["ma_feierabend_erinnerung", "feierabend-ma"]];
  const wer = ["ma", "ma2", "einsatzleiter"];
  // toutes les semaines (dont une effacée), une semaine inconnue, un Kasten 1 contre 11, des personnes en trop
  for (let w = 0; w < 9; w++) for (let b = 0; b < 12; b++) for (let t = 0; t < 3; t++) {
    const [typ, a] = art[(w + b + t) % 4], wo = w === 8 ? "W99-31" : WO(w), n = w * 36 + b * 3 + t;
    await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id) values ($1, $2, 'wichtig', 'E', 'x', $3)`,
      [sub(wer[n % 3]), typ, `auto-terrain:${a}:${wo}:${b}:${t}:${[...KV, "niemand"][n % 5]}`]);
  }
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('teamleiter', 'einsatzleiter') on conflict (profil) do update set vertretung = excluded.vertretung");
  for (let i = 0; i < 6; i++) {
    await q("insert into public.team_anforderung (id, typ, von, frist, zurueckgezogen_am) values ($1, 'checkliste', $2, now() - interval '2 days', case when $3 then now() end)", [`a${i}`, sub(i % 2 ? "teamleiter" : "einsatzleiter"), i === 4]);
    await q("insert into public.team_anforderung_empfaenger (anforderung_id, profil, status) values ($1, $2, $3)", [`a${i}`, sub("ma"), i === 5 ? "erledigt" : "offen"]);
    await q("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id) values ($1, 'team_anforderung', 'info', 'A', 'x', $2)", [sub(i % 2 ? "teamleiter" : "einsatzleiter"), `auto-terrain:anf-absender:a${i}`]);
  }
  await W.exec("analyze");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223130000 · le passage horaire des rappels", () => {
  it("la base porte le nouveau corps ; l'inverse rend l'ancien ; mêmes droits, definer, search_path vide", async () => {
    const d = await def();
    expect(d.d).toContain("kandidat as materialized"); expect(d.s).toBe(true); expect(d.c).toBe('{"search_path=\\"\\""}');
    await W.exec("begin"); await W.exec(ALT); const alt = await def(); await W.exec("rollback");
    expect(alt.d).not.toContain("kandidat"); expect(alt.a).toBe(d.a); expect(d.a).not.toMatch(/anon|authenticated/);
    const rest = (s) => s.slice(s.indexOf("  ), falsch as ("));
    expect(rest(d.d)).toBe(rest(alt.d));
  });
  it("mêmes cloches retirées pour les trois destinataires (Mitarbeiter, second Mitarbeiter, Einsatzleitung), même valeur, plus vite", async () => {
    const { a, n } = await vergleich();
    expect(a.r.schicht_weg).toBeGreaterThan(20); expect(a.r.sakra_gewechselt).toBeGreaterThan(5); expect(a.r.erledigt).toBe(2);
    for (const k of ["ma", "ma2", "einsatzleiter"]) {
      const g = a.glocken.filter((x) => x.e === sub(k) && x.i.includes(":W"));
      expect(g.some((x) => x.w) && g.some((x) => !x.w)).toBe(true);
    }
    expect(a.glocken.filter((x) => /:W(99-31|7-26):/.test(x.i) && x.w)).toEqual([]);   // semaine inconnue ou effacée : la cloche reste
    // la ligne ne porte que l'uuid : la référence se reconnaît par la clé du profil
    const kv = (await q("select mitarbeiter_id m from public.profiles where id = $1", [sub("ma")]))[0].m;
    const nurUuid = await q(`select w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || $1 ref from public.plan_wochen w join public.schichten s on s.woche_id = w.id
      join public.schicht_zeilen z on z.schicht_id = s.id where z.gemeldet_kv_id is null and w.deleted_at is null and s.status::text in ('geplant', 'abgeschlossen')`, [kv]);
    expect(nurUuid.some((u) => a.glocken.some((g) => !g.w && g.i.endsWith(`:${u.ref}`)))).toBe(true);
    expect(n.ms).toBeLessThan(a.ms);
  });
  it("compte absent : la même cloche part à la même Vertretung", async () => {
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, current_date - 2, current_date + 2, 'selbst')", [sub("teamleiter")]);
    const { a } = await vergleich();
    expect(a.r.weitergeleitet).toBeGreaterThan(0);
  });
});
