// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222125300_perf_abwesenheit_einmal_1222 (PGlite, arbre entier, clés de prod).
//   ① clé perf:abwesenheit_einmal_1222 AN = AUS : buero_abwesend_am, tagesbericht_abwesend_am, zwilling_konto_abwesend et
//      tagesbericht_traeger_am, toutes les personnes × 50 jours ; fix:eine_abwesenheit_1217 et katalog_ueberall AN / AUS ;
//      demandes refusées, retirées, à l'envers, sans date, de paie ; periodes qui se touchent ; state:antraege illisible ou absent ;
//   ② netz_zwilling_verlauf(28) : même empreinte « stand » (md5 du document entier) et mêmes « funktionen » ;
//   ③ une écriture DANS la même instruction est vue (demande, compte coupé, clé), et son annulation aussi (sous-transaction) ;
//   ④ compte inactif : même refus 42501 ; lecture seule : même réponse ;
//   ⑤ la règle n'est lue qu'UNE fois par instruction (compteur d'appels), et bien plus vite ;
//   ⑥ pose ×2, inverse ×2 (corps de 20261217200400 à l'octet), droits.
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
  "tagesbericht:ablauf": "an", "tagesbericht:modul": "an", "netz:zwilling_verlauf_1201": "an", "fix:eine_abwesenheit_1217": "an", "zwilling:katalog_ueberall_1213": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:abwesenheit_einmal_1222";
const MIG = "supabase/migrations/20261222125300_perf_abwesenheit_einmal_1222.sql";
const INV = "supabase/rollback/20261222125300_perf_abwesenheit_einmal_1222_inverse.sql";
const KARTEN = { prod: {}, fix_aus: { "fix:eine_abwesenheit_1217": "aus" }, ueberall_aus: { "zwilling:katalog_ueberall_1213": "aus" }, verteilung_aus: { "zwilling:eine_verteilung_1213": "aus" }, verteilung_an: { "zwilling:eine_verteilung_1213": "an" } };
let W; let P; let ma;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...PROD, ...o })]);
const antraege = (roh) => (roh === null ? q("delete from public.app_state where key = 'state:antraege'")
  : q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [typeof roh === "string" ? roh : J(roh)]));
const tag = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const LISTE = () => [
  ...Array.from({ length: 36 }, (_, i) => ({ id: "a" + i, typ: ["urlaub", "krank", "abwesend", "vorschuss"][i % 4], status: i % 5 ? "genehmigt" : "offen", mitarbeiterId: i % 3 ? ma[i % ma.length] : "fremd-" + i, von: tag((i * 5) % 70 - 10), bis: tag((i * 5) % 70 - 10 - (i % 4)), deletedAt: i % 11 ? "" : tag(1) })),
  { id: "um", typ: "urlaub", status: "genehmigt", mitarbeiterId: ma[0], von: tag(3), bis: tag(9) }, { id: "ohne", typ: "urlaub", status: "genehmigt", mitarbeiterId: ma[0] },
  { id: "ein", typ: "krank", status: "genehmigt", maId: ma[1], von: tag(30) }, { id: "b1", typ: "urlaub", status: "genehmigt", mitarbeiterId: ma[2], von: tag(40), bis: tag(38) },
  { id: "b2", typ: "krank", status: "genehmigt", mitarbeiterId: ma[2], von: tag(37), bis: tag(36) }, { id: "schlecht", typ: "urlaub", status: "genehmigt", mitarbeiterId: ma[1], von: "2026-13-45", bis: "x" }, "kein objekt", null];
const als = async (konto, sql, p, ro) => {
  await W.exec(ro ? "begin read only" : "begin");
  try {
    if (konto) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: konto, role: "authenticated" })]);
    const r = await q(sql, p); await W.exec("commit"); return r;
  } catch (e) { await W.exec("rollback"); return `fehler ${e.code}`; }
};
const ALLES = `select p.id, d::date d, public.buero_abwesend_am(p.id, d::date) b, public.tagesbericht_abwesend_am(p.id, d::date) t, public.zwilling_konto_abwesend(p.id, d::date) z
  from (select id from public.profiles union all select null union all select '00000000-0000-0000-0000-00000000dead') p, generate_series(current_date - 40, current_date + 9, interval '1 day') d order by 1, 2`;
