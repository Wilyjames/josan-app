// ============================================================
//  DOKUMENTE & BEFÄHIGUNGEN — la reprise (supabase/nur-produktion/
//  20261027_dokumente_zusammen.mjs) jouée à blanc sur PGlite.
//   ① trockenlauf : lit seulement, dit les comptes ;
//   ② --ja sans le bon --erwartet : rien n'est écrit ;
//   ③ --ja --erwartet N : les documents entrent, les deux anciens magasins ne
//     bougent pas, sauvegarde, journal (un par document, conflit, type) ;
//   ④ second passage : rien à faire, rien d'écrit ;
//   ⑤ le bloc a bougé entre lecture et écriture : rien n'est écrit ;
//   ⑥ --rollback : les documents repris sortent, l'échéance reprise revient,
//     ce que l'application a fait depuis reste.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as B from "../../../supabase/nur-produktion/20261027_dokumente_zusammen.mjs";

let db;
const abfrage = async (sql) => { const r = await db.exec(sql); return r.length ? r[r.length - 1].rows : []; };
const block = async (k) => { const r = (await db.query("select value, version from public.app_state where key = $1", [k])).rows[0]; return r ? { v: JSON.parse(r.value), version: Number(r.version) } : null; };
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const still = () => {};

const VERWALTUNG = {
  dokumentTypen: [{ id: "t-sakra", name: "Prüfungsschein 150 SA Sakra", kategorie: "pruefung", pflicht: true, warnungTage: [30, 7] }],
  maDokumente: [{ id: "d1", mitarbeiterId: "m2", typId: "t-sakra", ablaufAm: "2027-01-31", pruefung: { status: "geprueft", wer: "V", am: "2026-01-01" } }],
  schulungen: [], urlaubKonto: {},
};
const PERSONALAKTE = { dokumente: { d1: { dateiId: "f-d1", fname: "d1.pdf", notiz: null } }, medizinischZugriffe: [] };
const FUHRPARK = { fahrzeuge: [{ id: "f1", kennzeichen: "KL-X 1" }], fuehrerscheine: {
  m1: { nummer: "B1", klasse: "B", gueltigBis: "2028-01-01", geprueftAm: "2026-02-01", geprueftVon: "FP" },
  m2: { nummer: "B2", klasse: "BE", gueltigBis: "2026-12-01" },
  geist: { nummer: "B9", klasse: "B", gueltigBis: "2027-01-01" } } };
