// ============================================================
//  K3-F2-STATISTIK (29.10.2026, #36 6494162564) — WELLE F2, Lohn/Büro (10) :
//  die zehn Schlüssel lesbar über die Tür kvs:<d>, eine Formtabelle
//  lohn_kv_eintraege, Migration 20261031098000.
//
//   ① je Domäne, je Wert (anlegen, ändern/entfernen, leeren) und je der
//     16 Rollen : read_from["kvs:<d>"] = tables liefert, was der KV dieser
//     Rolle liefert (Wert UND Version) ; verweigert → die Part (eigen)
//     oder nichts ; dual : KV gilt, 0 Abweichungen ; Rückweg kv ;
//   ② Spiegel-Register : kvs_<d> / kvs_<d>_paritaet, Parität 0, kein
//     Spiegelfehler ; Client KV_SPIEGEL nennt Tabelle und Migration ;
//   ③ Lese-Register Client = Server (Schlüssel, Spezifikation, Tabelle) ;
//   ④ Tabellen-RLS je Rolle und Schlüssel : Zeilen sichtbar genau dann,
//     wenn der KV die Zeile dieser Rolle zeigt ; kein Schreiben über die API ;
//     Mutationsprobe : Policy `using (true)` → ④ findet die Lücke (rot) ;
//   ⑤ Standard : Spiegel aus (kein kv_spiegel-Eintrag) → keine Zeile,
//     tables fällt auf den KV zurück (spiegel_aus) — die Anwendung liest wie 3.5.5.
//  Ohne die Migration : alles rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";
import { F2_LOHN, F2_LOHN_WERTE } from "./_f2-lohn-werte.js";

