// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223623000_zwilling_fakten_melden_auf_einmal_1223 (PGlite, arbre entier, monde de banc).
//   Le même scénario joué deux fois sur le même état (corps d'hier, corps neuf), puis comparé : réponses et erreurs de chaque appel, toutes les
//   colonnes de zwilling_fakten, le pouls, les cloches, la file lue par deux profils, le nombre de signaux.
//   (Entre deux faits de même frist et même erste_am, zwilling_fakten_lesen n'a jamais eu d'ordre défini : la file est comparée triée par id.)
//   Scénario : 150 faits neufs ; redits par un autre témoin ; titres et dates changés ; faits oubliés (fermés) ; rouverts ; faits de paie
//   et d'absence (protégés) avec et sans titulaire ; catalogue vrai, faux, mal formé ; matériel ; liste vide ; ids en double ; dates
//   impossibles ; chaque forme invalide ; ids, titres et données hors limites ; 2 000 faits ; 2 001 ; mauvaises clés.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223623000_zwilling_fakten_melden_auf_einmal_1223.sql");
const INV = lies("supabase/rollback/20261223623000_zwilling_fakten_melden_auf_einmal_1223_inverse.sql");
const AN = { "zwilling:ein_zustand_1213": "an", "zwilling:echo_still_1216": "an", "concept:v2_ueberwachung_1218": "an", "zwilling:material_objekt_1213": "an", "fix:nur_hauptprofil_1213": "an" };
let db; let KAT;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (drole, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, false), set_config('josan.zwilling_echo', '', false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]);
  await db.exec("savepoint r; set local role authenticated");
  try { const r = (await q(sql, p))[0].r; await db.exec("reset role; release savepoint r"); return r; } catch (e) { await db.exec("rollback to savepoint r; reset role"); return `fehler ${e.code} ${e.message}`; }
};
const F = (i, o = {}) => ({ id: `regel_${i % 7}:o-${i}`, herkunft: `regel_${i % 7}`, regel: `regel_${i % 7}`, titel: `Fakt ${i}`, daten: { text: `T${i}`, anzahl: i, betrag: 999, objekte: ["a", "b"], person: null }, frist: i % 5 ? `2026-12-${10 + (i % 15)}` : null, schwere: ["rot", "orange", "info", "x"][i % 4], inhaber: i % 3 ? ["chefin", "einsatzleiter", "unbekannt", "chefin"] : [], objekt_art: ["person", "material", "quatsch", "baustelle"][i % 4], objekt_ref: i % 2 ? `ref-${i}` : "", katalog_id: i % 6 === 0 ? KAT[i % KAT.length] : i % 6 === 1 ? "0000000000" : i % 6 === 2 ? "falsch" : undefined, ...o });
const H = Array.from({ length: 7 }, (_, i) => `regel_${i}`);
const R = (n, von = 0, o) => Array.from({ length: n }, (_, i) => F(i + von, o));
const szenario = async () => {
  const S = [
    ["chefin", "kompass", H, R(150)], ["einsatzleiter", "kompass", H, R(150)], ["chefin", "kompass", H, R(150)],
    ["chefin", "kompass", H, R(150).map((f, i) => (i % 4 ? f : { ...f, titel: f.titel + " neu", frist: "2027-01-05", daten: { text: "anders" }, katalog_id: undefined, inhaber: ["lohn"] }))],
    ["chefin", "kompass", H, R(40)], ["einsatzleiter", "kompass", H, R(40)], ["einsatzleiter", "kompass", ["regel_1", "regel_2"], []], ["chefin", "kompass", H, R(60).reverse()],
    ...["chefin", "lohn", "einsatzleiter"].map((k) => [k, "assistent", ["lohnrest", "abw"], ["lohn_ist_abweichung", "abwesenheit_offen", "monat_nicht_abschliessbar", "krankmeldung"].flatMap((regel, i) => [["lohn"], ["chefin"], ["einsatzleiter", "lohn"], []].map((inhaber, j) => F(i * 10 + j, { id: `abw:${regel}:${j}`, herkunft: "abw", regel, inhaber })))]),
    ["chefin", "kompass", H, [F(1), F(2), F(1, { titel: "zweimal" })]], ["chefin", "kompass", H, [F(3, { frist: "2026-13-45" })]], ["chefin", "kompass", H, [F(3, { frist: "2026-02-30T10:00" }), F(4, { titel: "" })]],
    ["chefin", "kompass", H, [F(4, { titel: "" }), F(3, { frist: "2026-02-30" })]], ["chefin", "kompass", H, [F(5, { frist: "2026-12-31T23:00:00Z" }), F(6, { frist: "bald" })]],
    ...[{ id: "GROSS" }, { id: "ab" }, { id: null }, { herkunft: "fremd" }, { herkunft: null }, { titel: null }, { id: "x".repeat(201) }].map((o) => ["chefin", "kompass", H, [F(8), F(9, o)]]),
    ["chefin", "kompass", H, ["kein objekt"]], ["chefin", "kompass", H, [null]], ["chefin", "kompass", H, [[1]]], ["chefin", "kompass", H, {}], ["chefin", "kompass", null, []], ["chefin", "kompass", null, [F(1)]], ["chefin", "netz", H, [F(1)]], ["chefin", "kompass", ["Bad Name"], []],
    ["chefin", "kompass", H, [F(11, { titel: "t".repeat(400), objekt_ref: "r".repeat(300), daten: "text", inhaber: "chefin" }), F(12, { daten: [1, 2], inhaber: [1, null, { a: 1 }, "chefin"], regel: "" })]],
    ["chefin", "kompass", [...H, "viele"], Array.from({ length: 2000 }, (_, i) => F(i, { id: `viele:${i}`, herkunft: "viele" }))], ["chefin", "kompass", H, R(2001)], ["mitarbeiter", "kompass", H, R(2)],
  ];
  const out = []; let nr = {};   // nachweis_nr (672000) : tirée au hasard par ligne, donc hors de l'empreinte ; mais une ligne garde la sienne
  for (const [i, [k, quelle, her, fakten]] of S.entries()) {
    const ant = await als(k, "select public.zwilling_fakten_melden($1, $2::text[], $3::jsonb) r", [quelle, her, JSON.stringify(fakten)]);
    const bild = (await q("select md5(string_agg((to_jsonb(z) - 'letzte_am' - 'erste_am' - 'geschlossen_am' - 'nachweis_nr')::text || (z.geschlossen_am is null)::text || (z.letzte_am = now())::text, '|' order by z.id)) m, count(*)::int n, count(*) filter (where offen)::int offen from public.zwilling_fakten z"))[0];
    const nu = Object.fromEntries((await q("select z.id, to_jsonb(z) ->> 'nachweis_nr' n from public.zwilling_fakten z")).map((z) => [z.id, z.n])); for (const id of Object.keys(nr)) expect(nu[id], `Schritt ${i} ${id}`).toBe(nr[id]); nr = nu;
    out.push([i, k, ant, bild, (await q("select count(*)::int n from realtime.srv2_rufe"))[0].n]);
  }
  out.push((await q("select jsonb_agg(to_jsonb(p) - 'zuletzt' order by quelle, herkunft) r from public.zwilling_melde_puls p"))[0].r);
  for (const k of ["chefin", "lohn"]) out.push(String(await als(k, "select (x || jsonb_build_object('fakten', (select jsonb_agg(f order by f ->> 'id') from jsonb_array_elements(x -> 'fakten') f)))::text r from (select public.zwilling_fakten_lesen() - 'gelesen_am' x) y")).replace(/\d{4}-\d{2}-\d{2}T[\d:.]+[+\d:]*/g, "…"));
  return out;
};
const lauf = async () => { await db.exec("begin"); try { return await szenario(); } finally { await db.exec("rollback"); } };
const zeit = async () => { const t = []; await db.exec("begin"); try { for (let i = 0; i < 5; i++) { const a = performance.now(); await als("chefin", "select public.zwilling_fakten_melden('kompass', $1::text[], $2::jsonb) r", [H, JSON.stringify(R(150))]); t.push(performance.now() - a); } } finally { await db.exec("rollback"); } return t.sort((a, b) => a - b)[2]; };
const def = async () => (await q("select md5(pg_get_functiondef(oid)) || coalesce(proacl::text, '') d from pg_proc where oid = 'public.zwilling_fakten_melden(text,text[],jsonb)'::regprocedure"))[0].d;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(INV);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(AN)]);
  KAT = (await q("select id from public.zwilling_katalog order by id limit 20")).map((r) => r.id);
  // le signal temps réel, compté
  await db.exec(`create schema if not exists realtime; create table realtime.srv2_rufe (n int);
    create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql as $$ insert into realtime.srv2_rufe values (1) $$;
    grant usage on schema realtime to public; grant all on realtime.srv2_rufe to public;`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223623000 : tous les faits en une instruction", () => {
  it("même scénario, mêmes réponses, mêmes lignes, mêmes erreurs, mêmes signaux ; plus rapide ; pose et inverse", async () => {
    const alt = await def(); const vor = await lauf(); const vt = await zeit();
    await db.exec(MIG);
    const nach = await lauf(); const nt = await zeit();
    for (const [i, z] of vor.entries()) expect(nach[i], `Schritt ${i}`).toEqual(z);
    expect(vor.filter((z) => Array.isArray(z) && String(z[2]).startsWith("fehler")).length).toBeGreaterThan(12);
    expect(vor[0][2]).toEqual({ neu: 150, bestaetigt: 0, geschlossen: 0 });
    expect(vor[5][2].geschlossen).toBeGreaterThan(50);
    if (process.env.SRV2_MESSUNG) fs.appendFileSync(process.env.SRV2_MESSUNG, `melden 150 ${vt.toFixed(1)} → ${nt.toFixed(1)} ms\n`);
    expect(nt, `${vt} → ${nt}`).toBeLessThan(vt * 0.85);
    const neu = await def();
    await db.exec(MIG); expect(await def()).toBe(neu);
    await db.exec(INV); await db.exec(INV); expect(await def()).toBe(alt);
    await db.exec("create or replace function public.zwilling_fakten_melden(p_quelle text, p_herkunft text[], p_fakten jsonb) returns jsonb language sql security definer set search_path = '' as $$ select null::jsonb $$");
    const fremd = (await q("select prosrc from pg_proc where proname = 'zwilling_fakten_melden'"))[0].prosrc;
    await db.exec(MIG); expect((await q("select prosrc from pg_proc where proname = 'zwilling_fakten_melden'"))[0].prosrc).toBe(fremd);   // un corps inattendu est laissé tel quel
  }, 300000);
});
