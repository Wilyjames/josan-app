// ============================================================
//  K3-DOMAENEN (29.10.2026, #20 6491415913) — PAKET E : dossiers,
//  plan:praesenz:<Woche>, state:lohnsaetze lesen über die Tür kvs:<d>.
//
//   ① je Domäne, je Wert (anlegen, ändern/entfernen, leeren) und je der
//     16 Rollen : read_from["kvs:<d>"] = tables liefert, was der KV dieser
//     Rolle liefert (Wert UND Version) ; verweigert → die Part (eigen)
//     oder nichts, auf beiden Wegen gleich ;
//   ② dual : der KV gilt (quelle kv), die Messung findet keine Abweichung ;
//   ③ Rückweg kv (Schalter weg) : quelle kv, gleicher Wert, für alle Rollen ;
//   ④ lohnsaetze (Migration 20261031070000) : der alte Spiegel schreibt die
//     Sätze wie vorher (lohn_stundensaetze = lohnsaetze_aus_bloc), die neue
//     Formtabelle trägt den ganzen Wert, Parität (kv4) 0, kein Spiegelfehler ;
//   ⑤ kvs_lohnsaetze_form_fuellen füllt NUR die neue Tabelle (KV, Sätze und
//     Zusätze vorher = nachher), ist wiederholbar und nur für service_role ;
//   ⑥ Register Client = Server ; Tabelle ohne Schreib-Policy.
//  Ohne die Migration : ④ ⑤ ⑥ und lohnsaetze in ① ② ③ rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";
import { E_DOMAENEN, E_WERTE } from "./_e-werte.js";

