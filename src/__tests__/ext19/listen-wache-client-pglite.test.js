// ============================================================
//  EXT-19 · 28.10.2026 — 3.5.4 · LE CLIENT FACE À LA LISTEN-WACHE.
//  supabase.js réel + storage.js réel contre la porte PostgREST jouée dans
//  PGlite, toutes les migrations (trg_19_app_state_listen_wache + la geste
//  app_state_setzen_mit_entfernen, 20261030290000).
//  Inhaber-Entscheid 14:5xZ (Koordinator #20 6472256730, point 1), client :
//   ① pour CHAQUE clé gardée : une écriture entière qui perd une entrée est
//     refusée (schrumpfen_verboten) — rien en file, une seule tentative, les
//     lecteurs prévenus (neu laden) ; l'écriture suivante sans relecture est
//     une collision (n°428) ;
//   ② pour CHAQUE clé : le retrait ANNONCÉ (`sSet(…, { entfernen })` ou
//     `entfernenAnkuendigen`) part par la geste et retire exactement ces ids ;
//   ③ memUnsicher pour TOUTE clé : MEM servie hors ligne sous une autre
//     version garée n'emporte pas cette version vers une écriture entière ;
//   ④ hors ligne : le retrait annoncé attend en file AVEC ses ids et repart
//     par la geste ;
//   ⑤ les écrivains : lnRepository.entfernen, ersetzenMitLoeschGeste,
//     mitLoeschGeste/loeschGesteSchreiben (cascade : les entrées nées
//     entre-temps restent) ;
//   ⑥ diffAnwenden et LISTEN_FORMEN = la table du serveur.
//  Rouge sans le fix client (storage.js / supabase.js d'avant 3.5.4) : ①–⑤.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const ADMIN = "00000000-0000-4000-8000-0000e1190541";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const tot = () => { const p = { abortSignal() { return p; }, eq() { return p; }, neq() { return p; }, select() { return p; }, maybeSingle() { return p; }, in() { return p; },
  then(ok, nein) { return Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }).then(ok, nein); } }; return p; };

/** La forme de chaque clé gardée : une valeur portant ces ids. */
const eintrag = (i) => ({ txt: "e-" + i, st: "hochgeladen" });
const BAU = {
  "state:ln": (ids) => Object.fromEntries(ids.map((i) => [i, eintrag(i)])),
  "state:zeitbefunde": (ids) => Object.fromEntries(ids.map((i) => [i, eintrag(i)])),
  "state:dokumentregister": (ids) => ids.map((i) => ({ wurzel: i, ...eintrag(i) })),
  "state:dokumentregister_zeiger": (ids) => ids.map((i) => ({ id: i, wurzel: "w", ...eintrag(i) })),
  "state:akten": (ids) => ({ eintraege: ids.map((i) => ({ nummer: i, ...eintrag(i) })) }),
  "state:lnanfragen": (ids) => ids.map((i) => ({ id: i, ...eintrag(i) })),
  "state:antraege": (ids) => ids.map((i) => ({ id: i, ...eintrag(i) })),
  "state:sonstige_antraege": (ids) => ({ antraege: ids.filter((i) => i.startsWith("a")).map((i) => ({ id: i, ...eintrag(i) })),
    checkins: ids.filter((i) => i.startsWith("c")).map((i) => ({ id: i, ...eintrag(i) })) }),
};
const KEYS = Object.keys(BAU);
const IDS = (key) => (key === "state:sonstige_antraege" ? ["a1", "a2", "a3", "c1", "c2"] : ["e1", "e2", "e3", "e4", "e5"]);

