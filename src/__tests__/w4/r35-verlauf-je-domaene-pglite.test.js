// ============================================================
//  r35 · 27.10.2026 — DER VERLAUF JE DOMÄNE NACH MENÜ (20261029180400).
//
//  Alle Migrationen in PGlite, ein Konto je Dispo-Profil und ein Mitarbeiter,
//  Rolle `authenticated`, RLS aktiv. Gemessen wird verlauf_seite :
//   ① UNSCHARF (Auslieferung) : jedes Dispo-Profil liest den Verlauf wie
//     heute ganz — die Migration ändert nichts, bevor Schritt 3 der
//     Betriebsanleitung die Lesezeile scharf schaltet ;
//   ② SCHARF : ganz nur mit dem Menü Verlauf ; ohne Menü liest jedes Profil
//     MINDESTENS, was seine gemessenen Leser brauchen (Domäne seiner Menüs,
//     Glocken-Lots seines Profils), und nichts aus fremden Domänen ;
//   ③ der Mitarbeiter liest nur, was ihn meint (A8).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { ALLE_PROFILE } from "../../lib/roles.js";

const U = (i) => `00000000-0000-4000-8000-0000000e5${String(i).padStart(3, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA = U(90);

// Eine Zeile je Domäne, geschrieben vom Administrator (akteur ≠ dem Leser).
const ZEILEN = ["plan", "lohn", "zeitbefund", "ln", "statistik", "notation", "stammdaten", "fuhrpark",
  "verwaltung", "kraftstoff", "zugaenge"].map((d) => ({ id: "r35-" + d, aktion: "probe_" + d, domaene: d, ref: "x" }));

// Die gemessenen Leser ohne Menü Verlauf (Messung b2271c3a) : Profil → Domäne, die ein Schirm liest.
const GEMESSEN = [
  ["lnb", "ln"],                 // ln/hooks.js:133 LN-Verlauf
  ["lnb", "zeitbefund"],         // LnManagementView › Zeiterfassung
  ["lohn", "zeitbefund"],        // LohnBereich › Zeiterfassung
  ["lohn", "lohn"],              // lohn/buero.js:808, abschluss/repository.js:267
  ["statistiker", "statistik"],  // statistik/repository.js:535 Rücksetz-Prüfung
  ["einsatzleiter", "notation"], // notation/repository.js:202 Regelverlauf
  ["verwaltung", "stammdaten"],  // Stammdaten-Verlauf
  ...ALLE_PROFILE.map((d) => [d, "plan"]),   // PlanEdit, Menü-Sortierung, Richtigstellungs-Marke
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
const ids = async (sub) => als(sub, async () => (await q("select id from public.verlauf_seite(p_limit => 500)")).map((r) => r.id));
const menue = async (d) => (await q("select 1 from public.role_permissions where rolle::text = public.rolle_v2($1) and permission = 'ansicht.verlauf'", [d])).length > 0;
const scharf = (an) => q("update public.app_state_lesematrix set scharf = $1 where grundschluessel = 'state:eventlog*'", [an]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma@r35.test')", [MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r35.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@r35.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@r35.test", d]);
  }
  const lots = ALLE_PROFILE.map((d) => ({ id: "r35-lot-" + d, aktion: "notifications_alle_gelesen", domaene: "notifications",
    ref: "dispo:" + d, details: { ids: ["n1"] } }));
  const ma = [{ id: "r35-ma", aktion: "probe_ma", domaene: "zugaenge", ref: "x", details: { maId: "ma-1" } }];
  await als(KONTO.master, () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([...ZEILEN, ...lots, ...ma])]));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r35 · Verlauf je Domäne nach Menü", () => {
  it("die Lesezeile kommt UNSCHARF und verlangt das Menü", async () => {
    const z = (await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:eventlog*'"))[0];
    // S1 (03.11.2026) : 20261103180290 (EIN) arme la ligne — la chaîne entière la rend scharf.
    const ein = (await q("select lesen_scharf from public.app_state_ma_schalter"))[0]?.lesen_scharf === true;
    expect(z).toEqual({ permission: "ansicht.verlauf", scharf: ein });
  });

  it("① unscharf : jedes Dispo-Profil liest den Verlauf wie heute ganz", async () => {
    await scharf(false);
    for (const d of ALLE_PROFILE) {
      expect(await als(KONTO[d], async () => (await q("select public.app_state_lesbar('state:eventlog') l"))[0].l), d).toBe(true);
      expect((await ids(KONTO[d])).length, d).toBe(ZEILEN.length + ALLE_PROFILE.length + 1);
    }
  });

  it("② scharf : ganz nur mit dem Menü Verlauf (A4 für das Journal)", async () => {
    await scharf(true);
    try {
      const ohne = [];
      for (const d of ALLE_PROFILE) {
        const l = await als(KONTO[d], async () => (await q("select public.app_state_lesbar('state:eventlog') l"))[0].l);
        if (l !== await menue(d)) ohne.push(d);
      }
      expect(ohne).toEqual([]);
      expect(await menue("master")).toBe(true);
      expect(await menue("kraftstoff")).toBe(false);
    } finally { await scharf(false); }
  });

  it("② scharf : kein Schirm verliert eine Zeile (Projektion ⊇ gemessene Leser)", async () => {
    await scharf(true);
    try {
      const fehlt = [];
      for (const [d, dom] of GEMESSEN) if (!(await ids(KONTO[d])).includes("r35-" + dom)) fehlt.push(`${d}:${dom}`);
      for (const d of ALLE_PROFILE) if (!(await ids(KONTO[d])).includes("r35-lot-" + d)) fehlt.push(`${d}:lot`);
      expect(fehlt).toEqual([]);
    } finally { await scharf(false); }
  });

  it("② scharf : ohne Menü nichts aus fremden Domänen", async () => {
    await scharf(true);
    try {
      const k = await ids(KONTO.kraftstoff);
      expect(k).toContain("r35-kraftstoff");
      for (const fremd of ["r35-lohn", "r35-zeitbefund", "r35-notation", "r35-stammdaten", "r35-zugaenge", "r35-lot-lohn"])
        expect(k, fremd).not.toContain(fremd);
      expect(await ids(KONTO.lnb)).not.toContain("r35-lohn");
    } finally { await scharf(false); }
  });

  it("③ der Mitarbeiter liest nur, was ihn meint — unscharf wie scharf (A8)", async () => {
    for (const an of [false, true]) {
      await scharf(an);
      try {
        expect(await ids(MA), String(an)).toEqual(["r35-ma"]);
      } finally { await scharf(false); }
    }
  });
});
