// ============================================================
//  NETZ · PERF (M9, 02.12, lot « m9/netz-perf ») — le réseau en réel, au volume, sans ralentir l'app.
//  Migrations 20261202000300 (index), 000310 (lectures à sortie identique), 000400 (passage en tranches, clé netz:perf_1202).
//  Monde : toutes les migrations + _netz-volumen.js (500 dossiers suivis, 13 Abläufe, 3 mois, mode réel). DONNÉES INVENTÉES.
//  La BASE (hier) = les trois inverses joués dans une transaction annulée (rollback) : même monde, mêmes données.
//   ① plans : les index servent (base : parcours complet — preuve rouge) ;
//   ② équivalence : Leitstand (3 profils), verlauf (roh sans sel, avec sel, empreinte), Leitung — réponses identiques ;
//   ③ équivalence du moteur : un passage AUS (nouveau) = un passage de la base = un passage AN en tranches (même transaction) ;
//   ④ tranches en transactions séparées, 4 jours, deux copies du monde : N tranches = la référence, geste par geste ;
//   ⑤ coût RELATIF : nouveau / base, linéarité (250 → 500 dossiers), chemin d'une requête d'utilisateur inchangé ;
//   ⑥ verrous du passage ; ⑦ objets, droits, inverses.
//  Les nombres mesurés sont écrits dans la sortie ([perf] …) et, si NETZ_PERF_MESSUNG est posé, dans ce fichier.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";

const lies = (p) => fs.readFileSync(p, "utf8");
const MIG = ["20261202000300_netz_perf_indizes", "20261202000310_netz_perf_lesen", "20261202000400_netz_perf_lauf"];
const INV = MIG.map((m) => lies(`supabase/rollback/${m}_inverse.sql`)).reverse();   // 400, 310, 300
const NEU = MIG.map((m) => lies(`supabase/migrations/${m}.sql`));
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db; let vol;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
/** un appel au nom d'un compte, DANS la transaction en cours (rôle rendu après) */
async function alsIn(k, sql, p) {
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await q("set local role authenticated");
  try { return (await q(sql, p))[0].r; } catch (e) { return { code: e.code, message: e.message }; } finally { await q("reset role"); }
}
/** fn() dans une transaction annulée ; basis = sous les corps d'hier (les trois inverses) */
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) {
      const alt = (await eins("select value from public.app_config where key = 'read_from'")).value;
      await q(`update public.app_config set value = (select jsonb_object_agg(e.k, case when e.k like 'netz:%' then '"aus"'::jsonb else e.v end)
        from jsonb_each(value) e(k, v)) where key = 'read_from'`);
      for (const s of INV) await db.exec(s);
      await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(alt)]);
    }
    return await fn();
  } finally { await db.exec("rollback"); }
}
/** le meilleur de n essais (ms) */
async function zeit(fn, n = 3) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
/** l'état du moteur, sans uuid tiré pendant le passage ni horodatage absolu : étapes par clé naturelle, gestes par clé
 *  normalisée, heures rapportées à l'heure du passage (« P0 », « P1 »…) */
