// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224009100 : les lectures les plus lentes du Planspiel, MÊME RÉPONSE au caractère (PGlite, toutes les migrations, monde inventé).
//   Les trois corps d'avant (pris dans l'inverse) vivent à côté sous « alt_… » ; chaque question est posée aux deux dans la même transaction.
//   ① catalogue et niveaux en morceaux : chaque compte, puis 60 changements tirés au sort, l'appareil connaissant tout, rien ou une partie ; ② corps inconnu ou
//      interrupteur éteint : la voie d'hier ; ③ points de note : 150 mondes tirés au sort ; ④ seuils ; ⑤ droits, rejeu, retour exact, autre texte laissé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, SPALTEN } from "../m2-s-droits/_welt.js";

const D = "20261224009100_planspiel_lesungen_schnell_1224", MIG = fs.readFileSync(`supabase/migrations/${D}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${D}_inverse.sql`, "utf8");
const NAMEN = ["planspiel_buendel_teile_1224_lesen", "zwilling_messung_q_notenpunkte", "zwilling_stufe5_lesen"], ZWEI = ["zwilling_katalog_lesen", "zwilling_autonomie_lesen"];
let db, s = 11; const q = async (x, p) => (await db.query(x, p)).rows;
const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, eins = (a) => a[Math.floor(zufall() * a.length)], ja = (p = 0.5) => zufall() < p;
const koerper = async () => (await q("select proname n, md5(prosrc) h, provolatile::text v, prosecdef d, proconfig::text c, proacl::text a from pg_proc where proname = any($1) and pronamespace = 'public'::regnamespace order by 1", [NAMEN]));
/** alte und neue Antwort, in derselben Transaktion ; ein Nein : der Code von beiden. */
const beide = async (k, alt, neu, p) => als(db, k, async () => {
  const lauf = async (x) => { await db.exec("begin"); try { const r = (await q(`select (${x})::text t`, p))[0].t; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return "NEIN " + e.code + " " + e.message.replace(/alt_/g, ""); } };
  await db.exec("begin"); let r = null; try { [r] = await q(`select (${alt})::text a, (${neu})::text n`, p); await db.exec("commit"); } catch { await db.exec("rollback"); }
  return r || { a: await lauf(alt), n: await lauf(neu) };
});
const teile = (k, rufe) => beide(k, "public.alt_planspiel_buendel_teile_1224_lesen($1::jsonb)", "public.planspiel_buendel_teile_1224_lesen($1::jsonb)", [JSON.stringify(rufe)]);
const haenge = (t) => JSON.parse(t).map((x) => (x.t || []).filter((y) => y.h).map((y) => y.h));
const standZeilen = () => q("select f, stand from public.planspiel_teile_stand_1224 order by f");

