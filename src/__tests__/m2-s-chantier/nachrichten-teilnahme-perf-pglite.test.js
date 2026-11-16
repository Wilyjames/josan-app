// ============================================================
//  M2.s-chantier (11.11.2026) — S-KOMM-36 (trouvée par M2.s-komm) : la policy
//  nachrichten_select appelle ist_teilnehmer() par ligne. Migration
//  20261111423400 : jugée une fois par requête (InitPlan), même visibilité.
//  Deux mondes : SANS la migration (avant) et AVEC (après). PARITÉ : 16 rôles +
//  MA + un compte sans aucune Teilnahme voient les mêmes lignes ; fils actif,
//  archivé, direkt, gruppe. Mesure sans borne en ms (rapport). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111423400_s_chantier_nachrichten_teilnahme_einmal_je_abfrage.sql";
const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const ALLE = [...DROLES, "ma"];
const VIEL = 30000;
let alt, neu;

async function decor(db) {
  let nr = 0;   // id fixes : les deux mondes ont les mêmes fils
  const kv = async (typ, status) => (await db.query("insert into public.konversationen (id, typ, status, titel) values ($1, $2, $3, 'Erfunden') returning id",
    [`00000000-0000-4000-8000-0000111136${String(++nr).padStart(2, "0")}`, typ, status])).rows[0].id;
  const tn = (k, wer) => db.query("insert into public.konversation_teilnehmer (konversation_id, profil_id) values ($1, $2)", [k, KONTEN[wer].sub]);
  const msg = (k, n, autor = "master") => db.query(
    "insert into public.nachrichten (konversation_id, autor_id, text, von_name) select $1, $2, 'Nachricht ' || g, 'Erfunden' from generate_series(1, $3) g",
    [k, KONTEN[autor].sub, n]);
  const a = await kv("schicht", "aktiv"), b = await kv("schicht", "aktiv"), c = await kv("direkt", "aktiv"),
    d = await kv("gruppe", "aktiv"), e = await kv("direkt", "aktiv"), gross = await kv("gruppe", "aktiv");
  await tn(a, "ma"); await tn(a, "teamleiter"); await tn(b, "ma"); await tn(c, "chefin"); await tn(c, "lohn"); await tn(gross, "ma"); await tn(gross, "lohn");
  for (const k of [a, b, c, d, e]) await msg(k, 3);
  await msg(gross, VIEL);
  // b et e archivés APRÈS leurs messages (un fil archivé refuse l'écriture)
  await db.query("update public.konversationen set status = 'archiviert' where id = any($1::uuid[])", [[b, e]]);
  await db.exec("analyze public.nachrichten; analyze public.konversation_teilnehmer; analyze public.konversationen");
}
const sieht = (db, wer) => als(db, wer, async () =>
  (await db.query("select count(*)::int n, md5(coalesce(string_agg(text || konversation_id, ',' order by text, konversation_id), '')) h from public.nachrichten")).rows[0]);
async function zeit(db, wer) {
  return als(db, wer, async () => {
    const q = "select count(*) from public.nachrichten where konversation_id is not null";
    await db.query(q);
    const t = performance.now(); for (let i = 0; i < 3; i++) await db.query(q); return (performance.now() - t) / 3;
  });
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] }); await decor(alt);
  neu = await basisAufbauen(); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-KOMM-36 · nachrichten_select jugée une fois par requête", () => {
  it("la policy d'après n'appelle plus ist_teilnehmer par ligne", async () => {
    const q = async (db) => (await db.query("select qual from pg_policies where tablename = 'nachrichten' and policyname = 'nachrichten_select'")).rows[0].qual;
    expect(await q(alt)).toMatch(/ist_teilnehmer\(konversation_id\)/);
    expect(await q(neu)).not.toMatch(/ist_teilnehmer/);
    expect(await q(neu)).toMatch(/nachrichten_teilnahme_ids/);
  });
  it("PARITÉ : 16 rôles + MA voient exactement les mêmes messages avant et après", async () => {
    const tab = {};
    for (const w of ALLE) { const [a, b] = [await sieht(alt, w), await sieht(neu, w)]; tab[w] = a.n; expect(b, w).toEqual(a); }
    console.log("[S-KOMM-36] lignes vues (avant = après) :", JSON.stringify(tab));
    expect(tab.ma).toBe(VIEL + 6);          // a, b, gros fil
    expect(tab.statistiker).toBeLessThan(tab.ma);
  });
  it("PARITÉ : un compte authentifié sans profil ni Teilnahme ne voit rien, avant comme après", async () => {
    for (const db of [alt, neu]) {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: "00000000-0000-4000-8000-0000111134ff", role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { expect((await db.query("select count(*)::int n from public.nachrichten")).rows[0].n).toBe(0); }
      finally { await db.exec("reset role"); }
    }
  });
  it("rejouable : la migration rejouée laisse la même policy et la même visibilité", async () => {
    const vor = (await neu.query("select qual from pg_policies where policyname = 'nachrichten_select'")).rows[0].qual;
    await neu.exec(SQL);
    expect((await neu.query("select qual from pg_policies where policyname = 'nachrichten_select'")).rows[0].qual).toBe(vor);
    for (const w of ["ma", "lohn", "teamleiter"]) expect(await sieht(neu, w)).toEqual(await sieht(alt, w));
  });
  it("forme étrangère : la policy n'est pas touchée", async () => {
    await neu.exec("begin");
    try {
      await neu.exec("drop policy nachrichten_select on public.nachrichten; create policy nachrichten_select on public.nachrichten for select to authenticated using (false)");
      await neu.exec(SQL);
      expect((await neu.query("select qual from pg_policies where policyname = 'nachrichten_select'")).rows[0].qual).toBe("false");
    } finally { await neu.exec("rollback"); }
  });
  it(`mesure (MA, ${VIEL} messages) : avant contre après — rapport, sans borne en ms`, async () => {
    const vor = await zeit(alt, "ma"), nach = await zeit(neu, "ma");
    console.log(`[S-KOMM-36] ${VIEL} messages, MA : ${vor.toFixed(1)} ms → ${nach.toFixed(1)} ms (×${(vor / nach).toFixed(1)})`);
    expect(vor / nach).toBeGreaterThan(2);
  }, 120000);
});
