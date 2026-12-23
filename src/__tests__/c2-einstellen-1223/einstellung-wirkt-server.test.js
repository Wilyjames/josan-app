// C2-EINSTELLEN (23.12.2026) : les réglages que le SERVEUR lit, hors catalogue du Zwilling. Arbre entier des migrations, PGlite, comptes inventés.
//  Pour chacun : lire le vrai lecteur → poser une autre valeur → relire → remettre → relire. Tout est annulé à la fin (rollback).
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import MODELLE from "../../modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { katalogNiveauMax, schutzReglerSetzen } from "../../lib/vernetzung/leser.js";
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.includes(k) }));
vi.mock("../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.includes(k), readFromKarte: () => Object.fromEntries(AN.map((k) => [k, "an"])) }));
let W; const J = (x) => JSON.stringify(x), aus = [];
const q1 = async (s, p = []) => { const r = (await W.query(s, p)).rows[0]; return r ? Object.values(r)[0] : null; };
const AN = vi.hoisted(() => ["zwilling:signal_regler_1204", "tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "netz:motor_1201", "netz:steuerung_1201", "zwilling:regler_1213", "vernetzung:leser_1217", "vernetzung:kette_1217", "concept:vernetzung_1217", "vernetzung:schutz_regler_1217", "netz:frist_mindest_1208"]);
beforeAll(async () => {
  W = await weltAufbauen();
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(Object.fromEntries(AN.map((k) => [k, "an"])))]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });
const ALS = (d) => W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[d].sub, role: "authenticated" })]);
async function miss({ lies, setz, ...z }) {
  await W.exec("begin");
  try {
    await ALS("chefin");
    z.m0 = J(await lies());
    await W.exec("savepoint s"); await setz(); z.m1 = J(await lies()); await W.exec("rollback to savepoint s"); z.m2 = J(await lies());
    z.beweis = z.m0 !== z.m1 && z.m0 === z.m2 ? "gemessen" : "wirkt nicht";
  } catch (e) { z.beweis = "fehler"; z.grund = String(e.message).slice(0, 300); } finally { await W.exec("rollback"); }
  aus.push(z);
}
const konfig = (k, w) => () => W.query("insert into public.app_config (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [k, J(w)]);
it("jede Einstellung des Servers: ändern, messen, zurück, messen", async () => {
  const GF = "Geschäftsführung", sp = "Netz: Signale";
  for (const [sig, wort] of [["fahrzeug_tuev_laeuft_ab", "TÜV läuft ab"], ["fuehrerschein_laeuft_ab", "Führerschein läuft ab"]]) {
    const lies = async () => (await q1("select public.netz_signal_regler_waechter_tage()"))[sig];
    const setz = (tage, prio) => () => W.query("insert into public.netz_signal_regler (signal, tage, prioritaet, version) values ($1, $2::int[], $3, 1)", [sig, tage, prio]);
    await miss({ sp, id: `signal.${sig}.tage`, name: `${wort}: Warnung so viele Tage vorher`, std: "60, 30, 7", neu: "90, 45, 10", einheit: "Tage", wer: GF, auf: "Glocke und Wächter im Fuhrpark", lies: async () => (await lies()).tage, setz: setz([90, 45, 10], "normal") });
    await miss({ sp, id: `signal.${sig}.prio`, name: `${wort}: Dringlichkeit der Meldung`, std: "normal", neu: "hoch", einheit: "", wer: GF, auf: "Glocke und Wächter im Fuhrpark", lies: async () => (await lies()).prio, setz: setz([60, 30, 7], "hoch") });
  }
  await miss({ sp, id: "signal.schwelle", name: "Wartezeit, bis ein Signal einen Ablauf startet (je Signal)", std: 0, neu: 48, einheit: "Stunden", wer: GF, auf: "Start der Abläufe im Netz", lies: () => q1("select public.netz_signal_schwelle_von('glocke:banc')"), setz: () => W.query("insert into public.netz_signal_schwellen (signal, stunden, version) values ('glocke:banc', 48, 1)") });
  const stern = (o) => () => { const z = { kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, ...o }; return W.query("insert into public.netz_signal_kanaele (signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version) values ('*', $1, $2, $3, $4, $5, $6, 1)", [z.kanal, z.ruhe, z.ruhe_von, z.ruhe_bis, z.digest_stunde, z.wochenende]); };
  const kanal = () => q1("select public.netz_signal_kanal_von('glocke:banc')");
  const ruhe = (t) => q1("select public.netz_signal_kanal_ruhe_bis(public.netz_signal_kanal_von('glocke:banc'), $1::timestamptz)::text", [t]);
  await miss({ sp, id: "kanal.alle", name: "Weg der Meldungen (alle Signale)", std: "Glocke", neu: "still", einheit: "", wer: GF, auf: "Zustellung der Meldungen im Netz", lies: kanal, setz: stern({ kanal: "still" }) });
  await miss({ sp, id: "kanal.ruhe", name: "Ruhezeit der Meldungen (alle Signale)", std: "keine", neu: "20 bis 6 Uhr", einheit: "Uhr", wer: GF, auf: "Zustellung der Meldungen im Netz", lies: () => ruhe("2026-12-23T22:00:00+01:00"), setz: stern({ ruhe: "fenster", ruhe_von: 20, ruhe_bis: 6 }) });
  await miss({ sp, id: "kanal.wochenende", name: "Am Wochenende keine Meldung", std: "nein", neu: "ja", einheit: "", wer: GF, auf: "Zustellung der Meldungen im Netz", lies: () => ruhe("2026-12-26T12:00:00+01:00"), setz: stern({ wochenende: true }) });
  await miss({ sp, id: "kanal.digest_stunde", name: "Uhrzeit der Sammelmeldung", std: 7, neu: 15, einheit: "Uhr", wer: GF, auf: "Zustellung der Meldungen im Netz", lies: async () => [await q1("select public.netz_signal_kanal_zeile('*') ->> 'digest_stunde'"), /digest_stunde/.test(await q1("select string_agg(prosrc, '') from pg_proc where proname in ('netz_signal_kanal_ticken', 'netz_signal_kanal_zustellen')"))], setz: stern({ digest_stunde: 15 }) });
  await miss({ sp, id: "kanal.je_signal", name: "Weg der Meldung für ein einzelnes Signal", std: "wie alle", neu: "still", einheit: "", wer: GF, auf: "Zustellung der Meldungen im Netz", lies: kanal, setz: () => W.query("insert into public.netz_signal_kanaele (signal, kanal, ruhe, version) values ('glocke:banc', 'still', 'standard', 1)") });

  await miss({ sp: "Netz: Fristen", id: "netz.frist_mindest", name: "Mindestens so viele Tage für jeden Schritt", std: 14, neu: 21, einheit: "Tage", wer: GF, auf: "Frist jedes neuen Schritts im Netz", lies: () => q1("select public.netz_frist_mindest_rechnen('2026-12-24'::date, '2026-12-23'::date, 'banc', 1)::text"), setz: konfig("netz_frist_mindest", { tage: 21 }) });
  const grenzen = () => q1("select jsonb_object_agg(g, n) from (select public.zwilling_autonomie_grenze_mit_deckel_1221(id) g, count(*) n from public.zwilling_katalog group by 1) x");
  const schutz = (id, w) => () => q1("select public.zwilling_schutz_regler_setzen($1, $2, 'Banc Messung')", [id, w]);
  await miss({ sp: "Zwilling: Schutz", id: "V3.zeile.geld", name: "Obergrenze der Selbstständigkeit: Aufgaben mit Geld", std: 3, neu: 1, einheit: "Stufe", wer: GF, auf: "Selbstständigkeit der Aufgaben (nur solange der Autopilot aus ist)", lies: grenzen, setz: schutz("V3.zeile.geld", 1) });
  await W.exec("begin; set local session_replication_role = replica; insert into public.netz_motor_stufen (art, element, aktion, stufe, schutz) values ('schritt', 'banc#1', 'alle', 3, 'geld'); commit");
  await miss({ sp: "Zwilling: Schutz", id: "V3.netz.schutz", name: "Obergrenze der Selbstständigkeit: geschützte Schritte im Netz", std: 2, neu: 4, einheit: "Stufe", wer: GF, auf: "Selbstständigkeit der Schritte im Netz", lies: () => q1("select public.vernetzung_stufe(p_ablauf => 'banc', p_schritt => 'banc#1', p_domaene => 'netz') ->> 'wirksam'"), setz: schutz("V3.netz.schutz", 4) });
  await miss({ sp: "Zwilling: Schutz", id: "V3.katalog.schutz", name: "Obergrenze der Selbstständigkeit: geschützte Schritte im Katalog", std: 2, neu: 4, einheit: "Stufe", wer: GF, auf: "Höchste wählbare Stufe eines geschützten Schritts",
    lies: async () => { schutzReglerSetzen(Object.fromEntries((await q1("select public.zwilling_schutz_regler_lesen()")).zeilen.filter((z) => z.art === "stufe").map((z) => [z.id, z.wert]))); return katalogNiveauMax({ schutz: ["geld"] }); }, setz: schutz("V3.katalog.schutz", 4) });
  await miss({ sp: "Lebenslauf", id: "v2_lesejournal", name: "Lesejournal: so lange aufbewahren", std: "nie löschen", neu: 6, einheit: "Monate", wer: "Geschäftsführung und Administrator", auf: "Löschen alter Zeilen im Lesejournal", lies: () => q1("select public.v2_lesejournal_monate()"), setz: konfig("v2_lesejournal", { monate: 6 }) });
  await miss({ sp: "Autopilot", id: "autopilot.meldung_gf", name: "Autopilot Baustelle: Meldung an die Geschäftsführung", std: "aus", neu: "an", einheit: "", wer: GF, auf: "Meldungen des Autopiloten", lies: () => q1("select public.autopilot_terrain_1214_meldung_gf_an()"), setz: konfig("autopilot_terrain_1214:meldung_gf", { an: true }) });
  await miss({ sp: "Tagesbericht", id: "tagesbericht.standardzeit", name: "Übliche Arbeitszeit im Büro", std: "", neu: "09:00 bis 18:00", einheit: "Uhr", wer: "Leitung", auf: "Tagesbericht und Teamübersicht", lies: () => q1("select public.tagesbericht_team('2026-12-21'::date, '2026-12-23'::date) -> 'standard'"), setz: () => W.query("insert into public.tagesbericht_einstellungen (schluessel, wert) values ('standardzeit', '{\"von\":\"09:00\",\"bis\":\"18:00\"}') on conflict (schluessel) do update set wert = excluded.wert") });
  await miss({ sp: "Leistungsnachweis", id: "ln.eskalation_rolle", name: "Mehrfach abgelehnt: Meldung geht an", std: "Teamleiter", neu: "Einsatzleiter", einheit: "", wer: "nur in der Datenbank", auf: "Meldung bei abgelehntem Leistungsnachweis", lies: () => q1("select public.ln_eskalation_rolle()::text"), setz: konfig("ln_eskalation_rolle", "einsatzleiter") });
  const liest = (fn, k) => async () => [(await q1("select string_agg(prosrc, '') from pg_proc where proname = $1", [fn])).includes(k), await q1("select value #>> '{}' from public.app_config where key = $1", [k])];
  await miss({ sp: "Leistungsnachweis", id: "ln.eskalation_ablehnungen", name: "Meldung ab so vielen Ablehnungen", std: 2, neu: 4, einheit: "Mal", wer: "nur in der Datenbank", auf: "Meldung bei abgelehntem Leistungsnachweis", lies: liest("ln_pruefen", "ln_eskalation_ablehnungen"), setz: konfig("ln_eskalation_ablehnungen", 4), nurLeser: true });
  for (const m of MODELLE.ablaeufe) await W.query("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict (id) do update set schritte = excluded.schritte", [m.id, m.name, J(m.schritte)]);
  for (const m of MODELLE.ablaeufe) await miss({ sp: "Zwilling: Ziele der Abläufe", id: `ablaufziel.${m.id}`, name: `${m.name}: pünktliche Schritte`, std: 90, neu: 75, einheit: "%", wer: "Geschäftsführung und Administrator", lohn: /lohn|vorschuss|urlaub_antrag/.test(m.id), auf: "Ziel im Bild des Ablaufs", lies: async () => (await q1("select public.zwilling_regler_ziel($1)", [m.id])).soll.wert, setz: () => q1("select public.zwilling_regler_soll_setzen($1, 75, 'Banc')", [`ablauf_fristgerecht:${m.id}`]) });
  // l'export en lecture seule que COORD2 joue sur la vraie base : il passe sur l'arbre entier
  const sql = fs.readFileSync("scripts/c2-einstellen-1223/heute-lesen.sql", "utf8").replace(/^--.*$/gm, "").replace(/begin transaction read only;|rollback;/g, "").trim().replace(/;$/, "");
  await W.exec("begin transaction read only"); const heute = await q1(sql); await W.exec("rollback");
  expect(Object.keys(heute.verteilung).length).toBe(1535); if (process.env.AUS4) fs.writeFileSync(process.env.AUS4 + ".heute", J(heute));
  if (process.env.AUS4) fs.writeFileSync(process.env.AUS4, J(aus));
  expect(aus.filter((z) => z.beweis !== "gemessen").map((z) => [z.id, z.beweis, z.grund])).toEqual([]); expect(aus.length).toBe(72);
}, 600000);