const QUALIS = [
  { id: "q1", maId: "m1", name: "fit", ablauf: "2027-03-01", fileId: "f-q1", fname: "fit.pdf" },
  { id: "q2", maId: "m2", name: "Prüfungsschein 150 SA Sakra", ablauf: "2027-06-30" },
];
const STAND = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const rein = (k, v, ver) => db.query("insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value, version = excluded.version", [k, JSON.stringify(v), ver]);
  await rein("state:verwaltung", VERWALTUNG, 40);
  await rein("state:personalakte", PERSONALAKTE, 7);
  await rein("state:fuhrpark", FUHRPARK, 12);
  await rein("state:qualis", QUALIS, 3);
  await rein("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Probe Eins" }, { id: "m2", name: "Probe Zwei" }] }, 5);
  for (const k of B.SCHLUESSEL) STAND[k] = (await block(k));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dokumente & Befähigungen · la reprise", () => {
  it("① trockenlauf : rien d'écrit, les comptes", async () => {
    const zeilen = [];
    const r = await B.ausfuehren({ abfrage, log: (s) => zeilen.push(s) });
    expect(r.geschrieben).toBe(false);
    expect(r.plan.n).toMatchObject({ fuehrerscheine: 3, nachweise: 2, neu: 3, konflikt_neuer: 1, typen_neu: 2, dateien: 1, verwaist: 1 });
    expect(r.plan.aenderungen).toBe(4);
    expect(zeilen.join("\n")).toContain("Änderungen (für --erwartet): 4");
    expect(zeilen.join("\n")).not.toMatch(/m1|m2|q1|fit|geist/);         // aucun identifiant ni nom
    expect(zeilen.join("\n")).toContain("ohne Fiche (bleiben im alten Feld): 1");
    for (const k of B.SCHLUESSEL) expect(await block(k)).toEqual(STAND[k]);
  });

  it("② --ja sans le bon --erwartet : rien n'est écrit", async () => {
    expect(await fehler(B.ausfuehren({ abfrage, ja: true, log: still }))).toMatch(/--erwartet \? ≠ 4/);
    expect(await fehler(B.ausfuehren({ abfrage, ja: true, erwartet: "3", log: still }))).toMatch(/≠ 4/);
    expect(await block("state:verwaltung")).toEqual(STAND["state:verwaltung"]);
  });

  it("⑤ le bloc a bougé entre lecture et écriture : rien n'est écrit", async () => {
    let gelesen = false;
    const verschoben = async (sql) => {
      if (gelesen && sql.includes("do $bz$")) await db.query("update public.app_state set version = version + 1 where key = 'state:verwaltung'");
      if (sql.startsWith("select key, value, version")) gelesen = true;
      return abfrage(sql);
    };
    expect(await fehler(B.ausfuehren({ abfrage: verschoben, ja: true, erwartet: "4", log: still }))).toMatch(/a bougé depuis la lecture/);
    await db.query("update public.app_state set version = 40 where key = 'state:verwaltung'");
    expect((await abfrage("select count(*)::int n from pg_namespace where nspname = 'befaehigung_sicherung'"))[0].n).toBe(0);
  });

  it("③ --ja --erwartet 4 : documents repris, anciens magasins intacts, sauvegarde, journal", async () => {
    const r = await B.ausfuehren({ abfrage, ja: true, erwartet: "4", am: new Date("2026-10-27T06:00:00Z"), log: still });
    expect(r.geschrieben).toBe(true);
    expect(r.lauf).toBe("lauf_20261027_060000");
    const v = await block("state:verwaltung");
    expect(v.version).toBe(41);
    expect(v.v.maDokumente.map((d) => d.id).sort()).toEqual(["d1", "dok-fs-m1", "dok-fs-m2", "dok-q-q1"]);
    expect(v.v.maDokumente.find((d) => d.id === "d1")).toMatchObject({ ablaufAm: "2027-06-30" });
    expect(v.v.dokumentTypen.map((t) => t.id)).toEqual(["t-sakra", "typ-fuehrerschein", "typ-nachweis-fit"]);
    const a = await block("state:personalakte");
    expect(a.version).toBe(8);
    expect(a.v.dokumente["dok-q-q1"]).toEqual({ dateiId: "f-q1", fname: "fit.pdf", notiz: null });
    expect(a.v.dokumente.d1).toEqual(PERSONALAKTE.dokumente.d1);
    expect(await block("state:fuhrpark")).toEqual(STAND["state:fuhrpark"]);
    expect(await block("state:qualis")).toEqual(STAND["state:qualis"]);
    const gesichert = await abfrage("select key, version from befaehigung_sicherung.lauf_20261027_060000 order by key");
    expect(gesichert.map((z) => [z.key, Number(z.version)])).toEqual([["state:fuhrpark", 12], ["state:personalakte", 7], ["state:qualis", 3], ["state:verwaltung", 40]]);
    const j = await abfrage(`select aktion, count(*)::int n from public.event_log where quelle_key = '${B.QUELLE_KEY}' group by 1 order by 1`);
    expect(j).toEqual([{ aktion: "befaehigung_konflikt_neuer", n: 1 }, { aktion: "befaehigung_neu", n: 3 }, { aktion: "befaehigung_typ_neu", n: 2 }, { aktion: "befaehigung_verwaist", n: 1 }]);
  });

  it("④ second passage : rien à faire", async () => {
    const r = await B.ausfuehren({ abfrage, ja: true, erwartet: "0", am: new Date("2026-10-27T07:00:00Z"), log: still });
    expect(r.geschrieben).toBe(false);
    expect(r.plan.n).toMatchObject({ neu: 0, schon_da: 3, konflikt_neuer: 0, konflikt_aelter: 1, typen_neu: 0 });
    expect((await block("state:verwaltung")).version).toBe(41);
  });

  it("⑥ --rollback : la reprise sort, l'échéance d'avant revient, le geste fait depuis reste", async () => {
    // l'application, après la reprise : un document neuf
    const v = await block("state:verwaltung");
    v.v.maDokumente.push({ id: "d-spaeter", mitarbeiterId: "m1", typId: "typ-fuehrerschein", ablaufAm: "2029-01-01" });
    await db.query("update public.app_state set value = $1, version = 42 where key = 'state:verwaltung'", [JSON.stringify(v.v)]);
    const trocken = await B.ausfuehren({ abfrage, rollback: true, log: still });
    expect(trocken).toMatchObject({ geschrieben: false, rueckweg: { n: { entfernt: 3, zurueckgesetzt: 1, typen: 2 } } });
    const r = await B.ausfuehren({ abfrage, rollback: true, ja: true, log: still });
    expect(r.geschrieben).toBe(true);
    const nach = await block("state:verwaltung");
    expect(nach.v.maDokumente.map((d) => d.id).sort()).toEqual(["d-spaeter", "d1"]);
    expect(nach.v.maDokumente.find((d) => d.id === "d1")).toEqual(VERWALTUNG.maDokumente[0]);
    // le type du permis sert encore (d-spaeter) ; celui de « fit » sort
    expect(nach.v.dokumentTypen.map((t) => t.id)).toEqual(["t-sakra", "typ-fuehrerschein"]);
    expect((await block("state:personalakte")).v.dokumente).toEqual(PERSONALAKTE.dokumente);
    expect(await abfrage("select relname from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'befaehigung_sicherung'"))
      .toEqual([{ relname: "lauf_20261027_060000_zurueckgenommen" }]);
    expect((await B.ausfuehren({ abfrage, rollback: true, log: still })).rueckweg).toBe(null);
  });
});
