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
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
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
function woche() {
  const b = { titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" })) }],
    mat: [] };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

//  LOT H (11.11.2026) — LE JOUR JOUÉ EST CELUI DU BANC, PAS CELUI DU POSTE. Les RPC jugent « passé à Berlin » par now() :
//  le 11.11 à 00:00, mardi 10.11 est devenu « passé » et « mardi refusé » a rougi (vert le 10.11 à 23:45, rouge 65 min
//  plus tard) ; et l'attendu de ② ne valait que `si heuteIso() < "2026-11-10"`. L'horloge (Date du client ET now() de
//  PGlite, qui la lit) est tenue au soir de l'envoi : toutes les assertions valent, tous les jours.
const JOUR_JOUE = new Date("2026-11-06T19:00:00.000Z");
const horloge = () => vi.useFakeTimers({ now: JOUR_JOUE, toFake: ["Date"] });
beforeEach(horloge);
afterEach(() => { vi.useRealTimers(); });

async function welt({ mitFix = true, zweimal = false } = {}) {
  vi.useRealTimers();   //  le décor se pose à l'heure vraie (les migrations datent par now()), le jeu à l'heure du banc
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
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  for (let d = 0; d < 7; d++) {
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, DATUM(d), `plan:${TAG}:b0:t${d}`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  }
  horloge();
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
    expect(heuteIso()).toBe("2026-11-06");   //  LOT H : le jour joué — l'attendu ci-dessous vaut donc toujours (il ne valait que « avant le 10.11 »)
    expect(erwartet).toEqual([0, 2, 4, 5, 6]);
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

describe("④ appel API direct : schicht_bestaetigen sur une Schicht cachée", () => {
  const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
  const zuweisung = async (db, d) => (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
    where s.source_key = $1`, [`plan:${TAG}:b0:t${d}`])).rows[0].id;
  const direkt = (db, d) => alsMa(db, async () => db.query("select public.schicht_bestaetigen($1) as r", [await zuweisung(db, d)]));
  it("SANS le fichier : mardi (ajouté après l'envoi) se confirme quand même — le défaut", async () => {
    const db = await welt({ mitFix: false });
    await setzeWa(db, ws);
    await direkt(db, 1);
    expect(await bestaetigtTage(db)).toEqual([1]);
  }, 120000);
  it("AVEC le fichier : mardi refusé (42501), lundi confirmé ; semaine non envoyée : refusé", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    await expect(direkt(db, 1)).rejects.toThrow(/noch nicht gesendet/);
    await direkt(db, 0);
    expect(await bestaetigtTage(db)).toEqual([0]);
    await setzeWa(db, {});
    await expect(direkt(db, 2)).rejects.toThrow(/noch nicht gesendet/);
  }, 120000);
  it("décision du coordinateur (06.11) : semaine JAMAIS envoyée → « pendeln » refusé aussi (ouvert après l'envoi : banc rpc-relecture)", async () => {
    const db = await welt();
    await setzeWa(db, {});
    await expect(alsMa(db, async () => db.query("select public.schicht_pendeln($1)", [await zuweisung(db, 3)]))).rejects.toThrow(/noch nicht gesendet/);
    expect((await db.query("select count(*)::int n from public.zuweisungen where status = 'pendeln'")).rows[0].n).toBe(0);
  }, 120000);
  it("cas mae : une clé « ohne: » dans state:wa, ou une liste dans state:wa_ohne, n'ouvre JAMAIS la confirmation", async () => {
    const db = await welt();
    await setzeWa(db, { [`ohne:${wKey(TAG, "Anna Muster")}`]: "" });
    await db.query(`insert into public.app_state (key, value) values ('state:wa_ohne', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify({ [wKey(TAG, "Anna Muster")]: "" })]);
    await expect(direkt(db, 0)).rejects.toThrow(/noch nicht gesendet/);
    const r = await alsMa(db, () => db.query("select public.woche_bestaetigen(2026, 46) as r"));
    expect(r.rows[0].r.bestaetigt_anzahl).toBe(0);
    for (let d = 0; d < 7; d++) {
      expect((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2) as ok", [`plan:${TAG}:b0:t${d}`, MA])).rows[0].ok).toBe(false);
    }
  }, 120000);
});
