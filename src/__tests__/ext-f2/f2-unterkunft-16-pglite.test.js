// ============================================================
//  K3-F2-UNTERKUNFT (29.10.2026, #20 6492896022) — PLAN F2, Bereiche
//  Unterkunft (7) und Fahrgemeinschaft (6) : je Bereich eine Formtabelle
//  (unterkunft_kv_eintraege, fahrgemeinschaft_kv_eintraege), je Schlüssel
//  ein Spiegel kvs_<d> (kv4_spiegeln) im Spiegel-Register und eine
//  Lesequelle kv4. Migrationen 20261031092000 / 20261031092100.
//
//   ① Standard : ohne kv_spiegel bleibt die Tabelle leer, ohne read_from
//     liest jede Rolle den KV (Client : leseModusFuer = kv für alle 13) ;
//   ② je Domäne, je Wert (anlegen, ändern/entfernen, leeren) und je der
//     16 Rollen : tables = KV (Wert UND Version), verweigert → Part oder
//     nichts ; dual : KV gilt, 0 Abweichungen ; Rückweg kv ;
//   ③ Spiegel-Register (Server) : kvs_<d> / kvs_<d>_paritaet, Parität 0,
//     kein Spiegelfehler ; Client KV_SPIEGEL nennt die Migration ;
//   ④ Lese-Register Client = Server ; Tabellen : Lesen nach der KV-Regel,
//     kein Schreiben über die API (unterkunft_zahlungen : MA liest nichts) ;
//   ⑤ Retest (scripts/domaenen/retest-e.mjs --dom …) trocken : dual →
//     tables → kv 16/16 grün, Parität grün, schreibt nichts ;
//   ⑥ additiv : kein drop/alter an Bestehendem, role_permissions unberührt.
//  Ohne die Migrationen : alles außer ⑥ rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";
import { leseModusFuer } from "../../data/kvTabellenLesen.js";
import { retest, ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { F2U_DOMAENEN, F2U_UNTERKUNFT, F2U_WERTE } from "./_f2u-werte.js";

const MIGRATIONEN = ["20261031092000_ext_f2_unterkunft_form.sql", "20261031092100_ext_f2_fahrgemeinschaft_form.sql"];
const tabelleVon = (d) => (F2U_UNTERKUNFT.includes(d) ? "unterkunft_kv_eintraege" : "fahrgemeinschaft_kv_eintraege");
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000092${String(i + 1).padStart(5, "0")}`]));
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
let v = 92000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const tuer = (rolle, key) => als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]));
const kvLesen = (rolle, key) => als(rolle, () => q("select value, version from public.app_state where key = $1", [key]));
const spiegelFehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [d, "lese_" + d])).n;
const zeilen = async () => (await eins(`select (select count(*)::int from public.unterkunft_kv_eintraege)
  + (select count(*)::int from public.fahrgemeinschaft_kv_eintraege) n`)).n;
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

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'e-f2u')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2u.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'e-f2u', 'Rolle Probe')", [SUB[r], r + "@f2u.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2u.test", r]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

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

describe("K3-F2-UNTERKUNFT · ① Standard : Spiegel aus, Lesen kv", () => {
  it("ohne kv_spiegel : KV geschrieben, Tabellen leer ; ohne read_from : Tür liest den KV", async () => {
    for (const d of F2U_DOMAENEN) {
      expect(KV_LESE_QUELLEN[d], `${d} im Lese-Register`).toBeTruthy();
      const { key, wert } = F2U_WERTE[d][0];
      await kv(key, wert);
      expect(leseModusFuer(key, () => undefined), `${d} Client-Standard`).toBe("kv");
      const t = await tuer("master", key);
      expect(t[0], d).toMatchObject({ quelle: "kv" });
    }
    expect(await zeilen(), "Spiegel aus : keine Zeile").toBe(0);
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler")).n).toBe(0);
    // einschalten wie im Betrieb : Schalter an, dann kv_spiegel_angleichen(<d>, true) — füllt nur die Tabelle
    await setze("kv_spiegel", Object.fromEntries(F2U_DOMAENEN.map((d) => [d, "an"])));
    const kvVorher = await q("select key, value, version from public.app_state order by key");
    for (const d of F2U_DOMAENEN) {
      await q("select public.kv_spiegel_angleichen($1, true)", [d]);
      const p = (await eins(`select public.kvs_${d}_paritaet() r`)).r;
      expect(p, d).toMatchObject({ schluessel: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    }
    expect(await zeilen()).toBeGreaterThan(0);
    expect(await q("select key, value, version from public.app_state order by key"), "angleichen schreibt den KV nicht").toEqual(kvVorher);
  });
});

describe("K3-F2-UNTERKUNFT · ② Tür = KV, 16 Rollen, tables / dual / Rückweg kv", () => {
  for (const dom of F2U_DOMAENEN) {
    it(dom, async () => {
      expect(leseOffen(dom), `${dom} im Client offen`).toBe(true);
      for (const [schritt, { key, wert }] of F2U_WERTE[dom].entries()) {
        const ctx = `${dom}/${schritt}`;
        await setze("read_from", {});
        await kv(key, wert);
        expect(await spiegelFehler(dom), `${ctx} Spiegelfehler`).toBe(0);
        expect((await eins("select public.kv_lese_paritaet($1, true) r", [dom])).r, `${ctx} Parität`)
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
    const werte = F2U_DOMAENEN.reduce((n, d) => n + F2U_WERTE[d].length, 0);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 3 * 16);
    console.log(`[f2u-16] ${F2U_DOMAENEN.length} Domänen, ${werte} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("K3-F2-UNTERKUNFT · ③ ④ Register und Tabellen", () => {
  it("③ Spiegel-Register Server : kvs_<d>, Parität 0 nach einem Wert mit Einträgen ; Client nennt die Migration", async () => {
    for (const d of F2U_DOMAENEN) {
      const s = await eins("select schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [d]);
      expect(s, d).toEqual({ schluessel: KV_LESE_QUELLEN[d].schluessel, praefix: false, funktion: "kvs_" + d, paritaet: "kvs_" + d + "_paritaet" });
      const { key, wert } = F2U_WERTE[d][1];
      await kv(key, wert);
      const p = (await eins(`select public.${s.paritaet}() r`)).r;
      expect(p, d).toMatchObject({ schluessel: 1, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0, ohne_id: 0 });
      expect(p.kv, `${d} trägt Einträge`).toBeGreaterThan(0);
      expect(KV_SPIEGEL[d], d).toMatchObject({ quelle: "kv:" + key, tabelle: tabelleVon(d) });
      expect(MIGRATIONEN).toContain(KV_SPIEGEL[d].migration);
    }
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler")).n).toBe(0);
  });

  it("④ Lese-Register Client = Server ; Lesen nach KV-Regel, kein Schreiben über die API", async () => {
    for (const d of F2U_DOMAENEN) {
      const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [d]);
      const c = KV_LESE_QUELLEN[d];
      expect(s, d).toEqual({ spiegel: d, schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: "kv4", tabelle: tabelleVon(d) });
      expect(c.tabelle, d).toBe(tabelleVon(d));
    }
    for (const t of ["unterkunft_kv_eintraege", "fahrgemeinschaft_kv_eintraege"]) {
      // M2.s-chantier 11.11 (S-CHANTIER-06, migration 20261111421100, InitPlan, même visibilité) : réécrit sur décision
      // de M2.chef-serveur, aussi strict (précédent sim5 ②) : texte EXACT ; les tables de 421100 ont la forme InitPlan
      // avec LEUR regclass, les autres gardent app_state_lesbar(quelle).
      const qual = ["unterkunft_kv_eintraege"].includes(t)
        ? `(quelle = ANY (( SELECT kv_spiegel_lesbare_quellen('${t}'::regclass) AS kv_spiegel_lesbare_quellen)::text[]))`
        : "app_state_lesbar(quelle)";
      expect(nachSchluesselZeilen(await q("select cmd, qual from pg_policies where tablename = $1", [t])), t).toEqual([{ cmd: "SELECT", qual }]);
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])), t).toBeTruthy();
      for (const r of ["master", "unterkunft", "fahrgemeinschaft", "mitarbeiter"]) {
        const f = await fehler(als(r, () => q(`insert into public.${t} (quelle, eintrag_id, daten) values ('state:unterkunft', 'x', '{}')`)));
        expect(f, `${t}/${r}`).toMatch(/row-level security|permission/);
        expect((await als(r, () => q(`update public.${t} set daten = '{}' returning 1`))).length, `${t}/${r}`).toBe(0);
        expect((await als(r, () => q(`delete from public.${t} returning 1`))).length, `${t}/${r}`).toBe(0);
      }
    }
    // unterkunft_zahlungen : der MA liest den KV-Schlüssel nicht, also auch keine Zeile
    await kv("state:unterkunft_zahlungen", F2U_WERTE.unterkunft_zahlungen[0].wert);
    const zu = (r) => als(r, () => q("select count(*)::int n from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"));
    expect((await zu("unterkunft"))[0].n).toBeGreaterThan(0);
    expect((await zu("mitarbeiter"))[0].n, "MA liest keine Zahlungen").toBe(0);
  });
});

