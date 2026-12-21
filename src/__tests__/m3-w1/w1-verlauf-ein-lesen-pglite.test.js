// ============================================================
//  W1 (12.11.2026, perf M3) — À L'OUVERTURE DU WOCHENPLAN, verlauf_seite PART DEUX FOIS.
//  RichtigstellungMarke (enfant, son effet d'abord) lit le journal LARGE (verlaufListe(),
//  domaine null) ; PlanEdit lit ensuite verlaufListe("plan") pour le style. Deux lectures,
//  la seconde un sous-ensemble de la première, et une borne `von` (liveGrenze) qui diffère
//  de quelques millisecondes : le partage « même clé » d'AUD-D04-G2-004 ne joue jamais.
//  Correctif (voie b exacte, verlauf_seite intacte) : migration 20261112431200 (porte
//  verlauf_seite_brut = verlauf_seite + domaene_brut = l.domaene) + verlaufTabelle.js : la
//  lecture large passe par cette porte et l'étroite la filtre, derrière
//  read_from["verlauf.ein_lesen"] = "an" (AUS par défaut).
//   ① AUS : le partage W1-37/H2 du gel 39 joue (1 appel, jamais la porte brute) et perd la
//      ligne dont domaene_roh diffère — réécrit par M4 VERLAUF au 41, voir le banc ;
//   ② EIN : 1 appel, et les lignes du lecteur étroit == sa propre lecture serveur
//      (master, einsatzleiter), y compris domaene ≠ domaene_roh dans les deux sens et la
//      ligne entre les deux bornes `von` ;
//   ③ EIN mais porte absente (base plus ancienne) : repli verlauf_seite, 2 lectures, mêmes lignes ;
//   ④ EIN, lecture large tronquée : 2 appels, mêmes lignes ;
//   ⑤ EIN, lecteur étroit AVANT le large, ou écriture pendant le vol : 2 appels ;
//   ⑥ la porte : pour les 15 profils, verlauf_seite_brut == verlauf_seite ligne à ligne (+ domaene_brut =
//      l.domaene) ; verlauf_seite inchangée ; droits (anon non, authenticated/service_role oui).
//  ROUGE SANS LE PATCH CLIENT : ② ③ ; ROUGE SANS LA MIGRATION (W1_OHNE=1) : ② ③ ⑥. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import process from "node:process";

const MIGRATION = "20261113433260_m3_verlauf_seite_brut.sql";   // renumérotée par A.mig (ex-20261112431200, corps tel quel)
const OHNE = process.env.W1_OHNE === "1";
const Z = vi.hoisted(() => ({ db: null, wer: null, sub: null, rufe: [], ohneBrut: false, kette: Promise.resolve(), warten: null }));

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (name, args) => {
      Z.rufe.push([name, args]);
      const lauf = Z.kette.then(async () => {
        if (Z.warten) await Z.warten;
        if (name !== "verlauf_seite" && name !== "verlauf_seite_brut") return { data: { neu: 0, bereits: 0 }, error: null };
        if (name === "verlauf_seite_brut" && Z.ohneBrut) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
        const db = Z.db;
        await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: Z.sub, user_role: Z.wer, role: "authenticated" })]);
        await db.exec("set role authenticated");
        try {
          const r = await db.query(
            "select * from public." + name + "(p_domaene => $1, p_von => $2, p_bis => $3, p_ref => $4, p_vor_am => $5, p_vor_id => $6, p_limit => $7)",
            [args.p_domaene, args.p_von, args.p_bis, args.p_ref, args.p_vor_am, args.p_vor_id, args.p_limit]);
          const data = r.rows.map((z) => {
            const o = { ...z, ts: z.ts instanceof Date ? z.ts.toISOString() : z.ts, server_id: Number(z.server_id) };
            return o;
          });
          return { data, error: null };
        } catch (e) { return { data: null, error: { message: e.message, code: e.code } }; }
        finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
      });
      Z.kette = lauf.catch(() => {});
      return lauf;
    },
  },
}));

import { r32Base, PROFILE } from "../w4/_r32.js";

