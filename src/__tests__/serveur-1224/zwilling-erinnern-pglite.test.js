// ============================================================
//  Z1 (24.12.2026) · 20261224016000 : « 6 Personen jetzt erinnern » — une cloche par personne avec toutes ses choses, qui et quand, double clic, retour (PGlite, monde de banc).
//   DONNÉES INVENTÉES, aucune base vraie.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261224016000_zwilling_erinnern_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const MA = ["zwe-1", "zwe-2"], UID = ["7e000000-0000-4000-8000-000000000001", "7e000000-0000-4000-8000-000000000002"];
const M = { typ: "tankbeleg_fehlt", prioritaet: "wichtig", titel: "Tankbeleg fehlt", titel_mehr: "{n} Tankbelege fehlen", kopf: "Bitte Foto und Betrag einreichen:", ziel: { tab: "antr" } };
const ding = (i, an, text = `${i},00 € vom 0${i}.12.`) => ({ ding: `b${i}`, an: `ma:${an}`, text, glocke: `beleg-fehlt:b${i}` });
const FUENF = [ding(1, MA[0]), ding(2, MA[1]), ding(3, MA[0]), ding(4, MA[0]), ding(5, MA[1])];
const ruf = (wer, f, ...a) => als(W, wer, async () => (await W.query(`select public.${f}(${a.map((x, i) => `$${i + 1}${Array.isArray(x) && typeof x[0] === "string" ? "::text[]" : x && typeof x === "object" ? "::jsonb" : ""}`).join(", ")}) r`, a.map((x) => (x && typeof x === "object" && !(Array.isArray(x) && typeof x[0] === "string") ? JSON.stringify(x) : x)))).rows[0].r);
const erinnern = (wer, dinge, { lauf = randomUUID(), m = M, u = "beleg" } = {}) => ruf(wer, "zwilling_erinnern_1224", lauf, u, dinge, m);
const lesen = (wer, d, u = "beleg") => ruf(wer, "zwilling_erinnert_lesen_1224", u, d);
const glocken = (alle = false) => q(`select an, typ, titel, text, ziel, quelle_id qid, gelesen_am g, zurueckgezogen_am z from public.notifications where quelle_id like 'zw-erinnern:%' ${alle ? "" : "and zurueckgezogen_am is null"} order by an, created_at`);
const altern = (min = 5) => q("update public.zwilling_erinnert_1224 set am = am - make_interval(mins => $1)", [min]);

beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec("set session_replication_role = replica");
  for (const [i, id] of UID.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `zwe${i}@example.invalid`]);
    await q("insert into public.profiles (id, email, name, role, aktiv, mitarbeiter_id) values ($1, $2, $3, 'mitarbeiter', true, $4) on conflict (id) do update set role = 'mitarbeiter', aktiv = true, mitarbeiter_id = excluded.mitarbeiter_id", [id, `zwe${i}@example.invalid`, `Probe ${i + 1}`, MA[i]]);
  }
  await W.exec("set session_replication_role = origin");
}, 600000);
beforeEach(async () => { await W.exec("set session_replication_role = replica; delete from public.notifications; delete from public.zwilling_erinnert_1224; set session_replication_role = origin"); });
afterAll(async () => { await W?.close(); });

