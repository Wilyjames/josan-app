// LE RÉGLEUR (Z3, 25.12.2026) — 20261224022200 im ganzen Migrationsbaum : ① die zwei Tagebücher melden, ② die Spur je Einstellung (Name nur für die Leitung),
//  ③ die Fristen, die der Server liest, gelten ohne eine Geste daneben ; Inverse zweimal, dann wieder hin. DATEN ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
const N = "20261224022200_regler_sofort_und_spur_1225", FR = "zwilling:fristen_wirken_1213", J = JSON.stringify; let W;
const hin = () => W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")), zurueck = () => W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8"));
const q = async (sql, p) => (await W.query(sql, p)).rows, eins = async (sql, p) => Object.values((await q(sql, p))[0])[0];
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(o)]);
const als = async (k, sql, p) => {
  await W.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); const r = await eins(sql, p); await W.exec("commit"); return r; }
  catch (e) { await W.exec("rollback"); return e.code; }
};
const signale = async () => (await q("select payload, topic, privat from realtime.probe order by nr")).filter((s) => s.topic === "zwilling_einstellung"), leer = () => q("delete from realtime.probe");
const FEHLT = "select coalesce(string_agg(btrim(g.marke), ', ' order by g.marke), '') from public.zwilling_f2b_greffen_liste() g where g.teil = 'fristen' and strpos(pg_get_functiondef(to_regprocedure(g.fn)), g.marke) = 0";
const frist = (k, element, wert, einheit = "werktage") => als(k, "select public.zwilling_frist_setzen('relance', $1, 'firma', '', $2, $3, 'Banc')", [element, wert, einheit]);
const eskaliert = async () => (await q("select 1 from public.aufgabe_eskalation_soll(now()) where quelle_id like 'aufgabe-eskal:rb-1:%'")).length;

beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec("create schema if not exists realtime; create table realtime.probe (nr serial, payload jsonb, event text, topic text, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql security definer as $$ insert into realtime.probe (payload, event, topic, privat) values (payload, event, topic, private) $$;");
  await schalter({ "zwilling:einstellung_sofort_1225": "an", "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an" });
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("③ Schlüssel aus : keine Funktion des Servers angefasst", async () => { await hin(); expect((await eins(FEHLT)).split(", ")).toHaveLength(10); });
  it("③ kein Wert eingestellt : die sechs Funktionen rechnen vorher und nachher genau dasselbe, auch ein Schritt mit 0 Werktagen", async () => {
    await zurueck(); await schalter({ [FR]: "an", "planspiel:eingestellt_real_1221": "an", "zwilling:signal_regler_1204": "an" }); await q("update public.zwilling_frist set aktiv = false");
    const tag = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), fz = J({ fahrzeuge: [5, 25, 29, 45, 59, 61].map((n) => ({ id: `rb${n}`, kennzeichen: `B-AN ${n}`, tuevBis: tag(n) })) });
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('rb_fn', 'Banc', 91) on conflict do nothing");
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('rb_test', 'Banc', 1, $1::jsonb) on conflict do nothing", [J([0, 1, 3, undefined].map((f, i) => ({ nr: i + 1, funktion_id: "rb_fn", titel: `Schritt ${i}`, frist_werktage: f })))]);
    await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J({ todos: [23, 25, 47, 49].map((h) => ({ id: `rb-${h}`, titel: "Banc", quelle: "zugewiesen", status: "offen", createdAt: new Date(Date.now() - h * 3600e3).toISOString(), besitzerRolle: "verwaltung", gesetztVon: "teamleiter" })) })]);
    const J0 = Date.now(), alles = async () => { await W.exec("begin"); try { const f = []; for (const nr of [1, 2, 3, 4]) { const id = await eins("select public.netz_motor_vorgang_oeffnen('rb_test', $1, $2, null, 'motor', null)", [nr, `rb:${nr}`]); f.push(await eins("select frist::text from public.netz_motor_vorgaenge where id = $1", [id])); }
      return J([f, await q("select quelle_id, text from public.aufgabe_eskalation_soll(to_timestamp($1::bigint / 1000.0)) where quelle_id like '%rb-%' order by 1, 2", [J0]), await q("select to_jsonb(t) x from public._fz_tuev60_soll($1::jsonb, to_timestamp($2::bigint / 1000.0)) t order by 1", [fz, J0]), await q("select to_jsonb(t) x from public._fz_tuev_soll($1::jsonb, to_timestamp($2::bigint / 1000.0), true) t order by 1", [fz, J0])]); } finally { await W.exec("rollback"); } };
    const vorher = await alles(), teile = JSON.parse(vorher); expect(new Set(teile[0]).size).toBeGreaterThan(2); for (const t of teile.slice(1)) expect(t.length).toBeGreaterThan(0);
    await hin(); expect(await eins(FEHLT)).toBe(""); expect(await alles()).toBe(vorher);
    for (const [a, b] of [[1, 2], [2, 2], [3, 2]]) expect(await eins("select public.zwilling_frist_netz_palier('rb', 1, $1, $2)", [a, b])).toBe(b);
    for (const fn of ["bestaetigung:1", "bestaetigung_einsatzplanung:1"]) expect(await eins("select public.zwilling_frist_wirkt_int('relance', $1, 1, 'tage')", [fn])).toBe(1);
    await zurueck();
  });
  it("③ Schlüssel an : alle zehn verbunden, zweimal gespielt ist wie einmal ; « Aufgabe eskaliert » folgt dem eingestellten Wert", async () => {
    await schalter({ [FR]: "an" });
    await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J({ todos: [{ id: "rb-1", titel: "Banc", quelle: "zugewiesen", status: "offen", createdAt: new Date(Date.now() - 30 * 3600e3).toISOString(), besitzerRolle: "verwaltung", gesetztVon: "teamleiter" }] })]);
    expect(String(await frist("chefin", "aufgabe_eskalation", 48, "stunden"))).not.toMatch(/^\d{5}$/);
    expect(await eskaliert()).toBeGreaterThan(0);   // vorher : 48 gespeichert, der Server rechnet mit 24
    await hin(); await hin(); expect(await eins(FEHLT)).toBe("");
    expect(await eskaliert()).toBe(0); await frist("chefin", "aufgabe_eskalation", 24, "stunden"); expect(await eskaliert()).toBeGreaterThan(0);
  });
  it("③ die vier Stufen im Netz folgen dem eingestellten Wert", async () => {
    for (const [i, p] of ["erinnerung", "vertretung", "leitung", "gf"].entries()) {
      const lies = () => eins("select public.zwilling_frist_netz_palier('rb', 1, $1, 2)", [i + 1]);
      expect(await lies(), p).toBe(2); await frist("chefin", `netz:${p}`, 7 + i); expect(await lies(), p).toBe(7 + i);
    }
    expect(await eins("select pg_get_functiondef('public.netz_motor_ticken()'::regprocedure)")).toContain("zwilling_frist_netz_palier");
  });
  it("① ein Betriebswert und ein Standardwert : je ein leeres Signal, privat", async () => {
    for (const t of ["betriebswerte_verlauf", "standardwerte_verlauf"]) {
      await leer(); await q(`insert into public.${t} (schluessel, vorher, nachher, von) values ($1, 24, 36, $2)`, [t[0] === "b" ? "deadline_bestaetigung_h" : "nacht", KONTEN.chefin.sub]);
      expect(await signale(), t).toEqual([{ payload: {}, topic: "zwilling_einstellung", privat: true }]);
    }
  });
  it("② die Spur : der letzte Wechsel je Einstellung, mit Profil ; der Name nur für Geschäftsführung und Administrator", async () => {
    await q("insert into public.betriebswerte_verlauf (schluessel, vorher, nachher, von) values ('deadline_bestaetigung_h', 36, 48, $1)", [KONTEN.master.sub]);
    await q("update public.profiles set name = 'Banc Eins' where id = $1", [KONTEN.master.sub]);
    const lies = async (k) => (await als(k, "select public.zwilling_einstellung_spuren_1225()")).spuren, gf = await lies("chefin"), b = gf.filter((x) => x.art === "betriebswert");
    expect(b).toHaveLength(1); expect(b[0]).toMatchObject({ ziel: "deadline_bestaetigung_h", vorher: 36, nachher: 48, von_profil: "master" }); expect(b[0].wer).toBe("Banc Eins");
    const f = gf.filter((x) => x.art === "frist" && x.ziel.includes("aufgabe_eskalation")); expect(f).toHaveLength(1); expect(f[0].von_profil).toBe("chefin");
    const andere = await lies("teamleiter"); expect(andere.length).toBe(gf.length); expect(andere.every((x) => x.wer == null)).toBe(true);
    for (const k of ["ma", "inaktiv", "ohne"]) expect(await als(k, "select public.zwilling_einstellung_spuren_1225()"), k).toBe("42501");
    expect(await eins("select has_function_privilege('anon', 'public.zwilling_einstellung_spuren_1225()', 'execute')")).toBe(false);
  });
  it("② auch Vertretung, Zuständige und Verteilung (022300) : bei Zuständigen nur die Zahl der Konten ; Inverse und wieder hin", async () => {
    const N3 = "20261224022300_regler_spur_und_stufe_1225", hin3 = () => W.exec(fs.readFileSync(`supabase/migrations/${N3}.sql`, "utf8")), arten = async () => new Set((await als("chefin", "select public.zwilling_einstellung_spuren_1225()")).spuren.map((x) => x.art)); await hin3();
    await q("insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, von, von_profil) values ('vertretung', 'lnb', '{}', '{\"vertretung\": \"projektmanager\"}', $1, 'chefin'), ('zeile', 'banc_z', '{\"v\": [\"lnb\"]}', '{\"v\": [\"qm\"]}', $1, 'chefin'), ('zeile', 'banc_ohne', null, '{\"v\": [\"qm\"]}', null, null)", [KONTEN.chefin.sub]);
    await q("insert into public.zwilling_profil_traeger_verlauf (profil, vorher, nachher, von, von_profil) values ('qm', '{\"konten\": []}', $1::jsonb, $2, 'chefin')", [J({ konten: [KONTEN.qm.sub] }), KONTEN.chefin.sub]);
    const r = (await als("chefin", "select public.zwilling_einstellung_spuren_1225()")).spuren, da = (a, z) => r.find((x) => x.art === a && x.ziel === z);
    expect(da("vertretung", "lnb").nachher).toEqual({ vertretung: "projektmanager" }); expect(da("zeile", "banc_z").nachher).toEqual({ v: ["qm"] }); expect(da("zeile", "banc_ohne")).toBe(undefined);
    expect(da("traeger", "qm")).toMatchObject({ vorher: { n: 0 }, nachher: { n: 1 } }); expect(J(r)).not.toContain(KONTEN.qm.sub);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N3}_inverse.sql`, "utf8")); expect((await arten()).has("vertretung")).toBe(false); await hin3(); await hin3(); expect((await arten()).has("vertretung")).toBe(true); expect(await eins(FEHLT)).toBe("");
  });
  it("④ die angezeigte Stufe ist die, die gilt, für den ganzen Lohn, jede Aufgabe mit Ablauf und jede sechste andere ; für die Aufgaben mit Ablauf ändert sich nichts ; Stopp und Planung bleiben die Grenze", async () => {
    await schalter(Object.fromEntries(["zwilling:autopilot_1214", "concept:vernetzung_1217", "vernetzung:leser_1217", "vernetzung:kette_1217", "vernetzung:ausfuehrer_1217", "planung:nur_einsatzleitung_1225", "fix:autonomie_ohne_deckel_1221", "fix:selbst_eigene_1219", "fix:selbst_stopp_deckel_1219", "zwilling:katalog_verteilung_1213"].map((k) => [k, "an"])));
    const N3 = "20261224022300_regler_spur_und_stufe_1225", lies = async () => { await W.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); return await eins(`select jsonb_agg(jsonb_build_object('id', z ->> 'id', 'zeigt', (z ->> 'stufe')::int, 'gilt', (select max(n) from generate_series(1, 4) n where public.zwilling_autonomie_darf(z ->> 'id', n)),
      'nur', public.zwilling_nur_vorschlag(null, z ->> 'id', null), 'modell', exists (select 1 from public.zwilling_anker a where a.katalog_id = z ->> 'id' and a.art = 'modell'), 'grenze', (z ->> 'grenze')::int, 'grenze_schreiben', public.zwilling_autonomie_grenze(z ->> 'id'), 'gesetzt', (z ->> 'gesetzt')::boolean)) from jsonb_array_elements(public.zwilling_autonomie_lesen() -> 'zeilen') with ordinality t(z, nr) where nr % 6 = 0 or z ->> 'm' = 'lohn' or exists (select 1 from public.zwilling_anker a where a.katalog_id = z ->> 'id' and a.art = 'modell')`); } finally { await W.exec("rollback"); } };
    await W.exec(fs.readFileSync(`supabase/rollback/${N3}_inverse.sql`, "utf8")); await als("chefin", "select public.zwilling_autonomie_lesen()"); const vorher = await lies(); expect(vorher.length).toBeGreaterThan(250); expect(vorher.filter((z) => z.zeigt !== z.gilt).length).toBeGreaterThan(30);
    await W.exec(fs.readFileSync(`supabase/migrations/${N3}.sql`, "utf8")); const nachher = await lies(), soll = (z) => (z.nur && !z.gesetzt ? Math.min(3, z.zeigt) : z.zeigt);
    expect(J(nachher.filter((z) => z.gilt !== soll(z)))).toBe("[]"); expect(nachher.filter((z) => z.modell).map((z) => [z.id, z.gilt]).sort()).toEqual(vorher.filter((z) => z.modell).map((z) => [z.id, z.gilt]).sort());
    expect(vorher.some((z) => z.grenze < z.grenze_schreiben)).toBe(true); expect(J(nachher.filter((z) => z.grenze !== z.grenze_schreiben))).toBe("[]");   // der Regler bietet an, was der Server beim Speichern erlaubt, auch beim Lohn
    const eine = nachher.find((z) => !z.gesetzt && !z.nur && z.zeigt === 4); expect(await als("chefin", "select public.zwilling_autonomie_setzen($1, 1, 'Banc')", [eine.id])).toBeTruthy(); expect((await lies()).find((z) => z.id === eine.id)).toMatchObject({ zeigt: 1, gilt: 1 });
  }, 180000);
  it("③ von Anfang bis Ende : der Morgenlauf des Fuhrparks (fuhrpark_fristen_ticken, fuhrpark_glocken_ticken) folgt den eingestellten Tagen für Führerschein und TÜV", async () => {
    await schalter({ "fuhrpark:fz02_fristen_glocken": "an", "fuhrpark:tuev_periode_server_1130": "an", "fuhrpark:tuev_sperre_server_1130": "an" }); await q("update public.waechter_uhr set aktiv = true where id = 1");
    const T = "2026-12-28T05:00:00.000Z", in40 = "2027-02-06", setze = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, J(v)]);
    await setze("state:fuhrpark", { fahrzeuge: [{ id: "RBF", kennzeichen: "B-AN 9", status: "verfuegbar", tuevBis: in40 }], versicherungen: [], ereignisse: [], protokolle: [], zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine: { "rb-ma": { gueltigBis: in40 } } }); await setze("state:verwaltung", { maDokumente: [] });
    const lauf = async (art, tage) => { await W.exec("begin"); try {
      if (tage) await q("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit) values ('vorwarnung', $1, 'firma', '', $2, 'tage') on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = excluded.einheit, aktiv = true", [`${art === "fs" ? "fuehrerschein" : "fahrzeug_tuev"}_laeuft_ab#2`, tage]);
      const r = await eins(art === "fs" ? "select public.fuhrpark_fristen_ticken($1::timestamptz, false)" : "select public.fuhrpark_glocken_ticken($1::timestamptz, true)", [T]);
      return [r, (await q("select quelle_id from public.notifications where quelle_id like $1", [art === "fs" ? "fz-fs:rb-ma:%" : "%RBF%"])).length]; } finally { await W.exec("rollback"); } };
    for (const art of ["fs", "tuev"]) { const [r0, n0] = await lauf(art), [r1, n1] = await lauf(art, 45); expect(n0, J(r0)).toBe(0); expect(n1, `${art} ${J(r1)}`).toBeGreaterThan(0); }
  });
  it("Inverse zweimal : keine Meldung, die Fristen wieder gelöst, die Werte bleiben ; wieder hin : alles da", async () => {
    await zurueck(); await zurueck(); expect((await eins(FEHLT)).split(", ")).toHaveLength(10);
    await leer(); await q("insert into public.betriebswerte_verlauf (schluessel, vorher, nachher) values ('deadline_bestaetigung_h', 48, 24)"); expect(await signale()).toEqual([]);
    expect(Number(await eins("select wert from public.zwilling_frist where element = 'aufgabe_eskalation'"))).toBe(24); expect(await eins("select to_regprocedure('public.zwilling_einstellung_spuren_1225()') is null")).toBe(true);
    await hin(); expect(await eins(FEHLT)).toBe(""); await leer(); await q("insert into public.betriebswerte_verlauf (schluessel, vorher, nachher) values ('deadline_bestaetigung_h', 24, 30)"); expect(await signale()).toHaveLength(1);
  });
  it("Inverse : was die Geste vorher verbunden hatte, bleibt verbunden", async () => {
    await zurueck(); await als("chefin", "select public.zwilling_f2b_anwenden()"); await hin(); await zurueck(); expect(await eins(FEHLT)).toBe(""); await hin();
  });
});
