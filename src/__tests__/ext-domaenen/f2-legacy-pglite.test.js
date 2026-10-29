// ============================================================
//  K4-F2-LEGACY (29.10.2026, #43 6492896406) — PLAN F2, LEGACY OHNE TOR
//  (docs/EXT-DOMAENEN-EF.md §3, BUGS-947 L15) : state:anwesen, state:brett,
//  state:brettack, state:durchfuehrung, state:anschlaege,
//  state:anschlag_lesungen — bisher ohne Spiegel, ohne Lesequelle.
//  Migration 20261031096000_ext_f2_legacy_form.sql.
//
//  Je Domäne :
//   ⓪ Standard kv : ohne read_from["kvs:<d>"] liest der Client wie 3.5.5
//     (leseModusFuer = kv), die Tür antwortet mit quelle kv ; der Spiegel
//     ist ohne app_config.kv_spiegel.<d> AUS (die Tabelle bleibt leer) ;
//   ① die Migration lief mit ALLEN Migrationen auf PGlite : Tabelle,
//     kvs_<d>, kvs_<d>_paritaet, Spiegel-Register, Lese-Register ;
//   ② rejouierbar : ein zweiter Lauf wirft nicht, die Register und die
//     Zeilen bleiben gleich ;
//   ③ kv4_spiegeln hält KV und Tabelle gleich (anlegen, ändern/entfernen,
//     leeren) : Register-Parität fehlt = ueberzaehlig = abweichend = 0,
//     kein Spiegelfehler ;
//   ④ die Lesequelle kv4 liefert dasselbe wie kv : tables / dual / Rückweg
//     kv × 16 Rollen (Wert UND Version ; verweigert → Part oder nichts) ;
//   ⑤ Client-Register = Server-Register ; keine Schreib-Policy ;
//   ⑥ Retest trocken (scripts/domaenen/retest-e.mjs --dom <d>) : dual →
//     tables → kv grün, Parität 0.
//  Ohne die Migration : alles außer ⓪ (Client-Teil) rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL_KV4 } from "../../data/kvSpiegelKv4.js";
import { leseModusFuer } from "../../data/kvTabellenLesen.js";
import { retest } from "../../../scripts/domaenen/retest-e.mjs";
import { F2_LEGACY, F2_SCHLUESSEL, F2_WERTE } from "./_f2-legacy-werte.js";

