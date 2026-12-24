// SRV2-SCHNELL (24.12.2026) — le monde commun des bancs de 20261224001400, 1500 et 1600 : la même question de droit posée une fois au lieu d'une fois par ligne.
//  Le même fichier est dans chacun des trois lots. Chaque compte, un compte éteint, un compte inconnu et personne. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { expect } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
export { KONTEN };

/** @param name migration (sans .sql) ; funktionen : les fonctions jugées ; fragen : les appels */
export async function weltEineFrage({ name, funktionen, fragen }) {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }), db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  const chefin = KONTEN.find((k) => k.drole === "chefin").id, aus = KONTEN.find((k) => k.drole === "teamleiter").id;
  await db.exec(`update public.app_config set value = value || '{"tagesbericht:modul": "an", "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an"}'::jsonb where key = 'read_from';
    set session_replication_role = replica;
    insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, archiviert_am)
      select gen_random_uuid(), p.id, f.id, case when f.r % 2 = 0 then 'haupt' else 'vertretung' end, '2026-01-01', case when f.r % 5 = 0 then '2026-06-30'::date end, case when f.r % 7 = 0 then now() end
        from (select id, row_number() over (order by id) n from public.profiles) p join (select id, row_number() over (order by id) r from public.tagesbericht_funktionen) f on f.r % 4 = p.n % 4;
    insert into public.tagesbericht_tage (profil_id, datum, status, von, bis, geplant, archiviert_am)
      select p.id, d::date, 'buero', '08:00', '16:30', case when extract(day from d)::int % 4 = 0 then 'Test' end, case when extract(day from d)::int = 9 then now() end from public.profiles p cross join generate_series('2026-12-07'::date, '2026-12-20', interval '1 day') d;
    insert into public.kraftstoff_kv_eintraege (quelle, teil, eintrag_id, daten, updated_at)
      select q.q, t.t, 'zz' || g, '{}', '2026-12-01T22:30:00Z'::timestamptz - g * interval '1 hour' from (values ('state:fuelreq'), ('state:tankbelegzuordnung')) q(q), (values ('anfragen'), ('rest')) t(t), generate_series(1, 300) g on conflict do nothing;
    set session_replication_role = origin;`);
  const q = async (s, p) => (await db.query(s, p)).rows;
  const hin = () => db.exec(lies(`supabase/migrations/${name}.sql`)), her = () => db.exec(lies(`supabase/rollback/${name}_inverse.sql`));
  const def = () => q("select p.proname::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1) order by 1", [funktionen]);
  const als = async (id, sql) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id ?? undefined, role: "authenticated" })]); await db.exec("set local role authenticated"); return (await q(`select (${sql})::text r`))[0].r; } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); } };
  const alles = async () => { const o = {}; for (const k of [...KONTEN, { drole: "aus", id: aus }, { drole: "fremd", id: "11111111-1111-4111-8111-111111111111" }, { drole: "niemand", id: null }]) for (const f of fragen) o[`${k.drole} ${f}`] = await als(k.id, `public.${f}`); return o; };
  const texte = async () => (await q("select pg_get_functiondef(p.oid) d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [funktionen[0]]))[0].d;

  /** même réponse pour chaque compte ; droits d'exécution inchangés ; rejouable ; retour exact. Rend les réponses d'avant. */
  const gleich = async () => {
    await her(); const d0 = await def(), alt = await alles(); expect(d0.map((x) => x.n)).toContain(funktionen[0]);
    await hin(); const d1 = await def(); expect(d1.find((x) => x.n === funktionen[0]).d).not.toBe(d0.find((x) => x.n === funktionen[0]).d);
    for (const x of d0) expect(d1.find((z) => z.n === x.n).a, x.n).toBe(x.a);
    expect(await alles()).toEqual(alt); expect(Object.values(alt).filter((v) => v.startsWith("42501")).length).toBeGreaterThan(0);
    await hin(); expect(await def()).toEqual(d1); await her(); expect(await def()).toEqual(d0); await her(); expect(await def()).toEqual(d0); await hin();
    return alt;
  };
  /** un compte éteint : même réponse avant et après */
  const ausgeschaltet = async () => {
    await db.exec(`update public.profiles set aktiv = false where id = '${aus}'`); await her(); const alt = await alles(); await hin();
    expect(await alles()).toEqual(alt); await db.exec(`update public.profiles set aktiv = true where id = '${aus}'`);
  };
  /** un autre texte reste en place (avertissement seulement) */
  const fremderText = async () => {
    await her(); const d = await texte(), anders = d.replace(/\bbegin\n/, "begin -- anderer Text\n"); expect(anders).not.toBe(d);
    await db.exec(anders); const vor = (await def()).find((x) => x.n === funktionen[0]); await hin(); expect((await def()).find((x) => x.n === funktionen[0])).toEqual(vor); await db.exec(d); await hin();
  };
  return { db, q, als, chefin, gleich, ausgeschaltet, fremderText };
}
