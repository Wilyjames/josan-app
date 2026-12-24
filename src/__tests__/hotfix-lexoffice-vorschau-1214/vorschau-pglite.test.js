// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX · 20261214161000 — « Vor dem Senden prüfen » au serveur. Monde = toutes les migrations +
//  seed, la nôtre jouée à part. DONNÉES INVENTÉES. Aucun appel à Lexoffice (aucune fonction de bord ici).
//   ① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; droits (anon / service_role) ;
//      ①b ②b le cache des catégories LUES chez Lexoffice (RLS, entrées valides seules, jamais un id inventé)
//   ② clé AUS : senden → 55000, rien écrit ; werte → {} ; le reste de la base identique
//   ③ AN : surcharge + trace (qui, quand, avant/après) + Freigabe dans la même transaction ; défauts non gardés
//   ④ valeurs jugées (22023) : champ inconnu, dates, taux, TVA, Bemerkung — rien écrit, la ligne attend encore
//   ⑤ droits (42501) et états (55000) ; werte pour la fonction de bord ; inverse : fonctions retirées, colonne gardée
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261214161000_hotfix_lexoffice_vorschau.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const LEX = "kraftstoff:lexoffice_1201";
const KEY = "hotfix:lexoffice_vorschau_1214";
const KAT = "0a1b2c3d-1111-4222-8333-444455556666";
const KAT2 = "3620798f-ae06-4492-b775-1c87eb99247c";
const KAT3 = "9f8e7d6c-5555-4666-8777-888899990000";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else if (k === "service_role") await db.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (...k) => q("update public.app_config set value = value - $1::text[] where key = 'read_from'", [k]);
let n = 0;
async function zeile(x = {}) {
  n += 1;
  const id = "hv-" + n;
  const frei = ["wartet", "fehler"].includes(x.status) ? KONTEN.kraftstoff.sub : null;   // 20261224009000 : « wartet » demande une personne, comme dans l'app
  await db.exec("begin");
  if (frei) await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: frei, role: "authenticated" })]);
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_gesendet, betrag_aktuell, beleg_datum, datei_ids, freigegeben_von)
    values ($1, 'TB-' || substr(md5($1), 1, 10), $2, null, 41.70, '2026-12-10', array['f-' || $1], $3)`, [id, x.status || "wartet_freigabe", frei]);
  await db.exec("commit");
  return id;
}
const senden = (k, id, bez, betrag, werte) => als(k,
  "select public.kraftstoff_lexoffice_vorschau_senden($1, null, $2, $3, $4::jsonb) r", [id, bez, betrag, JSON.stringify(werte)]);
const reihe = (id) => eins(`select status, vorschau, bezeichnung, betrag_manuell::text bm, aenderungen, freigegeben_von::text v,
  voucher_nummer from public.kraftstoff_lexoffice_belege where beleg_id = $1`, [id]);
const NEU = ["kraftstoff_lexoffice_vorschau_an", "kraftstoff_lexoffice_vorschau_senden", "kraftstoff_lexoffice_vorschau_werte",
  "kraftstoff_lexoffice_kategorien_melden", "kraftstoff_lexoffice_kategorien_alter"];
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'kraftstoff\\_lexoffice\\_%'
   and not (p.proname = any($1)) order by 1`, [NEU])).map((r) => [r.f, r.m]));
