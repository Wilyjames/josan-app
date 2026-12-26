// ============================================================
//  12.11.2026 · M2 — F1 + F2 DE BOUT EN BOUT (client → KV / RPC → refus →
//  phrase), un poste qui GARDE le drapeau local `v2:read_from` = "kv".
//  Serveur : 20261111429900 + 20261111429950 (branche
//  m2/zero-plansperre-reste-1111). DEUX MONDES, choisis par le dossier des
//  migrations (présence de 20261111429950) — jamais sauté :
//   · monde prod (sans 429950) : l'homme gesperrt passe au KV (interrupteur
//     client AUS : le drapeau local prime) ; sous l'interrupteur client EIN,
//     la même semaine part aux tables (une RPC) ; la requête de comptage de la
//     fiche (lecture seule) compte la semaine écrite au KV seul ;
//   · avec 429950, plan.sperre_serveur = "ein" :
//     ① client AUS, drapeau « kv », semaine absente des tables : le KV refuse
//        (42501 nicht_planbar), l'écran reçoit la phrase allemande, code
//        nicht_planbar, erneut: false, UN SEUL envoi, rien d'écrit ;
//     ② témoin : un homme planbar passe au KV ;
//     ③ client EIN : le drapeau local est ignoré, la semaine part aux tables,
//        la RPC refuse (nicht_planbar), même phrase, aucun envoi au KV ;
//     ④ serveur AUS : l'homme gesperrt passe au KV (la prod mot pour mot).
//  Harness : hotfix/frische-woche-pglite (w4/_pglite-rest.js), toutes les
//  migrations du dossier, read_from.planung = tables et
//  schreib_zeile.plan_week = ein (comme en production).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const MIG = "20261111429950_m2_plansperre_reste.sql";
const DA = fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG));
const SCHALTER = "planung:lokaler_flag_nur_ohne_team";
// La carte de production : planung = tables, la copie KV gardée par le serveur (schreib_zeile.plan_week = ein, 20261103170000).
const BASIS = { planung: "tables", "schreib_zeile.plan_week": "ein" };

// La requête de comptage de la fiche (docs/schalter/planung-lokaler-flag-nur-ohne-team.md), mot pour mot.
const ZAEHLUNG = `select count(*)::int as wochen_nur_kv, max(a.updated_at) as zuletzt
  from public.app_state a
 where a.key like 'plan:week:%'
   and a.updated_at >= now() - interval '14 days'
   and a.value ~ '^\\s*\\{'
   and jsonb_typeof(a.value::jsonb -> 'blocks') = 'array'
   and jsonb_array_length(a.value::jsonb -> 'blocks') > 0
   and not exists (select 1 from public.plan_wochen w
                    where w.tag = substr(a.key, 11) and w.deleted_at is null)`;

const PLANER = "00000000-0000-4000-8000-0000c1120002";
const U = (n) => `e0000000-0000-4000-8000-00000099${String(n).padStart(4, "0")}`;
const TYP = U(1);
const MA = { gesperrt: U(20), planbar: U(21) };
const NAME = { gesperrt: "Testperson Pkv gesperrt", planbar: "Testperson Pkv planbar" };
const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const NAECHSTE = plusTage(montagVon(berlinHeute()), 7);

let G, P, W, BF;
const lsMap = new Map();
const q = async (t, p) => (await G.db.query(t, p)).rows;
async function karte(o) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(o)]);
  BF._readFromFuerBank(o);   // la carte que le client a lue (backendFlag), la même que la base
}
const schreibRpc = () => G.protokoll.filter((x) => /^plan_woche_schreiben/.test(x.rpc || ""));
const kvSchreib = (tag) => G.protokoll.filter((x) => x.tabelle === "app_state" && x.key === "plan:week:" + tag && x.op && x.op !== "select");
const kvDa = async (tag) => (await q("select count(*)::int n from public.app_state where key = $1", ["plan:week:" + tag]))[0].n;
const zeilen = async (tag) => (await q(`select z.gemeldet_mitarbeiter_id::text ma from public.schicht_zeilen z
  join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and z.gemeldet_mitarbeiter_id is not null`, [tag])).map((r) => r.ma);
