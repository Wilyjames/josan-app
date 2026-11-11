// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-01 = S-KOMM-01 : policy
//  sakra_kanal_nachrichten_select (20260912160000:880-885) : `id` non qualifié
//  capturé par e.id → un message adressé à UN Mitarbeiter est lu par TOUS.
//  Migration 20261111421000, interrupteur read_from["sakra:empfaenger_nur"] = "an" (AUS).
//  Rouge d'avant = le banc de M2.s-komm (origin/m2/s-komm-1111 @ebe4360111,
//  src/__tests__/m2-s-komm/rouge-s-komm-01-…) repris ici : monde SANS la migration.
//  16 rôles + deux Mitarbeiter. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql";
const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const BEN = { sub: "00000000-0000-4000-8000-000011110041" };
let alt, neu;
const ids = {};

async function decor(db) {
  await db.query("insert into auth.users (id, email) values ($1, 'ben@sk.test')", [BEN.sub]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ben@sk.test', 'mitarbeiter', 'ben-b', 'Ben Bauer')", [BEN.sub]);
  const ma = async (n) => (await db.query("insert into public.mitarbeiter (name) values ($1) returning id", [n])).rows[0].id;
  const anna = await ma("Anna Arndt"), ben = await ma("Ben Bauer");
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [anna, KONTEN.ma.sub]);
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [ben, BEN.sub]);
  const msg = async (text, autor) => (await db.query("insert into public.sakra_kanal_nachrichten (text, von_name, autor_id) values ($1, 'Erfunden', $2) returning id", [text, autor])).rows[0].id;
  const m1 = await msg("nur für Anna", KONTEN.master.sub);
  const m2 = await msg("an den ganzen Kanal", KONTEN.master.sub);
  const m3 = await msg("von Material an Anna", KONTEN.material.sub);
  const m4 = await msg("nur für Ben", KONTEN.master.sub);
  await db.query("insert into public.sakra_kanal_empfaenger (nachricht_id, mitarbeiter_id, name) values ($1, $2, 'Anna'), ($3, $2, 'Anna'), ($4, $5, 'Ben')", [m1, anna, m3, m4, ben]);
  Object.assign(ids, { [m1]: "m1", [m2]: "m2", [m3]: "m3", [m4]: "m4" });
}
async function sieht(db, wer) {
  const run = () => db.query("select id from public.sakra_kanal_nachrichten");
  let rows;
  if (wer === "ben") {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: BEN.sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { rows = (await run()).rows; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  } else rows = (await als(db, wer, run)).rows;
  return rows.map((r) => ids[r.id]).sort().join(",");
}
const ALLE = [...DROLES, "ma", "ben"];
async function matrix(db) { const o = {}; for (const w of ALLE) o[w] = await sieht(db, w); return o; }
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"sakra:empfaenger_nur": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"sakra:empfaenger_nur": "an"}'::jsonb`
  : "update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from'");