let HIER;
let pose = "absente";
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  HIER = await fnMd5();
  if (MIG) pose = await ex(MIG);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("HOTFIX · 20261214161000 · Vor dem Senden prüfen (serveur)", () => {
  it("① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; droits", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    expect(await fnMd5(), "aucune fonction d'hier redéfinie").toEqual(HIER);
    const p = await q(`select p.proname, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname = any($1)`, [NEU]);
    expect(p.length).toBe(NEU.length);
    for (const r of p) expect([r.proname, r.d, r.c]).toEqual([r.proname, true, ['search_path=""']]);
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|column)\b|lohn/i);
    for (const [f, auth, service] of [["kraftstoff_lexoffice_vorschau_an()", false, false],
      ["kraftstoff_lexoffice_vorschau_senden(text,text,text,numeric,jsonb)", true, false],
      ["kraftstoff_lexoffice_vorschau_werte(bigint[])", false, true], ["kraftstoff_lexoffice_kategorien_melden(jsonb)", false, true],
      ["kraftstoff_lexoffice_kategorien_alter()", false, true]]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') a, has_function_privilege('authenticated', 'public.${f}', 'execute') u,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`), f).toEqual({ a: false, u: auth, s: service });
    }
  });

  it("①b cache des catégories : RLS, lecture Kraftstoff seulement, aucune écriture humaine, classée", async () => {
    const t = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', 'public.kraftstoff_lexoffice_kategorien', 'select') anon,
      has_table_privilege('authenticated', 'public.kraftstoff_lexoffice_kategorien', 'insert') ins,
      (select count(*)::int from public.tabellen_klassen k where k.tabelle = 'kraftstoff_lexoffice_kategorien') kl
      from pg_class c where c.oid = 'public.kraftstoff_lexoffice_kategorien'::regclass`);
    expect(t).toEqual({ rls: true, anon: false, ins: false, kl: 1 });
  });

  it("② clé AUS (absente, ou Lexoffice AUS) : 55000, rien écrit ; werte = {}", async () => {
    await schalter({ [LEX]: "an" });
    await ohne(KEY);
    const id = await zeile();
    const vor = await reihe(id);
    expect(await senden("kraftstoff", id, null, null, { bemerkung: "Diesel Dezember" })).toBe("55000");
    expect(await reihe(id)).toEqual(vor);
    await schalter({ [KEY]: "an", [LEX]: "aus" });
    expect(await senden("kraftstoff", id, null, null, {})).toBe("55000");
    expect(await reihe(id)).toEqual(vor);
    await q("update public.kraftstoff_lexoffice_belege set vorschau = '{\"bemerkung\":\"x\"}' where beleg_id = $1", [id]);
    await ohne(KEY); await schalter({ [LEX]: "an" });
    const lid = (await eins("select id from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id])).id;
    expect(await als("service_role", "select public.kraftstoff_lexoffice_vorschau_werte($1::bigint[]) r", [[lid]])).toEqual({});
    await q("update public.kraftstoff_lexoffice_belege set vorschau = null where beleg_id = $1", [id]);
    expect(await als("service_role", "select public.kraftstoff_lexoffice_kategorien_melden($1::jsonb) r", [JSON.stringify([{ id: KAT, name: "Kraftstoff" }])])).toBe(0);
    expect(await eins("select count(*)::int n from public.kraftstoff_lexoffice_kategorien")).toEqual({ n: 0 });
  });

  it("②b catégories lues (fonction de bord) : seules les entrées valides ; âge ; la feuille ne propose que le dernier relevé", async () => {
    await schalter({ [LEX]: "an", [KEY]: "an" });
    expect(await als("service_role", "select public.kraftstoff_lexoffice_kategorien_alter() r")).toBeNull();
    const liste = [{ id: KAT, name: "Kraftstoff", gruppe: "Kfz-Kosten" }, { id: KAT2, name: "Fahrtkosten MA" }, { id: "erfunden", name: "X" }, { id: KAT3 }];
    expect(await als("service_role", "select public.kraftstoff_lexoffice_kategorien_melden($1::jsonb) r", [JSON.stringify(liste)])).toBe(2);
    expect(await als("kraftstoff", "select count(*)::int r from public.kraftstoff_lexoffice_kategorien")).toBe(2);
    expect(await als("ma", "select count(*)::int r from public.kraftstoff_lexoffice_kategorien"), "RLS").toBe(0);
    expect(Number(await als("service_role", "select public.kraftstoff_lexoffice_kategorien_alter() r"))).toBeLessThan(1);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_kategorien_melden('[]'::jsonb) r")).toBe("42501");
  });

  it("③ AN : surcharge + trace (qui, quand, avant/après) + Freigabe, une transaction ; défauts non gardés", async () => {
    await schalter({ [LEX]: "an", [KEY]: "an" });
    const id = await zeile();
    const r = await senden("kraftstoff", id, "Tankstelle Nord", 40.5,
      { datum: "2026-12-09", leistung_datum: "2026-12-08", faellig: "2026-12-24", mwst_satz: 7, steuer: 2.6, bemerkung: "Diesel Baustelle Ost, Woche 50", kategorie_id: KAT });
    expect(r).toMatchObject({ beleg_id: id, status: "wartet", schon: false,
      vorschau: { datum: "2026-12-09", leistung_datum: "2026-12-08", faellig: "2026-12-24", mwst_satz: 7, steuer: 2.6, bemerkung: "Diesel Baustelle Ost, Woche 50", kategorie_id: KAT } });
    const z = await reihe(id);
    expect(z.status).toBe("wartet");
    expect(z.v).toBe(KONTEN.kraftstoff.sub);
    expect(z.bezeichnung).toBe("Tankstelle Nord");
    expect(z.bm).toBe("40.50");
    expect(z.vorschau).toEqual({ datum: "2026-12-09", leistung_datum: "2026-12-08", faellig: "2026-12-24", mwst_satz: 7, steuer: 2.6, bemerkung: "Diesel Baustelle Ost, Woche 50", kategorie_id: KAT });
    const felder = z.aenderungen.map((e) => e.feld).sort();
    expect(felder).toEqual(["betrag", "bezeichnung", "vorschau.bemerkung", "vorschau.datum", "vorschau.faellig", "vorschau.kategorie_id", "vorschau.leistung_datum", "vorschau.mwst_satz", "vorschau.steuer"]);
    for (const e of z.aenderungen) { expect(e.von).toBe(KONTEN.kraftstoff.sub); expect(typeof e.am).toBe("string"); expect("vorher" in e && "nachher" in e).toBe(true); }
    expect(z.aenderungen.find((e) => e.feld === "vorschau.datum")).toMatchObject({ vorher: null, nachher: "2026-12-09" });
    // les valeurs proposées renvoyées telles quelles ne sont PAS des surcharges : rien de neuf, le payload d'hier
    const id2 = await zeile();
    const nr = (await reihe(id2)).voucher_nummer;
    const r2 = await senden("kraftstoff", id2, null, null, { datum: "2026-12-10", mwst_satz: 19, steuer: 6.66, bemerkung: "Tankbeleg " + nr });
    expect(r2).toMatchObject({ status: "wartet", vorschau: null });
    const z2 = await reihe(id2);
    expect(z2.vorschau).toBeNull();
    expect(z2.aenderungen).toEqual([]);
    // la fonction de bord lit ce qui a été réglé
    const ids = (await q("select id from public.kraftstoff_lexoffice_belege where beleg_id in ($1, $2) order by beleg_id", [id, id2])).map((x) => Number(x.id));
    const w = await als("service_role", "select public.kraftstoff_lexoffice_vorschau_werte($1::bigint[]) r", [ids]);
    expect(Object.keys(w)).toEqual([String(ids[0])]);
    expect(w[String(ids[0])].mwst_satz).toBe(7);
    expect(await als("kraftstoff", "select public.kraftstoff_lexoffice_vorschau_werte($1::bigint[]) r", [ids]), "pas pour un humain").toBe("42501");
  });

  it("④ valeurs jugées (22023) — rien écrit, la ligne attend encore", async () => {
    await schalter({ [LEX]: "an", [KEY]: "an" });
    const id = await zeile();
    const vor = await reihe(id);
    for (const w of [{ konto: "x" }, { datum: "2026-13-01" }, { datum: "2026-02-30" }, { datum: "2024-01-01" }, { leistung_datum: "morgen" },
      { mwst_satz: 16 }, { mwst_satz: "7" }, { steuer: -1 }, { steuer: 41.7 }, { steuer: 1.234 }, { mwst_satz: 0, steuer: 1 },
      { bemerkung: "" }, { bemerkung: "a\nb" }, { bemerkung: "x".repeat(251) }, { faellig: "2028-01-01" }, { kategorie_id: KAT3 },
      { kategorie_id: "erfunden" }, { kategorie_id: 5 }]) {
      expect(await senden("kraftstoff", id, null, null, w), JSON.stringify(w)).toBe("22023");
    }
    expect(await senden("kraftstoff", id, "", null, {}), "Lieferant vide (règle d'hier)").toBe("22023");
    expect(await senden("kraftstoff", id, null, 0, {}), "Brutto 0 (règle d'hier)").toBe("22023");
    expect(await reihe(id)).toEqual(vor);
    expect(vor.status).toBe("wartet_freigabe");
  });

  it("⑤ droits (42501) et états (55000) ; inverse : fonctions retirées, colonne et lignes gardées", async () => {
    await schalter({ [LEX]: "an", [KEY]: "an" });
    const id = await zeile();
    for (const k of ["ma", "statistik"]) if (KONTEN[k]) expect(await senden(k, id, null, null, {}), k).toBe("42501");
    expect(await senden("anon", id, null, null, {})).toBe("42501");
    for (const st of ["wartet", "gesendet", "fehler", "verworfen"]) {
      const j = await zeile({ status: st });
      expect(await senden("kraftstoff", j, null, null, { bemerkung: "zu spät" }), st).toBe("55000");
    }
    const j = await zeile();
    await q("update public.kraftstoff_lexoffice_belege set zurueckgezogen_am = now() where beleg_id = $1", [j]);
    expect(await senden("kraftstoff", j, null, null, {})).toBe("55000");
    const vorher = await q("select beleg_id, vorschau from public.kraftstoff_lexoffice_belege where vorschau is not null order by 1");
    expect(vorher.length).toBeGreaterThan(0);
    expect(await ex(INV)).toBe("ok");
    expect((await q("select proname from pg_proc where proname = any($1)", [NEU])).length).toBe(0);
    expect((await eins("select count(*)::int n from public.kraftstoff_lexoffice_kategorien")).n, "table gardée").toBe(2);
    expect(await q("select beleg_id, vorschau from public.kraftstoff_lexoffice_belege where vorschau is not null order by 1")).toEqual(vorher);
    expect(await fnMd5()).toEqual(HIER);
    expect(await ex(MIG), "re-aller").toBe("ok");
  });
});
