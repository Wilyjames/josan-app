// ============================================================
//  DROITS-FUITES B1 (06.11.2026) — BANC DE NON-RÉGRESSION DU CHEMIN
//  Schicht → Bestätigen, EXIGÉ PAR LE COORDINATEUR AVANT LE RENDU.
//
//  En prod (semaine du 06.11), 79 Schichten sur 83 sont confirmées : ce chemin
//  marche, et il doit encore marcher avec 20261106120000. Le banc joue le
//  CLIENT RÉEL (supabase.js, lib/storage.js, la porte kvEigen, les commandes
//  bestaetigung/befehle.js `schichtBestaetigen` et `wocheBestaetigen`) contre la
//  porte PostgREST jouée dans PGlite (w4/_pglite-rest.js), toutes migrations.
//  Une semaine À VENIR (lundi > aujourd'hui) : seule l'heure d'envoi
//  (state:wa) la déverrouille. Anna = MA et Sakra du Block 0, jour 1 ; Bert =
//  MA du même Block, même jour (deux Schichten : « Alle 2 bestätigen ») ;
//  Carl = un autre chantier (aucun compte ici).
//   ① state:wa : sa clé arrive → la semaine envoyée est confirmable ;
//   ② conf, conf2, durchfuehrung : le statut de SES Schichten ;
//   ③ le Sakra reçoit ist, conf2 et durchfuehrung de SON équipe (même bloc,
//     même jour), et rien d'un autre chantier ;
//   ④ le client connaît les clés projetées (kvEigen) : jamais VIDES en silence ;
//   ⑤ deux MA : l'écriture de l'une laisse l'autre — et Carl — intacts ;
//   ⑥ les gestes : confirmer une Schicht, « Alle N bestätigen », refuser avec
//     motif — verts, et le refus sans motif reste refusé.
//  DF_ROT=1 : la base SANS 20261106120000 (pour mesurer le chemin d'avant).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import process from "node:process";
import { baseAufbauen, setzen, U } from "../w4/_ma-schreiben.js";
import { EIGEN_SCHLUESSEL } from "../../lib/kvEigen.js";
import { isoWeek } from "../../lib/dates.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__dfBstRest || (globalThis.__dfBstRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__dfBstRest || (globalThis.__dfBstRest = await import("../w4/_pglite-rest.js"));
// Les cloches ne sont pas l'objet du banc : elles répondent, sans écrire.
vi.mock("../../modules/notifications/repository.js", async (orig) => ({
  ...(await orig()),
  notificationsRepository: new Proxy({}, { get: () => async (x) => x }),
  schichtGlockenErledigen: async () => null, schichtenGlockenErledigen: async () => null,
}));

const ROT = process.env.DF_ROT === "1";
const B1 = "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql";

// La semaine qui vient : le lundi d'après (toujours > aujourd'hui).
const heute = new Date(); heute.setUTCHours(0, 0, 0, 0);
const MONTAG = new Date(heute.getTime() + ((8 - (heute.getUTCDay() || 7)) % 7 || 7) * 86400000);
const TAG = "KW" + isoWeek(MONTAG);
const z = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const WOCHE = { tag: TAG, monday: MONTAG.toISOString(), blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "A", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("SAKRA", "Anna Arndt", "anna-a"), z("SAKRA", "Anna Arndt", "anna-a"), leer(), leer(), leer(), leer()],
        [leer(), z("100", "Bert Brandt", "bert-b"), z("100", "Bert Brandt", "bert-b"), leer(), leer(), leer(), leer()]] },
  { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
    p: [[leer(), z("100", "Carl Cohn", "carl-c"), leer(), leer(), leer(), leer(), leer()]] }] };