beforeAll(async () => {
  db = await weltAufbauen();
  const schalter = ["zwilling:regler_1213", "zwilling:stufe5_1213", ...new Set((await q("select prosrc from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'perf_%_an' or proname like 'zwilling_%_an' or proname like 'planspiel_%_an')")).flatMap((r) => [...r.prosrc.matchAll(/'((?:zwilling|perf|planspiel)[a-z_]*:[a-z0-9_]+)'/g)].map((m) => m[1])))];
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(Object.fromEntries(schalter.map((k) => [k, "an"])))]);
  for (const m of INV.matchAll(/\('public\.([a-z0-9_]+)\(([^)]*)\)', '[0-9a-f]{32}', '([a-z]+)', \$koerper\$([\s\S]*?)\$koerper\$\)/g)) {
    const [{ d }] = await q("select pg_get_functiondef(to_regprocedure($1)) d", [`public.${m[1]}(${m[2]})`]);
    await db.exec(d.slice(0, d.indexOf("\nAS $function$")).replace(`public.${m[1]}(`, `public.alt_${m[1]}(`).replace(/\n LANGUAGE [a-z]+\n/, `\n LANGUAGE ${m[3]}\n`) + `\nAS $alt$${m[4]}$alt$`);
    await db.exec(`revoke all on function public.alt_${m[1]}(${m[2]}) from public, anon; grant execute on function public.alt_${m[1]}(${m[2]}) to authenticated`);
  }
  expect((await q("select count(*)::int n from pg_proc where proname = any($1)", [NAMEN.map((n) => "alt_" + n)]))[0].n).toBe(3);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("① Katalog und Stufen in Stücken", () => {
  it("jedes Konto : leer, alles bekannt, ein Teil, ohne h, mit Angabe, zwei gemischt", async () => {
    let voll = 0;
    for (const k of SPALTEN) {
      const leer = await teile(k, ZWEI.map((f) => ({ f, h: [] }))); expect(leer.n, k).toBe(leer.a); if (leer.n.startsWith("NEIN")) continue;
      const h = haenge(leer.n); if (h[0].length && h[1].length) voll++;
      for (const r of [ZWEI.map((f, i) => ({ f, h: h[i] })), ZWEI.map((f, i) => ({ f, h: h[i].slice(1) })), [{ f: ZWEI[1], h: h[1] }, { f: "zwilling_stufe5_lesen" }, { f: ZWEI[0], h: h[1] }, { f: "app_state_schreiben" }, { f: ZWEI[0] }, { f: ZWEI[0], a: {}, h: h[0] }, { f: ZWEI[0], a: { x: 1 }, h: h[0] }], [], [{ f: ZWEI[0], h: "x" }, { f: ZWEI[1], h: {} }]]) { const z = await teile(k, r); expect(z.n, `${k} ${JSON.stringify(r).slice(0, 80)}`).toBe(z.a); }
    }
    expect(voll).toBeGreaterThan(1); expect((await standZeilen()).map((x) => x.f)).toEqual([...ZWEI].sort());
    for (const l of [{}, Array.from({ length: 21 }, () => ({ f: ZWEI[0], h: [] }))]) { const z = await teile("chefin", l); expect(z.n).toBe(z.a); expect(z.n).toContain("22023"); }
  }, 600000);

  it("60 Änderungen, ausgelost : immer die Antwort von jetzt", async () => {
    const ids = (await q("select id from public.zwilling_katalog order by id")).map((x) => x.id), ohneAnker = (await q("select k.id from public.zwilling_katalog k where not exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id) limit 40")).map((x) => x.id);
    let h = haenge((await teile("chefin", ZWEI.map((f) => ({ f, h: [] })))).n), bewegt = 0, still = 0;
    for (let i = 0; i < 60; i++) {
      const w = Math.floor(zufall() * 9), id = eins(ids);
      await db.exec("set session_replication_role = replica");
      if (w === 0) await q("update public.zwilling_katalog set eintrag = eintrag || '·' where id = $1", [id]);
      else if (w === 1) await q("update public.zwilling_katalog set geaendert_am = clock_timestamp() where id = $1", [id]);
      else if (w === 2) await q("insert into public.zwilling_anker (art, element, katalog_id) values ('signal', $1, $2)", ["z1_probe_" + i, eins(ohneAnker)]);
      else if (w === 3) await q("delete from public.zwilling_anker where (art, element) = (select art, element from public.zwilling_anker order by md5(element || $1) limit 1)", [String(i)]);
      else if (w === 4) await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, $2) on conflict (katalog_id) do update set stufe = excluded.stufe", [id, 1 + Math.floor(zufall() * 5)]);
      else if (w === 5) await q("delete from public.zwilling_autonomie where katalog_id = (select katalog_id from public.zwilling_autonomie order by md5(katalog_id || $1) limit 1)", [String(i)]);
      else if (w === 6) await q("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) values ($1, $2, now() - ($3 || ' days')::interval)", [id, eins(["ausgefuehrt", "korrigiert", "fehler"]), Math.floor(zufall() * 32)]);
      else if (w === 7) await db.exec("vacuum public.zwilling_katalog");
      await db.exec("set session_replication_role = origin");
      const z = await teile("chefin", ZWEI.map((f, j) => ({ f, h: ja(0.7) ? h[j] : h[j].filter(() => ja()) }))); expect(z.n, `${i} ${w}`).toBe(z.a);
      const neu = haenge(z.n); if (JSON.stringify(neu) === JSON.stringify(h)) still++; else bewegt++; h = neu;
      if (i % 10 === 0) { await db.exec("set timezone = 'Asia/Tokyo'"); const t = await teile("chefin", ZWEI.map((f, j) => ({ f, h: h[j] }))); expect(t.n, "Zeitzone").toBe(t.a); await db.exec("reset timezone"); }
    }
    expect(bewegt).toBeGreaterThan(15); expect(still).toBeGreaterThan(5);
  }, 900000);

  it("② ein anderer Text von zwilling_katalog_lesen oder der Schalter aus : der Weg von gestern", async () => {
    const kurz = (f) => als(db, "chefin", () => q("select public.planspiel_teile_kurz_1224($1, '{}') is null leer", [f])).then((r) => r[0].leer);
    expect([await kurz(ZWEI[0]), await kurz(ZWEI[1]), await kurz("app_state_schreiben")]).toEqual([false, false, true]);
    const h = haenge((await teile("chefin", ZWEI.map((f) => ({ f, h: [] })))).n), [{ d }] = await q("select pg_get_functiondef('public.zwilling_katalog_lesen()'::regprocedure) d");
    await db.exec(d.replace(/\$function\$([\s\S]*)\$function\$/, (_, b) => `$function$${b.replace("'tag'", "'tag_neu'")}$function$`)); expect(await kurz(ZWEI[0])).toBe(true);
    const z = await teile("chefin", ZWEI.map((f, i) => ({ f, h: h[i] }))); expect(z.n).toBe(z.a); expect(z.n).toContain("tag_neu"); await db.exec(d); expect(await kurz(ZWEI[0])).toBe(false);
    const [{ v }] = await q("select value v from public.app_config where key = 'read_from'"); await db.exec("update public.app_config set value = '{}' where key = 'read_from'");
    for (const k of ["chefin", "einsatzleiter", "ma"]) { const y = await teile(k, ZWEI.map((f, i) => ({ f, h: h[i] }))); expect(y.n, k).toBe(y.a); }
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(v)]);
  }, 300000);
});

