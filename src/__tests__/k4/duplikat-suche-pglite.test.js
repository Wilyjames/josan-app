// ============================================================
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — DAS SUCH-SKRIPT
//  scripts/k4/duplikat-suche.mjs AUF PGlite (alle Migrationen).
//
//  FRAGE (Koordinator #43 6493119295). Findet das NUR LESENDE Skript den
//  Schaden aus Fall ① der Bank duplikat-zwei-geraete-pglite (zwei Kopien
//  desselben Kastens, Magazine um einen Kasten zu wenig verschoben, zwei
//  `kasten_dupliziert` 300 ms auseinander), meldet es auf sauberen Daten 0,
//  und schreibt es nachweislich nichts?
//
//  ① saubere Welt : alle Zähler 0.
//  ② eine gewollte Duplikation (ein Gerät) : doppelte_kaesten=1, sonst 0 —
//     der Inhalt allein ist nur ein schwacher Hinweis, kein Befund.
//  ③ der Schaden aus ① (KV-Ereignisse) : rennen=2, an_kopie=2,
//     verdacht_dahinter=2, wochen_mit_befund=1.
//  ③b dasselbe Rennen aus der Tabelle event_log statt aus dem KV.
//  ④ nichts geschrieben : Zeilenzahl und Inhalt (md5) von app_state,
//     plan_wochen, plan_bloecke, schichten, event_log vorher = nachher ;
//     die Leseform lässt kein Schreiben durch (nurLesen + read only).
//  ⑤ Ausgabe : keine Namen, keine Titel, keine Werte.
//  ⑥ CLI : Exit 2 (andere Ref, keine Ref) und Exit 1 (kein Zugang) — ohne
//     Netz (fetch ist im Kindprozess eine Falle, die nie ausgelöst wird).
//  ⑦ Härtung (Leitstand K4) : eine Anfrage, die den read-only-Rahmen schließen
//     (commit/end/rollback/begin/…) oder eine zweite Anweisung anhängen will,
//     wird abgelehnt, BEVOR irgendetwas gelesen wird ; die CLI macht daraus
//     Exit 3 « KEIN Urteil » (main : datenLesen wirft → process.exit(3)).
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { datenLesen, suche, zeilen, nurLesen, zugangPruefen, abfragen, PRODUKTION, STAGING } from "../../../scripts/k4/duplikat-suche.mjs";

const JETZT = Date.parse("2026-12-02T12:00:00.000Z");
const SAUBER = "23.11-29.11.26";   // Montag 2026-11-23
const GEWOLLT = "16.11-22.11.26";  // Montag 2026-11-16
const SCHADEN = "30.11-06.12.26";  // Montag 2026-11-30
const ALT = "05.10-11.10.26";      // ausserhalb der 8 Wochen
let db;
let sidLauf = 0;

