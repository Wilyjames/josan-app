// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) · 20261214160000 — la Freigabe Lexoffice des Tankbelege part seule, AVEC AVERTISSEMENT,
//  après 3 jours d'opposition (décision de la propriétaire, 14.12, relayée par DOK).
//  Monde = toutes les migrations + seed (droits de prod) ; la nôtre jouée à part pour mesurer avant / après. DONNÉES INVENTÉES.
//   ① posée : rejouable, definer + search_path '', aucune fonction kraftstoff_lexoffice_* redéfinie, aucun DELETE, rien de paie
//   ② clés AUS (aucune, une seule des deux) : passage {lauf:"aus"}, carte {an:false}, Einspruch 55000, rien ne bouge
//   ③ clés AN, Lexoffice AUS → {lauf:"lexoffice_aus"}
//   ④ l'avertissement part AVANT : une unité qui entre est annoncée (« Wird in 3 Tagen … — Einspruch möglich ») au profil
//     Kraftstoff ; plusieurs unités = UNE cloche par jour ; arrivée après la cloche du jour = annoncée le lendemain
//   ⑤ 71 Std. rien, 72 Std. Freigabe — comptées depuis l'annonce (trace, cloche « freigegeben » 1×/jour) ; jamais sans annonce
//   ⑥ Einspruch à 50 Std. bloque ; droits (MA, Lohn, anon → 42501) ; levée → part ; trop tard → 55000 ; la carte le liste
//   ⑦ dernier préavis 24 Std. avant, dans la cloche du jour ; plafond 3 cloches par destinataire et par jour ; GF sans titulaire
//   ⑧ délai propre (72 Std.), pas celui du Netz ; vérification d'avance allumée : jamais avant un Abgleich sans trouvaille
//   ⑨ plafond 25 par passage ; carte = nombres + liste (heure de Freigabe), aucun nom, aucun montant
//   ⑩ inverse : fonctions retirées, tables et lignes gardées ; re-aller
//   ⑫ niveau du domaine geld (lecteur unique d'AUTO) : < 4 ou lecteur absent → proposer seulement (une cloche par jour,
//     rien ne part, aucune annonce) ; ≥ 4 → agit seul ; plafond des cloches lu au moteur
//   ⑪ contre-audit ULTRA D2 : re-Prüfung (verworfen → wartet_freigabe) et montant changé relancent délai ET annonce ;
//     l'Abgleich ne relance rien ; name_abweichend et montant nul restent humains (R3) ;
//     D3 (RENDU-2) : annoncée clés AN, changée clés AUS (betrag_folgen ; zurueckziehen + autre ticket), clés rallumées →
//     l'empreinte invalide l'annonce : rien ne part au premier passage, nouvelle annonce, 72 Std. de nouveau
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
const lauf = async (tage = 0) => (await eins("select public.geld_lexoffice_auto_freigeben(now() + make_interval(days => $1::int)) r", [tage])).r;
const NEU = ["geld_autopilot_an", "geld_lexoffice_frist_stunden", "geld_lexoffice_auto_reif", "geld_lexoffice_freigabe_um", "geld_autopilot_empfaenger",
  "geld_autopilot_glocke", "geld_lexoffice_auto_freigeben", "geld_lexoffice_einspruch_setzen", "geld_autopilot_heute",
  "geld_lexoffice_frist_folgen", "geld_lexoffice_frist_ab", "geld_lexoffice_gewarnt_am", "geld_lexoffice_abdruck"];
const TABELLEN = ["geld_autopilot_verlauf", "geld_lexoffice_einspruch", "geld_lexoffice_hinweis", "geld_lexoffice_frist"];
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
/** l'annonce faite il y a `h` heures (comme si la cloche était partie à l'entrée) */
const gewarnt = (id, h) => q(`insert into public.geld_lexoffice_hinweis (lexoffice_id, gewarnt_am, abdruck)
  select b.id, now() - make_interval(hours => $2::int), public.geld_lexoffice_abdruck(b) from public.kraftstoff_lexoffice_belege b where b.beleg_id = $1
  on conflict (lexoffice_id) do update set gewarnt_am = excluded.gewarnt_am, abdruck = excluded.abdruck`, [id, h]);
