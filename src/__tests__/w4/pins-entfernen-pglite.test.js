// ============================================================
//  W4 · Release 3.2 (27.10.2026) — LES PIN QUITTENT LE SERVEUR.
//
//  Le script supabase/nur-produktion/20261027_pins_entfernen.mjs (Deploy-Agent
//  seul, après 3.2), joué sur PGlite avec toutes les migrations :
//   ① trockenlauf : un nombre par catégorie, jamais une valeur ;
//   ② --erwartet faux → rien n'est écrit ;
//   ③ écriture : dispoPin parti, rollen à "", fiches sans pin (clé ET table),
//     le reste de la clé intact, version +1, sauvegarde + journal (nombres) ;
//   ④ second passage refusé (idempotent) ; trockenlauf à zéro ;
//   ⑤ retour : chaque PIN revient là où il manque, un PIN posé depuis reste ;
//     sauvegarde retirée ; le Demo (demo:app:stammdaten) n'est jamais touché.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as P from "../../../supabase/nur-produktion/20261027_pins_entfernen.mjs";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const KEY = "app:stammdaten";
// valeurs de banc, pas des PIN réels
const WERT = { dispoPin: "B-D", chefTel: "C", rollen: { teamleiter: "B-T", lohn: "", chefin: "B-C" },
  mitarbeiter: [{ id: "pe-1", name: "Anna", pin: "B-1", tel: "1" }, { id: "pe-2", name: "Bert", tel: "2" },
    { name: "Ohne Id", pin: "B-3" }] };
const sd = async (key = KEY) => {
  const r = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  return r ? { v: JSON.parse(r.value), version: Number(r.version) } : null;
};
const trocken = async () => Object.fromEntries((await q(P.trockenSql())).map((z) => [z.art, Number(z.n)]));
const tabPins = async () => (await q("select count(*)::int n from public.mitarbeiter where pin is not null"))[0].n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 3)
           on conflict (key) do update set value = excluded.value, version = 3`, [KEY, JSON.stringify(WERT)]);
  await q(`insert into public.app_state (key, value, version) values ('demo:app:stammdaten', $1, 1)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT)]);
  await q("delete from public.mitarbeiter where source_key in ('pe-t1', 'pe-t2')");
  await q("insert into public.mitarbeiter (name, source_key, pin) values ('Tab Eins', 'pe-t1', 'B-T1'), ('Tab Zwei', 'pe-t2', null)");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.2 · PINs entfernen (Skript)", () => {
  let vorher;
  it("① trockenlauf : un nombre par catégorie", async () => {
    vorher = await trocken();
    expect(vorher).toMatchObject({ dispoPin: 1, rolle: 2, fiche_kv: 2 });
    expect(vorher.fiche_tabelle).toBe(await tabPins());
    const zeilen = await q(P.trockenSql());
    expect(JSON.stringify(zeilen)).not.toMatch(/B-/);   // aucune valeur ne sort
  });

  it("② --erwartet faux : rien n'est écrit", async () => {
    const gesamt = Object.values(vorher).reduce((s, n) => s + n, 0);
    expect(await fehler(q(P.anwendenSql({ erwartet: gesamt + 1 })))).toMatch(/rien n'est écrit/);
    expect((await sd()).v).toEqual(WERT);
    expect(() => P.anwendenSql({ erwartet: -1 })).toThrow();
  });

  it("③ écriture : plus aucun PIN, le reste intact, sauvegarde et journal", async () => {
    const gesamt = Object.values(vorher).reduce((s, n) => s + n, 0);
    await q(P.anwendenSql({ erwartet: gesamt }));
    const s = await sd();
    expect(s.version).toBe(4);
    expect(s.v.dispoPin).toBeUndefined();
    expect(s.v.rollen).toEqual({ teamleiter: "", lohn: "", chefin: "" });
    expect(s.v.mitarbeiter).toEqual([{ id: "pe-1", name: "Anna", tel: "1" }, { id: "pe-2", name: "Bert", tel: "2" }, { name: "Ohne Id" }]);
    expect(s.v.chefTel).toBe("C");
    expect(await tabPins()).toBe(0);
    expect((await q(`select count(*)::int n from ${P.SICHERUNG}`))[0].n).toBe(gesamt);
    const j = (await q("select payload from public.event_log where typ = 'sicherung.pins_entfernt'"))[0].payload;
    const pl = typeof j === "string" ? JSON.parse(j) : j;
    expect(pl).toMatchObject({ gesamt, dispoPin: 1, rollen: 2, fichen_kv: 2 });
    expect(JSON.stringify(pl)).not.toMatch(/B-/);
    expect((await sd("demo:app:stammdaten")).v).toEqual(WERT);   // le Demo garde ses PIN
  });

  it("④ second passage refusé ; trockenlauf à zéro", async () => {
    expect(await fehler(q(P.anwendenSql({ erwartet: 0 })))).toMatch(/déjà passée/);
    const t = await trocken();
    expect(Object.values(t).every((n) => n === 0)).toBe(true);
  });

  it("⑤ retour : chaque PIN revient là où il manque ; un PIN posé depuis reste", async () => {
    const s = await sd();
    s.v.rollen.chefin = "B-NEU";
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify(s.v), KEY]);
    await q(P.rollbackSql());
    const r = await sd();
    expect(r.v.dispoPin).toBe("B-D");
    expect(r.v.rollen).toEqual({ teamleiter: "B-T", lohn: "", chefin: "B-NEU" });
    expect(r.v.mitarbeiter.map((m) => m.pin)).toEqual(["B-1", undefined, "B-3"]);
    expect(await tabPins()).toBeGreaterThanOrEqual(1);
    expect((await q(`select to_regclass('${P.SICHERUNG}') t`))[0].t).toBeNull();
    expect(await fehler(q(P.rollbackSql()))).toMatch(/aucune sauvegarde/);
  });
});
