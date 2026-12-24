// 24.12.2026 — 20261223550002 : l'absence se lit au numéro de la personne (Abgleich du serveur et rappels), aller, retour, re-aller. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, hilfen, lies } from "./_welt.js";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js";
import { weekEinsaetzeOhnePaie, schnappschuss, fingerprint, sKey } from "../../lib/schichtKern.js";

const F = "20261223550002_abwesenheit_nach_maid_1224", HIN = `supabase/migrations/${F}.sql`, ZURUECK = `supabase/rollback/${F}_inverse.sql`;
const N = "Ali Beispiel", D = 3, SK = `b0:t${D}:p0`, JETZT = "2027-03-09T09:00:00Z", FN = ["bestaetigung_abwesenheiten", "bestaetigung_offen_anwesend"];
let db, h, nr = 0;
const schalter = (an) => h.q(`update public.app_config set value = ${an ? "value || '{\"abwesenheit:nach_maid_1224\":\"an\"}'" : "value - 'abwesenheit:nach_maid_1224'"} where key = 'read_from'`);
/** Une semaine neuve, une Schicht, un Urlaub le même jour → [statut après l'Abgleich, rappel encore dû]. */
const lauf = async (antrag, person, maId) => {
  const o = 7 * nr++, dd = (x) => new Date(Date.UTC(2027, 2, 8 + o + x)).toISOString().slice(0, 10), z = (x) => `${dd(x).slice(8)}.${dd(x).slice(5, 7)}`, TAG = `${z(0)}-${z(6)}.27`;
  const b = emptyBlock(), leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }; b.titles[D] = "Musterstelle"; Object.assign(b.days[D], { uhrzeit: "07:00-15:00", kunde: "K", tp: "Tor" });
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, t) => (t === D ? { ...leer, funktion: "100 SI", gemeldet: person, maId } : leer)) }];
  const w = unpackWeek(JSON.parse(JSON.stringify(packWeek({ tag: TAG, monday: new Date(Date.UTC(2027, 2, 8 + o)).toISOString(), blocks: [b] })))), e = weekEinsaetzeOhnePaie(w)[0], snap = schnappschuss(e, w.monday), k = `${TAG}_${maId || person.toLowerCase()}`, ts = "2027-03-01T08:00:00.000Z";
  const antraege = [{ id: "an1", typ: "urlaub", art: "Urlaub", status: "genehmigt", von: dd(D), bis: dd(D), ...antrag }];
  await h.server(); expect(sKey(e)).toBe(SK);
  for (const [key, wert] of [["plan:week:" + TAG, packWeek(w)], ["state:antraege", antraege], ["state:verf", {}], ["state:durchfuehrung", {}], ["state:planungsfaelle", []],
    ["state:conf2", { [k]: { name: person, ts, schichten: { [SK]: { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap } } } }]]) await h.kvSetzen(key, wert);
  await h.als("master"); expect((await h.q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG, JSON.stringify(packWeek(w))]))[0].r.ok).toBe(true); await h.server();
  await h.q("select public.abwesenheit_abgleich_ticken($1::timestamptz)", [JETZT]);
  const offen = await h.q("select 1 from public.bestaetigung_offen_anwesend($1::timestamptz, $2::jsonb, '{}'::jsonb, '{}'::jsonb, $3::jsonb, '{}'::jsonb) o where o.tag = $4", [JETZT, JSON.stringify({ [`${TAG}_${person.toLowerCase()}`]: ts }), JSON.stringify(antraege), TAG]);
  return [(await h.kv("state:conf2"))[k].schichten[SK].st, offen.length > 0];
};
const WEG = ["abgelehnt", false], BLEIBT = ["bestaetigt", true];
const alle = async () => ({
  homonym: await lauf({ name: N, maId: "h-a" }, N, "h-b"), selbst: await lauf({ name: N, maId: "h-a" }, N, "h-a"), umbenannt: await lauf({ name: "Alt Name", maId: "h-c" }, "Neu Name", "h-c"),
  alt_ohne_nummer: await lauf({ name: N }, N, "h-b"), nummer_unbekannt: await lauf({ name: N, maId: "ohne-akte" }, N, "h-b"), zelle_ohne_nummer: await lauf({ name: N, maId: "h-a" }, N, ""), altes_feld: await lauf({ name: N, mitarbeiterId: "h-a" }, N, "h-b"),
});
const HEUTE = { homonym: WEG, selbst: WEG, umbenannt: BLEIBT, alt_ohne_nummer: WEG, nummer_unbekannt: WEG, zelle_ohne_nummer: WEG, altes_feld: BLEIBT }, NEU = { ...HEUTE, homonym: BLEIBT, umbenannt: WEG };
const form = () => h.q("select p.proname, md5(p.prosrc) corps, p.prosecdef, p.provolatile, p.proconfig::text cfg, pg_get_function_result(p.oid) res, (select array_agg(a::text order by a::text) from unnest(p.proacl) a) acl from pg_proc p where p.proname = any($1) order by 1", [FN]);
const ohneCorps = (l) => l.map(({ corps, ...x }) => x);

beforeAll(async () => {
  db = await welt(); h = hilfen(db); await h.server(); await db.exec(lies(ZURUECK));   // le monde porte déjà la migration : on part d'hier
  await h.schalter({ "abwesenheit:abgleich_server_1223": "an", "abwesenheit:kollision_zukunft_abgelehnt": "an", "ma:homonym_kein_namensrueckfall": "an" });
  for (const [name, id] of [[N, "h-a"], [N, "h-b"], ["Neu Name", "h-c"]]) await h.q("insert into public.mitarbeiter (name, source_key, aktiv) values ($1, $2, true)", [name, id]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("20261223550002", () => {
  it("hier ; posée sans la clé : pareil ; clé an : le numéro décide ; retour : hier, au corps près ; rejouable", async () => {
    const vor = await form(); expect(await alle()).toEqual(HEUTE); await schalter(true); expect(await alle()).toEqual(HEUTE); await schalter(false);
    await db.exec(lies(HIN)); const da = await form(); expect(ohneCorps(da)).toEqual(ohneCorps(vor)); expect(da.every((x, i) => x.corps !== vor[i].corps)).toBe(true);
    expect(await alle()).toEqual(HEUTE);
    await schalter(true); expect(await alle()).toEqual(NEU);
    await db.exec(lies(ZURUECK)); expect(await form()).toEqual(vor); expect(await alle()).toEqual(HEUTE);
    await db.exec(lies(HIN)); await db.exec(lies(HIN)); expect(await form()).toEqual(da); expect((await alle()).homonym).toEqual(BLEIBT);
  }, 300000);
  it("aucun compte ne les appelle", async () => {
    for (const d of ["master", "mitarbeiter"]) { await h.als(d); await expect(h.q("select * from public.bestaetigung_abwesenheiten('[]'::jsonb, '{}'::jsonb)")).rejects.toThrow(/permission denied/); await h.server(); }
  });
});
