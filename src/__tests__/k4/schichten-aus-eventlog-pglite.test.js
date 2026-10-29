// ============================================================
//  K4-SCHICHTEN-WIEDERHER (29.10.2026, Koordinator #43 6509565934 Punkt 2,
//  Entscheid des Inhabers 6509611437) — DIE BANK ZU
//  scripts/staging/schichten-aus-eventlog.mjs.
//
//  PGlite mit ALLEN Migrationen und dem Seed. Szenario : Schichten,
//  schicht_zeilen, zuweisungen, eine schicht_bestaetigung und eine
//  stellungnahme (set null) liegen in den Tabellen. Dann läuft die ECHTE RPC
//  backfill_woche_ersetzen für zwei Wochen : sie löscht, was ihr KV-Stand
//  nicht kennt, überschreibt eine Schicht mit älteren Werten, ersetzt deren
//  Zuweisungen und legt eine neue Schicht an. event_log führt die Payloads.
//  Das Skript bekommt lesen/schreiben als Funktionen (hier gegen PGlite).
//   ① Vorschau : zählt je Woche und Tabelle richtig, schreibt nichts, nur
//      lesende Anweisungen ;
//   ② --ja : der Zustand vor der RPC ist zurück (Zeilen, IDs, Werte,
//      Version, Kinder, set-null-Verweis), die RPC-Zeilen sind weg ;
//   ③ ein zweiter Lauf ändert nichts (keine Zeile, kein Ereignis, keine
//      zweite Sicherung), Exit 0 ;
//   ④ eine App-Schreibung nach dem Lauf (Wert geändert, Schlüssel neu
//      belegt) wird nicht überschrieben : gemeldet, übersprungen, Exit 3 ;
//   ⑤ Prod-Ref, fremde Ref, keine Ref : Exit 2 ohne jeden Zugriff (im Modul
//      und als Prozess mit einer fetch-Falle) ;
//   ⑥ die Sicherung (public.sicherungen, art vor_wiederherstellung) hält den
//      Ist-Stand vor dem Einspielen.
//  DATEN ERFUNDEN. Das Skript läuft hier NIE gegen ein Projekt.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { spawn } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { nurLesend, PRODUKTION, STAGING } from "../../../scripts/domaenen/verlauf-messung.mjs";

const SKRIPT = "scripts/staging/schichten-aus-eventlog.mjs";
const modul = () => import("../../../" + SKRIPT);

const B = "b0000000-0000-4000-8000-0000000000b1";
const M1 = "a0000000-0000-4000-8000-0000000000a1";
const M2 = "a0000000-0000-4000-8000-0000000000a2";
const M3 = "a0000000-0000-4000-8000-0000000000a3";
const S = (n) => `50000000-0000-4000-8000-00000000000${n}`;
const Z = (n) => `20000000-0000-4000-8000-00000000000${n}`;
const SZ = (n) => `30000000-0000-4000-8000-00000000000${n}`;
const SB1 = "40000000-0000-4000-8000-000000000001";
const ST1 = "60000000-0000-4000-8000-000000000001";
const W1 = "2026-09-28";
const W2 = "2026-10-05";
const IGN = ["updated_at", "verbucht_tag", "verbucht_min", "aktuelle_schicht_version", "ist_gruen"];
const TAB = ["schichten", "schicht_zeilen", "zuweisungen", "schicht_bestaetigungen", "stellungnahmen"];

let basis;   // Datenverzeichnis nach Migrationen + Seed
const neueDb = () => new PGlite({ extensions: { pgcrypto }, loadDataDir: basis });