let S, SB, R, LG;
const zeile = async (key) => { const r = await admin("select value, version from public.app_state where key = $1", [key]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const serverSetzen = (key, wert) => admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
const idsVon = (key, wert) => R.fehlendeEintraege(key, wert, BAU[key]([])).sort();
const ganz = () => G.protokoll.filter((p) => (p.tabelle === "app_state" && p.op !== "select") || p.rpc === "app_state_setzen_mit_entfernen" || p.rpc === "app_state_eigen_schreiben");

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'admin@ext19.test')", [ADMIN]);
  await roh("insert into public.profiles (id, email, role, drole, rolle) values ($1, 'admin@ext19.test', 'disposition', 'administrator', 'administrator')", [ADMIN]);
  for (const k of [...KEYS, "state:hinweise"])
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(k === "state:hinweise" ? {} : BAU[k]([]))]);
  G.sub = ADMIN;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  R = await import("../../lib/schrumpfRefus.js");
  LG = await import("../../lib/dokument/loeschGeste.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("EXT-19 · 3.5.4 · le client face à la Listen-Wache", () => {
  for (const key of KEYS) {
    it(`① ${key} : la perte non annoncée est refusée — ni file ni rejeu, neu laden ; la suite sans relecture est une collision`, async () => {
      const alle = IDS(key);
      await serverSetzen(key, BAU[key](alle));
      expect(idsVon(key, await S.sGet(key, null))).toEqual([...alle].sort());
      const gemeldet = [];
      const weg = R.aufSchrumpfRefus((k) => gemeldet.push(k));
      try {
        G.protokoll.length = 0;
        const e = await S.sSet(key, BAU[key](alle.slice(0, 3))).then(() => null, (x) => x);
        expect(e && R.istSchrumpfRefus(e), String(e && e.message)).toBe(true);
        expect(e.schrumpf).toBe(true);
        expect(gemeldet).toEqual([key]);
        expect(S.ausstehendeSchreibungen().map((x) => x.key || x)).not.toContain(key);
        await S.ausstandSenden();
        expect(ganz().length, "une seule tentative, aucun rejeu").toBe(1);
        expect(idsVon(key, (await zeile(key)).wert)).toEqual([...alle].sort());
        const e2 = await S.sSet(key, BAU[key]([...alle, alle[0] + "x"])).then(() => null, (x) => x);
        expect(e2 && e2.kollision, "n°428 : relire d'abord").toBe(true);
        // relu : l'écriture rouvre
        await S.sGet(key, null);
        await S.sSet(key, BAU[key]([...alle, alle[0] + "x"]));
        expect(idsVon(key, (await zeile(key)).wert)).toHaveLength(alle.length + 1);
      } finally { weg(); }
    });

    it(`② ${key} : le retrait annoncé part par la geste et retire exactement ces ids`, async () => {
      const alle = IDS(key);
      await serverSetzen(key, BAU[key](alle));
      await S.sGet(key, null);
      G.protokoll.length = 0;
      await S.sSet(key, BAU[key](alle.filter((i) => i !== alle[1])), { entfernen: [alle[1]], grund: "Bank ②" });
      expect(G.protokoll.some((p) => p.rpc === "app_state_setzen_mit_entfernen" && p.status === 200)).toBe(true);
      expect(idsVon(key, (await zeile(key)).wert)).toEqual(alle.filter((i) => i !== alle[1]).sort());
      // la version suit : une écriture ordinaire passe juste après
      await S.sSet(key, BAU[key](alle.filter((i) => i !== alle[1]).concat(alle[0] + "n")));
      // l'annonce sans argument (les setters de l'écran) : prise par le prochain sSet de la clé, puis consommée
      const jetzt = idsVon(key, (await zeile(key)).wert);
      R.entfernenAnkuendigen(key, [alle[2]]);
      await S.sSet(key, BAU[key](jetzt.filter((i) => i !== alle[2])));
      expect(idsVon(key, (await zeile(key)).wert)).toEqual(jetzt.filter((i) => i !== alle[2]));
      const e = await S.sSet(key, BAU[key](jetzt.filter((i) => i !== alle[2] && i !== alle[3]))).then(() => null, (x) => x);
      expect(e && R.istSchrumpfRefus(e), "l'annonce est consommée : la perte suivante est refusée").toBe(true);
      await S.sGet(key, null);
    });
  }

  it("② bis : une annonce ne couvre que SES ids — une autre perte dans la même écriture est refusée", async () => {
    const key = "state:antraege";
    await serverSetzen(key, BAU[key](["e1", "e2", "e3"]));
    await S.sGet(key, null);
    const e = await S.sSet(key, BAU[key](["e3"]), { entfernen: ["e1"] }).then(() => null, (x) => x);
    expect(e && R.istSchrumpfRefus(e)).toBe(true);
    expect(idsVon(key, (await zeile(key)).wert)).toEqual(["e1", "e2", "e3"]);
    await S.sGet(key, null);
  });

  for (const key of ["state:hinweise", "state:ln"]) {
    it(`③ memUnsicher (${key}) : MEM servie hors ligne sous une autre version garée → écriture entière = collision, rien au réseau`, async () => {
      const bau = key === "state:hinweise" ? (ids) => Object.fromEntries(ids.map((i) => [i, { t: i }])) : BAU[key];
      await serverSetzen(key, bau(["e1", "e2"]));
      await S.sGet(key, null);
      await S.sSet(key, bau(["e1", "e2", "e3"]));             // MEM = la valeur de l'onglet
      await serverSetzen(key, bau(["e1", "e2", "e3", "e4", "e5"]));   // un autre poste
      expect(Object.keys(await S.sGet(key, null))).toHaveLength(5);
      const echtFrom = SB.supabase.from;
      SB.supabase.from = (t) => (t === "app_state" ? tot() : echtFrom.call(SB.supabase, t));
      let gelesen;
      try { gelesen = await S.sGet(key, null); } finally { SB.supabase.from = echtFrom; }
      expect(Object.keys(gelesen), "repli hors ligne : la mémoire de l'onglet").toHaveLength(3);
      G.protokoll.length = 0;
      const e = await S.sSet(key, { ...gelesen, e9: { t: "neu" } }).then(() => null, (x) => x);
      expect(e && e.kollision, "MEM sous une autre version : collision").toBe(true);
      expect(ganz()).toEqual([]);
      expect(Object.keys((await zeile(key)).wert)).toHaveLength(5);
      // relu : la valeur du serveur, l'écriture rouvre
      const frisch = await S.sGet(key, null);
      expect(Object.keys(frisch)).toHaveLength(5);
      await S.sSet(key, { ...frisch, e9: { t: "neu" } });
      expect(Object.keys((await zeile(key)).wert)).toHaveLength(6);
      S.ausstandVerwerfen && S.ausstehendeSchreibungen().some((x) => (x.key || x) === key) && S.ausstandVerwerfen(key);
    });
  }

  it("③ bis : MEM de la MÊME version que la version garée reste sûre (une lecture tombée sans écriture d'autrui n'enferme pas l'onglet)", async () => {
    const key = "state:hinweise";
    await serverSetzen(key, { a: 1 });
    await S.sGet(key, null);
    await S.sSet(key, { a: 1, b: 2 });
    const echtFrom = SB.supabase.from;
    SB.supabase.from = (t) => (t === "app_state" ? tot() : echtFrom.call(SB.supabase, t));
    try { await S.sGet(key, null); } finally { SB.supabase.from = echtFrom; }
    await S.sSet(key, { a: 1, b: 2, c: 3 });
    expect((await zeile(key)).wert).toEqual({ a: 1, b: 2, c: 3 });
  });

  it("④ hors ligne : le retrait annoncé attend en file AVEC ses ids, puis repart par la geste", async () => {
    const key = "state:lnanfragen";
    await serverSetzen(key, BAU[key](["e1", "e2", "e3"]));
    await S.sGet(key, null);
    const echtRpc = SB.supabase.rpc;
    SB.supabase.rpc = (n, a) => (n === "app_state_setzen_mit_entfernen" ? tot() : echtRpc.call(SB.supabase, n, a));
    try {
      const e = await S.sSet(key, BAU[key](["e1", "e3"]), { entfernen: ["e2"] }).then(() => null, (x) => x);
      expect(e, String(e && e.message)).toBe(null);   // le tunnel : la saisie est gardée
    } finally { SB.supabase.rpc = echtRpc; }
    const roh = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}");
    const eint = Object.entries(roh).find(([k]) => k === key || k.endsWith(key));
    expect(eint && eint[1].entfernen && eint[1].entfernen.ids).toEqual(["e2"]);
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(G.protokoll.some((p) => p.rpc === "app_state_setzen_mit_entfernen" && p.status === 200), JSON.stringify(G.protokoll.slice(-4))).toBe(true);
    expect(idsVon(key, (await zeile(key)).wert)).toEqual(["e1", "e3"]);
    expect(S.ausstehendeSchreibungen().map((x) => x.key || x)).not.toContain(key);
  });

  it("⑤ lnRepository.entfernen : le retrait d'un LN déposé passe (annoncé), le reste de state:ln est intact", async () => {
    const { lnRepository } = await import("../../modules/ln/repository.js");
    const key = "state:ln";
    await serverSetzen(key, { "2026-10-26|0|1": { st: "hochgeladen" }, "2026-10-26|0|2": { st: "hochgeladen" }, "2026-10-26|0|3": { st: "geprueft" } });
    await S.sGet(key, null);
    const r = await lnRepository.entfernen({ key: "2026-10-26|0|2", grund: "Bank ⑤", akteur: "Bank" });
    expect(r && r.verweigert).toBeFalsy();
    expect(Object.keys((await zeile(key)).wert).sort()).toEqual(["2026-10-26|0|1", "2026-10-26|0|3"]);
  });

  it("⑤ aktenRepository.setzen (le registre ENTIER, domaine projekte) : le dossier retiré s'annonce et passe ; le reste intact", async () => {
    const { aktenRepository } = await import("../../modules/projekte/repository.js");
    const key = "state:akten";
    const A = (nrn) => ({ eintraege: nrn.map((n) => ({ nummer: n, schluessel: ["k-" + n], erstelltAm: "2026-10-01T00:00:00.000Z" })) });
    await serverSetzen(key, A(["AKTE-2026-0001", "AKTE-2026-0002", "AKTE-2026-0003"]));
    await S.sGet(key, null);
    await aktenRepository.setzen(A(["AKTE-2026-0001", "AKTE-2026-0003"]), { drole: "master", schreibRechte: {}, akteur: "Bank", grund: "Bank ⑤ Akte" });
    expect(idsVon(key, (await zeile(key)).wert)).toEqual(["AKTE-2026-0001", "AKTE-2026-0003"]);
  });

  it("⑤ Wiederherstellung (ersetzenMitLoeschGeste) : la valeur plus courte passe par la geste ; le serveur porte exactement la valeur", async () => {
    const key = "state:antraege";
    await serverSetzen(key, BAU[key](["e1", "e2", "e3", "e4"]));
    await S.sGet(key, null);
    const ziel = [{ id: "e2", txt: "wiederhergestellt" }, { id: "e7", txt: "aus dem Backup" }];
    await LG.ersetzenMitLoeschGeste(key, ziel);
    expect((await zeile(key)).wert).toEqual(ziel);
  });

  it("⑤ cascade (mitLoeschGeste) : retire ses entrées, rejoue ses changements sur la valeur relue, garde celles nées entre-temps", async () => {
    const key = "state:ln";
    const alt = { k1: { st: "a" }, k2: { st: "b" }, k3: { st: "c" } };
    const neu = { k1: { st: "a" }, k2: { st: "B" }, "k3-neu": { st: "c" } };   // k3 renuméroté, k2 changé
    const f = LG.mitLoeschGeste(alt, neu, key);
    expect(typeof f).toBe("function");
    expect(f[LG.LOESCH_IDS]).toEqual(["k3"]);
    expect(f(alt)).toEqual(neu);
    await serverSetzen(key, { ...alt, k9: { st: "née ailleurs" } });
    await S.sGet(key, null);
    await LG.loeschGesteSchreiben(key, f);
    expect((await zeile(key)).wert).toEqual({ k1: { st: "a" }, k2: { st: "B" }, k9: { st: "née ailleurs" }, "k3-neu": { st: "c" } });
    expect(LG.mitLoeschGeste(alt, { ...alt, k4: {} }, key)).toEqual({ ...alt, k4: {} });   // rien de retiré : la valeur telle quelle
  });

  it("⑥ diffAnwenden : listes, objet, parties de sonstige_antraege et champs hors parties", () => {
    const k = "state:sonstige_antraege";
    const alt = { antraege: [{ id: "a1", s: 1 }, { id: "a2", s: 1 }], checkins: [{ id: "c1" }], meta: { v: 1 }, alt: true };
    const neu = { antraege: [{ id: "a1", s: 2 }], checkins: [{ id: "c1" }, { id: "c2" }], meta: { v: 2 } };
    const frisch = { antraege: [{ id: "a1", s: 1 }, { id: "a2", s: 1 }, { id: "a9" }], checkins: [{ id: "c1" }, { id: "c8" }], meta: { v: 1 }, alt: true, x: 5 };
    expect(R.diffAnwenden(k, alt, neu, frisch)).toEqual({ antraege: [{ id: "a1", s: 2 }, { id: "a9" }], checkins: [{ id: "c1" }, { id: "c8" }, { id: "c2" }], meta: { v: 2 }, x: 5 });
    expect(R.fehlendeEintraege(k, alt, neu)).toEqual(["a2"]);
    expect(R.fehlendeEintraege("state:akten", { eintraege: [{ nummer: "A-1" }, { nummer: "A-2" }] }, { eintraege: [{ nummer: "A-2" }] })).toEqual(["A-1"]);
    expect(R.fehlendeEintraege("demo:state:ln", { a: 1, b: 2 }, { a: 1 })).toEqual(["b"]);
    expect(R.fehlendeEintraege("state:hinweise", { a: 1 }, {})).toEqual([]);   // clé non gardée
    expect(R.diffAnwenden("state:antraege", [{ id: "1" }, { id: "2" }], [{ id: "2", z: 1 }], [{ id: "1" }, { id: "2" }, { id: "3" }])).toEqual([{ id: "2", z: 1 }, { id: "3" }]);
  });

  it("⑥ LISTEN_FORMEN = la table app_state_listen_wache (20261030290000)", async () => {
    const rows = await admin("select grundschluessel, teil, pfad, form, id_feld from public.app_state_listen_wache where scharf order by grundschluessel, teil", []);
    const server = {};
    for (const r of rows) (server[r.grundschluessel] = server[r.grundschluessel] || []).push({ teil: r.teil, pfad: r.pfad, form: r.form, ...(r.form === "liste" ? { id: r.id_feld } : {}) });
    const client = Object.fromEntries(Object.entries(R.LISTEN_FORMEN).map(([k, fs]) => [k, [...fs].sort((a, b) => a.teil.localeCompare(b.teil))]));
    expect(client).toEqual(server);
  });
});
