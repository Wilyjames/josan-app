// ============================================================
//  M1.ba-02 · 12.11.2026 — S-CHANTIER ln-07, LE VERT D'APRÈS de
//  supabase/migrations/20261112418560_s_chantier_ln_anfrage_empfaenger_schalter.sql
//  (décision du propriétaire, M2 13:48Z : « le MA destinataire voit SA demande LN, rien d'autre »).
//  Interrupteur read_from["chantier:ln_anfrage_empfaenger"] = "an", STANDARD AUS.
//  Monde COMPLET, droits de PRODUCTION, données INVENTÉES. × 16 rôles.
//   AUS : exactement aujourd'hui (le Mitarbeiter 0 demande ; ln.select les voit toutes).
//   EIN : le Mitarbeiter lit SA demande, pas celle d'un autre ; ln.select inchangé ; aucun autre profil ne gagne.
//   Retour (clé retirée) : aujourd'hui. Rejouable.
//  ROUGE sans le fichier de migration, VERT avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112418560_s_chantier_ln_anfrage_empfaenger_schalter.sql";
const KLE = "chantier:ln_anfrage_empfaenger";
const ALLE = [...DROLES, "ma"];
const LN_SELECT = ["master", "chefin", "teamleiter", "statistiker", "lnb", "qm"];   // ln-rls-16, droits de prod
let db;
const o = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
const ids = (rolle) => als(db, rolle, async () => (await q("select id from public.ln_anfragen order by baustelle_text")).map((r) => r.id));
async function jeRolle() { const aus = {}; for (const r of ALLE) aus[r] = (await ids(r)).length; return aus; }
const erwartet = (ma) => Object.fromEntries(ALLE.map((r) => [r, r === "ma" ? ma : LN_SELECT.includes(r) ? 2 : 0]));
async function schalter(an) {
  if (an) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                   on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  else await q("update public.app_config set value = value - $1::text where key = 'read_from'", [KLE]);
}

beforeAll(async () => {
  db = await basisAufbauen();
  o.MA1 = await w("insert into public.mitarbeiter (source_key, name) values ('anna-a','Anna Arndt') returning id");
  o.MA2 = await w("insert into public.mitarbeiter (source_key, name) values ('bert-b','Bert Brandt') returning id");
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [o.MA1, KONTEN.ma.sub]);
  o.A1 = await w("insert into public.ln_anfragen (kasten_key, baustelle_text) values ('KW43|0|box','BS A') returning id");   // à Anna
  o.A2 = await w("insert into public.ln_anfragen (kasten_key, baustelle_text) values ('KW43|1|box','BS B') returning id");   // à Bert
  await q("insert into public.ln_anfrage_empfaenger (anfrage_id, mitarbeiter_id, name) values ($1,$2,'Anna Arndt'),($3,$4,'Bert Brandt')", [o.A1, o.MA1, o.A2, o.MA2]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-07 · prémisses", () => {
  it("l'interrupteur existe, AUS par défaut ; il n'est pas appelable par anon", async () => {
    expect(await w("select public.chantier_ln_anfrage_empfaenger_an()")).toBe(false);
    expect(await w("select has_function_privilege('anon', 'public.chantier_ln_anfrage_empfaenger_an()', 'execute')")).toBe(false);
    expect(await w("select has_function_privilege('authenticated', 'public.chantier_ln_anfrage_empfaenger_an()', 'execute')")).toBe(true);
  });
  it("une seule policy SELECT sur ln_anfragen, qui lit l'interrupteur ; la policy d'écriture n'a pas bougé", async () => {
    const p = await q("select policyname, cmd, qual from pg_policies where schemaname = 'public' and tablename = 'ln_anfragen' order by 1");
    expect(p.map((x) => [x.policyname, x.cmd])).toEqual([["ln_anfragen_schreiben", "ALL"], ["ln_anfragen_select", "SELECT"]].sort());
    expect(p.find((x) => x.policyname === "ln_anfragen_select").qual).toContain("chantier_ln_anfrage_empfaenger_an");
    expect(p.find((x) => x.policyname === "ln_anfragen_schreiben").qual).toContain("ln.bearbeiten");
  });
});

describe("ln-07 · AUS = aujourd'hui", () => {
  it("× 16 rôles : ln.select voit les 2 demandes, le Mitarbeiter 0, les autres 0", async () => {
    await schalter(false);
    expect(await jeRolle()).toEqual(erwartet(0));
  });
});

describe("ln-07 · EIN", () => {
  it("× 16 rôles : le Mitarbeiter voit 1 demande ; ln.select toujours 2 ; aucun autre profil ne gagne", async () => {
    await schalter(true);
    try { expect(await jeRolle()).toEqual(erwartet(1)); } finally { await schalter(false); }
  });
  it("la demande vue est SA demande (A1, adressée à Anna), pas celle de Bert", async () => {
    await schalter(true);
    try { expect(await ids("ma")).toEqual([o.A1]); } finally { await schalter(false); }
  });
  it("sans ligne de destinataire, le Mitarbeiter ne voit rien, même sous EIN", async () => {
    await schalter(true);
    try {
      await db.exec("begin");
      await q("delete from public.ln_anfrage_empfaenger where mitarbeiter_id = $1", [o.MA1]);
      expect(await ids("ma")).toEqual([]);
    } finally { await db.exec("rollback"); await schalter(false); }
  });
});

describe("ln-07 · retour et rejeu", () => {
  it("retour (clé retirée) : le Mitarbeiter revient à 0", async () => {
    await schalter(true);
    await schalter(false);
    expect((await ids("ma")).length).toBe(0);
  });
  it("la migration rejouée deux fois ne change rien", async () => {
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await jeRolle()).toEqual(erwartet(0));
    await schalter(true);
    try { expect(await ids("ma")).toEqual([o.A1]); } finally { await schalter(false); }
  });
});
