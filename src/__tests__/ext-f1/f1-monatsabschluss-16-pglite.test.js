// ============================================================
//  F1 (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #36 6492848028) —
//  state:monatsabschluss LESEN ÜBER DIE TÜR kvs:monatsabschluss
//  (Migration 20261031091000, Muster W4 / Paket E lohnsaetze).
//
//   ① je Wert (anlegen, schließen/wiedereröffnen/neuer Monat, Monat weg,
//     leeren) und je der 16 Rollen : read_from["kvs:monatsabschluss"] =
//     tables liefert, was der KV dieser Rolle liefert (Wert UND Version) ;
//     wer nur die Part liest, bekommt die Part (eigen) wie aus dem KV, OHNE
//     Beträge je Person — auf allen Wegen ;
//   ② dual : der KV gilt (quelle kv), die Messung findet keine Abweichung ;
//   ③ Rückweg kv (Schalter weg) : quelle kv, gleicher Wert, für alle Rollen ;
//   ④ der Spiegel von R3.5 schreibt monatsabschluesse wie vorher (Parität
//     des alten Registers 0), die Formtabelle trägt den ganzen Wert, kv4-
//     Parität 0, kein Spiegelfehler ;
//   ⑤ kvs_monatsabschluss_form_fuellen füllt NUR die neue Tabelle, ist
//     wiederholbar und nur für service_role ;
//   ⑥ Register Client = Server ; Tabelle : Lesen nach KV-Regel (wer nur die
//     Part liest, sieht keine Zeile), kein Schreiben über die API ;
//     role_permissions unverändert.
//  GEGENPROBE : F1_OHNE=1 spielt alle Migrationen AUSSER 20261031091000 —
//  dann ist ① ② ④ ⑤ ⑥ rot.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { F1_KEY, F1_WERTE, BETRAG_MARKEN } from "./_f1-werte.js";

