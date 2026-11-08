// ============================================================
//  W4 · 27.10.2026 — LE REGISTRE public.dateien SUIT LES RÈGLES DES FICHIERS
//  (20261027040790).
//
//  Joue les migrations jusqu'à 040790 (exclue), MESURE le rouge d'avant (le
//  Kraftstoff lisait l'AU d'un Mitarbeiter, contenu compris, par dateien.select),
//  puis joue la suite et arme #gesundheitsdateien comme le fera 040800 :
//   ① une ligne venue du KV suit app_state_lesbar(source_key) ;
//   ② une AU sans source KV : son auteur et personal.gesundheit_lesen ;
//   ③ le reste ne bouge pas ; sans dateien.select, rien de plus qu'avant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040790";
const U = (n) => `00000000-0000-4000-8000-0000000ba${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2);
const DISPO = ["master", "chefin", "teamleiter", "kraftstoff", "fuhrpark", "verwaltung", "lnb", "qm"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const DATEIEN_SELECT = ["master", "chefin", "teamleiter", "kraftstoff", "fuhrpark", "verwaltung", "lnb"];
const GESUND = ["master", "chefin", "teamleiter", "verwaltung"];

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
const sieht = (sub, pfad) => als(sub, async () => (await q("select inhalt from public.dateien where pfad = $1", [pfad])).length === 1);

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
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@w4d.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@w4d.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4d.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4d.test", d]);
  }
  await q(`insert into public.app_state (key, value, version) values ('state:antraege', $1, 1)
           on conflict (key) do update set value = excluded.value, version = 1`,
    [JSON.stringify([{ id: "a1", typ: "krank", name: "Bert Beispiel", maId: "ma-2", fileId: "au-bert" }])]);
  for (const [pfad, quelle, klass] of [["kv/file:au-bert", "file:au-bert", "datei"], ["kv/file:frei", "file:frei", "datei"],
    ["mail/au-ohne-quelle.pdf", null, "au"], ["mail/foto.jpg", null, "foto"]]) {
    await q(`insert into public.dateien (bucket, pfad, name, inhalt, klassifikation, source_key)
             values ('kv', $1, $1, 'data:x', $2, $3)`, [pfad, klass, quelle]);
  }
  await q("update public.dateien set created_by = $1 where pfad = 'mail/au-ohne-quelle.pdf'", [MA2]);
  vorher.kraftstoffAu = await sieht(DU.kraftstoff, "kv/file:au-bert");
  vorher.kraftstoffAuOhne = await sieht(DU.kraftstoff, "mail/au-ohne-quelle.pdf");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
  // 27.10.2026 — Release 3.2 arme #gesundheitsdateien (040800) ; le banc l'arme lui-même.
  await q("update public.app_state_lesematrix set scharf = true where grundschluessel = '#gesundheitsdateien'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · registre dateien", () => {
  it("le rouge d'avant : dateien.select ouvrait l'AU d'un Mitarbeiter, contenu compris", () => {
    expect(vorher).toEqual({ kraftstoffAu: true, kraftstoffAuOhne: true });
  });

  it("① une ligne venue du KV suit la règle du fichier", async () => {
    for (const d of DATEIEN_SELECT) {
      expect(await sieht(DU[d], "kv/file:au-bert"), d).toBe(GESUND.includes(d));
      expect(await sieht(DU[d], "kv/file:frei"), d).toBe(true);
    }
  });

  it("② une AU sans source KV : son auteur et personal.gesundheit_lesen", async () => {
    expect(await sieht(MA2, "mail/au-ohne-quelle.pdf")).toBe(true);
    expect(await sieht(MA1, "mail/au-ohne-quelle.pdf")).toBe(false);
    for (const d of DATEIEN_SELECT) expect(await sieht(DU[d], "mail/au-ohne-quelle.pdf"), d).toBe(GESUND.includes(d));
  });

  it("③ le reste ne bouge pas ; sans dateien.select rien de plus ; désarmer rend l'état d'avant", async () => {
    for (const d of DATEIEN_SELECT) expect(await sieht(DU[d], "mail/foto.jpg"), d).toBe(true);
    // 27.10.2026 (Rechte-Einheit, coordination ②) : Postfach/Datencenter couplent dateien.select — chaque
    // profil qui a le menu l'a, QM compris. « Sans dateien.select » se joue donc en le RETIRANT à QM.
    const hatte = (await q("select 1 from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = 'dateien.select'")).length > 0;
    await q("delete from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = 'dateien.select'");
    try {
      expect(await sieht(DU.qm, "mail/foto.jpg")).toBe(false);
    } finally {
      if (hatte) await q("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'dateien.select') on conflict do nothing");
    }
    expect(await sieht(MA1, "kv/file:frei")).toBe(false);
    await q("update public.app_state_lesematrix set scharf = false where grundschluessel = '#gesundheitsdateien'");
    try {
      expect(await sieht(DU.kraftstoff, "kv/file:au-bert")).toBe(true);
      expect(await sieht(DU.kraftstoff, "mail/au-ohne-quelle.pdf")).toBe(true);
    } finally {
      await q("update public.app_state_lesematrix set scharf = true where grundschluessel = '#gesundheitsdateien'");
    }
  });
});