describe("③ Notenpunkte, ④ Schwellen", () => {
  it("150 ausgeloste Welten : dieselben Fälle, dieselbe Basis", async () => {
    const tag = (n) => new Date(Date.now() - n * 864e5).toISOString(), vielleicht = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k === "id" || ja(0.93))), liste = (n, f) => (ja(0.05) ? eins([null, {}, "x"]) : Array.from({ length: Math.floor(zufall() * n) }, (_, i) => (ja(0.03) ? eins([null, "x", 3]) : vielleicht(f(i)))));
    let faelle = 0, gefuellt = 0;
    const setze = async (k, w) => { await db.exec("set session_replication_role = replica"); await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, typeof w === "string" ? w : JSON.stringify(w)]); await db.exec("set session_replication_role = origin"); };
    for (let i = 0; i < 150; i++) {
      const a = () => "a" + Math.floor(zufall() * 12), t = () => "t" + Math.floor(zufall() * 14);
      await setze("state:fuelreq", ja(0.04) ? eins(["", "[]", "kaputt", "null"]) : {
        anfragen: liste(26, () => ({ id: ja(0.05) ? "" : a(), maId: eins(["m1", "m2", "m3", " "]), name: eins(["Anna Probe", "", null]), betragFreigegeben: eins([20, 20, 30, 0, "x"]), belegVerlust: ja(0.1) ? { am: tag(1) } : null, fehlendesGeld: ja(0.1) ? true : null, schichtInfo: { datum: tag(eins([-3, 5, 20, 30])).slice(0, 10) } })),
        transaktionen: liste(30, () => ({ id: t(), anfrageId: a(), betrag: eins([15, 22.5, 18, 30, 0, "x", null]), gesendetAm: eins([tag(3), tag(9), tag(12), tag(30), "x", null]) })),
        belege: liste(16, () => ({ id: "b", transaktionId: t(), status: eins(["fehlt", "fehlt", "ok", null]), createdAt: eins([tag(8), tag(2), null]), geloescht: ja(0.2) ? { am: tag(1) } : eins([null, false]) })),
        rueckzahlungen: liste(4, () => ({ anfrageId: a(), status: eins(["offen", "erledigt", "storniert"]) })) });
      await setze("state:notation", ja(0.04) ? eins(["", "[]", "kaputt"]) : { regeln: ja(0.8) ? {} : { aktiv: { tankbeleg_fehlt: ja(0.7) }, deltas: { tankbeleg_fehlt: eins([-2, 0, "x"]) } },
        bewertungEreignisse: liste(5, () => ({ quelle: eins(["tankbeleg_fehlt", "puenktlichkeit"]), refId: a() })),
        notenVorschlaege: liste(8, (j) => ({ id: "v" + j, quelle: eins(["tankbeleg_fehlt", "puenktlichkeit", "dokument_verspaetung", "anders"]), refId: eins([a(), ""]), status: eins(["vorgeschlagen", "vorgeschlagen", "bestaetigt"]), createdAt: tag(4) })) });
      if (i % 6 === 0) await q("insert into public.zwilling_messung_geste (art, ref, profil, von) values ('notenpunkt_abgelehnt', $1, 'chefin', $2)", ["tb:a" + (Math.floor(i / 6) % 3), KONTEN.chefin.sub]);
      for (const [k, p] of [["chefin", "chefin"], ["einsatzleiter", "einsatzleiter"], ...(i % 20 ? [] : [["ma", "chefin"], ["lohn", "lohn"]])]) {
        await db.exec("grant execute on function public.zwilling_messung_q_notenpunkte(text) to authenticated"); const z = await beide(k, "public.alt_zwilling_messung_q_notenpunkte($1)", "public.zwilling_messung_q_notenpunkte($1)", [p]); expect(z.n, `${i} ${k}`).toBe(z.a);
        if (k === "chefin" && z.n && !z.n.startsWith("NEIN")) { const n = (z.n.match(/note:tb:/g) || []).length; faelle += n; if (n) gefuellt++; }
      }
    }
    expect(faelle).toBeGreaterThan(60); expect(gefuellt).toBeGreaterThan(20);
  }, 900000);

  it("jedes Konto : dieselben Schwellen, auch mit umgehängten Ankern", async () => {
    let zeilen = 0;
    for (let i = 0; i < 6; i++) {
      for (const k of i ? ["chefin"] : SPALTEN) { const z = await beide(k, "public.alt_zwilling_stufe5_lesen()", "public.zwilling_stufe5_lesen()"); expect(z.n, k).toBe(z.a); if (!z.n.startsWith("NEIN")) zeilen += JSON.parse(z.n).zeilen.length; }
      await q("update public.zwilling_anker set katalog_id = (select id from public.zwilling_katalog order by md5(id || $1) limit 1) where element = $2", [String(i), eins(["aufgabe_ueberfaellig", "nachweis_laeuft_ab", "nachtrag"])]);
    }
    expect(zeilen).toBeGreaterThan(5);
  }, 300000);
});

