// ============================================================
//  M2.s-maplan37 (13.11.2026) — TRAIN 38, audit « ba-16 (b) » : défense en profondeur.
//  Migration 20261113439999_m2_app_state_ma_schreiben_nur_regel.sql (numéro A.mig à venir).
//  Interrupteur : app_config.read_from["app_state.ma_schreiben_nur_regel"] = "ein" (AUS par défaut).
//
//  Avec l'interrupteur : pour une session MA, app_state_schreibbar(k) n'est vrai que si la clé a une
//  ligne app_state_ma_schreibregel (et qu'elle est lisible). La Dispo et le service_role : inchangés.
//  Sans l'interrupteur : RIEN ne change (le banc de constat ma-schreibt-buero-schluessel le garde).
//  ROUGE sans la migration (les cas « ein »), VERT avec. Chaque geste dans une transaction ANNULÉE.
//  DONNÉES INVENTÉES (« MA Eins »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const SCHALTER = "app_state.ma_schreiben_nur_regel";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
const version = async (k) => Number((await q("select version from public.app_state where key = $1", [k]))[0].version);

async function mitSchalter(fn) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'ein'))
                  on conflict (key) do update set value = public.app_config.value || excluded.value`, [SCHALTER]);
  try { return await fn(); } finally { await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]); }
}
/** Les verdicts de la policy (schreibbar) pour `rolle` sur `keys`. */
const urteile = (rolle, keys) => als(db, rolle, async () => {
  const o = {}; for (const k of keys) o[k] = (await q("select public.app_state_schreibbar($1) s", [k]))[0].s; return o;
});
/** Écriture MA par la TABLE (CAS du client), trg_15 désarmé pour les clés sans règle
 *  (unbekannt_sperren = false) : ne reste que la policy. "ok:<lignes>" ou le SQLSTATE. */
async function tischOhneTrg15(k) {
  await db.exec("begin");
  try {
    await db.exec("update public.app_state_ma_schalter set unbekannt_sperren = false");
    const v = await version(k);
    return await als(db, "ma", async () => {
      try { const r = await db.query("update public.app_state set value = '{\"neu\":2}', version = $2 + 1 where key = $1 and version = $2", [k, v]); return "ok:" + (r.affectedRows ?? 0); }
      catch (e) { return e.code; }
    });
  } finally { await db.exec("rollback"); }
}

// Clés lisibles par le MA SANS règle d'écriture MA (leseliste « offen ») ; une clé AVEC règle.
const OHNE_REGEL = ["state:abschluss", "plan:index"];
let MIT_REGEL = null;   // une clé AVEC règle ET lisible par le MA, choisie dans app_state_ma_schreibregel (beforeAll)
const DISPO_KEYS = ["state:abschluss", "plan:index", "state:material", "state:antraege", "state:fuhrpark", "state:koordination", "state:bareme"];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.profiles set mitarbeiter_id = 'ma-eins', name = 'MA Eins' where id = $1", [KONTEN.ma.sub]);
  await setzen("app:stammdaten", { firma: "J", mitarbeiter: [{ id: "ma-eins", name: "MA Eins" }] });
  for (const k of DISPO_KEYS) await setzen(k, { alt: 1 });
  const muster = (await q("select muster from public.app_state_ma_schreibregel where right(muster, 1) <> '*' order by muster")).map((r) => r.muster);
  for (const k of muster) {
    if ((await q("select 1 from public.app_state where key = $1", [k])).length === 0) await setzen(k, {});
    if ((await als(db, "ma", () => q("select public.app_state_lesbar($1) l", [k])))[0].l) { MIT_REGEL = k; break; }
  }
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("① la fonction neuve : fermée à anon et à authenticated", () => {
  it("anon → 42501 sur app_state_ma_schreib_urteil", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set role anon");
    let code;
    try { await q("select public.app_state_ma_schreib_urteil('state:abschluss')"); code = "ok"; } catch (e) { code = e.code; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(code).toBe("42501");
  });
  it("authenticated (session MA) → 42501 sur app_state_ma_schreib_urteil", async () => {
    const code = await als(db, "ma", async () => { try { await q("select public.app_state_ma_schreib_urteil('state:abschluss')"); return "ok"; } catch (e) { return e.code; } });
    expect(code).toBe("42501");
  });
});

describe("② session MA, interrupteur EIN : la policy ne s'ouvre plus qu'aux clés à règle", () => {
  it("une clé à règle lisible par le MA existe dans ce monde", () => { expect(MIT_REGEL, "aucune clé de app_state_ma_schreibregel lisible par le MA").toBeTruthy(); });
  it("AUS (aujourd'hui) : schreibbar vrai sur les clés lisibles sans règle (state:abschluss, plan:index) et sur la clé à règle", async () => {
    const u = await urteile("ma", [...OHNE_REGEL, MIT_REGEL]);
    expect(u).toEqual({ "state:abschluss": true, "plan:index": true, [MIT_REGEL]: true });
  });
  it("EIN : schreibbar FAUX sur les clés sans règle, VRAI sur la clé à règle", async () => {
    const u = await mitSchalter(() => urteile("ma", [...OHNE_REGEL, MIT_REGEL]));
    expect(u).toEqual({ "state:abschluss": false, "plan:index": false, [MIT_REGEL]: true });
  });
  it("trg_15 désarmé (unbekannt_sperren = false) : AUS → le MA écrit state:abschluss (1 ligne) ; EIN → 0 ligne", async () => {
    expect(await tischOhneTrg15("state:abschluss")).toBe("ok:1");
    expect(await mitSchalter(() => tischOhneTrg15("state:abschluss"))).toBe("ok:0");
  });
  it("trg_15 armé (prod) : AUS → 42501 (le déclencheur) ; EIN → 0 ligne (la policy) — le MA reste refusé", async () => {
    const tisch = () => als(db, "ma", async () => {
      await db.exec("begin");
      try { const v = (await q("select version from public.app_state where key = 'state:abschluss'"))[0].version;
        const r = await db.query("update public.app_state set value = '{\"neu\":2}', version = $1 + 1 where key = 'state:abschluss' and version = $1", [v]); return "ok:" + (r.affectedRows ?? 0); }
      catch (e) { return e.code; } finally { await db.exec("rollback"); }
    });
    expect(await tisch()).toBe("42501");
    expect(await mitSchalter(tisch)).toBe("ok:0");
  });
});

describe("③ la Dispo : aucun verdict ne change avec l'interrupteur", () => {
  for (const rolle of DROLES) {
    it(`${rolle} : schreibbar identique AUS et EIN sur ${DISPO_KEYS.length} clés`, async () => {
      const aus = await urteile(rolle, DISPO_KEYS);
      const ein = await mitSchalter(() => urteile(rolle, DISPO_KEYS));
      expect(ein).toEqual(aus);
    });
  }
});