/** le début du délai posé il y a `h` heures (comme si la dernière modification datait de là) */
const fristAb = (id, h) => q(`update public.geld_lexoffice_frist f set frist_ab = now() - make_interval(hours => $2::int)
  from public.kraftstoff_lexoffice_belege b where b.id = f.lexoffice_id and b.beleg_id = $1`, [id, h]);
const st = async (id) => eins("select status, betrag_gesendet::text b, freigegeben_von v, freigegeben_am is not null f from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id]);
const leer = async () => {
  if ((await eins("select to_regclass('public.geld_lexoffice_einspruch') r")).r) {
    await q("update public.geld_lexoffice_einspruch set aufgehoben_am = now() where aufgehoben_am is null");
  }
  await q("update public.kraftstoff_lexoffice_belege set status = 'verworfen' where beleg_id like 'ag-%' and status = 'wartet_freigabe'");
};
const glocken = (typ = "geld_autopilot_lexoffice") => q("select an, count(*)::int n from public.notifications where typ = $1 group by an order by an", [typ]);
const HINWEIS = "geld_autopilot_lexoffice_hinweis";

/** le lecteur unique d'AUTO (20261214120400) n'est pas sur cette branche : un faux, même signature, niveau réglable */
const STUFE_STUB = `create table if not exists public.banc_autopilot_stufe (id int primary key, stufe int);
  insert into public.banc_autopilot_stufe values (1, 4) on conflict (id) do update set stufe = 4;
  create or replace function public.autopilot_darf(p_domaene text, p_noetig int) returns boolean language sql stable as
  $f$ select p_domaene = 'geld' and coalesce((select stufe from public.banc_autopilot_stufe where id = 1), 0) >= p_noetig $f$;`;
const stufe = (n) => q("update public.banc_autopilot_stufe set stufe = $1 where id = 1", [n]);
let HIER;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F, "20261214160100_geld_autopilot_lot2.sql", "20261214160200_geld_lexoffice_nie_automatisch.sql", "20261221950000_autonomie_ohne_deckel_1221.sql", "20261224009000_lexoffice_nie_automatisch_1224.sql"] });   // lot 2 (160100) dépend du lot 1 : hors du monde, joué par son banc
  await db.exec(STUFE_STUB);
  HIER = await fnMd5();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-GELD · 20261214160000 · Lexoffice-Freigabe automatisch, mit Ankündigung, 3 Tage Einspruch", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });

  it("① posée, rejouable ; definer + search_path '' ; rien d'existant redéfini ; aucun DELETE ; rien de paie", async () => {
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
    expect(sauber).not.toMatch(/einspruch_stunden/i);   // le délai ne lit pas le Netz (le plafond des cloches, lui, y est lu : décision G)
    for (const t of TABELLEN) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', 'public.${t}', 'select') anon,
        has_table_privilege('authenticated', 'public.${t}', 'insert') ins, has_table_privilege('authenticated', 'public.${t}', 'update') upd,
        (select count(*)::int from public.tabellen_klassen k where k.tabelle = $1) kl
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, anon: false, ins: false, upd: false, kl: 1 });
    }
    for (const [f, auth] of [["geld_lexoffice_auto_freigeben(timestamptz)", false], ["geld_autopilot_an()", false],
      ["geld_autopilot_glocke(text,text,text,text,timestamptz)", false], ["geld_lexoffice_frist_stunden()", false],
      ["geld_lexoffice_einspruch_setzen(text,text,boolean)", true], ["geld_autopilot_heute()", true]]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') a, has_function_privilege('authenticated', 'public.${f}', 'execute') u,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`), f).toEqual({ a: false, u: auth, s: false });
    }
  });

  it("② clés AUS (aucune, ou une seule des deux) : l'app d'aujourd'hui", async () => {
    expect(pose, MIG_F).toBe("ok");
    await schalter({ [LEX]: "an" });
    await leer();
    const a = await zeile({ alter: 80 });
    for (const k of [{}, { [GELD]: "an" }, { [MEISTER]: "an" }, { [GELD]: "an", [MEISTER]: "aus" }]) {
      await ohne(GELD, MEISTER);
      if (Object.keys(k).length) await schalter(k);
      expect(await lauf(), JSON.stringify(k)).toEqual({ lauf: "aus" });
      expect(await als("kraftstoff", "select public.geld_autopilot_heute() r")).toEqual({ an: false });
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("55000");
    }
    expect((await st(a)).status).toBe("wartet_freigabe");
    expect(await glocken()).toEqual([]);
    expect(await glocken(HINWEIS)).toEqual([]);
    expect((await eins("select count(*)::int n from public.geld_lexoffice_hinweis")).n).toBe(0);
    await q("update public.kraftstoff_lexoffice_belege set betrag_aktuell = 43.10 where beleg_id = $1", [a]);
    expect((await eins("select count(*)::int n from public.geld_lexoffice_frist")).n, "déclencheur clés AUS : rien écrit").toBe(0);
    await ohne(GELD, MEISTER);
  });

  it("③ clés AN, Lexoffice AUS → lexoffice_aus, rien ne bouge", async () => {
    await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "aus" });
    await leer();
    const a = await zeile({ alter: 80 });
    expect(await lauf()).toEqual({ lauf: "lexoffice_aus" });
    expect((await st(a)).status).toBe("wartet_freigabe");
    expect(await glocken(HINWEIS)).toEqual([]);
    await schalter({ [LEX]: "an" });
  });

  describe("clés AN", () => {
    beforeAll(async () => { await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "an" }); });

    it("④ l'avertissement part avant ; plusieurs unités = une cloche ; arrivée après la cloche du jour = le lendemain", async () => {
      await leer();
      const a = await zeile({ alter: 1 });
      const b = await zeile({ alter: 2 });
      const pruefen = await zeile({ alter: 1, pruefen_grund: "betrag_geaendert" });
      const r = await lauf();
      expect(r).toMatchObject({ lauf: "gelaufen", frist_stunden: 72, angekuendigt: 2, erinnert: 0, freigegeben: 0 });
      expect(r.hinweis_glocken).toBeGreaterThan(0);
      const g = await q("select an, titel, text from public.notifications where typ = $1", [HINWEIS]);
      expect([...new Set(g.map((x) => x.an))]).toEqual(["dispo:kraftstoff"]);
      expect(g.length, "une cloche par destinataire").toBe(r.hinweis_glocken);
      expect(g[0].titel).toBe("Tankbelege: automatische Freigabe an Lexoffice");
      expect(g[0].text).toContain("Neu in der Frist: 2 Tankbeleg(e). Wird in 3 Tagen automatisch an Lexoffice freigegeben — Einspruch möglich.");
      expect(g[0].text).not.toMatch(/€|\d+,\d\d|ag-/);
      const h = await q("select b.beleg_id from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = any($1) order by 1", [[a, b, pruefen]]);
      expect(h.map((x) => x.beleg_id)).toEqual([a, b].sort());
      const spaet = await zeile({ alter: 0 });
      const r2 = await lauf();
      expect(r2).toMatchObject({ angekuendigt: 1, hinweis_glocken: 0, freigegeben: 0 });
      expect((await glocken(HINWEIS))[0].n, "toujours une seule cloche aujourd'hui").toBe(r.hinweis_glocken);
      expect((await q("select 1 from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = $1", [spaet])).length).toBe(0);
      const r3 = await lauf(1);
      expect(r3).toMatchObject({ angekuendigt: 1, freigegeben: 0 });
      expect(r3.hinweis_glocken).toBeGreaterThan(0);
      expect((await q("select 1 from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = $1", [spaet])).length).toBe(1);
    });

    it("⑤ 71 Std. rien, 72 Std. Freigabe ; trace ; cloche « freigegeben » une fois par jour ; jamais sans annonce", async () => {
      await leer();
      const a71 = await zeile({ alter: 71 }); await gewarnt(a71, 71);
      const a72 = await zeile({ alter: 72 }); await gewarnt(a72, 72);
      const stumm = await zeile({ alter: 90 });
      const r = await lauf();
      expect(r).toMatchObject({ frist_stunden: 72, freigegeben: 1 });
      expect(await st(a72)).toEqual({ status: "wartet", b: "41.70", v: null, f: true });
      expect((await st(a71)).status).toBe("wartet_freigabe");
      expect((await st(stumm)).status, "jamais sans annonce").toBe("wartet_freigabe");
      const v = await q("select art, automatisch, grund, von from public.geld_autopilot_verlauf where ref = $1", [a72]);
      expect(v).toEqual([{ art: "lexoffice_freigabe", automatisch: true, von: null,
        grund: "Automatisch an Lexoffice freigegeben: Einspruchsfrist von 3 Tagen (72 Std.) seit der Ankündigung nach der letzten Änderung ohne Einspruch abgelaufen." }]);
      const g = await glocken();
      expect(g.map((x) => x.an)).toEqual(["dispo:kraftstoff"]);
      const vorher = g[0].n;
      await q("update public.kraftstoff_lexoffice_belege set eingereiht_am = now() - interval '72 hours' where beleg_id = $1", [a71]);
      await gewarnt(a71, 72);
      expect((await lauf()).freigegeben).toBe(1);
      expect(await glocken(), "une cloche par jour").toEqual([{ an: "dispo:kraftstoff", n: vorher }]);
      // l'opposition court depuis l'ANNONCE : annoncée il y a 71 Std., jamais libérée, même entrée il y a 90 Std.
      await gewarnt(stumm, 71);
      expect((await lauf()).freigegeben).toBe(0);
      await gewarnt(stumm, 72);
      expect((await lauf()).freigegeben).toBe(1);
    });

    it("⑥ Einspruch à 50 Std. bloque ; droits ; levée ; trop tard ; la carte le liste", async () => {
      await leer();
      const a = await zeile({ alter: 50 }); await gewarnt(a, 50);
      expect(await als("ma", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("lohn", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("anon", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("42501");
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: true, schon: false });
      expect(await als("chefin", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: true, schon: true });
      await q("update public.kraftstoff_lexoffice_belege set eingereiht_am = now() - interval '100 hours' where beleg_id = $1", [a]);
      await gewarnt(a, 100);
      expect((await lauf()).freigegeben).toBe(0);
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r ");
      expect(k).toMatchObject({ an: true, wartet_auf_dich: 1 });
      expect(k.liste.find((x) => x.beleg_id === a)).toMatchObject({ beleg_id: a, teil_id: null, freigabe_um: null, einspruch: true });
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1, null, true) r", [a])).toEqual({ beleg_id: a, teil_id: null, einspruch: false, schon: false });
      expect((await lauf()).freigegeben).toBe(1);
      expect(await als("kraftstoff", "select public.geld_lexoffice_einspruch_setzen($1) r", [a])).toBe("55000");
      const spur = await q("select art, automatisch from public.geld_autopilot_verlauf where ref = $1 order by id", [a]);
      expect(spur).toEqual([{ art: "einspruch", automatisch: false }, { art: "einspruch_aufgehoben", automatisch: false }, { art: "lexoffice_freigabe", automatisch: true }]);
    });

    it("⑦ dernier préavis 24 Std. avant ; plafond 3 par destinataire et par jour ; GF sans titulaire Kraftstoff", async () => {
      await leer();
      // vue depuis après-demain (cloche du jour encore libre) : entrée et annonce 50 Std. avant ce moment-là
      const a = await zeile({ alter: 2 }); await gewarnt(a, 2);
      const r = await lauf(2);
      expect(r).toMatchObject({ angekuendigt: 0, erinnert: 1, freigegeben: 0 });
      expect(r.hinweis_glocken).toBeGreaterThan(0);
      const t = await eins("select text from public.notifications where typ = $1 and quelle_id like '%' || $2 limit 1", [HINWEIS,
        (await eins("select ((now() + interval '2 days') at time zone 'Europe/Berlin')::date::text d")).d]);
      expect(t.text).toContain("Letzte Erinnerung: 1 Tankbeleg(e) werden in 24 Std. automatisch an Lexoffice freigegeben — Einspruch möglich.");
      expect((await eins("select h.letzter_hinweis_am is not null x from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = $1", [a])).x).toBe(true);
      expect((await lauf(3)).erinnert, "rappelée une seule fois").toBe(0);
      // plafond : un destinataire qui a déjà 3 cloches geld_autopilot aujourd'hui n'en reçoit pas une 4e
      const kid = KONTEN.kraftstoff.sub;
      for (let i = 0; i < 3; i++) {
        await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id)
          values ($1, 'dispo:kraftstoff', 'geld_autopilot_banc', 'info', 'x', 'x', 'banc-plafond-' || $2)`, [kid, i]);
      }
      await q("select public.geld_autopilot_glocke('geld_autopilot_banc', 'banc-plafond-4', 't', 't', now())");
      expect((await eins("select count(*)::int n from public.notifications where empfaenger_id = $1 and typ = 'geld_autopilot_banc'", [kid])).n).toBe(3);
      // GF quand le profil Kraftstoff n'a aucun titulaire
      expect((await eins("select public.geld_autopilot_empfaenger() r")).r).toBe("dispo:kraftstoff");
      await q("update public.profiles set drole = 'qm_banc_weg' where drole = 'kraftstoff'");
      expect((await eins("select public.geld_autopilot_empfaenger() r")).r).toBe("dispo:chefin");
      await q("update public.profiles set drole = 'kraftstoff' where drole = 'qm_banc_weg'");
    });

    it("⑧ délai propre de 72 Std. (pas celui du Netz) ; vérification d'avance : jamais avant un Abgleich sans trouvaille", async () => {
      await leer();
      const alt = await eins("select werte from public.netz_motor_einstellungen where id = 1");
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"einspruch_stunden\": 24}'::jsonb where id = 1");
      const a = await zeile({ alter: 30 }); await gewarnt(a, 30);
      expect(await lauf()).toMatchObject({ frist_stunden: 72, freigegeben: 0 });
      await q("update public.netz_motor_einstellungen set werte = $1::jsonb where id = 1", [JSON.stringify(alt.werte)]);
      await leer();
      await schalter({ [SCHON]: "an" });
      const ohneAbgleich = await zeile({ alter: 80 }); await gewarnt(ohneAbgleich, 80);
      const treffer = await zeile({ alter: 80, abgleich_am: new Date().toISOString(), treffer: true }); await gewarnt(treffer, 80);
      const sauber = await zeile({ alter: 80, abgleich_am: new Date().toISOString(), treffer: false }); await gewarnt(sauber, 80);
      expect((await lauf()).freigegeben).toBe(1);
      expect((await st(sauber)).status).toBe("wartet");
      expect((await st(ohneAbgleich)).status).toBe("wartet_freigabe");
      expect((await st(treffer)).status).toBe("wartet_freigabe");
      await ohne(SCHON);
    });

    it("⑨ plafond 25 par passage ; carte = nombres + liste avec l'heure de Freigabe", async () => {
      await leer();
      for (let i = 0; i < 27; i++) { const id = await zeile({ alter: 80 }); await gewarnt(id, 80); }
      const jung = await zeile({ alter: 1 }); await gewarnt(jung, 1);
      expect((await lauf()).freigegeben).toBe(25);
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
      expect(Object.keys(k).sort()).toEqual(["allein", "an", "demnaechst", "frist_stunden", "heute_automatisch", "liste", "wartet_auf_dich"]);
      expect(k.allein).toBe(true);
      expect(k.demnaechst).toBe(3);
      expect(k.heute_automatisch).toBeGreaterThanOrEqual(25);
      expect(k.liste.length).toBe(3);
      for (const x of k.liste) expect(Object.keys(x).sort()).toEqual(["beleg_datum", "beleg_id", "einspruch", "freigabe_um", "teil_id", "voucher_nummer"]);
      const j = k.liste.find((x) => x.beleg_id === jung);
      const soll = (await eins("select (h.gewarnt_am + interval '72 hours') t from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = $1", [jung])).t;
      expect(new Date(j.freigabe_um).getTime()).toBe(new Date(soll).getTime());
      expect(k.liste[k.liste.length - 1].beleg_id, "triée par heure").toBe(jung);
      expect(await als("ma", "select public.geld_autopilot_heute() r")).toBe("42501");
      expect((await lauf()).freigegeben).toBe(2);
    });
  });

  describe("⑪ contre-audit ULTRA D2 (clés AN)", () => {
    beforeAll(async () => { await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "an" }); });

    it("D2a : verworfen puis re-geprüft → délai et annonce repartent de la re-Prüfung", async () => {
      await leer();
      const a = await zeile({ alter: 480 }); await gewarnt(a, 480);
      await q("update public.kraftstoff_lexoffice_belege set status = 'verworfen', aktualisiert_am = now() where beleg_id = $1", [a]);
      await q("update public.kraftstoff_lexoffice_belege set status = 'wartet_freigabe', betrag_aktuell = 52.10, aktualisiert_am = now() where beleg_id = $1", [a]);
      expect((await eins("select count(*)::int n from public.geld_lexoffice_frist f join public.kraftstoff_lexoffice_belege b on b.id = f.lexoffice_id where b.beleg_id = $1", [a])).n).toBe(1);
      expect((await lauf()).freigegeben, "0 h au lieu du délai : refusé").toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
      expect((await eins("select public.geld_lexoffice_gewarnt_am(b) g from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).g, "l'annonce d'avant ne compte plus").toBe(null);
      await fristAb(a, 71); await gewarnt(a, 71);
      expect((await lauf()).freigegeben).toBe(0);
      await fristAb(a, 72); await gewarnt(a, 72);
      expect((await lauf()).freigegeben).toBe(1);
      expect((await st(a)).b).toBe("52.10");
    });

    it("D3 × vorschau (HOTFIX 20261214161000) : une surcharge « Vor dem Senden prüfen » posée pendant l'attente → rien ne part, nouvelle annonce", async () => {
      await leer();
      const a = await zeile({ alter: 80 }); await gewarnt(a, 80);
      const vor = (await eins("select public.geld_lexoffice_abdruck(b) d from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).d;
      await q("update public.kraftstoff_lexoffice_belege set vorschau = '{\"mwst_satz\": 7}'::jsonb where beleg_id = $1", [a]);
      const nach = (await eins("select public.geld_lexoffice_abdruck(b) d from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).d;
      expect(nach, "la vorschau fait partie de l'empreinte").not.toBe(vor);
      expect((await eins("select count(*)::int n from public.geld_lexoffice_frist f join public.kraftstoff_lexoffice_belege b on b.id = f.lexoffice_id where b.beleg_id = $1", [a])).n, "le délai repart").toBe(1);
      expect((await eins("select public.geld_lexoffice_gewarnt_am(b) g from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).g, "l'annonce d'avant ne compte plus").toBe(null);
      expect((await lauf()).freigegeben).toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
      await q("update public.kraftstoff_lexoffice_belege set aktualisiert_am = now() where beleg_id = $1", [a]);
      expect((await eins("select public.geld_lexoffice_abdruck(b) d from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).d, "une colonne non matérielle ne change rien").toBe(nach);
    });

    it("D2b : montant changé pendant l'attente → rien ne part, nouvelle annonce", async () => {
      await leer();
      const a = await zeile({ alter: 80 }); await gewarnt(a, 80);
      await q("update public.kraftstoff_lexoffice_belege set betrag_aktuell = 99.99, aktualisiert_am = now() where beleg_id = $1", [a]);
      expect((await lauf()).freigegeben).toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
      const r = await lauf(4);
      expect(r).toMatchObject({ freigegeben: 0 });
      expect(r.angekuendigt, "annoncée de nouveau").toBeGreaterThanOrEqual(1);
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
      const z = k.liste.find((x) => x.beleg_id === a);
      const soll = (await eins("select f.frist_ab + interval '72 hours' t from public.geld_lexoffice_frist f join public.kraftstoff_lexoffice_belege b on b.id = f.lexoffice_id where b.beleg_id = $1", [a])).t;
      expect(new Date(z.freigabe_um).getTime(), "l'heure de Freigabe suit la modification").toBeGreaterThanOrEqual(new Date(soll).getTime());
    });

    it("l'Abgleich sans trouvaille (abgleich_am + aktualisiert_am) ne relance pas le délai", async () => {
      await leer();
      const a = await zeile({ alter: 80 }); await gewarnt(a, 80);
      await q("update public.kraftstoff_lexoffice_belege set abgleich_am = now(), abgleich_treffer = false, aktualisiert_am = now() where beleg_id = $1", [a]);
      expect((await eins("select count(*)::int n from public.geld_lexoffice_frist f join public.kraftstoff_lexoffice_belege b on b.id = f.lexoffice_id where b.beleg_id = $1", [a])).n).toBe(0);
      expect((await lauf()).freigegeben).toBe(1);
    });

    it("D3a : annoncée clés AN, montant changé clés AUS (déclencheur muet), clés rallumées → rien ne part, nouvelle annonce", async () => {
      await leer();
      const a = await zeile({ alter: 100 }); await gewarnt(a, 100);
      await ohne(GELD, MEISTER);
      await q("update public.kraftstoff_lexoffice_belege set betrag_aktuell = 77.70, aktualisiert_am = now() where beleg_id = $1", [a]);
      expect((await eins("select count(*)::int n from public.geld_lexoffice_frist f join public.kraftstoff_lexoffice_belege b on b.id = f.lexoffice_id where b.beleg_id = $1", [a])).n, "clés AUS : rien écrit").toBe(0);
      await schalter({ [GELD]: "an", [MEISTER]: "an" });
      expect((await lauf()).freigegeben, "l'ancienne annonce ne vaut plus").toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
      expect((await eins("select public.geld_lexoffice_gewarnt_am(b) g from public.kraftstoff_lexoffice_belege b where beleg_id = $1", [a])).g).toBe(null);
      const r = await lauf(4);
      expect(r.angekuendigt, "annoncée de nouveau").toBeGreaterThanOrEqual(1);
      expect(r.freigegeben).toBe(0);
      await gewarnt(a, 72);
      expect((await lauf()).freigegeben, "72 Std. après la nouvelle annonce").toBe(1);
      expect((await st(a)).b).toBe("77.70");
    });

    it("D3b : annoncée clés AN, retirée puis autre ticket clés AUS, clés rallumées → rien ne part", async () => {
      await leer();
      const a = await zeile({ alter: 100 }); await gewarnt(a, 100);
      await ohne(GELD, MEISTER);
      await q("update public.kraftstoff_lexoffice_belege set status = 'verworfen', zurueckgezogen_am = now() where beleg_id = $1", [a]);
      await q("update public.kraftstoff_lexoffice_belege set status = 'wartet_freigabe', zurueckgezogen_am = null, datei_ids = array['f-neu-' || $1], beleg_datum = '2026-12-12' where beleg_id = $1", [a]);
      await schalter({ [GELD]: "an", [MEISTER]: "an" });
      expect((await lauf()).freigegeben).toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
    });

    it("R6 : l'UPDATE revérifie l'empreinte sur la ligne qu'il modifie", async () => {
      expect(MIG.replace(/--[^\n]*/g, "")).toMatch(/where x\.id = r\.id and x\.status = 'wartet_freigabe'[^;]*h\.abdruck = public\.geld_lexoffice_abdruck\(x\)/);
    });

    it("name_abweichend et montant nul : jamais seuls (R3)", async () => {
      await leer();
      const n = await zeile({ alter: 100 }); await gewarnt(n, 100);
      await q("update public.kraftstoff_lexoffice_belege set name_abweichend = true where beleg_id = $1", [n]);
      await fristAb(n, 100); await gewarnt(n, 99);
      const null0 = await zeile({ alter: 100 });
      const r0 = await ex(`update public.kraftstoff_lexoffice_belege set betrag_aktuell = 0 where beleg_id = '${null0}'`);
      await fristAb(null0, 100); await gewarnt(null0, 99);
      expect((await lauf()).freigegeben).toBe(0);
      expect((await st(n)).status).toBe("wartet_freigabe");
      expect((await st(null0)).status, r0).toBe("wartet_freigabe");
    });
  });

  describe("⑫ niveau du domaine geld (clés AN)", () => {
    beforeAll(async () => { await schalter({ [GELD]: "an", [MEISTER]: "an", [LEX]: "an" }); });
    afterAll(async () => { await stufe(4); await db.exec(STUFE_STUB); });

    it("niveau 3 (et 2) : rien ne part, aucune annonce, une cloche « wartet auf deine Freigabe » par jour ; la carte n'annonce aucune heure", async () => {
      await leer();
      const a = await zeile({ alter: 100 }); await gewarnt(a, 100);
      const neu = await zeile({ alter: 1 });
      await stufe(3);
      const r = await lauf(6);
      expect(r).toMatchObject({ lauf: "gelaufen", modus: "vorschlag", bereit: 2, freigegeben: 0 });
      expect(r.hinweis_glocken).toBeGreaterThan(0);
      expect((await lauf(6)).hinweis_glocken, "une par jour").toBe(0);
      expect((await st(a)).status).toBe("wartet_freigabe");
      expect((await q("select 1 from public.geld_lexoffice_hinweis h join public.kraftstoff_lexoffice_belege b on b.id = h.lexoffice_id where b.beleg_id = $1", [neu])).length, "aucune annonce").toBe(0);
      const g = await eins("select an, titel from public.notifications where typ = 'geld_autopilot_lexoffice_bereit' limit 1");
      expect(g).toEqual({ an: "dispo:kraftstoff", titel: "Tankbelege warten auf deine Freigabe an Lexoffice" });
      const k = await als("kraftstoff", "select public.geld_autopilot_heute() r");
      expect(k.allein).toBe(false);
      expect(k.liste.every((x) => x.freigabe_um === null)).toBe(true);
      await stufe(2);
      expect((await lauf()).modus).toBe("vorschlag");
      await stufe(4);
      expect((await lauf()).freigegeben, "niveau 4 : agit seul").toBe(1);
    });

    it("lecteur d'AUTO absent : comme aujourd'hui (proposer seulement)", async () => {
      await leer();
      const a = await zeile({ alter: 100 }); await gewarnt(a, 100);
      await db.exec("drop function public.autopilot_darf(text, int)");
      expect(await lauf()).toMatchObject({ modus: "vorschlag", freigegeben: 0 });
      expect((await st(a)).status).toBe("wartet_freigabe");
      await db.exec(STUFE_STUB);
      expect((await lauf()).freigegeben).toBe(1);
    });

    it("plafond des cloches lu au moteur (max_glocken_pro_empfaenger_tag)", async () => {
      const alt = await eins("select werte from public.netz_motor_einstellungen where id = 1");
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"max_glocken_pro_empfaenger_tag\": 1}'::jsonb where id = 1");
      const kid = KONTEN.kraftstoff.sub;
      await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id)
        values ($1, 'dispo:kraftstoff', 'geld_autopilot_banc2', 'info', 'x', 'x', 'banc-moteur-1')`, [kid]);
      await q("select public.geld_autopilot_glocke('geld_autopilot_banc2', 'banc-moteur-2', 't', 't', now())");
      expect((await eins("select count(*)::int n from public.notifications where empfaenger_id = $1 and typ = 'geld_autopilot_banc2'", [kid])).n).toBe(1);
      await q("update public.netz_motor_einstellungen set werte = $1::jsonb where id = 1", [JSON.stringify(alt.werte)]);
    });
  });

  it("⑩ inverse : fonctions retirées, tables et lignes gardées ; re-aller", async () => {
    expect(INV).not.toBe("");
    const zaehlen = () => eins(`select (select count(*)::int from public.geld_autopilot_verlauf) v, (select count(*)::int from public.geld_lexoffice_einspruch) e,
      (select count(*)::int from public.geld_lexoffice_hinweis) h`);
    const zeilen = await zaehlen();
    expect(await ex(INV)).toBe("ok");
    expect(await ex(INV)).toBe("ok");
    expect((await q("select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1)", [NEU])).length).toBe(0);
    expect(await zaehlen()).toEqual(zeilen);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b/i);
    expect(await fnMd5()).toEqual(HIER);
    expect(await ex(MIG)).toBe("ok");
    expect((await lauf()).lauf).toBe("gelaufen");
  });
});
