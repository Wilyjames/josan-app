// ============================================================
//  LOT B (11.11.2026) — LE NAVIGATEUR DU MITARBEITER DE BOUT EN BOUT : le vrai
//  supabase.js + le vrai storage.js contre une base PGlite jouée en entier
//  (porte PostgREST simulée : w4/_pglite-rest.js). Bert est un vrai compte sous
//  RLS ; la Disposition écrit entre sa lecture et son envoi. Le geste est celui
//  des setters de legacy/App.jsx (state:antraege) : sSet(clé, valeur).
//   ① EIN : la Disposition a traité UNE AUTRE demande de Bert — sSet passe sans
//     erreur en UN appel (la porte neuve), les deux écritures sont là, et la
//     lecture suivante porte la décision ;
//   ② deux envois de suite sans relire l'écran : les deux demandes sont là, la
//     décision de la Disposition n'est pas renvoyée en arrière ;
//   ③ la MÊME demande : la collision d'aujourd'hui, rien d'écrasé ;
//   ④ AUS : la collision d'aujourd'hui ;
//   ⑤ serveur SANS la porte neuve : sans collision il passe par l'ancienne dans
//     le même geste ; avec, la collision d'aujourd'hui.
//  (La porte simulée ne rend pas le « hint » de PostgREST : après un refus nommé,
//  le rappel du lot 1 part quand même et refuse — en production il ne part pas,
//  banc lb-client ⑤.)
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const BERT = "00000000-0000-4000-8000-00000005b101";
const urlaub = (id, wer, maId, status, mehr = {}) => ({ id, name: wer, maId, typ: "Urlaub", von: "2026-12-0" + id.slice(-1), bis: "2026-12-0" + id.slice(-1), status, ...mehr });
const WERTE = {
  "app:stammdaten": { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }, { id: "carl-c", name: "Carl Cohn" }] },
  "state:antraege": [urlaub("u-c1", "Carl Cohn", "carl-c", "beantragt"), urlaub("u-b0", "Bert Brandt", "bert-b", "beantragt"), urlaub("u-b1", "Bert Brandt", "bert-b", "rueckfrage")],
  "state:fuelreq": { anfragen: [{ id: "an-c", maId: "carl-c", name: "Carl Cohn", status: "eingereicht" }, { id: "an-b0", maId: "bert-b", name: "Bert Brandt", status: "eingereicht", betrag: 60 }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] },
};
const A = "state:antraege", F = "state:fuelreq";

