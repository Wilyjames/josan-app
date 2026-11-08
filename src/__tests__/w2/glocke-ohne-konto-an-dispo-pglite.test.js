// ============================================================
//  W2 (27.10.2026) — une cloche « ma:<ref> » sans compte va à la Disposition.
//  Migration 20261027030300 (décision du propriétaire). Ce banc prouve :
//   ① un avis à un homme SANS compte → une ligne chez dispo:verwaltung, nom
//     et « ohne App-Konto » devant le texte, lien documents, provenance dans
//     daten, quelle_id inchangé ; nommé dans `umgeleitet` ;
//   ② un homme AVEC compte : rien ne change ;
//   ③ dokument_ablauf n'est pas dévié (le bureau a déjà sa cloche) ; « ma:* »
//     et une adresse inconnue hors « ma: » restent dans ohne_empfaenger ;
//   ④ réémettre à l'identique n'écrit rien ; le retrait par id retrouve la
//     ligne déviée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const U = (n) => `00000000-0000-4000-8000-00000000c3${String(n).padStart(2, "0")}`;
async function als(uid, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const senden = (liste) => als(U(1), async () => (await q("select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]))[0].r);
const zeilen = (quelle) => q("select empfaenger_id, an, text, ziel, daten from public.notifications where quelle_id = $1 and zurueckgezogen_am is null order by empfaenger_id", [quelle]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [n, role, drole, ref] of [[1, "disposition", "verwaltung", null], [2, "mitarbeiter", null, "mitkonto"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [U(n), `g${n}@test`]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)",
      [U(n), `g${n}@test`, role, drole, ref]);
  }
  await q("insert into public.mitarbeiter (name, source_key) values ('Probe Ohnekonto', 'ohnekonto'), ('Probe Mitkonto', 'mitkonto')");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("glocke_senden · ma:<ref> sans compte → dispo:verwaltung", () => {
  it("① dévié vers la Disposition, nommé, provenance gardée", async () => {
    const r = await senden([{ id: "w2-g1", an: "ma:ohnekonto", typ: "schicht_zuweisung", titel: "Neue Schicht", text: "Mo 07:00", ziel: { tab: "plan" } }]);
    expect(r.umgeleitet).toEqual(["w2-g1"]);
    expect(r.ohne_empfaenger).toEqual([]);
    expect(r.geschrieben).toBe(1);
    const z = await zeilen("w2-g1");
    expect(z.map((x) => x.empfaenger_id)).toContain(U(1));
    expect(z.every((x) => x.an === "dispo:verwaltung")).toBe(true);
    expect(z[0].text).toBe("Probe Ohnekonto · ohne App-Konto — Mo 07:00");
    expect(z[0].ziel).toEqual({ view: "dokumente" });
    expect(z[0].daten).toMatchObject({ umgeleitet_von: "ma:ohnekonto", ohne_konto: true });
  });

  it("② un homme avec compte reçoit son avis, rien n'est dévié", async () => {
    const r = await senden([{ id: "w2-g2", an: "ma:mitkonto", typ: "schicht_zuweisung", titel: "Neue Schicht", text: "Di", ziel: { tab: "plan" } }]);
    expect(r.umgeleitet).toEqual([]);
    const z = await zeilen("w2-g2");
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ empfaenger_id: U(2), an: "ma:mitkonto", text: "Di", ziel: { tab: "plan" } });
  });

  it("③ dokument_ablauf, ma:* et konto: inconnu ne sont pas déviés", async () => {
    const r = await senden([
      { id: "w2-g3", an: "ma:ohnekonto", typ: "dokument_ablauf", titel: "Dein Dokument läuft ab", text: "x" },
      { id: "w2-g4", an: "konto:00000000-0000-4000-8000-0000000000ff", typ: "nachricht", titel: "t" }]);
    expect(r.umgeleitet).toEqual([]);
    expect(r.ohne_empfaenger).toEqual(["w2-g3", "w2-g4"]);
    expect(await zeilen("w2-g3")).toHaveLength(0);
  });

  it("④ réémettre à l'identique n'écrit rien ; le retrait retrouve la ligne déviée", async () => {
    const r = await senden([{ id: "w2-g1", an: "ma:ohnekonto", typ: "schicht_zuweisung", titel: "Neue Schicht", text: "Mo 07:00", ziel: { tab: "plan" } }]);
    expect(r).toMatchObject({ geschrieben: 0, unveraendert: 1, umgeleitet: ["w2-g1"] });
    const n = await als(U(1), async () => (await q("select public.glocke_zurueckziehen(array['w2-g1']) n"))[0].n);
    expect(n).toBeGreaterThanOrEqual(1);
    expect(await zeilen("w2-g1")).toHaveLength(0);
  });
});
