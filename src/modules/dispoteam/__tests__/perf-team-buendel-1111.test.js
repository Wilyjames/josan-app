// ============================================================
//  11.11.2026 · M3.perf-team — BANC « ouverture Team ≤ 8 requêtes, mêmes données ».
//
//  Monde PGlite du boot-bank (toutes les migrations, RLS par compte), double
//  PostgREST (scripts/r33/boot-bank/pgrest.mjs). On rejoue les 25 requêtes que
//  l'ouverture de Team lance (relevé boot-bank, prod 32m, Dispo/Büro/GF) :
//  7 lectures app_state (passent telles quelles) + 18 lectures RPC.
//
//  ① COMPTE : avec l'interrupteur lesen:team_buendel allumé, ≤ 8 requêtes
//     partent (budget du poste). ROUGE sur le chemin de prod (interrupteur AUS,
//     ou BUENDEL_AUS=1) : 25.
//  ② MÊMES DONNÉES : la part de chaque appel dans la réponse groupée = la
//     réponse de la porte seule (statut, corps JSON), pour chaque profil.
//  ③ Les garde-fous du regroupeur (hors liste, arguments inconnus, refus du
//     serveur, RPC absente, un seul appel) et le contrat client ↔ migration.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { weltBauen, KONTEN } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest, fakeJwt } from "../../../../scripts/r33/boot-bank/pgrest.mjs";
import { teamBuendelFetch, buendelbar, PORTEN, BUENDEL_RPC, antwortFuer } from "../teamBuendel.js";
import { TEAM_LESER } from "../../../lib/frische.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const FAKE = "https://bank.supabase.co";
const ROT = !!process.env.BUENDEL_AUS;   // banc rouge : le chemin de prod (interrupteur éteint)
const PROFILE = { Dispo: "einsatzleiter", "Büro": "verwaltung", GF: "chefin" };

// Les 18 lectures RPC de l'ouverture (noms et arguments tels que les envoient les lecteurs de l'écran).
const RPC_OEFFNUNG = [
  ["alle_kanal_profil_lesen_schlank", {}],
  ["team_anforderungen_lesen", { p_mit_zurueckgezogenen: false }],
  ["team_eingaenge_lesen", { p_seit: null }],
  ["dispo_team_konten", undefined],
  ["team_namen_lesen", { p_quelle: "dispo_gruppe", p_gruppe: null }],
  ["dispo_gruppe_seit_lesen", { p_seit: null }],
  ["dispo_chat_angeheftet_lesen", {}],
  ["dispo_chat_termine_lesen", { p_faden: "dispo:gruppe" }],
  ["team_alle_zitate", { p_seit: null }],
  ["team_alle_geburtstage_heute", undefined],
  ["team_reaktionen_lesen", { p_schluessel: "team:alle" }],
  ["team_chat_merker_lesen", {}],
  ["team_chat_archiv_lesen", {}],
  ["dispo_dm_stumm_lesen", {}],
  ["dispo_chat_umfragen_lesen", { p_faden: "dispo:gruppe" }],
  ["team_bearbeitet_lesen", { p_quelle: "dispo_gruppe", p_gruppe: null }],
  ["team_gruppen_meine_schlank", {}],
  ["team_alle_lesen", { p_seit: null }],
];
// Les 7 lectures app_state du même relevé (GET de têtes, lectures eigen) : elles ne passent pas par le regroupeur.
const KV_OEFFNUNG = [
  ["GET", "/rest/v1/app_state?select=key,version&key=in.(state:chatindex,state:anschlaege,state:anschlag_lesungen,state:koordination)"],
  ["GET", "/rest/v1/app_state?select=key,version&key=in.(foto:d:x)"],
  ["GET", "/rest/v1/app_state?select=key,version&key=eq.plan:index"],
  ["POST", "/rest/v1/rpc/app_state_eigen_viele_lesen", { p_keys: ["state:chatindex"] }],
  ["GET", "/rest/v1/app_state?select=key,version&key=in.(chat:konv:b0)"],
  ["POST", "/rest/v1/rpc/app_state_eigen_lesen", { p_key: "app:stammdaten" }],
  ["GET", "/rest/v1/app_state?select=key,version&key=in.(chat:konv:a0)"],
];

let rest;
beforeAll(async () => {
  const { db } = await weltBauen({});
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
}, 600000);