const K = (n) => `${TAG}_${n}`;
const START = {
  "state:wa": { [K("anna arndt")]: "2026-11-05T09:00:00Z", [K("bert brandt")]: "2026-11-05T09:00:00Z", [K("carl cohn")]: "2026-11-05T09:00:00Z" },
  "state:conf": { [K("carl cohn")]: "2026-11-05T10:00:00Z" },
  "state:conf2": { [K("carl cohn")]: { ts: 1, schichten: { "b1:t1:p0": { st: "bestaetigt" } } } },
  "state:durchfuehrung": { [K("anna arndt")]: { ts: 1, schichten: { "b0:t1:p0": { st: "geplant" } } },
    [K("bert brandt")]: { ts: 1, schichten: { "b0:t1:p1": { st: "geplant" }, "b0:t2:p1": { st: "geplant" } } },
    [K("carl cohn")]: { ts: 1, schichten: { "b1:t1:p0": { st: "geplant" } } } },
  "state:ist": { [`${TAG}_0_1_0`]: { von: "07:00", bis: "15:00", st: "offen", maId: "anna-a" },
    [`${TAG}_0_1_1`]: { von: "07:00", bis: "16:00", st: "offen", maId: "bert-b" },
    [`${TAG}_1_1_0`]: { von: "06:00", bis: "18:00", st: "offen", maId: "carl-c", notiz: "carl" } },
};

let db;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const server = async (key) => JSON.parse((await admin("select value from public.app_state where key = $1", [key]))[0].value);

const lsMaps = new Map();
async function geraet(wer) {
  vi.resetModules();
  G.sub = U[wer];
  if (!lsMaps.has(wer)) lsMaps.set(wer, new Map());
  const ls = lsMaps.get(wer);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur({ name: wer === "anna" ? "Anna Arndt" : "Bert Brandt", drole: "mitarbeiter" });
  const B = await import("../../modules/bestaetigung/befehle.js");
  const L = await import("../../modules/bestaetigung/logic.js");
  const P = await import("../../modules/einsatzsteuerung/planSenden.js");
  const W = await import("../../lib/woche.js");
  return { S, B, L, P, W, week: W.unpackWeek(WOCHE) };
}
/** Ce que l'écran de la MA lit, par le magasin réel. */
async function sicht(D) {
  const out = {};
  for (const k of ["state:wa", "state:conf", "state:conf2", "state:durchfuehrung", "state:ist"]) out[k] = await D.S.sGet(k, {});
  return out;
}

beforeAll(async () => {
  for (const k of ["warn", "log", "info", "error"]) vi.spyOn(console, k).mockImplementation(() => {});
  db = await baseAufbauen({ ohne: ROT ? [B1] : [] });
  G.db = db;
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" },
    { id: "carl-c", name: "Carl Cohn", email: "carl@test", tel: "3" }] });
  await setzen(db, `plan:week:${TAG}`, WOCHE);
  await setzen(db, "plan:index", [TAG]);
  for (const [k, v] of Object.entries(START)) await setzen(db, k, v);
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (db) await db.close(); });

