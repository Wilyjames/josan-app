// ============================================================
//  R3.4 · KRAFTSTOFF ZU LANGSAM (Befund des Inhabers, « muss korrigiert
//  werden ») — EIN GESTE, EINE ÉCRITURE.
//
//  Mesuré au Staging (Baustelle ECRAN-TEST) :
//   · MA « ⛽ Anfrage senden » : app_state_eigen_schreiben 200, puis 2× 409
//     « Kollision: state:fuelreq », glocke_senden, encore une écriture ;
//   · kraftstoff « Ja, freigeben » : 2× PATCH state:fuelreq sur la MÊME
//     version 299, glocke_senden, PATCH version=300.
//
//  LA CAUSE. `sSet` dépose la saisie dans la file hors ligne AVANT d'attendre
//  le réseau (doctrine B, SIM5) — avec la version lue. Le rejeu automatique
//  (`OfflineLeiste`, toutes les 10 s ; `online` ; démarrage) voit ce dépôt
//  comme une saisie en attente et la RENVOIE : même valeur, même version.
//  Le second envoi tombe en collision (le PATCH rend 200 et zéro ligne ; la
//  RPC de part rend PT409), puis la fusion relit et réécrit. Deux, trois,
//  quatre allers-retours pour un seul geste, la file de la clé tenue pendant
//  ce temps, et le bouton qui attend.
//
//  Ici : supabase.js réel + storage.js réel contre la porte PostgREST jouée
//  dans PGlite, toutes migrations. Le rejeu part PENDANT l'écriture du geste
//  (le minuteur de 10 s qui tombe au mauvais moment) :
//   ① MA (part, eigen_schreiben) : UNE écriture de state:fuelreq, 0 refus ;
//   ② kraftstoff (PATCH + version) : UNE écriture, 0 PATCH à zéro ligne ;
//   ③ le rejeu garde son rôle : une saisie VRAIMENT restée en file (réseau
//     tombé) repart, une fois, avec la version qu'elle avait lue ;
//   ④ la garde du serveur : deux PATCH sur la même version → le second
//     touche 0 ligne et le client le dit « Kollision » (pas d'écrasement) ;
//     deux eigen_schreiben sur la même version → le second PT409.
//
//  LOT B (11.11.2026) : pour state:fuelreq, base connue, le client appelle
//  D'ABORD app_state_eigen_schreiben_eintrag (lib/kvEigenEintrag.js) ; ce monde
//  n'a AUCUN interrupteur (eigen_eintrag AUS, eigen_zeile AUS — exigé en ①) :
//  la porte neuve y EST l'ancienne, appelée dans la même transaction. Le banc
//  compte donc TOUT appel non lecteur qui porte la clé (ancienne porte, porte
//  par entrée, rappel …_zeile du lot 1, PATCH) — aucun n'est ignoré — et les
//  deux portes du geste sous un seul nom, « teil ». Exigence inchangée :
//  exactement UNE écriture, réussie.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";
import { istLeseRpc } from "../../lib/leseAufrufe.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MA = "00000000-0000-4000-8000-0000034f0001";
const KS = "00000000-0000-4000-8000-0000034f0002";
const KEY = "state:fuelreq";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 5)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); return (await G.db.query(text, p)).rows; };
const zeile = async () => { const r = await admin("select value, version from public.app_state where key = $1", [KEY]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const FUEL = { anfragen: [{ id: "alt-1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragVorschlag: 20, betragFreigegeben: 20 }],
  transaktionen: [], belege: [], chats: [], konten: {}, bewegungen: [], lohnabzuege: [], rueckzahlungen: [] };
// les écritures de la clé, telles que le réseau les voit : tout appel qui porte la clé et ne lit pas
const schreibungen = () => G.protokoll.filter((p) => p.key === KEY && (p.rpc ? !istLeseRpc(p.rpc) : p.tabelle === "app_state" && p.op !== "select"));
// LOT B : les deux portes du GESTE en part comptent sous un seul nom ; tout autre appel garde le sien
const TEIL_TUEREN = ["app_state_eigen_schreiben", "app_state_eigen_schreiben_eintrag"];
const ruf = (p) => (TEIL_TUEREN.includes(p.rpc) ? "teil" : p.rpc || p.op);
const nullZeilen = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "update" && p.zeilen === 0);
const refuse = () => G.protokoll.filter((p) => p.key === KEY && p.status >= 400);

let S;
/** Le minuteur de la file tombe PENDANT l'écriture du geste. */
async function rejeuPendantLEcriture(geste) {
  const lauf = geste();
  let rejeu = null;
  for (let i = 0; i < 200 && !rejeu; i++) {
    if (S.ausstehendeSchreibungen().some((x) => x.key === KEY)) rejeu = S.ausstandSenden();
    else await new Promise((r) => setTimeout(r, 0));
  }
  expect(rejeu, "la saisie du geste est déposée avant le réseau (doctrine B)").not.toBe(null);
  await lauf;
  await rejeu;
  await ruhe();
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await roh("insert into auth.users (id, email) values ($1, 'ma@r34.test'), ($2, 'ks@r34.test')", [MA, KS]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r34.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'ks@r34.test', 'dispo', 'kraftstoff')", [KS]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 299)", [KEY, JSON.stringify(FUEL)]);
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
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("R3.4 · Kraftstoff — un geste, une écriture, même quand le rejeu tombe pendant", () => {
  it("① MA « Anfrage senden » (part) : UNE écriture, aucun 409, la demande est au serveur", async () => {
    G.sub = MA;
    expect((await admin("select public.app_state_eigen_eintrag_an($1) as eintrag, public.app_state_eigen_zeile_an($1) as zeile", [KEY]))[0],
      "ce monde : toutes migrations, aucun interrupteur — la porte par entrée EST l'ancienne").toEqual({ eintrag: false, zeile: false });
    const lu = await S.sGet(KEY, null);
    expect(lu.anfragen.map((a) => a.id)).toEqual(["alt-1"]);
    const vor = (await zeile()).v;
    G.protokoll.length = 0;
    const neu = { id: "neu-ma", maId: "ma-1", name: "Anna Muster", status: "eingereicht", betragVorschlag: 31.5 };
    await rejeuPendantLEcriture(() => S.sSet(KEY, { ...lu, anfragen: [...lu.anfragen, neu] }));
    expect(schreibungen().map((p) => `${ruf(p)}:${p.status}`), JSON.stringify(G.protokoll)).toEqual(["teil:200"]);
    expect(refuse()).toEqual([]);
    const z = await zeile();
    expect(z.v).toBe(vor + 1);
    expect(z.wert.anfragen.map((a) => a.id)).toEqual(["alt-1", "neu-ma"]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  });

  it("② kraftstoff « Ja, freigeben » (PATCH) : UNE écriture, aucun PATCH à zéro ligne", async () => {
    G.sub = KS;
    S._resetFuerTests && S._resetFuerTests();
    const lu = await S.sGet(KEY, null);
    const vor = (await zeile()).v;
    G.protokoll.length = 0;
    const neu = { ...lu, anfragen: lu.anfragen.map((a) => a.id === "neu-ma" ? { ...a, status: "angenommen", betragFreigegeben: 30 } : a) };
    await rejeuPendantLEcriture(() => S.sSet(KEY, neu));
    expect(schreibungen().map((p) => `${p.op}:${p.status}:${p.zeilen}`), JSON.stringify(G.protokoll)).toEqual(["update:200:1"]);
    expect(nullZeilen()).toEqual([]);
    const z = await zeile();
    expect(z.v).toBe(vor + 1);
    expect(z.wert.anfragen.find((a) => a.id === "neu-ma").status).toBe("angenommen");
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  });

  it("③ une saisie VRAIMENT restée en file (réseau tombé) repart, une fois, avec sa version", async () => {
    G.anmelden(KS);   // H2-ter · 2 : la saisie hors ligne porte le compte connecté (sans compte connu, elle serait garée konto_unbekannt) ; aucune assertion retirée
    const lu = await S.sGet(KEY, null);
    const vor = (await zeile()).v;
    const echt = window.storage.set;
    window.storage.set = async () => { const e = new Error("Failed to fetch"); e.name = "TypeError"; throw e; };
    try { await S.sSet(KEY, { ...lu, chats: [{ id: "c-tunnel" }] }); } catch { /* tunnel */ }
    window.storage.set = echt;
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual([KEY]);
    G.protokoll.length = 0;
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(schreibungen().map((p) => `${p.op}:${p.status}:${p.zeilen}`)).toEqual(["update:200:1"]);
    const z = await zeile();
    expect(z.v).toBe(vor + 1);
    expect(z.wert.chats).toEqual([{ id: "c-tunnel" }]);
  });

  it("④ la garde du serveur : deux écritures sur la MÊME version → la seconde est refusée", async () => {
    G.sub = KS;
    const { wert, v } = await zeile();
    const a = await window.storage.set(KEY, JSON.stringify({ ...wert, chats: [{ id: "A" }] }), { da: true, v });
    expect(a.version).toBe(v + 1);
    const b = await window.storage.set(KEY, JSON.stringify({ ...wert, chats: [{ id: "B" }] }), { da: true, v }).then(() => null, (e) => e);
    expect(b && b.kollision, "le second PATCH sur la même version est une collision, pas un écrasement").toBe(true);
    let z = await zeile();
    expect(z.v).toBe(v + 1);
    expect(z.wert.chats).toEqual([{ id: "A" }]);
    // la part du Mitarbeiter : même garde, au serveur (PT409)
    G.sub = MA;
    S._resetFuerTests && S._resetFuerTests();
    const lu = await S.sGet(KEY, null);
    const w = z.v;
    const c = await window.storage.set(KEY, JSON.stringify({ ...lu, anfragen: [...lu.anfragen, { id: "C", maId: "ma-1", name: "Anna Muster", status: "eingereicht" }] }), { da: true, v: w });
    expect(c.version).toBe(w + 1);
    const d = await window.storage.set(KEY, JSON.stringify({ ...lu, anfragen: [...lu.anfragen, { id: "D", maId: "ma-1", name: "Anna Muster", status: "eingereicht" }] }), { da: true, v: w }).then(() => null, (e) => e);
    expect(d && d.kollision).toBe(true);
    z = await zeile();
    expect(z.v).toBe(w + 1);
    expect(z.wert.anfragen.map((x) => x.id)).toContain("C");
    expect(z.wert.anfragen.map((x) => x.id)).not.toContain("D");
  });
});
