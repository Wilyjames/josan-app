// ============================================================
//  K3-F2-PLANUNG (29.10.2026, #20 6492896022) — PLAN F2 : Planung/Koordination (8)
//  und Kanäle (4) lesbar über die Tür kvs:<d> (Migrationen 20261031094000/094100).
//  Die Recomposition je Domäne × Wert × 16 Rollen deckt w4-lese-tabellen-pglite
//  (lese-faelle.json) ab ; hier, was dort fehlt :
//   ① scripts/domaenen/retest-e.mjs --dom <die 12> trocken : dual → tables → kv,
//     16/16 grün, Parität 0, nichts geschrieben, kein Wert im Log ;
//   ② Mutationsprobe : eine verfälschte Zeile → tables ROT genau für die Rollen,
//     die den Schlüssel lesen, Parität ROT ; angeglichen → grün ;
//   ③ eine Form, die die Spezifikation nicht kennt (state:smart-bilanz als
//     Wurzel-Liste, wie wochenLesen sie noch annimmt) : der KV wird geschrieben,
//     der Fehler landet in kv_spiegel_fehler, die Tür liefert den KV-Wert ;
//   ④ Tabellen ohne Schreib-Policy, nur Lesen ; Standard kv : ohne Schalter
//     liest der Client jeden der 12 Schlüssel aus dem KV.
//  Ohne die Migrationen : ① ② ③ ④ rot (Tabellen und Register fehlen).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluessel } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { retest, ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { KV_LESE_QUELLEN } from "../../data/kvLeseQuellen.js";
import { leseModusFuer, tabellenSchluessel } from "../../data/kvTabellenLesen.js";

const FAELLE = JSON.parse(fs.readFileSync("src/__tests__/w4/lese-faelle.json", "utf8"));
const F2_PLANUNG = ["ketten", "planungsfaelle", "steuerfaelle", "lehren", "finanzen", "distanzmatrix",
  "aufgabenerinnerung", "aufgabenerinnerung_zurueck"];
const F2_KANAELE = ["chatindex", "sakrakanal", "lnklaerung", "smart_bilanz"];
const DOM = [...F2_PLANUNG, ...F2_KANAELE];
const TABELLEN = ["planung_kv_eintraege", "kanal_kv_eintraege"];

