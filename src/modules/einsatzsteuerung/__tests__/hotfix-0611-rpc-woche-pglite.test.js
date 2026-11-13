// ============================================================
//  06.11.2026 · HOTFIX SCHICHT — LE SERVEUR NE CONFIRME PLUS CE QUE LE
//  MITARBEITER NE VOIT PAS (migration 20261106150600).
//
//  « Wochenplan bestätigen » écrit le KV et, en écriture double, appelle
//  woche_bestaetigen : la RPC confirmait toutes les Zuweisungen offen/pendeln
//  de la semaine ISO, y compris une semaine jamais envoyée et une Schicht
//  ajoutée après l'envoi.
//
//  ① PARITÉ : sur la même matrice, le juge SQL schicht_bestaetigbar_fuer_ma
//    rend exactement ce que rend le client (`schichtFreigegeben && zelleBestaetigbar`).
//  ② RPC : sans le fichier, elle confirme les Schichten cachées (ROUGE) ;
//    avec, seulement les visibles.
//  ③ Rejouable ×2 ; search_path fixé ; aucun EXECUTE client sur le juge ;
//    aucun DELETE.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { schichtFreigegeben, zelleBestaetigbar } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";
import { heuteIso } from "../../../lib/dates.js";

const DATEI = "20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql";
const SQL = fs.readFileSync(path.join(MIG, DATEI), "utf8");
const MA = "00000000-0000-4000-8000-00000000a001";
const KONTO = "00000000-0000-4000-8000-00000000a0a1";
const NAME = "Anna  Muster";   //  double espace : la clé passe par namensSchluessel
const BAU = "00000000-0000-4000-8000-00000000b001";

//  KW 46 (09.11–15.11.2026), monday tel que la base le porte (UTC).
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const DATUM = (d) => `2026-11-${String(9 + d).padStart(2, "0")}`;
const ENVOI = "2026-11-06T18:00:00.000Z";

