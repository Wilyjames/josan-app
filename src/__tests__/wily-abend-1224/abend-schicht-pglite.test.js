// MA-1 · 24.12.2026 — « Sag mir jeden Abend, wo ich morgen arbeite » : la cloche dit la Schicht de demain, seulement ce qui a été envoyé (20261224009400). Personnes et lieux inventés.
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

const M = "20261224009400_wily_abend_schicht_1224.sql", lies = (p) => fs.readFileSync(new URL(`../../../supabase/${p}`, import.meta.url), "utf8");
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const TAG = "28.12-03.01.27", MO = "2026-12-27T23:00:00.000Z", kv = (k, v) => q("insert into public.app_state(key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const woche = ({ status = "", am = null, id = "anna-a", name = "Anna Arndt", treff = "Nordtor", ersatz = "", uhr = "07:00-15:00", kopie = null, sid = "s1" } = {}) => {
  const d = Array.from({ length: 7 }, () => ["", "", "", "", "", "", "", "", ""]); d[1] = [uhr, "", "", "", "", "", status, "", treff, "", "", "", "", sid, "", null, am ? { am, von: "x" } : null, kopie ? { "anna arndt": { s: kopie.s || "s1", am: "2026-12-24T10:00:00Z", i: { z: [kopie.uhr, "", "", "", "", "", kopie.status || "", "", "Nordtor"], t: "Beispielhausen Bf", a: "", rn: "", r: [["", "Anna Arndt", "", "", ""]] } } } : null];
  const p = Array.from({ length: 7 }, () => ["", "", "", "", "", ""]); p[1] = ["100", name, ersatz, "", id, ersatz ? "ben-b" : ""];
  return { monday: MO, tag: TAG, blocks: [{ t: ["Beispielhausen Bf", "", "", "", "", "", ""], d, p: [p] }] };
};
const sagt = async (tag = "2026-12-29") => (await q("select public.josan_abend_schicht($1, $2::date) v", [KONTEN.anna.sub, tag]))[0].v;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [M] }); await db.exec("select set_config('josan.intern', 'on', false)");
  await db.exec(lies("migrations/" + M)); await db.exec(lies("migrations/" + M));
}, 900_000);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await kv(`plan:week:${TAG}`, woche()); await kv("state:wa", { [`${TAG}_anna arndt`]: "2026-12-24T10:00:00Z" }); await kv("state:antraege", []); });

