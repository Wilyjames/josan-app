// ============================================================
//  fix:ersatz_schicht_ref_1222 — un Ausfall né d'une Krankmeldung trouve ses remplaçants (migration 20261222175000).
//  Tout l'arbre des migrations, le VRAI déclencheur d'absence écrit le fait. Données inventées ; semaine toujours à venir.
//   ① clé AUS : le défaut est là (zelle_unbekannt), sortie égale à celle d'avant la migration
//   ② clé AN : la case de la personne absente, trois options ; deux absents = deux Lücken ; remplacé = « wieder_besetzt »
//   ③ la référence de case du Wochenplan marche comme avant ; droits inchangés ; rien n'est écrit ; ni motif ni nom d'absent
//   ④ pose ×2, inverse ×2 : corps de 20261213640300 à l'octet, droits gardés
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { kurzHash } from "../../modules/zwillingZustand/assistenten.js";
import { ErsatzOptionenKarte } from "../../modules/zwillingRegler/q6/ErsatzOptionen.jsx";

const J = JSON.stringify, lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261222175000_ersatz_schicht_ref_1222.sql"), INV = lies("supabase/rollback/20261222175000_ersatz_schicht_ref_1222_inverse.sql");
const ALT = lies("supabase/migrations/20261213640300_q6_ersatz_motor.sql");
const KEY = "fix:ersatz_schicht_ref_1222", TAG = "banc-1222";
const iso = (d) => d.toISOString().slice(0, 10), heute = new Date();
const MO = new Date(Date.UTC(heute.getUTCFullYear(), heute.getUTCMonth(), heute.getUTCDate() + ((8 - heute.getUTCDay()) % 7 || 7) + 7)), DI = iso(new Date(+MO + 86400000));
const zeile = (tage) => Array.from({ length: 7 }, (_, d) => (tage[d] ? ["SiPo", tage[d][0], "", "", tage[d][1] || "", "", ""] : null));
const woche = (p) => ({ tag: TAG, monday: `${iso(MO)}T11:00:00.000Z`, blocks: [
  { t: Array(7).fill("Andere (erfunden)"), d: Array(7).fill(["07:00-16:00"]), p: [zeile({ 3: ["MA Drei", "m3"] })] },
  { t: Array(7).fill("Nord (erfunden)"), d: Array(7).fill(["07:00-16:00", "", "", "", "", "", ""]), p }] });
const PLAN = [zeile({ 1: ["MA Eins", "m1"] }), zeile({ 1: ["MA Zwei", "m2"] })];
const SD = { mitarbeiter: ["Eins", "Zwei", "Drei", "Vier", "Fuenf", "Sechs"].map((n, i) => ({ id: `m${i + 1}`, name: `MA ${n}`, funktionen: ["SiPo"] })) };
const krank = (n, name, status = "eingereicht") => ({ id: `k${n}`, typ: "krank", status, maId: `m${n}`, name, von: DI, bis: DI, grund: "geheim-erfunden" });
const FAKT = `ereignis:ausfall:schicht:${kurzHash(`schicht:${TAG}|1|1`)}`;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); const r = (await q(sql, p))[0].r; await W.exec("commit"); return r; }
  catch (e) { await W.exec("rollback"); return e.code; }
};
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(o)]);
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, J(v)]);
const fuer = (id = FAKT, k = "chefin") => als(k, "select public.zwilling_ersatz_fuer_fakt($1) r", [id]);
const rumpf = async () => (await q("select pg_get_functiondef('public.zwilling_ersatz_fuer_fakt(text)'::regprocedure) d"))[0].d;
let vorher, urAlt;

beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec(INV); urAlt = await rumpf();
  await schalter({ "zwilling:leitstand_voll_1213": "an", "zwilling:q6_konzept_1213": "an", "n3:q2_reste_1213": "an" });
  await kv(`plan:week:${TAG}`, woche(PLAN)); await kv("plan:index", [TAG]); await kv("app:stammdaten", SD); await kv("state:conf2", {}); await kv("state:conf", {});
  await kv("state:antraege", []); await kv("state:antraege", [krank(1, "MA Eins")]);
  vorher = await fuer();
  await W.exec(MIG); await W.exec(MIG);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:ersatz_schicht_ref_1222", () => {
  it("① le déclencheur a écrit le fait ; avant la migration et clé AUS : zelle_unbekannt, zéro option", async () => {
    expect((await q("select regel, objekt_art, offen, frist::text from public.zwilling_fakten where id = $1", [FAKT]))[0]).toEqual({ regel: "ausfall", objekt_art: "schicht", offen: true, frist: DI });
    expect(vorher).toEqual({ grund: "zelle_unbekannt", optionen: [], fakt: FAKT });
    for (const v of [null, "aus", "AN", true]) { if (v != null) await schalter({ [KEY]: v }); expect(await fuer()).toEqual(vorher); }
  });
  it("② clé AN : la case de la personne absente, trois remplaçants ; la liste du Leitstand les montre", async () => {
    await schalter({ [KEY]: "an" });
    const r = await fuer();
    expect(r).toMatchObject({ grund: null, fakt: FAKT, luecken: 1, schicht: { tag: TAG, block: 1, tagnr: 1, pi: 0, datum: DI, stunden: 9 } });
    expect(r.optionen.map((o) => o.name)).toEqual(["MA Vier", "MA Fuenf", "MA Sechs"]);   // Zwei travaille ce jour, Drei attend une réponse
    expect(r.ausgeschlossen).toMatchObject({ eingeplant: 1, wartend: 1 });
    expect(J(r)).not.toMatch(/geheim|krank|MA Eins/);
    const l = await als("chefin", "select public.zwilling_ersatz_offene() r");
    expect(l.find((x) => x.fakt === FAKT).ergebnis).toEqual(r);
    expect(renderToStaticMarkup(h(ErsatzOptionenKarte, { ersatz: l }))).toMatch(/MA Vier/);
  });
  it("② deux absents : la première case, deux Lücken ; puis la première remplacée, la seconde ; puis « wieder_besetzt »", async () => {
    await kv("state:antraege", [krank(1, "MA Eins"), { ...krank(2, "MA Zwei", "genehmigt"), typ: "urlaub" }]);
    const zwei = await fuer();
    expect([zwei.schicht.pi, zwei.luecken]).toEqual([0, 2]);
    expect(renderToStaticMarkup(h(ErsatzOptionenKarte, { ersatz: [{ fakt: FAKT, ergebnis: zwei }] }))).toMatch(/2 Plätze in dieser Schicht offen/);
    await kv(`plan:week:${TAG}`, woche([zeile({ 1: ["MA Vier", "m4"] }), PLAN[1]]));
    const eine = await fuer(); expect([eine.schicht.pi, eine.luecken]).toEqual([1, 1]); expect(eine.optionen.map((o) => o.name)).not.toContain("MA Vier");
    await kv(`plan:week:${TAG}`, woche([zeile({ 1: ["MA Vier", "m4"] }), zeile({ 1: ["MA Fuenf", "m5"] })]));
    const voll = await fuer(); expect(voll).toEqual({ grund: "wieder_besetzt", optionen: [], fakt: FAKT });
    expect(renderToStaticMarkup(h(ErsatzOptionenKarte, { ersatz: [{ fakt: FAKT, ergebnis: voll }] }))).toMatch(/Die Schicht ist wieder besetzt\./);
  });
  it("② une case vidée (Funktion, personne) est une Lücke ; un Antrag abgelehnt, effacé ou d'un autre jour n'en est pas une", async () => {
    await kv("state:antraege", [krank(2, "MA Zwei", "abgelehnt"), { ...krank(2, "MA Zwei"), deletedAt: "2026-12-01" }, { ...krank(2, "MA Zwei"), von: iso(MO), bis: iso(MO) }]);
    await kv(`plan:week:${TAG}`, woche([zeile({ 1: [""] }), PLAN[1]]));
    const r = await fuer(); expect([r.schicht.pi, r.luecken]).toEqual([0, 1]);
    await kv("state:antraege", [krank(1, "MA Eins")]); await kv(`plan:week:${TAG}`, woche(PLAN));
  });
  it("③ la référence de case du Wochenplan : même réponse AUS et AN ; droits ; rien n'est écrit", async () => {
    const ref = kurzHash(`${TAG}|1|b1:t1:p0`), id = `ereignis:ausfall:schicht:${ref}`;
    await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere) values ($1, 'ereignis', 'ausfall', 'ausfall', 'schicht', $2, 'x', $3, 'rot')", [id, ref, DI]);
    const stand = () => q("select (select md5(string_agg(key || value, '' order by key)) from public.app_state) a, (select md5(string_agg(z::text, '' order by id)) from public.zwilling_fakten z) f");
    const davor = await stand(), an = await fuer(id);
    await schalter({ [KEY]: "aus" }); expect(await fuer(id)).toEqual(an); await schalter({ [KEY]: "an" });
    expect(an.optionen).toHaveLength(3); expect(an).not.toHaveProperty("luecken");
    for (const k of ["ma", "ohne"]) expect(await fuer(FAKT, k)).toBe("42501");
    for (const f of ["ersatz_schicht_1222_an()", "ersatz_schicht_1222_luecken('[]', 1, current_date)"]) expect(await als("chefin", `select public.${f} r`)).toBe("42501");
    expect(await stand()).toEqual(davor);
  });
  it("④ le fichier : lecture seule ; inverse ×2 = le corps d'origine, droits gardés", async () => {
    expect(MIG.replace(/--.*$/gm, "")).not.toMatch(/\b(delete|drop|truncate|insert|update\s+public|alter\s+table|create\s+table)\b/i);
    const koerper = (s) => s.slice(s.indexOf("create or replace function public.zwilling_ersatz_fuer_fakt"), s.indexOf("grant execute on function public.zwilling_ersatz_fuer_fakt"));
    expect(koerper(INV)).toBe(koerper(ALT));
    await W.exec(INV); await W.exec(INV);
    expect(await rumpf()).toBe(urAlt);
    expect(await fuer()).toEqual(vorher); expect(await fuer(FAKT, "ma")).toBe("42501");
    await W.exec(MIG);
  });
});
