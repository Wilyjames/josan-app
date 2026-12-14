// ============================================================
//  AUTO-GELD (14.12.2026) · 20261214160100 — lot 2 : la réservation du pilote (Vorschläge pris seuls par l'écran)
//  et le Abgleich Lexoffice quotidien sans clic. Monde = toutes les migrations + seed, la nôtre jouée à part. DONNÉES INVENTÉES.
//   ① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; rien de paie ; droits
//   ② clés AUS : réserver = '{}', erledigt = false, Abgleich {lauf:"aus"} — rien ne bouge
//   ③ droits : kraftstoff.bearbeiten ou sonder.vollzugriff ; Statistik, MA, Lohn, anon → 42501 ; Leistungszeitraum / Kosten retirés → 22023
//   ④ une unité réservée une fois ; jamais deux navigateurs ; faite → plus jamais rendue (même après une heure) ;
//     échouée → rendue après une heure ; trace « automatisch » à la raison serveur ; plafond 25 ; carte compte
//   ④b (DOK, risque C) Zuordnungen : UNE cloche par profil et par jour, au nombre tenu à jour ; sous le plafond G
//   ⑤ Abgleich : clé AUS, Abgleich AUS, rien à comparer, pas de pg_net → aucune requête, aucune trace
//   ⑥ inverse : fonctions retirées, table et lignes gardées ; re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261214160100_geld_autopilot_lot2.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const GELD = "autopilot:geld_1214";
const MEISTER = "zwilling:autopilot_1214";
const LEX = "kraftstoff:lexoffice_1201";
const SCHON = "kraftstoff:lexoffice_schon_da_1208";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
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
const vormerken = (k, art, refs) => als(k, "select public.geld_autopilot_vormerken($1, $2::text[]) r", [art, refs]);
const erledigt = (k, art, ref) => als(k, "select public.geld_autopilot_erledigt($1, $2) r", [art, ref]);
const abgleich = async () => (await eins("select public.geld_lexoffice_auto_abgleichen(now()) r")).r;
const NEU = ["geld_autopilot_recht", "geld_autopilot_vormerken", "geld_autopilot_erledigt", "geld_lexoffice_auto_abgleichen", "geld_autopilot_zuordnung_glocke"];
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
   and (p.proname like 'kraftstoff\\_lexoffice\\_%' or p.proname like 'kosten\\_zuordnung\\_%' or p.proname = any($1)) order by 1`,
[["geld_autopilot_an", "geld_lexoffice_frist_stunden", "geld_lexoffice_auto_reif", "geld_lexoffice_freigabe_um", "geld_autopilot_empfaenger",
  "geld_autopilot_glocke", "geld_lexoffice_auto_freigeben", "geld_lexoffice_einspruch_setzen", "geld_autopilot_heute"]])).map((r) => [r.f, r.m]));

/** le lecteur unique d'AUTO (20261214120400) n'est pas sur cette branche : un faux, même signature, niveau réglable */
const STUFE_STUB = `create table if not exists public.banc_autopilot_stufe (id int primary key, stufe int);
  insert into public.banc_autopilot_stufe values (1, 4) on conflict (id) do update set stufe = 4;
  create or replace function public.autopilot_darf(p_domaene text, p_noetig int) returns boolean language sql stable as
  $f$ select p_domaene = 'geld' and coalesce((select stufe from public.banc_autopilot_stufe where id = 1), 0) >= p_noetig $f$;`;
const stufe = (n) => q("update public.banc_autopilot_stufe set stufe = $1 where id = 1", [n]);
let HIER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  await db.exec(STUFE_STUB);
  HIER = await fnMd5();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-GELD · 20261214160100 · lot 2", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });

  it("① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; rien de paie ; droits", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    expect(await fnMd5()).toEqual(HIER);
    const p = await q(`select p.proname, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = any($1)`, [NEU]);
    expect(p.length).toBe(NEU.length);
    for (const r of p) expect([r.proname, r.d, r.c]).toEqual([r.proname, true, ['search_path=""']]);
    const sauber = MIG.replace(/--[^\n]*/g, "");
    expect(sauber).not.toMatch(/\bdelete\s+from\b/i);
    expect(sauber).not.toMatch(/\blohn/i);
    const t = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', 'public.geld_autopilot_vormerkung', 'select') anon,
      has_table_privilege('authenticated', 'public.geld_autopilot_vormerkung', 'select') sel,
      has_table_privilege('authenticated', 'public.geld_autopilot_vormerkung', 'insert') ins,
      (select count(*)::int from public.tabellen_klassen k where k.tabelle = 'geld_autopilot_vormerkung') kl
      from pg_class c where c.oid = 'public.geld_autopilot_vormerkung'::regclass`);
    expect(t).toEqual({ rls: true, anon: false, sel: false, ins: false, kl: 1 });
    for (const [f, auth] of [["geld_lexoffice_auto_abgleichen(timestamptz)", false], ["geld_autopilot_recht(text)", false], ["geld_autopilot_zuordnung_glocke(timestamptz)", false],
      ["geld_autopilot_vormerken(text,text[])", true], ["geld_autopilot_erledigt(text,text)", true]]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') a, has_function_privilege('authenticated', 'public.${f}', 'execute') u,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`), f).toEqual({ a: false, u: auth, s: false });
    }
    // la contrainte élargie : les gestes d'hier restent acceptés, un geste inconnu reste refusé
    expect(await ex("insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund) values ('irgendwas', 'x', true, 'x')")).toBe("23514");
  });

  it("② clés AUS (aucune, ou une seule) : rien", async () => {
    expect(pose, MIG_F).toBe("ok");
    for (const k of [{}, { [GELD]: "an" }, { [MEISTER]: "an" }]) {
      await ohne(GELD, MEISTER);
      if (Object.keys(k).length) await schalter(k);
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["aus-1"]), JSON.stringify(k)).toEqual([]);
      expect(await erledigt("kraftstoff", "zuordnung_tankbeleg", "aus-1")).toBe(false);
      expect(await abgleich()).toEqual({ lauf: "aus" });
    }
    expect((await eins("select count(*)::int n from public.geld_autopilot_vormerkung")).n).toBe(0);
    await ohne(GELD, MEISTER);
  });

  describe("clés AN", () => {
    beforeAll(async () => { await schalter({ [GELD]: "an", [MEISTER]: "an" }); });

    it("③ droits par geste", async () => {
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["r-1"])).toEqual(["r-1"]);
      expect(await vormerken("kraftstoff", "woche_archiviert", ["2026-11-30"])).toEqual(["2026-11-30"]);
      expect(await vormerken("chefin", "woche_archiviert", ["2026-12-07"])).toEqual(["2026-12-07"]);
      expect(await vormerken("statistiker", "zuordnung_tankbeleg", ["r-2"])).toBe("42501");
      for (const k of ["ma", "lohn", "anon", "ohne", "inaktiv"]) {
        expect(await vormerken(k, "woche_archiviert", ["w-2"]), k).toBe("42501");
        expect(await vormerken(k, "zuordnung_tankbeleg", ["r-3"]), k).toBe("42501");
      }
      for (const art of ["leistungszeitraum", "kosten_vorschlag"]) expect(await vormerken("chefin", art, ["x"]), art).toBe("22023");
      expect(await vormerken("kraftstoff", "lexoffice_freigabe", ["x"])).toBe("22023");
      expect(await erledigt("ma", "zuordnung_tankbeleg", "r-1")).toBe("42501");
    });

    it("niveau du domaine geld < 4, ou lecteur d'AUTO absent : rien réservé", async () => {
      await stufe(3);
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["n-3"])).toEqual([]);
      await stufe(4);
      await db.exec("drop function public.autopilot_darf(text, int)");
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["n-3"])).toEqual([]);
      await db.exec(STUFE_STUB);
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["n-3"])).toEqual(["n-3"]);
    });

    it("④ une fois ; jamais deux navigateurs ; faite = plus jamais ; échouée = rendue après une heure ; trace ; plafond", async () => {
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["b-1", "b-2"])).toEqual(["b-1", "b-2"]);
      expect(await vormerken("chefin", "zuordnung_tankbeleg", ["b-1", "b-2", "b-3"]), "l'autre navigateur").toEqual(["b-3"]);
      expect(await erledigt("chefin", "zuordnung_tankbeleg", "b-1"), "pas la sienne").toBe(false);
      expect(await erledigt("kraftstoff", "zuordnung_tankbeleg", "b-1")).toBe(true);
      expect(await erledigt("kraftstoff", "zuordnung_tankbeleg", "b-1"), "rejeu").toBe(false);
      const v = await q("select art, automatisch, grund, von::text from public.geld_autopilot_verlauf where ref = 'b-1'");
      expect(v).toEqual([{ art: "zuordnung_tankbeleg", automatisch: true, von: KONTEN.kraftstoff.sub,
        grund: "Automatisch übernommen: Vorschlag der Schicht-Baustelle für diesen Tankbeleg." }]);
      await q("update public.geld_autopilot_vormerkung set am = now() - interval '2 hours' where ref in ('b-1', 'b-2')");
      expect(await vormerken("chefin", "zuordnung_tankbeleg", ["b-1", "b-2"]), "faite : jamais ; échouée : rendue").toEqual(["b-2"]);
      const viele = Array.from({ length: 30 }, (_, i) => `p-${i}`);
      expect((await vormerken("kraftstoff", "woche_archiviert", viele)).length).toBe(25);
      expect(await vormerken("kraftstoff", "woche_archiviert", ["", null, "x".repeat(421)])).toEqual([]);
      await schalter({ [LEX]: "an" });
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
      expect(k.heute_automatisch).toBeGreaterThanOrEqual(1);
    });

    it("④b Zuordnungen automatiques : UNE cloche groupée par profil et par jour (« N Tankbelege zugeordnet »), sous le plafond G", async () => {
      const tag = (await eins("select ((now() at time zone 'Europe/Berlin')::date)::text t")).t;
      const glocken = (quelle) => q(`select empfaenger_id::text e, titel, text from public.notifications
        where typ = 'geld_autopilot_zuordnung' and quelle_id = $1 order by 1`, [quelle]);
      const vorher = (await eins(`select count(*)::int n from public.geld_autopilot_vormerkung
        where art = 'zuordnung_tankbeleg' and erledigt_am >= ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin'`)).n;
      expect(vorher, "b-1 fait en ④").toBeGreaterThanOrEqual(1);
      const eine = await glocken(`geld-auto-zuordnung:${tag}`);
      const empf = (await q("select g::text e from public.glocke_empfaenger(public.geld_autopilot_empfaenger()) g order by 1")).map((r) => r.e);
      expect(empf.length, "des profils destinataires dans le monde").toBeGreaterThan(0);
      expect(eine.map((r) => r.e)).toEqual(empf);
      expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["z-1", "z-2"])).toEqual(["z-1", "z-2"]);
      expect(await erledigt("kraftstoff", "zuordnung_tankbeleg", "z-1")).toBe(true);
      expect(await erledigt("kraftstoff", "zuordnung_tankbeleg", "z-2")).toBe(true);
      const n = vorher + 2;
      const nach = await glocken(`geld-auto-zuordnung:${tag}`);
      expect(nach.map((r) => r.e), "toujours UNE par profil — pas une par Tankbeleg").toEqual(empf);
      for (const r of nach) {
        expect(r.titel).toBe(`${n} Tankbelege zugeordnet`);
        expect(r.text).toBe(`${n} Tankbelege heute automatisch der Schicht-Baustelle zugeordnet. Aufheben bleibt im Kraftstoff-Leitstand möglich.`);
      }
      expect((await q(`select count(*)::int n from public.notifications where typ = 'geld_autopilot_zuordnung' and quelle_id like 'geld-auto-zuordnung:%'`))[0].n).toBe(empf.length);
      // plafond G : un profil déjà au plafond du jour (au plus 10) ne reçoit pas la cloche du lendemain
      await q("update public.geld_autopilot_vormerkung set erledigt_am = now() + interval '1 day' where art = 'zuordnung_tankbeleg' and ref = 'z-2'");
      await db.exec("select set_config('josan.intern', 'on', false)");
      for (let i = 0; i < 10; i += 1) {
        await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id, created_at)
          values ($1::uuid, 'dispo:kraftstoff', 'geld_autopilot_lexoffice', 'info', 'x', 'x', '{}'::jsonb, $2, null, now() + interval '1 day')`, [empf[0], `banc-plafond-${i}`]);
      }
      await db.exec("select set_config('josan.intern', '', false)");
      const morgen = (await eins("select (((now() + interval '1 day') at time zone 'Europe/Berlin')::date)::text t")).t;
      expect((await eins("select public.geld_autopilot_zuordnung_glocke(now() + interval '1 day') r")).r).toBe(empf.length - 1);
      const m = await glocken(`geld-auto-zuordnung:${morgen}`);
      expect(m.map((r) => r.e), "le profil au plafond n'a rien").toEqual(empf.slice(1));
      for (const r of m) expect(r.titel).toBe("1 Tankbeleg zugeordnet");
    });

    it("⑤ Abgleich quotidien : gardes ; sans pg_net ni URL aucune requête, aucune trace, la file intacte", async () => {
      await schalter({ [LEX]: "aus" });
      expect(await abgleich()).toEqual({ lauf: "abgleich_aus" });
      await schalter({ [LEX]: "an" });
      expect(await abgleich()).toEqual({ lauf: "abgleich_aus" });
      await schalter({ [SCHON]: "an" });
      await q("update public.kraftstoff_lexoffice_belege set zurueckgezogen_am = now() where zurueckgezogen_am is null");
      expect(await abgleich()).toEqual({ lauf: "gelaufen", status: "nichts", offen: 0 });
      await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_aktuell, beleg_datum, datei_ids, eingereiht_am, aktualisiert_am)
        values ('abg-1', 'TB-' || substr(md5('abg-1'), 1, 10), 'wartet_freigabe', 12.30, '2026-12-11', array['f-abg-1'], now(), now())`);
      const uhrVorher = await eins("select letzter_abgleich::text l from public.kraftstoff_lexoffice_uhr where id = 1");
      const r = await abgleich();
      expect(r.lauf).toBe("gelaufen");
      expect(["url_fehlt", "pg_net_fehlt", "schluessel_fehlt", "uhr_fehlt"]).toContain(r.status);
      expect(await eins("select letzter_abgleich::text l from public.kraftstoff_lexoffice_uhr where id = 1")).toEqual(uhrVorher);
      expect((await eins("select count(*)::int n from public.geld_autopilot_verlauf where art = 'lexoffice_abgleich'")).n).toBe(0);
      expect(await eins("select status from public.kraftstoff_lexoffice_belege where beleg_id = 'abg-1'")).toEqual({ status: "wartet_freigabe" });
      await ohne(SCHON);
    });
  });

  it("⑥ inverse : fonctions retirées, table et lignes gardées ; re-aller", async () => {
    expect(INV).not.toBe("");
    const n = await eins("select (select count(*)::int from public.geld_autopilot_vormerkung) v, (select count(*)::int from public.geld_autopilot_verlauf) l");
    expect(await ex(INV)).toBe("ok");
    expect(await ex(INV)).toBe("ok");
    expect((await q("select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1)", [NEU])).length).toBe(0);
    expect(await eins("select (select count(*)::int from public.geld_autopilot_vormerkung) v, (select count(*)::int from public.geld_autopilot_verlauf) l")).toEqual(n);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b/i);
    expect(await fnMd5()).toEqual(HIER);
    expect(await ex(MIG)).toBe("ok");
    expect(await vormerken("kraftstoff", "zuordnung_tankbeleg", ["re-aller"])).toEqual(["re-aller"]);
  });
});
