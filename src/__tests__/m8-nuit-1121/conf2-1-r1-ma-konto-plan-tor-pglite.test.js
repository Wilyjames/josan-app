// ============================================================
//  M8.conf2 · nuit 21.11.2026 · CONF2-1, exigence R1 de M6 — SUR QUOI LA PORTE
//  DU PLAN JUGE QUAND C'EST UN COMPTE MITARBEITER QUI RÉPOND.
//
//  Monde : PGlite, TOUTES les migrations, droits de PRODUCTION, RLS par compte
//  (m2-s-droits/_welt.js). Carte comme en prod pour ce circuit : planung =
//  tables, mae:client an, copie `plan:week:<tag>` posée par le SERVEUR dans la
//  transaction de l'écriture (schreib_zeile.plan_week), parts du Mitarbeiter
//  (eigen_*). Deux appareils = deux graphes de modules, le VRAI client
//  (supabase.js, storage.js, planung.js, bestaetigung/repository.js) derrière
//  la porte PostgREST jouée en SQL (w4/_pglite-rest.js) :
//    · D : un compte Disposition (einsatzleiter), qui écrit le plan par
//      `planungRepository.writeWeek` — le vrai chemin, tables d'abord ;
//    · M : un compte MITARBEITER, sans aucun droit sur `plan_woche_lesen`.
//
//  CE QUE LE BANC ÉTABLIT (interrupteur bestaetigung:plan_tor_1121 EIN) :
//   ① la lecture des tables lui est refusée (`grund: kein_recht` — depuis
//     20261014170000 le refus est nommé, plus levé en 42501), la ligne
//     `plan:week:` lui est cachée, la porte juge sur SA PART de la copie KV
//     (`app_state_eigen_lesen`) — aux mêmes positions que le plan de la Dispo,
//     y compris quand un Kasten où il n'est pas le précède ;
//   ② la copie KV suit les tables DANS la transaction de l'écriture : aucun
//     aller-retour du poste Disposition ne la pose ;
//   (a) plan inchangé → sa réponse passe, le serveur la garde ;
//   (a′) rangée effacée au-dessus de lui → sa réponse, calculée sur l'ancienne
//     position, arrive sous la clé DU MOMENT ;
//   (b) sa case a changé après l'envoi → « Der Plan wurde geändert — bitte neu
//     ansehen », `state:conf2` inchangé au serveur ;
//   (c) plan frais illisible pour lui (lecture tombée, miroir présent ; part
//     absente) → le geste passe comme hier, jamais un refus à tort ;
//   (retard) la copie KV en retard sur les tables (repli kv:'client', copie du
//     poste Disposition pas arrivée) : la porte juge sur l'ancienne copie, le
//     geste passe comme hier — ni refus à tort, ni clé déplacée.
//  TÉMOINS, interrupteur AUS (l'app d'hier) : (a′) la réponse reste sous
//  l'ancienne clé, (b) elle est écrite sur une Schicht qui a changé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__r1Rest || (globalThis.__r1Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.setConfig({ testTimeout: 120000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.einsatzleiter, ANNA = KONTEN.ma, BERND = KONTEN.ma2;
const KARTE = { planung: "tables", "mae:client": "an", "schreib_zeile.plan_week": "ein", "plan:kopie_nur_eigene": "an",
  "plan:sicht_pro_zelle": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein",
  "eigen_zeile.state:conf2": "ein", "eigen_zeile.state:conf": "ein", "bestaetigung:erfassen_nach_conf2_1118": "an" };
const PLAN_GEAENDERT = "Der Plan wurde geändert — bitte neu ansehen";
let G, D, M;
const adapter = {};
const stoerung = { M: null, D: null };  // M : ce que la LECTURE de plan:week rend au poste M ; D : ce que l'ÉCRITURE de plan:week rend au poste D (null = le serveur)
const lsMaps = { D: new Map(), M: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const im = (g, fn) => ALS.run(g.name, fn);
const su = async (sql, p) => (await G.reihe(() => G.db.query(sql, p))).rows;
/** Une requête SQL sous l'identité du compte Mitarbeiter (claims + rôle authenticated), dans la file de la porte. */
const alsAnna = (sql, p) => G.reihe(async () => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ANNA.sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(sql, p)).rows; } finally { await G.db.exec("reset role"); }
});
const ruhe = () => new Promise((r) => setTimeout(r, 400));   // les lecteurs de fond du poste Disposition ont fini