// hors session (service) : dans la file de la porte simulée, claims vidés
const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async (k) => JSON.parse((await roh("select value from public.app_state where key = $1", [k]))[0].value);
const version = async (k) => Number((await roh("select version from public.app_state where key = $1", [k]))[0].version);
/** La Disposition écrit (hors de la session de Bert) : la version de la clé monte. */
const dispo = async (k, fn) => { await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(fn(await voll(k))), k]); };
const schalter = (karte) => roh("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
const rufe = () => G.protokoll.filter((p) => p.rpc && /^app_state_eigen_schreiben/.test(p.rpc)).map((p) => p.rpc.replace("app_state_eigen_", "") + ":" + p.status);
const genehmigen = (id) => (l) => l.map((a) => (a.id === id ? { ...a, status: "genehmigt", entschiedenVon: "Dispo" } : a));
let S, Z, E;
async function frisch(k, { pause = false } = {}) {
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(WERTE[k]), k]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen(); if (!pause) E._eigenEintragVergessen();
  const part = await S.sGet(k, null, { frisch: true });
  expect(window.storage.alsTeilGelesen(k), "lue en part").toBe(true);
  G.protokoll.length = 0;
  return part;
}
const setzen = (k, wert) => S.sSet(k, wert).then(() => null, (x) => x);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'bert@lb.test')", [BERT]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'bert@lb.test', 'mitarbeiter', 'bert-b', 'Bert Brandt')", [BERT]);
  for (const [k, v] of Object.entries(WERTE)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  G.sub = BERT;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  Z = await import("../../lib/kvEigenZeile.js");
  E = await import("../../lib/kvEigenEintrag.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("LOT B · le navigateur du Mitarbeiter, de bout en bout", { timeout: 120000 }, () => {
  it("① EIN, Antrag : la Disposition a traité UNE AUTRE demande de Bert — aucune erreur, un seul appel, tout est là", async () => {
    await schalter({ eigen_eintrag: "ein", eigen_zeile: "ein" });
    const part = await frisch(A);
    expect(part.map((a) => a.id)).toEqual(["u-b0", "u-b1"]);
    await dispo(A, genehmigen("u-b0"));
    const v = await version(A);
    expect(await setzen(A, [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")])).toBeNull();
    expect(rufe()).toEqual(["schreiben_eintrag:200"]);
    const w = await voll(A);
    expect(w.find((a) => a.id === "u-b0").status).toBe("genehmigt");
    expect(w.map((a) => a.id)).toEqual(["u-c1", "u-b0", "u-b1", "u-b2"]);
    expect(await version(A)).toBe(v + 1);
    // la lecture suivante porte la décision ET sa demande
    const jetzt = await S.sGet(A, null, { frisch: true });
    expect(jetzt.find((a) => a.id === "u-b0").status).toBe("genehmigt");
    expect(jetzt.some((a) => a.id === "u-b2")).toBe(true);
  });
  it("① EIN, Tankanfrage : la Disposition accepte sa demande d'hier pendant qu'il envoie celle d'aujourd'hui — les deux restent", async () => {
    const part = await frisch(F);
    await dispo(F, (s) => ({ ...s, anfragen: s.anfragen.map((a) => (a.id === "an-b0" ? { ...a, status: "angenommen", betragFreigegeben: 55 } : a)),
      transaktionen: [...s.transaktionen, { id: "tx-b0", anfrageId: "an-b0", betrag: 55 }] }));
    expect(await setzen(F, { ...part, anfragen: [...part.anfragen, { id: "an-b2", maId: "bert-b", status: "eingereicht" }] })).toBeNull();
    expect(rufe()).toEqual(["schreiben_eintrag:200"]);
    const w = await voll(F);
    expect(w.anfragen.find((a) => a.id === "an-b0")).toMatchObject({ status: "angenommen", betragFreigegeben: 55 });
    expect(w.anfragen.some((a) => a.id === "an-b2")).toBe(true);
    expect(w.transaktionen.map((t) => t.id)).toEqual(["tx-b0"]);
    expect(w.anfragen.some((a) => a.id === "an-c"), "la demande de Carl, jamais vue par Bert, est intacte").toBe(true);
  });
  it("② EIN : deux envois de suite bâtis sur le même écran — les deux demandes sont là, la décision n'est pas renvoyée en arrière", async () => {
    const part = await frisch(A);
    await dispo(A, genehmigen("u-b0"));
    const eins = [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")];
    expect(await setzen(A, eins)).toBeNull();
    expect(await setzen(A, [...eins, urlaub("u-b3", "Bert Brandt", "bert-b", "beantragt")])).toBeNull();   // l'écran porte encore u-b0 « beantragt »
    expect(rufe()).toEqual(["schreiben_eintrag:200", "schreiben_eintrag:200"]);
    const w = await voll(A);
    expect(w.map((a) => a.id)).toEqual(["u-c1", "u-b0", "u-b1", "u-b2", "u-b3"]);
    expect(w.find((a) => a.id === "u-b0").status).toBe("genehmigt");
  });
  it("②bis interrupteur RETIRÉ juste après une écriture fondue (rollback) : l'envoi bâti sur l'écran périmé est REFUSÉ par l'ancienne porte, jamais pris pour la part entière", async () => {
    const part = await frisch(A);
    await dispo(A, genehmigen("u-b0"));
    const eins = [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")];
    expect(await setzen(A, eins)).toBeNull();
    await schalter({});
    try {
      const vor = JSON.stringify(await voll(A));
      const e = await setzen(A, [...eins, urlaub("u-b3", "Bert Brandt", "bert-b", "beantragt")]);
      expect(e && e.kollision, String(e && e.message)).toBe(true);
      expect(JSON.stringify(await voll(A))).toBe(vor);
    } finally { await schalter({ eigen_eintrag: "ein", eigen_zeile: "ein" }); }
  });
  it("③ EIN : la MÊME demande (la Disposition la tranche pendant qu'il y répond) — la collision d'aujourd'hui, rien d'écrasé", async () => {
    const part = await frisch(A);
    await dispo(A, genehmigen("u-b1"));
    const e = await setzen(A, part.map((a) => (a.id === "u-b1" ? { ...a, status: "eingereicht", rueckfrageAntwort: "Ja." } : a)));
    expect(e && e.kollision, String(e && e.message)).toBe(true);
    expect(rufe()[0]).toBe("schreiben_eintrag:400");
    const w = await voll(A);
    expect(w.find((a) => a.id === "u-b1")).toMatchObject({ status: "genehmigt", entschiedenVon: "Dispo" });
    expect(w.find((a) => a.id === "u-b1").rueckfrageAntwort).toBeUndefined();
  });
  let ohneTuer;
  it("④ AUS : une autre demande a bougé — la collision d'aujourd'hui, rien d'écrit", async () => {
    await schalter({});
    const part = await frisch(A);
    await dispo(A, genehmigen("u-b0"));
    const e = await setzen(A, [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")]);
    expect(e && e.kollision, String(e && e.message)).toBe(true);
    ohneTuer = String(e.message);
    expect(rufe()).toEqual(["schreiben_eintrag:400", "schreiben_zeile:400"]);
    expect((await voll(A)).some((a) => a.id === "u-b2")).toBe(false);
  });
  it("⑤ serveur SANS la porte neuve : sans collision il passe par l'ancienne dans le même geste ; avec, la même collision", async () => {
    await schalter({ eigen_eintrag: "ein" });
    await roh("alter function public.app_state_eigen_schreiben_eintrag(text, text, bigint, text) rename to lb_weg");   // base du banc seulement : « pas encore migrée »
    try {
      let part = await frisch(A);
      expect(await setzen(A, [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")])).toBeNull();
      expect(rufe()).toEqual(["schreiben_eintrag:404", "schreiben:200"]);
      expect((await voll(A)).some((a) => a.id === "u-b2")).toBe(true);
      part = await frisch(A, { pause: true });
      await dispo(A, genehmigen("u-b0"));
      const e = await setzen(A, [...part, urlaub("u-b2", "Bert Brandt", "bert-b", "beantragt")]);
      expect(e && e.kollision).toBe(true);
      expect(String(e.message)).toBe(ohneTuer);
      expect(rufe().filter((r) => r.startsWith("schreiben_eintrag")), "la porte manque : pas de nouvel essai avant 10 minutes").toEqual([]);
      expect((await voll(A)).some((a) => a.id === "u-b2")).toBe(false);
    } finally {
      await roh("alter function public.lb_weg(text, text, bigint, text) rename to app_state_eigen_schreiben_eintrag");
    }
  });
});
