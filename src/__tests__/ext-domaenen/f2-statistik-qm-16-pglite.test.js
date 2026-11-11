// ============================================================
//  K3-F2-STATISTIK (29.10.2026, #20 6492896022) — WELLE F2, Statistik/
//  Projekte (7) und QM (4) : die elf Schlüssel lesbar über die Tür kvs:<d>,
//  je Fachbereich eine Formtabelle (statistik_kv_eintraege, qm_kv_eintraege),
//  Migration 20261031093000.
//
//   ① je Domäne, je Wert (anlegen, ändern/entfernen, leeren) und je der
//     16 Rollen : read_from["kvs:<d>"] = tables liefert, was der KV dieser
//     Rolle liefert (Wert UND Version) ; verweigert → die Part (eigen)
//     oder nichts ; dual : KV gilt, 0 Abweichungen ; Rückweg kv ;
//   ② Spiegel-Register : kvs_<d> / kvs_<d>_paritaet, Parität 0, kein
//     Spiegelfehler ; Client KV_SPIEGEL nennt Tabelle und Migration ;
//   ③ Lese-Register Client = Server (Schlüssel, Spezifikation, Tabelle) ;
//   ④ Tabellen : Lesen nach KV-Regel, kein Schreiben über die API ;
//   ⑤ Standard : Spiegel aus (kein kv_spiegel-Eintrag) → keine Zeile,
//     tables fällt auf den KV zurück (spiegel_aus) — die Anwendung liest wie 3.5.5.
//  Ohne die Migration : alles rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";
import { F2_DOMAENEN, F2_STATISTIK, F2_WERTE } from "./_f2-statistik-werte.js";