let db, lib, flag;
const U = {};
const zeilen = (r) => r.eintraege.map((e) => JSON.stringify(e));
const nSeite = () => Z.rufe.filter(([n]) => n === "verlauf_seite" || n === "verlauf_seite_brut").length;
const T0 = Date.now() - 7 * 86400000;
const VON_LARGE = new Date(T0).toISOString();
const VON_ETROIT = new Date(T0 + 3).toISOString();   // liveGrenze() quelques ms plus tard

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  Z.db = db;
  for (const p of PROFILE) {
    U[p] = (await db.query("select id from public.profiles where drole = $1 and email = $2", [p, `${p}@r32`])).rows[0].id;
  }
  const akteur = U.einsatzleiter;
  const rein = (am, dom, payload, id) => db.query(
    `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
     values ($1, 'w1.test', $2, 'w1_test', $3, 'Bank Person', 'einsatzleiter', $4, $5::jsonb, false, 'verlauf')`,
    [new Date(am).toISOString(), dom, akteur, "ref-" + id, JSON.stringify({ id, ...payload })]);
  const DOM = ["plan", "notifications", "system", "durchfuehrung", "kraftstoff"];
  for (let i = 0; i < 120; i++) await rein(Date.now() - (i % 10) * 86400000 - i * 1000, DOM[i % DOM.length], { details: { text: "x" } }, "w1-" + i);
  // domaene ≠ domaene_roh, dans les deux sens (verlauf_anhaengen range un domaine inconnu en 'app' + domaene_roh)
  await rein(Date.now() - 3600000, "app", { domaene_roh: "plan", details: { text: "roh plan" } }, "w1-roh-plan");
  await rein(Date.now() - 3700000, "plan", { domaene_roh: "inconnu", details: { text: "plan, roh autre" } }, "w1-plan-roh-autre");
  await rein(Date.now() - 3800000, "app", { domaene_roh: "inconnu", details: { text: "ni l'un ni l'autre" } }, "w1-app-roh-autre");
  // entre les deux bornes : dans la lecture large, PAS dans l'étroite
  await rein(T0 + 1, "plan", { details: { text: "entre les bornes" } }, "w1-entre");
  lib = await import("../../lib/verlaufTabelle.js");
  flag = await import("../../data/backendFlag.js");
}, 300000);
afterAll(async () => { flag?._readFromFuerBank(null); if (db) await db.close(); });

async function ouverture({ an, wer = "einsatzleiter", etroitDabord = false, max } = {}) {
  flag._readFromFuerBank(an ? { "verlauf.ein_lesen": "an" } : null);
  Z.wer = wer; Z.sub = U[wer]; Z.rufe.length = 0;
  const m = max ? { max } : {};
  let large, etroit;
  if (etroitDabord) { etroit = lib.tabelleLesen({ domaene: "plan", von: VON_ETROIT, ...m }); large = lib.tabelleLesen({ von: VON_LARGE, ...m }); }
  else { large = lib.tabelleLesen({ von: VON_LARGE, ...m }); etroit = lib.tabelleLesen({ domaene: "plan", von: VON_ETROIT, ...m }); }
  const [l, e] = await Promise.all([large, etroit]);
  return { l, e, n: nSeite() };
}
async function referenz(wer, max) {
  flag._readFromFuerBank(null);
  Z.wer = wer; Z.sub = U[wer]; Z.rufe.length = 0;
  return lib.tabelleLesen({ domaene: "plan", von: VON_ETROIT, ...(max ? { max } : {}) });
}

