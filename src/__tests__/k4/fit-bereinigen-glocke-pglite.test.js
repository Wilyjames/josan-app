// ============================================================
//  29.10.2026 · K4-NOTIF-WERKZEUGE (Koordinator #43 6501224852) —
//  scripts/stammdaten/fit-bereinigen.mjs UNTER read_from["notifications:kv"] = "aus".
//
//  Mit dem Schalter « aus » ist `state:notifv2` eine EINGEFRORENE Kopie : die
//  App liest und zieht die Glocken in der Tabelle `notifications` zurück
//  (glocke_meldungen / glocke_zurueckziehen). Das Werkzeug las und schrieb
//  aber weiter die Kopie — es hätte die Glocken der 21 entfernten Fiches in
//  der Tabelle stehen lassen und eine Kopie umgeschrieben, die niemand liest.
//
//  Gespielt auf PGlite mit allen Migrationen, durch DIESELBE Tür wie das
//  Werkzeug (`sql(welt, text)`, eine Anweisung je Aufruf) :
//   ① aus, --anwenden : Tabelle bereinigt (alle Empfänger), Kopie unberührt,
//     keine SQL nennt state:notifv2, die Photo trägt die zurückgezogenen Ids ;
//   ② aus, à blanc : nichts geschrieben, die Zahl der Tabelle gesagt ;
//   ③ aus, --wiederherstellen : genau diese Glocken kommen zurück, die Kopie
//     bleibt unberührt ;
//   ④ an (Schlüssel fehlt) : wie heute — die Kopie wird bereinigt, die
//     Tabelle bleibt ;
//   ⑤ notifications = kv mit « aus » : kvAus gilt nur unter tables — wie heute.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { fitBereinigen } from "../../../scripts/stammdaten/fit-bereinigen.mjs";

const MASTER = "00000000-0000-4000-8000-00000fb00001";
const VERW = "00000000-0000-4000-8000-00000fb00002";
let db;
let saetze;
const sql = async (_welt, q) => { saetze.push(q); return (await db.query(q)).rows; };
const ruhig = { log: () => {}, fehler: () => {} };
//  NOMS-3f : la vraie liste vit hors dépôt (privat/) ; le banc passe la sienne, FICTIVE, même nombre (21).
const FIKTIV = Array.from({ length: 21 }, (_, i) => ({ id: `fikt${String(i + 1).padStart(3, "0")}`, name: `Mitarbeiter ${String(i + 1).padStart(2, "0")}` }));
const lauf = (opt = {}) => fitBereinigen({ sql, welt: "production", weltKurz: "prod", ...ruhig, entfernt: FIKTIV, doublon: null, ...opt });

//  Die Kopie : eingefroren, mit einer Glocke, die die Tabelle schon nicht mehr kennt.
const KOPIE = [
  { id: "alt-kv:1", an: "dispo:verwaltung", typ: "dokument_ablauf", titel: "FIT läuft ab", text: "Mitarbeiter 07: FIT läuft ab" },
  //  bleibt:1 ist absichtlich KEINE Glocke eines Dokuments (typ « nachricht ») : droits-fuites M-2
  //  (trg_13_notifv2_ohne_stueck, 20261106120500) entfernt jede Glocke eines Stücks aus state:notifv2,
  //  gewollt. Der Banc prüft weiter, dass eine Glocke, die nicht zu bereinigen ist, in der Kopie bleibt.
  { id: "bleibt:1", an: "dispo:verwaltung", typ: "nachricht", titel: "FIT läuft ab", text: "Peter Bleibt: FIT läuft ab" },
];
//  Die Tabelle : [quelle_id, an, text, Empfänger]
const ZEILEN = [
  ["dok-ablauf:fikt001:fit", "ma:fikt001", "Deine FIT läuft ab", [MASTER, VERW]],
  ["fit-neu:1", "dispo:verwaltung", "Mitarbeiter 10: FIT läuft ab", [MASTER, VERW]],
  ["bleibt:1", "dispo:verwaltung", "Peter Bleibt: FIT läuft ab", [MASTER, VERW]],
];
const WEG = ["dok-ablauf:fikt001:fit", "fit-neu:1"];