async function zustand(d, passe) {
  const r = async (sql) => (await d.query(sql)).rows.map((x) => x.j);
  const vg = await r("select to_jsonb(x) j from public.netz_motor_vorgaenge x");
  const ak = await r("select to_jsonb(x) j from public.netz_motor_aktionen x");
  const gl = await r("select jsonb_build_object('an', empfaenger_id, 'q', quelle_id, 'zu', zurueckgezogen_am is not null) j from public.notifications where typ = 'netz_motor'");
  const vk = new Map(vg.map((v) => [v.id, `${v.ablauf_id}|${v.anlass}|${v.nr}`]));
  const uu = (s) => (s == null ? s : String(s).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (m) => vk.get(m) || m));
  const ak2 = new Map(ak.map((a) => [a.id, uu(a.schluessel)]));
  const t = (s) => { if (s == null) return s; const i = passe.indexOf(s); return i >= 0 ? `P${i}` : s; };
  const ms = (s) => Date.parse(s);
  const vgN = vg.map((v) => JSON.stringify({ ...v, id: vk.get(v.id), eroeffnet_am: t(v.eroeffnet_am), geschlossen_am: t(v.geschlossen_am) })).sort();
  const akN = ak.map((a) => JSON.stringify({ ...a, id: ak2.get(a.id), schluessel: uu(a.schluessel), vorgang_id: vk.get(a.vorgang_id) ?? a.vorgang_id,
    erstellt_am: t(a.erstellt_am), erledigt_am: t(a.erledigt_am), fakt_weg_am: t(a.fakt_weg_am),
    faellig_ab: a.faellig_ab == null ? null : `${t(a.erstellt_am)}+${ms(a.faellig_ab) - ms(a.erstellt_am)}` })).sort();
  const glN = gl.map((g) => JSON.stringify({ ...g, q: uu(String(g.q).replace(/^netz:motor:/, "")).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/, (m) => ak2.get(m) || m) })).sort();
  return { vg: vgN, ak: akN, gl: glN };
}

