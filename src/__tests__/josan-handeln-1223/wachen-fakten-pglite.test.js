// S2-HANDELN (23.12.2026) — 20261223304000 sur un vrai Postgres (PGlite), comptes et données inventés : TÜV, Nachweis, Mindestbestand,
// Bestätigung. Sonne une fois, seulement pour du neuf ; droit relu ; pièce médicale jamais ; durée d'un passage vide mesurée.
import { it, expect, beforeAll, afterAll } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { writeFileSync } from "node:fs";
import { welt, schalter, rpcAls, code, glocken, sqlDatei, KLE } from "./_welt.js";

const DATEI = "20261223304000_josan_wachen_fakten_1223";
let db;
const takt = async (iso = null) => (await db.query("select public.josan_wachen_pruefen(coalesce($1::timestamptz, now())) n", [iso])).rows[0].n;
const setze = async (key, wert) => { await db.query("select set_config('josan.intern', 'on', false)"); await db.query("insert into public.app_state (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value, updated_at = now()", [key, JSON.stringify(wert)]); };
const inTagen = (n) => berlinTagPlus(berlinTag(new Date()), n); const de = (iso) => iso.split("-").reverse().join(".");
const texte = async (wer) => (await glocken(db, wer, "assistent_wache")).map((g) => g.text);
const tom = (n, a) => rpcAls(db, "tom")(n, a); const eva = (n, a) => rpcAls(db, "eva")(n, a);
const offen = async (wer) => (await rpcAls(db, wer)("josan_dauer_lage")).wachen.map((w) => w.id);
beforeAll(async () => {
  db = await welt();
  await db.query("update public.profiles set drole = 'chefin' where id = (select id from public.profiles where name = 'Tom Leiter')");
  await db.query("insert into public.mitarbeiter (id, source_key, name, aktiv) values (gen_random_uuid(), 'm-anna', 'Anna Probe', true), (gen_random_uuid(), 'm-ben', 'Ben Probe', true)");
}, 600000);
afterAll(async () => { await db?.close(); });

