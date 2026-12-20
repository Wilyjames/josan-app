// ============================================================
//  Q7b · 20261213650100 — les écritures de MESURE du Zwilling : le serveur ou la Leitung, jamais un compte du bureau
//  quelconque (décision de Z1 sur le reste signalé du contre-audit Q7b).
//   ① le trou, reproduit : SANS 650100, un compte du bureau hors Leitung (teamleiter) écrit les trois mesures
//     (zwilling_kette_woche_schreiben, zwilling_autonomie_melden, zwilling_eine_hand_messen) ;
//   ② fermé : AVEC 650100, matrice 18 comptes à arguments VALIDES — master et chefin écrivent, les 13 autres profils,
//     les deux Mitarbeiter et le compte sans profil reçoivent 42501 et n'écrivent rien ; le serveur (jeton
//     service_role, ou un job sans jeton) écrit ; clé éteinte : 55000 comme hier ;
//   ③ une semaine close ne se réécrit qu'avec trace : zwilling_kette_woche_schreiben n'écrase jamais ;
//     zwilling_kette_woche_korrigieren (serveur ou Leitung, raison obligatoire) laisse qui / quand / avant / après ;
//   ④ le chemin normal : les portes de l'écran (leitstandPorten, eineHandMessen) marchent pour la Leitung ; pour un
//     compte hors Leitung, le refus est avalé (aucune exception, aucun message brut) ;
//   ⑤ l'inverse rejoué : les trois écritures redeviennent ouvertes au bureau, la trace reste.
//  ERFUNDENE DATEN.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt, versuch, als, ALLE, U } from "./_q7.js";
import { leitstandPorten } from "../../modules/zwillingRegler/leitstand/laden.js";
import { eineHandMessen } from "../../lib/ketten/eineHand.js";

const NEU = "20261213650100_q7b_messung_nur_server_leitung.sql";
const INVERSE = `supabase/rollback/${NEU.replace(".sql", "_inverse.sql")}`;
const KEYS = ["zwilling:ein_zustand_1213", "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "zwilling:schliessen_katalog_1213",
  "zwilling:alle_sinne_1213", "zwilling:leitstand_voll_1213", "zwilling:fristen_wirken_1213", "zwilling:concept_reste_1213",
  "josan:voll_handeln_1213", "fix:nur_hauptprofil_1213"];
const LEITUNG = ["master", "chefin"];
const KAT = "59d4c625c5";          // une ligne du catalogue, ancrée à la Kette « abwesenheit#1 »
const EL = "abwesenheit#1";
const schl = (i) => `${(0xabc0000000000000n + BigInt(i)).toString(16).padStart(16, "0")}|${EL}|${i}`;