const AUFBAU = `
  insert into public.baustellen (id, name) values ('${B}', 'Baustelle Bank');
  insert into public.mitarbeiter (id, name) values ('${M1}', 'MA Eins'), ('${M2}', 'MA Zwei'), ('${M3}', 'MA Drei');
  insert into public.schichten (id, baustelle_id, datum, von, bis, typ, status, kritisch, notiz, source_key) values
    ('${S(1)}', '${B}', '2026-09-28', '07:00', '15:00', 'Tag',   'geplant', false, 'nur Tabelle 1',  'plan:${W1}:b0:t0'),
    ('${S(2)}', '${B}', '2026-09-29', '07:00', '15:00', 'Tag',   'geplant', false, 'nur Tabelle 2',  'plan:${W1}:b0:t1'),
    ('${S(3)}', '${B}', '2026-09-30', '06:00', '14:00', 'Tag',   'geplant', true,  'Tabelle neuer',  'plan:${W1}:b1:t2'),
    ('${S(4)}', '${B}', '2026-10-01', '07:00', '15:00', 'Tag',   'geplant', false, 'gleich',         'plan:${W1}:b1:t3'),
    ('${S(6)}', '${B}', '2026-10-05', '22:00', '06:00', 'Nacht', 'geplant', false, 'Woche zwei',     'plan:${W2}:b0:t0'),
    ('${S(7)}', '${B}', '2026-10-12', '07:00', '15:00', 'Tag',   'geplant', false, 'unberuehrt',     'plan:2026-10-12:b0:t0');
  -- S3 hatte schon eine Änderung von Hand : Version 2
  update public.schichten set bis = '14:30' where id = '${S(3)}';
  update public.schichten set bis = '14:00' where id = '${S(3)}';
  insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, funktion, status, bestaetigte_version) values
    ('${Z(1)}', '${S(1)}', '${M1}', 'SIPO', 'bestaetigt', 1),
    ('${Z(2)}', '${S(3)}', '${M2}', 'SAKRA', 'bestaetigt', 3),
    ('${Z(6)}', '${S(6)}', '${M3}', 'SIPO', 'offen', null),
    ('${Z(7)}', '${S(7)}', '${M1}', 'SIPO', 'offen', null);
  insert into public.schicht_zeilen (id, schicht_id, zeilen_index, funktion, gemeldet_name, zuweisung_id, source_key) values
    ('${SZ(1)}', '${S(1)}', 0, 'SIPO', 'MA Eins', '${Z(1)}', 'plan:${W1}:b0:t0:p0'),
    ('${SZ(2)}', '${S(1)}', 1, 'SAKRA', 'Gast',   null,      'plan:${W1}:b0:t0:p1'),
    ('${SZ(3)}', '${S(2)}', 0, 'SIPO', 'MA Zwei', null,      'plan:${W1}:b0:t1:p0'),
    ('${SZ(6)}', '${S(6)}', 0, 'SIPO', 'MA Drei', '${Z(6)}', 'plan:${W2}:b0:t0:p0'),
    ('${SZ(7)}', '${S(7)}', 0, 'SIPO', 'MA Eins', '${Z(7)}', 'plan:2026-10-12:b0:t0:p0');
  insert into public.schicht_bestaetigungen (id, schicht_id, schicht_zeile_id, zuweisung_id, woche_tag, namens_schluessel, schicht_key, status)
    values ('${SB1}', '${S(1)}', '${SZ(1)}', '${Z(1)}', '${W1}', 'ma eins', 'plan:${W1}:b0:t0', 'bestaetigt');
  insert into public.stellungnahmen (id, baustelle_id, schicht_id, betreff) values ('${ST1}', '${B}', '${S(1)}', 'Stellungnahme Bank');
`;

// Der KV-Stand der Woche W1 kennt S3 (mit ÄLTEREN Werten), S4 (gleich) und
// eine neue Schicht S5 ; S1 und S2 kennt er nicht. W2 ist im KV leer.
const RPC = `
  select public.backfill_woche_ersetzen('${W1}', '${JSON.stringify([
    { source_key: `plan:${W1}:b1:t2`, baustelle_id: B, datum: "2026-09-30", von: "07:00", bis: "15:00", typ: "Tag", status: "geplant", kritisch: false, notiz: "KV alt", zuweisungen: [{ mitarbeiter_id: M3, funktion: "SIPO", status: "offen" }] },
    { source_key: `plan:${W1}:b1:t3`, baustelle_id: B, datum: "2026-10-01", von: "07:00", bis: "15:00", typ: "Tag", status: "geplant", kritisch: false, notiz: "gleich", zuweisungen: [] },
    { source_key: `plan:${W1}:b2:t4`, baustelle_id: B, datum: "2026-10-02", von: "07:00", bis: "15:00", typ: "Tag", status: "geplant", kritisch: false, notiz: "nur KV", zuweisungen: [{ mitarbeiter_id: M1, funktion: "SIPO", status: "offen" }] },
  ])}'::jsonb);
  select public.backfill_woche_ersetzen('${W2}', '[]'::jsonb);
`;