beforeAll(async () => {
  db = await weltAufbauen();
  vol = await netzVolumen(db);
  notiere(`[perf] volume ${JSON.stringify(vol)}`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("① les index servent (base : parcours complet)", () => {
  const plan = async (sql) => JSON.stringify((await eins(`explain (format json) ${sql}`))["QUERY PLAN"]);
  const W = "select 1 from public.netz_motor_aktionen a where a.aktion = 'weitergeben' and a.ablauf_id = 'ablauf_01' and a.anlass = 'd00001' and a.nr = 2 and a.zustand in ('wartet', 'vorgeschlagen')";
  const L = "select * from public.netz_motor_aktionen x where not x.simuliert and x.zustand in ('vorgeschlagen', 'wartet') order by x.erstellt_am desc, x.id limit 200";
  const V = "select count(*) from public.netz_motor_aktionen x where x.erstellt_am >= now() - interval '2 days' or x.erledigt_am >= now() - interval '2 days' or x.zustand in ('vorgeschlagen', 'wartet')";
  it("ⓑ relais en attente, liste « offen » de la Leitung, fenêtre du verlauf : index ; base : Seq Scan", async () => {
    expect(await plan(W)).toMatch(/netz_motor_aktionen_weiter_offen/);
    expect(await plan(L)).toMatch(/netz_motor_aktionen_(leitung_)?offen/);
    expect(await plan(V)).toMatch(/Bitmap/);
    const alt = await imTx(async () => [await plan(W), await plan(V)], { basis: true });
    expect(alt[0], "preuve rouge : la base parcourt le journal").toMatch(/Seq Scan/);
    expect(alt[0]).not.toMatch(/weiter_offen/);
    expect(alt[1]).toMatch(/Seq Scan/);
  });
});

describe("② lectures : réponses IDENTIQUES à la base, au volume", () => {
  it("Leitstand : GF, Einsatzleitung, Abteilung ; aujourd'hui et J−3", async () => {
    const S = "select public.netz_leitstand($1::date) r";
    const heute = vol.heute; const j3 = (await eins("select (public.tagesbericht_heute() - 3)::text t")).t;
    const faelle = [["chefin", null], ["einsatzleiter", null], ["fuhrpark", null], ["chefin", j3]];
    const neu = await imTx(async () => { const o = []; for (const [k, t] of faelle) o.push(await alsIn(k, S, [t])); return o; });
    const alt = await imTx(async () => { const o = []; for (const [k, t] of faelle) o.push(await alsIn(k, S, [t])); return o; }, { basis: true });
    for (let i = 0; i < faelle.length; i++) {
      expect(neu[i].code, faelle[i].join(" ")).toBeUndefined();
      expect(neu[i], faelle[i].join(" ")).toEqual(alt[i]);
    }
    expect(neu[0].netz.laeufe.length).toBeGreaterThan(300);
    expect(neu[0].masse.schritte.length).toBeGreaterThan(10);
    expect(neu[0].stichtag).toBe(heute);
  }, 300_000);
  it("verlauf : roh sans sel, roh avec sel, netz_perf_salzen(roh sans sel) = roh avec sel ; empreinte ; Leitung", async () => {
    const lesen = async () => ({
      roh0: (await eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r,
      rohS: (await eins("select public.netz_zwilling_verlauf_roh(28, 'banc-sel') r")).r,
      stand: (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) r")).r,
      leitung: await alsIn("chefin", "select public.netz_leitung_lesen() r"),
    });
    const neu = await imTx(async () => ({ ...(await lesen()),
      salz: (await eins("select public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(28, null), 'banc-sel') r")).r,
      verlauf: await alsIn("chefin", "select public.netz_zwilling_verlauf(28) r") }));
    const alt = await imTx(lesen, { basis: true });
    expect(neu.roh0).toEqual(alt.roh0);
    expect(neu.rohS).toEqual(alt.rohS);
    expect(neu.salz).toEqual(alt.rohS);
    expect(neu.stand).toBe(alt.stand);
    expect(neu.verlauf.stand, "l'empreinte de la réponse = md5 de roh sans sel, comme hier").toBe(alt.stand);
    expect(neu.leitung).toEqual(alt.leitung);
    // le monde couvre ce qui est pseudonymisé et filtré
    expect(JSON.stringify(alt.rohS)).toMatch(/pt_[0-9a-f]{12}/);
    expect(JSON.stringify(alt.rohS)).not.toMatch(/0000aaaa-/);
    expect(alt.roh0.aktionen.length).toBe(5000);
    expect(alt.roh0.funktionen.some((f) => f.ohne_vertretung.length > 0 && f.ohne_vertretung.length < 29)).toBe(true);
    expect(Object.keys(alt.roh0.schutz).some((k) => k.startsWith("signal:"))).toBe(true);
    const { stand, ...ohne } = neu.verlauf;
    expect(Object.keys(ohne).sort()).toEqual(Object.keys(alt.rohS).sort());
  }, 300_000);
});

describe("③ le moteur : mêmes décisions (AUS nouveau = base = AN en tranches)", () => {
  const einPassage = async (art) => {
    const passe = [];
    const res = [];
    if (art === "an") {
      await schalter({ "netz:perf_1202": "an" });
      await q("select set_config('netz.perf_budget_ms', '1', true)");
      for (let i = 0; i < 5000; i++) { const r = (await eins("select public.netz_motor_ticken() r")).r; res.push(r); if (r.lauf !== "teil") break; }
    } else res.push((await eins("select public.netz_motor_ticken() r")).r);
    passe.push((await eins("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).t);
    return { ende: res.at(-1), teile: res.length, z: await zustand(db, passe) };
  };
  it("un passage au volume : gestes, étapes, cloches et compteurs identiques ; AN : plus de 50 tranches", async () => {
    const neu = await imTx(() => einPassage("aus"));
    const alt = await imTx(() => einPassage("aus"), { basis: true });
    const an = await imTx(() => einPassage("an"));
    notiere(`[perf] passage au volume : ${JSON.stringify(neu.ende)} ; AN : ${an.teile} tranches`);
    expect(neu.ende).toEqual(alt.ende);
    expect(neu.z).toEqual(alt.z);
    expect(an.ende).toEqual(alt.ende);
    expect(an.z).toEqual(alt.z);
    expect(an.teile).toBeGreaterThan(50);
    expect(neu.ende.neu).toBeGreaterThan(0);
  }, 1_800_000);   // rouges-1202 : 3 passages au volume dont un en > 50 tranches ; 600 s dépassés sous charge — assertions identiques
});

describe("④ tranches en transactions séparées, 4 jours : N tranches = la référence", () => {
  let ref; let sl;
  const TAGE = ["2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08"];
  beforeAll(async () => {
    const w = await weltAufbauen();
    await w.query(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
      as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
    // sans les cas de bord à uuid : deux propositions qui ne diffèrent QUE par l'uuid de leur anlass sont départagées par l'id
    // (uuid TIRÉ) du geste — 20261201004000 le dit ; deux copies du monde tirent des ids différents, la référence elle-même ne
    // rejouerait pas cet ordre-là. Hors de ce cas, l'ordre est total et sans hasard.
    await netzVolumen(w, { dossiers: 40, erledigt: 40, notifications: 1500, seed: 7, kanten: false });
    // niveau 3 (exécuté tout de suite) sur les Abläufe suivis, plafonds serrés : cloches, unités, plafond par personne, « gekappt »
    await w.query(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
      select 'ablauf', a.id, 'alle', 3 from public.tagesbericht_ablaeufe a where a.id like 'ablauf_%' on conflict do nothing`);
    // des étapes suivies en retard, sans aucun rappel encore : l'échelle part (cloches au porteur, au remplaçant, à la Leitung)
    await w.query(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am)
      select 'ablauf_0' || (1 + g % 5), 1, 'm' || lpad(g::text, 3, '0'), 'motor', 'f_0' || (1 + g % 5), date '2026-11-25', now() - interval '10 days'
        from generate_series(1, 18) g`);
    await w.query(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 40, "max_glocken_pro_lauf": 6, "max_glocken_pro_empfaenger_tag": 2}'::jsonb where id = 1`);
    const tar = await w.dumpDataDir("none");
    await w.close();
    ref = new PGlite({ extensions: { pgcrypto }, loadDataDir: tar });
    sl = new PGlite({ extensions: { pgcrypto }, loadDataDir: tar });
  }, 900_000);
  afterAll(async () => { await ref?.close(); await sl?.close(); });

  it("gestes (aktion, état, palier, destinataires, jour de cloche), étapes, cloches : à l'identique ; tranches dans toutes les phases", async () => {
    const pr = []; const ps = []; let teile = 0; const phasen = new Set(); const enden = [[], []];
    await sl.query(`insert into public.app_config (key, value) values ('read_from', '{"netz:perf_1202": "an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await sl.query("select set_config('netz.perf_budget_ms', '1', false)");
    for (const tag of TAGE) {
      for (const d of [ref, sl]) await d.query("select set_config('tb.heute', $1, false)", [tag]);
      enden[0].push((await ref.query("select public.netz_motor_ticken() r")).rows[0].r);
      pr.push((await ref.query("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).rows[0].t);
      let r = (await sl.query("select public.netz_motor_ticken() r")).rows[0].r;
      teile += 1;
      while (r.lauf === "teil") {
        phasen.add(r.phase);
        r = (await sl.query(teile % 2 ? "select public.netz_perf_weiter() r" : "select public.netz_motor_ticken() r")).rows[0].r;
        teile += 1;
      }
      enden[1].push(r);
      ps.push((await sl.query("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).rows[0].t);
    }
    notiere(`[perf] 4 jours : référence ${TAGE.length} passages, tranches ${teile} ; phases coupées ${[...phasen].sort().join(",")} ; fins ${JSON.stringify(enden[0])}`);
    expect(enden[1]).toEqual(enden[0]);
    const a = await zustand(ref, pr); const b = await zustand(sl, ps);
    expect(b.vg).toEqual(a.vg);
    expect(b.ak).toEqual(a.ak);
    expect(b.gl).toEqual(a.gl);
    expect(teile).toBeGreaterThan(TAGE.length * 10);
    for (const p of ["b", "c", "d", "f", "g1"]) expect(phasen.has(p), p).toBe(true);
    expect(enden[0].reduce((s, x) => s + x.glocken, 0), "des cloches ont sonné").toBeGreaterThan(0);
    expect(enden[0].reduce((s, x) => s + x.gekappt, 0), "des plafonds ont mordu").toBeGreaterThan(0);
    expect((await sl.query("select phase, xid from public.netz_perf_lauf")).rows[0]).toEqual({ phase: null, xid: null });
    expect((await sl.query("select public.netz_perf_weiter() r")).rows[0].r).toEqual({ lauf: "nichts" });
  }, 900_000);
});

describe("⑤ coût RELATIF (nouveau / base), linéarité, chemin d'une requête d'utilisateur", () => {
  it("passage, Leitstand, verlauf : nouveau ≥ 3× plus rapide que la base ; écrans sans clé de coût (versionen, Leitung) mesurés", async () => {
    const mess = async () => ({
      ticken: await zeit(async () => { await q("savepoint p"); await q("select public.netz_motor_ticken()"); await q("rollback to savepoint p"); }, 2),
      leitstand: await zeit(() => alsIn("chefin", "select public.netz_leitstand(null) r"), 2),
      verlauf: await zeit(() => alsIn("chefin", "select public.netz_zwilling_verlauf(28) r"), 2),
      versionen: await zeit(() => alsIn("chefin", "select public.netz_steuerung_versionen() r"), 3),
      leitung: await zeit(() => alsIn("chefin", "select public.netz_leitung_lesen() r"), 3),
      vorschlaege: await zeit(() => alsIn("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r"), 3),
    });
    // rouges-1202 : sous charge, une pointe pendant l'UNIQUE mesure « nouveau » faisait passer leitung de 50 à 77 ms (seuil 75) ;
    // deux tours ALTERNÉS (nouveau, base, nouveau, base), le meilleur de chaque côté — mêmes seuils
    const bester = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, Math.min(a[k], b[k])]));
    const neu1 = await imTx(mess);
    const alt1 = await imTx(mess, { basis: true });
    const neu = bester(neu1, await imTx(mess));
    const alt = bester(alt1, await imTx(mess, { basis: true }));
    const faktor = Object.fromEntries(Object.keys(neu).map((k) => [k, Math.round((alt[k] / neu[k]) * 10) / 10]));
    notiere(`[perf] ms (meilleur essai) — nouveau ${JSON.stringify(neu)} ; base ${JSON.stringify(alt)} ; base/nouveau ${JSON.stringify(faktor)}`);
    expect(faktor.ticken, "le passage").toBeGreaterThan(3);
    expect(faktor.leitstand, "le Leitstand").toBeGreaterThan(3);
    expect(faktor.verlauf, "le verlauf (Steuerung)").toBeGreaterThan(3);
    for (const k of ["versionen", "leitung", "vorschlaege"]) expect(neu[k], k).toBeLessThan(alt[k] * 1.5 + 5);
  }, 900_000);

  it("linéarité : le passage par dossier suivi, 250 → 500, ne croît pas (base : il croît — preuve rouge)", async () => {
    const w = await weltAufbauen();
    try {
      await netzVolumen(w, { dossiers: 250, erledigt: 750, notifications: 10000 });
      const t = async (d) => zeit(async () => { await d.query("begin"); await d.query("select public.netz_motor_ticken()"); await d.query("rollback"); }, 2);
      const klein = await t(w); const gross = await zeit(async () => { await q("begin"); await q("select public.netz_motor_ticken()"); await q("rollback"); }, 2);
      const proD = { 250: klein / 250, 500: gross / 500 };
      notiere(`[perf] passage : 250 dossiers ${klein} ms, 500 dossiers ${gross} ms ; par dossier ${JSON.stringify(proD)}`);
      expect(gross / klein, "pas quadratique (×2 dossiers : ×4 serait quadratique ; ≤ ×3,2)").toBeLessThan(3.2);
    } finally { await w.close(); }
  }, 900_000);

  it("chemin d'une requête d'utilisateur : écrire state:ketten, décider un geste (Leitung) — même coût que la base (± bruit)", async () => {
    const ketten = (await eins("select value from public.app_state where key = 'state:ketten'")).value;
    const schreiben = () => zeit(async () => { await q("update public.app_state set value = $1 where key = 'state:ketten'", [ketten]); }, 5);
    let antwort = [];
    const entscheiden = async () => {
      const ref = (await alsIn("chefin", "select public.netz_leitung_lesen() r")).offen[0].ref;
      return zeit(async () => {
        await q("savepoint e");
        antwort.push(await alsIn("chefin", "select public.netz_leitung_entscheiden($1, 'nein') r", [ref]));
        antwort.push((await eins("select count(*)::int n from public.netz_motor_aktionen where zustand in ('eingespruch', 'abgelehnt') and erledigt_am = now()")).n);
        await q("rollback to savepoint e");
      }, 3);
    };
    const neu = await imTx(async () => ({ schreiben: await schreiben(), entscheiden: await entscheiden() }));
    const an = antwort; antwort = [];
    const alt = await imTx(async () => ({ schreiben: await schreiben(), entscheiden: await entscheiden() }), { basis: true });
    notiere(`[perf] chemin utilisateur ms — nouveau ${JSON.stringify(neu)} ; base ${JSON.stringify(alt)}`);
    expect(an, "la même décision, sur le même geste").toEqual(antwort);
    expect(an[1]).toBe(1);
    expect(neu.schreiben, "écrire state:ketten : aucun déclencheur ajouté").toBeLessThan(alt.schreiben * 1.3 + 5);
    expect(alt.entscheiden / neu.entscheiden, "une décision de la Leitung : la recherche du jeton ne parcourt plus pseudo() par geste").toBeGreaterThan(3);
    const tr = async () => (await eins("select count(*)::int n from pg_trigger where not tgisinternal and tgrelid in ('public.app_state'::regclass, 'public.notifications'::regclass, 'public.tagesbericht_netz_vorschlaege'::regclass)")).n;
    expect(await tr()).toBe(await imTx(tr, { basis: true }));
  }, 600_000);
});

describe("⑥ verrous d'un passage", () => {
  const verrous = async () => (await q(`select relation::regclass::text rel, mode from pg_locks
    where pid = pg_backend_pid() and locktype = 'relation' and relation::regclass::text not like 'pg_%'`)).map((x) => `${x.rel}:${x.mode}`);
  it("app_state, tagesbericht_* : lecture seule (AccessShare) ; écritures : tables du Netz, notifications par la porte ; AN : netz_perf_lauf", async () => {
    for (const an of [false, true]) {
      const l = await imTx(async () => {
        if (an) { await schalter({ "netz:perf_1202": "an" }); }
        const vor = new Set(await verrous());
        await q("select public.netz_motor_ticken()");
        return (await verrous()).filter((x) => !vor.has(x));   // les verrous pris PAR le passage (pas par le banc)
      });
      const schreib = l.filter((x) => !x.endsWith(":AccessShareLock")).map((x) => x.split(":")[0]).filter((r) => !/_(pkey|key|idx|einmal|offen|wartet|vorgang|vorschlag|tag|weiter_offen|erstellt|erledigt|eroeffnet|geschlossen|leitung_offen|leitung_entschieden|uq|unique)$/.test(r));
      notiere(`[perf] verrous (${an ? "AN" : "AUS"}) en écriture : ${[...new Set(schreib)].sort().join(" ")}`);
      expect(l.filter((x) => x.startsWith("app_state:")).every((x) => x === "app_state:AccessShareLock"), "app_state").toBe(true);
      expect(l.filter((x) => /^tagesbericht_/.test(x)).every((x) => x.endsWith(":AccessShareLock") || x.startsWith("tagesbericht_netz_vorschlaege")), "tagesbericht_*").toBe(true);
      for (const r of new Set(schreib)) expect(["netz_motor_uhr", "netz_motor_aktionen", "netz_motor_vorgaenge", "notifications", "netz_perf_lauf", "app_config", "netz_schutz_urteile_1223" /* SRV2 636000 : mémoire technique */], r).toContain(r);
      expect(l.some((x) => /ExclusiveLock$/.test(x) && !/RowExclusiveLock$/.test(x) && !/ShareRowExclusive/.test(x)), "aucun verrou de table exclusif").toBe(false);
    }
  }, 300_000);
});

describe("⑦ objets, droits, inverses", () => {
  it("28 fonctions netz_motor_% ; neuves netz_perf_% : definer, search_path vide, service_role seul ; skip locked et budget borné dans le passage", async () => {
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(28);
    for (const f of ["netz_perf_jetzt()", "netz_perf_heute()", "netz_perf_weiter()", "netz_perf_salzen(jsonb,text)"]) {
      const d = await eins("select p.prosecdef d, p.proconfig c from pg_proc p where p.oid = $1::regprocedure", [`public.${f}`]);
      expect(d.d, f).toBe(true); expect(d.c, f).toEqual(["search_path=\"\""]);
      for (const r of ["anon", "authenticated"]) expect((await eins("select has_function_privilege($1, $2, 'execute') x", [r, `public.${f}`])).x, `${r} ${f}`).toBe(false);
      expect((await eins("select has_function_privilege('service_role', $1, 'execute') x", [`public.${f}`])).x).toBe(true);
    }
    for (const r of ["anon", "authenticated"]) expect((await eins("select has_table_privilege($1, 'public.netz_perf_lauf', 'select') x", [r])).x).toBe(false);
    const src = (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s;
    expect(src).toMatch(/for update skip locked;\n\s+if not found then return jsonb_build_object\('lauf', 'laeuft'\)/);
    expect(src).toMatch(/least\(2000, greatest\(1,/);
    expect((await eins("select public.netz_perf_weiter() r")).r).toEqual({ lauf: "nichts" });   // AUS
  });
  it("inverses : refus 55000 tant qu'une clé netz:* est an ; rejouées : les corps d'hier, à l'octet ; la migration rejouée rend les nouveaux", async () => {
    for (const s of INV) {
      await db.exec("begin");
      try { await expect(db.exec(s)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    }
    const korpus = (datei, name) => { const s = lies(datei); const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
    const alt = { netz_motor_ticken: "20261201004000_netz_motor_lauf_6", netz_motor_aktion_anlegen: "20261201001100_netz_motor_lauf",
      netz_motor_vorgang_oeffnen: "20261201001500_netz_motor_schutz_einstellungen_3", netz_motor_ausfuehren: "20261201001600_netz_motor_lauf_reserven_3",
      netz_zwilling_verlauf_roh: "20261201004100_netz_testmodus_freigabe", netz_zwilling_verlauf: "20261201003300_netz_zwilling_verlauf_2",
      netz_motor_fakt_da: "20261201001000_netz_motor_grund", netz_leitstand: "20261201002000_netz_leitstand",
      netz_leitung_entscheiden: "20261201004200_netz_leitung_entscheid" };
    const body = async (n) => (await eins("select prosrc s from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n])).s;
    await imTx(async () => {
      for (const [n, f] of Object.entries(alt)) expect(await body(n), n).toBe(korpus(`supabase/migrations/${f}.sql`, n));
      expect((await eins("select count(*)::int n from pg_indexes where indexname like 'netz_motor_%' and indexname in ('netz_motor_aktionen_weiter_offen', 'netz_motor_aktionen_erstellt')")).n).toBe(0);
      for (const s of NEU) await db.exec(s);   // la pose rejouée (rejouable)
      for (const n of Object.keys(alt)) expect(await body(n), n).toMatch(/M9 \(02\.12\) netz-perf/);
    }, { basis: true });
  }, 300_000);
});