//  La semaine : Anna lundi→dimanche ; stand.am : mardi APRÈS l'envoi (ajoutée),
//  mercredi AVANT, jeudi APRÈS (et sera « passé » selon le jour joué).
const STAND = { 1: "2026-11-07T09:00:00.000Z", 2: "2026-11-05T09:00:00.000Z", 3: "2026-11-07T10:00:00.000Z" };
//  Un calendrier = une semaine de jeu. KW46 (ci-dessus) pour ① ② ③ (leurs « heute » sont donnés
//  ou calculés). ④ appelle les RPC, qui jugent avec now() : une semaine FIGÉE y devient « passée »
//  avec le temps, et la règle « jour passé = confirmable » (20261106150600 ②) rend alors le mardi
//  confirmable — le banc rougissait le 11.11 sans que le serveur ait changé. ④ joue donc une semaine
//  FUTURE, même forme : envoi le vendredi d'avant à 18:00Z, mardi et jeudi datés APRÈS, mercredi AVANT.
const K46 = { TAG, MONTAG, DATUM, ENVOI, STAND, JAHR: 2026, KW: 46 };
function kalenderZukunft(heute = new Date()) {
  const z = (n) => String(n).padStart(2, "0");
  const t = new Date(Date.UTC(heute.getUTCFullYear(), heute.getUTCMonth(), heute.getUTCDate() + 14));
  const mo = new Date(t); mo.setUTCDate(t.getUTCDate() + ((8 - t.getUTCDay()) % 7));   // le lundi qui suit (≥ J+14)
  const tag = (k) => { const x = new Date(mo); x.setUTCDate(mo.getUTCDate() + k); return x; };
  const iso = (x) => x.toISOString().slice(0, 10);
  const so = tag(6);
  const TAGZ = `${z(mo.getUTCDate())}.${z(mo.getUTCMonth() + 1)}-${z(so.getUTCDate())}.${z(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`;
  const ENV = new Date(tag(-3)); ENV.setUTCHours(18);
  const um = (h) => new Date(ENV.getTime() + h * 3600e3).toISOString();
  const jt = new Date(Date.UTC(mo.getUTCFullYear(), mo.getUTCMonth(), mo.getUTCDate() + 3));   // jeudi : année / semaine ISO
  const j1 = new Date(Date.UTC(jt.getUTCFullYear(), 0, 1));
  return { TAG: TAGZ, MONTAG: `${iso(tag(-1))}T23:00:00.000Z`, DATUM: (d) => iso(tag(d)), ENVOI: ENV.toISOString(),
    STAND: { 1: um(15), 2: um(-33), 3: um(16) }, JAHR: jt.getUTCFullYear(), KW: Math.ceil(((jt - j1) / 864e5 + 1) / 7) };
}
function woche(K = K46) {
  const { TAG, MONTAG, STAND } = K;
  const b = { titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" })) }],
    mat: [] };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

async function welt({ mitFix = true, zweimal = false, K = K46 } = {}) {
  const { TAG, DATUM } = K;
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, NAME]);
  await db.query("insert into auth.users (id, email) values ($1, 'anna@hotfix.test')", [KONTO]);
  await db.query("insert into public.profiles (id, email, role) values ($1, 'anna@hotfix.test', 'mitarbeiter')", [KONTO]);
  await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche(K)))]);
  for (let d = 0; d < 7; d++) {
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, DATUM(d), `plan:${TAG}:b0:t${d}`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  }
  return db;
}
const setzeWa = (db, ws) => db.query(`insert into public.app_state (key, value) values ('state:wa', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(ws)]);
async function alsMa(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const bestaetigtTage = async (db) => (await db.query(`select extract(isodow from s.datum)::int - 1 as d
  from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where z.status = 'bestaetigt' order by 1`)).rows.map((r) => r.d);

//  Le client, pour une case : confirmable ssi envoyée ET visible.
const jsBestaetigbar = (w, d, ws, heute) =>
  schichtFreigegeben({ tag: w.tag, monday: w.monday, name: NAME, waState: ws, heute })
  && zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: NAME, waState: ws, heute });

describe("① parité : le juge SQL rend ce que rend le client", () => {
  let db;
  beforeAll(async () => { db = await welt(); }, 120000);
  //  La semaine relue comme le client la relit (unpack de la forme stockée).
  const W = unpackWeek(packWeek(woche()));
  const FAELLE = [
    ["jamais envoyée", {}],
    ["envoyée à Anna", { [wKey(TAG, "Anna Muster")]: ENVOI }],
    ["envoyée à un autre", { [wKey(TAG, "Bernd Beispiel")]: ENVOI }],
    ["envoyée une autre semaine", { [wKey("02.11-08.11.26", "Anna Muster")]: ENVOI }],
    ["envoi APRÈS toutes les dates", { [wKey(TAG, "anna muster")]: "2026-11-08T00:00:00.000Z" }],
    ["envoi EXACTEMENT à l'heure du stand de mercredi (égalité = visible)", { [wKey(TAG, "Anna Muster")]: STAND[2] }],
    ["clé « ohne: » du lot voisin seule", { [`ohne:${wKey(TAG, "Anna Muster")}`]: "b0:t1:p0" }],
  ];
  for (const [nom, ws] of FAELLE) {
    for (const heute of ["2026-11-06", "2026-11-12"]) {
      it(`${nom} · heute ${heute} : 7 jours identiques`, async () => {
        await setzeWa(db, ws);
        const sql = [], js = [];
        for (let d = 0; d < 7; d++) {
          sql.push((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, $3::date) as ok",
            [`plan:${TAG}:b0:t${d}`, MA, heute])).rows[0].ok);
          js.push(jsBestaetigbar(W, d, ws, heute));
        }
        expect(sql).toEqual(js);
      });
    }
  }
  it("le cas qui compte : envoyée, la Schicht ajoutée après (mardi) et jeudi sont refusées, le reste passe", async () => {
    await setzeWa(db, { [wKey(TAG, "Anna Muster")]: ENVOI });
    const r = [];
    for (let d = 0; d < 7; d++) r.push((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, '2026-11-06'::date) as ok",
      [`plan:${TAG}:b0:t${d}`, MA])).rows[0].ok);
    expect(r).toEqual([true, false, true, false, true, true, true]);
  });
  it("l'envoi lu dans la TABLE wochenplan_versand vaut l'envoi du KV", async () => {
    await setzeWa(db, {});
    await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1, $2, 'anna muster', $3)",
      [TAG, MA, ENVOI]);
    const ok = (await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, '2026-11-06'::date) as ok", [`plan:${TAG}:b0:t0`, MA])).rows[0].ok;
    expect(ok).toBe(true);
  });
  it("sans source_key, ou une clé illisible : non", async () => {
    for (const k of [null, "", "plan:x", `plan:${TAG}:b0:t9`]) {
      expect((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2) as ok", [k, MA])).rows[0].ok, String(k)).toBe(false);
    }
  });
});

describe("② la RPC woche_bestaetigen ne confirme que le visible", () => {
  //  Jour de jeu : avant la semaine (06.11) — tout est à venir.
  const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
  it("SANS le fichier (code d'avant) : elle confirme aussi les Schichten cachées — le défaut", async () => {
    const db = await welt({ mitFix: false });
    await setzeWa(db, ws);
    await alsMa(db, () => db.query("select public.woche_bestaetigen(2026, 46)"));
    expect(await bestaetigtTage(db), "les 7, mardi et jeudi compris").toEqual([0, 1, 2, 3, 4, 5, 6]);
  }, 120000);
  it("AVEC le fichier, joué deux fois : seulement les 5 visibles ; semaine non envoyée : aucune", async () => {
    const db = await welt({ zweimal: true });
    await setzeWa(db, {});
    const leer = await alsMa(db, () => db.query("select public.woche_bestaetigen(2026, 46) as r"));
    expect(leer.rows[0].r.bestaetigt_anzahl).toBe(0);
    expect(await bestaetigtTage(db)).toEqual([]);
    await setzeWa(db, ws);
    const r = await alsMa(db, () => db.query("select public.woche_bestaetigen(2026, 46) as r"));
    //  L'attendu est celui du CLIENT au jour réel (heuteIso) : le 06.11, KW 46
    //  est à venir → lundi, mercredi, vendredi, samedi, dimanche (5).
    const W = unpackWeek(packWeek(woche()));
    const erwartet = [0, 1, 2, 3, 4, 5, 6].filter((d) => jsBestaetigbar(W, d, ws, heuteIso()));
    if (heuteIso() < "2026-11-10") expect(erwartet).toEqual([0, 2, 4, 5, 6]);
    expect(r.rows[0].r.bestaetigt_anzahl).toBe(erwartet.length);
    expect(await bestaetigtTage(db)).toEqual(erwartet);
  }, 120000);
});

describe("③ la forme du fichier", () => {
  it("search_path fixé sur les six fonctions ; aucun DELETE ; le juge n'a pas d'EXECUTE client", () => {
    //  relecture 06.11 : + schicht_sicht_fuer_ma, schicht_antwort_richter, trg_zuweisung_status_richter
    expect((SQL.match(/security definer set search_path = public, pg_temp/g) || []).length).toBe(6);
    for (const f of ["schicht_sicht_fuer_ma(text, uuid, date)", "schicht_antwort_richter(text, uuid, public.zuweisung_status)"])
      expect(SQL, f).toContain(`revoke all on function public.${f} from public, anon, authenticated;`);
    expect(SQL).not.toMatch(/^\s*delete\s/im);
    expect(SQL).toMatch(/revoke all on function public\.schicht_bestaetigbar_fuer_ma\(text, uuid, date\) from public, anon, authenticated;/);
    expect(SQL).toMatch(/grant execute on function public\.woche_bestaetigen\(int, int, text\) to authenticated, service_role;/);
    //  grants de rpc_schicht_antwort remis à l'identique (interne : service_role seul)
    expect(SQL).toMatch(/revoke execute on function public\.rpc_schicht_antwort\(uuid, public\.zuweisung_status, text, text, text\) from public;\ngrant execute on function public\.rpc_schicht_antwort\(uuid, public\.zuweisung_status, text, text, text\) to service_role;/);
  });
  it("rpc_schicht_antwort est l'originale plus UN appel, après le gate d'idempotence", () => {
    const alt = fs.readFileSync(path.join(MIG, "20260717100001_p2_bestaetigung_rpcs.sql"), "utf8");
    const koerper = (s) => s.slice(s.indexOf("create or replace function public.rpc_schicht_antwort("))
      .split("end $$;")[0].replace(/\s*--[^\n]*/g, "").replace(/\s+/g, " ");
    //  relecture 06.11 (R-m5) : le juge APRÈS le gate d'idempotence, juste avant l'application.
    const block = /perform public\.schicht_antwort_richter\([^;]*;/;
    const neu = koerper(SQL);
    expect(neu).toMatch(block);
    expect(neu.indexOf("schicht_antwort_richter")).toBeGreaterThan(neu.indexOf("bereits_verarbeitet"));
    expect(neu.replace(block, "").replace(/\s+/g, " ")).toBe(koerper(alt).replace(/\s+/g, " "));
  });
  it("la RPC est l'originale plus UNE condition", () => {
    const alt = fs.readFileSync(path.join(MIG, "20260717100001_p2_bestaetigung_rpcs.sql"), "utf8");
    const koerper = (s) => s.slice(s.indexOf("create or replace function public.woche_bestaetigen"))
      .split("end $$;")[0].replace(/\s*--[^\n]*/g, "").replace(/\s+/g, " ");
    const neu = koerper(SQL).replace(" and public.schicht_bestaetigbar_fuer_ma(s.source_key, v_ma)", "");
    expect(neu).toBe(koerper(alt));
  });
});

describe("④bis la règle voulue du 06.11 : un jour PASSÉ est confirmable, même ajouté après l'envoi (KW46, dates données)", () => {
  let db;
  beforeAll(async () => { db = await welt(); }, 120000);
  const ok = async (d, heute) => (await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, $3::date) as ok",
    [`plan:${TAG}:b0:t${d}`, MA, heute])).rows[0].ok;
  it("le 06.11 (semaine à venir) : mardi et jeudi, datés après l'envoi, refusés ; lundi confirmable", async () => {
    await setzeWa(db, { [wKey(TAG, "Anna Muster")]: ENVOI });
    expect([await ok(0, "2026-11-06"), await ok(1, "2026-11-06"), await ok(3, "2026-11-06")]).toEqual([true, false, false]);
  });
  it("le 11.11 : mardi 10.11 PASSÉ → confirmable (c'est ce qui a rougi le ④ figé) ; jeudi 12.11 à venir → refusé", async () => {
    await setzeWa(db, { [wKey(TAG, "Anna Muster")]: ENVOI });
    expect([await ok(1, "2026-11-11"), await ok(3, "2026-11-11")]).toEqual([true, false]);
  });
  it("semaine jamais envoyée : refusée même passée (la règle du jour passé ne vaut qu'après un envoi)", async () => {
    await setzeWa(db, {});
    expect(await ok(1, "2026-11-20")).toBe(false);
  });
});

//  ④ joué à DEUX dates de construction (aujourd'hui et +14 j, horloge simulée pour le calendrier) :
//  la semaine reste future pour le serveur (now()), le verdict ne doit pas dépendre du jour du banc.
describe.each([0, 14])("④ appel API direct : schicht_bestaetigen sur une Schicht cachée (calendrier construit à J+%i)", (plus) => {
  const K = kalenderZukunft(new Date(Date.now() + plus * 864e5));   // une semaine FUTURE : les RPC jugent avec now()
  const { TAG, ENVOI } = K;
  it("la semaine de jeu est bien à venir (sinon ce bloc ne prouverait rien)", () => {
    expect(K.DATUM(0) > new Date().toISOString().slice(0, 10)).toBe(true);
    expect(K.STAND[1] > ENVOI && K.STAND[3] > ENVOI && K.STAND[2] < ENVOI).toBe(true);
  });
  const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
  const zuweisung = async (db, d) => (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
    where s.source_key = $1`, [`plan:${TAG}:b0:t${d}`])).rows[0].id;
  const direkt = (db, d) => alsMa(db, async () => db.query("select public.schicht_bestaetigen($1) as r", [await zuweisung(db, d)]));
  it("SANS le fichier : mardi (ajouté après l'envoi) se confirme quand même — le défaut", async () => {
    const db = await welt({ mitFix: false, K });
    await setzeWa(db, ws);
    await direkt(db, 1);
    expect(await bestaetigtTage(db)).toEqual([1]);
  }, 120000);
  it("AVEC le fichier : mardi refusé (42501), lundi confirmé ; semaine non envoyée : refusé", async () => {
    const db = await welt({ K });
    await setzeWa(db, ws);
    // A.mig 11.11 (20261111430000) : passé son jour, mardi n'est « ok » que par l'exception du jour passé ;
    // le refus en tout temps vit derrière read_from["schicht:nach_versand_streng"] = "an" (AUS = la règle du 06.11).
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"schicht:nach_versand_streng":"an"}')
      on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await expect(direkt(db, 1)).rejects.toThrow(/noch nicht gesendet|nach dem Versand hinzugefügt/);
    await expect(direkt(db, 1)).rejects.toMatchObject({ code: "42501" });
    await direkt(db, 0);
    expect(await bestaetigtTage(db)).toEqual([0]);
    await setzeWa(db, {});
    await expect(direkt(db, 2)).rejects.toThrow(/noch nicht gesendet/);
  }, 120000);
  it("décision du coordinateur (06.11) : semaine JAMAIS envoyée → « pendeln » refusé aussi (ouvert après l'envoi : banc rpc-relecture)", async () => {
    const db = await welt({ K });
    await setzeWa(db, {});
    await expect(alsMa(db, async () => db.query("select public.schicht_pendeln($1)", [await zuweisung(db, 3)]))).rejects.toThrow(/noch nicht gesendet/);
    expect((await db.query("select count(*)::int n from public.zuweisungen where status = 'pendeln'")).rows[0].n).toBe(0);
  }, 120000);
  it("cas mae : une clé « ohne: » dans state:wa, ou une liste dans state:wa_ohne, n'ouvre JAMAIS la confirmation", async () => {
    const db = await welt({ K });
    await setzeWa(db, { [`ohne:${wKey(TAG, "Anna Muster")}`]: "" });
    await db.query(`insert into public.app_state (key, value) values ('state:wa_ohne', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify({ [wKey(TAG, "Anna Muster")]: "" })]);
    await expect(direkt(db, 0)).rejects.toThrow(/noch nicht gesendet/);
    const r = await alsMa(db, () => db.query(`select public.woche_bestaetigen(${K.JAHR}, ${K.KW}) as r`));
    expect(r.rows[0].r.bestaetigt_anzahl).toBe(0);
    for (let d = 0; d < 7; d++) {
      expect((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2) as ok", [`plan:${TAG}:b0:t${d}`, MA])).rows[0].ok).toBe(false);
    }
  }, 120000);
});
