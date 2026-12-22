// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222125400_perf_zwilling_stufe5_1222 (PGlite, arbre entier, clés de prod).
//   ① clé perf:zwilling_stufe5_1222 AN = AUS : zwilling_katalog_satz_1221(), zwilling_autonomie_stufen() (chaque ligne du catalogue),
//      zwilling_selbststaendigkeit_lesen, zwilling_autonomie_einheitlich, zwilling_eine_hand_lesen entiers ; 8 cartes de clés ×
//      7 places des ancres « Stufe 5 » (origine, ligne de paie, d'argent, à règle de paie, ligne libre, les trois ensemble, aucune) ;
//   ② la condition elle-même = zwilling_stufe5_schwelle(id) is not null, sur tout le catalogue, à chaque place ;
//   ③ clé AN : zwilling_stufe5_schwelle n'est plus appelée ; ④ droits ; pose ×2 ; inverse ×2 (corps d'hier à l'octet).
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { weltGross } from "../../../scripts/c2-vitesse/gross.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = { ...JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8")),
  "tagesbericht:ablauf": "an", "tagesbericht:modul": "an", "perf:zwilling_satz_1221": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:zwilling_stufe5_1222";
const MIG = "supabase/migrations/20261222125400_perf_zwilling_stufe5_1222.sql";
const INV = "supabase/rollback/20261222125400_perf_zwilling_stufe5_1222_inverse.sql";
let W; let KARTEN; let PLATZ; let ANKER0;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...PROD, ...o })]);
const S5 = [["regel", "aufgabe_ueberfaellig"], ["regel", "nachweis_laeuft_ab"], ["modell", "nachtrag"]];
const setze = async (ids) => { await W.exec("set session_replication_role = replica"); await q("delete from public.zwilling_anker where (art, element) in (('regel','aufgabe_ueberfaellig'), ('regel','nachweis_laeuft_ab'), ('modell','nachtrag'))");
  for (const [i, id] of ids.entries()) if (id) await q("insert into public.zwilling_anker (art, element, katalog_id) values ($1, $2, $3)", [...S5[i], id]);
  await W.exec("set session_replication_role = origin"); };
const ruf = async (f) => { await W.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await W.exec("set local role authenticated");
  const r = (await q(`select public.${f}()::text r`))[0].r; await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); return `fehler ${e.code} ${e.message}`; } };
const alles = async () => ({ satz: J(await q("select * from public.zwilling_katalog_satz_1221() order by id")), stufen: J(await q("select * from public.zwilling_autonomie_stufen() order by katalog_id")),
  selbst: await ruf("zwilling_selbststaendigkeit_lesen"), einheit: await ruf("zwilling_autonomie_einheitlich"), hand: await ruf("zwilling_eine_hand_lesen") });

beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(PROD)]);
  await weltGross(W, 0.1);
  const src = fs.readFileSync("supabase/migrations/20261219670000_selbst_stopp_deckel_1219.sql", "utf8") + fs.readFileSync("supabase/migrations/20261219660000_selbst_eigene_1219.sql", "utf8")
    + (await q("select string_agg(prosrc, ' ') s from pg_proc where proname in ('zwilling_autopilot_tx', 'zwilling_autopilot_an', 'zwilling_stufe5_tx', 'zwilling_stufe5_an', 'autonomie_ohne_deckel_tx', 'zwilling_selbst_eigene_an', 'zwilling_selbst_stopp_deckel_an')"))[0].s;
  const cle = (re) => { const m = src.match(re); expect(m, String(re)).toBeTruthy(); return m[1]; };
  const s5 = cle(/'(zwilling:stufe5[a-z0-9_]*)'/); const auto = cle(/'(zwilling:autopilot[a-z0-9_]*)'/);
  const od = "fix:autonomie_ohne_deckel_1221"; const eigene = cle(/'([a-z]+:[a-z_]*selbst_eigene[a-z0-9_]*)'/); const deckel = cle(/'([a-z]+:[a-z_]*stopp_deckel[a-z0-9_]*)'/);
  KARTEN = { prod: { [od]: "an" }, ohne_deckel_aus: { [od]: "aus" }, s5_an: { [s5]: "an", [od]: "aus" }, s5_aus: { [s5]: "aus" }, s5_od: { [s5]: "an", [od]: "an" },
    autopilot_aus: { [auto]: "aus", [s5]: "an" }, eigene_deckel: { [eigene]: "an", [deckel]: "an", [s5]: "an" }, satz_aus: { "perf:zwilling_satz_1221": "aus", [s5]: "an" } };
  const eins = async (w) => (await q(`select k.id from public.zwilling_katalog k where ${w} order by k.id limit 3`)).map((x) => x.id);
  const PAIE = "exists (select 1 from public.zwilling_anker p where p.katalog_id = k.id and p.art = 'regel' and p.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))";
  ANKER0 = []; for (const [a, e] of S5) ANKER0.push((await q("select katalog_id i from public.zwilling_anker where art = $1 and element = $2", [a, e]))[0]?.i);
  const lohn = await eins("k.modul = 'lohn'"); const geld = await eins("k.domaene = 'geld' and k.modul <> 'lohn'"); const regel = await eins(PAIE); const frei = await eins(`k.modul <> 'lohn' and k.domaene <> 'geld' and k.art = 'aktion' and not ${PAIE}`);
  for (const l of [lohn, geld, regel, frei]) expect(l.length).toBeGreaterThan(0);
  const drei = (l) => [l[0], l[1 % l.length], l[2 % l.length]];
  PLATZ = { origine: ANKER0, lohn: drei(lohn), geld: drei(geld), lohnregel: drei(regel), frei: drei(frei), zusammen: [frei[0], frei[0], frei[0]], keine: [] };
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:zwilling_stufe5_1222", () => {
  it("① AN = AUS à l'octet : 8 cartes × 7 places des ancres ; ② la condition = zwilling_stufe5_schwelle(id) is not null", async () => {
    const gesehen = new Set();
    for (const [pn, p] of Object.entries(PLATZ)) {
      await setze(p);
      const s = (await q("select k.id from public.zwilling_katalog k where public.zwilling_stufe5_schwelle(k.id) is not null order by 1")).map((x) => x.id);
      if (["lohn", "geld", "lohnregel", "keine"].includes(pn)) expect(s, pn).toEqual([]); if (pn === "frei") expect(s.length).toBeGreaterThan(1);
      for (const [kn, o] of Object.entries(KARTEN)) {
        if (kn === "satz_aus" && !["origine", "frei"].includes(pn)) continue;   // le chemin d'avant 1221, très lent : deux places suffisent
        await karte({ ...o, [NEU]: "aus" }); const aus = await alles();
        await karte({ ...o, [NEU]: "an" }); const an = await alles();
        expect(an, `${pn} / ${kn}`).toEqual(aus); gesehen.add(aus.satz);
        if (kn === "s5_od") expect(JSON.parse(an.satz).filter((x) => x.grenze === 5).map((x) => x.id).sort(), pn).toEqual([...s].sort());
        if (kn === "prod") for (const f of ["selbst", "einheit", "hand"]) expect(aus[f].slice(0, 80), f).not.toMatch(/^fehler/);
      }
    }
    expect(gesehen.size).toBeGreaterThan(4);
    await setze(ANKER0);
  }, 900000);

  it("③ clé AN : zwilling_stufe5_schwelle n'est plus appelée (AUS : une fois par ligne)", async () => {
    await setze(PLATZ.frei); await W.exec("set track_functions = 'all'"); const n = {};
    const zahl = async () => (await q("select coalesce(pg_stat_get_xact_function_calls('public.zwilling_stufe5_schwelle(text)'::regprocedure), 0)::int n"))[0].n;
    for (const v of ["aus", "an"]) { await karte({ ...KARTEN.s5_od, [NEU]: v }); await W.exec("begin"); const vor = await zahl(); await q("select count(*), sum(grenze) from public.zwilling_katalog_satz_1221()"); await q("select sum(grenze) from public.zwilling_autonomie_stufen()"); n[v] = (await zahl()) - vor; await W.exec("rollback"); }
    await W.exec("set track_functions = 'none'"); await setze(ANKER0);
    expect(n.aus).toBeGreaterThan(1000); expect(n.an).toBe(0);
  }, 900000);

  it("④ droits ; pose ×2 ; inverse ×2 : corps de 20261222100000 et 20261219670000 à l'octet", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    const korpus = (f, name) => { const s = fs.readFileSync("supabase/migrations/" + f, "utf8"); const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("$$", i) + 2; return s.slice(a, s.indexOf("$$", a)); };
    const prosrc = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    for (const f of ["perf_zwilling_stufe5_1222_an()", "zwilling_katalog_satz_1222()", "zwilling_katalog_satz_1221()", "zwilling_autonomie_stufen()"])
      expect((await q("select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n, has_function_privilege('service_role', $1, 'execute') s", ["public." + f]))[0], f).toEqual({ a: false, n: false, s: true });
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    expect(await prosrc("zwilling_katalog_satz_1221")).toBe(korpus("20261222100000_perf_zwilling_satz_1221.sql", "zwilling_katalog_satz_1221"));
    expect(await prosrc("zwilling_autonomie_stufen")).toBe(korpus("20261219670000_selbst_stopp_deckel_1219.sql", "zwilling_autonomie_stufen"));
    expect(await prosrc("zwilling_katalog_satz_1222")).toBeUndefined(); expect(await prosrc("perf_zwilling_stufe5_1222_an")).toBeUndefined(); expect(await prosrc("zwilling_autonomie_stufen_1222")).toBeTruthy();
  }, 900000);
});
