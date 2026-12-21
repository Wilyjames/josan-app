// ============================================================
//  AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — 20261214160200 : l'envoi à Lexoffice n'est JAMAIS automatique.
//  Monde de la matrice RLS (toutes les migrations), lecteur d'AUTO remplacé par un faux au niveau réglable.
//  Rouge avant (la migration n'existe pas à 7d2fdad49a), vert après.
//   ① l'ancienne règle (corps de 160000, rejoués par l'inverse) : niveau 4 → annonce posée — c'est l'incident
//   ② après 160200 : niveau 4 → AUCUNE annonce, aucune Frist, rien ne part ; la cloche « bereit » seule (comme < 4)
//   ③ les annonces du 14.12 21:49Z (15 lignes de geld_lexoffice_hinweis) n'envoient RIEN, même 5 jours plus tard, clés AN
//   ④ la carte (geld_autopilot_heute) : jamais « allein », aucune heure de Freigabe, « lexoffice_nie_automatisch »
//   ⑤ posée, rejouable, definer + search_path '', aucun DELETE, rien de paie ; inverse = corps de 160000 ; re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261214160200_geld_lexoffice_nie_automatisch.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const GELD = "autopilot:geld_1214", MEISTER = "zwilling:autopilot_1214", LEX = "kraftstoff:lexoffice_1201";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const lauf = async (tage = 0) => (await eins("select public.geld_lexoffice_auto_freigeben(now() + make_interval(days => $1::int)) r", [tage])).r;
const STUFE_STUB = `create table if not exists public.banc_autopilot_stufe (id int primary key, stufe int);
  insert into public.banc_autopilot_stufe values (1, 4) on conflict (id) do update set stufe = 4;
  create or replace function public.autopilot_darf(p_domaene text, p_noetig int) returns boolean language sql stable as
  $f$ select p_domaene = 'geld' and coalesce((select stufe from public.banc_autopilot_stufe where id = 1), 0) >= p_noetig $f$;`;