function woche(tag, wer) {
  const b = { ...W.emptyBlock(), titles: Array(7).fill("Baustelle Pkv") };
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 15:00", sid: `pkv-${tag}-${i}` }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? { funktion: "100 SI", gemeldet: NAME[wer], abgerechnet: "", auto: "", maId: MA[wer], abMaId: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag, monday: tag + "T00:00:00.000Z", blocks: [b] };
}

describe(`F1 + F2 · drapeau local « kv » de bout en bout (PGlite) [${DA ? "avec 429950" : "monde prod (sans 429950)"}]`, () => {
  beforeAll(async () => {
    G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
    G.db = new PGlite({ extensions: { pgcrypto } });
    await G.db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(G.db, f);
    await G.db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(G.db);
    await q("insert into auth.users (id, email) values ($1, 'planer@pkv.test')", [PLANER]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, 'planer@pkv.test', 'disposition', 'master')", [PLANER]);
    await G.db.exec("set session_replication_role = replica");
    await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
      values ($1, 'Prüfschein SI pkv', 'sonstiges', false, '{"100 SI"}', 'tSiPkv', '{"id":"tSiPkv","kategorie":"pruefung","voraussetzungFuerFunktionen":["100 SI"]}'::jsonb)`, [TYP]);
    for (const [k, tage] of [["gesperrt", -10], ["planbar", 300]]) {
      await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, '{\"100 SI\"}')", [MA[k], NAME[k]]);
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MA[k], TYP, tage]);
    }
    await G.db.exec("set session_replication_role = origin");
    G.sub = PLANER;
    lsMap.set("v2:read_from", "kv");   // LE POSTE QUI A GARDÉ LE DRAPEAU DE RECETTE
    vi.stubGlobal("localStorage", {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; },
    });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
    for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
    // la carte de la base AVANT l'app, comme en production : l'app la relit d'elle-même, et le seed dit encore planung = kv
    await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(DA ? { ...BASIS, "plan.sperre_serveur": "ein" } : BASIS)]);
    vi.resetModules();
    await import("../../supabase.js");
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    BF = await import("../../data/backendFlag.js");
    P = await import("../../data/repositories/planung.js");
    W = await import("../../lib/woche.js");
    await karte(DA ? { ...BASIS, "plan.sperre_serveur": "ein" } : { ...BASIS });
  }, 900000);
  afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); });

  if (!DA) {
    it("monde prod · client AUS : le drapeau local prime, l'homme gesperrt passe au KV, aucune RPC des tables ; la requête de la fiche la compte", async () => {
      expect((await q("select to_regprocedure('public.plan_sperre_zeile_pruefen(jsonb,jsonb)') is null weg"))[0].weg, "429950 absente").toBe(true);
      const tag = plusTage(NAECHSTE, 21);
      G.protokoll.length = 0;
      await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt"));
      expect(schreibRpc(), JSON.stringify(G.protokoll)).toHaveLength(0);
      expect(kvSchreib(tag).length).toBeGreaterThanOrEqual(1);
      expect(await kvDa(tag)).toBe(1);
      expect(await zeilen(tag)).toEqual([]);
      expect((await q(ZAEHLUNG))[0].wochen_nur_kv, "la semaine écrite au KV seul").toBeGreaterThanOrEqual(1);
    }, 120000);
    it("monde prod · client EIN : le drapeau local est ignoré, la semaine part aux tables (une RPC, acceptée)", async () => {
      await karte({ ...BASIS, [SCHALTER]: "ein" });
      const tag = plusTage(NAECHSTE, 28);
      G.protokoll.length = 0;
      await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt"));
      expect(schreibRpc(), JSON.stringify(G.protokoll)).toHaveLength(1);
      expect(schreibRpc()[0].status).toBe(200);
      expect(await zeilen(tag)).toEqual([MA.gesperrt]);
      await karte({ ...BASIS });
    }, 120000);
    return;
  }

  it("① client AUS, drapeau « kv », semaine absente des tables : le KV refuse, la phrase allemande arrive, erneut: false, un seul envoi, rien d'écrit", async () => {
    expect((await q("select public.plan_sperre_serveur_ein() e"))[0].e).toBe(true);
    expect(P.planungBackend()).toBe("kv");
    const tag = plusTage(NAECHSTE, 21);
    const meins = woche(tag, "gesperrt"); const vorher = JSON.stringify(meins);
    G.protokoll.length = 0;
    const e = await P.planungRepository.writeWeek(tag, meins).then(() => null, (x) => x);
    expect(e, "le serveur refuse").not.toBeNull();
    expect(e.code, JSON.stringify(G.protokoll.map((x) => [x.rpc || x.tabelle, x.op, x.status, x.fehler]))).toBe("nicht_planbar");
    expect(e.message).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(e.erneut).toBe(false);
    expect(P.istRechtRefus(e)).toBe(false);
    expect(kvSchreib(tag), JSON.stringify(G.protokoll)).toHaveLength(1);
    expect(kvSchreib(tag)[0].status).toBe(403);
    expect(G.protokoll.filter((x) => /^app_state_eigen/.test(x.rpc || "")), "pas de repli « part » qui effacerait le motif").toHaveLength(0);
    expect(schreibRpc()).toHaveLength(0);
    expect(await kvDa(tag), "rien d'écrit au KV").toBe(0);
    expect(JSON.stringify(meins), "la saisie de l'écran intacte").toBe(vorher);
    expect((await q(ZAEHLUNG))[0].wochen_nur_kv, "la requête de la fiche ne compte rien d'écrit").toBe(0);
  }, 120000);

  it("② témoin : un homme planbar passe au KV", async () => {
    const tag = plusTage(NAECHSTE, 28);
    await P.planungRepository.writeWeek(tag, woche(tag, "planbar"));
    expect(await kvDa(tag)).toBe(1);
    expect((await q(ZAEHLUNG))[0].wochen_nur_kv).toBe(1);
  }, 120000);

  it("③ client EIN : le drapeau local est ignoré, la semaine part aux tables, la RPC refuse avec la même phrase, aucun envoi au KV", async () => {
    await karte({ ...BASIS, "plan.sperre_serveur": "ein", [SCHALTER]: "ein" });
    expect(P.planungBackend()).toBe("tables");
    const tag = plusTage(NAECHSTE, 35);
    G.protokoll.length = 0;
    const e = await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt")).then(() => null, (x) => x);
    expect(e).not.toBeNull();
    expect(e.code).toBe("nicht_planbar");
    expect(e.message).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(schreibRpc(), JSON.stringify(G.protokoll)).toHaveLength(1);
    expect(kvSchreib(tag)).toHaveLength(0);
    expect(await zeilen(tag)).toEqual([]);
    expect(lsMap.get("v2:read_from"), "le drapeau local reste posé").toBe("kv");
    await karte({ ...BASIS, "plan.sperre_serveur": "ein" });
  }, 120000);

  it("④ serveur AUS (429950 posée, interrupteur retiré), client AUS : l'homme gesperrt passe au KV, comme en prod", async () => {
    await karte({ ...BASIS });
    expect((await q("select public.plan_sperre_serveur_ein() e"))[0].e).toBe(false);
    const tag = plusTage(NAECHSTE, 42);
    G.protokoll.length = 0;
    await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt"));
    expect(await kvDa(tag)).toBe(1);
    expect(schreibRpc()).toHaveLength(0);
    await karte({ ...BASIS, "plan.sperre_serveur": "ein" });
  }, 120000);
});
