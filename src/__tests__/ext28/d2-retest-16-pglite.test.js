// ============================================================
//  EXT-28 · D2 — scripts/w4-storage/retest-d2-dokumente.mjs, joué sur PGlite
//  (vraies policies, vraies portes 20261031021000, miroir allumé) :
//   ① tables : 16 rôles verts, la Disposition lit au miroir ;
//   ② dual : 16 verts, aucune note d'écart ; ③ kv : Rückweg, zéro appel serveur ;
//   ④ mutations → rouge : miroir périmé sans erreur notée, interrupteur non
//     posé, compte absent, parité violée ;
//   ⑤ CLI : production refusée (EXIT 2), clé absente (EXIT 2), aucun secret.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { retest, ROLLEN, refErlaubt, STAGING } from "../../../scripts/w4-storage/retest-d2-dokumente.mjs";

const U = (i) => `00000000-0000-4000-8000-0000000d22${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));
const fiche = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  akte: null, baustelle: "2026-10-26|0", sids: [], zeitraum: { von: "2026-10-26", bis: "2026-10-26", woche: "2026-W44" },
  felder: { anr: { wert: "A-1" } }, tabellen: null, zuErgaenzen: [], zustand: "Entwurf",
  erstelltAm: "2026-10-26T08:00:00Z", erstelltVon: "Probe", geaendertAm: "2026-10-26T08:00:00Z",
  ausgabe: null, rueckgabe: null, verlauf: [], ...extra,
});
const DOKS = [
  fiche("dok-r-a"), fiche("dok-r-a2", { wurzel: "dok-r-a", vorgaenger: "dok-r-a", version: 2, zustand: "unterschrieben" }),
  fiche("dok-r-b"), fiche("dok-r-c", { wurzel: "" }),
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const modus = (m) => (m == null ? q("delete from public.app_config where key = 'read_from'")
  : q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', $1::text))
       on conflict (key) do update set value = excluded.value`, [m]));