async function schluesselAn(db, an = true) {
  await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`,
    [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, an ? "an" : "aus"])))]);
}
async function montage(db) {
  const r = (await db.query(`select (public.zwilling_montag_heute() - 7)::text a, (public.zwilling_montag_heute() - 14)::text b,
    (public.zwilling_montag_heute() - 21)::text c, (public.zwilling_montag_heute() - 28)::text d`)).rows[0];
  return r;
}
/** Les trois appels de mesure, arguments valides ; `i` rend chaque appel unique. */
const MESSUNGEN = (W, i) => ({
  zwilling_kette_woche_schreiben: [`select public.zwilling_kette_woche_schreiben($1::date, '{"1": 7.5}'::jsonb)::text`, [W]],
  zwilling_autonomie_melden: [`select public.zwilling_autonomie_melden($1, $2, 'ausgefuehrt')::text`, [KAT, `q7b-ref-${i}`]],
  zwilling_eine_hand_messen: [`select public.zwilling_eine_hand_messen($1, $2, 'ausgefuehrt')::text`, [EL, schl(i)]],
});

/** Comme `versuch`, mais pour le serveur : jeton service_role (`jeton`) ou aucun jeton (un job, postgres). */
async function alsServer(db, sql, params, { jeton = true } = {}) {
  await db.exec("begin");
  try {
    if (jeton) {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
      await db.exec("set local role service_role");
    }
    const res = await db.query(sql, params);
    const x = (await db.query("select txid_current_if_assigned() is not null as s")).rows[0].s;
    return { ok: true, rows: res.rows, schrieb: x };
  } catch (e) {
    return { ok: false, code: e.code || "?", message: String(e.message || e).split("\n")[0] };
  } finally {
    await db.exec("rollback");
  }
}

/** La porte RPC de l'écran, jouée dans PGlite comme `wer` (arguments nommés, comme supabase.rpc). */
const rpcAls = (db, wer) => async (name, args) => als(db, wer, async () => {
  const keys = Object.keys(args || {});
  const vals = keys.map((k) => (args[k] !== null && typeof args[k] === "object" ? JSON.stringify(args[k]) : args[k]));
  const sql = `select public."${name}"(${keys.map((k, i) => `${k} => $${i + 1}${typeof args[k] === "object" && args[k] !== null ? "::jsonb" : ""}`).join(", ")})::jsonb r`;
  return (await db.query(sql, vals)).rows[0].r;
});

describe("Q7b 650100 ① — le trou, reproduit sans la migration", () => {
  let db;
  beforeAll(async () => { db = await q7Welt({ ohne: [NEU] }); await schluesselAn(db); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("teamleiter (bureau, hors Leitung) écrit les trois mesures ; une semaine close lui est ouverte", async () => {
    const { a } = await montage(db);
    for (const [f, [sql, p]] of Object.entries(MESSUNGEN(a, 1))) {
      const r = await versuch(db, "teamleiter", sql, p);
      expect(r.ok, `${f} : ${r.message}`).toBe(true);
      expect(r.schrieb, f).toBe(true);
    }
  });
});

describe("Q7b 650100 ②–⑤ — fermé : le serveur ou la Leitung", () => {
  let db;
  let W;
  beforeAll(async () => { db = await q7Welt(); await schluesselAn(db); W = await montage(db); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("② matrice 18 comptes, arguments valides : master et chefin écrivent ; les 16 autres comptes : 42501, rien d'écrit", async () => {
    const fehler = [];
    let i = 100;
    for (const w of ALLE) {
      for (const [f, [sql, p]] of Object.entries(MESSUNGEN(W.a, i++))) {
        const r = await versuch(db, w, sql, p);
        if (LEITUNG.includes(w)) { if (!r.ok || !r.schrieb) fehler.push(`${f} · ${w} : ${r.ok ? "rien écrit" : r.code}`); }
        else if (r.ok || r.code !== "42501") fehler.push(`${f} · ${w} : ${r.ok ? "ok" : r.code}`);
      }
      const k = await versuch(db, w, `select public.zwilling_kette_woche_korrigieren($1::date, '{"1": 3}'::jsonb, 'Nachtrag')::text`, [W.a]);
      if (LEITUNG.includes(w)) { if (!k.ok) fehler.push(`korrigieren · ${w} : ${k.code}`); }
      else if (k.ok || k.code !== "42501") fehler.push(`korrigieren · ${w} : ${k.ok ? "ok" : k.code}`);
    }
    expect(fehler).toEqual([]);
  }, 300000);

  it("② le serveur écrit : jeton service_role, et un job sans jeton", async () => {
    for (const jeton of [true, false]) {
      for (const [f, [sql, p]] of Object.entries(MESSUNGEN(W.a, jeton ? 900 : 901))) {
        const r = await alsServer(db, sql, p, { jeton });
        expect(r.ok, `${f} (jeton ${jeton}) : ${r.message}`).toBe(true);
        expect(r.schrieb, f).toBe(true);
      }
    }
  });

  it("② la ligne écrite par le serveur porte « von » null ; par la Leitung, son uid", async () => {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
      await db.exec("set local role service_role");
      await db.query(`select public.zwilling_autonomie_melden($1, 'q7b-von-s', 'ausgefuehrt')`, [KAT]);
      await db.exec("reset role");
      expect((await db.query(`select von from public.zwilling_autonomie_beleg where ref = 'q7b-von-s'`)).rows[0].von).toBeNull();
    } finally { await db.exec("rollback"); }
    await rpcAls(db, "chefin")("zwilling_autonomie_melden", { p_katalog_id: KAT, p_ref: "q7b-von-c", p_ergebnis: "ausgefuehrt" });
    expect((await db.query(`select von::text v from public.zwilling_autonomie_beleg where ref = 'q7b-von-c'`)).rows[0].v).toBe(U.chefin);
  });

  it("② clé éteinte : 55000 pour la Leitung et pour le serveur (l'app d'hier) ; 42501 reste 42501 pour le bureau", async () => {
    await schluesselAn(db, false);
    try {
      for (const [f, [sql, p]] of Object.entries(MESSUNGEN(W.a, 950))) {
        expect((await versuch(db, "chefin", sql, p)).code, f).toBe("55000");
        expect((await alsServer(db, sql, p)).code, f).toBe("55000");
        expect((await versuch(db, "teamleiter", sql, p)).code, f).toBe("42501");
      }
    } finally { await schluesselAn(db, true); }
  });

  it("③ écrite une fois : zwilling_kette_woche_schreiben n'écrase jamais, même pour la Leitung", async () => {
    const chefin = rpcAls(db, "chefin");
    expect((await chefin("zwilling_kette_woche_schreiben", { p_montag: W.b, p_glieder: { 1: 10 } })).neu).toBe(1);
    expect((await chefin("zwilling_kette_woche_schreiben", { p_montag: W.b, p_glieder: { 1: 99 } })).neu).toBe(0);
    const z = (await db.query(`select stunden::text s, geschrieben_von::text v from public.zwilling_kette_woche where montag = $1 and glied = 1`, [W.b])).rows[0];
    expect(z).toEqual({ s: "10", v: U.chefin });
  });

  it("③ réécrire : seulement par zwilling_kette_woche_korrigieren, avec raison, et chaque changement laisse qui / quand / avant / après", async () => {
    const chefin = rpcAls(db, "chefin");
    await chefin("zwilling_kette_woche_schreiben", { p_montag: W.c, p_glieder: { 1: 10, 3: 4 } });
    // le bureau hors Leitung : refusé, rien ne change
    await expect(rpcAls(db, "teamleiter")("zwilling_kette_woche_korrigieren", { p_montag: W.c, p_glieder: { 1: 0 }, p_grund: "frisiert" }))
      .rejects.toMatchObject({ code: "42501" });
    // sans raison : refusé
    await expect(chefin("zwilling_kette_woche_korrigieren", { p_montag: W.c, p_glieder: { 1: 12 }, p_grund: " " })).rejects.toMatchObject({ code: "22023" });
    // la semaine en cours n'est pas close : refusée
    await expect(chefin("zwilling_kette_woche_korrigieren", { p_montag: (await db.query("select public.zwilling_montag_heute()::text m")).rows[0].m, p_glieder: { 1: 1 }, p_grund: "zu früh" }))
      .rejects.toMatchObject({ code: "22023" });
    const r = await chefin("zwilling_kette_woche_korrigieren", { p_montag: W.c, p_glieder: { 1: 12, 2: 5, 3: 4 }, p_grund: "Nachtrag aus der Zeiterfassung" });
    expect(r.geaendert).toBe(2);   // glied 3 : même valeur, aucune trace
    const zeilen = (await db.query(`select glied, stunden::text s, geschrieben_von::text v from public.zwilling_kette_woche where montag = $1 order by glied`, [W.c])).rows;
    expect(zeilen).toEqual([{ glied: 1, s: "12", v: U.chefin }, { glied: 2, s: "5", v: U.chefin }, { glied: 3, s: "4", v: U.chefin }]);
    const spur = (await db.query(`select glied, vorher::text vo, nachher::text na, von::text v, grund, am is not null hat_am
      from public.zwilling_kette_woche_verlauf where montag = $1 order by nr`, [W.c])).rows;
    expect(spur).toEqual([
      { glied: 1, vo: "10", na: "12", v: U.chefin, grund: "Nachtrag aus der Zeiterfassung", hat_am: true },
      { glied: 2, vo: null, na: "5", v: U.chefin, grund: "Nachtrag aus der Zeiterfassung", hat_am: true },
    ]);
    // le serveur corrige aussi : « von » null dans la trace
    await db.query(`select public.zwilling_kette_woche_korrigieren($1::date, '{"1": 11}'::jsonb, 'Job: Neuberechnung')`, [W.c]);
    expect((await db.query(`select vorher::text vo, nachher::text na, von from public.zwilling_kette_woche_verlauf where montag = $1 order by nr desc limit 1`, [W.c])).rows[0])
      .toEqual({ vo: "12", na: "11", von: null });
  });

  it("③ la trace : RLS, aucune policy, aucun droit direct pour anon ni authenticated ; classée", async () => {
    const t = (await db.query(`select c.relrowsecurity rls, (select count(*)::int from pg_policies where tablename = 'zwilling_kette_woche_verlauf') pol,
        has_table_privilege('authenticated', c.oid, 'select') a_sel, has_table_privilege('authenticated', c.oid, 'insert') a_ins,
        has_table_privilege('anon', c.oid, 'select') n_sel,
        (select klasse from public.tabellen_klassen where tabelle = 'zwilling_kette_woche_verlauf') klasse
      from pg_class c where c.oid = 'public.zwilling_kette_woche_verlauf'::regclass`)).rows[0];
    expect(t).toEqual({ rls: true, pol: 0, a_sel: false, a_ins: false, n_sel: false, klasse: "betrieb" });
    expect((await versuch(db, "chefin", "select count(*) from public.zwilling_kette_woche_verlauf")).code).toBe("42501");
    const g = (await db.query(`select has_function_privilege('authenticated', 'public.zwilling_messung_hand()', 'execute') a,
      has_function_privilege('anon', 'public.zwilling_kette_woche_korrigieren(date, jsonb, text)', 'execute') n`)).rows[0];
    expect(g).toEqual({ a: false, n: false });
  });

  it("④ le chemin normal : les portes de l'écran marchent pour la Leitung ; hors Leitung, le refus est avalé, le geste n'est jamais bloqué", async () => {
    const P = leitstandPorten(rpcAls(db, "master"));
    expect((await P.historieSchreiben(W.d, { 1: 8, 2: null })).neu).toBe(2);
    expect((await P.historieLesen()).zeilen.some((z) => z.montag === W.d && z.glied === 1)).toBe(true);
    expect((await P.autonomieMelden(KAT, "q7b-ecran", "korrigiert")).neu).toBe(true);
    expect(await eineHandMessen("abwesenheit", 1, "q7b-kette-ecran", 1, "erledigt", { rpc: rpcAls(db, "master"), an: () => true }))
      .toMatchObject({ gemessen: true, katalog_id: KAT });

    const D = leitstandPorten(rpcAls(db, "teamleiter"));
    expect(await D.historieSchreiben(W.d, { 3: 1 })).toEqual({ fehler: true, code: "42501" });
    expect(await D.autonomieMelden(KAT, "q7b-ecran-d", "ausgefuehrt")).toEqual({ fehler: true, code: "42501" });
    expect(await eineHandMessen("abwesenheit", 1, "q7b-kette-ecran-d", 1, "erledigt", { rpc: rpcAls(db, "teamleiter"), an: () => true })).toBeNull();
    // la lecture du Leitstand reste au bureau entier
    expect((await D.historieLesen()).fehler).toBeUndefined();
    const n = (await db.query(`select (select count(*)::int from public.zwilling_kette_woche where montag = $1 and glied = 3) k,
      (select count(*)::int from public.zwilling_autonomie_beleg where ref = 'q7b-ecran-d') a`, [W.d])).rows[0];
    expect(n).toEqual({ k: 0, a: 0 });
  });

  it("⑤ l'inverse rejoué : les trois écritures redeviennent ouvertes au bureau ; la trace reste, rien n'est effacé", async () => {
    const vorher = (await db.query("select count(*)::int n from public.zwilling_kette_woche_verlauf")).rows[0].n;
    const sql = fs.readFileSync(INVERSE, "utf8");
    expect(sql).not.toMatch(/\b(delete\s+from|truncate|drop\s+(table|schema|function))\b/i);
    await db.exec(sql);
    try {
      for (const [f, [s, p]] of Object.entries(MESSUNGEN(W.a, 990))) {
        const r = await versuch(db, "teamleiter", s, p);
        expect(r.ok, `${f} : ${r.message}`).toBe(true);
      }
      expect((await versuch(db, "chefin", `select public.zwilling_kette_woche_korrigieren($1::date, '{"1": 3}'::jsonb, 'Nachtrag')`, [W.a])).code).toBe("42501");
      expect((await db.query("select count(*)::int n from public.zwilling_kette_woche_verlauf")).rows[0].n).toBe(vorher);
    } finally {
      await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${NEU}`, "utf8")));
    }
    expect((await versuch(db, "teamleiter", ...MESSUNGEN(W.a, 991).zwilling_autonomie_melden)).code).toBe("42501");
  });
});
