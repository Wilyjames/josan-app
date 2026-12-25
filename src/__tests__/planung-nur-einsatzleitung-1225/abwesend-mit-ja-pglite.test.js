// Z4 · 25.12.2026 — 20261224021000 (PGlite, alle Migrationen) : der Server hebt keine Zusage mehr still auf ; eigens auf 4 gestellt tut er es ; Schlüssel aus : wie gestern ; Grenze 1 → 4 ; Inverse und noch einmal. ERFUNDENE DATEN.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, hilfen, lies } from "../c2-stufe4-1223/_welt.js";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js";
import { weekEinsaetzeOhnePaie, schnappschuss, fingerprint, sKey } from "../../lib/schichtKern.js";
import { FUND_NEU_LESEN } from "../../lib/vernetzung/plafonds1223.js";

const F = "20261224021000_abwesend_mit_ja_1225", HIN = lies(`supabase/migrations/${F}.sql`), ZURUECK = lies(`supabase/rollback/${F}_inverse.sql`), A = "D1.app.abwesenheitAbgleich", K = "planung:nur_einsatzleitung_1225", JETZT = "2027-03-09T09:00:00Z", D = 3;
let db, h, nr = 0;
/** Eine neue Woche, eine bestätigte Schicht, am selben Tag Urlaub → [Zusage nach dem Durchgang, Lauf, Fälle]. */
const lauf = async () => {
  const o = 7 * nr++, dd = (x) => new Date(Date.UTC(2027, 2, 8 + o + x)).toISOString().slice(0, 10), z = (x) => `${dd(x).slice(8)}.${dd(x).slice(5, 7)}`, TAG = `${z(0)}-${z(6)}.27`, name = "Probe Eins", id = "p-1";
  const b = emptyBlock(), leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }; b.titles[D] = "Probe Nord"; Object.assign(b.days[D], { uhrzeit: "07:00-15:00", kunde: "K", tp: "Tor" });
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, t) => (t === D ? { ...leer, funktion: "100 SI", gemeldet: name, maId: id } : leer)) }];
  const w = unpackWeek(JSON.parse(JSON.stringify(packWeek({ tag: TAG, monday: new Date(Date.UTC(2027, 2, 8 + o)).toISOString(), blocks: [b] })))), e = weekEinsaetzeOhnePaie(w)[0], snap = schnappschuss(e, w.monday), ts = "2027-03-01T08:00:00.000Z", wk = `${TAG}_${id}`;
  await h.server();
  for (const [key, wert] of [["plan:week:" + TAG, packWeek(w)], ["state:antraege", [{ id: "an1", typ: "urlaub", art: "Urlaub", status: "genehmigt", name, maId: id, von: dd(D), bis: dd(D) }]], ["state:verf", {}], ["state:durchfuehrung", {}], ["state:planungsfaelle", []],
    ["state:conf2", { [wk]: { name, ts, schichten: { [sKey(e)]: { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap } } } }]]) await h.kvSetzen(key, wert);
  await h.als("master"); await h.q("select public.plan_woche_schreiben($1, $2::jsonb, null)", [TAG, JSON.stringify(packWeek(w))]); await h.server();
  const r = (await h.q("select public.abwesenheit_abgleich_ticken($1::timestamptz) r", [JETZT]))[0].r;
  return [(await h.kv("state:conf2"))[wk].schichten[sKey(e)].st, r.lauf, (await h.kv("state:planungsfaelle")).length];
};
const deckel = async () => (await h.q("select deckel from public.zwilling_ablauf_deckel where ablauf_id = $1", [A]))[0]?.deckel ?? null, stufe = async () => (await h.q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [A]))[0]?.stufe ?? null;
const stellen = (s) => (s == null ? h.q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [A]) : h.q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [A, s]));
const rechte = () => h.q("select p.proname, p.prosecdef, p.proconfig::text cfg, (select array_agg(a::text order by a::text) from unnest(p.proacl) a) acl from pg_proc p where p.proname in ('abwesenheit_abgleich_ticken', 'zwilling_fund_neu_gesten') order by 1");
const corps = async () => (await h.q("select md5(prosrc) m from pg_proc where proname = 'abwesenheit_abgleich_ticken'"))[0].m;

beforeAll(async () => {
  db = await welt(); h = hilfen(db); await h.server();
  await h.schalter({ "abwesenheit:abgleich_server_1223": "an", "ma:homonym_kein_namensrueckfall": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:auto_max_1217": "an", "zwilling:autopilot_1214": "an", "zwilling:regler_1213": "an", [K]: "an" });
  await h.q("insert into public.mitarbeiter (name, source_key, aktiv) values ('Probe Eins', 'p-1', true)"); await db.exec(ZURUECK);
  await h.q("insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values ($1, 1, 'plan') on conflict (ablauf_id) do update set deckel = 1", [A]); await stellen(1);
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe(F, () => {
  it("vorher : der Server hebt die Zusage still auf ; danach fragt er nur, und nichts ist geschrieben", async () => {
    const vor = await corps(), r = await rechte(); const [st, l, n] = await lauf(); expect([l, n]).toEqual(["gelaufen", 1]); expect(st).not.toBe("bestaetigt");
    for (let i = 0; i < 2; i += 1) await db.exec(HIN); expect(await deckel()).toBe(4); expect(await stufe()).toBe(3); expect(await rechte()).toEqual(r); expect(await corps()).not.toBe(vor);
    expect(await lauf()).toEqual(["bestaetigt", "frage", 0]); await stellen(null); expect(await lauf()).toEqual(["bestaetigt", "frage", 0]);
    expect((await h.q("select public.zwilling_fund_neu_gesten() l"))[0].l).toEqual(Object.keys(FUND_NEU_LESEN));
  });
  it("eigens auf 4 gestellt : er hebt sie auf, wie gestern ; Schlüssel aus : ebenso", async () => {
    await stellen(4); expect(await stufe()).toBe(4); expect((await lauf()).slice(1)).toEqual(["gelaufen", 1]); await stellen(null);
    await h.schalter({ [K]: "aus" }); expect((await lauf()).slice(1)).toEqual(["gelaufen", 1]); await h.schalter({ [K]: "an" }); expect((await lauf())[1]).toBe("frage");
  });
  it("zurück : wie vorher, auch Grenze und Stufe ; zweimal ist wie einmal ; noch einmal hin ; eine eigene Stufe über der alten Grenze bleibt", async () => {
    for (let i = 0; i < 2; i += 1) await db.exec(ZURUECK); expect(await deckel()).toBe(1); expect((await lauf()).slice(1)).toEqual(["gelaufen", 1]);
    await stellen(0); await db.exec(HIN); expect(await stufe()).toBe(0); expect(await deckel()).toBe(4); expect((await lauf())[1]).toBe("frage");
  });
});