const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000005${String(i + 1).padStart(5, "0")}`]));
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
let v = 9000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const tuer = (rolle, key) => als(rolle, () => q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]));
const kvLesen = (rolle, key) => als(rolle, () => q("select value, version from public.app_state where key = $1", [key]));
const spiegelFehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [d, "lese_" + d])).n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'e-r16')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@e16.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'e-r16', 'Rolle Probe')", [SUB[r], r + "@e16.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@e16.test", r]);
  }
  await setze("kv_spiegel", { dossiers: "an", praesenz: "an", lohnsaetze: "an" });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

/** Eine Rolle, ein Schlüssel : Tür (Modus des Laufs) gegen den KV derselben Rolle. */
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

describe("K3-DOMAENEN · Paket E — Tür = KV, 16 Rollen, tables / dual / Rückweg kv", () => {
  for (const dom of E_DOMAENEN) {
    it(dom, async () => {
      expect(leseOffen(dom), `${dom} im Client offen`).toBe(true);
      for (const [schritt, { key, wert }] of E_WERTE[dom].entries()) {
        const ctx = `${dom}/${schritt}`;
        await setze("read_from", {});
        await kv(key, wert);
        expect(await spiegelFehler(dom), `${ctx} Spiegelfehler`).toBe(0);
        // form (lese-schalter form) → Parität exakt
        expect((await eins("select public.kv_lese_paritaet($1, true) r", [dom])).r, `${ctx} Parität`)
          .toMatchObject({ abweichend: 0, form_fehlt: 0, unlesbar: 0 });
        // ① tables
        await setze("read_from", { ["kvs:" + dom]: "tables" });
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "tabellen", ctx + "/tables");
        // ② dual : KV gilt, keine Abweichung gemessen
        await setze("read_from", { ["kvs:" + dom]: "dual" });
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "kv", ctx + "/dual");
        expect((await eins("select count(*)::int n from public.kv_lese_abweichungen where domaene = $1", [dom])).n, `${ctx} dual-Abweichungen`).toBe(0);
        // ③ Rückweg : Schalter weg = kv
        await setze("read_from", {});
        for (const rolle of ROLLEN) await vergleichen(rolle, key, "kv", ctx + "/kv");
      }
    });
  }
  it("Fälle gezählt : jede Domäne × jeder Wert × 3 Modi × 16 Rollen", () => {
    const werte = E_DOMAENEN.reduce((n, d) => n + E_WERTE[d].length, 0);
    expect(faelle.gleich + faelle.eigen + faelle.verweigert).toBe(werte * 3 * 16);
    expect(faelle.verweigert, "lohnsaetze : Rollen ohne Leserecht bekommen nichts").toBeGreaterThan(0);
    console.log(`[e-16] ${E_DOMAENEN.length} Domänen, ${werte} Werte × 3 Modi × 16 Rollen : ${faelle.gleich} gleich, ${faelle.eigen} Part, ${faelle.verweigert} verweigert`);
  });
});

describe("K3-DOMAENEN · ④ ⑤ ⑥ lohnsaetze (20261031070000)", () => {
  const KEY = "state:lohnsaetze";
  const saetze = () => q(`select source_key, round(satz, 4)::text satz from public.lohn_stundensaetze where source_key like 'state:lohnsaetze|%' order by 1`);
  const zusaetze = () => q(`select source_key, zusatz::text from public.lohn_funktionszusaetze where source_key like 'state:lohnsaetze|%' order by 1`);
  const aus = (wert) => q(`select public.lohnsatz_quelle(s.ref, s.art, s.funktion) source_key, round(s.satz, 4)::text satz from public.lohnsaetze_aus_bloc($1::jsonb) s order by 1`, [JSON.stringify(wert)]);
  const kv4 = async () => (await eins(`select public.kv4_paritaet(q.spiegel, q.tabelle, q.spec, q.schluessel, q.praefix) r
    from public.kv_lese_quellen q where q.domaene = 'lohnsaetze'`)).r;

  it("④ Register : Hülle im Spiegel-Register, Lesequelle kv4 ; der alte Spiegel schreibt die Sätze wie vorher", async () => {
    expect(await eins("select funktion, paritaet from public.kv_spiegel_quellen where domaene = 'lohnsaetze'"))
      .toEqual({ funktion: "kvs_lohnsaetze_voll", paritaet: "kvs_lohnsaetze_paritaet" });
    for (const { wert } of E_WERTE.lohnsaetze.filter((w) => w.wert && w.wert.loehne && Object.keys(w.wert.loehne).length)) {
      await kv(KEY, wert);
      expect(await spiegelFehler("lohnsaetze")).toBe(0);
      expect(await saetze(), "lohn_stundensaetze = lohnsaetze_aus_bloc(KV)").toEqual(await aus(wert));
      expect(await kv4()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
    }
    // die alte Register-Parität bleibt die alte (Sätze ↔ Zeilen)
    expect((await eins("select public.kv_spiegel_angleichen('lohnsaetze', false) r")).r.paritaet).toMatchObject({ abweichend: 0 });
  });

  it("⑤ form_fuellen : nur die neue Tabelle, wiederholbar ; KV, Sätze, Zusätze unverändert", async () => {
    const vorher = { kv: await eins("select value, version from public.app_state where key = $1", [KEY]), s: await saetze(), z: await zusaetze() };
    await q("delete from public.lohnsatz_kv_eintraege");
    expect((await kv4()).fehlt).toBeGreaterThan(0);
    for (let i = 0; i < 2; i++) {
      const r = (await eins("select public.kvs_lohnsaetze_form_fuellen() r")).r;
      expect(r.schluessel).toBe(1);
      expect(await kv4()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    }
    expect({ kv: await eins("select value, version from public.app_state where key = $1", [KEY]), s: await saetze(), z: await zusaetze() }).toEqual(vorher);
    for (const r of ["master", "lohn", "mitarbeiter"]) {
      expect(await fehler(als(r, () => q("select public.kvs_lohnsaetze_form_fuellen()"))), r).toMatch(/permission/);
    }
  });

  it("⑥ Client-Register = Server-Register ; Tabelle : Lesen nach KV-Regel, kein Schreiben über die API", async () => {
    const s = await eins("select spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = 'lohnsaetze'");
    const c = KV_LESE_QUELLEN.lohnsaetze;
    expect(s).toEqual({ spiegel: "lohnsaetze", schluessel: c.schluessel, praefix: false, spec: c.spec, zeilen: c.zeilen, tabelle: c.tabelle });
    expect(nachSchluesselZeilen(await q("select cmd, qual from pg_policies where tablename = 'lohnsatz_kv_eintraege'"))).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
    const z = await als("lohn", () => q("select count(*)::int n from public.lohnsatz_kv_eintraege"));
    const zMa = await als("mitarbeiter", () => q("select count(*)::int n from public.lohnsatz_kv_eintraege"));
    expect(z[0].n).toBeGreaterThan(0);
    expect(zMa[0].n, "MA liest keine Lohnsätze").toBe(0);
    for (const r of ["master", "lohn"]) {
      const f = await fehler(als(r, () => q("insert into public.lohnsatz_kv_eintraege (quelle, eintrag_id, daten) values ('state:lohnsaetze', 'x', '{}')")));
      expect(f, r).toMatch(/row-level security|permission/);
      expect((await als(r, () => q("update public.lohnsatz_kv_eintraege set daten = '{}' returning 1"))).length, r).toBe(0);
    }
  });
});