let n = 0;
async function zeile(alter = 30) {
  n += 1;
  const id = "na-" + n;
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_aktuell, beleg_datum, datei_ids, eingereiht_am, aktualisiert_am)
    values ($1, 'TB-' || substr(md5($1), 1, 10), 'wartet_freigabe', 41.70, '2026-11-12', array['f-' || $1], now() - make_interval(hours => $2::int), now() - make_interval(hours => $2::int))`, [id, alter]);
  return id;
}
const leer = () => q("update public.kraftstoff_lexoffice_belege set status = 'verworfen' where beleg_id like 'na-%' and status = 'wartet_freigabe'");
const hinweise = async () => (await eins("select count(*)::int n from public.geld_lexoffice_hinweis")).n;
const verlauf = async () => (await eins("select count(*)::int n from public.geld_autopilot_verlauf where art = 'lexoffice_freigabe'")).n;
const offen = async () => (await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege where beleg_id like 'na-%' and status = 'wartet_freigabe'")).n;

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec(STUFE_STUB);
  await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-GELD · 20261214160200 · l'envoi à Lexoffice n'est jamais automatique", () => {
  it("⑤ posée (dans le monde), rejouable ; definer + search_path '' ; aucun DELETE ; rien de paie ; l'inverse rend les corps de 160000", async () => {
    expect(MIG, MIG_F).not.toBe("");
    expect(INV, "inverse").not.toBe("");
    expect(await ex(MIG)).toBe("ok");
    const sauber = MIG.replace(/--[^\n]*/g, "");
    expect(sauber).not.toMatch(/\bdelete\s+from\b/i);
    expect(sauber).not.toMatch(/\blohn/i);
    expect(sauber).not.toMatch(/\bcreate\s+table\b|\bgrant\s+execute[^;]*to\s+(anon|public)\b/i);
    for (const f of ["geld_lexoffice_auto_freigeben", "geld_autopilot_heute", "geld_lexoffice_gewarnt_am", "geld_lexoffice_freigabe_um"]) {
      const r = await eins("select p.prosecdef d, p.proconfig c from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [f]);
      expect([f, r.d, r.c]).toEqual([f, true, ['search_path=""']]);
    }
    const alt = lies("migrations", "20261214160000_geld_autopilot_lexoffice.sql");
    for (const kopf of ["create or replace function public.geld_lexoffice_gewarnt_am", "create or replace function public.geld_lexoffice_freigabe_um",
      "create or replace function public.geld_lexoffice_auto_freigeben", "create or replace function public.geld_autopilot_heute"]) {
      const i = alt.indexOf(kopf), j = alt.indexOf("$$;", alt.indexOf("$$", i) + 2) + 3;
      expect(INV, kopf).toContain(alt.slice(i, j));
    }
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b/i);
  });

  it("① rouge de l'incident : avec les corps de 160000 (inverse), niveau 4 → annonce posée", async () => {
    await leer();
    expect(await ex(INV)).toBe("ok");
    await zeile(30); await zeile(30);
    const vor = await hinweise();
    const r = await lauf();
    expect(r).toMatchObject({ modus: "allein" });
    expect(r.angekuendigt).toBeGreaterThan(0);
    expect(await hinweise()).toBeGreaterThan(vor);
    expect(await ex(MIG)).toBe("ok");   // re-aller
  });

  it("② après 160200 : niveau 4 → aucune annonce, aucune Frist, rien ne part ; la cloche « bereit » seule", async () => {
    await leer();
    await zeile(30); await zeile(30); await zeile(30);
    const h0 = await hinweise(), v0 = await verlauf();
    for (const tage of [0, 1, 4, 10]) {
      const r = await lauf(tage);
      expect(r, "jour +" + tage).toMatchObject({ lauf: "gelaufen", modus: "vorschlag", freigegeben: 0 });
      expect(r.angekuendigt, "plus de clé « angekuendigt »").toBeUndefined();
      expect(r.bereit).toBeGreaterThanOrEqual(3);
    }
    expect(await hinweise(), "aucune annonce posée").toBe(h0);
    expect(await verlauf(), "aucune Freigabe automatique").toBe(v0);
    expect(await offen(), "tout attend un humain").toBe(3);
    expect((await eins("select count(*)::int n from public.notifications where typ = 'geld_autopilot_lexoffice_bereit'")).n).toBeGreaterThan(0);
  });

  it("③ les annonces du 14.12 21:49Z n'envoient rien, même 5 jours plus tard et clés AN (niveau 4)", async () => {
    await leer();
    const ids = [];
    for (let i = 0; i < 15; i += 1) ids.push(await zeile(24 * 40));
    await q(`insert into public.geld_lexoffice_hinweis (lexoffice_id, gewarnt_am, abdruck)
      select b.id, timestamptz '2026-12-14 21:49:00+00', public.geld_lexoffice_abdruck(b) from public.kraftstoff_lexoffice_belege b where b.beleg_id = any($1)
      on conflict (lexoffice_id) do update set gewarnt_am = excluded.gewarnt_am, abdruck = excluded.abdruck, letzter_hinweis_am = null`, [ids]);
    expect((await eins("select count(*)::int n from public.geld_lexoffice_hinweis where gewarnt_am = timestamptz '2026-12-14 21:49:00+00'")).n).toBe(15);
    expect((await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege b where b.beleg_id = any($1) and public.geld_lexoffice_gewarnt_am(b) is not null", [ids])).n,
      "aucune annonce n'est valable").toBe(0);
    expect((await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege b where b.beleg_id = any($1) and public.geld_lexoffice_freigabe_um(b) is not null", [ids])).n).toBe(0);
    const v0 = await verlauf();
    for (const tage of [0, 3, 5]) expect((await lauf(tage)).freigegeben).toBe(0);
    expect(await verlauf()).toBe(v0);
    expect((await eins("select count(*)::int n from public.kraftstoff_lexoffice_belege where beleg_id = any($1) and status = 'wartet_freigabe' and freigegeben_am is null", [ids])).n).toBe(15);
    expect((await eins("select count(*)::int n from public.geld_lexoffice_hinweis where gewarnt_am = timestamptz '2026-12-14 21:49:00+00'")).n, "rien effacé").toBe(15);
  });

  it("④ la carte : jamais « allein », aucune heure de Freigabe, lexoffice_nie_automatisch ; droits inchangés", async () => {
    const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
    expect(k).toMatchObject({ an: true, allein: false, lexoffice_nie_automatisch: true });
    expect(k.demnaechst).toBeGreaterThan(0);
    expect(k.liste.length).toBeGreaterThan(0);
    for (const x of k.liste) { expect(x.freigabe_um).toBeNull(); expect(x.einspruch).toBe(false); }
    expect(JSON.stringify(k)).not.toMatch(/41[.,]70|€/);
    expect(await als("ma", "select public.geld_autopilot_heute() r")).toBe("42501");
  });
});