const istAn = async (db) => (await db.query("select public.sakra_kanal_empfaenger_nur_an() x")).rows[0].x;

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-01 · canal Sakra : un message nommé ne se lit que par son destinataire", () => {
  it("ROUGE d'avant (monde SANS 421000) : Ben lit le message adressé à Anna — constat chiffré", async () => {
    expect(await sieht(alt, "ben")).toBe("m1,m2,m3,m4");     // la fuite : 4 messages, dont 2 adressés à Anna
    expect(await sieht(alt, "ma")).toBe("m1,m2,m3,m4");
  });
  it("AUS (défaut) : le résultat est IDENTIQUE à aujourd'hui, 16 rôles + 2 Mitarbeiter, message par message", async () => {
    expect(await istAn(neu)).toBe(false);
    const a = await matrix(alt), b = await matrix(neu);
    console.log("[S-CHANTIER-01] AUS =", JSON.stringify(b));
    expect(b).toEqual(a);
  });
  it("AN : chaque Mitarbeiter lit les siens + le message au canal ; les Dispo inchangés", async () => {
    const aus = await matrix(neu);
    await schalter(neu, true);
    try {
      const an = await matrix(neu);
      console.log("[S-CHANTIER-01] AN =", JSON.stringify(an));
      expect(an.ma).toBe("m1,m2,m3");          // Anna : ses deux messages + le canal
      expect(an.ben).toBe("m2,m4");            // Ben : le canal + le sien, plus ceux d'Anna
      for (const d of DROLES) expect(an[d], d).toBe(aus[d]);   // aucun profil Dispo ne change
      expect(an.master).toBe("m1,m2,m3,m4");   // ln.kanal.select
      expect(an.material).toBe("m3");          // auteur de m3, sans ln.kanal.select
    } finally { await schalter(neu, false); }
  });
  it("témoin : un message SANS destinataire reste lu par tout le canal (les deux Mitarbeiter), AUS comme AN", async () => {
    for (const an of [false, true]) {
      await schalter(neu, an);
      try { for (const w of ["ma", "ben"]) expect((await sieht(neu, w)).split(","), `${w} ${an}`).toContain("m2"); }
      finally { await schalter(neu, false); }
    }
  });
  it("seconde cause : qualifier SEULEMENT la colonne ne suffit pas (sous la RLS des destinataires, Ben croit m1 « sans destinataire »)", async () => {
    await alt.exec("begin");
    try {
      await alt.exec(`drop policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten;
        create policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten for select to authenticated using (
          (select public.authorize('ln.kanal.select')) or autor_id = (select auth.uid())
          or exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = sakra_kanal_nachrichten.id and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
          or (not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = sakra_kanal_nachrichten.id) and (select public.eigene_mitarbeiter_id()) is not null))`);
      expect(await sieht(alt, "ben")).toBe("m1,m2,m3,m4");   // fuit toujours : d'où le juge SECURITY DEFINER
    } finally { await alt.exec("rollback"); }
  });
  it("la migration se rejoue deux fois sans erreur et ne remet pas l'interrupteur à AUS", async () => {
    await schalter(neu, true);
    try {
      await neu.exec(SQL); await neu.exec(SQL);
      expect(await istAn(neu)).toBe(true);
      expect((await neu.query("select count(*)::int n from pg_policies where tablename = 'sakra_kanal_nachrichten' and policyname = 'sakra_kanal_nachrichten_select'")).rows[0].n).toBe(1);
      expect(await sieht(neu, "ben")).toBe("m2,m4");
    } finally { await schalter(neu, false); }
    expect(await sieht(neu, "ben")).toBe("m1,m2,m3,m4");
  });
  it("ordre : si lot L 111000 est DÉJÀ posé, 421000 ne rouvre pas la fuite (AUS laisse la policy de lot L)", async () => {
    // monde SANS 421000 ; on y pose la partie sakra de lot L 111000 (même texte), puis 421000
    await alt.exec("begin");
    try {
      await alt.exec(`create or replace function public.sakra_kanal_hat_empfaenger(p_nachricht uuid) returns boolean language sql stable security definer set search_path = public, pg_temp
          as $$ select exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = p_nachricht) $$;
        drop policy if exists sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten;
        create policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten for select to authenticated using (
          (select public.authorize('ln.kanal.select')) or autor_id = (select auth.uid())
          or exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = sakra_kanal_nachrichten.id and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
          or (not public.sakra_kanal_hat_empfaenger(sakra_kanal_nachrichten.id) and (select public.eigene_mitarbeiter_id()) is not null))`);
      expect(await sieht(alt, "ben")).toBe("m2,m4");        // lot L : fuite fermée
      await alt.exec(SQL);                                   // puis 421000, interrupteur AUS
      expect(await sieht(alt, "ben")).toBe("m2,m4");        // toujours fermée
      expect(await sieht(alt, "ma")).toBe("m1,m2,m3");
      await alt.exec(SQL);                                   // rejouée : idem
      expect(await sieht(alt, "ben")).toBe("m2,m4");
    } finally { await alt.exec("rollback"); }
    expect(await sieht(alt, "ben")).toBe("m1,m2,m3,m4");    // le monde « avant » est rendu intact
  });
  it("le juge et l'interrupteur ne sont pas ouverts à anon", async () => {
    expect((await neu.query("select has_function_privilege('anon', 'public.sakra_kanal_hat_empfaenger(uuid)', 'execute') x")).rows[0].x).toBe(false);
    expect((await neu.query("select has_function_privilege('anon', 'public.sakra_kanal_empfaenger_nur_an()', 'execute') x")).rows[0].x).toBe(false);
  });
});