const MIGRATION = "20261031098000_ext_f2_lohn_buero_form.sql";
const TABELLE = "lohn_kv_eintraege";
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000098${String(i + 1).padStart(5, "0")}`]));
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
let v = 9800;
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
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f2l-r16')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f2l16.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f2l-r16', 'Rolle Probe')", [SUB[r], r + "@f2l16.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f2l16.test", r]);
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

/** ④ je Rolle und Schlüssel : Tabellenzeilen sichtbar ⇔ der KV zeigt der Rolle den Schlüssel. Liefert die Lücken. */
async function rlsLuecken() {
  const luecken = [];
  for (const d of F2_LOHN) {
    const key = KV_LESE_QUELLEN[d].schluessel;
    const alle = (await eins(`select count(*)::int n from public.${TABELLE} where quelle = $1`, [key])).n;
    for (const rolle of ROLLEN) {
      const sieht = (await kvLesen(rolle, key)).length > 0;
      const n = (await als(rolle, () => q(`select count(*)::int n from public.${TABELLE} where quelle = $1`, [key])))[0].n;
      if (n !== (sieht ? alle : 0)) luecken.push(`${d}/${rolle}: ${n} von ${alle}, KV ${sieht ? "ja" : "nein"}`);
    }
  }
  return luecken;
}

describe("K3-F2-STATISTIK · Lohn ⑤ Standard : Spiegel aus → keine Zeile, tables fällt auf den KV zurück", () => {
  it("ohne kv_spiegel-Eintrag schreibt kein Spiegel, und die Tür liefert den KV", async () => {
    expect(migriert(), `${MIGRATION} fehlt`).toBe(true);
    await setze("kv_spiegel", {});
    for (const d of F2_LOHN) {
      const { key, wert } = F2_LOHN_WERTE[d][0];
      await kv(key, wert);
      expect((await eins(`select count(*)::int n from public.${TABELLE} where quelle = $1`, [key])).n, d).toBe(0);
      await setze("read_from", { ["kvs:" + d]: "tables" });
      const t = await tuer("master", key);
      expect(t[0], d).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus" });
      expect(JSON.parse(t[0].value), d).toEqual(wert);
    }
    await setze("read_from", {});
    await q("delete from public.app_state where key = any($1::text[])", [F2_LOHN.map((d) => F2_LOHN_WERTE[d][0].key)]);
    await setze("kv_spiegel", Object.fromEntries(F2_LOHN.map((d) => [d, "an"])));
  });
});

describe("K3-F2-STATISTIK · Lohn ① Tür = KV, 16 Rollen, tables / dual / Rückweg kv", () => {
  for (const dom of F2_LOHN) {
    it(dom, async () => {
      expect(leseOffen(dom), `${dom} im Client offen`).toBe(true);
      for (const [schritt, { key, wert }] of F2_LOHN_WERTE[dom].entries()) {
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
  it("Fälle gezählt : jede Domäne × jeder Wert × 3 Modi × 16 Rollen ; Lohn bleibt verschlossen", () => {
    const werte = F2_LOHN.reduce((n, d) => n + F2_LOHN_WERTE[d].length, 0);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 3 * 16);
    expect(faelle.verweigert + faelle.eigen, "Rollen ohne Lohnrecht bekommen den Wert nicht").toBeGreaterThan(0);
    console.log(`[f2-lohn-16] ${F2_LOHN.length} Domänen, ${werte} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("K3-F2-STATISTIK · Lohn ② ③ ④ Register und Tabellen-RLS", () => {
  it("② Spiegel-Register : kvs_<d> / kvs_<d>_paritaet, Parität 0 ; Client KV_SPIEGEL = Tabelle + Migration", async () => {
    for (const d of F2_LOHN) {
      expect(await eins("select schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [d]), d)
        .toEqual({ schluessel: KV_LESE_QUELLEN[d].schluessel, praefix: false, funktion: "kvs_" + d, paritaet: "kvs_" + d + "_paritaet" });
      for (const { key, wert } of F2_LOHN_WERTE[d].slice(0, 2)) {
        await kv(key, wert);
        expect(await spiegelFehler(d), d).toBe(0);
        expect((await eins("select public.kv_spiegel_angleichen($1, false) r", [d])).r.paritaet, d)
          .toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
      }
      expect(KV_SPIEGEL[d], d).toEqual({ quelle: "kv:" + KV_LESE_QUELLEN[d].schluessel, tabelle: TABELLE, migration: MIGRATION });
      for (const f of [`kvs_${d}(text, text, bigint, text)`, `kvs_${d}_paritaet()`]) {
        for (const r of ["anon", "authenticated"]) {
          expect((await eins("select has_function_privilege($1, $2, 'execute') r", [r, "public." + f])).r, `${f} ${r}`).toBe(false);
        }
        expect((await eins("select prosecdef r from pg_proc where oid = $1::regprocedure", ["public." + f])).r, f).toBe(true);
      }
    }
  });

  it("③ Lese-Register Client = Server", async () => {
    for (const d of F2_LOHN) {
      const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [d]);
      const c = KV_LESE_QUELLEN[d];
      expect(s, d).toEqual({ spiegel: d, schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: "kv4", tabelle: TABELLE });
    }
  });

  it("④ Tabellen-RLS : sichtbar ⇔ KV sichtbar, je Rolle und Schlüssel ; kein Schreiben über die API", async () => {
    for (const d of F2_LOHN) await kv(F2_LOHN_WERTE[d][0].key, F2_LOHN_WERTE[d][0].wert);
    expect(nachSchluesselZeilen(await q("select cmd, qual from pg_policies where tablename = $1", [TABELLE]))).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
    expect(await rlsLuecken()).toEqual([]);
    const ma = await als("mitarbeiter", () => q(`select count(*)::int n from public.${TABELLE} where quelle = 'state:lohn'`));
    expect(ma[0].n, "MA liest die Abrechnungen der ganzen Firma nicht aus der Tabelle").toBe(0);
    for (const r of ["master", "lohn", "mitarbeiter"]) {
      const f = await fehler(als(r, () => q(`insert into public.${TABELLE} (quelle, eintrag_id, daten) values ('state:lohn', 'x', '{}')`)));
      expect(f, r).toMatch(/row-level security|permission/);
      expect((await als(r, () => q(`update public.${TABELLE} set daten = '{}' returning 1`))).length, r).toBe(0);
      expect((await als(r, () => q(`delete from public.${TABELLE} returning 1`))).length, r).toBe(0);
    }
  });

  it("④ Mutationsprobe : Policy using (true) → ④ findet die Lücke", async () => {
    await q(`alter policy ${TABELLE}_lesen on public.${TABELLE} using (true)`);
    try {
      const l = await rlsLuecken();
      expect(l.length, "die Bank sieht eine offene Tabelle").toBeGreaterThan(0);
      expect(l.some((x) => x.startsWith("lohn/mitarbeiter")), l.join("; ")).toBe(true);
    } finally {
      await q(`alter policy ${TABELLE}_lesen on public.${TABELLE} using (public.app_state_lesbar(quelle))`);
    }
    expect(await rlsLuecken()).toEqual([]);
  });
});
