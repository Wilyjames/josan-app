// ============================================================
//  W4 · 27.10.2026 — LE VERLAUF SANS MONTANTS, LES TAUX NOMMÉS (040600).
//
//  Joue les migrations jusqu'à 20261027040600 (exclue), MESURE le rouge
//  d'avant, puis joue la suite. Par la porte REST (rôle authenticated) :
//   ① verlauf_seite : details.abweichungCent pour lohn.betraege_lesen seul ;
//     les minutes restent pour tous ;
//   ② state:lohnsaetze, state:lohnkonditionen : les lecteurs d'aujourd'hui
//     lisent toujours (Saat = l'état d'avant) ; retirer lohn.saetze_lesen au
//     qm (une ligne de role_permissions) les lui ferme, table comprise.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040600";
const U = (n) => `00000000-0000-4000-8000-0000000b6${String(n).padStart(3, "0")}`;
const DISPO = ["master", "chefin", "lohn", "teamleiter", "einsatzleiter", "qm", "kraftstoff"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));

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
const liest = (sub, key) => als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const details = (sub) => als(sub, async () =>
  (await q("select details from public.verlauf_seite() where id = 'w4ev-abr'"))[0]?.details);

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4c.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4c.test", d]);
  }
  for (const k of ["state:lohnsaetze", "state:lohnkonditionen"])
    await q("insert into public.app_state (key, value, version) values ($1, '{\"x\":1}', 1) on conflict (key) do nothing", [k]);
  await als(DU.lohn, () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([
    { id: "w4ev-abr", aktion: "zeitbefund_abgerechnet", domaene: "zeitbefund", ref: "s:1",
      details: { abweichungMinuten: 30, abweichungCent: 900, satzCentProStunde: 1800 } }])]));

  vorher.tlCent = (await details(DU.teamleiter))?.abweichungCent;
  vorher.qmSaetze = await liest(DU.qm, "state:lohnsaetze");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · Verlauf sans montants, taux nommés", () => {
  it("le rouge d'avant : le Teamleiter lisait l'écart en € au Verlauf", () => {
    expect(vorher.tlCent).toBe(900);
    expect(vorher.qmSaetze).toBe(true);
  });

  it("① verlauf_seite : les € pour lohn.betraege_lesen ; les minutes pour tous", async () => {
    for (const d of ["master", "chefin", "lohn"]) expect((await details(DU[d])), d).toMatchObject({ abweichungCent: 900, satzCentProStunde: 1800 });
    for (const d of ["teamleiter"]) {
      const x = await details(DU[d]);
      expect(x, d).toEqual({ abweichungMinuten: 30 });
    }
    // ZUG5 (04.11.2026) : S1 EIN (20261103180290, banc s1-rls-fermer « les profils sans le menu lisent le Verlauf par
    // verlauf_seite (leurs domaines) ») — kraftstoff n'a pas ansicht.verlauf : l'entrée du domaine lohn ne lui est
    // plus rendue du tout, ni montant ni minutes.
    expect(await details(DU.kraftstoff), "kraftstoff").toBeUndefined();
  });

  it("② les taux : les lecteurs d'aujourd'hui lisent ; retirer lohn.saetze_lesen au qm les ferme", async () => {
    // 27.10.2026 · coordination (Rollen-Prüfung A5) : « Einsatzleitung sieht
    // keine €; QM nur lesend ohne € » — W4 030300 retire les taux à qm et à l'EL.
    for (const d of ["master", "chefin", "lohn"]) expect(await liest(DU[d], "state:lohnsaetze"), d).toBe(true);
    for (const d of ["master", "chefin", "lohn"]) expect(await liest(DU[d], "state:lohnkonditionen"), d).toBe(true);
    for (const d of ["einsatzleiter", "teamleiter", "qm"]) expect(await liest(DU[d], "state:lohnsaetze"), d).toBe(false);
    for (const d of ["einsatzleiter", "qm"]) expect(await liest(DU[d], "state:lohnkonditionen"), d).toBe(false);
    expect(await liest(DU.teamleiter, "state:lohnkonditionen")).toBe(false);
    const pol = (await q("select qual from pg_policies where tablename = 'lohn_stundensaetze' and policyname = 'lohn_stundensaetze_select'"))[0].qual;
    expect(pol).toMatch(/lohnsatz\.select/);
    expect(pol).toMatch(/lohn\.saetze_lesen/);
    // 27.10.2026 (A5) : qm n'a plus le droit ; le rendre est UNE ligne, et la retirer referme.
    // 27.10.2026 (coordination) : QM n'a plus non plus lohn.select (« lohn.* für QM ausnehmen ») — le
    // rendre est donc DEUX lignes, la clé de paie (lohn.select) et le taux (lohn.saetze_lesen).
    await q("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'lohn.saetze_lesen'), ('qualitaetsmanagement', 'lohn.select') on conflict do nothing");
    try {
      expect(await liest(DU.qm, "state:lohnkonditionen")).toBe(true);
    } finally {
      await q("delete from public.role_permissions where rolle = 'qualitaetsmanagement' and permission in ('lohn.saetze_lesen', 'lohn.select')");
    }
    expect(await liest(DU.qm, "state:lohnkonditionen")).toBe(false);
    expect(await liest(DU.lohn, "state:lohnsaetze")).toBe(true);
  });
});