const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000009${String(i + 1).padStart(5, "0")}`]));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
let v = 700;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const lesenSql = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const weltFuer = async (rolle) => ({
  kvLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select key, value, version from public.app_state where key = any($1::text[])", [keys]))).map((z) => [z.key, z])),
  tuerLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select * from public.kv_tabellen_lesen($1::text[])", [keys]))).map((z) => [z.key, z])),
  eigenLesen: async (key) => (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r,
  schluesselMitPraefix: async (p) => (await als(rolle, () => q("select key from public.app_state where key like $1 || '%'", [p]))).map((z) => z.key),
});
const abdruck = async () => ({
  kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
  t: await q(`select (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.planung_kv_eintraege t) p,
                     (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.kanal_kv_eintraege t) k`),
  cfg: await q("select key, value from public.app_config order by key"),
});
const alle = (m) => setze("read_from", m === "kv" ? {} : Object.fromEntries(DOM.map((d) => ["kvs:" + d, m])));
// wer den Schlüssel als KV lesen darf (Seed-Stand), aus der RLS selbst
const leser = async (key) => {
  const r = [];
  for (const rolle of ROLLEN) if ((await als(rolle, () => q("select 1 from public.app_state where key = $1", [key]))).length) r.push(rolle);
  return r.sort();
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f2-pl')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2pl.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f2-pl', 'Rolle Probe')", [SUB[r], r + "@f2pl.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2pl.test", r]);
  }
  await setze("kv_spiegel", Object.fromEntries(DOM.map((d) => [d, "an"])));
  // anlegen (a), dann ändern (b) : der Spiegel arbeitet den Unterschied ab
  for (const d of DOM) { await kv(FAELLE[d].key, FAELLE[d].a); await kv(FAELLE[d].key, FAELLE[d].b); }
  for (const d of DOM) await q("select public.kv_lese_paritaet($1, true)", [d]);   // lese-schalter form
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-F2-PLANUNG · Plan F2 Planung/Koordination + Kanäle", () => {
  it("① retest-e.mjs --dom <12> trocken : dual → tables → kv grün 16/16, Parität 0, nichts geschrieben, kein Wert im Log", async () => {
    const logs = [];
    for (const m of ["dual", "tables", "kv"]) {
      await alle(m);
      const vorher = await abdruck();
      const aus = await retest({ weltFuer, modus: m, domaenen: DOM, lesenSql, log: (t) => logs.push(t) });
      expect(aus.befunde, m).toBeUndefined();
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.zusammenfassung, m).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0, paritaetGruen: true });
      expect(aus.paritaet.map((p) => p.dom).sort(), m).toEqual([...DOM].sort());
      const master = aus.rollen.find((r) => r.rolle === "master").domaenen;
      for (const d of DOM) expect(master[d], `${m}/${d}`).toMatchObject({ schluessel: 1, gleich: 1 });
      expect(await abdruck(), `${m} : der Retest schreibt nichts`).toEqual(vorher);
    }
    const text = logs.join("\n");
    for (const verboten of ["Bäcker", "Übergabe", "Köln", "Sakra Jürgen", "820.5", "@f2pl.test", "konv-2"]) expect(text, verboten).not.toContain(verboten);
  }, 120000);   // train 5 : trois passes du décor PGlite, > 20 s sous la suite

  it("② Mutationsprobe : eine verfälschte Zeile → tables ROT für genau die Leser, Parität ROT ; angeglichen → grün", async () => {
    await alle("tables");
    const erwartet = await leser("state:finanzen");
    expect(erwartet.length).toBeGreaterThan(1);
    expect(erwartet).not.toContain("mitarbeiter");
    await q(`update public.planung_kv_eintraege set daten = jsonb_set(daten, '{betrag}', '1')
              where quelle = 'state:finanzen' and teil = 'ausgaben' and eintrag_id = 'a1'`);
    const rot = await retest({ weltFuer, modus: "tables", domaenen: DOM, lesenSql });
    expect(rot.gruen).toBe(false);
    expect(rot.rollen.filter((r) => !r.gruen).map((r) => r.rolle).sort()).toEqual(erwartet);
    expect(rot.paritaet.find((p) => p.dom === "finanzen").gruen).toBe(false);
    expect(rot.paritaet.filter((p) => p.dom !== "finanzen").every((p) => p.gruen)).toBe(true);
    await q("select public.kv_spiegel_angleichen('finanzen', true)");   // Deploy-Agent, wie beim Einschalten
    expect((await retest({ weltFuer, modus: "tables", domaenen: DOM, lesenSql })).gruen).toBe(true);
  });

  it("③ fremde Form (smart-bilanz als Wurzel-Liste) : KV geschrieben, Fehler notiert, die Tür liefert den KV", async () => {
    await alle("dual");
    const vorher = (await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'smart_bilanz'"))[0].n;
    const alt = [{ woche: "2026-W40", file: [] }];
    await kv("state:smart-bilanz", alt);
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:smart-bilanz'"))[0].value)).toEqual(alt);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'smart_bilanz'"))[0].n).toBeGreaterThan(vorher);
    const t = (await weltFuer("chefin").then((w) => w.tuerLesen(["state:smart-bilanz"])))["state:smart-bilanz"];
    expect({ quelle: t.quelle, value: JSON.parse(t.value) }).toEqual({ quelle: "kv", value: alt });
    await kv("state:smart-bilanz", FAELLE.smart_bilanz.b);   // zurück in die Form der Anwendung
  });

  it("④ Tabellen nur lesbar (keine Schreib-Policy, kein Schreibrecht) ; ohne Schalter liest der Client alle 12 aus dem KV", async () => {
    for (const t of TABELLEN) {
      const pol = await q("select cmd from pg_policies where schemaname = 'public' and tablename = $1", [t]);
      expect(pol.map((p) => p.cmd), t).toEqual(["SELECT"]);
      // echte Schreibprobe als master : RLS ohne Schreib-Policy weist ab, ändert nichts
      const vorher = await abdruck();
      let fehler = null;
      try { await als("master", () => q(`insert into public.${t} (quelle, teil, eintrag_id, daten) values ('state:ketten', '', 'x', '{}')`)); }
      catch (e) { fehler = String(e.message || e); }
      expect(fehler, `${t} insert`).toMatch(/row-level security|permission denied/);
      const upd = await als("master", () => q(`update public.${t} set daten = '{}' returning 1`));
      const del = await als("master", () => q(`delete from public.${t} returning 1`));
      expect([upd.length, del.length], `${t} update/delete`).toEqual([0, 0]);
      expect(await abdruck(), t).toEqual(vorher);
    }
    const keys = DOM.map((d) => KV_LESE_QUELLEN[d].schluessel);
    const ohne = () => undefined;
    for (const k of keys) expect(leseModusFuer(k, ohne), k).toBe("kv");
    for (const d of DOM) {
      const nur = (x) => (x === "kvs:" + d ? "tables" : undefined);
      expect(leseModusFuer(KV_LESE_QUELLEN[d].schluessel, nur), d).toBe("tables");
      for (const k of keys.filter((x) => x !== KV_LESE_QUELLEN[d].schluessel)) expect(leseModusFuer(k, nur), `${d}→${k}`).toBe("kv");
    }
    expect(tabellenSchluessel(keys, ohne)).toEqual(tabellenSchluessel(keys, () => "kv"));
  });

  // 29.10.2026 · PRÜFER-5 6493440092 Befund 1 : die Lese-Regel der Tabellen selbst (direktes select über REST,
  // ohne die Tür). Gegenprobe : Policy `using (true)` → dieser Fall rot.
  it("⑤ Tabellen-RLS : Policy = app_state_lesbar(quelle) ; wer den KV nicht liest, sieht direkt 0 Zeilen, Leser > 0", async () => {
    for (const t of TABELLEN) {
      const pol = await q("select policyname, cmd, qual from pg_policies where schemaname = 'public' and tablename = $1", [t]);
      expect(pol.map((p) => [p.policyname, p.cmd]), t).toEqual([[t + "_lesen", "SELECT"]]);
      expect(nachSchluessel(pol[0].qual).replace(/\s+/g, ""), t).toBe("app_state_lesbar(quelle)");
    }
    for (const d of DOM) await kv(FAELLE[d].key, FAELLE[d].a);   // jede Quelle mit mindestens einer Zeile
    let ohne = 0;
    let mit = 0;
    for (const d of DOM) {
      const { key } = FAELLE[d];
      const tabelle = KV_LESE_QUELLEN[d].tabelle;
      const gesamt = (await q(`select count(*)::int n from public.${tabelle} where quelle = $1`, [key]))[0].n;
      expect(gesamt, `${d} Zeilen`).toBeGreaterThan(0);
      const darf = await leser(key);
      for (const rolle of ROLLEN) {
        const n = (await als(rolle, () => q(`select count(*)::int n from public.${tabelle} where quelle = $1`, [key])))[0].n;
        if (darf.includes(rolle)) { expect(n, `${d}/${rolle} Leser`).toBe(gesamt); mit += 1; }
        else { expect(n, `${d}/${rolle} ohne KV-Leserecht`).toBe(0); ohne += 1; }
      }
    }
    // state:finanzen ist lesegeschützt (finanzen.daten_lesen) : es gibt Rollen ohne Leserecht, sonst prüfte der Fall nichts
    expect((await leser("state:finanzen")).length).toBeLessThan(ROLLEN.length);
    expect(ohne).toBeGreaterThan(0);
    expect(mit).toBeGreaterThan(0);
  });
});
