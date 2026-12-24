// MA-3 · 24.12.2026 (20261224011400) — deux Bautagebuch du même jour dans la même fraction de seconde : le serveur n'écrit que sur le stand lu. Données inventées.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../team-t2k/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261224011400_bautagebuch_stand_1224.sql", WOCHE = "KW46-T48";
const zelle = (fn, name, maId) => [fn, name, "", "", maId], leer = () => Array(7).fill(null).map(() => []), pers = (d, z) => { const a = leer(); a[d] = z; return a; };
const PLAN = { tag: WOCHE, monday: "2026-11-08T23:00:00.000Z", blocks: [
  { a: "", rn: "", t: ["", "", "Bahnhof Probe", "", "", "", ""], d: [], p: [pers(2, zelle("SAKRA", "Anna Arndt", "anna-a")), pers(2, zelle("BUE", "Ben Bauer", "ben-b"))] },
  { a: "", rn: "", t: ["Brücke Muster", "", "", "", "", "", ""], d: [], p: [pers(2, zelle("SAKRA", "Ben Bauer", "ben-b"))] }] };
const ID = (n) => "00000000-0000-4000-8000-0000000114" + String(n).padStart(2, "0");
let db; const q = async (sql, p) => (await db.query(sql, p)).rows;
const an = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [JSON.stringify({ "doku:bautagebuch": w })]);
const stand = (wer, eintrag, s, id = ID(1), bi = 0) => als(db, wer, () => q("select public.bautagebuch_schreiben_stand($1, $2, $3, 2, $4::jsonb, $5::timestamptz) r", [id, WOCHE, bi, JSON.stringify(eintrag), s])).then((r) => r[0].r);
const zeile = async () => (await q("select count(*)::int n, max(leistung) l from public.bautagebuch_eintraege"))[0];

beforeAll(async () => {
  db = await weltAufbauen({}); await an("an");
  await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", ["plan:week:" + WOCHE, JSON.stringify(PLAN)]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("20261224011400 · le stand lu décide", () => {
  let s1;
  it("premier envoi sur « rien » : écrit ; un second premier envoi : « veraltet », rien n'est écrit, le stand revient", async () => {
    const a = await stand("anna", { leistung: "Gerät eins" }, null); expect(a).toMatchObject({ neu: true, leistung: "Gerät eins" }); s1 = a.geaendert_am;
    const b = await stand("anna", { leistung: "Gerät zwei" }, null, ID(2));
    expect(b).toMatchObject({ veraltet: true, eintrag: { id: ID(1), leistung: "Gerät eins", geaendert_am: s1 } }); expect(await zeile()).toEqual({ n: 1, l: "Gerät eins" });
  });
  it("sur le stand rendu, à la microseconde : écrit ; le même stand une seconde fois : refusé", async () => {
    const c = await stand("anna", { leistung: "Gerät eins\nGerät zwei" }, s1, ID(2)); expect(c).toMatchObject({ neu: false, leistung: "Gerät eins\nGerät zwei" });
    expect((await stand("anna", { leistung: "Gerät drei" }, s1)).veraltet).toBe(true); expect((await zeile()).l).toBe("Gerät eins\nGerät zwei");
  });
  it("les droits restent ceux de l'ancienne porte : autre Sakra, simple Mitarbeiter, interrupteur éteint", async () => {
    expect(await code(stand("ben", { leistung: "x" }, null))).toBe("42501"); await an("aus"); expect(await code(stand("anna", { leistung: "x" }, null))).toBe("42501"); await an("an");
    expect((await q("select has_function_privilege('anon', 'public.bautagebuch_schreiben_stand(uuid,text,int,int,jsonb,timestamptz)', 'execute') r"))[0].r).toBe(false);
  });
  it("rejouée : rien ne change ; l'inverse la retire, l'ancienne porte marche", async () => {
    await spielen(db, MIG); await q(readFileSync("supabase/rollback/20261224011400_bautagebuch_stand_1224_inverse.sql", "utf8"));
    const r = await als(db, "anna", () => q("select public.bautagebuch_schreiben($1, $2, 0, 2, $3::jsonb) r", [ID(1), WOCHE, JSON.stringify({ leistung: "alt" })])); expect(r[0].r.leistung).toBe("alt"); await spielen(db, MIG);
  });
});