it("⑤ Rechte ; noch einmal gesetzt ; zurück und wieder hin ; ein fremder Text bleibt", async () => {
  await db.exec("revoke execute on function public.zwilling_messung_q_notenpunkte(text) from authenticated");
  const nach = await koerper(); await db.exec(MIG); expect(await koerper()).toEqual(nach);
  for (const r of ["anon", "authenticated"]) for (const p of ["select", "insert", "update", "delete"]) expect((await q("select has_table_privilege($1, 'public.planspiel_teile_stand_1224', $2) x", [r, p]))[0].x, r + p).toBe(false);
  expect((await q("select has_function_privilege('anon', 'public.planspiel_teile_kurz_1224(text,text[])', 'execute') x"))[0].x).toBe(false);
  expect((await q("select klasse from public.tabellen_klassen where tabelle = 'planspiel_teile_stand_1224'"))[0]?.klasse).toBe("system");
  await db.exec(INV); const vor = await koerper(); for (const [i, n] of NAMEN.entries()) { const [{ h }] = await q("select md5(prosrc) h from pg_proc where proname = $1", ["alt_" + n]); expect(vor[i].h, n).toBe(h); }
  expect(vor.map(({ n, v, d, c, a }) => ({ n, v, d, c, a }))).toEqual(nach.map(({ n, v, d, c, a }) => ({ n, v, d, c, a })));
  expect((await q("select to_regclass('public.planspiel_teile_stand_1224') t, to_regprocedure('public.planspiel_teile_kurz_1224(text,text[])') f"))[0]).toEqual({ t: null, f: null });
  const [{ d }] = await q("select pg_get_functiondef('public.zwilling_stufe5_lesen()'::regprocedure) d"); await db.exec(d.replace("declare", "-- fremd\ndeclare")); await db.exec(MIG);
  expect((await q("select prosrc from pg_proc where proname = 'zwilling_stufe5_lesen'"))[0].prosrc).toContain("-- fremd"); await db.exec(d); await db.exec(MIG); expect(await koerper()).toEqual(nach);
}, 300000);
