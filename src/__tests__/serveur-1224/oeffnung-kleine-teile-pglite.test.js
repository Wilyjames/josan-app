// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224011200 et les trois chemins de l'ouverture (PGlite, monde de banc).
//   ① n3_traeger_ohne_recht, zwilling_vertreten_von, zwilling_katalog_stand : même réponse (ou même refus) pour chaque compte, sur des affectations, des remplacements et des
//      droits tirés au sort ; les rôles d'un compte ne sont plus demandés qu'une fois ; ② les trois chemins de l'app rendent, clé par clé, ce que rendait la demande unique ;
//   ③ rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { buendelRufe, buendelWege } from "../../lib/oeffnungVorab.js";

const N = "20261224011200_oeffnung_kleine_teile_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const buendel = async (r) => (await q("select public.oeffnung_buendel_lesen($1::jsonb)::text t", [JSON.stringify(r)]))[0].t;
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, provolatile v from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const LES = [{ f: "n3_traeger_ohne_recht" }, { f: "zwilling_katalog_stand" }], ohneUhr = (t) => t.replace(/"gelesen_am"\s*:\s*"[^"]*"/g, '"gelesen_am":0');
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
let s = 11; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await q("update public.app_config set value = value || '{\"n3:q2_reste_1213\":\"an\",\"zwilling:verteilung\":\"an\",\"fix:vertretung_recht_1217\":\"an\"}' where key = 'read_from'");
  const an = (await q("select p.proname n, pg_get_functiondef(p.oid) d from pg_proc p where p.proname = 'zwilling_verteilung_an'"))[0].d, key = (/->>\s*'([^']+)'/.exec(an) || [])[1]; if (key) await q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [key]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("die kleinen Teile und die drei Wege der Öffnung", () => {
  it("① gezogene Zuordnungen, Vertretungen und Rechte : dieselbe Antwort für jedes Konto", async () => {
    const F = "einsatzleitung verwaltung qm ln_ausgang tank_ln fuhrpark_uebergabe lager_fuhrpark material_logistik rechnung_unterkunft ohne_recht".split(" "); await frei(async () => { for (const f of F) await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $1) on conflict do nothing", [f]); await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('z1_probe', 'Probe', $1)", [JSON.stringify(F.slice(0, 8).map((f) => ({ funktion_id: f })))]); });
    const P = (await q("select id from public.profiles order by id")).map((x) => x.id), B = (await q("select unnest(public.zwilling_buero_profile()) b")).map((x) => x.b); const arten = new Set(); let zeilen = 0, vertreten = 0;
    for (let i = 0; i < 12; i++) {
      await frei(async () => {
        await db.exec("delete from public.tagesbericht_zuordnungen; delete from public.zwilling_vertretung"); for (let n = 0; n < 40; n++) await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis) values (gen_random_uuid(), $1, $2, $3, '2026-01-01', $4)", [P[z(P.length)], F[z(F.length)], z(2) ? "haupt" : "vertretung", z(6) ? null : "2026-02-01"]);
        for (const b of B) { const v = B[z(B.length)]; if (v !== b && z(4)) await q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict do nothing", [b, v]); }
        await q("update public.profiles set droles = $2, aktiv = $3 where id = $1", [P[1 + z(P.length - 1)], z(2) ? [B[z(B.length)]] : [], z(8) > 0]); if (z(3) === 0) await q("delete from public.role_permissions where permission = (select permission from public.role_permissions where permission like 'ansicht.%' order by md5(permission || $1) limit 1) and rolle::text <> 'master'", [String(i)]);
      });
      const lauf = async () => { const o = {}; for (const k of KONTEN) o[k.drole] = ohneUhr(await als(k, () => buendel(LES))); return o; };
      await db.exec(INV); const vor = await lauf(); await db.exec(MIG); expect(await lauf()).toEqual(vor);
      for (const t of Object.values(vor)) for (const x of JSON.parse(t)) { arten.add(x.ok ? "ok" : x.code); if (x.ok && x.d.zeilen && x.d.heute) zeilen += x.d.zeilen.length; if (x.ok && x.d.vertreten) vertreten += x.d.vertreten.length; }
      for (const p of P.slice(0, 6)) { const [a] = await q("select public.zwilling_vertreten_von($1, current_date) v", [p]); await db.exec(INV); expect((await q("select public.zwilling_vertreten_von($1, current_date) v", [p]))[0]).toEqual(a); await db.exec(MIG); }
    }
    expect(arten.has("ok")).toBe(true); expect(arten.size).toBeGreaterThan(1); expect(zeilen).toBeGreaterThan(10); expect(vertreten).toBeGreaterThanOrEqual(0);
    const rufe = () => als(KONTEN.find((k) => k.drole === "chefin"), async () => { await db.exec("reset role; set local track_functions = 'all'; set local role authenticated"); await buendel([LES[0]]); return Number((await q("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = 'rollen_von'"))[0].n); });
    const neu = await rufe(); await db.exec(INV); const alt = await rufe(); await db.exec(MIG); expect(neu).toBeLessThanOrEqual(P.length + 1); expect(alt).toBeGreaterThan(neu);
  }, 300000);
  it("② die drei Wege zusammen : je Tür und Schlüssel, was die eine Anfrage gibt", async () => {
    const R = buendelRufe(Date.parse("2026-12-24T12:00:00Z")), W = buendelWege(R); expect(W.length).toBe(3);
    const karte = (rufe, l) => { const o = {}; rufe.forEach((r, i) => { const x = l[i]; if (!r.k) { o[r.f] = x; return; } if (!x.ok) { o[r.f + r.k[0]] = x; return; } const d = Array.isArray(x.d) ? Object.fromEntries(x.d.map((y) => [y.key, y])) : x.d; for (const k of r.k) if (!(x.ohne || []).includes(k)) o[`${r.f} ${k}`] = d[k] ?? null; }); return ohneUhr(JSON.stringify(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)))); };
    for (const k of KONTEN) { const eins = await als(k, () => buendel(R)), drei = []; for (const w of W) drei.push(...JSON.parse(await als(k, () => buendel(w)))); expect(karte(W.flat(), drei), k.drole).toBe(karte(R, JSON.parse(eins))); }
  }, 300000);
  it("③ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(["n3_traeger_ohne_recht()", "zwilling_vertreten_von(uuid,date)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.zwilling_vertreten_von(uuid,date)'::regprocedure), 'where v.vertretung is not null', 'where  v.vertretung is not null'); end $$"); const fremd = async () => JSON.parse(await stand()).find((x) => x.f.startsWith("zwilling_vertreten_von")).d, x = await fremd(); await db.exec(MIG); expect(await fremd()).toBe(x);
  }, 300000);
});