describe("die Schicht von morgen, für die Glocke", () => {
  it("gesendet : Tag, Uhrzeit, Baustelle, Treffpunkt", async () => { expect(await sagt()).toMatchObject({ titel: "Am Dienstag arbeitest du", text: "Dienstag, 29.12.2026: 07:00 bis 15:00 Uhr, Beispielhausen Bf. Treffpunkt: Nordtor.", weekTag: TAG }); });
  it("noch nicht gesendet : kein Wort über den Plan", async () => { await kv("state:wa", {}); const v = await sagt(); expect(v.text).toContain("noch kein Plan an dich gesendet"); expect(JSON.stringify(v)).not.toMatch(/Beispielhausen|07:00/); });
  it("nach dem Senden geändert : keine geratene Schicht", async () => { await kv(`plan:week:${TAG}`, woche({ am: "2026-12-24T12:00:00Z" })); const v = await sagt(); expect(v.titel).toBe("Dein Plan für Dienstag"); expect(v.text).not.toContain("Beispielhausen"); });
  it("um 18:30 geändert, nicht neu gesendet : was er bekommen hat ; neu gesendet : das Neue", async () => {
    await kv(`plan:week:${TAG}`, woche({ uhr: "10:00-18:00", am: "2026-12-28T17:30:00Z", kopie: { uhr: "07:00-15:00" } })); let v = await sagt(); expect(v).toMatchObject({ titel: "Am Dienstag arbeitest du", block: 0, tag: 1, weekTag: TAG }); expect(v.text).toContain("07:00 bis 15:00"); expect(v.text).not.toContain("10:00");
    await kv(`plan:week:${TAG}`, woche({ uhr: "10:00-18:00", am: "2026-12-28T17:30:00Z", kopie: { uhr: "10:00-18:00" } })); expect((await sagt()).text).toContain("10:00 bis 18:00");
  });
  it("nach dem Senden abgesagt, herausgenommen oder dazugekommen : nie eine falsche Schicht, nie ein falsches Frei", async () => {
    for (const o of [{ status: "Storniert", kopie: { uhr: "07:00-15:00" } }, { id: "ben-b", name: "Ben Bauer", kopie: { uhr: "07:00-15:00" } }, { kopie: { uhr: "07:00-15:00", status: "Storniert" } }]) { await kv(`plan:week:${TAG}`, woche(o)); const v = await sagt(); expect(v.titel).toBe("Dein Plan für Dienstag"); expect(v.text).toContain("steht in der App"); }
    await kv(`plan:week:${TAG}`, woche({ status: "Storniert", kopie: { uhr: "07:00-15:00", status: "Storniert" } })); expect((await sagt()).titel).toBe("Am Dienstag hast du keine Schicht");
    const w = woche({}); w.blocks.push(woche({ sid: "s2", kopie: { s: "s2", uhr: "20:00-04:00" } }).blocks[0]); await kv(`plan:week:${TAG}`, w); const v = await sagt(); expect(v.text).toContain("20:00 bis 04:00"); expect(v.text).not.toContain("07:00"); expect(v).toMatchObject({ block: 1, tag: 1 });
  });
  it("Profil ohne Namen : das Büro hat ihn im Plan ; frei bleibt frei, die Schicht bleibt die Schicht", async () => {
    await q("update public.profiles set name = null where id = $1", [KONTEN.anna.sub]); await q("update public.mitarbeiter set deleted_at = now() where source_key = 'anna-a'"); await kv(`plan:week:${TAG}`, woche({ treff: "Treffpunkt Beispielhausen Bf", kopie: null }));
    try { expect(await sagt()).toMatchObject({ titel: "Am Dienstag arbeitest du", text: "Dienstag, 29.12.2026: 07:00 bis 15:00 Uhr, Beispielhausen Bf." }); expect((await sagt("2026-12-30")).titel).toBe("Am Mittwoch hast du keine Schicht"); }
    finally { await q("update public.profiles set name = 'Anna Arndt' where id = $1", [KONTEN.anna.sub]); await q("update public.mitarbeiter set deleted_at = null where source_key = 'anna-a'"); }
  });
  it("gesendet über die Kennung statt den Namen", async () => { await kv("state:wa", { [`${TAG}#anna-a`]: { am: "2026-12-24T10:00:00Z", s: ["s1"] } }); expect((await sagt()).titel).toBe("Am Dienstag arbeitest du"); });
  it("storniert, ersetzt, freier Tag : keine Schicht", async () => { for (const o of [{ status: "Storniert" }, { ersatz: "Ben Bauer" }]) { await kv(`plan:week:${TAG}`, woche(o)); expect((await sagt()).titel).toBe("Am Dienstag hast du keine Schicht"); } await kv(`plan:week:${TAG}`, woche()); expect((await sagt("2026-12-30")).titel).toBe("Am Mittwoch hast du keine Schicht"); });
  it("gleicher Name, andere Person : nichts von ihr", async () => { await kv(`plan:week:${TAG}`, woche({ id: "anna-zwei" })); expect(JSON.stringify(await sagt())).not.toContain("Beispielhausen"); });
  it("Urlaub genehmigt : frei", async () => { await kv("state:antraege", [{ id: "u", typ: "urlaub", status: "genehmigt", maId: "anna-a", von: "2026-12-28", bis: "2026-12-30" }]); expect((await sagt()).titel).toBe("Am Dienstag hast du frei"); });
});
describe("der Dauerauftrag", () => {
  const stellen = (id, satz) => q("insert into public.smart_dauerauftraege (profil, id, satz, rhythmus, stand, erstellt_am) values ($1, $2, $3, '{\"taeglich\": true, \"uhrzeit\": \"19:00\"}', 'aktiv', '2026-12-27T08:00:00Z') on conflict do nothing", [KONTEN.anna.sub, id, satz]);
  it("um 19 Uhr eine Glocke, nichts wartet auf ein Ja ; ein zweiter Lauf klingelt nicht noch einmal ; ein anderer Auftrag bleibt wie bisher", async () => {
    await q("insert into public.app_config(key, value) values ('read_from', '{}') on conflict do nothing"); await q("update public.app_config set value = value || '{\"smart.dauerauftrag_server\": \"ein\", \"josan:zwilling_eins_1223\": \"an\", \"smart.auftragsbuch_server\": \"ein\"}'::jsonb where key = 'read_from'");
    expect((await q("select public.smart_dauerauftrag_server_an() a, public.josan_handeln_voll_an() b"))[0]).toEqual({ a: true, b: true });
    await stellen("abend", "Wo arbeite ich morgen?"); await stellen("anders", "Was fehlt für meine Schicht?");
    await q("select public.smart_dauerauftraege_vorbereiten('2026-12-28T18:05:00Z')"); await q("select public.smart_dauerauftraege_vorbereiten('2026-12-28T18:20:00Z')");
    const g = await q("select typ, titel, text, ziel from public.notifications where empfaenger_id = $1 order by typ", [KONTEN.anna.sub]);
    expect(g.filter((x) => x.typ === "schicht_morgen_abend")).toEqual([{ typ: "schicht_morgen_abend", titel: "Am Dienstag arbeitest du", text: "Dienstag, 29.12.2026: 07:00 bis 15:00 Uhr, Beispielhausen Bf. Treffpunkt: Nordtor.", ziel: { tab: "plan", weekTag: TAG, block: 0, tag: 1 } }]);
    await q("select public.smart_dauerauftraege_vorbereiten('2026-12-29T18:05:00Z')");
    expect(await q("select titel from public.notifications where empfaenger_id = $1 and typ = 'schicht_morgen_abend' and zurueckgezogen_am is null", [KONTEN.anna.sub])).toEqual([{ titel: "Am Mittwoch hast du keine Schicht" }]);
    expect((await q("select distinct dauerauftrag_id from public.smart_vorbereitungen where profil = $1", [KONTEN.anna.sub])).map((x) => x.dauerauftrag_id)).toEqual(["anders"]);
  });
  it("die App darf die Funktionen nicht rufen ; der Rückweg räumt alles weg", async () => {
    expect((await q("select has_function_privilege('authenticated', 'public.josan_abend_schicht(uuid, date)', 'execute') a"))[0].a).toBe(false);
    for (let i = 0; i < 2; i += 1) await db.exec(lies(`rollback/${M.replace(".sql", "_inverse.sql")}`));
    expect(await q("select proname from pg_proc where proname like 'josan_abend%'")).toEqual([]); expect(await q("select tgname from pg_trigger where tgname = 'josan_abend_schicht'")).toEqual([]);
  });
});