const pause = () => new Promise((r) => setTimeout(r, 25));
const jetzt = async (db) => (await db.query(`select to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') t`)).rows[0].t;
const ohne = (o) => { if (!o) return o; const c = { ...o }; for (const k of IGN) delete c[k]; return c; };

async function zeilen(db) {
  const aus = {};
  for (const t of TAB) {
    aus[t] = Object.fromEntries((await db.query(`select id, to_jsonb(x) j from public.${t} x order by id`)).rows.map((r) => [r.id, r.j]));
  }
  return aus;
}
async function fingerabdruck(db) {
  const z = await zeilen(db);
  const n = async (sql) => (await db.query(sql)).rows[0].n;
  return JSON.stringify({ z, ev: await n("select count(*)::int n from public.event_log"), sich: await n("select count(*)::int n from public.sicherungen"),
    notif: await n("select count(*)::int n from public.notifications") });
}

/** Die Ausführung, wie das Skript sie bekommt : lesen in einer Nur-Lese-Transaktion (wie die API), schreiben roh. */
function zugriff(db, protokoll) {
  return {
    lesen: async (sql) => {
      protokoll.push({ art: "lesen", sql });
      nurLesend(sql);
      const r = await db.exec(`begin transaction read only; ${sql}; rollback;`);
      return r[1].rows;
    },
    schreiben: async (sql) => {
      protokoll.push({ art: "schreiben", sql });
      const r = await db.exec(sql);
      return r.length ? r[r.length - 1].rows : [];
    },
  };
}

async function szenario() {
  const db = neueDb();
  await db.exec(AUFBAU);
  const vor = await zeilen(db);
  // PGlite misst die Zeit auf die Millisekunde : Abstand um die Spanne.
  await pause();
  const von = await jetzt(db);
  await db.exec(RPC);
  await pause();   // die Spanne ist halboffen (am < bis)
  const bis = await jetzt(db);
  await pause();
  return { db, vor, von, bis };
}

const summe = (plan, tabelle, aktion) => plan.filter((p) => p.tabelle === tabelle && p.aktion === aktion).reduce((a, p) => a + p.n, 0);
const jeWoche = (plan, tabelle, aktion) => Object.fromEntries(plan.filter((p) => p.tabelle === tabelle && p.aktion === aktion).map((p) => [p.woche, p.n]));

beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  basis = await db.dumpDataDir("none");
  await db.close();
}, 300000);

