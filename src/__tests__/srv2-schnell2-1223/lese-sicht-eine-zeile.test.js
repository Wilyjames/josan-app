// SRV2-SCHNELL (24.12.2026) — 20261224001100 : « offen / teil / zu » sans compter 2 001 lignes ; 20261224001200 : les clés sans lire leurs valeurs. MÊME RÉPONSE pour chaque compte et chaque table, et pour
//  chaque taille limite (0, 1, 2, 2 000, 2 001, 2 500 lignes ; 0, 1, 2, presque toutes ou toutes visibles). DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = ["20261224001100_lese_sicht_eine_zeile_1224", "20261224001200_lese_sicht_ohne_werte_1224"], F = "'public.planspiel_lese_sicht_1223(text[],text[])'::regprocedure";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), hin = async () => { for (const n of N) await db.exec(lies(`supabase/migrations/${n}.sql`)); }, her = async () => { for (const n of [...N].reverse()) await db.exec(lies(`supabase/rollback/${n}_inverse.sql`)); };
const GROESSEN = [0, 1, 2, 3, 2000, 2001, 2500], SICHT = [0, 1, 2, 1999, 2000, 2001, 9999];
let db, tabellen, buero, schluessel;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async () => (await q(`select md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.oid = ${F}`))[0];
const frage = async (id, t, n = "0", k = ["app:ui", "state:koordination", "state:dokumente"]) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true), set_config('zz.n', $2, true)", [JSON.stringify({ sub: id, role: "authenticated" }), n]); await db.exec("set local role authenticated"); return (await q("select public.planspiel_lese_sicht_1223($1, $2)::text r", [t, k]))[0].r; } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); } };
const alles = async () => { const o = {}; for (const k of KONTEN) for (let i = 0; i < tabellen.length; i += 150) o[`${k.drole} ${i}`] = await frage(k.id, tabellen.slice(i, i + 150)); for (const k of KONTEN) for (let i = 0; i < schluessel.length; i += 150) o[`${k.drole} clés ${i}`] = await frage(k.id, [], "0", schluessel.slice(i, i + 150)); for (const n of SICHT) o[`zz ${n}`] = await frage(buero, GROESSEN.map((g) => `zz_sicht_${g}`), String(n)); return o; };
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN }); buero = KONTEN.find((k) => k.drole === "chefin").id;
  for (const g of GROESSEN) await db.exec(`create table public.zz_sicht_${g} as select g as nr from generate_series(1, ${g}) g; alter table public.zz_sicht_${g} enable row level security; grant select on public.zz_sicht_${g} to authenticated; create policy zz on public.zz_sicht_${g} for select to authenticated using (nr > ${g} - current_setting('zz.n')::int)`);
  tabellen = (await q("select relname::text n from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and relname not like 'zz%' order by 1")).map((x) => x.n);
  // toutes les clés du magasin, des clés absentes, une vide, une en double et une nulle
  schluessel = [...(await q("select key from public.app_state order by key")).map((x) => x.key), "state:gibt-es-nicht", "state:finanzen", "state:lohnsaetze", "state:lohnkosten", "state:personalakte", "plan", "", "app:ui", "app:ui", null];
  await db.exec(lies("supabase/rollback/20261224016500_ablauf_faecher_1225_inverse.sql")); await db.exec(lies("supabase/rollback/20261224016400_einmal_rechnen_1225_inverse.sql"));   // de même
  await db.exec(lies("supabase/rollback/20261224013400_lese_sicht_teil_1224_inverse.sql"));   // posée plus tard, elle a son propre essai
}, 900000);
afterAll(async () => { await db?.close(); });

it("chaque compte, chaque table, chaque taille limite : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  await her(); const d0 = await def(), alt = await alles(); await hin(); const d1 = await def(); expect(d1.d).not.toBe(d0.d); expect(d1.a).toBe(d0.a);
  expect(await alles()).toEqual(alt); const worte = Object.values(alt).join(" "); for (const w of ["offen", "teil", "zu", "leer", "tuer"]) expect(worte, w).toContain(`"${w}"`); expect(worte).toContain("42501"); expect(schluessel.length).toBeGreaterThan(100);
  const wk = new Set(Object.entries(alt).filter(([n, v]) => n.includes("clés") && v.startsWith("{")).flatMap(([, v]) => Object.values(JSON.parse(v).schluessel))); expect([...wk].sort()).toEqual(["leer", "offen", "teil", "zu"]);
  expect(JSON.parse(alt["zz 1"]).tabellen).toEqual({ zz_sicht_0: "leer", zz_sicht_1: "offen", zz_sicht_2: "teil", zz_sicht_3: "teil", zz_sicht_2000: "teil", zz_sicht_2001: "offen", zz_sicht_2500: "offen" });
  await hin(); expect(await def()).toEqual(d1); await her(); expect(await def()).toEqual(d0); await her(); expect(await def()).toEqual(d0); await hin();
}, 900000);
