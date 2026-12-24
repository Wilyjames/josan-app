// SRV2-SCHNELL (24.12.2026) — 20261223670000 : « qui es-tu ? » gardé le temps d'un instantané. MÊME RÉPONSE AU CARACTÈRE pour chaque compte, chaque clé ;
//  rien de gardé ne survit à une écriture, à un autre jeton, à une autre personne ni à une écriture d'ailleurs. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = "20261223670000_ma_wer_bin_ich_einmal_1224", F = ["app_state_ma_sitzung", "app_state_eigene_ids", "app_state_ma_akte", "app_state_eigener_name"];
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), hin = () => db.exec(lies(`supabase/migrations/${N}.sql`)), her = () => db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let db, keys, leute;
const q = async (s, p) => (await db.query(s, p)).rows;
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1"));
const sein = (id, mehr = {}) => q("select set_config('request.jwt.claims', $1, true)", [id === null ? "" : JSON.stringify({ sub: id, role: "authenticated", ...mehr })]);
const WER = "select jsonb_build_array(public.app_state_ma_sitzung(), public.app_state_eigene_ids(), (select to_jsonb(a) from public.app_state_ma_akte() a), public.app_state_eigener_name())::text r";
const wer = async () => (await q(WER))[0].r;
/** Tout ce que ce compte lit, comme l'app : par lots de clés, en une transaction par lot. */
const alles = async (id) => {
  const aus = [];
  for (let i = 0; i < keys.length; i += 40) {
    const l = keys.slice(i, i + 40); await db.exec("begin"); await sein(id); await db.exec("set local role authenticated");
    for (const s of ["select public.app_state_eigen_viele_lesen($1)::text r", "select coalesce(json_agg(x order by x.key), '[]')::text r from public.kv_tabellen_lesen($1) x"]) { await db.exec("savepoint s"); try { aus.push((await q(s, [l]))[0].r); } catch (e) { await db.exec("rollback to savepoint s"); aus.push(`${e.code} ${e.message}`); } }
    await db.exec("rollback");
  }
  return aus.join("\n");
};
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "ma:schutz_kontoart": "an", "ma:schichten_nur_versendet": "an" })]);
  // quatre fiches inventées ; trois comptes du bureau en portent une, la quatrième reste libre
  await db.exec("set session_replication_role = replica"); for (let i = 1; i < 5; i += 1) await q("insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)", [`00000000-0000-4000-8000-00000000a00${i}`, `ma:erfunden-${i}`, `Erfunden Nummer${i}`]);
  const buero = KONTEN.filter((k) => k.role === "disposition"); for (let i = 1; i < 4; i += 1) await q("update public.profiles set mitarbeiter_id = $1, name = $2 where id = $3", [`erfunden-${i}`, `Erfunden Nummer${i}`, buero[i].id]); await db.exec("set session_replication_role = origin");
  keys = (await q("select key from public.app_state order by key")).map((x) => x.key).filter((k) => k !== "state:dokumente"); leute = KONTEN.map((k) => k.id);
}, 900000);
afterAll(async () => { await db?.close(); });

it("chaque compte, chaque clé du magasin : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  await her(); const d0 = await defs(), alt = {}; expect(d0).toContain("app_state_ma_sitzung"); for (const id of leute) alt[id] = await alles(id);
  await hin(); const d1 = await defs(); expect(d1).not.toBe(d0); const recht = (d) => JSON.stringify(JSON.parse(d).map((x) => [x.n, x.a])); expect(recht(d1)).toBe(recht(d0));
  for (const id of leute) expect((await alles(id)) === alt[id], KONTEN.find((k) => k.id === id).drole).toBe(true);
  expect(new Set(Object.values(alt)).size).toBeGreaterThan(5); expect(keys.length).toBeGreaterThan(100);
  await hin(); expect(await defs()).toBe(d1); await her(); expect(await defs()).toBe(d0); await her(); expect(await defs()).toBe(d0); await hin();
}, 900000);

it("une autre personne, un autre jeton ou personne, dans la même transaction : jamais la réponse d'avant", async () => {
  await her(); const alt = {}, faelle = [...leute.map((id) => [id, {}]), [leute[0], { role: "service_role" }], ["00000000-0000-4000-8000-0000000fffff", {}], ["00000000-0000-4000-8000-0000000fffff", { user_role: "geschaeftsfuehrung" }], [null, {}]];
  for (const [i, [id, m]] of faelle.entries()) { await db.exec("begin"); await sein(id, m); alt[i] = await wer(); await db.exec("rollback"); }
  await hin(); await db.exec("begin"); for (const r of [1, 2]) for (const i of [...faelle.keys()].sort((a, b) => ((a * 7 + r) % 11) - ((b * 7 + r) % 11))) { await sein(...faelle[i]); expect(await wer(), `${r} ${i}`).toBe(alt[i]); expect(await wer()).toBe(alt[i]); } await db.exec("rollback");
  expect(new Set(Object.values(alt)).size).toBeGreaterThan(4);
}, 300000);

it("après une écriture, dans la même transaction ou validée ailleurs, la réponse est la neuve", async () => {
  const id = KONTEN.find((k) => k.drole === "mitarbeiter").id, andere = "erfunden-4";
  const frisch = async () => { await db.exec("begin"); await sein(id); const r = await wer(); await db.exec("rollback"); return r; };
  // dans la même transaction : lu, changé, relu, annulé
  await db.exec("begin"); await sein(id); const vor = await wer(); await q("update public.profiles set mitarbeiter_id = $1, mitarbeiter_uuid = null where id = $2", [andere, id]); const nach = await wer(); expect(nach).not.toBe(vor); expect(nach).toContain(andere); await db.exec("rollback"); expect(await frisch()).toBe(vor);
  // écrit et validé : la demande suivante voit la nouvelle fiche, puis l'ancienne
  const [alt] = await q("select mitarbeiter_id a, mitarbeiter_uuid u from public.profiles where id = $1", [id]); await q("update public.profiles set mitarbeiter_id = $1, mitarbeiter_uuid = null where id = $2", [andere, id]); expect(await frisch()).toBe(nach);
  await q("update public.profiles set mitarbeiter_id = $1, mitarbeiter_uuid = $2 where id = $3", [alt.a, alt.u, id]); expect(await frisch()).toBe(vor);
  // un compte fermé ne garde rien d'avant
  await db.exec("begin"); await sein(id); await wer(); await q("update public.profiles set aktiv = false where id = $1", [id]); const zu = await wer(); await her(); expect(await wer()).toBe(zu); await db.exec("rollback");
}, 300000);