describe("K4-SCHICHTEN-WIEDERHER · Szenario mit der echten RPC", () => {
  let sz, m, vorschau, nachVorschau, fpVor, ein, fpNachEins, zweit, fpNachZwei, proto = [];
  beforeAll(async () => {
    m = await modul();
    sz = await szenario();
    const z = zugriff(sz.db, proto);
    fpVor = await fingerabdruck(sz.db);
    vorschau = await m.ausfuehren({ argv: ["--ref", STAGING, "--von", sz.von, "--bis", sz.bis], ...z, log: () => {} });
    nachVorschau = await fingerabdruck(sz.db);
    ein = await m.ausfuehren({ argv: ["--ref", STAGING, "--von", sz.von, "--bis", sz.bis, "--ja"], ...z, log: () => {} });
    fpNachEins = await fingerabdruck(sz.db);
    zweit = await m.ausfuehren({ argv: ["--ref", STAGING, "--von", sz.von, "--bis", sz.bis, "--ja"], ...z, log: () => {} });
    fpNachZwei = await fingerabdruck(sz.db);
  }, 120000);
  afterAll(async () => { if (sz) await sz.db.close(); });

  it("Vorbedingung : event_log führt die Payloads der RPC (delete = Zeile, update = {alt, neu}, insert = Zeile)", async () => {
    const ev = (await sz.db.query(`select typ, count(*)::int n from public.event_log
      where am between $1::timestamptz and $2::timestamptz and akteur is null group by typ`, [sz.von, sz.bis])).rows;
    const n = Object.fromEntries(ev.map((r) => [r.typ, r.n]));
    expect(n["schichten.delete"]).toBe(3);
    expect(n["schichten.update"]).toBe(2);
    expect(n["schichten.insert"]).toBe(1);
    expect(n["schicht_zeilen.delete"]).toBe(4);
    expect(n["zuweisungen.delete"]).toBe(3);
    expect(n["zuweisungen.insert"]).toBe(2);
    expect(n["schicht_bestaetigungen.delete"]).toBe(1);
    expect(n["stellungnahmen.update"]).toBe(1);
    const d = (await sz.db.query(`select payload from public.event_log where typ = 'schichten.delete' and ref_id = $1`, [S(1)])).rows[0].payload;
    expect(d).toMatchObject({ id: S(1), notiz: "nur Tabelle 1", source_key: `plan:${W1}:b0:t0` });
    const u = (await sz.db.query(`select payload from public.event_log where typ = 'schichten.update' and ref_id = $1
      and am between $2::timestamptz and $3::timestamptz`, [S(3), sz.von, sz.bis])).rows[0].payload;
    expect(u.alt).toMatchObject({ notiz: "Tabelle neuer", version: 3 });
    expect(u.neu).toMatchObject({ notiz: "KV alt", version: 4 });
  });

  it("① Vorschau : Exit 0, zählt je Woche und Tabelle, schreibt nichts, nur lesende Anweisungen", () => {
    expect(vorschau.code).toBe(0);
    const p = vorschau.vorschau.plan;
    expect(jeWoche(p, "schichten", "wiederherstellen")).toEqual({ [W1]: 2, [W2]: 1 });
    expect(summe(p, "schichten", "zuruecksetzen")).toBe(1);
    expect(summe(p, "schichten", "entfernen")).toBe(1);
    expect(summe(p, "schichten", "schon")).toBe(1);   // S4 : Upsert ohne Wertänderung
    expect(jeWoche(p, "schicht_zeilen", "wiederherstellen")).toEqual({ [W1]: 3, [W2]: 1 });
    expect(summe(p, "zuweisungen", "wiederherstellen")).toBe(3);
    expect(summe(p, "zuweisungen", "entfernen")).toBe(2);
    expect(summe(p, "schicht_bestaetigungen", "wiederherstellen")).toBe(1);
    expect(summe(p, "stellungnahmen", "zuruecksetzen")).toBe(1);
    expect(p.some((x) => x.aktion === "konflikt")).toBe(false);
    expect(vorschau.vorschau.konflikte).toEqual([]);
    expect(nachVorschau).toBe(fpVor);
    const bisVorschau = proto.slice(0, proto.findIndex((x) => x.art === "schreiben"));
    expect(bisVorschau.length).toBeGreaterThan(0);
    for (const x of bisVorschau) expect(() => nurLesend(x.sql)).not.toThrow();
  });

  it("② --ja : Zustand vor der RPC (Zeilen, IDs, Werte, Version, Kinder, set-null-Verweis), RPC-Zeilen weg, Exit 0", async () => {
    expect(ein.code).toBe(0);
    const jetzt = await zeilen(sz.db);
    for (const t of TAB) {
      expect(Object.keys(jetzt[t]).sort(), t).toEqual(Object.keys(sz.vor[t]).sort());
      for (const id of Object.keys(sz.vor[t])) expect(ohne(jetzt[t][id]), `${t} ${id}`).toEqual(ohne(sz.vor[t][id]));
    }
    expect(jetzt.schichten[S(3)].version).toBe(3);
    expect(jetzt.stellungnahmen[ST1].schicht_id).toBe(S(1));
    expect(Object.values(jetzt.schichten).some((s) => s.source_key === `plan:${W1}:b2:t4`)).toBe(false);
    expect(Object.values(jetzt.zuweisungen).filter((z) => z.schicht_id === S(3)).map((z) => z.id)).toEqual([Z(2)]);
    expect(ein.bilanz.konflikte).toEqual([]);
    expect(ein.nachher.plan.filter((x) => !["schon"].includes(x.aktion))).toEqual([]);
  });

  it("③ ein zweiter Lauf ändert nichts : keine Zeile, kein Ereignis, keine zweite Sicherung, Exit 0", () => {
    expect(zweit.code).toBe(0);
    expect(zweit.bilanz).toBeNull();
    expect(fpNachZwei).toBe(fpNachEins);
  });

  it("⑥ die Sicherung hält den Ist-Stand vor dem Einspielen", async () => {
    const r = (await sz.db.query(`select art::text, quelle, inhalt from public.sicherungen where quelle = 'skript:staging/schichten-aus-eventlog'`)).rows;
    expect(r).toHaveLength(1);
    expect(r[0].art).toBe("vor_wiederherstellung");
    const z = r[0].inhalt.zeilen;
    const byId = (t) => Object.fromEntries((z[t] || []).map((x) => [x.id, x]));
    expect(byId("schichten")[S(3)]).toMatchObject({ notiz: "KV alt", von: "07:00:00", version: 4 });
    expect(byId("schichten")[S(4)]).toBeTruthy();
    expect(Object.values(byId("schichten")).some((s) => s.source_key === `plan:${W1}:b2:t4`)).toBe(true);
    expect(byId("schichten")[S(1)]).toBeUndefined();
    expect(Object.values(byId("zuweisungen")).map((x) => x.mitarbeiter_id).sort()).toEqual([M1, M3].sort());
    expect(byId("stellungnahmen")[ST1]).toMatchObject({ schicht_id: null });
    expect(r[0].inhalt.bilanz).toBeTruthy();
    expect(ein.sicherung).toBeTruthy();
    // keine sicherung_tabellen-Zeile : wiederherstellung_tabellen() spielt diese Teil-Sicherung nie als ganze Tabelle zurück
    expect((await sz.db.query(`select count(*)::int n from public.sicherung_tabellen where sicherung_id = $1`, [ein.sicherung])).rows[0].n).toBe(0);
  });
});

