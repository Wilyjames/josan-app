// ============================================================
//  20261223679000 · « DER TAG IST VORBEI », Nachholen (PGlite, ganzer Baum der Migrationen). ERFUNDENE DATEN.
//  Die Welt trägt zuerst die ERSTE Fassung von 677000 (fa48b641132 : ohne den Blick in den Plan) ; sie schließt zu viel. Dann :
//   ① die Zählung aus dem Kopf sagt, welche Fassung liegt und wie viele Fälle aufgehen ; ② genau diese gehen auf, wie vor der Nacht ; ③ zweimal gleich, und die
//   nächste Nacht schließt sie nicht wieder ; ④ lag schon die letzte Fassung : keine Zeile bewegt sich ; ⑤ Rechte, Umkehr.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { entscheidungId } from "../../lib/entscheidungen.js";
import { pflichtId, PFLICHT_ART } from "../../lib/pflichten/registre.js";

const N = "20261223679000_zwilling_tag_vorbei_nachholen_1224", J = JSON.stringify, SATZ = "Der Tag ist vorbei";
const lies = (p) => fs.readFileSync(p, "utf8");
const NEU = lies(`supabase/migrations/${N}.sql`), ZURUECK = lies(`supabase/rollback/${N}_inverse.sql`), LETZTE = lies("supabase/migrations/20261223677000_zwilling_tag_vorbei_1224.sql");
const ZAEHLEN = NEU.split("-- ZAEHLEN-ANFANG\n")[1].split("-- ZAEHLEN-ENDE")[0].replace(/^-- /gm, "");
// die erste Fassung : die letzte ohne ihre eine Zeile über den Plan
const PLANZEILE = "       and not (z.regel = 'pflicht_vor_einsatz' and public.zwilling_pflicht_noch_im_plan(z.id, (p_jetzt at time zone 'Europe/Berlin')::date))\n";
const schliessen = (s) => s.slice(s.indexOf("create or replace function public.zwilling_tag_vorbei_schliessen"), s.indexOf("$$;", s.indexOf("create or replace function public.zwilling_tag_vorbei_schliessen")) + 3);
const ERSTE = schliessen(LETZTE).replace(PLANZEILE, "") + "\ndrop function if exists public.zwilling_pflicht_noch_im_plan(text, date);";
const konto = (d) => KONTEN.find((k) => k.drole === d).id;
const tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const pflicht = (ma) => `kompass:${entscheidungId("pflicht_vor_einsatz", pflichtId(PFLICHT_ART.DOKUMENT, { art: "person", id: ma }, "t-arzt"))}`.toLowerCase();