/** Le réseau du banc : chaque appel compte une requête ; réponse du double PostgREST. */
function netz(konto) {
  const log = [];
  const f = async (u, o = {}) => {
    log.push(String(u).replace(FAKE, ""));
    const headers = { authorization: "Bearer " + fakeJwt(konto), "content-type": "application/json", ...(o.headers || {}) };
    let a;
    try { a = await rest.behandeln({ method: o.method || "GET", url: String(u), headers, body: o.body }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String((e && e.message) || e), code: (e && e.code) || "" }) }; }
    return new Response(a.status === 204 ? null : a.body, { status: a.status, headers: { "content-type": "application/json" } });
  };
  return { f, log };
}
const rpcAufruf = (name, args) => [FAKE + "/rest/v1/rpc/" + name, { method: "POST", headers: { "Content-Type": "application/json" }, body: args === undefined ? undefined : JSON.stringify(args) }];
const lesen = async (res) => { const t = await res.text(); let j; try { j = t ? JSON.parse(t) : null; } catch { j = t; } return { status: res.status, j }; };
// Le double rend les timestamptz des « returns table » en Date JS (ISO « …Z ») ; PostgREST et la RPC groupée en texte Postgres.
// Même instant = même donnée : on compare les instants, pas l'écriture.
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
// L'horloge du serveur (`jetzt` : now() de la lecture) change d'une lecture à l'autre : instant de la lecture, pas une donnée affichée.
const UHR = new Set(["jetzt", "stand", "server_jetzt", "serverZeit"]);   // dispo_gruppe_seit_lesen : `stand` = now() de la lecture (curseur de la suivante)
function norm(v, k = "") {
  if (UHR.has(k) && typeof v === "string" && ISO.test(v)) return "@jetzt";
  if (typeof v === "string" && ISO.test(v)) return "@" + new Date(v).toISOString();
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((x) => [x, norm(v[x], x)]));
  return v;
}
const teil = (r) => (r.status >= 400 ? { fehler: true, code: (r.j && r.j.code) || "", message: (r.j && r.j.message) || "" } : { daten: norm(r.j) });

async function oeffnen(konto, an) {
  const { f, log } = netz(konto);
  const g = teamBuendelFetch(f, { an: () => an });
  const kv = KV_OEFFNUNG.map(([m, p, b]) => g(FAKE + p, { method: m, headers: {}, body: b ? JSON.stringify(b) : undefined }));
  const rpc = RPC_OEFFNUNG.map(([n, a]) => g(...rpcAufruf(n, a)));
  const antworten = await Promise.all(rpc);
  await Promise.all(kv);
  return { log, antworten: await Promise.all(antworten.map(lesen)) };
}

describe("① ouverture Team : nombre de requêtes (budget ≤ 8)", () => {
  for (const [profil, rolle] of Object.entries(PROFILE)) {
    it(`${profil} (${rolle}) : ≤ 8 requêtes à l'ouverture${ROT ? " — ROUGE, interrupteur AUS" : ""}`, async () => {
      const konto = KONTEN.find((k) => k.rolle === rolle || k.drole === rolle);
      const { log } = await oeffnen(konto, !ROT);
      expect(log.length, "requêtes : " + log.join(" | ")).toBeLessThanOrEqual(8);
      expect(log.filter((u) => u.includes("/rpc/" + BUENDEL_RPC))).toHaveLength(1);
    }, 120000);
  }
});

describe("② mêmes données : part groupée = porte seule", () => {
  for (const [profil, rolle] of Object.entries(PROFILE)) {
    it(`${profil} (${rolle}) : les 18 réponses sont identiques (statut, données ou erreur)`, async () => {
      const konto = KONTEN.find((k) => k.rolle === rolle || k.drole === rolle);
      const { f } = netz(konto);
      const allein = [];
      for (const [n, a] of RPC_OEFFNUNG) allein.push(await lesen(await f(...rpcAufruf(n, a))));
      const { antworten } = await oeffnen(konto, true);
      const voll = allein.filter((r) => r.status < 400 && r.j != null && JSON.stringify(r.j).length > 2).length;
      expect(voll, "le monde du banc porte des données Team").toBeGreaterThanOrEqual(3);
      RPC_OEFFNUNG.forEach(([n], i) => {
        expect(teil(antworten[i]), n).toEqual(teil(allein[i]));
        if (allein[i].status < 400) expect(antworten[i].status, n).toBe(200);
      });
    }, 120000);
  }
});