describe("K4-SCHICHTEN-WIEDERHER · ④ App-Schreibung nach dem Lauf", () => {
  let sz, m, vor, ein, S2X = "50000000-0000-4000-8000-0000000000f2";
  beforeAll(async () => {
    m = await modul();
    sz = await szenario();
    await sz.db.exec(`
      update public.schichten set notiz = 'App nachher' where id = '${S(3)}';
      insert into public.schichten (id, baustelle_id, datum, von, bis, typ, status, notiz, source_key)
        values ('${S2X}', '${B}', '2026-09-29', '08:00', '16:00', 'Tag', 'geplant', 'App neu', 'plan:${W1}:b0:t1');`);
    const z = zugriff(sz.db, []);
    vor = await m.ausfuehren({ argv: ["--ref", STAGING, "--von", sz.von, "--bis", sz.bis], ...z, log: () => {} });
    ein = await m.ausfuehren({ argv: ["--ref", STAGING, "--von", sz.von, "--bis", sz.bis, "--ja"], ...z, log: () => {} });
  }, 120000);
  afterAll(async () => { if (sz) await sz.db.close(); });

  it("Vorschau meldet die Konflikte (Exit 3)", () => {
    expect(vor.code).toBe(3);
    const k = Object.fromEntries(vor.vorschau.konflikte.map((x) => [`${x.tabelle} ${x.ref_id}`, x.grund]));
    expect(Object.keys(k)).toEqual(expect.arrayContaining([`schichten ${S(3)}`, `schichten ${S(2)}`, `schicht_zeilen ${SZ(3)}`]));
  });

  it("--ja überschreibt nicht : App-Werte bleiben, Rest ist zurück, Konflikte gemeldet, Exit 3", async () => {
    expect(ein.code).toBe(3);
    const s = await zeilen(sz.db);
    expect(s.schichten[S(3)].notiz).toBe("App nachher");
    expect(s.schichten[S2X]).toMatchObject({ notiz: "App neu", source_key: `plan:${W1}:b0:t1` });
    expect(s.schichten[S(2)]).toBeUndefined();
    expect(s.schicht_zeilen[SZ(3)]).toBeUndefined();
    // Kinder einer Schicht im Konflikt bleiben, wie die App sie sieht
    expect(Object.values(s.zuweisungen).filter((z) => z.schicht_id === S(3)).map((z) => z.mitarbeiter_id)).toEqual([M3]);
    // der Rest ist zurück
    expect(ohne(s.schichten[S(1)])).toEqual(ohne(sz.vor.schichten[S(1)]));
    expect(ohne(s.schichten[S(6)])).toEqual(ohne(sz.vor.schichten[S(6)]));
    expect(s.stellungnahmen[ST1].schicht_id).toBe(S(1));
    const k = ein.bilanz.konflikte.map((x) => `${x.tabelle} ${x.ref_id}`);
    expect(k).toEqual(expect.arrayContaining([`schichten ${S(3)}`, `schichten ${S(2)}`, `schicht_zeilen ${SZ(3)}`]));
  });
});