// Person, erster Tag, geht wieder auf ?, { mehr }
const FAELLE = [
  ["P-Heute", -1, true], ["p-spaeter", -3, true], ["p-ersatz", -1, true],
  ["p-ohne-plan", -1, false], ["p-gestern", -2, false], ["p-storno", -1, false], ["p-ausfall", -1, false], ["p-woche-weg", -1, false],
  // schon vorher zu, von einem Menschen oder von der App : noch im Plan, aber ohne die Spur der Nacht
  ["p-mensch", -1, false, { offen: false, ende: "geschlossen" }], ["p-app", -1, false, { offen: false, ende: "nicht_mehr_gemeldet" }],
  ["p-morgen", 1, false], ["p-schutz", -1, false, { geschuetzt: true }],
];
const PLAN = [["P-Heute", 0], ["p-spaeter", 6], ["p-ersatz", 1, "geplant", false, true], ["p-gestern", -1], ["p-storno", 2, "storniert"], ["p-ausfall", 2, "ausfall_bezahlt"], ["p-woche-weg", 2, "geplant", true], ["p-mensch", 2], ["p-app", 2], ["p-morgen", 1], ["p-schutz", 1]];
const AUF = FAELLE.filter((f) => f[2]).map((f) => pflicht(f[0])).sort();
const AUTO = "ereignis:planaenderung:projekt:alt";   // eine andere Regel, von derselben Nacht geschlossen : bleibt zu
let db, vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const alle = () => q("select * from public.zwilling_fakten order by id");
const nacht = async () => (await q("select public.zwilling_tag_vorbei_schliessen(now()) r"))[0].r;
const koerper = async () => q("select proname, prosrc, proacl::text a, prosecdef, proconfig::text c from pg_proc where proname in ('zwilling_tag_vorbei_schliessen', 'zwilling_fakt_letzter_tag', 'zwilling_pflicht_noch_im_plan') order by proname");
const zaehlen = async () => { const z = (await q(ZAEHLEN))[0]; return [z.letzte_fassung_liegt, Number(z.geschlossen_durch_die_nacht), Number(z.wird_geoeffnet)]; };
const nurIn = async (fn) => { await db.exec("begin"); try { await fn(); } finally { await db.exec("rollback"); } };

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db;
  await db.exec("set session_replication_role = replica"); await q("delete from public.zwilling_fakten");
  const rein = (id, regel, daten, frist, x = {}) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, schwere, inhaber, melder, geschuetzt, offen, geschlossen_am, ende)
    values ($1, split_part($1, ':', 1), $2, $2, 'Bank', $3, $4, 'rot', '{verwaltung}', $5, $6, $7, $8, $9)`, [id, regel, J(daten), frist, [konto("teamleiter")], !!x.geschuetzt, x.offen !== false, x.offen === false ? "2026-12-20T10:00:00Z" : null, x.ende || null]);
  for (const [ma, t, , x] of FAELLE) await rein(pflicht(ma), "pflicht_vor_einsatz", { tag: tag(t), baustelle: "Nord" }, tag(30), x);
  await rein(AUTO, "planaenderung", {}, tag(-21));
  await q("delete from public.schicht_zeilen"); await q("delete from public.schichten");
  for (const [ma, t, status = "geplant", weg, ersatz] of PLAN) {
    const w = (await q("insert into public.plan_wochen (tag, monday, deleted_at) values ($1, $2, $3) returning id", [`bank-${ma}-${t}`, tag(t), weg ? new Date().toISOString() : null]))[0].id;
    const s = (await q("insert into public.schichten (woche_id, datum, status, block_index, wochentag, baustelle_id) values ($1, $2, $3, 0, 0, gen_random_uuid()) returning id", [w, tag(t), status]))[0].id;
    await q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, ${ersatz ? "abgerechnet_kv_id" : "gemeldet_kv_id"}) values ($1, 0, $2)`, [s, ma]);
  }
  await db.exec("set session_replication_role = origin");
  await q("update public.app_config set value = value || '{\"zwilling:selbst_aufraeumen_1223\":\"an\"}' where key = 'read_from'");
  vorher = await alle();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("« Der Tag ist vorbei » : was die erste Fassung zu viel geschlossen hat, geht wieder auf", () => {
  it("④ lag schon die letzte Fassung : dieselben Funktionen, dieselben Rechte, keine Zeile bewegt sich", async () => {
    await nurIn(async () => {
      await db.exec(LETZTE); const k = await koerper(); await nacht(); const nach = await alle();
      expect(nach.filter((x) => AUF.includes(x.id)).every((x) => x.offen)).toBe(true); expect(await zaehlen()).toEqual([true, 5, 0]);
      await db.exec(NEU); expect(await alle()).toEqual(nach); expect(await koerper()).toEqual(k);
    });
  });
  it("①②③⑤ die erste Fassung schließt zu viel ; genau diese gehen auf, wie vor der Nacht ; zweimal gleich ; die nächste Nacht lässt sie offen", async () => {
    expect(schliessen(LETZTE).split(PLANZEILE).length).toBe(2);
    await nurIn(async () => { await db.exec(LETZTE); const ziel = await koerper();
      await db.exec(ERSTE); expect((await koerper()).length).toBe(2);
      expect((await nacht()).geschlossen).toEqual({ pflicht_vor_einsatz: 8, planaenderung: 1 }); const zu = await alle();
      expect(await zaehlen()).toEqual([false, 8, 3]); expect(await alle()).toEqual(zu);
      const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n, g = await glocken();
      await db.exec(NEU); const nach = await alle(); expect(await koerper()).toEqual(ziel); expect(await glocken()).toBe(g);
      const kern = ({ katalog_id: _k, ...z }) => z;   // 20261224014800 : wieder offen = die Katalogzeile wird gefunden
      for (const x of nach) expect(kern(x), x.id).toEqual(kern((AUF.includes(x.id) ? vorher : zu).find((y) => y.id === x.id)));
      expect(nach.filter((x) => AUF.includes(x.id)).length).toBe(3); expect(nach.find((x) => x.id === AUTO).daten.abschluss).toBe(SATZ);
      expect(await zaehlen()).toEqual([true, 5, 0]);
      await db.exec(NEU); expect(await alle()).toEqual(nach); expect((await nacht()).geschlossen).toEqual({}); expect(await alle()).toEqual(nach);
      await db.exec(ZURUECK); expect(await alle()).toEqual(nach); expect(await koerper()).toEqual(ziel);
      for (const r of ["anon", "authenticated"]) for (const f of ["zwilling_tag_vorbei_schliessen(timestamptz)", "zwilling_pflicht_noch_im_plan(text,date)", "zwilling_fakt_letzter_tag(text,text,jsonb,date)"]) expect((await q("select has_function_privilege($1, 'public.' || $2, 'execute') r", [r, f]))[0].r, r + f).toBe(false);
    });
  });
});
