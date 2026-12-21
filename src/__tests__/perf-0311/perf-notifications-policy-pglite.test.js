// ============================================================
//  PERF 03.11.2026 · C — LA POLICY SELECT DE notifications PAR SES INDEX
//  (migration 20261103120400), SANS CHANGER QUI VOIT QUOI.
//
//   ① pour chaque compte (Mitarbeiter relié, Mitarbeiter sans fiche, Dispo
//     master / lohn / verwaltung, Dispo à plusieurs droles, compte sans
//     profil), les ids visibles sous la NOUVELLE policy = ceux de l'ANCIENNE
//     (20261021235000, « an in (select unnest(…)) »), posée à sa place dans
//     la même base, sur un jeu qui couvre chaque canal (global, dispo,
//     dispo:<drole>, ma:<clé>, konto:<email>, konto:<uuid>, ma:*, NULL, et
//     les avis à autrui) ;
//   ② le plan : la nouvelle cherche le canal DANS notifications_an_idx (Index
//     Cond an = ANY) et le destinataire dans le sien (BitmapOr) — l'ancienne
//     ne le peut pas (au mieux tout l'index, puis « hashed SubPlan » par ligne ;
//     en Prod : Seq Scan) ;
//   ③ une seule policy SELECT, la fonction enveloppée ; rejouable.
//  Monde : toutes les migrations SAUF 20261213210100 (Q7, 13.12.2026), qui redéfinit après coup la même policy
//  (une copie adressée à un autre compte n'est plus lue par le canal) : ce banc mesure 120400 contre 235000 ;
//  la policy de Q7, son plan et sa visibilité sont prouvés par q7-securite-1213/q7-glocke-eigene-kopie-pglite.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261103120400_perf_notifications_policy.sql";
const NACHFOLGER = "20261213210100_q7_glocke_eigene_kopie.sql";   // redéfinit la policy après 120400 : hors du monde de ce banc
const ALT = `create policy notifications_select on public.notifications for select to authenticated
  using (empfaenger_id = (select auth.uid()) or (an is not null and an in (select unnest(public.eigene_meldungs_kanaele()))))`;