describe("20261224016000 : das gemeinsame Erinnern", () => {
  it("fünf Dinge, zwei Personen : zwei Glocken, jede nennt alle ihre Dinge ; wer und wann steht an jedem Ding, für das ganze Büro", async () => {
    const r = await erinnern("chefin", FUENF);
    expect(r).toMatchObject({ personen: 2, erinnert: ["b1", "b2", "b3", "b4", "b5"], nicht: [], ohne_konto: [], zurueckgenommen: false });
    const g = await glocken(); expect(g.map((x) => [x.an, x.typ, x.titel])).toEqual([[`ma:${MA[0]}`, "tankbeleg_fehlt", "3 Tankbelege fehlen"], [`ma:${MA[1]}`, "tankbeleg_fehlt", "2 Tankbelege fehlen"]]);
    expect(g[0].text).toBe("Bitte Foto und Betrag einreichen:\n• 1,00 € vom 01.12.\n• 3,00 € vom 03.12.\n• 4,00 € vom 04.12."); expect(g[0].ziel).toEqual({ tab: "antr" });
    const l = await lesen("kraftstoff", ["b1", "b5", "fremd"]); expect(l.map((x) => [x.ding, x.mal, x.von, x.lauf])).toEqual([["b1", 1, r.von, r.lauf], ["b5", 1, r.von, r.lauf]]);
    expect(await lesen("kraftstoff", ["b1"], "ln")).toEqual([]);
  });
  it("ein Ding : der Titel für eines ; mehr als zwölf : gekürzt, die Zahl stimmt", async () => {
    await erinnern("chefin", [ding(1, MA[0])]); expect((await glocken())[0].titel).toBe("Tankbeleg fehlt");
    await erinnern("chefin", Array.from({ length: 15 }, (_, i) => ({ ding: `v${i}`, an: `ma:${MA[1]}`, text: `Ding ${i}` })));
    const g = (await glocken())[1]; expect(g.titel).toBe("15 Tankbelege fehlen"); expect(g.text).toMatch(/• Ding 11\nund 3 weitere$/);
  });
  it("ein Ding, zwei Verantwortliche in einem Appell : jeder bekommt seine Glocke, das Ding steht einmal in der Antwort, und zählt als ein Mal", async () => {
    const m = { typ: "ln_angefordert", prioritaet: "wichtig", titel: "Leistungsnachweis fehlt", titel_mehr: "{n} Leistungsnachweise fehlen" }, zwei = MA.map((x) => ({ ding: "ln:2026-12-21:k1-2", an: `ma:${x}`, text: "K1, Dienstag" }));
    const r = await erinnern("chefin", zwei, { m, u: "ln" }); expect(r).toMatchObject({ personen: 2, erinnert: ["ln:2026-12-21:k1-2"], nicht: [] });
    expect((await glocken()).map((x) => [x.an, x.typ])).toEqual(MA.map((x) => [`ma:${x}`, "ln_angefordert"]));
    const mal = async () => (await lesen("chefin", ["ln:2026-12-21:k1-2"], "ln")).map((x) => x.mal);
    expect(await mal()).toEqual([1]); await altern(); await erinnern("chefin", zwei, { m, u: "ln" }); expect(await mal()).toEqual([2]);
    const b = await erinnern("chefin", zwei, { m, u: "ln" }); expect([b.personen, b.erinnert, b.nicht.map((x) => x.slice(0, 2))]).toEqual([0, [], [["ln:2026-12-21:k1-2", "gerade_erinnert"]]]);
  });
  it("Doppelklick : nichts geht zweimal raus, die Antwort nennt Stunde und Name ; derselbe Lauf gibt dieselbe Antwort ; nach einer Minute geht es wieder", async () => {
    const lauf = randomUUID(), a = await erinnern("chefin", FUENF, { lauf });
    const b = await erinnern("kraftstoff", FUENF); expect(b).toMatchObject({ personen: 0, erinnert: [] }); expect(b.nicht.map((x) => x.slice(0, 2))).toEqual(FUENF.map((x) => [x.ding, "gerade_erinnert"])); expect(b.nicht[0][3]).toBe(a.von);
    expect(await erinnern("chefin", FUENF, { lauf })).toEqual({ ...a, schon: true }); expect((await glocken(true)).length).toBe(2);
    const c = await erinnern("chefin", [ding(1, MA[0]), ding(6, MA[0])]); expect([c.erinnert, c.nicht.map((x) => x[0])]).toEqual([["b6"], ["b1"]]);
    await altern(); expect((await erinnern("kraftstoff", FUENF)).erinnert).toHaveLength(5); expect((await lesen("chefin", ["b1"]))[0].mal).toBe(2);
  });
  it("ein zweites Mal später : die alte ungelesene Glocke weicht der neuen, eine Glocke je Person ; eine gelesene, oder eine mit anderen Dingen, bleibt", async () => {
    await erinnern("chefin", FUENF); await altern(); await erinnern("chefin", FUENF); expect((await glocken()).length).toBe(2); expect((await glocken(true)).length).toBe(4);
    await altern(); await erinnern("chefin", [ding(1, MA[0])]); expect((await glocken()).map((x) => x.titel)).toEqual(["3 Tankbelege fehlen", "Tankbeleg fehlt", "2 Tankbelege fehlen"]);
  });
  it("Rückgängig : die Glocken gehen, die ersetzten kommen zurück, die Dinge gelten wieder wie vorher ; zweimal tut nichts ; danach darf sofort neu erinnert werden", async () => {
    const a = await erinnern("chefin", FUENF); await altern(); const b = await erinnern("chefin", FUENF);
    expect(await ruf("kraftstoff", "zwilling_erinnern_zurueck_1224", b.lauf)).toEqual({ zurueck: 2, schon_gelesen: 0 });
    expect((await glocken()).every((x) => x.qid.includes(a.lauf))).toBe(true); expect((await glocken()).length).toBe(2); expect((await lesen("chefin", ["b1"]))[0]).toMatchObject({ lauf: a.lauf, mal: 1 });
    expect(await ruf("chefin", "zwilling_erinnern_zurueck_1224", b.lauf)).toMatchObject({ zurueck: 0, schon: true });
    await q("update public.notifications set gelesen_am = now() where an = $1 and zurueckgezogen_am is null", [`ma:${MA[0]}`]);
    expect(await ruf("chefin", "zwilling_erinnern_zurueck_1224", a.lauf)).toEqual({ zurueck: 2, schon_gelesen: 1 }); expect(await glocken()).toEqual([]); expect(await lesen("chefin", ["b1"])).toEqual([]);
    expect((await erinnern("chefin", FUENF)).erinnert).toHaveLength(5);
  });
  it("ein Ding erledigt : es verlässt die Glocke ; das letzte nimmt sie mit ; die Antwort von glocke_zurueckziehen bleibt", async () => {
    await erinnern("chefin", FUENF);
    expect(await ruf("kraftstoff", "glocke_zurueckziehen", ["beleg-fehlt:b3"])).toBe(0);
    let g = await glocken(); expect(g[0].titel).toBe("2 Tankbelege fehlen"); expect(g[0].text).not.toContain("3,00"); expect(g[0].g).toBeNull();
    await ruf("kraftstoff", "glocke_zurueckziehen", ["beleg-fehlt:b1"]); expect((await glocken())[0].titel).toBe("Tankbeleg fehlt");
    await ruf("kraftstoff", "glocke_zurueckziehen", ["beleg-fehlt:b4", "etwas:anderes"]); g = await glocken(); expect(g.map((x) => x.an)).toEqual([`ma:${MA[1]}`]);
  });
  it("der Mitarbeiter reicht selbst nach : seine Glocke wird kürzer ; das Ding eines anderen rührt er nicht an", async () => {
    const eins = (i, wer) => ({ ding: `m${i}`, an: `ma:${KONTEN[wer].maId}`, text: `${i},00 €`, glocke: `beleg-fehlt:m${i}` });
    await erinnern("chefin", [eins(1, "ma"), eins(2, "ma"), eins(3, "ma2")]); await ruf("ma", "glocke_zurueckziehen", ["beleg-fehlt:m1", "beleg-fehlt:m3"]);
    expect((await glocken()).map((x) => [x.an, x.titel])).toEqual([["ma:anna-a", "Tankbeleg fehlt"], ["ma:bernd-b", "Tankbeleg fehlt"]]);
    await ruf("ma", "glocke_zurueckziehen", ["beleg-fehlt:m2"]); expect((await glocken()).map((x) => x.an)).toEqual(["ma:bernd-b"]);
  });
  it("Person ohne Konto : die Verwaltung bekommt sie, die Antwort sagt es ; niemand da : kein Eintrag, der Grund steht dabei", async () => {
    const r = await erinnern("chefin", [{ ding: "o1", an: "ma:gibt-es-nicht", text: "5,00 €" }, ding(1, MA[0])]);
    expect(r).toMatchObject({ erinnert: ["b1", "o1"], ohne_konto: ["ma:gibt-es-nicht"] });
    const n = await erinnern("chefin", [{ ding: "o2", an: `konto:${randomUUID()}`, text: "x" }]); expect(n).toMatchObject({ personen: 0, erinnert: [], nicht: [["o2", "kein_empfaenger", null, null]] }); expect(await lesen("chefin", ["o2"])).toEqual([]);
  });
  it("Rechte : nur das aktive Büro ; Tabelle und Hilfen zu ; schlechte Eingaben werden abgewiesen und schreiben nichts", async () => {
    for (const wer of ["ma", "inaktiv", "ohne", "anon"]) for (const f of [() => erinnern(wer, FUENF), () => lesen(wer, ["b1"]), () => ruf(wer, "zwilling_erinnern_zurueck_1224", randomUUID())]) expect(await code(f()), wer).toMatch(/^(42501|28000)$/);
    expect(await code(als(W, "chefin", () => W.query("select * from public.zwilling_erinnert_1224")))).toBe("42501");
    for (const f of ["zwilling_erinnert_erledigt_1224(text[])", "zwilling_erinnern_antwort_1224(uuid,jsonb)", "zwilling_erinnern_konto_1224()"]) expect((await q(`select has_function_privilege('authenticated', 'public.${f}', 'execute') x`))[0].x).toBe(false);
    for (const [d, o] of [[[]], [[{ ding: "x", an: "ma:*" }]], [[{ ding: "", an: `ma:${MA[0]}` }]], [FUENF, { m: { ...M, typ: "erfunden_x" } }], [FUENF, { m: { ...M, titel: "" } }], [FUENF, { u: "Nicht Gut" }]]) expect(await code(erinnern("chefin", d, o))).toBe("22023");
    const a = await erinnern("chefin", FUENF); expect(await code(erinnern("kraftstoff", FUENF, { lauf: a.lauf }))).toBe("42501"); expect((await glocken()).length).toBe(2);
  });
  it("Pose zweimal, zurück, wieder : glocke_zurueckziehen ist danach wörtlich die alte ; mit Einträgen bleibt die Tabelle", async () => {
    const def = async () => (await q("select replace(pg_get_functiondef('public.glocke_zurueckziehen(text[])'::regprocedure), e'\\r', '') d"))[0].d, neu = await def();
    await W.exec(MIG); expect(await def()).toBe(neu); await erinnern("chefin", FUENF); await W.exec(INV); const alt = await def();
    expect(alt).not.toContain("erinnert_erledigt"); expect(neu.replace(/.*zwilling_erinnert_erledigt_1224.*\n/, "")).toBe(alt); expect((await q("select count(*)::int n from public.zwilling_erinnert_1224"))[0].n).toBe(5);
    await W.exec(alt.replace(/\n/g, "\r\n")); await W.exec(MIG); expect(await def()).toBe(neu); expect(await lesen("chefin", ["b1"])).toHaveLength(1);
  });
});