it("clé AUS : refus, et un passage ne fait rien", async () => {
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "x", p_art: "tuev", p_satz: "x" }))).toBe("42501"); expect(await takt()).toBe(0);
  await schalter(db, { [KLE]: "an", "smart.dauerauftrag_server": "ein" });
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "x", p_art: "tuev", p_satz: "x" }))).toBe("55000");          // la source n'est pas lue : dit, pas noté
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "x", p_art: "anderes", p_satz: "x" }))).toBe("22023");
});
it("TÜV : ce qui est déjà dû est dit tout de suite, le neuf sonne une fois ; inconnu refusé", async () => {
  const fz = (x) => setze("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", tuevBis: inTagen(10) }, { id: "f2", kennzeichen: "B-CD 456", tuevBis: inTagen(90), ...x }, { id: "f3", kennzeichen: "B-ZZ 9", tuevBis: inTagen(1), status: "stillgelegt" }], zuordnungen: [], fuehrerscheine: {} });
  await fz(); const r = await tom("josan_wache_fakt_setzen", { p_id: "t", p_art: "tuev", p_satz: "Sag mir, wenn ein Fahrzeug zum TÜV muss" });
  expect(r).toMatchObject({ neu: true, zahl: 2, schon: [`B-AB 123: Der TÜV läuft am ${de(inTagen(10))} ab`] });
  expect(await takt()).toBe(0); await fz({ tuevBis: inTagen(20) }); expect([await takt(), await takt()]).toEqual([1, 0]);
  expect(await texte("tom")).toEqual([`B-CD 456: Der TÜV läuft am ${de(inTagen(20))} ab`]);
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "t9", p_art: "tuev", p_satz: "x", p_suche: "XX-YY 1" }))).toBe("P0002");
  // sans écriture nouvelle, le jour qui change suffit
  await fz(); await tom("josan_wache_fakt_setzen", { p_id: "t2", p_art: "tuev", p_satz: "x", p_suche: "b-cd456" }); expect(await takt(new Date(Date.now() + 61 * 864e5).toISOString())).toBe(1);
});
it("Nachweis : la pièce la plus longue compte, le médical jamais ; le droit est relu au passage", async () => {
  const v = (x) => setze("state:verwaltung", { dokumentTypen: [{ id: "t1", name: "Gleisbefähigung" }, { id: "t2", name: "Untersuchung", kategorie: "medizinisch" }], maDokumente: [
    { id: "a", mitarbeiterId: "m-anna", typId: "t1", ablaufAm: inTagen(5) }, { id: "b", mitarbeiterId: "m-anna", typId: "t1", ablaufAm: inTagen(200), ...x }, { id: "c", mitarbeiterId: "m-ben", typId: "t2", ablaufAm: inTagen(2) }, { id: "d", mitarbeiterId: "m-ben", typId: "t1", ablaufAm: null }] });
  await v(); expect(await tom("josan_wache_fakt_setzen", { p_id: "n", p_art: "nachweis", p_satz: "x", p_tage: 14 })).toMatchObject({ zahl: 1, schon: [] });
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "n2", p_art: "nachweis", p_satz: "x", p_suche: "Untersuchung" }))).toBe("P0002");
  await v({ deletedAt: "2026-12-01" });
  await db.exec("alter function public.app_state_lesbar(text) rename to app_state_lesbar_echt; create function public.app_state_lesbar(p_key text) returns boolean language sql stable as $$ select p_key <> 'state:verwaltung' $$;");
  expect(await takt()).toBe(0); expect(await code(tom("josan_wache_fakt_setzen", { p_id: "n3", p_art: "nachweis", p_satz: "x" }))).toBe("42501");
  await db.exec("drop function public.app_state_lesbar(text); alter function public.app_state_lesbar_echt(text) rename to app_state_lesbar;");
  expect(await takt()).toBe(1); expect((await texte("tom")).at(-1)).toBe(`Gleisbefähigung von Anna Probe läuft am ${de(inTagen(5))} ab`);
  await setze("state:fuhrpark", { fahrzeuge: [], fuehrerscheine: { "m-ben": { gueltigBis: inTagen(12) } } });
  expect(await tom("josan_wache_fakt_setzen", { p_id: "fs", p_art: "nachweis", p_satz: "x", p_suche: "Führerschein" })).toMatchObject({ zahl: 1, schon: [`Führerschein von Ben Probe läuft am ${de(inTagen(12))} ab`] });
});
it("Mindestbestand : la règle du serveur ; remonté puis redescendu, il sonne", async () => {
  const m = (n) => setze("state:material", { inventar: [{ id: "a1", name: "Warnweste", bestand: n, mindest: 5 }, { id: "a2", name: "Horn", bestand: 1 }], bewegungen: [] });
  await m(2); expect(await tom("josan_wache_fakt_setzen", { p_id: "m", p_art: "material", p_satz: "x", p_suche: "warnweste" })).toMatchObject({ zahl: 1 });
  expect(await takt()).toBe(0); await m(9); expect(await takt()).toBe(0); await m(3); expect([await takt(), await takt()]).toEqual([1, 0]); expect((await texte("tom")).at(-1)).toContain("Warnweste");
  expect(await code(tom("josan_wache_fakt_setzen", { p_id: "m2", p_art: "material", p_satz: "x", p_suche: "Horn" }))).toBe("P0002");
});
it("Bestätigung : sonne quand plus rien n'est attendu ; Schicht commencée sans réponse : dit tel quel", async () => {
  const start = new Date(Date.now() + 3 * 864e5); while (start.getUTCDay() !== 1) start.setUTCDate(start.getUTCDate() + 1); const montag = start.toISOString().slice(0, 10); const TAG = "KW-Probe";
  const kw = (await db.query("select extract(week from $1::date)::int k", [montag])).rows[0].k;
  const w = (await db.query("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, '{}'::jsonb) returning id", [TAG, montag])).rows[0].id;
  const b = (await db.query("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 60) returning id", [w])).rows[0].id;
  const bs = (await db.query("insert into public.baustellen (name) values ('Probe Nord') returning id")).rows[0].id;
  const s = (await db.query("insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt) values ($1, $2::date + 2, $3, $4, 0, 2, $5, true) returning id", [bs, montag, w, b, JSON.stringify(["06:00-14:00", "K", "A-1", "", "", "", ""])])).rows[0].id;
  await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, 0, $2)", [s, JSON.stringify(["SA", "Anna Probe", "", "", "m-anna", ""])]);
  const wk = (await db.query("select $1 || '_' || public.namens_schluessel('Anna Probe') k", [TAG])).rows[0].k;
  await setze("state:conf", {}); await setze("state:conf2", {}); await setze("state:wa", { [wk]: new Date().toISOString() });
  expect(await code(eva("josan_wache_fakt_setzen", { p_id: "b0", p_art: "bestaetigung", p_satz: "x", p_suche: "Ben Probe" }))).toBe("P0002");
  expect(await eva("josan_wache_fakt_setzen", { p_id: "b", p_art: "bestaetigung", p_satz: "x", p_suche: "Anna Probe", p_kw: kw })).toMatchObject({ zahl: 1 });
  await eva("josan_wache_fakt_setzen", { p_id: "b2", p_art: "bestaetigung", p_satz: "x", p_kw: kw }); expect(await takt()).toBe(0);
  await db.query("begin"); expect(await takt(new Date(Date.parse(montag) + 5 * 864e5).toISOString())).toBeGreaterThan(0); expect((await texte("eva"))[0]).toContain("ohne dass die Antwort da ist"); await db.query("rollback");
  await setze("state:conf2", { [wk]: { schichten: { "b0:t2:p0": { st: "bestaetigt" } } } }); expect(await takt()).toBe(2);
  expect((await texte("eva")).sort()).toEqual([`Anna Probe: Es wartet keine Bestätigung mehr in der KW ${kw}`, `Es wartet keine Bestätigung mehr in der KW ${kw}`]);
});
it("un passage à vide : quarante veilles ouvertes, rien de neuf ; la durée se mesure", async () => {
  await setze("state:fuhrpark", { fahrzeuge: Array.from({ length: 80 }, (_, i) => ({ id: `v${i}`, kennzeichen: `B-VV ${i}`, tuevBis: inTagen(300) })), fuehrerscheine: {} });
  await db.query("update public.app_state set updated_at = now() - interval '1 hour'").catch(() => {});
  const da = (await offen("tom")).length; for (let i = da; i < 40; i += 1) await tom("josan_wache_fakt_setzen", { p_id: `v${i}`, p_art: "tuev", p_satz: "x" });
  const messen = async (fn) => { const l = []; for (let i = 0; i < 15; i += 1) { const t = performance.now(); await fn(); l.push(performance.now() - t); } l.sort((x, y) => x - y); return { mitte: +l[7].toFixed(1), hoechstens: +l[14].toFixed(1) }; };
  await takt(); const voll = await messen(() => takt()); await db.query("begin"); await db.query("update public.josan_wachen set stand = 'zurueckgezogen'"); const leer = await messen(() => takt()); await db.query("rollback");
  if (process.env.S2_MESSUNG) writeFileSync(process.env.S2_MESSUNG, JSON.stringify({ leer, vierzigOffen: voll }));
  expect(voll.mitte).toBeLessThan(250); expect(leer.mitte).toBeLessThan(100);
}, 120000);
it("aller, retour, aller : l'inverse rend le tour d'avant, ferme les quatre sortes, n'efface rien", async () => {
  const n = async () => (await db.query("select count(*)::int n, count(*) filter (where stand = 'offen' and art not in ('zeit', 'ln'))::int o from public.josan_wachen")).rows[0]; const vor = await n();
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`)); expect(await n()).toEqual({ n: vor.n, o: 0 }); expect(await takt()).toBe(0); expect(await code(tom("josan_wache_fakt_setzen", { p_id: "z", p_art: "tuev", p_satz: "x" }))).not.toBe("ok");
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`)); await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect(await tom("josan_wache_fakt_setzen", { p_id: "z", p_art: "tuev", p_satz: "x" })).toMatchObject({ neu: true });
});