describe("K4-SCHICHTEN-WIEDERHER · ⑤ nur Staging", () => {
  it("im Modul : Prod-Ref, fremde Ref, keine Ref → Exit 2, kein lesen, kein schreiben", async () => {
    const m = await modul();
    for (const argv of [["--ref", PRODUKTION], ["--ref", PRODUKTION, "--ja"], ["--ref", "abcdefghijklmnopqrst", "--ja"], []]) {
      const aufrufe = [];
      const r = await m.ausfuehren({ argv, lesen: async (s) => { aufrufe.push(s); return []; }, schreiben: async (s) => { aufrufe.push(s); return []; }, log: () => {} });
      expect(r.code, argv.join(" ")).toBe(2);
      expect(aufrufe).toEqual([]);
    }
  });

  const FALLE = "data:text/javascript,globalThis.fetch=()=>{process.stderr.write('NETZ\\n');process.exit(99)}";
  const lauf = (args, env = {}) => new Promise((fertig) => {
    const k = spawn(process.execPath, ["--import", FALLE, SKRIPT, ...args], { env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env } });
    let aus = ""; k.stdout.on("data", (d) => { aus += d; }); k.stderr.on("data", (d) => { aus += d; });
    k.on("exit", (code) => fertig({ code, aus }));
  });

  it("als Prozess : Exit 2 vor jedem Netz ; nur die Staging-Ref kommt bis zum Netz", async () => {
    const env = { SUPABASE_ACCESS_TOKEN: "erfunden-bank" };
    for (const args of [["--ref", PRODUKTION], ["--ref", PRODUKTION, "--ja"], ["--ref", "abcdefghijklmnopqrst"], ["--ja"], []]) {
      const r = await lauf(args, env);
      expect(r.code, `${args.join(" ")} : ${r.aus}`).toBe(2);
      expect(r.aus).not.toContain("NETZ");
      expect(r.aus).not.toContain("erfunden-bank");
    }
    const ohneToken = await lauf(["--ref", STAGING]);
    expect(ohneToken.code).toBe(2);
    expect(ohneToken.aus).not.toContain("NETZ");
    const st = await lauf(["--ref", STAGING], env);
    expect(st.code, st.aus).toBe(99);
    expect(st.aus).toContain("NETZ");
    expect(st.aus).not.toContain("erfunden-bank");
  }, 60000);
});

