// ============================================================
//  M2.s-realtime · S-RT-01 / 02 / 03 — app_state : version et heure posées
//  par le serveur (migration 20261111426000, interrupteur
//  read_from["app_state:stempel"], AUS par défaut).
//
//  ROUGE (le monde d'aujourd'hui, prouvé ici sur l'interrupteur AUS) :
//   ① écriture sans version : la valeur change, la version reste → le poste A,
//     qui avait lu avant, écrit « where version = n » et ÉCRASE B sans refus ;
//   ② la version peut reculer ; ③ l'heure du navigateur est gardée telle quelle,
//     une horloge en retard cache la ligne à « updated_at > seit » ;
//   ④ le signal temps réel (app_state_signal) garde la même version.
//  PARITÉ : avec la migration et l'interrupteur AUS, chaque geste donne
//   exactement la même ligne que sans la migration.
//  VERT (interrupteur « server ») : ①–④ fermés, et AUCUN geste accepté avant
//   n'est refusé (mêmes nombres de lignes touchées).
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, zeile, signal, schalter, STEMPEL } from "./_welt.js";
import { setzen, schreiben, eigenAendern } from "../w4/_ma-schreiben.js";

const K = "state:msgs";
const W = (n) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: "m" + (i + 1) })));
let ohne, mit;
const offen = [];
async function kopie(vorl, modus) {
  const db = await vorl.clone(); offen.push(db);
  if (modus) await schalter(db, "app_state:stempel", modus);
  return db;
}

beforeAll(async () => {
  ohne = await welt({ ohne: [STEMPEL] });
  mit = await welt();
}, 900000);
afterAll(async () => { for (const db of [...offen, ohne, mit]) if (db) await db.close(); });