// La semaine d'après la semaine prochaine : jamais « vorbei », quel que soit le jour où le banc tourne.
const pad = (n) => String(n).padStart(2, "0");
const MONTAG = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7) + 7); return d; })();
const tagLabel = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
const tagFuer = (n) => { const m = new Date(MONTAG.getTime() + n * 7 * 86400000); const s = new Date(m.getTime() + 6 * 86400000); return { tag: `${tagLabel(m)}-${tagLabel(s)}.${String(s.getFullYear()).slice(2)}`, monday: new Date(m.getFullYear(), m.getMonth(), m.getDate()).toISOString() }; };

async function geraetLaden(name, konto, akteur) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    const echt = win.__speicher;
    adapter[name] = name === "M"
      ? new Proxy(echt, { get: (t, p) => (p === "get" ? (key, ...r) => (stoerung.M && String(key).startsWith("plan:week:") ? stoerung.M(key) : t.get(key, ...r)) : t[p]) })
      : new Proxy(echt, { get: (t, p) => (p === "set" ? (key, ...r) => (stoerung.D && String(key).startsWith("plan:week:") ? stoerung.D(key) : t.set(key, ...r)) : t[p]) });
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const V = await import("../../lib/verlauf.js"); V.setVerlaufAkteur(akteur);
    const B = await import("../../data/backendFlag.js");
    const P = await import("../../data/repositories/planung.js");
    const W = await import("../../lib/woche.js");
    const L = await import("../../modules/bestaetigung/logic.js");
    const R = await import("../../modules/bestaetigung/repository.js");
    const T = await import("../../modules/bestaetigung/planTor.js");
    const SCH = await import("../../modules/bestaetigung/planTorSchalter.js");
    await P.planungRepository.listWeeks().catch(() => null);   // la carte read_from est lue (planung = tables)
    return { name, konto, S, V, B, P, W, L, R, T, SCH };
  });
}

beforeAll(async () => {
  G = (globalThis.__r1Rest = globalThis.__r1Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = await weltAufbauen({});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(KARTE)]);
  await G.db.exec("set session_replication_role = replica");
  await G.db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ mitarbeiter: [{ id: ANNA.maId, name: ANNA.name }, { id: BERND.maId, name: BERND.name }] })]);
  await G.db.exec("set session_replication_role = origin");
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "M" ? ANNA.sub : DISPO.sub), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  D = await geraetLaden("D", DISPO, { name: "Dispo Erfunden", rolle: "disposition", drole: "einsatzleiter" });
  M = await geraetLaden("M", ANNA, { name: ANNA.name, rolle: "mitarbeiter", drole: "mitarbeiter", maId: ANNA.maId });
});
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); });

// ------------------------------------------------------------
//  Le plan : un Kasten, le mercredi ; Bernd au-dessus, Anna en dessous (p1).
// ------------------------------------------------------------
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (k) => ({ perDay: Array(7).fill(null).map((_, i) => (i === 2 ? { ...leer(), funktion: "300 SAS", gemeldet: k.name, maId: k.maId } : leer())) });
function woche(n, uhrzeit, konten) {
  const b = D.W.emptyBlock();
  b.titles[2] = "ERFUNDEN-NORD"; b.days[2] = { ...b.days[2], uhrzeit, kunde: "Erfunden" };
  for (const k of konten) b.pers.push(zeile(k));
  return { ...tagFuer(n), blocks: [b] };
}
/** La Disposition enregistre : le vrai chemin (tables, puis la copie KV). Rend ce que SON poste a envoyé. */
async function dispoSchreibt(w) {
  const von = G.protokoll.length;
  await im(D, async () => { await D.P.planungRepository.readWeek(w.tag); await D.P.planungRepository.writeWeek(w.tag, w); });
  return G.protokoll.slice(von);
}
/** Le Mitarbeiter ouvre sa semaine et touche « Bestätigen » : le geste tel que son écran le calcule. */
async function gesteVonAnna(tag) {
  return im(M, async () => {
    const w = await M.P.planungRepository.readWeek(tag);
    const e = M.W.weekEinsaetze(w).find((x) => x.name === ANNA.name);
    return { tag, name: ANNA.name, maId: ANNA.maId, schichtKey: M.L.sKey(e), snap: M.L.schnappschuss(e, w.monday),
      alleSchichten: M.L.alleSchichtenVon(w, ANNA.name, ANNA.maId), status: "bestaetigt", quelle: "app" };
  });
}
const antwortet = (geste, tor = true) => im(M, async () => { M.SCH.planTorSetzen(tor); try { return await M.R.bestaetigungRepository.antwort(geste); } finally { M.SCH.planTorSetzen(null); } });
/** Ce que le SERVEUR garde pour Anna dans state:conf2 (lu sans RLS). */
async function serverConf2(tag) {
  const r = await su("select value from public.app_state where key = 'state:conf2'");
  const v = r[0] ? (typeof r[0].value === "string" ? JSON.parse(r[0].value) : r[0].value) : {};
  const k = Object.keys(v || {}).find((x) => x.toLowerCase() === `${tag}_${ANNA.name}`.toLowerCase());
  return Object.fromEntries(Object.entries((k && v[k].schichten) || {}).map(([s, e]) => [s, e && e.st]));
}
const rohConf2 = async () => JSON.stringify((await su("select value from public.app_state where key = 'state:conf2'")).map((r) => r.value));