const U = (n) => `00000000-0000-4000-8000-00000311${String(n).padStart(4, "0")}`;
const KONTEN = [
  { id: U(1), email: "ma-eins@perf0311.test", role: "mitarbeiter", drole: null, ma: "ma-eins" },
  { id: U(2), email: "ma-ohne@perf0311.test", role: "mitarbeiter", drole: null, ma: null },
  { id: U(3), email: "master@perf0311.test", role: "dispo", drole: "master" },
  { id: U(4), email: "Lohn@Perf0311.test", role: "dispo", drole: "lohn" },
  { id: U(5), email: "verw@perf0311.test", role: "dispo", drole: "verwaltung", droles: ["kraftstoff", "fuhrpark"] },
  { id: U(6), email: "ma-zwei@perf0311.test", role: "mitarbeiter", drole: "lohn", ma: "ma-zwei" },   // MA : sa drole ne compte pas
];
const OHNE_PROFIL = U(9);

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
const sichtbar = (sub) => als(sub, async () => (await q("select id::text from public.notifications order by id")).map((z) => z.id));
const alle = () => [...KONTEN.map((k) => k.id), OHNE_PROFIL];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== NACHFOLGER) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const k of KONTEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.id, k.email]);
    let mu = null;
    if (k.ma) mu = (await q("insert into public.mitarbeiter (name, source_key) values ($1, $2) returning id", [k.ma, k.ma]))[0].id;
    await q("insert into public.profiles (id, email, role, drole, droles, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)",
      [k.id, k.email, k.role, k.drole, k.droles || [], mu]);
  }
  await q("insert into auth.users (id, email) values ($1, 'ohne@perf0311.test')", [OHNE_PROFIL]);
  const kanaele = ["global", "dispo", "dispo:master", "dispo:lohn", "dispo:verwaltung", "dispo:kraftstoff", "dispo:fuhrpark",
    "dispo:einsatzleiter", "ma:ma-eins", "ma:ma-zwei", "ma:*", "ma:fremd", "konto:ma-eins@perf0311.test", "konto:lohn@perf0311.test",
    "konto:Lohn@Perf0311.test", `konto:${U(3)}`, "konto:fremd@perf0311.test", "", null];
  let n = 0;
  for (const an of kanaele) {
    for (const empf of [null, ...alle().slice(0, 4)]) {
      n += 1;
      await q("insert into public.notifications (empfaenger_id, an, typ, titel, text) values ($1, $2, 'info', $3, 'perf0311')",
        [empf, an, `n${n}`]).catch(() => null);   // une combinaison que la table refuse (contrainte) : sans objet
    }
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("PERF-0311 C · notifications : même visibilité, par les index", () => {
  it("③ une seule policy SELECT, la fonction enveloppée dans un InitPlan", async () => {
    const z = await q(`select pg_get_expr(polqual, polrelid) as qual from pg_policy
                        where polrelid = 'public.notifications'::regclass and polcmd = 'r'`);
    expect(z.length).toBe(1);
    expect(z[0].qual).toMatch(/ANY \(\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\(\)/i);
    expect(z[0].qual).not.toMatch(/unnest/);
  });

  it("① chaque compte voit exactement ce que l'ancienne policy lui montrait", async () => {
    expect(Number((await q("select count(*) n from public.notifications"))[0].n)).toBeGreaterThan(60);
    const neu = {};
    for (const sub of alle()) neu[sub] = await sichtbar(sub);
    await db.exec("begin");
    try {
      await db.exec("drop policy notifications_select on public.notifications");
      await db.exec(ALT);
      for (const sub of alle()) {
        const alt = await sichtbar(sub);
        expect(neu[sub], `compte ${sub}`).toEqual(alt);
      }
    } finally { await db.exec("rollback"); }
    // le jeu départage vraiment : chacun voit quelque chose, personne ne voit tout
    const total = Number((await q("select count(*) n from public.notifications"))[0].n);
    for (const k of KONTEN) {
      expect(neu[k.id].length, k.email).toBeGreaterThan(0);
      expect(neu[k.id].length, k.email).toBeLessThan(total);
    }
    expect(new Set(KONTEN.map((k) => neu[k.id].join())).size, "des comptes différents voient des choses différentes").toBeGreaterThan(3);
  });

  it("② le plan : le canal cherché dans l'index (BitmapOr), l'ancienne ne le peut pas", async () => {
    const plan = async () => als(U(4), async () => {
      await db.exec("set enable_seqscan = off");
      try { return (await q("explain select id from public.notifications")).map((z) => z["QUERY PLAN"]).join("\n"); }
      finally { await db.exec("reset enable_seqscan"); }
    });
    const neu = await plan();
    expect(neu).toMatch(/BitmapOr/);
    expect(neu).toMatch(/notifications_an_idx/);
    expect(neu).toMatch(/notifications_empfaenger/);
    expect(neu).not.toMatch(/Seq Scan on notifications/);
    expect(neu, "le canal est cherché DANS l'index").toMatch(/Index Cond: \(\(an IS NOT NULL\) AND \(an = ANY/);
    await db.exec("begin");
    let alt;
    try {
      await db.exec("drop policy notifications_select on public.notifications");
      await db.exec(ALT);
      alt = await plan();
    } finally { await db.exec("rollback"); }
    // l'ancienne ne sait pas chercher le canal dans l'index : au mieux tout notifications_an_idx
    // (« an IS NOT NULL ») puis le filtre « hashed SubPlan » ligne à ligne — en Prod, un Seq Scan
    expect(alt).not.toMatch(/Index Cond: \(\(an IS NOT NULL\) AND \(an = ANY/);
    expect(alt).toMatch(/hashed SubPlan|Seq Scan on notifications/);
  });

  it("③ rejouable", async () => {
    const vorher = await sichtbar(U(5));
    const sql = ohneSupabaseExtension(fs.readFileSync(path.join(MIG, DATEI), "utf8"));
    await db.exec(sql);
    await db.exec(sql);
    expect(await sichtbar(U(5))).toEqual(vorher);
  });
});