describe("B1 · Bestätigen — ce que l'écran de la MA reçoit", () => {
  it("④ le client connaît les sept clés projetées (sinon elles arrivent vides, sans erreur)", () => {
    for (const k of ["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"]) {
      expect(EIGEN_SCHLUESSEL, k).toContain(k);
    }
  });
  it("① state:wa : sa clé d'envoi arrive — la semaine à venir est confirmable ; celle de Carl non", async () => {
    const D = await geraet("bert");
    const v = await sicht(D);
    expect(v["state:wa"][K("bert brandt")], "l'heure d'envoi").toBe(START["state:wa"][K("bert brandt")]);
    expect(D.P.schichtFreigegeben({ tag: TAG, monday: WOCHE.monday, name: "Bert Brandt", waState: v["state:wa"] })).toBe(true);
    expect(Object.keys(v["state:wa"]).some((k) => /carl/.test(k)), "rien de Carl").toBe(ROT);
    // contre-épreuve : sans son heure d'envoi, la semaine à venir resterait fermée
    expect(D.P.schichtFreigegeben({ tag: TAG, monday: WOCHE.monday, name: "Bert Brandt", waState: {} })).toBe(false);
  }, 120000);
  it("② conf, conf2, durchfuehrung : le statut de SES Schichten (rien de Carl)", async () => {
    const D = await geraet("bert");
    const v = await sicht(D);
    expect(v["state:durchfuehrung"][K("bert brandt")]).toEqual(START["state:durchfuehrung"][K("bert brandt")]);
    const map = D.L.wochenStatus(D.week, v["state:conf"], v["state:conf2"]);
    const seine = D.W.weekEinsaetze(D.week).filter((e) => e.name === "Bert Brandt");
    expect(seine.length).toBe(2);
    for (const e of seine) expect(map.get(e.id), e.id).toBeTruthy();
    if (!ROT) for (const k of ["state:conf", "state:conf2", "state:durchfuehrung", "state:ist"]) expect(JSON.stringify(v[k]), k).not.toMatch(/carl/i);
  }, 120000);
  it("③ le Sakra (Anna) reçoit ist, conf2 et durchfuehrung de son équipe — Bert, même bloc, même jour — et pas Carl", async () => {
    // Bert confirme d'abord, pour que conf2 porte quelque chose de lui
    const Db = await geraet("bert");
    await sicht(Db);
    const e1 = Db.W.weekEinsaetze(Db.week).find((e) => e.name === "Bert Brandt" && e.tag === 1);
    await Db.B.schichtBestaetigen({ week: Db.week, einsatz: e1, name: "Bert Brandt", status: "bestaetigt" });
    await ruhe();
    const D = await geraet("anna");
    const v = await sicht(D);
    expect(v["state:ist"][`${TAG}_0_1_1`], "ist de Bert").toMatchObject({ von: "07:00", maId: "bert-b" });
    expect(v["state:durchfuehrung"][K("bert brandt")]?.schichten?.["b0:t1:p1"], "durchfuehrung de Bert").toEqual({ st: "geplant" });
    expect(v["state:conf2"][K("bert brandt")]?.schichten?.["b0:t1:p1"]?.st, "conf2 de Bert").toBe("bestaetigt");
    if (!ROT) {
      expect(v["state:ist"][`${TAG}_1_1_0`], "pas l'ist de Carl").toBeUndefined();
      for (const k of ["state:conf2", "state:durchfuehrung", "state:ist", "state:wa"]) expect(JSON.stringify(v[k]), k).not.toMatch(/carl/i);
      // le jour 2 de Bert n'est pas celui du Sakra du jour 1… mais Anna est aussi Sakra du jour 2 : il y est
      expect(v["state:durchfuehrung"][K("bert brandt")]?.schichten?.["b0:t2:p1"]).toEqual({ st: "geplant" });
    }
  }, 180000);
});

