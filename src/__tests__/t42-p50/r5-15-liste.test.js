// ============================================================
//  P52 · R5-15 (train 42) — le Lohn-Manager revoit les pointages de la semaine dupliquée
//  d'octobre. Ordre du propriétaire, via M4 → M5 (…7md2, 14.11). Le GESTE est fait par le
//  Lohn-Manager DANS L'APP (scripts/paie/r5-15/CHEMIN.md), jamais par SQL.
//  Outil : scripts/paie/r5-15/r5-15-bloecke.sql (2 SELECT) + r5-15-liste.mjs (la liste, HORS du dépôt).
//  Ce banc : PGlite + toutes les migrations + un monde INVENTÉ (aucune donnée réelle). Il prouve :
//   ① deux blocs, chacun UNE requête SELECT, sans mot d'écriture ;
//   ② lecture seule : aucune table ne change ;
//   ③ la liste nomme exactement les pointages des Kästen ≥ la cible d'une duplication AU MILIEU,
//      et rien pour une duplication en fin de semaine ;
//   ④ la liste LISIBLE ne porte que des clés et des positions : ni nom, ni heure ;
//   ⑤ le jour se lit en date quand l'étiquette de semaine est « jj.mm-jj.mm.aa » ;
//   ⑥ la liste ne s'écrit jamais dans le dépôt.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../../lib/woche.js";
import { bloeckeLesen, liste, tagDatum, schreiben } from "../../../scripts/paie/r5-15/r5-15-liste.mjs";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/paie/r5-15/r5-15-bloecke.sql"), "utf8");
const TAG = "12.10-18.10.26";        // semaine dupliquée au milieu (Kasten 1 → cible 1)
const TAG_ENDE = "19.10-25.10.26";   // duplication EN FIN de semaine : rien à revoir
const NAMEN = ["Testa Alpha", "Testb Beta", "Testc Gamma"];
const woche = (tag) => ({ tag, monday: null, blocks: [
  { addr: "Baustelle Eins", titles: ["K1"], days: [{ uhrzeit: "07:00-15:00" }], pers: [{ perDay: [{ funktion: "Helfer", gemeldet: NAMEN[0] }] }] },
  { addr: "Baustelle Zwei", titles: ["K2"], days: [{ uhrzeit: "08:00-16:00" }, { uhrzeit: "08:00-16:00" }],
    pers: [{ perDay: [{ funktion: "Helfer", gemeldet: NAMEN[1] }, { funktion: "Helfer", gemeldet: NAMEN[1] }] }, { perDay: [{ funktion: "VA" }] }] },
] });
const IST = {
  [`${TAG}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok" },   // Kasten 0 < cible 1 : pas exposé
  [`${TAG}_1_0_0`]: { von: "07:30", bis: "15:45", st: "ok" },   // exposé
  [`${TAG}_1_1_0`]: { von: "07:30", bis: "15:45", st: "ok" },   // exposé
  [`${TAG}_1_0_1`]: { von: "09:10", bis: "17:20", st: "ok" },   // exposé, case vide au plan
  [`${TAG_ENDE}_1_0_0`]: { von: "07:00", bis: "15:00", st: "ok" },
};

let db, bloecke, res, vorher, nachher, schreibVersuch;
const zaehlen = async () => {
  const t = (await db.query("select tablename from pg_tables where schemaname='public' order by 1")).rows.map((r) => r.tablename);
  const out = {};
  for (const n of t) out[n] = Number((await db.query(`select count(*)::int as n from public."${n}"`)).rows[0].n);
  return out;
};
const setze = (k, v) => db.query("insert into public.app_state(key,value) values ($1,$2) on conflict (key) do update set value=excluded.value", [k, JSON.stringify(v)]);

beforeAll(async () => {
  bloecke = bloeckeLesen(SQL);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await setze("plan:week:" + TAG, packWeek(woche(TAG)));
  await setze("plan:week:" + TAG_ENDE, packWeek(woche(TAG_ENDE)));
  await setze("state:ist", IST);
  await db.query("insert into public.event_log (am, typ, aktion, domaene, ref_text, payload) values ('2026-10-14T09:00:00Z','kv','kasten_dupliziert','plan',$1,$2),('2026-10-21T09:00:00Z','kv','kasten_dupliziert','plan',$3,$4)",
    [TAG, JSON.stringify({ details: { woche: TAG, quelleBlock: 0, zielBlock: 1, ansEnde: false } }), TAG_ENDE, JSON.stringify({ details: { woche: TAG_ENDE, quelleBlock: 0, zielBlock: 1, ansEnde: true } })]);
  vorher = await zaehlen();
  res = {};
  for (const b of bloecke) {
    await db.exec("begin transaction read only");
    try { res[b.id] = (await db.query(b.sql)).rows; } finally { await db.exec("rollback"); }
  }
  await db.exec("begin transaction read only");
  try { await db.exec("insert into public.lohn_konfig default values"); schreibVersuch = "accepté"; } catch { schreibVersuch = "refusé"; }
  await db.exec("rollback");
  nachher = await zaehlen();
}, 240000);

describe("P52 · R5-15 — la liste des pointages à revoir", () => {
  it("① deux blocs (LISTE, DETAIL), chacun UNE requête SELECT sans mot d'écriture", () => {
    expect(bloecke.map((b) => b.id)).toEqual(["LISTE", "DETAIL"]);
    for (const b of bloecke) {
      expect(b.sql).toMatch(/^(with|select)\b/i);
      const nu = b.sql.replace(/--[^\n]*/g, "").replace(/'[^']*'/g, "''");
      expect(nu).not.toMatch(/\b(insert|update|delete|merge|create|alter|drop|truncate|grant|revoke|copy|call|do|lock|vacuum|set)\b/i);
      expect(nu.includes(";")).toBe(false);
    }
  });
  it("② lecture seule : la transaction refuse une écriture, et aucune table ne change", () => {
    expect(schreibVersuch).toBe("refusé");
    expect(nachher).toEqual(vorher);
  });
  it("③ exactement les pointages des Kästen ≥ la cible, et rien pour la duplication en fin de semaine", () => {
    expect(res.LISTE.map((r) => r.ist_key)).toEqual([`${TAG}_1_0_0`, `${TAG}_1_0_1`, `${TAG}_1_1_0`]);
    expect(res.LISTE.find((r) => r.ist_key === `${TAG}_1_0_1`).leere_zelle).toBe(true);
    expect(res.LISTE.find((r) => r.ist_key === `${TAG}_1_0_0`).leere_zelle).toBe(false);
    expect(res.DETAIL.map((r) => r.ist_key)).toEqual(res.LISTE.map((r) => r.ist_key));
    expect(res.DETAIL[0].adresse).toBe("Baustelle Zwei");
  });
  it("④ la liste LISIBLE : clés et positions, ni nom ni heure ; le privé garde de quoi retrouver la ligne", () => {
    const { lisible, privat, anzahl } = liste(res);
    expect(anzahl).toBe(3);
    for (const n of NAMEN) expect(lisible).not.toContain(n);
    expect(lisible).not.toMatch(/\d{1,2}:\d{2}/);
    expect(lisible).not.toContain("Baustelle Zwei");
    for (const z of lisible.split("\n").filter((l) => l.startsWith("| 2026-10 "))) expect(z).toMatch(/^\| 2026-10 \| 12\.10-18\.10\.26 \| 12\.10-18\.10\.26_\d+_\d+_\d+ \| \d+ \| \d{4}-\d{2}-\d{2} \| \d+ \| (ja|nein) \|$/);
    expect(privat).toContain(NAMEN[1]);
    expect(privat).toContain("07:30");
  });
  it("⑤ le jour en date : lundi de « jj.mm-jj.mm.aa » + l'index du jour", () => {
    expect(tagDatum("12.10-18.10.26", 0)).toBe("2026-10-12");
    expect(tagDatum("12.10-18.10.26", 1)).toBe("2026-10-13");
    expect(tagDatum("29.12-04.01.27", 0)).toBe("2026-12-29");   // lundi de l'année d'avant (n°191)
    expect(tagDatum("KW37-2026", 2)).toBe(null);
  });
  it("⑤bis rien à revoir : la liste le DIT", () => {
    const r = liste({ LISTE: [], DETAIL: [] });
    expect(r.anzahl).toBe(0);
    expect(r.lisible).toContain("Aucun pointage à revoir.");
  });
  it("⑥ jamais dans le dépôt ; hors du dépôt, deux fichiers", () => {
    expect(() => schreiben(liste(res), path.join(process.cwd(), "tmp-r515"))).toThrow(/dépôt/);
    const aus = fs.mkdtempSync(path.join(os.tmpdir(), "r515-banc-"));
    const f = schreiben(liste(res), aus);
    expect(f.map((x) => path.basename(x)).sort()).toEqual(["R5-15-LISIBLE.md", "R5-15-PRIVE.md"]);
    fs.rmSync(aus, { recursive: true, force: true });
    expect(fs.existsSync(path.join(process.cwd(), "tmp-r515"))).toBe(false);
  });
});