describe("W1 · une seule lecture du Verlauf à l'ouverture du Wochenplan", () => {
  // ① RÉÉCRIT PAR M4 VERLAUF (14.11.2026, train 41) — la phrase « AUS : deux
  //  verlauf_seite, comme aujourd'hui » n'est plus vraie sur cette base : le gel 39
  //  porte DÉJÀ le partage de W1-37 (verlaufTabelle.js:163, M3.vitesse) et H2 l'étend
  //  aux bornes `von` plus récentes (train 40). Sous AUS, il n'y a donc qu'UNE lecture,
  //  et elle filtre la lecture large sur le domaine RENDU (coalesce(domaene_roh, domaene)).
  //  Ce que ce filtre PERD, et que la porte brute de EIN retrouve : une ligne dont le
  //  domaene_roh est autre (`w1-plan-roh-autre` : domaene = plan, roh = inconnu) est
  //  rendue « inconnu », donc écartée — alors que le serveur la donne bien sous
  //  p_domaene = "plan". Le banc le DIT au lieu de l'affirmer égal.
  it("① AUS : une seule lecture (partage W1-37/H2), jamais la porte brute, et la ligne à domaene_roh autre manque — c'est ce que EIN ferme", async () => {
    const { n, e } = await ouverture({ an: false });
    expect(Z.rufe.filter(([x]) => x === "verlauf_seite_brut").length, "AUS : la porte brute n'est jamais appelée").toBe(0);
    expect(n, "AUS : le partage du gel joue — une seule lecture").toBe(1);
    const ref = await referenz("einsatzleiter");
    expect(ref.eintraege.map((x) => x.id), "le serveur donne la ligne à domaene_roh autre").toContain("w1-plan-roh-autre");
    expect(e.eintraege.map((x) => x.id), "le filtre « domaine rendu » la perd").not.toContain("w1-plan-roh-autre");
    const sans = (r) => zeilen({ eintraege: r.eintraege.filter((x) => x.id !== "w1-plan-roh-autre") });
    expect(sans(e), "tout le reste est ligne pour ligne la lecture du serveur").toEqual(sans(ref));
  });

  for (const wer of ["einsatzleiter", "master"]) {
    it(`② EIN (${wer}) : un seul verlauf_seite, mêmes lignes que la lecture serveur du domaine`, async () => {
      const ref = await referenz(wer);
      const ids = ref.eintraege.map((x) => x.id);
      expect(ids).toContain("w1-roh-plan");
      expect(ids).toContain("w1-plan-roh-autre");
      expect(ids).not.toContain("w1-app-roh-autre");
      expect(ids).not.toContain("w1-entre");
      expect(ref.eintraege.length).toBeGreaterThan(10);
      const { n, e, l } = await ouverture({ an: true, wer });
      expect(l.eintraege.map((x) => x.id)).toContain("w1-entre");
      expect(n).toBe(1);
      expect(zeilen(e)).toEqual(zeilen(ref));
      expect(e.abgeschnitten).toBe(false);
    });
  }

  it("③ EIN mais porte verlauf_seite_brut absente : repli verlauf_seite, deux lectures, mêmes lignes", async () => {
    Z.ohneBrut = true;
    try {
      const ref = await referenz("einsatzleiter");
      const premiere = await ouverture({ an: true });
      expect(Z.rufe.map(([n]) => n).sort()).toEqual(["verlauf_seite", "verlauf_seite", "verlauf_seite_brut"]);   // la porte refusée, une fois
      expect(zeilen(premiere.e)).toEqual(zeilen(ref));
      const ensuite = await ouverture({ an: true });
      expect(Z.rufe.map(([n]) => n)).toEqual(["verlauf_seite", "verlauf_seite"]);   // plus redemandée : comme AUS
      expect(zeilen(ensuite.e)).toEqual(zeilen(ref));
    } finally { Z.ohneBrut = false; }
  });

  it("④ EIN, lecture large tronquée : l'étroite lit elle-même, mêmes lignes", async () => {
    const ref = await referenz("einsatzleiter", 30);
    const { n, e, l } = await ouverture({ an: true, max: 30 });
    expect(l.abgeschnitten).toBe(true);
    expect(n).toBeGreaterThanOrEqual(2);
    expect(zeilen(e)).toEqual(zeilen(ref));
  });

  it("⑤ EIN, étroite d'abord : deux lectures ; écriture pendant le vol : pas de partage", async () => {
    const a = await ouverture({ an: true, etroitDabord: true });
    expect(a.n).toBe(2);
    flag._readFromFuerBank({ "verlauf.ein_lesen": "an" });
    Z.rufe.length = 0;
    let los; Z.warten = new Promise((r) => { los = r; });
    const large = lib.tabelleLesen({ von: VON_LARGE });
    const schreiben = lib.tabelleAnhaengen([{ id: "w1-neu", ts: new Date().toISOString(), domaene: "plan", aktion: "x" }]);
    const etroit = lib.tabelleLesen({ domaene: "plan", von: VON_ETROIT });
    los(); Z.warten = null;
    await Promise.all([large, schreiben, etroit]);
    expect(nSeite()).toBe(2);
  });

  it("⑥ la porte : verlauf_seite_brut == verlauf_seite + l.domaene pour les 15 profils ; verlauf_seite inchangée ; droits", async () => {
    const sig = "public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";
    const brut = "public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";
    const def = (await db.query("select pg_get_functiondef($1::regprocedure) d", [sig])).rows[0].d;
    expect(def).toContain("verlauf_med_verdeckt");
    expect(def).not.toContain("domaene_brut");
    expect((await db.query("select to_regprocedure($1) is not null da", [brut])).rows[0].da).toBe(true);
    const g = (await db.query(`select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') b, has_function_privilege('service_role', $1, 'execute') c`, [brut])).rows[0];
    expect(g).toEqual({ a: false, b: true, c: true });
    const fehlt = [];
    for (const p of PROFILE) {
      for (const dom of [null, "plan", "inconnu", "app"]) {
        await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[p], user_role: p, role: "authenticated" })]);
        await db.exec("set role authenticated");
        let a, b;
        try {
          a = (await db.query("select * from public.verlauf_seite(p_domaene => $1, p_limit => 1000)", [dom])).rows;
          b = (await db.query("select * from public.verlauf_seite_brut(p_domaene => $1, p_limit => 1000)", [dom])).rows;
        } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
        const roh = new Map((await db.query("select id, domaene from public.event_log where quelle_key = 'verlauf'")).rows.map((r) => [Number(r.id), r.domaene]));
        const ohne = b.map((r) => { const o = { ...r }; delete o.domaene_brut; return o; });
        if (JSON.stringify(ohne) !== JSON.stringify(a)) fehlt.push(`${p}/${dom} : lignes différentes`);
        if (b.some((r) => r.domaene_brut !== roh.get(Number(r.server_id)))) fehlt.push(`${p}/${dom} : domaene_brut faux`);
        if (p === "einsatzleiter" && dom === "plan" && a.length < 10) fehlt.push("einsatzleiter/plan : trop peu de lignes pour juger");
      }
    }
    expect(fehlt).toEqual([]);
  });
});