describe("B1 · Bestätigen — les gestes, et personne n'efface personne", () => {
  it("⑥ confirmer UNE Schicht (1 clic) : écrit ; ⑤ Bert et Carl intacts", async () => {
    const vorher = await server("state:conf2");
    const D = await geraet("anna");
    await sicht(D);
    const e = D.W.weekEinsaetze(D.week).find((x) => x.name === "Anna Arndt" && x.tag === 1);
    G.protokoll.length = 0;
    await D.B.schichtBestaetigen({ week: D.week, einsatz: e, name: "Anna Arndt", status: "bestaetigt" });
    await ruhe();
    const conf2Antworten = G.protokoll.filter((x) => String(x.key || "").endsWith("state:conf2"));
    expect(conf2Antworten.filter((x) => x.status >= 400), JSON.stringify(conf2Antworten)).toEqual([]);
    if (!ROT) expect(conf2Antworten.some((x) => x.rpc === "app_state_eigen_schreiben"), "l'écriture passe par sa part").toBe(true);
    const nach = await server("state:conf2");
    expect(nach[K("anna arndt")]?.schichten?.[`b0:t1:p0`]?.st).toBe("bestaetigt");
    expect(nach[K("bert brandt")], "Bert intact").toEqual(vorher[K("bert brandt")]);
    expect(nach[K("carl cohn")], "Carl intact").toEqual(START["state:conf2"][K("carl cohn")]);
  }, 180000);
  it("⑥ refuser avec motif : écrit ; sans motif : refusé ; ⑤ les autres intacts", async () => {
    const D = await geraet("anna");
    await sicht(D);
    const e = D.W.weekEinsaetze(D.week).find((x) => x.name === "Anna Arndt" && x.tag === 2);
    await expect(D.B.schichtBestaetigen({ week: D.week, einsatz: e, name: "Anna Arndt", status: "abgelehnt" })).rejects.toThrow();
    const vorher = await server("state:conf2");
    await D.B.schichtBestaetigen({ week: D.week, einsatz: e, name: "Anna Arndt", status: "abgelehnt", grund: "Arzttermin" });
    await ruhe();
    const nach = await server("state:conf2");
    expect(nach[K("anna arndt")]?.schichten?.[`b0:t2:p0`]).toMatchObject({ st: "abgelehnt", grund: "Arzttermin" });
    expect(nach[K("anna arndt")]?.schichten?.[`b0:t1:p0`]?.st, "sa confirmation d'avant").toBe("bestaetigt");
    expect(nach[K("bert brandt")]).toEqual(vorher[K("bert brandt")]);
    expect(nach[K("carl cohn")]).toEqual(START["state:conf2"][K("carl cohn")]);
  }, 180000);
  it("⑥ « Alle N bestätigen » (Bert, ses Schichten restantes) : toutes vertes ; ⑤ Anna et Carl intacts", async () => {
    const vorher = await server("state:conf2");
    const D = await geraet("bert");
    const v = await sicht(D);
    const map = D.L.wochenStatus(D.week, v["state:conf"], v["state:conf2"]);
    const faellige = D.L.faelligeVon(D.week, "Bert Brandt", map)
      .map((e) => ({ schichtKey: D.L.sKey(e), snap: D.L.schnappschuss(e, D.week.monday), maId: e.maId || null }));
    expect(faellige.length, "il reste le jour 2").toBeGreaterThanOrEqual(1);
    await D.B.wocheBestaetigen({ week: D.week, name: "Bert Brandt", faellige });
    await ruhe();
    const nach = await server("state:conf2");
    for (const s of ["b0:t1:p1", "b0:t2:p1"]) expect(nach[K("bert brandt")]?.schichten?.[s]?.st, s).toBe("bestaetigt");
    expect(nach[K("anna arndt")], "Anna intacte").toEqual(vorher[K("anna arndt")]);
    expect(nach[K("carl cohn")], "Carl intact").toEqual(START["state:conf2"][K("carl cohn")]);
    // la semaine de Bert est verte pour l'écran
    const D2 = await geraet("bert");
    const v2 = await sicht(D2);
    const m2 = D2.L.wochenStatus(D2.week, v2["state:conf"], v2["state:conf2"]);
    expect(D2.L.faelligeVon(D2.week, "Bert Brandt", m2)).toEqual([]);
  }, 180000);
  it("⑤ ce qui reste des clés de l'équipe : wa, durchfuehrung, ist identiques pour Carl après tous les gestes", async () => {
    expect((await server("state:wa"))[K("carl cohn")]).toBe(START["state:wa"][K("carl cohn")]);
    expect((await server("state:durchfuehrung"))[K("carl cohn")]).toEqual(START["state:durchfuehrung"][K("carl cohn")]);
    expect((await server("state:ist"))[`${TAG}_1_1_0`]).toEqual(START["state:ist"][`${TAG}_1_1_0`]);
  }, 60000);
});