describe("CONF2-1 · R1 — compte Mitarbeiter, planung = tables : sur quoi la porte juge", () => {
  it("① tables refusées (kein_recht), ligne cachée : la porte juge sur SA part de la copie KV, aux positions du plan", async () => {
    const w = woche(0, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const key = "plan:week:" + w.tag;
    // Le serveur, interrogé sous l'identité du compte Mitarbeiter (RLS active).
    const tabellen = (await alsAnna("select public.plan_woche_lesen($1) r", [w.tag]))[0].r;
    expect({ woche: tabellen.woche, grund: tabellen.grund }).toEqual({ woche: null, grund: "kein_recht" });   // depuis 20261014170000 : le refus de droit est NOMMÉ, plus levé en 42501
    expect((await alsAnna("select count(*)::int n from public.app_state where key = $1", [key]))[0].n).toBe(0);   // la ligne lui est cachée
    const teil = (await alsAnna("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
    const zeile = (await su("select version from public.app_state where key = $1", [key]))[0];
    expect(teil && teil.value).toBeTruthy();
    expect(Number(teil.version)).toBe(Number(zeile.version));        // sa part est taillée dans la ligne DU MOMENT
    // La porte, sur le poste du Mitarbeiter : ce qu'elle lit, et ce que son poste a demandé pour cela.
    await ruhe();
    const von = G.protokoll.length;
    const gelesen = await im(M, () => M.T.planWocheLesen(w.tag));
    const p = G.protokoll.slice(von);
    expect(p.filter((x) => x.status !== 200)).toEqual([]);
    expect(p.filter((x) => x.tabelle === "app_state" && x.key === key && x.zeilen > 0)).toEqual([]);
    expect(p.some((x) => /^app_state_eigen/.test(x.rpc || ""))).toBe(true);
    const anna = M.W.weekEinsaetze(gelesen).filter((e) => e.name === ANNA.name).map((e) => M.L.sKey(e));
    const beiDispo = D.W.weekEinsaetze(w).filter((e) => e.name === ANNA.name).map((e) => D.L.sKey(e));
    expect(anna).toEqual(beiDispo);
    expect(anna).toEqual(["b0:t2:p1"]);
  });

  it("①b un Kasten où il n'est pas le précède : sa part garde les positions du plan de la Disposition", async () => {
    const vorn = D.W.emptyBlock();
    vorn.titles[2] = "ERFUNDEN-SUED"; vorn.days[2] = { ...vorn.days[2], uhrzeit: "06:00-14:00", kunde: "Erfunden" };
    vorn.pers.push(zeile(BERND));
    const w = woche(10, "07:00-15:00", [BERND, ANNA]);
    w.blocks.unshift(vorn);
    await dispoSchreibt(w);
    const gelesen = await im(M, () => M.T.planWocheLesen(w.tag));
    expect(M.W.weekEinsaetze(gelesen).filter((e) => e.name === ANNA.name).map((e) => M.L.sKey(e))).toEqual(["b1:t2:p1"]);
    expect(D.W.weekEinsaetze(w).filter((e) => e.name === ANNA.name).map((e) => D.L.sKey(e))).toEqual(["b1:t2:p1"]);
    await antwortet(await gesteVonAnna(w.tag));
    expect(await serverConf2(w.tag)).toEqual({ "b1:t2:p1": "bestaetigt" });
  });

  it("② la copie KV suit les tables dans la transaction du serveur : le poste Disposition n'écrit pas plan:week", async () => {
    const w = woche(1, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const p = await dispoSchreibt(woche(1, "09:00-17:00", [BERND, ANNA]));
    expect(p.filter((x) => /^plan_woche_schreiben/.test(x.rpc || "")).map((x) => [x.rpc, x.status])).toEqual([["plan_woche_schreiben_zeile", 200]]);
    expect(p.filter((x) => x.tabelle === "app_state" && x.op !== "select" && String(x.key).startsWith("plan:week:"))).toEqual([]);
    const gelesen = await im(M, () => M.T.planWocheLesen(w.tag));
    expect(M.W.weekEinsaetze(gelesen).find((e) => e.name === ANNA.name).von).toBe("09:00");
  });
});

describe("CONF2-1 · R1 — la réponse du Mitarbeiter, interrupteur EIN", () => {
  it("(a) plan inchangé : sa réponse passe, le serveur la garde", async () => {
    const w = woche(2, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    await antwortet(await gesteVonAnna(w.tag));
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });
  });

  it("(a′) rangée effacée au-dessus après l'envoi : la réponse arrive sous la clé DU MOMENT", async () => {
    const w = woche(3, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    expect(geste.schichtKey).toBe("b0:t2:p1");
    await im(D, () => D.R.bestaetigungRepository.zeileEntfernt(w.tag, 0, 0, "Bernd fällt aus"));
    await dispoSchreibt(woche(3, "07:00-15:00", [ANNA]));
    await antwortet(geste);
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p0": "bestaetigt" });
  });

  it("(b) sa case a changé après l'envoi : refus, rien d'écrit dans state:conf2", async () => {
    const w = woche(4, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    await dispoSchreibt(woche(4, "19:00-03:00", [BERND, ANNA]));
    const davor = await rohConf2();
    await expect(antwortet(geste)).rejects.toThrow(PLAN_GEAENDERT);
    expect(await rohConf2()).toBe(davor);
    expect(await serverConf2(w.tag)).toEqual({});
  });

  it("copie KV EN RETARD sur les tables (repli kv:client, copie du poste Disposition pas arrivée) : la porte juge sur l'ancienne copie — le geste passe comme hier, sans refus", async () => {
    const w = woche(9, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    const key = "plan:week:" + w.tag;
    // Le serveur ne pose plus la copie lui-même (interrupteur coupé au serveur : réponse kv:'client') et celle du poste tombe.
    await su("update public.app_config set value = value - 'schreib_zeile.plan_week' where key = 'read_from'");
    stoerung.D = () => Promise.reject(new TypeError("Failed to fetch"));
    try { await dispoSchreibt(woche(9, "19:00-03:00", [BERND, ANNA])); }
    finally { await ruhe(); stoerung.D = null; await su("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "schreib_zeile.plan_week": "ein" })]); }
    expect((await su("select count(*)::int n from public.schichten where roh::text like '%19:00-03:00%'"))[0].n).toBeGreaterThan(0);   // les tables ont le plan neuf
    expect(String((await su("select value from public.app_state where key = $1", [key]))[0].value)).toContain("07:00-15:00");          // la copie KV, l'ancien
    await antwortet(geste);
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });   // l'app d'hier : ni refus à tort, ni clé déplacée
  });

  it("(c) lecture du plan TOMBÉE, miroir présent : le geste passe comme hier, sans refus", async () => {
    const w = woche(5, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);                       // son miroir tient la semaine d'avant
    await dispoSchreibt(woche(5, "19:00-03:00", [BERND, ANNA]));   // (le plan a même changé : la porte ne le sait pas)
    stoerung.M = () => Promise.reject(new TypeError("Failed to fetch"));
    try { await antwortet(geste); } finally { stoerung.M = null; }
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });
  });

  it("(c) part de la copie KV ABSENTE pour lui : le geste passe comme hier, sans refus", async () => {
    const w = woche(6, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    stoerung.M = () => Promise.resolve(null);
    try { await antwortet(geste); } finally { stoerung.M = null; }
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });
  });
});

describe("CONF2-1 · R1 — témoins, interrupteur AUS (l'app d'hier)", () => {
  it("(a′) AUS : la réponse reste sous l'ancienne clé — la Schicht d'Anna (p0) n'est pas confirmée", async () => {
    const w = woche(7, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    await im(D, () => D.R.bestaetigungRepository.zeileEntfernt(w.tag, 0, 0, "Bernd fällt aus"));
    await dispoSchreibt(woche(7, "07:00-15:00", [ANNA]));
    await antwortet(geste, false);
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });
  });

  it("(b) AUS : la réponse est écrite sur une Schicht qui a changé, sans refus", async () => {
    const w = woche(8, "07:00-15:00", [BERND, ANNA]);
    await dispoSchreibt(w);
    const geste = await gesteVonAnna(w.tag);
    await dispoSchreibt(woche(8, "19:00-03:00", [BERND, ANNA]));
    await antwortet(geste, false);
    expect(await serverConf2(w.tag)).toEqual({ "b0:t2:p1": "bestaetigt" });
  });
});
