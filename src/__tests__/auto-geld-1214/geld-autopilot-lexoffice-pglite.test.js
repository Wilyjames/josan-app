// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) · 20261214160000 — la Freigabe Lexoffice des Tankbelege part seule après le délai d'Einspruch.
//  Monde = toutes les migrations + seed (droits de prod) ; la nôtre jouée à part pour mesurer avant / après. DONNÉES INVENTÉES.
//   ① posée : rejouable, definer + search_path '', aucune fonction kraftstoff_lexoffice_* redéfinie, aucun DELETE, rien de paie
//   ② clés AUS (aucune, une seule des deux) : passage {lauf:"aus"}, carte {an:false}, Einspruch 55000, rien ne bouge
//   ③ clés AN, Lexoffice AUS → {lauf:"lexoffice_aus"}
//   ④ clés AN : seule l'unité dont le délai (24 Std.) est passé, sans Einspruch, sans pruefen_grund, non retirée, part ;
//     trace « automatisch » ; UNE cloche par jour au profil Kraftstoff seulement ; rejeu = rien
//   ⑤ Einspruch : droits (MA, Lohn → 42501), pendant le délai, levée → part au passage suivant ; trop tard → 55000
//   ⑥ délai lu au Netz (einspruch_stunden = 48) ; vérification d'avance allumée : jamais avant un Abgleich sans trouvaille
//   ⑦ plafond 25 par passage ; carte = nombres seulement
//   ⑧ inverse : fonctions retirées, tables et lignes gardées ; re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_F = "20261214160000_geld_autopilot_lexoffice.sql";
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
const lauf = async () => (await eins("select public.geld_lexoffice_auto_freigeben(now()) r")).r;
const NEU = ["geld_autopilot_an", "geld_autopilot_einspruch_stunden", "geld_lexoffice_auto_reif", "geld_lexoffice_auto_freigeben",
  "geld_lexoffice_einspruch_setzen", "geld_autopilot_heute"];
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'kraftstoff\\_lexoffice\\_%' order by 1`)).map((r) => [r.f, r.m]));

let n = 0;
async function zeile(x = {}) {
  n += 1;
  const id = "ag-" + n;
  await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_gesendet, betrag_aktuell, beleg_datum,
    datei_ids, eingereiht_am, zurueckgezogen_am, pruefen_grund, abgleich_am, abgleich_treffer, aktualisiert_am)
    values ($1, 'TB-' || substr(md5($1), 1, 10), $2, null, 41.70, '2026-12-10', array['f-' || $1],
            now() - make_interval(hours => $3::int), $4, $5, $6, $7, now() - make_interval(hours => $3::int))`,
  [id, x.status || "wartet_freigabe", x.alter ?? 25, x.zurueckgezogen_am || null, x.pruefen_grund || null, x.abgleich_am || null, x.treffer ?? null]);
  return id;
}
const st = async (id) => eins("select status, betrag_gesendet::text b, freigegeben_von v, freigegeben_am is not null f from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id]);
const leer = async () => {
  if ((await eins("select to_regclass('public.geld_lexoffice_einspruch') r")).r) {
    await q("update public.geld_lexoffice_einspruch set aufgehoben_am = now() where aufgehoben_am is null");
  }
  await q("update public.kraftstoff_lexoffice_belege set status = 'verworfen' where beleg_id like 'ag-%' and status = 'wartet_freigabe'");
};
const glocken = () => q("select an, count(*)::int n from public.notifications where typ = 'geld_autopilot_lexoffice' group by an order by an");

let HIER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F, "20261214160100_geld_autopilot_lot2.sql"] });   // lot 2 (160100) dépend du lot 1 : hors du monde, joué par son banc
  HIER = await fnMd5();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-GELD · 20261214160000 · Lexoffice-Freigabe automatisch", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });

  it("① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; rien de paie", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    expect(await fnMd5()).toEqual(HIER);
    const p = await q(`select p.proname, p.prosecdef d, p.proconfig c from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = any($1)`, [NEU]);
    expect(p.length).toBe(6);
    for (const r of p) expect([r.proname, r.d, r.c]).toEqual([r.proname, true, ['search_path=""']]);
    const sauber = MIG.replace(/--[^\n]*/g, "");
    expect(sauber).not.toMatch(/\bdelete\s+from\b/i);
    expect(sauber).not.toMatch(/\blohn/i);
    for (const t of ["geld_autopilot_verlauf", "geld_lexoffice_einspruch"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', 'public.${t}', 'select') anon,
        has_table_privilege('authenticated', 'public.${t}', 'insert') ins, has_table_privilege('authenticated', 'public.${t}', 'update') upd,
        (select count(*)::int from public.tabellen_klassen k where k.tabelle = $1) kl
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, anon: false, ins: false, upd: false, kl: 1 });
    }
    for (const [f, auth] of [["geld_lexoffice_auto_freigeben(timestamptz)", false], ["geld_autopilot_an()", false],
      ["geld_lexoffice_einspruch_setzen(text,text,boolean)", true], ["geld_autopilot_heute()", true]]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') a, has_function_privilege('authenticated', 'public.${f}', 'execute') u,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`), f).toEqual({ a: false, u: auth, s: false });
    }
  });

  it("② clés AUS (aucune, ou une seule des deux) : l'app d'aujourd'hui", async () => {
    expect(pose, MIG_F).toBe("ok");
    await schalter({ [LEX]: "an" });
    await leer();
    const a = await zeile({ alter: 30 });
    for (const k of [{}, { [GELD]: "an" }, { [MEISTER]: "an" }, { [GELD]: "an", [MEISTER]: "aus" }]) {
      await ohne(GELD, MEISTER);
      if (Object.keys(k).length) await schalter(k);
      expect(await lauf(), JSON.stringify(k)).toEqual({ lauf: "aus" });
      expect(await als("kraftstoff", "select public.geld_autopilot_heute() r")).toEqual({ an: false });
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("55000");
    }
    expect((await st(a)).status).toBe("wartet_freigabe");
    expect(await glocken()).toEqual([]);
    await ohne(GELD, MEISTER);
  });

  it("③ clés AN, Lexoffice AUS → lexoffice_aus, rien ne bouge", async () => {
    await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "aus" });
    await leer();
    const a = await zeile({ alter: 30 });
    expect(await lauf()).toEqual({ lauf: "lexoffice_aus" });
    expect((await st(a)).status).toBe("wartet_freigabe");
    await schalter({ [LEX]: "an" });
  });

  describe("clés AN", () => {
    beforeAll(async () => { await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "an" }); });

    it("④ seule l'unité mûre part ; trace automatisch ; une cloche au profil Kraftstoff ; rejeu = rien", async () => {
      await leer();
      const reif = await zeile({ alter: 25 });
      const jung = await zeile({ alter: 1 });
      const pruefen = await zeile({ alter: 30, pruefen_grund: "betrag_geaendert" });
      const weg = await zeile({ alter: 30, zurueckgezogen_am: new Date().toISOString() });
      const ein = await zeile({ alter: 30 });
      expect(await als("kraftstoff", "select (public.geld_lexoffice_einspruch_setzen($1) ->> 'einspruch') r", [ein])).toBe("true");
      const r = await lauf();
      expect(r).toEqual({ lauf: "gelaufen", einspruch_stunden: 24, freigegeben: 1, glocken: r.glocken });
      expect(r.glocken).toBeGreaterThan(0);
      expect(await st(reif)).toEqual({ status: "wartet", b: "41.70", v: null, f: true });
      for (const x of [jung, pruefen, weg, ein]) expect((await st(x)).status, x).toBe("wartet_freigabe");
      const v = await q("select art, automatisch, grund, von from public.geld_autopilot_verlauf where ref = $1", [reif]);
      expect(v).toEqual([{ art: "lexoffice_freigabe", automatisch: true, von: null,
        grund: "Automatisch an Lexoffice freigegeben: Einspruchsfrist von 24 Std. ohne Einspruch abgelaufen." }]);
      const g = await glocken();
      expect(g.map((x) => x.an)).toEqual(["dispo:kraftstoff"]);
      const vorher = g[0].n;
      const z = await zeile({ alter: 26 });
      expect((await lauf()).freigegeben).toBe(1);
      expect((await st(z)).status).toBe("wartet");
      expect(await glocken(), "une cloche par jour").toEqual([{ an: "dispo:kraftstoff", n: vorher }]);
      expect(await lauf()).toEqual({ lauf: "gelaufen", einspruch_stunden: 24, freigegeben: 0, glocken: 0 });
    });

    it("⑤ Einspruch : droits, levée, trop tard", async () => {
      await leer();
      const a = await zeile({ alter: 2 });
      expect(await als("ma", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("lohn", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("anon", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: true, schon: false });
      expect(await als("chefin", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: true, schon: true });
      await q("update public.kraftstoff_lexoffice_belege set eingereiht_am = now() - interval '40 hours' where beleg_id = $1", [a]);
      expect((await lauf()).freigegeben).toBe(0);
      expect(await als("kraftstoff", "select public.geld_autopilot_heute() r ")).toMatchObject({ an: true, wartet_auf_dich: 1 });
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1, null, true) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: false, schon: false });
      expect((await lauf()).freigegeben).toBe(1);
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("55000");
      const spur = await q("select art, automatisch from public.geld_autopilot_verlauf where ref = $1 order by id", [a]);
      expect(spur).toEqual([{ art: "einspruch", automatisch: false }, { art: "einspruch_aufgehoben", automatisch: false }, { art: "lexoffice_freigabe", automatisch: true }]);
    });

    it("⑥ délai lu au Netz ; vérification d'avance allumée : jamais avant un Abgleich sans trouvaille", async () => {
      await leer();
      const alt = await eins("select werte from public.netz_motor_einstellungen where id = 1");
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"einspruch_stunden\": 48}'::jsonb where id = 1");
      const a = await zeile({ alter: 30 });
      expect(await lauf()).toMatchObject({ einspruch_stunden: 48, freigegeben: 0 });
      await q("update public.kraftstoff_lexoffice_belege set eingereiht_am = now() - interval '49 hours' where beleg_id = $1", [a]);
      expect(await lauf()).toMatchObject({ einspruch_stunden: 48, freigegeben: 1 });
      await q("update public.netz_motor_einstellungen set werte = $1::jsonb where id = 1", [JSON.stringify(alt.werte)]);
      await schalter({ [SCHON]: "an" });
      const ohneAbgleich = await zeile({ alter: 30 });
      const treffer = await zeile({ alter: 30, abgleich_am: new Date().toISOString(), treffer: true });
      const sauber = await zeile({ alter: 30, abgleich_am: new Date().toISOString(), treffer: false });
      expect((await lauf()).freigegeben).toBe(1);
      expect((await st(sauber)).status).toBe("wartet");
      expect((await st(ohneAbgleich)).status).toBe("wartet_freigabe");
      expect((await st(treffer)).status).toBe("wartet_freigabe");
      await ohne(SCHON);
    });

    it("⑦ plafond 25 par passage ; carte = des nombres", async () => {
      await leer();
      for (let i = 0; i < 27; i++) await zeile({ alter: 30 });
      expect((await lauf()).freigegeben).toBe(25);
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
      expect(Object.keys(k).sort()).toEqual(["an", "demnaechst", "einspruch_stunden", "heute_automatisch", "wartet_auf_dich"]);
      expect(k.demnaechst).toBe(2);
      expect(k.heute_automatisch).toBeGreaterThanOrEqual(25);
      expect(await als("ma", "select public.geld_autopilot_heute() r")).toBe("42501");
      expect((await lauf()).freigegeben).toBe(2);
    });
  });

  it("⑧ inverse : fonctions retirées, tables et lignes gardées ; re-aller", async () => {
    expect(INV).not.toBe("");
    const zeilen = await eins("select (select count(*)::int from public.geld_autopilot_verlauf) v, (select count(*)::int from public.geld_lexoffice_einspruch) e");
    expect(await ex(INV)).toBe("ok");
    expect(await ex(INV)).toBe("ok");
    expect((await q("select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1)", [NEU])).length).toBe(0);
    expect(await eins("select (select count(*)::int from public.geld_autopilot_verlauf) v, (select count(*)::int from public.geld_lexoffice_einspruch) e")).toEqual(zeilen);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b/i);
    expect(await fnMd5()).toEqual(HIER);
    expect(await ex(MIG)).toBe("ok");
    expect((await lauf()).lauf).toBe("gelaufen");
  });
});