const kasten = (t, n) => ({ ...emptyBlock(), addr: "Erfundene Str. " + n, rechnr: "", titles: Array(7).fill(t),
  days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `sn-${(++sidLauf).toString(36).padStart(4, "0")}${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
  pers: [] });
const woche = (tag, montag, titel) => JSON.stringify(packWeek({ tag, monday: montag + "T00:00:00.000Z",
  blocks: titel.map(([t, n]) => kasten(t, n)) }));
const ek = (tag, bi, ts) => ({ [`${tag}|${bi}|0`]: { status: "bestaetigt", wer: "Erfundene Person", ts, bemerkung: "geheim-wert" } });
const ds = (tag, bi, ts) => ({ [`${tag}|${bi}|plan`]: { st: "geprueft", von: "Erfundene Person", ts } });
const dupEv = (tag, ts, akteur) => ({ id: "ev-" + ts, ts, aktion: "kasten_dupliziert", domaene: "plan", akteur, ref: tag, nachher: "Beta",
  details: { woche: tag, quelleBlock: 1, zielBlock: 2, ansEnde: false, abgewiesen: [] } });

async function setzen(key, value) {
  await db.query(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, typeof value === "string" ? value : JSON.stringify(value)]);
}
// Die Leseform des Skripts auf PGlite : dieselbe read-only-Transaktion wie über die API.
const lesen = async (q) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
};
const laufen = async () => suche(await datenLesen(lesen), { jetzt: JETZT });
async function fingerabdruck() {
  const out = {};
  for (const t of ["app_state", "plan_wochen", "plan_bloecke", "schichten", "event_log"]) {
    const r = (await db.query(`select count(*)::int as n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '-') as h from public.${t} x`)).rows[0];
    out[t] = `${r.n}:${r.h}`;
  }
  return out;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("reset role");
  // Saubere Welt : vier verschiedene Kästen, Magazine an ihrem Kasten, eine alte Woche mit Doppel (ausserhalb).
  await setzen("plan:week:" + SAUBER, woche(SAUBER, "2026-11-23", [["Alpha", 0], ["Beta", 1], ["Gamma", 2], ["Delta", 3]]));
  await setzen("plan:week:" + ALT, woche(ALT, "2026-10-05", [["Ost", 0], ["Ost", 0]]));
  await setzen("state:elkontrolle", { ...ek(SAUBER, 2, "2026-11-24T08:00:00.000Z"), ...ek(SAUBER, 3, "2026-11-24T09:00:00.000Z") });
  await setzen("state:dateien_status", { ...ds(SAUBER, 1, "2026-11-24T10:00:00.000Z"), "foto:abc": { st: "neu" } });
  await setzen("state:eventlog", [{ id: "x", ts: "2026-11-24T07:00:00.000Z", aktion: "andere" }]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-DUPLIKAT · scripts/k4/duplikat-suche.mjs", () => {
  it("① saubere Welt : alle Zähler 0", async () => {
    const r = await laufen();
    globalThis.process.stdout.write("[K4 Suche sauber] " + zeilen(r).join(" / ") + "\n");
    expect(r.summe).toEqual({ wochen_gelesen: 1, wochen_mit_befund: 0, doppelte_kaesten: 0, rennen: 0, magazin_verschoben: 0, magazin_verdacht: 0, kv_tabelle_abweichend: 0 });
    expect(r.befunde).toEqual([]);
  });

  it("② eine gewollte Duplikation : doppelte_kaesten=1, kein Befund", async () => {
    await setzen("plan:week:" + GEWOLLT, woche(GEWOLLT, "2026-11-16", [["Nord", 0], ["Nord", 0], ["Süd", 1]]));
    const log = JSON.parse((await db.query(`select value from public.app_state where key = 'state:eventlog'`)).rows[0].value);
    await setzen("state:eventlog", [...log, dupEv(GEWOLLT, "2026-11-17T08:00:00.000Z", "Erfundene Dispo A")]);
    const r = await laufen();
    expect(r.summe).toMatchObject({ wochen_gelesen: 2, wochen_mit_befund: 0, doppelte_kaesten: 1, rennen: 0, magazin_verschoben: 0, magazin_verdacht: 0 });
  });

  it("③ der Schaden aus ① : gefunden (rennen, Eintrag an der Kopie, Verdacht dahinter)", async () => {
    // Bank ①, IST 3.5.5 nach dem Nachspiel : Alpha, Beta, Beta, Beta, Gamma, Delta ;
    // die Magazine nur um EINEN Kasten verschoben (Gamma 2→3, Delta 3→4).
    await setzen("plan:week:" + SCHADEN, woche(SCHADEN, "2026-11-30", [["Alpha", 0], ["Beta", 1], ["Beta", 1], ["Beta", 1], ["Gamma", 2], ["Delta", 3]]));
    const alt = (k) => db.query(`select value from public.app_state where key = $1`, [k]).then((r) => JSON.parse(r.rows[0].value));
    await setzen("state:elkontrolle", { ...await alt("state:elkontrolle"), ...ek(SCHADEN, 0, "2026-11-30T07:00:00.000Z"), ...ek(SCHADEN, 3, "2026-11-30T07:10:00.000Z"), ...ek(SCHADEN, 4, "2026-11-30T07:20:00.000Z") });
    await setzen("state:dateien_status", { ...await alt("state:dateien_status"), ...ds(SCHADEN, 3, "2026-11-30T07:30:00.000Z"), ...ds(SCHADEN, 4, "2026-11-30T07:40:00.000Z") });
    await setzen("state:eventlog", [...await alt("state:eventlog"), dupEv(SCHADEN, "2026-12-01T09:00:00.100Z", "Erfundene Dispo A"), dupEv(SCHADEN, "2026-12-01T09:00:00.400Z", "Erfundene Dispo B")]);
    const vorher = await fingerabdruck();
    const r = await laufen();
    const nachher = await fingerabdruck();
    globalThis.process.stdout.write("[K4 Suche Schaden] " + zeilen(r).join(" / ") + "\n");
    const b = r.befunde.find((x) => x.woche === SCHADEN);
    expect(b).toMatchObject({ rennen: 2, an_kopie: 2, verdacht_dahinter: 2, inhalt_falsch: 0, ohne_kasten: 0 });
    expect(b.kopien.map((k) => k.kasten.split(":")[0])).toEqual(["#2", "#3"]);
    expect(r.summe).toMatchObject({ wochen_mit_befund: 1, rennen: 2, magazin_verschoben: 2, magazin_verdacht: 2, doppelte_kaesten: 3 });
    expect(nachher).toEqual(vorher);
  });

  it("③b dasselbe Rennen aus der Tabelle event_log (Verlauf in 'tables')", async () => {
    const alt = JSON.parse((await db.query(`select value from public.app_state where key = 'state:eventlog'`)).rows[0].value);
    await setzen("state:eventlog", alt.filter((e) => !(e.details && e.details.woche === SCHADEN)));
    for (const [ts, id] of [["2026-12-01T09:00:00.100Z", "t1"], ["2026-12-01T09:00:00.400Z", "t2"]]) {
      await db.query(`insert into public.event_log (am, typ, domaene, aktion, ref_text, payload, idempotenz_key, quelle_key)
        values ($1, 'plan.kasten_dupliziert', 'plan', 'kasten_dupliziert', $2, $3, $4, 'verlauf')`,
      [ts, SCHADEN, JSON.stringify({ id, details: { woche: SCHADEN, quelleBlock: 1, zielBlock: 2, ansEnde: false } }), "k4-suche-" + id]);
    }
    const r = await laufen();
    expect(r.befunde.find((x) => x.woche === SCHADEN)).toMatchObject({ rennen: 2, an_kopie: 2, verdacht_dahinter: 2 });
  });

  it("④ nichts geschrieben, und die Leseform lässt kein Schreiben durch", async () => {
    const vorher = await fingerabdruck();
    await laufen(); await laufen();
    expect(await fingerabdruck()).toEqual(vorher);
    expect(() => nurLesen("update public.app_state set value = '1'")).toThrow();
    expect(() => nurLesen("select 1; delete from public.app_state")).toThrow();
    // read only hält auch dann, wenn ein Schreiben an nurLesen vorbei käme :
    await expect(lesen("insert into public.app_state (key, value) values ('k4:probe', '1')")).rejects.toThrow(/read-only/);
    expect(await fingerabdruck()).toEqual(vorher);
  });

  it("⑤ Ausgabe : nur Woche, gekürzte Kasten-id, Zähler — keine Namen, keine Werte", async () => {
    const r = await laufen();
    const text = zeilen(r).join("\n") + JSON.stringify(r);
    for (const n of ["Alpha", "Beta", "Gamma", "Delta", "Nord", "Erfunden", "geheim-wert", "geprueft", "bestaetigt", "Str.", "07:00"]) expect(text).not.toContain(n);
    for (const l of zeilen(r)) expect(l).toMatch(/^(WOCHE \S+ ([a-z_]+=[#\w:-]+ ?)+|SUMME ([a-z_]+=\d+ ?)+)$/);
  });

  it("⑥ CLI : Exit 2 bei fremder oder fehlender Ref, Exit 1 ohne Zugang — ohne Netz", () => {
    const falle = "data:text/javascript,globalThis.fetch=()=>{process.stderr.write('NETZ\\n');process.exit(99)}";
    const lauf = (args, env) => spawnSync(process.execPath, ["--import", falle, "scripts/k4/duplikat-suche.mjs", ...args],
      { encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
    const fremd = lauf(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "erfunden" });
    expect(fremd.status).toBe(2);
    const ohne = lauf([], { SUPABASE_ACCESS_TOKEN: "erfunden" });
    expect(ohne.status).toBe(2);
    const prodOhneZugang = lauf(["--ref", PRODUKTION], {});
    expect(prodOhneZugang.status).toBe(1);
    const stagingAusEnv = lauf([], { SUPABASE_PROJECT_REF: STAGING });
    expect(stagingAusEnv.status).toBe(1);
    for (const r of [fremd, ohne, prodOhneZugang, stagingAusEnv]) expect(r.stderr).not.toContain("NETZ");
    expect(zugangPruefen(["--ref", STAGING], { SUPABASE_ACCESS_TOKEN: "x" })).toEqual({ ref: STAGING, token: "x" });
  });
  it("⑦ Härtung : Transaktionswörter und zweite Anweisung abgelehnt — nichts gelesen", async () => {
    const boese = [
      "select 1; commit; delete from public.app_state",
      "select 1 from public.app_state where key = 'x'; end; update public.app_state set value = '1'",
      "select 1; rollback; insert into public.app_state values ('k', 'v')",
      "select 1 commit", "select end", "select begin", "select 1 where start", "select rollback",
      "select savepoint", "select release", "select prepare", "select listen", "select notify",
      "select lock", "select vacuum", "select analyze", "select refresh", "select security",
      "select 1 -- ; commit", "select 1 /* ; commit */", "select $$x$$", "select 1 into k4_probe",
      "with x as (delete from public.app_state returning *) select * from x",
    ];
    for (const q of boese) expect(() => nurLesen(q), q).toThrow(/abgelehnt|nur ein einzelnes SELECT/);
    let gelesen = 0;
    const zaehler = async (q) => { gelesen += 1; return lesen(q); };
    const vorher = await fingerabdruck();
    for (const q of boese) {
      await expect(datenLesen(zaehler, { sql: { ...abfragen(8), boese: q } })).rejects.toThrow();
    }
    expect(gelesen).toBe(0);   // geprüft wird ALLES, bevor die erste Abfrage liest
    expect(await fingerabdruck()).toEqual(vorher);
    for (const q of Object.values(abfragen(8))) expect(nurLesen(q)).toBe(q.trim());
  });
});
