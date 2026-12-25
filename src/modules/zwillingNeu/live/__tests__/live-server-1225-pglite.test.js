// LE DIRECT, SERVER (25.12.2026, Z1) — 20261224021100 in der PGlite-Welt (alle Migrationen) : was der Server von selbst tut, steht im Verlauf ; was ein Mensch tut, bekommt keine zweite Zeile.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";
const N = "20261224021100_live_server_1225"; let W, n = 0;
const q = async (sql, p) => (await W.query(sql, p)).rows, seit = async () => (await q("select coalesce(max(id), 0) m from public.event_log"))[0].m;
const neu = (ab) => q("select aktion, domaene, akteur_name, rolle, ref_text, nachher, payload, quelle_key from public.event_log where id > $1 order by id", [ab]);
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "zwilling:live_1225": w })]);
const glocke = (typ, wieviele = 1) => `insert into public.notifications (typ, titel, an, quelle_id) select '${typ}', 'Probe', 'profil:lohn', 'z1-${(n += 1)}-' || i from generate_series(1, ${wieviele}) i;`;
const auftrag = (k) => `insert into public.zwilling_auftraege (schluessel, geste, entwurf, stufe, status) values ('z1-${k}', 'qm.nachfassen', '{}', 3, 'vorschlag');`;
beforeAll(async () => { W = await weltAufbauen(); }, 600000); afterAll(async () => { if (W) await W.close(); });
describe(N, () => {
  it("Schlüssel aus : alles wie gestern", async () => {
    await schalter("aus"); const ab = await seit(); await W.exec(`${glocke("probe_a", 3)} ${auftrag("aus")}`); await q("select public.verlauf_schreiben('qm_nachgefasst', 'nachfassen', 'Zwilling', 'system', 'r1', null, null, null, null, '{\"nummer\": 1}')");
    const l = await neu(ab); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ aktion: "qm_nachgefasst", quelle_key: null, payload: { nummer: 1 } });
  });
  it("verlauf_schreiben : dieselbe Zeile, dazu die Marke und die Angaben unter « details »", async () => {
    await schalter("an"); const ab = await seit(); await q("select public.verlauf_schreiben('qm_nachgefasst', 'nachfassen', 'Zwilling', 'system', 'r2', null, null, null, null, '{\"nummer\": 2}')");
    expect(await neu(ab)).toMatchObject([{ aktion: "qm_nachgefasst", akteur_name: "Zwilling", quelle_key: "verlauf", payload: { nummer: 2, details: { nummer: 2 } } }]);
  });
  it("die Freigabe des Zwillings schreibt schon die App : keine zweite Zeile im Verlauf", async () => { const ab = await seit(); await q("select public.verlauf_schreiben('planspiel_freigabe_geaendert', 'stammdaten')"); expect((await neu(ab)).map((x) => x.quelle_key)).toEqual([null]); });
  it("fünfzig Hinweise und zwei Aufträge in einer Transaktion : je Art eine Zeile, mit Anzahl, ohne Namen und Text", async () => {
    const ab = await seit(); await W.exec(`begin; ${glocke("probe_a", 40)} ${glocke("probe_b", 10)} ${auftrag("e1")} ${auftrag("e2")} commit;`);
    const l = await neu(ab); expect(l).toHaveLength(2); const h = l.find((x) => x.aktion === "server_hinweise"), a = l.find((x) => x.aktion === "server_auftraege");
    expect(h).toMatchObject({ domaene: "system", akteur_name: "System", rolle: "system", nachher: "50", quelle_key: "verlauf", payload: { details: { anzahl: 50, arten: { probe_a: 40, probe_b: 10 } } } }); expect(a.payload.details).toEqual({ anzahl: 2, arten: { vorschlag: 2 } });
  });
  it("ein Auftrag wechselt seinen Stand : eine Zeile ; ein anderes Feld ändert sich : keine", async () => {
    let ab = await seit(); await W.exec("update public.zwilling_auftraege set status = 'verworfen' where schluessel in ('z1-e1', 'z1-e2')"); expect((await neu(ab)).map((x) => [x.aktion, x.payload.details.arten])).toEqual([["server_auftraege", { verworfen: 2 }]]);
    ab = await seit(); await W.exec("update public.zwilling_auftraege set grund = 'x' where schluessel = 'z1-e1'"); expect(await neu(ab)).toEqual([]);
  });
  it("die nächste Transaktion zählt neu ; eine zurückgerollte schreibt nichts", async () => {
    const ab = await seit(); await W.exec(glocke("probe_c")); await W.exec(`begin; ${glocke("probe_c", 5)} rollback;`); await W.exec(glocke("probe_c", 2)); expect((await neu(ab)).map((x) => x.nachher)).toEqual(["1", "2"]);
  });
  it("ein Mensch ist angemeldet : seine Handlung bekommt hier keine Zeile", async () => {
    const ab = await seit(); await W.exec(`begin; select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1"}', true); ${glocke("probe_d", 4)} commit;`); expect(await neu(ab)).toEqual([]);
  });
  it("Führerschein und Sicherheitsrisiko : Begleitzeile ohne Nummer ; die erste Zeile bleibt mit ihrer Marke", async () => {
    const ab = await seit(); await W.exec(`insert into public.event_log (am, typ, domaene, aktion, akteur_name, payload, demo, quelle_key) values (now(), 'verwaltung.fuehrerschein_gesetzt', 'verwaltung', 'fuehrerschein_gesetzt', 'Ada Beispiel', '{"mitarbeiterId":"m1","nummer":"ERFUNDEN-1","klasse":"B"}', false, 'befaehigung_fuehrerschein'), (now(), 'verwaltung.sicherheitsrisiko', 'verwaltung', 'sicherheitsrisiko_gemeldet', 'automatisch', '{"objekt_art":"person","fakt":"f"}', false, 'autopilot_verwaltung_1214');`);
    const l = await neu(ab), b = l.filter((x) => x.quelle_key === "verlauf"); expect(l).toHaveLength(4); expect(b).toHaveLength(2); expect(JSON.stringify(b)).not.toMatch(/ERFUNDEN|objekt_art/);
    expect(b[0]).toMatchObject({ aktion: "fuehrerschein_gesetzt", ref_text: "m1", payload: { details: { mitarbeiterId: "m1" } } }); expect(b[1]).toMatchObject({ aktion: "sicherheitsrisiko_gemeldet", domaene: "system", payload: { details: {} } });
  });
  it("fällt das Journal aus, läuft der Server weiter", async () => {
    await W.exec("alter table public.event_log add constraint z1_probe check (aktion is distinct from 'server_hinweise') not valid;"); const ab = await seit(); await W.exec(glocke("probe_e", 3)); expect(await neu(ab)).toEqual([]);
    expect((await q("select count(*)::int n from public.notifications where typ = 'probe_e'"))[0].n).toBe(3); await W.exec("alter table public.event_log drop constraint z1_probe");
  });
  it("niemand ruft diese Funktionen selbst", async () => { for (const f of ["live_1225_an()", "verlauf_begleitzeile()", "live_server_zaehlen()", "live_server_schreiben()"]) expect((await q(`select has_function_privilege('authenticated', 'public.${f}', 'execute') a`))[0].a, f).toBe(false); });
  it("Inverse zweimal, dann wieder hin", async () => {
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); let ab = await seit(); await W.exec(glocke("probe_f")); expect(await neu(ab)).toEqual([]); await q("select public.verlauf_schreiben('qm_nachgefasst')"); expect((await neu(ab))[0].quelle_key).toBe(null);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); ab = await seit(); await W.exec(glocke("probe_g")); expect(await neu(ab)).toHaveLength(1);
    expect((await q("select count(*)::int n from pg_trigger where tgname like 'trg_96_live_server%' and not tgisinternal and tgparentid = 0"))[0].n).toBe(6);
  });
});