const MIGRATION = "20261031091000_ext_f1_monatsabschluss_lesen.sql";
const OHNE = process.env.F1_OHNE === "1";
const DOM = "monatsabschluss";
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000000f1${String(i + 1).padStart(3, "0")}`]));
const faelle = { gleich: 0, eigen: 0, verweigert: 0 };

let db, rechteVorher;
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
let v = 7000;
const kv = (wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [F1_KEY, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const tuer = (rolle) => als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[F1_KEY]]));
const kvLesen = (rolle) => als(rolle, () => q("select value, version from public.app_state where key = $1", [F1_KEY]));
const spiegelFehler = async () => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [DOM, "lese_" + DOM])).n;
const kv4 = async () => (await eins(`select public.kv4_paritaet(q.spiegel, q.tabelle, q.spec, q.schluessel, q.praefix) r
  from public.kv_lese_quellen q where q.domaene = $1`, [DOM])).r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => !(OHNE && String(x).endsWith(MIGRATION)))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'f1-r16')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@f1.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'f1-r16', 'Rolle Probe')", [SUB[r], r + "@f1.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@f1.test", r]);
  }
  await setze("kv_spiegel", { [DOM]: "an" });
  rechteVorher = await q("select rolle, permission from public.role_permissions order by 1, 2");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

/** Eine Rolle : Tür (Modus des Laufs) gegen den KV derselben Rolle. */
async function vergleichen(rolle, erwarteteQuelle, ctx) {
  const t = await tuer(rolle);
  const k = await kvLesen(rolle);
  expect(t.length, `${ctx}/${rolle} Zeilen`).toBe(1);
  if (!k.length) {
    const eigen = (await als(rolle, () => q("select public.app_state_eigen_lesen($1) r", [F1_KEY])))[0].r;
    if (eigen) {
      expect({ quelle: t[0].quelle, value: JSON.parse(t[0].value), version: Number(t[0].version) }, `${ctx}/${rolle} Part`)
        .toEqual({ quelle: "eigen", value: JSON.parse(eigen.value), version: Number(eigen.version) });
      for (const m of BETRAG_MARKEN) expect(t[0].value, `${ctx}/${rolle} Part ohne Beträge`).not.toContain(m);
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

describe("F1 · monatsabschluss — Tür = KV, 16 Rollen, tables / dual / Rückweg kv", () => {
  it("① ② ③ je Wert × 3 Modi × 16 Rollen", async () => {
    expect(leseOffen(DOM), "im Client offen").toBe(true);
    for (const [schritt, wert] of F1_WERTE.entries()) {
      const ctx = `${DOM}/${schritt}`;
      await setze("read_from", {});
      await kv(wert);
      expect(await spiegelFehler(), `${ctx} Spiegelfehler`).toBe(0);
      expect((await eins("select public.kv_lese_paritaet($1, true) r", [DOM])).r, `${ctx} Parität`)
        .toMatchObject({ abweichend: 0, form_fehlt: 0, unlesbar: 0 });
      await setze("read_from", { ["kvs:" + DOM]: "tables" });
      for (const rolle of ROLLEN) await vergleichen(rolle, "tabellen", ctx + "/tables");
      await setze("read_from", { ["kvs:" + DOM]: "dual" });
      for (const rolle of ROLLEN) await vergleichen(rolle, "kv", ctx + "/dual");
      expect((await eins("select count(*)::int n from public.kv_lese_abweichungen where domaene = $1", [DOM])).n, `${ctx} dual-Abweichungen`).toBe(0);
      await setze("read_from", {});
      for (const rolle of ROLLEN) await vergleichen(rolle, "kv", ctx + "/kv");
    }
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(F1_WERTE.length * 3 * 16);
    expect(faelle.gleich, "master, chefin, lohn lesen den ganzen Wert").toBe(F1_WERTE.length * 3 * 3);
    expect(faelle.eigen, "die übrigen lesen die Part").toBeGreaterThan(0);
    console.log(`[f1-16] ${F1_WERTE.length} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("F1 · ④ ⑤ ⑥ Spiegel, Füllen, Register (20261031091000)", () => {
  const monate = () => q(`select monat, status::text, erzwungen from public.monatsabschluesse where kanal = 'baustelle' and daten is not null order by 1`);

  it("④ Hülle im Spiegel-Register ; monatsabschluesse wie vorher, Formtabelle = ganzer Wert", async () => {
    expect(await eins("select funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [DOM]))
      .toEqual({ funktion: "kvs_monatsabschluss_voll", paritaet: "kvs_monatsabschluss_paritaet" });
    for (const wert of F1_WERTE) {
      await kv(wert);
      expect(await spiegelFehler()).toBe(0);
      expect((await eins("select public.kvs_monatsabschluss_paritaet() r")).r, "alter Spiegel")
        .toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0, unlesbar: 0 });
      expect(await monate(), "ein Monat je Zeile, nur ^YYYY-MM$").toEqual(Object.keys(wert).filter((k) => /^\d{4}-\d{2}$/.test(k)).sort()
        .map((m) => ({ monat: m, status: wert[m].status === "geschlossen" ? "geschlossen" : "offen", erzwungen: !!wert[m].erzwungen })));
      expect(await kv4()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
    }
  });

  it("⑤ form_fuellen : nur die neue Tabelle, wiederholbar ; KV und monatsabschluesse unverändert", async () => {
    await kv(F1_WERTE[1]);
    const vorher = { kv: await eins("select value, version from public.app_state where key = $1", [F1_KEY]), m: await q("select * from public.monatsabschluesse order by kanal, monat") };
    await q("delete from public.monatsabschluss_kv_eintraege");
    expect((await kv4()).fehlt).toBeGreaterThan(0);
    for (let i = 0; i < 2; i++) {
      expect((await eins("select public.kvs_monatsabschluss_form_fuellen() r")).r.schluessel).toBe(1);
      expect(await kv4()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    }
    expect({ kv: await eins("select value, version from public.app_state where key = $1", [F1_KEY]), m: await q("select * from public.monatsabschluesse order by kanal, monat") }).toEqual(vorher);
    for (const r of ["master", "lohn", "mitarbeiter"]) {
      expect(await fehler(als(r, () => q("select public.kvs_monatsabschluss_form_fuellen()"))), r).toMatch(/permission/);
    }
  });

  it("⑥ Client = Server ; Lesen nach KV-Regel, kein Schreiben ; role_permissions unverändert", async () => {
    const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [DOM]);
    const c = KV_LESE_QUELLEN[DOM];
    expect(s).toEqual({ spiegel: DOM, schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: c.zeilen, tabelle: c.tabelle });
    expect(nachSchluesselZeilen(await q("select cmd, qual from pg_policies where tablename = 'monatsabschluss_kv_eintraege'"))).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
    for (const r of ["master", "chefin", "lohn"]) expect((await als(r, () => q("select count(*)::int n from public.monatsabschluss_kv_eintraege")))[0].n, r).toBeGreaterThan(0);
    for (const r of ROLLEN.filter((x) => !["master", "chefin", "lohn"].includes(x))) {
      expect((await als(r, () => q("select count(*)::int n from public.monatsabschluss_kv_eintraege")))[0].n, `${r} sieht keine Zeile`).toBe(0);
    }
    for (const r of ["master", "lohn"]) {
      const f = await fehler(als(r, () => q("insert into public.monatsabschluss_kv_eintraege (quelle, eintrag_id, daten) values ($1, 'x', '{}')", [F1_KEY])));
      expect(f, r).toMatch(/row-level security|permission/);
      expect((await als(r, () => q("update public.monatsabschluss_kv_eintraege set daten = '{}' returning 1"))).length, r).toBe(0);
    }
    expect(await q("select rolle, permission from public.role_permissions order by 1, 2")).toEqual(rechteVorher);
  });
});
