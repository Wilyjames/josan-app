// SRV2-SCHNELL (24.12.2026) — 20261223671000 : la semaine d'un Mitarbeiter est choisie d'abord, calculée ensuite. MÊME RÉPONSE AU CARACTÈRE :
//  semaines passées, courante, futures, envoyées par nom ou par maId, pas envoyées, étiquettes impossibles, demo ; clé allumée et éteinte. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = "20261223671000_ma_woche_nur_eine_sicht_1224", B6 = "ma:schichten_nur_versendet";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), hin = () => db.exec(lies(`supabase/migrations/${N}.sql`)), her = () => db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let db, keys, ma;
const q = async (s, p) => (await db.query(s, p)).rows;
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1"));
const setz = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const lesen = async (id) => {
  const aus = {}; await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id, role: "authenticated" })]); await db.exec("set local role authenticated");
  for (const k of keys) { await db.exec("savepoint s"); try { aus[k] = (await q("select public.app_state_eigen_lesen($1)::text r", [k]))[0].r; } catch (e) { await db.exec("rollback to savepoint s"); aus[k] = `${e.code} ${e.message}`; } }
  await db.exec("rollback"); return aus;
};
const kurz = (t) => new Date(t).toISOString().slice(0, 10).split("-").reverse().slice(0, 2).join("."), etikett = (n) => { const h = Date.now(), mo = h - ((new Date(h).getUTCDay() + 6) % 7) * 864e5 + n * 7 * 864e5; return `${kurz(mo)}-${kurz(mo + 6 * 864e5)}.${String(new Date(mo + 6 * 864e5).getUTCFullYear()).slice(2)}`; };
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN }); ma = KONTEN.find((k) => k.drole === "mitarbeiter").id;
  const mid = (await q("select mitarbeiter_id m from public.profiles where id = $1", [ma]))[0].m, st = JSON.parse((await q("select value v from public.app_state where key = 'app:stammdaten'"))[0].v), ich = st.mitarbeiter.find((m) => String(m.id) === String(mid)), name = (await q("select public.app_state_ma_namensschluessel($1) n", [ich.name]))[0].n;
  // un Kasten où il est, un où il n'est pas ; la case : [Funktion, _, nom, _, _, maId]
  const zelle = (n, id) => ["ES", "", n, "", "", id, ""], blk = (n, id) => ({ a: "Erfunden", rn: "1", t: ["06-14", "06-14", "", "", "", "", ""], d: [null, null, null, null, null, null, null], p: [[zelle(n, id), zelle(n, id), null, null, null, null, null]], m: ["x"] }), woche = { blocks: [blk(ich.name, String(mid)), blk("Wer Anders", "fremd-1")], geheim: 1 };
  const wa = {}; await db.exec("set session_replication_role = replica");
  for (let n = -4; n <= 5; n += 1) { await setz("plan:week:" + etikett(n), woche); await setz("demo:plan:week:" + etikett(n), woche); }
  wa[`${etikett(1)}_${ich.name}`] = { am: "x" }; wa[`${etikett(2)}#${mid}`] = { am: "x" }; wa[`${etikett(3)}_${ich.name}`] = false; wa[`${etikett(4)}_Wer Anders`] = { am: "x" }; await setz("state:wa", wa); await setz("demo:state:wa", { [`${etikett(3)}_${ich.name}`]: 1 });
  for (const t of ["99.99-01.01.26", "31.02-08.03.26", "30.02-08.03.30", "quatsch", "", "28.12-03.01.27", "29.12-04.01.26"]) await setz("plan:week:" + t, woche);
  await setz("plan:week:" + etikett(-5), "kein json"); await setz("plan:week:" + etikett(-6), "[]"); await setz("plan:week:" + etikett(-7), { blocks: null }); await db.exec("set session_replication_role = origin");
  keys = (await q("select key k from public.app_state where key like '%plan:week%' or key in ('state:msgs', 'state:antraege', 'state:ln', 'state:wa', 'app:stammdaten', 'state:anwesen', 'state:ist') order by 1")).map((x) => x.k);
  expect(name).toBeTruthy();
}, 900000);
afterAll(async () => { await db?.close(); });

it("clé allumée et éteinte, chaque semaine et chaque compte : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  await her(); const d0 = await defs(), alt = {}, konten = [ma, ...KONTEN.filter((k) => k.id !== ma).slice(0, 5).map((k) => k.id)];
  const stellen = (an) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [B6]: an ? "an" : "aus" })]);
  for (const an of [true, false]) { await stellen(an); for (const id of konten) alt[an + id] = await lesen(id); }
  await hin(); const d1 = await defs(); expect(d1).not.toBe(d0); const recht = (d) => JSON.stringify(JSON.parse(d).map((x) => [x.n, x.a])); expect(recht(d1)).toBe(recht(d0)); expect(JSON.parse(d1).filter((x, i) => x.d !== JSON.parse(d0)[i].d)).toHaveLength(2);
  for (const an of [true, false]) { await stellen(an); for (const id of konten) expect(await lesen(id)).toEqual(alt[an + id]); }
  // le banc voit vraiment les deux : semaines à lui et semaines vides
  const hat = (an, n) => /Erfunden/.test(alt[an + ma]["plan:week:" + etikett(n)] || ""); expect([-1, 1, 2, 3, 4, 5].map((n) => hat(true, n))).toEqual([true, true, true, false, false, false]); expect(hat(false, 5)).toBe(true); expect(JSON.stringify(alt["true" + ma])).not.toContain("fremd-1");
  await hin(); expect(await defs()).toBe(d1); await her(); expect(await defs()).toBe(d0); await her(); expect(await defs()).toBe(d0); await hin();
}, 900000);
