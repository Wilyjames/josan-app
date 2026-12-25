// ============================================================
//  ZWILLING-SMART-3 (24.12.2026) · 20261224008800_zwilling_nacht_teilen_1224 (PGlite, arbre entier, monde de banc, DONNÉES INVENTÉES).
//   ① clés : les deux « an », sinon la lecture rend { an: false } et l'écriture ne garde rien ;
//   ② droits : qui voit le Wochenplan (ansicht.plan) lit et écrit ; les autres, l'anonyme, un inconnu : refus ; la table est fermée ;
//   ③ rien de libre n'entre : ni nom, ni phrase, ni champ inconnu ; un jour passé est refusé ; les jours passés sont retirés ;
//   ④ rejouable ; l'inverse retire tout et se rejoue.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224008800_zwilling_nacht_teilen_1224", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
const FREMD = "00000000-0000-4000-8000-00000000dead";
let db, morgen, heute, gestern;
const q = async (s, p) => (await db.query(s, p)).rows;
const sitzung = (cl) => q("select set_config('request.jwt.claims', $1, false)", [cl ? JSON.stringify(cl) : ""]);
const als = async (drole, f) => { const k = KONTEN.find((x) => x.drole === drole); await sitzung(k ? { sub: k.id, role: "authenticated" } : drole === "fremd" ? { sub: FREMD, role: "authenticated" } : null); await db.exec(k || drole === "fremd" ? "set role authenticated" : "set role anon"); try { return await f(); } finally { await db.exec("reset role"); await sitzung(null); } };
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const lesen = async (tag) => (await q("select public.zwilling_nacht_probe_lesen($1::date) r", [tag]))[0].r;
const schreiben = async (tag, merk) => (await q("select public.zwilling_nacht_probe_schreiben($1::date, $2::jsonb) r", [tag, JSON.stringify(merk)]))[0].r;
const fehler = async (f) => { try { await f(); return null; } catch (e) { return String(e.code || e.message); } };
const merk = (tag, mehr = {}) => ({ tag, zahl: { bereit: 4, hand: 1, teil: 0, ohne: 0, ruhig: 8 }, geprueft: { person: 8, fahrzeug: 3, haus: 2 },
  plaene: [{ art: "person", id: "1x9k2a", zustand: "bereit", plan: "zz81" }, { art: "haus", id: "q7", zustand: "hand", plan: "" }], ...mehr });

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  [{ heute, morgen, gestern }] = await q("select (now() at time zone 'Europe/Berlin')::date::text heute, ((now() at time zone 'Europe/Berlin')::date + 1)::text morgen, ((now() at time zone 'Europe/Berlin')::date - 1)::text gestern");
  if (!(await q("select to_regclass('public.zwilling_nacht_probe') t"))[0].t) await db.exec(MIG);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224008800 · le partage de la répétition", () => {
  it("① clés éteintes : la lecture rend { an: false }, l'écriture ne garde rien", async () => {
    await karte({ "zwilling:nacht_probe_1224": "aus", "zwilling:nacht_teilen_1224": "aus" });
    expect(await als("einsatzleiter", () => lesen(morgen))).toEqual({ an: false });
    expect(await als("einsatzleiter", () => schreiben(morgen, merk(morgen)))).toEqual({ an: false, gespeichert: false });
    await karte({ "zwilling:nacht_probe_1224": "aus", "zwilling:nacht_teilen_1224": "an" });
    expect(await als("einsatzleiter", () => lesen(morgen))).toEqual({ an: false });
    await karte({ "zwilling:nacht_probe_1224": "an", "zwilling:nacht_teilen_1224": "aus" });
    expect(await als("einsatzleiter", () => lesen(morgen))).toEqual({ an: false });
    expect((await q("select count(*)::int n from public.zwilling_nacht_probe"))[0].n).toBe(0);
  });
  it("② qui voit le Wochenplan écrit, un autre le lit ; les autres sont refusés ; la table est fermée", async () => {
    await karte({ "zwilling:nacht_probe_1224": "an", "zwilling:nacht_teilen_1224": "an" });
    expect(await als("einsatzleiter", () => lesen(morgen))).toEqual({ an: true, tag: morgen, merk: null });
    expect(await als("einsatzleiter", () => schreiben(morgen, merk(morgen)))).toEqual({ an: true, gespeichert: true, tag: morgen });
    const r = await als("chefin", () => lesen(morgen));
    expect(r.an).toBe(true); expect(r.merk.zahl).toEqual({ bereit: 4, hand: 1, teil: 0, ohne: 0, ruhig: 8 }); expect(r.merk.plaene.length).toBe(2); expect(typeof r.gerechnet_am).toBe("string");
    const darf = {};
    for (const k of KONTEN) darf[k.drole] = (await als(k.drole, async () => (await q("select public.hat_recht('ansicht.plan') d"))[0].d)) === true;
    expect(darf.einsatzleiter).toBe(true); expect(Object.values(darf).some((d) => !d)).toBe(true);
    for (const k of KONTEN) {
      const f = await fehler(() => als(k.drole, () => lesen(morgen))), g = await fehler(() => als(k.drole, () => schreiben(morgen, merk(morgen))));
      expect([k.drole, f, g]).toEqual([k.drole, darf[k.drole] ? null : "42501", darf[k.drole] ? null : "42501"]);
    }
    expect(await fehler(() => als("fremd", () => lesen(morgen)))).toBe("42501"); expect(await fehler(() => als("anonym", () => lesen(morgen)))).not.toBe(null);
    expect(await fehler(() => als("einsatzleiter", () => q("select * from public.zwilling_nacht_probe")))).toBe("42501");
    expect(await fehler(() => als("einsatzleiter", () => q("insert into public.zwilling_nacht_probe (tag, merk) values (current_date + 9, '{}')")))).toBe("42501");
  });
  it("③ rien de libre n'entre ; un jour passé est refusé ; les jours passés sont retirés", async () => {
    const schmutz = merk(morgen, { satz: "GEHEIM Alba", name: "GEHEIM", plaene: [{ art: "person", id: "1x9k2a", zustand: "bereit", plan: "zz81", name: "GEHEIM", option: { titel: "GEHEIM" } },
      { art: "person", id: "Alba Testmann", zustand: "bereit", plan: "x" }, { art: "geld", id: "a", zustand: "bereit", plan: "" }, { art: "person", id: "b", zustand: "erfunden", plan: "" }, "GEHEIM"] });
    await als("einsatzleiter", () => schreiben(morgen, schmutz));
    const [{ merk: m }] = await q("select merk from public.zwilling_nacht_probe where tag = $1::date", [morgen]);
    expect(JSON.stringify(m)).not.toMatch(/GEHEIM|Alba/); expect(Object.keys(m).sort()).toEqual(["geprueft", "heute", "plaene", "tag", "v", "zahl"]);
    expect(m.plaene).toEqual([{ art: "person", id: "1x9k2a", zustand: "bereit", plan: "zz81" }]); expect(m.heute).toBe(heute);
    expect(await fehler(() => als("einsatzleiter", () => schreiben(gestern, merk(gestern))))).toBe("22023");
    expect(await fehler(() => als("einsatzleiter", () => schreiben(morgen, merk(heute))))).toBe("22023");            // le jour du résultat n'est pas celui de la ligne
    expect(await fehler(() => als("einsatzleiter", () => schreiben(morgen, { tag: morgen, zahl: [], plaene: [] })))).toBe("22023");
    expect(await fehler(() => als("einsatzleiter", () => schreiben(morgen, [])))).toBe("22023");
    await q("insert into public.zwilling_nacht_probe (tag, merk) values ($1::date, '{}'::jsonb)", [gestern]);
    await als("einsatzleiter", () => schreiben(heute, merk(heute)));
    expect((await q("select tag::text t from public.zwilling_nacht_probe order by tag")).map((x) => x.t)).toEqual([heute, morgen]);
  });
  it("④ rejouable ; l'inverse retire tout, deux fois de suite ; puis la migration se repose", async () => {
    await db.exec(MIG); expect((await q("select count(*)::int n from public.zwilling_nacht_probe"))[0].n).toBe(2);
    const def = (await q("select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig::text c from pg_proc p where p.proname in ('zwilling_nacht_probe_lesen','zwilling_nacht_probe_schreiben','zwilling_nacht_teilen_an') order by 1"));
    expect(def.map((x) => x.s)).toEqual(["zwilling_nacht_probe_lesen(date)", "zwilling_nacht_probe_schreiben(date,jsonb)", "zwilling_nacht_teilen_an()"]);
    expect(def.every((x) => x.d === true && /search_path=/.test(x.c) && !/search_path=.*public/.test(x.c))).toBe(true);   // SECURITY DEFINER, chemin de recherche vide
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_nacht_probe'")).map((x) => x.klasse)).toEqual(["system"]);
    await db.exec(INV); await db.exec(INV);
    expect((await q("select count(*)::int n from public.tabellen_klassen where tabelle = 'zwilling_nacht_probe'"))[0].n).toBe(0);
    expect((await q("select to_regclass('public.zwilling_nacht_probe') t, (select count(*)::int from pg_proc where proname in ('zwilling_nacht_probe_lesen','zwilling_nacht_probe_schreiben','zwilling_nacht_teilen_an')) n"))[0]).toEqual({ t: null, n: 0 });
    await db.exec(MIG); expect(await als("einsatzleiter", () => lesen(morgen))).toEqual({ an: true, tag: morgen, merk: null });
  });
});