// Le même jeu de gestes ; rend, pas à pas, ce que la base a répondu et ce qu'elle tient.
async function gesten(db) {
  const aus = [];
  const merke = async (name, r) => { const z = await zeile(db, K); aus.push({ name, n: r.n, fehler: r.fehler || null, value: z && z.value, version: z && z.version, signal: await signal(db, K) }); return z; };
  await merke("A insère", await als(db, "a", "insert into public.app_state (key, value, version) values ($1, $2, 1)", [K, W(1)]));
  const gelesenA = (await zeile(db, K)).version;                                     // A lit : version 1
  await merke("B écrit sans version", await als(db, "b", "update public.app_state set value = $2 where key = $1", [K, W(2)]));
  await merke("A écrit sur ce qu'il a lu", await als(db, "a", "update public.app_state set value = $2, version = $3 where key = $1 and version = $4", [K, W(3), gelesenA + 1, gelesenA]));
  await merke("B fait reculer la version", await als(db, "b", "update public.app_state set value = $2, version = 0 where key = $1", [K, W(4)]));
  await merke("B upsert aveugle", await als(db, "b", "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [K, W(5)]));
  const v = (await zeile(db, K)).version;
  await merke("A CAS normal", await als(db, "a", "update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4", [K, W(6), v + 1, v]));
  await merke("A touche sans changer", await als(db, "a", "update public.app_state set version = 0 where key = $1", [K]));
  return aus;
}

describe("S-RT-01/03 · ROUGE : aujourd'hui (sans la migration)", () => {
  let g;
  beforeAll(async () => { g = await gesten(await kopie(ohne)); });
  it("① B écrit sans version : la version ne bouge pas, A écrase B sans refus", () => {
    expect(g[1]).toMatchObject({ n: 1, value: W(2), version: 1 });
    expect(g[2]).toMatchObject({ n: 1, value: W(3), version: 2 });   // l'écriture de B (m2) a disparu, personne n'a été prévenu
  });
  it("② la version recule", () => { expect(g[3]).toMatchObject({ n: 1, version: 0 }); });
  it("④ le signal temps réel garde la même version quand la valeur change", () => {
    expect(g[0].signal).toBe(1); expect(g[1].signal).toBe(1);
  });
});

describe("PARITÉ : migration posée, interrupteur AUS = rien ne change", () => {
  it("les mêmes gestes donnent les mêmes lignes", async () => {
    expect(await gesten(await kopie(mit))).toEqual(await gesten(await kopie(ohne)));
  });
  it("le mode lu est « client » ; toute autre valeur que « server » aussi", async () => {
    const db = await kopie(mit);
    expect((await db.query("select public.app_state_stempel_modus() m")).rows[0].m).toBe("client");
    await schalter(db, "app_state:stempel", "ein");
    expect((await db.query("select public.app_state_stempel_modus() m")).rows[0].m).toBe("client");
  });
});

describe("S-RT-01/03 · VERT : interrupteur « server »", () => {
  let g, rot;
  beforeAll(async () => { g = await gesten(await kopie(mit, "server")); rot = await gesten(await kopie(ohne)); });
  it("① l'écriture sans version fait monter la version ; A est REFUSÉ par son propre CAS (0 ligne), B garde sa saisie", () => {
    expect(g[1]).toMatchObject({ n: 1, value: W(2), version: 2 });
    expect(g[2]).toMatchObject({ n: 0, fehler: null, value: W(2), version: 2 });
  });
  it("② la version ne recule jamais", () => {
    expect(g[3]).toMatchObject({ n: 1, value: W(4), version: 3 });
    expect(g[6]).toMatchObject({ n: 1, value: W(6), version: 5 });
    for (let i = 1; i < g.length; i++) expect(g[i].version).toBeGreaterThanOrEqual(g[i - 1].version);
  });
  it("upsert aveugle : +1 ; CAS normal : inchangé (la version demandée est gardée)", () => {
    expect(g[4]).toMatchObject({ n: 1, value: W(5), version: 4 });
    expect(g[5]).toMatchObject({ n: 1, value: W(6), version: 5 });
  });
  it("④ le signal porte la version qui a monté", () => { for (const x of g) expect(x.signal).toBe(x.version); });
  it("aucun geste accepté avant n'est refusé par la base (aucune erreur ; seul le CAS de A voit 0 ligne)", () => {
    expect(g.map((x) => x.fehler)).toEqual(rot.map((x) => x.fehler));
    expect(g.filter((x, i) => x.n !== rot[i].n).map((x) => x.name)).toEqual(["A écrit sur ce qu'il a lu"]);
  });
});

describe("S-RT-02 · l'heure", () => {
  const ALT = "2001-01-01T00:00:00Z";
  async function horloge(db) {
    const t0 = Date.now() - 5000;
    await als(db, "a", "insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, $3)", [K, W(1), ALT]);
    const neu = await zeile(db, K);
    await als(db, "b", "update public.app_state set value = $2, version = 2, updated_at = $3 where key = $1 and version = 1", [K, W(2), ALT]);
    const upd = await zeile(db, K);
    // ce que lit `aenderungenSeit` (src/supabase.js) : les clés écrites depuis `seit`
    const seit = (await als(db, "a", "select key from public.app_state where updated_at > $1 and key = $2", [new Date(t0).toISOString(), K])).rows.length;
    return { neu: neu.am >= t0, upd: upd.am >= t0, seit };
  }
  it("ROUGE : l'heure du navigateur est gardée ; une horloge en retard cache l'écriture à « updated_at > seit »", async () => {
    expect(await horloge(await kopie(ohne))).toEqual({ neu: false, upd: false, seit: 0 });
    expect(await horloge(await kopie(mit))).toEqual({ neu: false, upd: false, seit: 0 });
  });
  it("VERT : heure du serveur à l'insertion et à la mise à jour ; l'écriture est rendue", async () => {
    expect(await horloge(await kopie(mit, "server"))).toEqual({ neu: true, upd: true, seit: 1 });
  });
  it("VERT : sans JWT (migration, tâche), une écriture qui ne change rien garde son heure ; une qui change la valeur prend l'heure du serveur", async () => {
    const db = await kopie(mit, "server");
    await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, $3)", [K, W(1), ALT]);
    expect((await zeile(db, K)).am).toBe(new Date(ALT).getTime());
    await db.query("update public.app_state set value = value where key = $1", [K]);
    expect((await zeile(db, K)).am).toBe(new Date(ALT).getTime());
    await db.query("update public.app_state set value = $2 where key = $1", [K, W(2)]);
    const z = await zeile(db, K);
    expect(z.version).toBe(2); expect(z.am).toBeGreaterThan(Date.now() - 60000);
  });
});

describe("VERT : les portes du serveur gardent leurs versions", () => {
  it("app_state_eigen_schreiben, kv_eintraege_setzen, app_state_setzen_mit_entfernen : mêmes réponses AUS et « server »", async () => {
    const F = "state:fuelreq";
    const FUEL = (extra) => ({ anfragen: [{ id: "an-b1", maId: "bert-b", status: "eingereicht" }, ...extra], bewegungen: [] });
    const lauf = async (db) => {
      const aus = [];
      await setzen(db, F, FUEL([]));
      const v0 = (await zeile(db, F)).version;
      aus.push(await eigenAendern(db, "anna", F, (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-a2", maId: "anna-a", status: "eingereicht" }] })));   // la part du Mitarbeiter
      aus.push((await zeile(db, F)).version - v0);
      aus.push((await als(db, "anna", "select public.app_state_eigen_schreiben($1, $2, $3) r", [F, JSON.stringify({ anfragen: [{ id: "an-a3", maId: "anna-a", status: "eingereicht" }], bewegungen: [] }), v0])).fehler || "passé");   // version périmée
      aus.push(await schreiben(db, "dispo", K, [{ id: "m1" }, { id: "m2" }, { id: "m3" }]));    // insert
      aus.push(await schreiben(db, "dispo", K, [{ id: "m1" }, { id: "m2" }]));                  // app_state_setzen_mit_entfernen
      aus.push((await als(db, "b", "select public.app_state_setzen_mit_entfernen($1, $2, 1, array['m2']) r", [K, W(1)])));   // version périmée
      aus.push((await zeile(db, K)).version);
      return aus;
    };
    const a = await lauf(await kopie(mit)); const s = await lauf(await kopie(mit, "server"));
    expect(s).toEqual(a);
    expect(a[0]).toEqual({ ok: true }); expect(a[1]).toBe(1); expect(a[2]).toMatch(/PT409/);
    expect(a[3]).toEqual({ ok: true }); expect(a[4]).toEqual({ ok: true }); expect(JSON.stringify(a[5])).not.toMatch(/"ok":true/); expect(a[6]).toBe(2);
  });
});

describe("structure", () => {
  it("trg_99z_app_state_stempel est le DERNIER déclencheur BEFORE de app_state ; il en ajoute exactement UN", async () => {
    const r = (await mit.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
                                 and (tgtype & 2) = 2 and (tgtype & 1) = 1 order by tgname desc limit 1`)).rows[0];
    expect(r.tgname).toBe("trg_99z_app_state_stempel");
    const n = (await mit.query("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal")).rows[0].n;
    const v = (await ohne.query("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal")).rows[0].n;
    // Train 32 (M2.chef-serveur) : le compte absolu dépend des autres wagons du train (c-eventlog ⑤ le tient, par nom) ;
    // ici, la seule chose de 426000 : exactement +1, et c'est lui.
    expect(n).toBe(v + 1);
    expect((await ohne.query("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_99z_app_state_stempel'")).rows[0].n).toBe(0);
  });
  it("S-RT-05 : aucun compte connecté ne supprime une clé (pas de policy DELETE) → la version ne repart à 1 que par un geste du serveur", async () => {
    const r = (await mit.query("select polcmd from pg_policy where polrelid = 'public.app_state'::regclass and polcmd in ('d', '*')")).rows;
    expect(r).toEqual([]);
    const db = await kopie(mit, "server");
    await als(db, "a", "insert into public.app_state (key, value, version) values ($1, $2, 1)", [K, W(1)]);
    expect((await als(db, "a", "delete from public.app_state where key = $1", [K])).n).toBe(0);
    expect((await zeile(db, K)).version).toBe(1);
  });
  it("la migration se rejoue", async () => {
    const fs = await import("node:fs");
    const db = await kopie(mit);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + STEMPEL, "utf8")));
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + STEMPEL, "utf8")));
  });
});