async function welt(readFrom) {
  await db.query("delete from public.notifications");
  await db.query("delete from public.app_state where key like 'backup:fit-bereinigen:%'");
  const kv = { "state:verwaltung": { maDokumente: [], maFunktionen: {}, dokumentTypen: [] },
    "app:stammdaten": { mitarbeiter: [{ id: "bleibt", name: "Peter Bleibt" }], austritte: {} },
    "state:notifv2": KOPIE };
  for (const [k, v] of Object.entries(kv))
    await db.query(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 7, now())
      on conflict (key) do update set value = excluded.value, version = 7`, [k, JSON.stringify(v)]);
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(readFrom)]);
  for (const [q, an, text, empf] of ZEILEN) for (const e of empf)
    await db.query(`insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, an, push_gesendet_am)
      values ($1, 'dokument_ablauf', 'FIT läuft ab', $2, $3, $4, now())`, [e, text, q, an]);
  saetze = [];
}
const kopie = async () => (await db.query("select value, version from public.app_state where key = 'state:notifv2'")).rows[0];
const zurueckgezogen = async () => (await db.query(
  "select quelle_id, count(*)::int as n from public.notifications where zurueckgezogen_am is not null group by quelle_id order by quelle_id")).rows;
const photo = async () => {
  const r = (await db.query("select key, value from public.app_state where key like 'backup:fit-bereinigen:%'")).rows[0];
  return r ? { ts: r.key.slice("backup:fit-bereinigen:".length), p: typeof r.value === "string" ? JSON.parse(r.value) : r.value } : null;
};
const AUS = { notifications: "tables", "notifications:kv": "aus" };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, email, drole] of [[MASTER, "m@fb.test", "master"], [VERW, "v@fb.test", "verwaltung"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, email, drole]);
  }
}, 240000);
afterAll(async () => { await db?.close(); });

describe("fit-bereinigen unter notifications:kv = aus — die Tabelle, nicht die Kopie", () => {
  beforeEach(async () => { await welt(AUS); });

  it("① --anwenden : Tabelle bereinigt (alle Empfänger), Kopie unberührt, kein Satz nennt state:notifv2", async () => {
    const vorher = await kopie();
    expect(await lauf({ anwenden: true })).toBe(0);
    expect(await zurueckgezogen()).toEqual(WEG.slice().sort().map((q) => ({ quelle_id: q, n: 2 })));
    const nachher = await kopie();
    expect(nachher.version).toBe(vorher.version);
    expect(nachher.value).toEqual(vorher.value);
    expect(saetze.filter((q) => q.includes("state:notifv2"))).toEqual([]);
    const { p } = await photo();
    expect(Object.keys(p.schluessel).sort()).toEqual(["app:stammdaten", "state:verwaltung"]);
    expect(p.glocke && p.glocke.quelle).toBe("tabelle");
    expect([...p.glocke.ids].sort()).toEqual(WEG.slice().sort());
    // die beiden anderen Schlüssel werden wie bisher geschrieben
    const v = (await db.query("select key, version from public.app_state where key in ('state:verwaltung','app:stammdaten') order by key")).rows;
    expect(v.map((x) => x.version)).toEqual([8, 8]);
  });

  it("② à blanc : nichts geschrieben, die Zahl aus der Tabelle gesagt", async () => {
    const zeilen = [];
    expect(await lauf({ log: (s) => zeilen.push(String(s)) })).toBe(0);
    expect(await zurueckgezogen()).toEqual([]);
    expect((await kopie()).version).toBe(7);
    expect(zeilen.join("\n")).toMatch(/avis de la cloche \(table notifications\) : 2/);
    expect(saetze.filter((q) => q.includes("state:notifv2"))).toEqual([]);
  });

  it("③ --wiederherstellen : genau diese Glocken kommen zurück, die Kopie bleibt", async () => {
    expect(await lauf({ anwenden: true })).toBe(0);
    const { ts } = await photo();
    saetze = [];
    expect(await lauf({ anwenden: true, wiederherstellen: ts })).toBe(0);
    expect(await zurueckgezogen()).toEqual([]);
    expect((await kopie()).version).toBe(7);
    expect(saetze.filter((q) => q.includes("state:notifv2"))).toEqual([]);
  });

  it("③bis eine ALTE Photo mit state:notifv2 schreibt unter « aus » die Kopie nicht zurück", async () => {
    await db.query(`insert into public.app_state (key, value, version, updated_at) values ('backup:fit-bereinigen:alt', $1, 1, now())`,
      [JSON.stringify({ schluessel: { "state:notifv2": { value: "[]", version: 3 } } })]);
    expect(await lauf({ anwenden: true, wiederherstellen: "alt" })).toBe(0);
    expect((await kopie()).version).toBe(7);
  });
});

describe("Gegenprobe : ohne « aus » wie heute", () => {
  for (const [name, karte] of [["④ an (Schlüssel fehlt)", { notifications: "tables" }], ["⑤ notifications = kv", { notifications: "kv", "notifications:kv": "aus" }]]) {
    it(name + " : die Kopie wird bereinigt, die Tabelle bleibt", async () => {
      await welt(karte);
      expect(await lauf({ anwenden: true })).toBe(0);
      const k = await kopie();
      expect(k.version).toBe(8);
      const liste = typeof k.value === "string" ? JSON.parse(k.value) : k.value;
      expect(liste.map((n) => n.id)).toEqual(["bleibt:1"]);
      expect(await zurueckgezogen()).toEqual([]);
      const { p } = await photo();
      expect(Object.keys(p.schluessel)).toContain("state:notifv2");
      expect(p.glocke).toBeUndefined();
    });
  }
});
