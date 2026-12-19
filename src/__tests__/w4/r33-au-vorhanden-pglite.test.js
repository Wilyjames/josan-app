// ============================================================
//  R3.3 · F2 (Inhaber via Koordinator, 27.10.2026) — « AU liegt vor » ohne
//  die Datei, für wer die Gesundheit nicht liest (Lohn).
//
//  Spielt die Migrationen bis 20261029110000 (ausgeschlossen), MISST das Rot
//  von vorher (Lohn sieht bei fremden Krank weder fileId noch irgendein
//  Zeichen einer AU), spielt dann den Rest. Für die 16 Rollen:
//   ① wer personal.gesundheit_lesen hat: fileId (und auVorhanden);
//   ② wer nur lohn.betraege_lesen hat (Lohn): typ krank, auVorhanden true,
//     NIE fileId, fname, grund, detail, auNachgereicht;
//   ③ wer keins von beiden hat: typ abwesend, kein auVorhanden;
//   ④ der MA: sein eigener Eintrag ganz, der fremde ohne auVorhanden;
//   ⑤ ein Krank OHNE AU bekommt kein auVorhanden; Rejouable.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261029110000";
const U = (n) => `00000000-0000-4000-8000-0000000c3${String(n).padStart(3, "0")}`;
const MA1 = U(1);
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const ANTRAEGE = [
  { id: "k1", typ: "krank", name: "Bert Beispiel", maId: "ma-2", von: "2026-10-22", bis: "2026-10-23", status: "genehmigt",
    detail: "Rücken", fileId: "au-b", fname: "au.pdf", grund: "x", auNachgereicht: "2026-10-24T08:00:00Z" },
  { id: "k2", typ: "krank", name: "Bert Beispiel", maId: "ma-2", von: "2026-11-02", bis: "2026-11-02", status: "genehmigt", detail: "Kopf" },
  { id: "k3", typ: "krank", name: "Anna Muster", maId: "ma-1", von: "2026-10-12", bis: "2026-10-13", status: "genehmigt", fileId: "au-a" },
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
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const recht = (sub, p) => als(sub, async () => (await q("select public.app_state_lese_recht($1) r", [p]))[0].r === true);
const nachId = (l) => Object.fromEntries(l.map((x) => [x.id, x]));
const volleZeile = async () => (await q("select value, version from public.app_state where key = 'state:antraege'"))[0];

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await q("insert into auth.users (id, email) values ($1, 'ma-1@r33.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma-1@r33.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@r33.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@r33.test", d]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1)", [JSON.stringify(ANTRAEGE)]);
  vorher.lohn = nachId((await eigen(DU.lohn, "state:antraege")).value);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.3 F2 · auVorhanden", () => {
  it("das Rot von vorher: Lohn sah bei Berts Krank weder fileId noch ein Zeichen der AU", () => {
    expect(vorher.lohn.k1.typ).toBe("krank");
    expect(vorher.lohn.k1.fileId).toBeUndefined();
    expect(vorher.lohn.k1.auVorhanden).toBeUndefined();
  });

  it("die Migration füllt nur Krank mit AU nach und hebt die Version", async () => {
    const z = await volleZeile();
    const v = nachId(JSON.parse(z.value));
    expect(v.k1.auVorhanden).toBe(true);
    expect(v.k3.auVorhanden).toBe(true);
    expect(v.k2.auVorhanden).toBeUndefined();
    expect(Number(z.version)).toBe(2);
  });

  it("je Rolle: fileId nur mit Gesundheit, auVorhanden mit Gesundheit oder Lohnbeträgen, sonst abwesend", async () => {
    for (const d of DISPO) {
      const gesund = await recht(DU[d], "personal.gesundheit_lesen");
      const betrag = await recht(DU[d], "lohn.betraege_lesen");
      const v = nachId((await eigen(DU[d], "state:antraege")).value);
      if (!gesund) for (const f of ["fileId", "fname", "grund", "detail", "auNachgereicht"])
        expect(v.k1[f], `${d} ${f}`).toBeUndefined();
      if (gesund) expect(v.k1.fileId, d).toBe("au-b");
      if (gesund || betrag) {
        expect(v.k1.typ, d).toBe("krank");
        expect(v.k1.auVorhanden, `${d} auVorhanden`).toBe(true);
      } else {
        expect(v.k1.typ, d).toBe("abwesend");
        expect(v.k1.auVorhanden, `${d} auVorhanden`).toBeUndefined();
      }
      expect(v.k2.auVorhanden, `${d} k2`).toBeUndefined();
    }
  });

  it("Lohn im Besonderen: krank mit AU, ohne Datei", async () => {
    expect(await recht(DU.lohn, "personal.gesundheit_lesen")).toBe(false);
    const v = nachId((await eigen(DU.lohn, "state:antraege")).value);
    expect(v.k1).toMatchObject({ typ: "krank", auVorhanden: true });
    expect(v.k1.fileId).toBeUndefined();
  });

  it("der MA: sein eigener Eintrag ganz, der fremde ohne auVorhanden", async () => {
    const v = nachId((await eigen(MA1, "state:antraege")).value);
    expect(v.k3).toMatchObject({ fileId: "au-a", auVorhanden: true });
    // r35 (20261029180600, E2) : der fremde Eintrag erreicht den MA gar nicht mehr
    // (ohne Plan kein Sakra-Team) — also auch kein auVorhanden.
    expect(v.k1).toBeUndefined();
    expect(JSON.stringify(v)).not.toContain("auVorhanden\":true,\"id\":\"k1");
  });

  it("rejouable: ein zweiter Lauf ändert weder Spec noch Version", async () => {
    const spec1 = (await q("select spec from public.app_state_eigen_spec where grundschluessel = 'state:antraege'"))[0].spec;
    await db.exec(__anwenden(() => fs.readFileSync(new URL("../../../supabase/migrations/20261029110000_r33_au_vorhanden.sql", import.meta.url), "utf8")));
    const spec2 = (await q("select spec from public.app_state_eigen_spec where grundschluessel = 'state:antraege'"))[0].spec;
    expect(spec2).toEqual(spec1);
    expect(Number((await volleZeile()).version)).toBe(2);
  });
});
