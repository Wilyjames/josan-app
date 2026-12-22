// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222123000_perf_plan_wochen_lesen_1222 (PGlite, arbre entier, monde de
//  banc : 25 semaines de plan inventées).
//   ① clé perf:plan_wochen_lesen_1222 AN = AUS à l'octet : plan_wochen_lesen sur 12 demandes (1, 4, 16, 25 semaines ;
//      doublons, semaines inconnues, éléments nuls, tableau vide, null, > 60 → même erreur) × 4 comptes (Chefin, Einsatzleiter,
//      Unterkunft, Mitarbeiter) × 3 jeux de données (monde ; en-têtes non-objet / « blocks » seul, semaine
//      effacée, bloc sans Schicht, Schicht sans ligne ; plan vidé de ses blocs) ;
//   ② plan_wochen_lesen_1222 = plan_wochen_lesen (AUS) directement, à l'octet, sur toutes les semaines ;
//   ③ clé AN plus rapide (25 semaines, Chefin, médiane de 5 ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ④ migration rejouée ; l'inverse rend le corps de 20261103170200 au caractère, retire les fonctions neuves ; droits gardés.
//  DONNÉES INVENTÉES (monde scripts/r33/boot-bank/welt.mjs : 25 semaines, un compte par rôle). Lancer en UTC et en Europe/Berlin.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const J = (x) => JSON.stringify(x);
const NEU = "perf:plan_wochen_lesen_1222";
const MIG = "supabase/migrations/20261222123000_perf_plan_wochen_lesen_1222.sql";
const INV = "supabase/rollback/20261222123000_perf_plan_wochen_lesen_1222_inverse.sql";
const ALT = "supabase/migrations/20261103170200_lot_a_plan_wochen_lesen_schneller.sql";
const KONTO = ["chefin", "einsatzleiter", "unterkunft", "mitarbeiter"];
const SUB = (d) => KONTEN.find((k) => k.drole === d).id;
let W, TAGS, BASIS = {};
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...BASIS, ...PROD, ...o })]);
const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
let IN_TX = false;   // dans un jeu transactionnel : un point de sauvegarde, jamais de commit (le jeu est annulé à la fin)
const lesen = async (konto, tags) => {
  const [auf, zu, weg] = IN_TX ? ["savepoint l", "release savepoint l", "rollback to savepoint l"] : ["begin", "commit", "rollback"];
  await W.exec(auf);
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: SUB(konto), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q("select public.plan_wochen_lesen($1::text[])::text r", [tags]))[0].r; const ms = performance.now() - t0;
    await W.exec("reset role"); await W.exec(zu); return { r, ms };
  } catch (e) { await W.exec(weg); await W.exec("reset role"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const anfragen = () => [TAGS.slice(0, 1), TAGS.slice(0, 4), TAGS.slice(0, 16), TAGS, [...TAGS.slice(0, 5), ...TAGS.slice(0, 5)],
  [TAGS[3], "99.99-99.99.99", TAGS[7]], [null, TAGS[2], null], [], null, Array.from({ length: 61 }, (_, i) => "x" + i), [...TAGS].reverse(), ["unbekannt"]];
const vergleich = async (tag) => {
  const out = {};
  for (const k of KONTO) for (const [i, t] of anfragen().entries()) {
    await karte({ [NEU]: "aus" }); const aus = (await lesen(k, t)).r;
    await karte({ [NEU]: "an" }); const an = (await lesen(k, t)).r;
    expect(an, `${tag}/${k}/${i}`).toBe(aus);
    out[`${k}/${i}`] = aus;
  }
  expect(out["chefin/3"], tag).not.toMatch(/^fehler/);
  expect(out["chefin/9"], tag).toMatch(/^fehler 22023/);
  return out;
};

beforeAll(async () => {
  W = (await weltBauen({ log: () => {} })).db;
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0]?.value || {};
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J({ ...BASIS, ...PROD })]);
  TAGS = (await q("select tag from public.plan_wochen where deleted_at is null order by tag")).map((r) => r.tag);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:plan_wochen_lesen_1222", () => {
  it("① AN = AUS à l'octet : 12 demandes × 4 comptes × 3 jeux de données", async () => {
    expect(TAGS.length).toBeGreaterThanOrEqual(20);
    const s1 = await vergleich("monde");
    expect(JSON.parse(s1["chefin/3"])[TAGS[0]].woche.blocks.length).toBeGreaterThan(0);
    expect(new Set(Object.values(s1)).size).toBeGreaterThan(8);
    // jeu 2 : en-têtes non-objet et « blocks » seul, une semaine effacée, un bloc sans Schicht, une Schicht sans ligne
    await W.exec("begin"); IN_TX = true;
    try {
      await q("update public.plan_wochen set kopf = '[\"bank\"]'::jsonb where tag = $1", [TAGS[0]]);
      await q("update public.plan_wochen set kopf = '{\"blocks\": []}'::jsonb where tag = $1", [TAGS[1]]);
      await q("update public.plan_wochen set deleted_at = now() where tag = $1", [TAGS[2]]);
      await q("delete from public.schicht_zeilen where schicht_id in (select s.id from public.schichten s join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 and s.wochentag = 2)", [TAGS[4]]);
      await q("delete from public.schicht_zeilen where schicht_id in (select s.id from public.schichten s join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.tag = $1)", [TAGS[5]]);
      await q("delete from public.schichten where block_id in (select b.id from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1)", [TAGS[5]]);
      await q("update public.plan_bloecke set zeilen_anzahl = 0 where woche_id = (select id from public.plan_wochen where tag = $1)", [TAGS[6]]);
      const s2 = await vergleich("formen");
      expect(s2["chefin/3"]).not.toBe(s1["chefin/3"]);
    } finally { IN_TX = false; await W.exec("rollback"); }
    // jeu 3 : plan vidé de ses blocs (semaines sans blocs)
    await W.exec("begin"); IN_TX = true;
    try {
      await q("delete from public.schicht_zeilen"); await q("delete from public.schichten"); await q("delete from public.plan_bloecke");
      const s3 = await vergleich("leer");
      expect(JSON.parse(s3["chefin/3"])[TAGS[0]].woche.blocks).toEqual([]);
    } finally { IN_TX = false; await W.exec("rollback"); }
  }, 900000);

  it("② plan_wochen_lesen_1222 = plan_wochen_lesen (AUS), à l'octet, toutes les semaines", async () => {
    await karte({ [NEU]: "aus" });
    const [r] = await q("select public.plan_wochen_lesen($1::text[])::text a, public.plan_wochen_lesen_1222($1::text[])::text b", [TAGS]);
    expect(r.b).toBe(r.a);
    expect(r.a.length).toBeGreaterThan(50000);
  }, 900000);

  it("③ clé AN plus rapide (25 semaines, Chefin, médiane de 5)", async () => {
    const zeit = async (o) => { await karte(o); await lesen("chefin", TAGS); const t = []; for (let i = 0; i < 5; i++) t.push((await lesen("chefin", TAGS)).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit({ [NEU]: "aus" }), an: await zeit({ [NEU]: "an" }), wochen: TAGS.length, tz: process.env.TZ || "" };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    expect(m.an).toBeLessThan(m.aus);
  }, 900000);

  it("④ migration rejouée ; l'inverse rend le corps de 20261103170200, retire les fonctions neuves, droits gardés", async () => {
    const src = fs.readFileSync(ALT, "utf8"); const i = src.indexOf("create function public.plan_wochen_lesen("); const a = src.indexOf("$$", i) + 2;
    const alt = src.slice(a, src.indexOf("$$", a));
    const prosrc = async () => (await q("select prosrc from pg_proc where proname = 'plan_wochen_lesen'"))[0].prosrc;
    const ein = (await prosrc()).split("\n");
    expect(ein.filter((z) => /perf_plan_wochen_lesen_1222_an/.test(z)).length).toBe(1);
    expect(ein.filter((z) => !/perf_plan_wochen_lesen_1222_an/.test(z)).join("\n")).toBe(alt);
    const neu = (await q("select prosrc from pg_proc where proname = 'plan_wochen_lesen_1222'"))[0].prosrc.replace(/ materialized \( {3}-- C2-VITESSE-SERVEUR 1222 :[^\n]*/, " (");
    expect(neu).toBe(alt);
    const recht = async () => (await q("select has_function_privilege('authenticated', 'public.plan_wochen_lesen(text[])', 'execute') a, has_function_privilege('anon', 'public.plan_wochen_lesen(text[])', 'execute') b"))[0];
    expect(await recht()).toEqual({ a: true, b: false });
    for (let k = 0; k < 2; k++) await W.exec(lies(MIG));
    await karte({ [NEU]: "an" }); expect((await lesen("chefin", TAGS)).r).not.toMatch(/^fehler/);
    for (let k = 0; k < 2; k++) await W.exec(lies(INV));
    expect(await prosrc()).toBe(alt);
    expect(await recht()).toEqual({ a: true, b: false });
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_plan_wochen_lesen_1222_an', 'plan_wochen_lesen_1222')"))[0].n).toBe(0);
    expect((await lesen("chefin", TAGS)).r).not.toMatch(/^fehler/);
    await W.exec(lies(MIG));
  }, 900000);
});
