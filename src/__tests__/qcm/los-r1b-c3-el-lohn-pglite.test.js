// ============================================================
//  QCM LOS-R1B · 30.10.2026 (K1-QCM-R1B) — C3 b, Server.
//  Inhaber : « L'EL voit heures et totaux par chantier, pas le salaire de
//  chaque personne (⚠ retrait) ».
//   ① die EL liest keine Lohnbeträge pro Person : weder das Fixgehalt
//     (state:buerokonfig) noch die Büro-Photo je Person (state:bueroabschluss)
//     — weder als Zeile noch als Part ;
//   ② die EL liest weiter die Stunden und die Summen : Lohnkosten je
//     Baustelle (state:lohnkosten), Büro-Stunden (state:buero), Soll-Stunden
//     und Modus, Stunden und Total der Photo ;
//   ③ die Tabellen mit einem Euro je Person (buero_konditionen,
//     buero_monatsabschluss, kraftstoff_lohnabzuege) : die EL sieht keine
//     Zeile, der Lohn alle ;
//   ④ Lohn, GF und Administrator lesen alles wie vorher ; ein Profil ohne
//     lohn.select bekommt auch keinen Part ;
//   ⑤ keine Zeile von role_permissions ändert sich (Projektion, kein Entzug).
//  ROT OHNE DIE MIGRATION (QCM_R1B_C3_OHNE=1) : ① ③. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031138200_qcm_c3_el_ohne_lohn_je_person.sql";
const OHNE = process.env.QCM_R1B_C3_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000c3b${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

const KONFIG = { "m-erika": { modus: "fix", fixgehalt: 3210, stundenMonat: 160, von: "Lohnbüro" },
  "m-otto": { modus: "stunden", stundenTag: 8, von: "Lohnbüro" } };
const ABSCHLUSS = { "2026-10": { monat: "2026-10", status: "geschlossen", von: "Lohnbüro",
  schnappschuss: { monat: "2026-10", lohn: { mitarbeiter: 2, stunden: 312, betrag: 5170.5, unlesbar: 0, jeMitarbeiter: [
    { maId: "m-erika", name: "Erika Probe", stunden: 160, betrag: 3210, brutto: 3210, fix: true },
    { maId: "m-otto", name: "Otto Test", stunden: 152, betrag: 1960.5, brutto: 1960.5, fix: false }] } } } };
const LOHNKOSTEN = { "2026-10": { "Baustelle Nord": 1234500, "Baustelle Süd": 987600 } };
const BUERO = [{ id: "b1", maId: "m-otto", datum: "2026-10-05", von: "08:00", bis: "16:00", stunden: 8 }];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Was ein Profil von einem Schlüssel liest : die Zeile, sonst der Part (wie supabase.js). */
const liest = (rolle, key) => als(rolle, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return { wie: "zeile", wert: JSON.parse(z[0].value) };
  const p = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return p ? { wie: "part", wert: JSON.parse(p.value) } : { wie: "nichts", wert: null };
});
const zeilen = (rolle, tabelle) => als(rolle, async () => (await q(`select count(*)::int n from public.${tabelle}`))[0].n);
const hat = async (rolle, recht) => (await q("select 1 from public.role_permissions where rolle = $1 and permission = $2", [rolle, recht])).length === 1;
const EUROS = /fixgehalt|"betrag":3210|"brutto"|1960\.5/;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcmc3@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcmc3@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await setzen(db, "state:buerokonfig", KONFIG);
  await setzen(db, "state:bueroabschluss", ABSCHLUSS);
  await setzen(db, "state:lohnkosten", LOHNKOSTEN);
  await setzen(db, "state:buero", BUERO);
  await db.query(`insert into public.buero_konditionen (mitarbeiter_ref, gueltig_ab, modus, fixgehalt, stunden_monat, source_key)
                  values ('m-erika', '2026-10', 'fix', 3210, 160, 'state:buerokonfig#m-erika')`);
  await db.query(`insert into public.buero_monatsabschluss (monat, status, schnappschuss, von, source_key)
                  values ('2026-10', 'geschlossen', $1, 'Lohnbüro', 'state:bueroabschluss#2026-10')`, [JSON.stringify(ABSCHLUSS["2026-10"].schnappschuss)]);
  await db.query(`insert into public.kraftstoff_lohnabzuege (ma_name, betrag, monat, grund, source_key)
                  values ('Otto Test', 42.5, '2026-10', 'Tankkarte privat', 'state:fuelreq#lohnabzug-1')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM LOS-R1B · C3 b · die EL ohne Lohn je Person", () => {
  // 09.11.2026 · G40 (le propriétaire, migration 20261109110000) REMPLACE C3 b pour l'Einsatzleitung :
  // « l'Einsatzleitung ne voit EN AUCUN CAS les salaires ». Elle n'a plus lohn.select :
  // elle ne lit plus RIEN des clés de paie — ni la part sans euros (C3 b), ni les sommes.
  it("① G40 : die EL liest keine Lohnschlüssel mehr — weder Zeile noch Part", async () => {
    for (const key of ["state:buerokonfig", "state:bueroabschluss", "state:lohnkosten", "state:buero"]) {
      const k = await liest("einsatzleiter", key);
      expect(k.wie, "G40 · " + key).toBe("nichts");
      expect(JSON.stringify(k.wert ?? null)).not.toMatch(EUROS);
    }
  }, 120000);

  it("② G40 : die EL sieht auch keine Summe je Baustelle (Euro) mehr", async () => {
    const lk = await liest("einsatzleiter", "state:lohnkosten");
    expect(lk.wert, "G40 : keine Lohnkosten je Baustelle").toBeNull();
    // Die Lohnrollen lesen die Summe weiter.
    expect((await liest("lohn", "state:lohnkosten")).wert).toEqual(LOHNKOSTEN);
  }, 120000);

  it("③ die Tabellen mit Euro je Person : die EL sieht keine Zeile, der Lohn alle", async () => {
    for (const t of ["buero_konditionen", "buero_monatsabschluss", "kraftstoff_lohnabzuege"]) {
      expect(await zeilen("einsatzleiter", t), "EL · " + t).toBe(0);
      expect(await zeilen("lohn", t), "Lohn · " + t).toBe(1);
    }
  }, 120000);

  it("④ Lohn, GF, Administrator lesen alles ; ohne lohn.select kein Part", async () => {
    for (const r of ["lohn", "geschaeftsfuehrung", "administrator"]) {
      const k = await liest(r, "state:buerokonfig");
      expect(k.wie, r).toBe("zeile");
      expect(k.wert, r).toEqual(KONFIG);
      expect((await liest(r, "state:bueroabschluss")).wert, r).toEqual(ABSCHLUSS);
    }
    for (const r of ["verwaltung", "teamleiter", "statistiker"]) {
      expect((await liest(r, "state:buerokonfig")).wie, r).toBe("nichts");
      expect((await liest(r, "state:bueroabschluss")).wie, r).toBe("nichts");
    }
  }, 120000);

  it("⑤ G40 : die EL verliert lohn.select (Entscheid le propriétaire 09.11), bekommt kein lohn.betraege_lesen", async () => {
    expect(await hat("einsatzleiter", "lohn.select"), "G40 : retiré sur décision explicite").toBe(false);
    expect(await hat("einsatzleiter", "lohn.betraege_lesen")).toBe(false);
    const halter = (await q("select string_agg(rolle::text, ',' order by rolle::text) r from public.role_permissions where permission = 'lohn.betraege_lesen'"))[0].r;
    expect(halter).toBe("administrator,geschaeftsfuehrung,lohn");
  }, 120000);
});
