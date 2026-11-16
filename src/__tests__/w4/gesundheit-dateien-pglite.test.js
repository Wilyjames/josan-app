// ============================================================
//  W4 · 27.10.2026 — LES FICHIERS DE SANTÉ (040700, Release 3.1 ; armement
//  040800, Release 3.2).
//
//  Joue les migrations jusqu'à 20261027040700 (exclue), MESURE le rouge
//  d'avant (tout compte lisait l'AU d'un autre), puis joue la suite. Par la
//  porte REST (rôle authenticated, RLS active) :
//   ① AU d'un Antrag krank : le Mitarbeiter concerné (par maId, sinon par son
//     nom) et personal.gesundheit_lesen (dont TL, EL) ; ni un collègue ni le QM ;
//   ② document médical de la Personalakte : le Mitarbeiter (mitarbeiterId) et
//     personal.gesundheit_lesen + personal.select ; un type non médical reste ouvert ;
//   ③ ce qui n'est pas de la santé ne bouge pas (Urlaub-Formular, fichier
//     encore sans Zeiger — la relecture de l'envoyeur) ; le bucket suit ;
//     retirer la permission = une ligne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040700";
const U = (n) => `00000000-0000-4000-8000-0000000b7${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2);
const DISPO = ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter", "qm", "lohn"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const GESUND = ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter"];
const AKTE_LESER = ["master", "chefin", "verwaltung"];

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

const ANTRAEGE = [
  { id: "a1", typ: "krank", name: "Anna  Muster", fileId: "au-anna", fname: "au.pdf" },
  { id: "a2", typ: "krank", name: "Bert Beispiel", maId: "ma-2", fileId: "au-bert" },
  { id: "a3", typ: "urlaub", name: "Anna Muster", fileId: "urlaub-anna" },
];
const VERWALTUNG = {
  maDokumente: [{ id: "d1", mitarbeiterId: "ma-1", typId: "t-g25" }, { id: "d2", mitarbeiterId: "ma-2", typId: "t-g25" },
    { id: "d3", mitarbeiterId: "ma-1", typId: "t-fs" }],
  dokumentTypen: [{ id: "t-g25", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" }, { id: "t-fs", name: "Führerschein", kategorie: "nachweis" }],
};
const AKTE = { dokumente: { d1: { dateiId: "file-med-anna" }, d2: { dateiId: "file-med-bert" }, d3: { dateiId: "file-fs-anna" } }, medizinischZugriffe: [] };
const DATEIEN = ["au-anna", "au-bert", "urlaub-anna", "file-med-anna", "file-med-bert", "file-fs-anna", "neu-ohne-zeiger"];

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@w4g.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@w4g.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4g.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4g.test", d]);
  }
  const setze = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = 1`, [k, JSON.stringify(v)]);
  await setze("state:antraege", ANTRAEGE);
  await setze("state:verwaltung", VERWALTUNG);
  await setze("state:personalakte", AKTE);
  for (const id of DATEIEN) await setze("file:" + id, { name: id, type: "application/pdf", data: "data:x" });

  vorher.maFremdeAU = await liest(MA1, "file:au-bert");
  vorher.tlMedizin = await liest(DU.teamleiter, "file:file-med-anna");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
  // 27.10.2026 — Release 3.2 : l'armement est la migration 20261027040800 ; le banc l'exige.
  expect((await q("select scharf from public.app_state_lesematrix where grundschluessel = '#gesundheitsdateien'"))[0].scharf).toBe(true);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · fichiers de santé", () => {
  it("le rouge d'avant : l'AU d'un collègue et le document médical se lisaient", () => {
    expect(vorher).toEqual({ maFremdeAU: true, tlMedizin: true });
  });

  it("① AU : le Mitarbeiter concerné (maId, sinon nom) et personal.gesundheit_lesen", async () => {
    expect(await liest(MA1, "file:au-anna")).toBe(true);
    expect(await liest(MA1, "file:au-bert")).toBe(false);
    expect(await liest(MA2, "file:au-bert")).toBe(true);
    expect(await liest(MA2, "file:au-anna")).toBe(false);
    for (const d of GESUND) for (const k of ["file:au-anna", "file:au-bert"]) expect(await liest(DU[d], k), `${d} ${k}`).toBe(true);
    for (const d of ["qm", "lohn"]) expect(await liest(DU[d], "file:au-anna"), d).toBe(false);
  });

  it("② document médical : le Mitarbeiter concerné et personal.gesundheit_lesen ; un type non médical reste ouvert", async () => {
    expect(await liest(MA1, "file:file-med-anna")).toBe(true);
    expect(await liest(MA1, "file:file-med-bert")).toBe(false);
    for (const d of AKTE_LESER) expect(await liest(DU[d], "file:file-med-bert"), d).toBe(true);
    // la Personalakte exige personal.select : le Teamleiter ouvre l'AU, pas le dossier médical
    for (const d of ["teamleiter", "einsatzleiter", "qm"]) expect(await liest(DU[d], "file:file-med-anna"), d).toBe(false);
    expect(await liest(DU.teamleiter, "file:file-fs-anna")).toBe(true);
  });

  it("③ le reste ne bouge pas ; le bucket suit ; retirer la permission = une ligne", async () => {
    // S1 (03.11.2026, 20261103180290 EIN) : la session MA ne lit que SES pièces — Anna lit son
    // Urlaub-Beleg ; Bert ne lit plus ni celui d'Anna ni une pièce sans propriétaire (C1).
    const ein = (await q("select lesen_scharf from public.app_state_ma_schalter"))[0]?.lesen_scharf === true;
    for (const k of ["file:urlaub-anna", "file:neu-ohne-zeiger"]) {
      expect(await liest(DU.teamleiter, k), k).toBe(true);
      expect(await liest(MA2, k), k).toBe(!ein);
    }
    expect(await liest(MA1, "file:urlaub-anna")).toBe(true);
    expect(await liest(MA1, "file:file-fs-anna"), "sa pièce de Personalakte, non médicale").toBe(true);
    const bucket = (sub, k) => als(sub, async () => (await q("select public.kv_dateien_lesbar($1) b", [k]))[0].b);
    expect(await bucket(DU.qm, "file:au-anna")).toBe(false);
    expect(await bucket(DU.verwaltung, "file:au-anna")).toBe(true);
    await q("delete from public.role_permissions where rolle = 'verwaltung' and permission = 'personal.gesundheit_lesen'");
    try {
      expect(await liest(DU.verwaltung, "file:au-anna")).toBe(false);
    } finally {
      await q("insert into public.role_permissions (rolle, permission) values ('verwaltung', 'personal.gesundheit_lesen')");
    }
    expect(await liest(DU.verwaltung, "file:au-anna")).toBe(true);
  });
});
