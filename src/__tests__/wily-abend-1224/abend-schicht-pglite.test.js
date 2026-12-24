// MA-1 · 24.12.2026 — « Sag mir jeden Abend, wo ich morgen arbeite » : la cloche dit la Schicht de demain, seulement ce qui a été envoyé (20261224009400). Personnes et lieux inventés.
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

const M = "20261224009400_wily_abend_schicht_1224.sql", lies = (p) => fs.readFileSync(new URL(`../../../supabase/${p}`, import.meta.url), "utf8");
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const TAG = "28.12-03.01.27", MO = "2026-12-27T23:00:00.000Z", kv = (k, v) => q("insert into public.app_state(key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const woche = ({ status = "", am = null, id = "anna-a", name = "Anna Arndt", treff = "Nordtor", ersatz = "" } = {}) => {
  const d = Array.from({ length: 7 }, () => ["", "", "", "", "", "", "", "", ""]); d[1] = ["07:00-15:00", "", "", "", "", "", status, "", treff, "", "", "", "", "s1", "", null, am ? { am, von: "x" } : null];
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
  it("gesendet : Tag, Uhrzeit, Baustelle, Treffpunkt", async () => { expect(await sagt()).toMatchObject({ titel: "Morgen arbeitest du", text: "Dienstag, 29.12.2026: 07:00 bis 15:00 Uhr, Beispielhausen Bf. Treffpunkt: Nordtor.", weekTag: TAG }); });
  it("noch nicht gesendet : kein Wort über den Plan", async () => { await kv("state:wa", {}); const v = await sagt(); expect(v.text).toContain("noch kein Plan an dich gesendet"); expect(JSON.stringify(v)).not.toMatch(/Beispielhausen|07:00/); });
  it("nach dem Senden geändert : keine geratene Schicht", async () => { await kv(`plan:week:${TAG}`, woche({ am: "2026-12-24T12:00:00Z" })); const v = await sagt(); expect(v.titel).toBe("Dein Plan für morgen"); expect(v.text).not.toContain("Beispielhausen"); });
  it("gesendet über die Kennung statt den Namen", async () => { await kv("state:wa", { [`${TAG}#anna-a`]: { am: "2026-12-24T10:00:00Z", s: ["s1"] } }); expect((await sagt()).titel).toBe("Morgen arbeitest du"); });
  it("storniert, ersetzt, freier Tag : keine Schicht", async () => { for (const o of [{ status: "Storniert" }, { ersatz: "Ben Bauer" }]) { await kv(`plan:week:${TAG}`, woche(o)); expect((await sagt()).titel).toBe("Morgen hast du keine Schicht"); } await kv(`plan:week:${TAG}`, woche()); expect((await sagt("2026-12-30")).titel).toBe("Morgen hast du keine Schicht"); });
  it("gleicher Name, andere Person : nichts von ihr", async () => { await kv(`plan:week:${TAG}`, woche({ id: "anna-zwei" })); expect(JSON.stringify(await sagt())).not.toContain("Beispielhausen"); });
  it("Urlaub genehmigt : frei", async () => { await kv("state:antraege", [{ id: "u", typ: "urlaub", status: "genehmigt", maId: "anna-a", von: "2026-12-28", bis: "2026-12-30" }]); expect((await sagt()).titel).toBe("Morgen hast du frei"); });
});
describe("der Dauerauftrag", () => {
  const stellen = (id, satz) => q("insert into public.smart_dauerauftraege (profil, id, satz, rhythmus, stand, erstellt_am) values ($1, $2, $3, '{\"taeglich\": true, \"uhrzeit\": \"19:00\"}', 'aktiv', '2026-12-27T08:00:00Z') on conflict do nothing", [KONTEN.anna.sub, id, satz]);
  it("um 19 Uhr eine Glocke, nichts wartet auf ein Ja ; ein zweiter Lauf klingelt nicht noch einmal ; ein anderer Auftrag bleibt wie bisher", async () => {
    await q("insert into public.app_config(key, value) values ('read_from', '{}') on conflict do nothing"); await q("update public.app_config set value = value || '{\"smart.dauerauftrag_server\": \"ein\", \"josan:zwilling_eins_1223\": \"an\", \"smart.auftragsbuch_server\": \"ein\"}'::jsonb where key = 'read_from'");
    expect((await q("select public.smart_dauerauftrag_server_an() a, public.josan_handeln_voll_an() b"))[0]).toEqual({ a: true, b: true });
    await stellen("abend", "Wo arbeite ich morgen?"); await stellen("anders", "Was fehlt für meine Schicht?");
    await q("select public.smart_dauerauftraege_vorbereiten('2026-12-28T18:05:00Z')"); await q("select public.smart_dauerauftraege_vorbereiten('2026-12-28T18:20:00Z')");
    const g = await q("select typ, titel, text, ziel from public.notifications where empfaenger_id = $1 order by typ", [KONTEN.anna.sub]);
    expect(g.filter((x) => x.typ === "schicht_morgen_abend")).toEqual([{ typ: "schicht_morgen_abend", titel: "Morgen arbeitest du", text: "Dienstag, 29.12.2026: 07:00 bis 15:00 Uhr, Beispielhausen Bf. Treffpunkt: Nordtor.", ziel: { tab: "plan", weekTag: TAG } }]);
    expect((await q("select dauerauftrag_id from public.smart_vorbereitungen where profil = $1", [KONTEN.anna.sub])).map((x) => x.dauerauftrag_id)).toEqual(["anders"]);
  });
  it("die App darf die Funktionen nicht rufen ; der Rückweg räumt alles weg", async () => {
    expect((await q("select has_function_privilege('authenticated', 'public.josan_abend_schicht(uuid, date)', 'execute') a"))[0].a).toBe(false);
    for (let i = 0; i < 2; i += 1) await db.exec(lies(`rollback/${M.replace(".sql", "_inverse.sql")}`));
    expect(await q("select proname from pg_proc where proname like 'josan_abend%'")).toEqual([]); expect(await q("select tgname from pg_trigger where tgname = 'josan_abend_schicht'")).toEqual([]);
  });
});