describe("K3-F2-UNTERKUNFT · ⑤ Retest --dom trocken (retest-e.mjs, PGlite, 16 Rollen)", () => {
  const abdruck = async () => ({
    kv: await q("select key, md5(coalesce(value, '')) h, version from public.app_state order by key"),
    t: await q(`select (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.unterkunft_kv_eintraege t) u,
                       (select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) from public.fahrgemeinschaft_kv_eintraege t) f`),
    cfg: await q("select key, value from public.app_config order by key"),
  });
  it("dual → tables → Rückweg kv : 16/16 grün, Parität grün, nichts geschrieben, keine Werte im Log", async () => {
    for (const d of F2U_DOMAENEN) { await kv(F2U_WERTE[d][0].key, F2U_WERTE[d][0].wert); await q("select public.kv_lese_paritaet($1, true)", [d]); }
    const logs = [];
    for (const m of ["dual", "tables", "kv"]) {
      await setze("read_from", m === "kv" ? {} : Object.fromEntries(F2U_DOMAENEN.map((d) => ["kvs:" + d, m])));
      const vorher = await abdruck();
      const aus = await retest({ weltFuer, modus: m, domaenen: F2U_DOMAENEN, lesenSql, log: (t) => logs.push(t) });
      expect(aus.rollen.flatMap((r) => r.befunde), m).toEqual([]);
      expect(aus.paritaet.filter((p) => !p.gruen), m).toEqual([]);
      expect(aus.zusammenfassung, m).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0, paritaetGruen: true });
      expect(aus.rollen.find((r) => r.rolle === "master").domaenen.unterkunft).toMatchObject({ schluessel: 1, gleich: 1 });
      expect(await abdruck(), `${m} : der Retest schreibt nichts`).toEqual(vorher);
    }
    const text = logs.join("\n");
    for (const verboten of ["Baustelle Süd", "Jürgen", "Pension Bahnblick", "1349.99", "@f2u.test"]) expect(text, verboten).not.toContain(verboten);
  });
});

describe("K3-F2-UNTERKUNFT · ⑥ additiv", () => {
  it("die Migrationen ändern nichts Bestehendes und berühren keine Rechte", () => {
    for (const f of MIGRATIONEN) {
      const sql = fs.readFileSync("supabase/migrations/" + f, "utf8").split("\n").filter((z) => !z.trim().startsWith("--")).join("\n");
      expect(sql, f).not.toMatch(/role_permissions|rechte_katalog/i);
      expect(sql, f).not.toMatch(/\bdrop\s+(table|function|trigger)\b/i);
      expect(sql, f).not.toMatch(/\bdrop\s+policy\s+if\s+exists\s+\w+\s+on\s+public\.(?!(unterkunft|fahrgemeinschaft)_kv_eintraege\b)/i);
      expect(sql, f).not.toMatch(/\balter\s+table\s+(?!public\.(unterkunft|fahrgemeinschaft)_kv_eintraege\b)/i);
      expect(sql, f).not.toMatch(/\bupdate\s+public\.kv_spiegel_quellen\b/i);
    }
  });
});