const MIGRATION = "20261031096000_ext_f2_legacy_form.sql";
const TABELLE = {
  anwesen: "durchfuehrung_kv_eintraege", durchfuehrung: "durchfuehrung_kv_eintraege",
  brett: "anschlag_kv_eintraege", brettack: "anschlag_kv_eintraege",
  anschlaege: "anschlag_kv_eintraege", anschlag_lesungen: "anschlag_kv_eintraege",
};
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000009${String(i + 1).padStart(5, "0")}`]));
const faelle = { gleich: 0, eigen: 0, verweigert: 0 };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
let v = 96000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const tuer = (rolle, key) => als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]));
const kvLesen = (rolle, key) => als(rolle, () => q("select value, version from public.app_state where key = $1", [key]));
const spiegelFehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [d, "lese_" + d])).n;
const tabelleDa = async (t) => (await eins("select to_regclass('public.' || $1) is not null da", [t])).da;
const zeilen = async (d) => (await tabelleDa(TABELLE[d]))
  ? (await eins(`select count(*)::int n from public.${TABELLE[d]} where quelle = $1`, [F2_SCHLUESSEL[d]])).n : null;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f2-legacy')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2l.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f2-legacy', 'Rolle Probe')", [SUB[r], r + "@f2l.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2l.test", r]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-F2-LEGACY · ⓪ Standard kv (kein Schalter, kein Spiegel)", () => {
  for (const dom of F2_LEGACY) {
    it(dom, async () => {
      const key = F2_SCHLUESSEL[dom];
      // Client : ohne read_from["kvs:<d>"] liest jeder Schlüssel aus dem KV ; erst der Schalter öffnet die Tür
      expect(leseModusFuer(key, () => undefined), `${dom} Standard`).toBe("kv");
      expect(leseModusFuer(key, (d) => ({ [`kvs:${dom}`]: "kv" })[d]), `${dom} kv`).toBe("kv");
      expect(leseModusFuer(key, (d) => ({ [`kvs:${dom}`]: "tables" })[d]), `${dom} tables`).toBe("tables");
      // Server : Spiegel aus (kein app_config.kv_spiegel), die Tür liest den KV
      await setze("read_from", {});
      await kv(key, F2_WERTE[dom][0]);
      expect((await eins("select public.kv_spiegel_an($1) an", [dom])).an, `${dom} Spiegel Standard`).toBe(false);
      expect(await zeilen(dom), `${dom} Tabelle leer, solange der Spiegel aus ist`).toBe(0);
      const [t] = await tuer("master", key);
      expect(t, `${dom} Tür`).toMatchObject({ quelle: "kv" });
      expect(JSON.parse(t.value)).toEqual(F2_WERTE[dom][0]);
    });
  }
});

describe("K4-F2-LEGACY · ① Migration mit allen Migrationen, ② rejouierbar", () => {
  it("① die Migration liegt im Bereich 0960xx und ist gespielt", async () => {
    expect(migrationsListe()).toContain(MIGRATION);
    expect(migrationsListe().filter((f) => /^20261031096\d{3}_/.test(f))).toEqual([MIGRATION]);
    for (const t of new Set(Object.values(TABELLE))) expect(await tabelleDa(t), t).toBe(true);
    for (const dom of F2_LEGACY) {
      expect(await eins("select schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [dom]), dom)
        .toEqual({ schluessel: F2_SCHLUESSEL[dom], praefix: false, funktion: `kvs_${dom}`, paritaet: `kvs_${dom}_paritaet` });
      expect((await eins("select zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [dom])) || null, dom)
        .toEqual({ zeilen: "kv4", tabelle: TABELLE[dom] });
    }
  });
  it("② ein zweiter Lauf wirft nicht und ändert weder Register noch Zeilen", async () => {
    await setze("kv_spiegel", Object.fromEntries(F2_LEGACY.map((d) => [d, "an"])));
    for (const dom of F2_LEGACY) await q("select public.kv_spiegel_angleichen($1, true)", [dom]);
    const abdruck = async () => ({
      sp: await q("select * from public.kv_spiegel_quellen where domaene = any($1::text[]) order by domaene", [F2_LEGACY]),
      lq: await q("select * from public.kv_lese_quellen where domaene = any($1::text[]) order by domaene", [F2_LEGACY]),
      kl: await q("select tabelle, klasse, quelle_key from public.tabellen_klassen where tabelle = any($1::text[]) order by 1", [[...new Set(Object.values(TABELLE))]]),
      z: await q(`select quelle, teil, eintrag_id, daten, kv_version from public.durchfuehrung_kv_eintraege
                  union all select quelle, teil, eintrag_id, daten, kv_version from public.anschlag_kv_eintraege order by 1, 2, 3`),
      kv: await q("select key, value, version from public.app_state where key = any($1::text[]) order by key", [Object.values(F2_SCHLUESSEL)]),
    });
    const vorher = await abdruck();
    expect(vorher.z.length, "Zeilen nach dem Angleichen").toBeGreaterThan(0);
    expect(await fehler(spielen(db, MIGRATION)), "zweiter Lauf").toBeNull();
    expect(await abdruck()).toEqual(vorher);
    // role_permissions nicht berührt (nur SQL, ohne Kommentarzeilen)
    const sql = fs.readFileSync(path.join(MIG, MIGRATION), "utf8").split("\n").filter((z) => !z.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/role_permissions/);
  });
});

describe("K4-F2-LEGACY · ③ kv4_spiegeln hält KV und Tabelle gleich", () => {
  for (const dom of F2_LEGACY) {
    it(dom, async () => {
      await setze("kv_spiegel", Object.fromEntries(F2_LEGACY.map((d) => [d, "an"])));
      for (const [schritt, wert] of F2_WERTE[dom].entries()) {
        await kv(F2_SCHLUESSEL[dom], wert);
        expect(await spiegelFehler(dom), `${dom}/${schritt} Spiegelfehler`).toBe(0);
        const p = (await eins(`select public.kvs_${dom}_paritaet() r`)).r;
        expect(p, `${dom}/${schritt} Parität`).toMatchObject({ schluessel: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0, ohne_id: 0 });
        expect(await zeilen(dom), `${dom}/${schritt} Zeilen`).toBe(p.kv);
      }
      // geleert : keine Einträge mehr ; anschlaege behält `rufe` ([]) als einen Wert
      expect(await zeilen(dom), `${dom} geleert`).toBe(dom === "anschlaege" ? 1 : 0);
    });
  }
});

async function vergleichen(rolle, key, erwarteteQuelle, ctx) {
  const t = await tuer(rolle, key);
  const k = await kvLesen(rolle, key);
  expect(t.length, `${ctx}/${rolle} Zeilen`).toBe(1);
  if (!k.length) {
    const eigen = (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r;
    if (eigen) {
      expect({ quelle: t[0].quelle, value: JSON.parse(t[0].value), version: Number(t[0].version) }, `${ctx}/${rolle} Part`)
        .toEqual({ quelle: "eigen", value: JSON.parse(eigen.value), version: Number(eigen.version) });
      faelle.eigen += 1;
    } else {
      expect(t[0], `${ctx}/${rolle} verweigert`).toMatchObject({ quelle: "verweigert", value: null });
      faelle.verweigert += 1;
    }
    return;
  }
  faelle.gleich += 1;
  expect(t[0].quelle, `${ctx}/${rolle} Quelle`).toBe(erwarteteQuelle);
  expect(JSON.parse(t[0].value), `${ctx}/${rolle} Wert`).toEqual(JSON.parse(k[0].value));
  expect(Number(t[0].version), `${ctx}/${rolle} Version`).toBe(Number(k[0].version));
}

describe("K4-F2-LEGACY · ④ Lesequelle kv4 = kv (tables / dual / Rückweg kv × 16 Rollen)", () => {
  for (const dom of F2_LEGACY) {
    it(dom, async () => {
      expect(leseOffen(dom), `${dom} im Client offen`).toBe(true);
      await setze("kv_spiegel", Object.fromEntries(F2_LEGACY.map((d) => [d, "an"])));
      const key = F2_SCHLUESSEL[dom];
      for (const [schritt, wert] of F2_WERTE[dom].entries()) {
        const ctx = `${dom}/${schritt}`;
        await setze("read_from", {});
        await kv(key, wert);
        expect(await spiegelFehler(dom), `${ctx} Spiegelfehler`).toBe(0);
        expect((await eins("select public.kv_lese_paritaet($1, true) r", [dom])).r, `${ctx} Lese-Parität`)
          .toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
        await setze("read_from", { ["kvs:" + dom]: "tables" });
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "tabellen", ctx + "/tables");
        await setze("read_from", { ["kvs:" + dom]: "dual" });
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "kv", ctx + "/dual");
        expect((await eins("select count(*)::int n from public.kv_lese_abweichungen where domaene = $1", [dom])).n, `${ctx} dual-Abweichungen`).toBe(0);
        await setze("read_from", {});
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "kv", ctx + "/kv");
      }
    });
  }
  it("Fälle gezählt : jede Domäne × jeder Wert × 3 Modi × 16 Rollen", () => {
    const werte = F2_LEGACY.reduce((n, d) => n + F2_WERTE[d].length, 0);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 3 * 16);
    console.log(`[f2-legacy] ${F2_LEGACY.length} Domänen, ${werte} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("K4-F2-LEGACY · ⑤ Register Client = Server ; keine Schreib-Policy", () => {
  it("kv_lese_quellen = KV_LESE_QUELLEN, kv_spiegel_quellen = KV_SPIEGEL_KV4", async () => {
    for (const dom of F2_LEGACY) {
      const c = KV_LESE_QUELLEN[dom];
      expect(c, dom).toBeTruthy();
      expect(c.sperre, dom).toBeNull();
      const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [dom]);
      expect(s, dom).toEqual({ spiegel: dom, schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: c.zeilen, tabelle: c.tabelle });
      expect(KV_SPIEGEL_KV4[dom], dom).toMatchObject({ quelle: "kv:" + F2_SCHLUESSEL[dom], tabelle: TABELLE[dom], migration: MIGRATION });
    }
  });
  it("Tabellen : Lesen nach der Regel des KV-Schlüssels, Schreiben nur über den Spiegel", async () => {
    for (const t of new Set(Object.values(TABELLE))) {
      expect(await q("select cmd, qual from pg_policies where tablename = $1", [t]), t).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
      for (const r of ["master", "mitarbeiter"]) {
        const f = await fehler(als(r, () => q(`insert into public.${t} (quelle, eintrag_id, daten) values ('state:anwesen', 'x', '{}')`)));
        expect(f, `${t}/${r}`).toMatch(/row-level security|permission/);
        // kein Recht (nach dem zweiten Lauf) oder RLS ohne Policy (0 Zeilen) : beides schreibt nichts
        let n = 0;
        const fu = await fehler(als(r, async () => { n = (await q(`update public.${t} set daten = '{}' returning 1`)).length; }));
        if (fu) expect(fu, `${t}/${r}`).toMatch(/permission/);
        expect(n, `${t}/${r}`).toBe(0);
      }
    }
  });
});