const MIGRATION = "20261031093000_ext_f2_statistik_qm_form.sql";
const TABELLE = (d) => (F2_STATISTIK.includes(d) ? "statistik_kv_eintraege" : "qm_kv_eintraege");
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000093${String(i + 1).padStart(5, "0")}`]));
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
let v = 9300;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const tuer = (rolle, key) => als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]));
const kvLesen = (rolle, key) => als(rolle, () => q("select value, version from public.app_state where key = $1", [key]));
const spiegelFehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [d, "lese_" + d])).n;
const migriert = () => migrationsListe().some((f) => f.endsWith(MIGRATION));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f2s-r16')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2s16.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f2s-r16', 'Rolle Probe')", [SUB[r], r + "@f2s16.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2s16.test", r]);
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

describe("K3-F2-STATISTIK · ⑤ Standard : Spiegel aus → keine Zeile, tables fällt auf den KV zurück", () => {
  it("ohne kv_spiegel-Eintrag schreibt kein Spiegel, und die Tür liefert den KV", async () => {
    expect(migriert(), `${MIGRATION} fehlt`).toBe(true);
    await setze("kv_spiegel", {});
    for (const d of F2_DOMAENEN) {
      const { key, wert } = F2_WERTE[d][0];
      await kv(key, wert);
      expect((await eins(`select count(*)::int n from public.${TABELLE(d)} where quelle = $1`, [key])).n, d).toBe(0);
      await setze("read_from", { ["kvs:" + d]: "tables" });
      const t = await tuer("master", key);
      expect(t[0], d).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus" });
      expect(JSON.parse(t[0].value), d).toEqual(wert);
    }
    await setze("read_from", {});
    await q("delete from public.app_state where key = any($1::text[])", [F2_DOMAENEN.map((d) => F2_WERTE[d][0].key)]);
    await setze("kv_spiegel", Object.fromEntries(F2_DOMAENEN.map((d) => [d, "an"])));
  });
});

describe("K3-F2-STATISTIK · ① Tür = KV, 16 Rollen, tables / dual / Rückweg kv", () => {
  for (const dom of F2_DOMAENEN) {
    it(dom, async () => {
      expect(leseOffen(dom), `${dom} im Client offen`).toBe(true);
      for (const [schritt, { key, wert }] of F2_WERTE[dom].entries()) {
        const ctx = `${dom}/${schritt}`;
        await setze("read_from", {});
        await kv(key, wert);
        expect(await spiegelFehler(dom), `${ctx} Spiegelfehler`).toBe(0);
        expect((await eins("select public.kv_lese_paritaet($1, true) r", [dom])).r, `${ctx} Parität`)
          .toMatchObject({ abweichend: 0, form_fehlt: 0, unlesbar: 0 });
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
    const werte = F2_DOMAENEN.reduce((n, d) => n + F2_WERTE[d].length, 0);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 3 * 16);
    console.log(`[f2-statistik-16] ${F2_DOMAENEN.length} Domänen, ${werte} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("K3-F2-STATISTIK · ② ③ ④ Register und Tabellen", () => {
  it("② Spiegel-Register : kvs_<d> / kvs_<d>_paritaet, Parität 0 ; Client KV_SPIEGEL = Tabelle + Migration", async () => {
    for (const d of F2_DOMAENEN) {
      expect(await eins("select schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [d]), d)
        .toEqual({ schluessel: KV_LESE_QUELLEN[d].schluessel, praefix: false, funktion: "kvs_" + d, paritaet: "kvs_" + d + "_paritaet" });
      for (const { key, wert } of F2_WERTE[d].slice(0, 2)) {
        await kv(key, wert);
        expect(await spiegelFehler(d), d).toBe(0);
        expect((await eins("select public.kv_spiegel_angleichen($1, false) r", [d])).r.paritaet, d)
          .toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
      }
      expect(KV_SPIEGEL[d], d).toEqual({ quelle: "kv:" + KV_LESE_QUELLEN[d].schluessel, tabelle: TABELLE(d), migration: MIGRATION });
    }
  });

  it("③ Lese-Register Client = Server", async () => {
    for (const d of F2_DOMAENEN) {
      const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [d]);
      const c = KV_LESE_QUELLEN[d];
      expect(s, d).toEqual({ spiegel: d, schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: "kv4", tabelle: TABELLE(d) });
      expect(c.tabelle, d).toBe(TABELLE(d));
    }
  });

  it("④ Tabellen : Lesen nach KV-Regel, kein Schreiben über die API ; projekte für MA unsichtbar", async () => {
    for (const t of ["statistik_kv_eintraege", "qm_kv_eintraege"]) {
      // M2.s-chantier 11.11 (S-CHANTIER-06, migration 20261111421100, InitPlan, même visibilité) : réécrit sur décision
      // de M2.chef-serveur, aussi strict (précédent sim5 ②) : texte EXACT ; les tables de 421100 ont la forme InitPlan
      // avec LEUR regclass, les autres gardent app_state_lesbar(quelle).
      const qual = ["statistik_kv_eintraege", "qm_kv_eintraege"].includes(t)
        ? `(quelle = ANY (( SELECT kv_spiegel_lesbare_quellen('${t}'::regclass) AS kv_spiegel_lesbare_quellen)::text[]))`
        : "app_state_lesbar(quelle)";
      expect(await q("select cmd, qual from pg_policies where tablename = $1", [t]), t).toEqual([{ cmd: "SELECT", qual }]);
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])), t).toBeTruthy();
      for (const r of ["master", "statistiker", "qm"]) {
        const f = await fehler(als(r, () => q(`insert into public.${t} (quelle, eintrag_id, daten) values ('state:projekte', 'x', '{}')`)));
        expect(f, `${t}/${r}`).toMatch(/row-level security|permission/);
        expect((await als(r, () => q(`update public.${t} set daten = '{}' returning 1`))).length, `${t}/${r}`).toBe(0);
      }
    }
    await kv("state:projekte", F2_WERTE.projekte[0].wert);
    const n = async (r) => (await als(r, () => q("select count(*)::int n from public.statistik_kv_eintraege where quelle = 'state:projekte'")))[0].n;
    expect(await n("projektmanager")).toBe(2);
    expect(await n("mitarbeiter"), "MA liest state:projekte nicht").toBe(0);
  });
});
