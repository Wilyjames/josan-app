// ============================================================
//  NETZ — RÉSERVES DE LA RELECTURE M3, LOT « netz-steuerung-6 » (M9, 01.12) : 20261201003900 (réglage sans uuid en clair,
//  testmodus=false sous la décision écrite) et 20261201004000 (ticken : dernier départage sans uuid, 8c) ; le jumeau
//  (reglerSimulation.js) suit 004000 à l'identique.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//  ROUGE sans 003900 / 004000 et sans le jumeau de ce lot (fichiers d'avant), VERT avec.
//   (1) un uuid dans schutz_extra / schritt_ende (clé, quelle) / leitung_funktion est refusé à l'écriture (22023) ; un
//       réglage écrit AVANT (clé de service) sort pseudonymisé du verlauf, avec le jeton du signal de la même réponse
//       (le jumeau juge « extra » à l'identique) ; l'empreinte `stand` garde sa définition (md5 de roh(tage, null)) ;
//   (2) testmodus=false refusé (55000) sous netz:echtbetrieb_freigabe AUS, accepté sous « an » ; testmodus=true libre ;
//   (3) ⓖ sous le plafond (une cloche par passage, trois rappels dus) : le MÊME geste sonne quand on permute les uuid des
//       étapes et de leurs anlass ; le jumeau désigne le même ;
//   (4) inverses : refus 55000 sous une clé netz:* ; 003600 / 003400 / 003300 refusent tant que 004000 / 003900 sont
//       posées ; puis corps d'avant à l'octet, la fonction neuve tombe ; objets : definer, search_path, droits.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, schutzVon } from "../reglerSimulation.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 003900 / 004000 de l'arbre)
};
const M33 = lies("migrations", "20261201003300_netz_zwilling_verlauf_2.sql");
const M34 = lies("migrations", "20261201003400_netz_steuerung_4.sql");
const M36 = lies("migrations", "20261201003600_netz_motor_lauf_4.sql");
const I33 = lies("rollback", "20261201003300_netz_zwilling_verlauf_2_inverse.sql");
const I34 = lies("rollback", "20261201003400_netz_steuerung_4_inverse.sql");
const I36 = lies("rollback", "20261201003600_netz_motor_lauf_4_inverse.sql");
const I39 = lies("rollback", "20261201003900_netz_steuerung_6_inverse.sql");
const I40 = lies("rollback", "20261201004000_netz_motor_lauf_6_inverse.sql");
const I41 = lies("rollback", "20261201004100_netz_testmodus_freigabe_inverse.sql");   // M9 (01.12) (1') décision M3
const M10 = lies("migrations", "20261201001000_netz_motor_grund.sql");
const M39 = lies("migrations", "20261201003900_netz_steuerung_6.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const KENNUNG = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";   // inventée : la forme d'un uuid de personne
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/gi;
const TAG = "2026-11-11";   // mercredi ; la fenêtre du jumeau commence mardi 10.11
const VON = "2026-11-10";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const netzAus = () => q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
const J = (x) => JSON.stringify(x);
const version = async () => (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
const setzen = async (werte) => als("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', $2) r", [J(werte), await version()]);
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };
const ohne = (s) => String(s).replace(UUID, "").replace(/pt_[0-9a-f]{12}/g, "");

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [TAG]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]')
    on conflict do nothing`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-steuerung-6 — (1) réglage sans uuid en clair, (2) testmodus=false sous la décision écrite (003900)", () => {
  it("(1a) écriture : un uuid dans schutz_extra, schritt_ende (clé ou quelle) ou leitung_funktion est refusé (22023)", async () => {
    for (const w of [{ schutz_extra: [`fakt:${KENNUNG}`] }, { schutz_extra: [`arbeitsunfall#1`, KENNUNG.replace(/-/g, "")] },
      { schritt_ende: { "arbeitsunfall#1": { quelle: `fakt:${KENNUNG}`, wenn: "da" } } },
      { leitung_funktion: KENNUNG.replace(/-/g, "") }]) {
      expect(await setzen(w), J(w)).toMatch(/^22023 .*Kennung/);
    }
    // sans uuid : accepté comme hier
    expect(await setzen({ schutz_extra: ["fakt:fahrzeug_sperre"], schritt_ende: { "arbeitsunfall#1": { quelle: "fakt:unfall_gemeldet", wenn: "da" } } }))
      .toMatchObject({ werte: { schutz_extra: ["fakt:fahrzeug_sperre"] } });
  });

  it("(1b) lecture : un réglage d'avant (clé de service) sort pseudonymisé, même jeton que le signal ; l'empreinte ne change pas de définition", async () => {
    const zehn = await eins("select ($1::date::timestamp at time zone 'Europe/Berlin')::text t", ["2026-11-02"]);
    await q(`update public.netz_motor_einstellungen set werte = werte || $1::jsonb where id = 1`,
      [J({ schutz_extra: ["fakt:fahrzeug_sperre", `fakt:${KENNUNG}`], schritt_ende: { "arbeitsunfall#2": { quelle: `fakt:${KENNUNG}`, wenn: "weg" } } })]);
    await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, frist, eroeffnet_am)
      values ('arbeitsunfall', 1, 'unfall:p1', $1, 'motor', 'einsatzleitung', '2026-11-20', $2::timestamptz)`, [`fakt:${KENNUNG}`, zehn.t]);
    const v = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(v.stand).toMatch(/^[0-9a-f]{32}$/);
    const w = v.einstellungen.werte;
    expect(J(w)).not.toMatch(UUID);
    expect(J(w)).not.toContain(KENNUNG.replace(/-/g, ""));
    const sig = v.vorgaenge.find((x) => x.anlass === "unfall:p1").signal;
    expect(sig).toMatch(/^fakt:pt_[0-9a-f]{12}$/);
    expect(w.schutz_extra).toEqual(["fakt:fahrzeug_sperre", sig]);   // même jeton dans la même réponse
    expect(w.schritt_ende["arbeitsunfall#2"]).toEqual({ quelle: sig, wenn: "weg" });
    expect(schutzVon(v, w, "arbeitsunfall", 1, sig)).toBe("extra");   // le jumeau juge comme le serveur
    // l'empreinte : md5 du verlauf SANS pseudonymes (sel null = valeurs telles quelles, uuid compris)
    const roh = (await eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    expect(roh.einstellungen.werte.schutz_extra).toContain(`fakt:${KENNUNG}`);
    expect(roh.einstellungen.werte).toEqual((await eins("select public.netz_motor_werte() r")).r);
    expect(v.stand).toBe((await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s);
    // deux lectures : jetons différents (un sel par lecture), même empreinte
    const v2 = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(v2.einstellungen.werte.schutz_extra[1]).not.toBe(sig);
    expect(v2.stand).toBe(v.stand);
    // remettre le réglage du banc (clé de service, comme l'écriture d'avant)
    await q("update public.netz_motor_einstellungen set werte = werte - 'schutz_extra' - 'schritt_ende' where id = 1");
    await q("update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = eroeffnet_am, geschlossen_von = 'motor', grund = 'banc' where anlass = 'unfall:p1'");   // (rien effacé)
  });

  it("(2) testmodus=false : refusé (55000) sous netz:echtbetrieb_freigabe AUS ; testmodus=true libre ; accepté sous « an »", async () => {
    const r = await setzen({ testmodus: false });
    expect(r).toMatch(/^55000 Echtbetrieb nicht freigegeben/);
    expect((await eins("select public.netz_motor_testmodus() t")).t).toBe(true);
    expect(await setzen({ testmodus: true })).toMatchObject({ werte: { testmodus: true } });
    await schalter({ "netz:echtbetrieb_freigabe": "aus" });
    expect(await setzen({ testmodus: false })).toMatch(/^55000 /);
    await schalter({ "netz:echtbetrieb_freigabe": "an" });
    const v = await version();
    expect(await setzen({ testmodus: false })).toMatchObject({ version: v + 1, werte: { testmodus: false } });
    // retour au test, puis la clé éteinte : le banc ne laisse pas de réel derrière lui
    expect(await setzen({ testmodus: true })).toMatchObject({ werte: { testmodus: true } });
    await schalter({ "netz:echtbetrieb_freigabe": "aus" });
  });
});

describe("NETZ · netz-steuerung-6 — (3) ⓖ départagé sans uuid, moteur et jumeau (004000)", () => {
  /** trois étapes égales (même Ablauf, étape, échéance, même passage) dont seuls les anlass (« fall-a:<uuid> »…) et les ids
   *  diffèrent ; un passage réel, une cloche au plus : quel anlass sonne ? (moteur, puis jumeau sur le verlauf d'avant) */
  async function lauf(ids, kennungen) {
    await db.exec("begin");
    try {
      const mitternacht = async (t) => (await eins("select ($1::date::timestamp at time zone 'Europe/Berlin')::text t", [t])).t;
      const start = await mitternacht(VON);
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false, \"max_glocken_pro_lauf\": 1}'::jsonb where id = 1");
      await schalter({ "netz:echtbetrieb_freigabe": "an" });   // M9 (01.12) (1') : un passage RÉEL exige la décision écrite depuis 004100 (dans la transaction, rendue au rollback)
      await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'arbeitsunfall', 'erinnern', 3)
        on conflict (art, element, aktion) do update set stufe = 3`);
      await q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [start]);
      for (const [i, x] of ["a", "b", "c"].entries()) {
        await q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am)
          values ($1, 'arbeitsunfall', 1, $2, 'dossier', 'einsatzleitung', '2026-11-05', $3::timestamptz - interval '5 days')`, [ids[i], `fall-${x}:${kennungen[i]}`, start]);
      }
      const verlauf = (await eins("select public.netz_zwilling_verlauf_roh(1, 'banc-salz') r")).r;
      const t = (await eins("select public.netz_motor_ticken() r")).r;
      const echt = (await q(`select a.anlass, a.zustand from public.netz_motor_aktionen a where a.aktion = 'erinnern' and not a.simuliert order by a.anlass`));
      const z = rejoue(verlauf, { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen }, { stichtag: TAG, takt: 1440, stufenSchalter: true });
      const anlassVon = new Map(verlauf.vorgaenge.map((v) => [v.id, v.anlass]));
      const zw = z.aktionen.filter((a) => a.aktion === "erinnern").map((a) => ({ anlass: anlassVon.get(a.schluessel.split(":")[1]), zustand: a.zustand }));
      return { t, echt, zw };
    } finally {
      await db.exec("rollback");
    }
  }
  const sonne = (rows) => rows.filter((x) => x.zustand === "ausgefuehrt").map((x) => ohne(x.anlass));

  it("(3) mêmes données, uuid permutés : le même anlass sonne ; le jumeau désigne le même ; les deux autres attendent", async () => {
    const ID = ["00000000-0000-4000-8000-00000000000a", "00000000-0000-4000-8000-00000000000b", "00000000-0000-4000-8000-00000000000c"];
    const K = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333"];
    const r1 = await lauf(ID, K);
    const r2 = await lauf([...ID].reverse(), [...K].reverse());
    expect(r1.echt).toHaveLength(3);
    expect(r1.t).toMatchObject({ lauf: "echt" });
    expect(sonne(r1.echt)).toEqual(["fall-a:"]);   // Ablauf, étape, puis l'anlass sans son uuid : « fall-a: » d'abord
    expect(sonne(r2.echt)).toEqual(sonne(r1.echt));   // les uuid permutés ne changent rien
    expect(r1.echt.filter((x) => x.zustand === "wartet")).toHaveLength(2);
    expect(sonne(r1.zw)).toEqual(sonne(r1.echt));   // jumeau = moteur
    expect(sonne(r2.zw)).toEqual(sonne(r2.echt));
    expect(r1.zw.map((x) => x.zustand).sort()).toEqual(r1.echt.map((x) => x.zustand).sort());
  });
});

describe("NETZ · netz-steuerung-6 — (5) décision M3 : un testmodus=false STOCKÉ ne vaut rien sans la décision écrite (004100)", () => {
  it("(5) réglage testmodus=false écrit directement (clé de service), netz:echtbetrieb_freigabe AUS : plusieurs passages, aucune cloche ; le jumeau rejoue en test", async () => {
    await db.exec("begin");
    try {
      const start = (await eins("select ($1::date::timestamp at time zone 'Europe/Berlin')::text t", [VON])).t;
      await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false}'::jsonb where id = 1");   // service_role : écriture directe, hors setter
      await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'arbeitsunfall', 'erinnern', 3)
        on conflict (art, element, aktion) do update set stufe = 3`);
      await q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [start]);
      for (const x of ["a", "b", "c"]) {
        await q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am)
          values (gen_random_uuid(), 'arbeitsunfall', 1, $1, 'dossier', 'einsatzleitung', '2026-11-05', $2::timestamptz - interval '5 days')`, [`fall-${x}`, start]);
      }
      expect((await eins("select public.netz_motor_testmodus() t")).t).toBe(true);
      const glockenVor = (await eins("select count(*)::int n from public.notifications")).n;
      const laeufe = [];
      for (let i = 0; i < 3; i++) {
        await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '1 hour' where id = 1");
        laeufe.push((await eins("select public.netz_motor_ticken() r")).r.lauf);
      }
      expect(laeufe).toEqual(["test", "test", "test"]);
      expect((await eins("select count(*)::int n from public.netz_motor_aktionen where not simuliert")).n).toBe(0);
      expect((await eins("select count(*)::int n from public.notifications")).n).toBe(glockenVor);   // aucune cloche
      const verlauf = (await eins("select public.netz_zwilling_verlauf_roh(1, 'banc-salz') r")).r;
      expect(verlauf.schalter).toMatchObject({ testmodus: true, echtbetrieb_freigabe: false });
      const z = rejoue(verlauf, { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen }, { stichtag: TAG, takt: 1440, stufenSchalter: true });
      expect(z.aktionen.length).toBeGreaterThan(0);
      expect(z.aktionen.every((a) => a.zustand === "simuliert")).toBe(true);   // jumeau = moteur : test
    } finally {
      await db.exec("rollback");
    }
  });
});

describe("NETZ · netz-steuerung-6 — (4) objets et inverses", () => {
  it("(4a) objets : definer + search_path, droits de la fonction neuve et des redéfinies ; 28 fonctions netz_motor_%", async () => {
    const f = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('netz_zwilling_pseudo_werte', 'netz_zwilling_verlauf_roh', 'netz_motor_einstellungen_setzen', 'netz_motor_ticken')
      order by 1`);
    expect(f.map((x) => [x.s, x.d, x.c, x.anon, x.auth, x.svc])).toEqual([
      ["netz_motor_einstellungen_setzen(jsonb,text,integer)", true, ['search_path=""'], false, true, true],
      ["netz_motor_ticken()", true, ['search_path=""'], false, false, true],
      ["netz_zwilling_pseudo_werte(jsonb,text)", true, ['search_path=""'], false, false, true],
      ["netz_zwilling_verlauf_roh(integer,text)", true, ['search_path=""'], false, false, true]]);
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(28);
  });

  it("(4b) inverses : refus 55000 sous une clé netz:* ; 003600 / 003400 / 003300 attendent 004000 / 003900 ; puis corps d'avant à l'octet", async () => {
    await schalter({ "netz:motor_1201": "an" });
    for (const inv of [I41, I40, I39]) expect((await ex(inv))?.code).toBe("55000");   // M9 (01.12) (1') : + I41
    await netzAus();
    const e36 = await ex(I36);
    expect(e36?.code).toBe("55000");
    expect(e36?.message).toMatch(/004000/);
    expect(await ex(I40)).toBeNull();
    const body = async (sig) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s;
    expect(await body("public.netz_motor_ticken()")).toBe(korpus(M36, "netz_motor_ticken"));
    // l'inverse de 003400 : 003700 d'abord (comme hier), puis il attend 003900
    expect(await ex(lies("rollback", "20261201003700_netz_steuerung_5_inverse.sql"))).toBeNull();
    const e34 = await ex(I34);
    expect(e34?.code).toBe("55000");
    expect(e34?.message).toMatch(/003900/);
    // M9 (01.12) (1') : 003900 attend 004100 ; l'inverse de 004100 rend testmodus (001000) et verlauf_roh (003900) à l'octet
    const e39 = await ex(I39);
    expect(e39?.code).toBe("55000");
    expect(e39?.message).toMatch(/004100/);
    expect(await ex(I41)).toBeNull();
    expect(await body("public.netz_motor_testmodus()")).toBe(korpus(M10, "netz_motor_testmodus"));
    expect(await body("public.netz_zwilling_verlauf_roh(integer,text)")).toBe(korpus(M39, "netz_zwilling_verlauf_roh"));
    expect(await ex(I39)).toBeNull();
    expect(await body("public.netz_zwilling_verlauf_roh(integer,text)")).toBe(korpus(M33, "netz_zwilling_verlauf_roh"));
    expect(await body("public.netz_motor_einstellungen_setzen(jsonb,text,integer)")).toBe(korpus(M34, "netz_motor_einstellungen_setzen"));
    expect((await eins("select to_regprocedure('public.netz_zwilling_pseudo_werte(jsonb,text)') p")).p).toBeNull();
    for (const [sig, alt] of [["public.netz_zwilling_verlauf_roh(integer,text)", "service_role"], ["public.netz_motor_einstellungen_setzen(jsonb,text,integer)", "authenticated"]]) {
      expect((await eins(`select has_function_privilege('${alt}', $1::regprocedure, 'execute') a, has_function_privilege('anon', $1::regprocedure, 'execute') n`, [sig]))).toEqual({ a: true, n: false });
    }
    // l'ordre tenu : ensuite 003400 puis 003300 passent
    expect(await ex(I34)).toBeNull();
    expect(await ex(I33)).toBeNull();
  });
});