// ------------------------------------------------------------
//  DELTA (PRÜFER-21 zu 57f742c7d) : ① die Obergrenze ist halboffen, der
//  Standard 22:10:50Z schließt ein Ereignis um 22:10:49,5 ein und eines um
//  genau 22:10:50 aus ; die Vorschau nennt min(am) und max(am).
//  ② Probe X5 : eine untergeschobene event_log-Zeile mit typ
//  'schichten.delete', aber tabelle 'mitarbeiter', wird ignoriert.
//  Die Ereignisse sind von Hand in event_log gelegt (am frei gesetzt).
// ------------------------------------------------------------
describe("K4-SCHICHTEN-WIEDERHER · Delta : Obergrenze und typ gegen tabelle", () => {
  const X = "50000000-0000-4000-8000-0000000000e1";
  const RAND = "50000000-0000-4000-8000-0000000000e2";
  const Y = "50000000-0000-4000-8000-0000000000e3";
  let db, m, v, ein, maVor;
  const ereignis = (am, typ, tabelle, id, payload) => db.query(
    `insert into public.event_log (am, typ, tabelle, ref_id, payload) values ($1::timestamptz, $2, $3, $4::uuid, $5::jsonb)`,
    [am, typ, tabelle, id, JSON.stringify(payload)]);
  beforeAll(async () => {
    m = await modul();
    db = neueDb();
    await db.exec(`insert into public.baustellen (id, name) values ('${B}', 'Baustelle Bank');
      insert into public.mitarbeiter (id, name) values ('${M1}', 'MA Eins');
      insert into public.schichten (id, baustelle_id, datum, von, bis, typ, status, notiz, source_key) values
        ('${X}', '${B}', '2026-09-30', '07:00', '15:00', 'Tag', 'geplant', 'um 49,5 gelöscht', 'plan:${W1}:b9:t2'),
        ('${RAND}', '${B}', '2026-09-30', '07:00', '15:00', 'Tag', 'geplant', 'um 50,0 gelöscht', 'plan:${W1}:b9:t3');`);
    const zeile = async (id) => (await db.query(`select to_jsonb(s) j from public.schichten s where id = $1`, [id])).rows[0].j;
    const px = await zeile(X);
    const pr = await zeile(RAND);
    await db.exec(`delete from public.schichten where id in ('${X}', '${RAND}')`);   // eigene Ereignisse : heute, außerhalb der Spanne
    await ereignis("2026-10-29T22:10:49.5Z", "schichten.delete", "schichten", X, px);
    await ereignis("2026-10-29T22:10:50Z", "schichten.delete", "schichten", RAND, pr);
    await ereignis("2026-10-29T22:10:40Z", "schichten.delete", "mitarbeiter", Y,
      { ...px, id: Y, name: "untergeschoben", source_key: `plan:${W1}:b9:t9` });
    maVor = (await db.query(`select count(*)::int n from public.mitarbeiter`)).rows[0].n;
    const z = zugriff(db, []);
    v = await m.ausfuehren({ argv: ["--ref", STAGING], ...z, log: () => {} });
    ein = await m.ausfuehren({ argv: ["--ref", STAGING, "--ja"], ...z, log: () => {} });
  }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("① Standard-Spanne 22:10:30Z ≤ am < 22:10:50Z : 22:10:49,5 drin, 22:10:50 draußen ; min/max(am) in der Vorschau", async () => {
    expect(m.STANDARD).toEqual({ von: "2026-10-29T22:10:30Z", bis: "2026-10-29T22:10:50Z" });
    expect(v.code).toBe(0);
    expect(summe(v.vorschau.plan, "schichten", "wiederherstellen")).toBe(1);
    expect(v.vorschau.spanne).toMatchObject({ n: 1, min_am: "2026-10-29T22:10:49.500000Z", max_am: "2026-10-29T22:10:49.500000Z" });
    expect(ein.code).toBe(0);
    const ids = (await db.query(`select id from public.schichten where id in ($1, $2)`, [X, RAND])).rows.map((r) => r.id);
    expect(ids).toEqual([X]);
  });

  it("② X5 : typ 'schichten.delete' mit tabelle 'mitarbeiter' wird ignoriert", async () => {
    expect(v.vorschau.plan.filter((p) => p.tabelle !== "schichten")).toEqual([]);
    expect(v.vorschau.ereignisse.filter((e) => e.typ === "schichten.delete").reduce((a, e) => a + e.n, 0)).toBe(1);
    expect((await db.query(`select count(*)::int n from public.mitarbeiter`)).rows[0].n).toBe(maVor);
    expect((await db.query(`select count(*)::int n from public.schichten where id = $1`, [Y])).rows[0].n).toBe(0);
    expect(ein.bilanz.konflikte).toEqual([]);
  });
});