describe("③ garde-fous du regroupeur", () => {
  const ok = (j) => new Response(JSON.stringify(j), { status: 200 });
  const sofort = (fn) => fn();
  it("interrupteur AUS : chaque appel part tel quel, rien n'est retenu", async () => {
    const log = []; const g = teamBuendelFetch(async (u) => { log.push(u); return ok(1); }, { an: () => false, uhr: sofort });
    await Promise.all([g(...rpcAufruf("team_alle_lesen", { p_seit: null })), g(...rpcAufruf("dispo_dm_stumm_lesen", {}))]);
    expect(log).toEqual([FAKE + "/rest/v1/rpc/team_alle_lesen", FAKE + "/rest/v1/rpc/dispo_dm_stumm_lesen"]);
  });
  it("hors liste, argument inconnu, argument requis absent, Prefer count, signal : pas regroupé", () => {
    expect(buendelbar(...rpcAufruf("team_alle_senden", { p_id: "x" }))).toBeNull();
    expect(buendelbar(...rpcAufruf("team_alle_lesen", { p_seit: null, p_x: 1 }))).toBeNull();
    expect(buendelbar(...rpcAufruf("team_namen_lesen", {}))).toBeNull();
    const [u, o] = rpcAufruf("team_alle_lesen", {});
    expect(buendelbar(u, { ...o, headers: { Prefer: "count=exact" } })).toBeNull();
    expect(buendelbar(u, { ...o, signal: {} })).toBeNull();
    expect(buendelbar(u, { ...o, method: "GET" })).toBeNull();
    expect(buendelbar(u, o)).toEqual({ basis: FAKE + "/rest/v1/rpc/", name: "team_alle_lesen", args: {} });
  });
  it("un seul appel dans la fenêtre : il part seul, sans détour", async () => {
    const log = []; const g = teamBuendelFetch(async (u) => { log.push(u); return ok([1]); }, { an: () => true, uhr: (fn) => setTimeout(fn, 0) });
    expect(await (await g(...rpcAufruf("team_alle_lesen", {}))).json()).toEqual([1]);
    expect(log).toEqual([FAKE + "/rest/v1/rpc/team_alle_lesen"]);
  });
  it("RPC groupée absente (404 PGRST202) : chaque appel repart seul, et plus de regroupement ensuite", async () => {
    const log = [];
    const f = async (u) => { log.push(u.replace(FAKE + "/rest/v1/rpc/", "")); return u.endsWith(BUENDEL_RPC) ? new Response(JSON.stringify({ code: "PGRST202", message: "Could not find the function" }), { status: 404 }) : ok(u.length); };
    const g = teamBuendelFetch(f, { an: () => true, uhr: (fn) => setTimeout(fn, 0) });
    const r = await Promise.all([g(...rpcAufruf("team_alle_lesen", {})), g(...rpcAufruf("dispo_dm_stumm_lesen", {}))]);
    expect(r.map((x) => x.status)).toEqual([200, 200]);
    expect(log).toEqual([BUENDEL_RPC, "team_alle_lesen", "dispo_dm_stumm_lesen"]);
    log.length = 0;
    await Promise.all([g(...rpcAufruf("team_alle_lesen", {})), g(...rpcAufruf("dispo_dm_stumm_lesen", {}))]);
    expect(log).toEqual(["team_alle_lesen", "dispo_dm_stumm_lesen"]);
  });
  it("requête groupée refusée (500, réseau) : chaque appel repart seul ; un refus d'UNE porte reste le sien", async () => {
    const log = []; let panne = true;
    const f = async (u, o) => {
      log.push(u.replace(FAKE + "/rest/v1/rpc/", ""));
      if (u.endsWith(BUENDEL_RPC)) { if (panne) throw new TypeError("Failed to fetch"); const n = JSON.parse(o.body).p_aufrufe.length; return ok([{ ok: false, code: "42501", message: "nicht berechtigt" }, ...Array(n - 1).fill({ ok: true, d: { a: 1 } })]); }
      return ok("seul");
    };
    const g = teamBuendelFetch(f, { an: () => true, uhr: (fn) => setTimeout(fn, 0) });
    const a = await Promise.all([g(...rpcAufruf("team_alle_lesen", {})), g(...rpcAufruf("dispo_dm_stumm_lesen", {}))]);
    expect(await Promise.all(a.map((x) => x.json()))).toEqual(["seul", "seul"]);
    expect(log).toEqual([BUENDEL_RPC, "team_alle_lesen", "dispo_dm_stumm_lesen"]);
    panne = false;
    const b = await Promise.all([g(...rpcAufruf("team_alle_lesen", {})), g(...rpcAufruf("dispo_dm_stumm_lesen", {}))]);
    expect(b[0].status).toBe(403);
    expect(await b[0].json()).toMatchObject({ code: "42501", message: "nicht berechtigt" });
    expect(await b[1].json()).toEqual({ a: 1 });
  });
  it("part nulle (jsonb null) : 200 et corps null, comme PostgREST", async () => {
    const r = antwortFuer({ ok: true, d: null });
    expect(r.status).toBe(200);
    expect(await r.json()).toBeNull();
  });
  it("contrat : PORTEN = la liste de la migration, et couvre les portes Team de frische.js", () => {
    const sql = fs.readFileSync(path.join(WURZEL, "supabase/migrations", fs.readdirSync(path.join(WURZEL, "supabase/migrations")).find((d) => /_team_buendel_lesen\.sql$/.test(d))), "utf8");
    const imSql = [...sql.matchAll(/if f = '([a-z_]+)' then/g)].map((m) => m[1]);
    expect([...imSql].sort()).toEqual(Object.keys(PORTEN).sort());
    expect(TEAM_LESER.filter((n) => !PORTEN[n])).toEqual([]);
    for (const n of Object.keys(PORTEN)) expect(n, "porte de lecture").toMatch(/_lesen$|_lesen_schlank$|_konten$|_zitate$|_heute$|_meine(_schlank)?$/);
  });
});