describe("K4-F2-LEGACY · ⑥ Retest trocken (retest-e.mjs --dom, 16 Rollen)", () => {
  it("dual → tables → Rückweg kv : grün, Parität 0", async () => {
    await setze("kv_spiegel", Object.fromEntries(F2_LEGACY.map((d) => [d, "an"])));
    for (const dom of F2_LEGACY) await kv(F2_SCHLUESSEL[dom], F2_WERTE[dom][1]);
    for (const dom of F2_LEGACY) await q("select public.kv_lese_paritaet($1, true)", [dom]);
    const lesenSql = async (sql) => {
      await db.exec("begin transaction read only");
      try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
    };
    const weltFuer = async (rolle) => ({
      kvLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select key, value, version from public.app_state where key = any($1::text[])", [keys]))).map((z) => [z.key, z])),
      tuerLesen: async (keys) => Object.fromEntries((await als(rolle, () => q("select * from public.kv_tabellen_lesen($1::text[])", [keys]))).map((z) => [z.key, z])),
      eigenLesen: async (key) => (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r,
      schluesselMitPraefix: async () => [],
    });
    for (const m of ["dual", "tables", "kv"]) {
      await setze("read_from", m === "kv" ? {} : Object.fromEntries(F2_LEGACY.map((d) => ["kvs:" + d, m])));
      const aus = await retest({ rollen: ROLLEN, modus: m, domaenen: F2_LEGACY, weltFuer, lesenSql });
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.paritaet.flatMap((p) => p.befunde), m).toEqual([]);
      expect(aus.gruen, m).toBe(true);
    }
  });
});