function weltPglite(sub) {
  return {
    heute: () => als(sub, async () => {
      const z = await q("select value, version from public.app_state where key = 'state:dokumente'");
      if (z.length) return { liste: JSON.parse(z[0].value), version: Number(z[0].version), quelle: "kv" };
      const e = (await q("select public.app_state_eigen_lesen('state:dokumente') e"))[0].e;
      return e ? { liste: JSON.parse(e.value), version: Number(e.version), quelle: "eigen" } : { liste: null, version: null };
    }),
    lesenRpc: (id) => als(sub, async () => (await q("select public.dokument_lesen($1, false) r", [id]))[0].r),
    ketteRpc: (w) => als(sub, async () => (await q("select public.dokument_kette_lesen($1, false) r", [w]))[0].r),
    serverModus: () => als(sub, async () => {
      const z = await q("select value ->> 'kvs:dokumente' m from public.app_config where key = 'read_from'");
      const m = z.length ? z[0].m : null;
      return m === "dual" || m === "tables" ? m : "kv";
    }),
  };
}
const paritaet = async () => {
  const p = (await q("select public.kvs_dokumente_paritaet() p"))[0].p;
  const n = (await q("select count(*)::int n from public.kv_lese_abweichungen where domaene = 'dokumente'"))[0].n;
  const rest = { ...p };
  delete rest.beispiele;
  return { ...rest, notizen: n };
};
const lauf = (m, extra = {}) => retest({ modus: m, weltFuer: async (r) => weltPglite(KONTO[r]), ...extra });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma@d22.test')", [KONTO.mitarbeiter]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@d22.test', 'mitarbeiter', 'ma-1', 'Anna Muster')",
    [KONTO.mitarbeiter]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@d22.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@d22.test", d]);
  }
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 11)", [JSON.stringify(DOKS)]);
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-28 D2 · retest-d2-dokumente (PGlite)", () => {
  it("① tables : 16 rôles verts, la Disposition lit au miroir, parité 0", async () => {
    await modus("tables");
    const aus = await lauf("tables", { paritaet });
    expect(aus.rollen.filter((r) => !r.gruen).map((r) => [r.rolle, r.befunde])).toEqual([]);
    expect(aus.gruen).toBe(true);
    expect(aus.zusammenfassung).toMatchObject({ rollen: 16, gruen: 16, abweichend: 0 });
    expect(aus.rollen.find((r) => r.rolle === "master").quellen.spiegel).toBeGreaterThan(0);
    expect(aus.paritaet).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, gruen: true });
  });

  it("② dual : 16 verts, aucune note d'écart", async () => {
    await modus("dual");
    const aus = await lauf("dual", { paritaet });
    expect(aus.gruen).toBe(true);
    expect(aus.paritaet.notizen).toBe(0);
  });

  it("③ kv : le Rückweg, zéro appel serveur, 16 verts (même sans interrupteur)", async () => {
    await modus(null);
    const aus = await lauf("kv");
    expect(aus.gruen).toBe(true);
    for (const r of aus.rollen) expect(r.rueckweg, r.rolle).toEqual({ gleich: true, serverAufrufe: 0 });
  });

  it("④ miroir périmé SANS erreur notée : rouge (fiche et chaîne ≠ heute), parité violée", async () => {
    await modus("tables");
    await db.exec("begin");
    try {
      await q(`update public.ausgangsdokumente set daten = jsonb_set(daten, '{zustand}', '"VERALTET"') where id = 'dok-r-a2'`);
      const aus = await lauf("tables", { rollen: ["master", "chefin"], paritaet });
      expect(aus.gruen).toBe(false);
      expect(aus.rollen[0].befunde.join(" ")).toMatch(/Fiche ≠ heute/);
      expect(aus.rollen[0].befunde.join(" ")).toMatch(/Kette .* ≠ heute/);
      expect(aus.paritaet).toMatchObject({ abweichend: 1, gruen: false });
    } finally { await db.exec("rollback"); }
  });

  it("④ interrupteur non posé alors que tables est demandé : rouge ; compte absent : rouge", async () => {
    await modus(null);
    const aus = await lauf("tables", { rollen: ["master"] });
    expect(aus.gruen).toBe(false);
    expect(aus.rollen[0].befunde.join(" ")).toMatch(/Server-Modus kv, erwartet tables/);
    await modus("tables");
    const ohne = await retest({ modus: "tables", rollen: ["master", "qm"], weltFuer: async (r) => (r === "qm" ? null : weltPglite(KONTO[r])) });
    expect(ohne.gruen).toBe(false);
    expect(ohne.rollen.find((r) => r.rolle === "qm").befunde).toEqual(["kein Konto / Anmeldung verweigert"]);
  });

  it("④ rien n'est écrit au KV ni au miroir par le retest", async () => {
    const etat = async () => q("select (select md5(value) || version from public.app_state where key = 'state:dokumente') kv, (select md5(string_agg(id || daten::text, ',' order by id)) from public.ausgangsdokumente) sp");
    const vor = await etat();
    for (const m of ["tables", "dual"]) { await modus(m); await lauf(m); }
    expect(await etat()).toEqual(vor);
  });

  it("⑤ CLI : Staging seul ; production → EXIT 2 ; clé absente → EXIT 2 ; aucun secret dans la sortie", () => {
    expect(refErlaubt(STAGING)).toBe(true);
    expect(refErlaubt("uvtruhrykxkvjutbzkup")).toBe(false);
    const run = (args, env = {}) => spawnSync(process.execPath, ["scripts/w4-storage/retest-d2-dokumente.mjs", ...args],
      { encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
    const prod = run(["--ref", "uvtruhrykxkvjutbzkup"], { SUPABASE_ANON_KEY: "x" });
    expect(prod.status).toBe(2);
    expect(prod.stderr).toMatch(/nur gegen Staging/);
    const ohneKey = run(["--ref", STAGING]);
    expect(ohneKey.status).toBe(2);
    expect(ohneKey.stderr).toMatch(/SUPABASE_ANON_KEY fehlt/);
    const falscherModus = run(["--ref", STAGING, "--konten", "package.json", "--modus", "storage"], { SUPABASE_ANON_KEY: "x" });
    expect(falscherModus.status).toBe(2);
    const quelltext = fs.readFileSync("scripts/w4-storage/retest-d2-dokumente.mjs", "utf8");
    expect(quelltext).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}/);              // aucun JWT en dur
    expect(quelltext).not.toMatch(/console\.log\([^)]*(passwort|email|anonKey|serviceKey)/);
  });
});