const TRAEGER = "select f.id, d::date d, public.tagesbericht_traeger_am(f.id, d::date) x from public.tagesbericht_funktionen f, generate_series(current_date - 28, current_date, interval '1 day') d order by 1, 2";

beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(PROD)]);
  await weltGross(W, 0.2);
  await W.exec("set session_replication_role = replica");
  await q("update public.profiles set mitarbeiter_id = 'ma-bank-' || left(id::text, 8) where role = 'disposition' and mitarbeiter_id is null");
  ma = (await q("select mitarbeiter_id m from public.profiles where role = 'disposition' and coalesce(aktiv, true) order by id")).map((x) => x.m);
  while (ma.length < 3) ma.push("ma-extra-" + ma.length);
  P = (await q("select id from public.profiles where coalesce(aktiv, true) order by id")).map((x) => x.id);
  const F = (await q("select id from public.tagesbericht_funktionen order by id")).map((x) => x.id);
  for (const [i, f] of F.entries()) for (const [j, art] of [[0, "haupt"], [1, "vertretung"], [2, "vertretung"]])
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, $2, $3, current_date - 90, $4)", [P[(i + j) % P.length], f, art, j || null]);
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, current_date - 12, current_date - 8, 'selbst')", [P[0]]);
  await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values (gen_random_uuid(), $1, current_date - 2, 'krank')", [P[1 % P.length]]);
  await W.exec("set session_replication_role = origin");
  await antraege(LISTE());
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:abwesenheit_einmal_1222", () => {
  it("① AN = AUS : personnes × 50 jours, 3 fonctions + porteurs ; 5 cartes ; listes saines, illisibles, absentes", async () => {
    const listen = { gesund: LISTE(), kaputt: "{kein json", objekt: "{}", leer: "", weg: null };
    for (const [ln, l] of Object.entries(listen)) {
      await antraege(l);
      for (const [name, o] of Object.entries(ln === "gesund" ? KARTEN : { prod: {} })) for (const konto of name === "prod" ? [null, KONTEN.chefin.sub] : [KONTEN.chefin.sub]) {
        await karte({ ...o, [NEU]: "aus" }); const aus = [J(await als(konto, ALLES)), J(await als(konto, TRAEGER))];
        await karte({ ...o, [NEU]: "an" }); const an = [J(await als(konto, ALLES)), J(await als(konto, TRAEGER))];
        expect(an, `${ln} ${name} ${konto}`).toEqual(aus); expect(aus[0]).not.toMatch(/fehler/);
      }
    }
    // la liste compte vraiment : sans elle, la réponse est autre
    await antraege(null); await karte({ [NEU]: "an" }); const ohne = J(await als(null, ALLES));
    await antraege(LISTE()); expect(J(await als(null, ALLES))).not.toBe(ohne);
  }, 900000);

  it("② netz_zwilling_verlauf(28) : même empreinte « stand », mêmes « funktionen »", async () => {
    const lies = async (v) => { await karte({ [NEU]: v }); const r = await als(KONTEN.chefin.sub, "select public.netz_zwilling_verlauf(28) v"); expect(J(r).slice(0, 40), v).not.toMatch(/fehler/); return r[0].v; };
    const aus = await lies("aus"); const an = await lies("an");
    expect(aus.funktionen.length).toBeGreaterThan(10); expect(an.stand).toBe(aus.stand); expect(an.funktionen).toEqual(aus.funktionen);
  }, 900000);

  it("③ une écriture dans la MÊME instruction est vue ; annulée, elle ne l'est plus ; clé coupée en route", async () => {
    await W.exec("create temp table bank_7 (n int, neu boolean, alt boolean)");
    const wer = (await q("select id from public.profiles where role = 'disposition' and mitarbeiter_id = $1", [ma[0]]))[0]?.id; expect(wer).toBeTruthy();
    for (const v of ["an", "aus"]) {
      await karte({ [NEU]: v }); await antraege([]); await q("delete from bank_7");
      await W.exec(`do $x$ declare w uuid := '${wer}'; d date := current_date + 40; begin
        perform set_config('session_replication_role', 'replica', true);   -- seul le compte change, pas ses gardes
        insert into bank_7 select 0, public.buero_abwesend_am(w, d), false;
        update public.app_state set value = jsonb_build_array(jsonb_build_object('typ', 'urlaub', 'status', 'genehmigt', 'mitarbeiterId', '${ma[0]}', 'von', d::text))::text where key = 'state:antraege';
        insert into bank_7 select 1, public.buero_abwesend_am(w, d), true;
        begin
          update public.app_state set value = '[]' where key = 'state:antraege';
          insert into bank_7 select 2, public.buero_abwesend_am(w, d), false;
          perform set_config('bank.zwei', public.buero_abwesend_am(w, d)::text, false);
          raise exception 'zurück';
        exception when others then null; end;
        insert into bank_7 select 3, public.buero_abwesend_am(w, d), true;
        update public.profiles set aktiv = false where id = w;
        insert into bank_7 select 4, public.buero_abwesend_am(w, d), false;
        update public.profiles set aktiv = true where id = w;
        update public.app_config set value = value || '{"${NEU}": "aus"}' where key = 'read_from';
        insert into bank_7 select 5, public.buero_abwesend_am(w, d), true;
        update public.app_config set value = value || '{"zwilling:katalog_ueberall_1213": "aus"}' where key = 'read_from';
        insert into bank_7 select 6, public.buero_abwesend_am(w, d), false;
      end $x$`);
      const r = await q("select * from bank_7 order by n"); expect(r.map((x) => x.n), v).toEqual([0, 1, 3, 4, 5, 6]);
      for (const x of r) expect(x.neu, `${v} pas ${x.n}`).toBe(x.alt);
    }
    await antraege(LISTE());
  }, 900000);

  it("④ compte inactif : même refus ; lecture seule : même réponse", async () => {
    await W.exec("set session_replication_role = replica"); await q("update public.profiles set aktiv = false where id = $1", [KONTEN.chefin.sub]); await W.exec("set session_replication_role = origin");
    try { for (const v of ["aus", "an"]) { await karte({ [NEU]: v }); expect(await als(KONTEN.chefin.sub, ALLES), v).toBe("fehler 42501"); } }
    finally { await W.exec("set session_replication_role = replica"); await q("update public.profiles set aktiv = true where id = $1", [KONTEN.chefin.sub]); await W.exec("set session_replication_role = origin"); }
    await karte({ [NEU]: "aus" }); const aus = J(await als(KONTEN.chefin.sub, ALLES, [], true));
    await karte({ [NEU]: "an" }); expect(J(await als(KONTEN.chefin.sub, ALLES, [], true))).toBe(aus); expect(aus).not.toMatch(/fehler/);
  }, 900000);

  it("⑤ la règle lue UNE fois par instruction (AUS : à chaque appel) ; plus vite", async () => {
    await W.exec("set track_functions = 'all'"); const n = {}; const ms = {};
    for (const v of ["aus", "an"]) {
      await karte({ [NEU]: v }); await W.exec("begin");
      const zahl = async () => (await q("select coalesce(pg_stat_get_xact_function_calls('public.zwilling_abwesenheit_zeitraeume()'::regprocedure), 0)::int n"))[0].n;   // peut porter un reste non vidé : la différence
      const vor = await zahl(); const t0 = performance.now(); await q(TRAEGER); ms[v] = Math.round(performance.now() - t0); n[v] = (await zahl()) - vor; await W.exec("rollback");
    }
    await W.exec("set track_functions = 'none'");
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J({ n, ms }));
    expect(n.an).toBe(1); expect(n.aus).toBeGreaterThan(200);
  }, 900000);

  it("⑥ droits ; pose ×2 ; inverse ×2 : corps de 20261217200400 à l'octet, fonctions neuves retirées", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    for (const f of ["buero_abwesend_am(uuid,date)", "abwesenheit_deckt_1222(uuid,date)", "abwesenheit_einmal_1222_tx()", "abwesenheit_stempel_1222()", "perf_abwesenheit_einmal_1222_an()"])
      expect((await q("select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n, has_function_privilege('service_role', $1, 'execute') s", ["public." + f]))[0], f).toEqual({ a: false, n: false, s: true });
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    const src = fs.readFileSync("supabase/migrations/20261217200400_fix_eine_abwesenheit.sql", "utf8");
    const i = src.indexOf("create or replace function public.buero_abwesend_am("); const a = src.indexOf("$$", i) + 2;
    expect((await q("select prosrc from pg_proc where proname = 'buero_abwesend_am'"))[0].prosrc).toBe(src.slice(a, src.indexOf("$$", a)));
    expect((await q("select count(*)::int n from pg_proc where proname like '%abwesenheit%1222%'"))[0].n).toBe(0);
  }, 900000);
});
