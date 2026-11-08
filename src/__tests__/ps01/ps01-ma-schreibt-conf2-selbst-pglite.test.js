// ============================================================
//  AUDIT plan-schicht · PS-01 (06.11.2026, banc ROUGE sur a1f95e4a4)
//  La garde serveur de `state:conf2` (trg_15_app_state_ma_eigene, règle
//  « karte / endet:_{name} ») ne juge QUE la clé. Le contenu de l'entrée est
//  libre : le MA s'écrit une Schicht PASSÉE « bestaetigt » (la porte client
//  dit « Vorbei — nachträglich bestätigt nur die Einsatzleitung »,
//  befehle.js:163-166), se fabrique une procuration (stellvertretend,
//  erfasst_von) et refuse sans motif. Or `torBestaetigt` (lib/woche.js:126)
//  fait de cette entrée la porte de la PAIE.
//  Attendu : refus 42501. Constaté : accepté. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-00000000f501";
const MAID = "ma-probe-1";
const WOCHE = "2026-09-28";              // semaine passée (avant « aujourd'hui » du banc)
const K = `${WOCHE}_hans probe`;
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsMa(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: MA, user_role: "mitarbeiter", user_roles: ["mitarbeiter"], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
// Refus = exception (garde) OU UPDATE à 0 ligne (ligne cachée au MA : arbre droits-fuites, C.rel-trig 13b1b8f46).
const fehler = async (p) => {
  try { const r = await p; return r && r.affectedRows === 0 ? "Keine Berechtigung (0 Zeilen)" : null; }
  catch (e) { return String(e.message || e); }
};
const conf2Lesen = async () => JSON.parse((await q("select value from public.app_state where key='state:conf2'"))[0].value);
// Le chemin RÉEL du MA : UPDATE direct (a1f95e4a4) ; si la ligne lui est cachée (arbre droits-fuites :
// 0 ligne), la RPC app_state_eigen_schreiben avec SA part (les clés qu'il change) — les gardes
// trg_15/trg_15y jugent l'UPDATE qu'elle fait. Rend { affectedRows } ou lève.
async function schreibeKey(key, wert) {
  const alt = JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
  return alsMa(async () => {
    const r = await db.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(wert), key]);
    if (r.affectedRows !== 0) return r;
    const hat = (await db.query("select to_regprocedure('public.app_state_eigen_schreiben(text,text,bigint)') is not null as ja")).rows[0].ja;
    if (!hat) return r;
    const teil = Object.fromEntries(Object.keys(wert).filter((k) => JSON.stringify(wert[k]) !== JSON.stringify(alt[k])).map((k) => [k, wert[k]]));
    const v = (await db.exec("reset role").then(() => q("select version from public.app_state where key = $1", [key]))
      .finally(() => db.exec("set role authenticated")))[0].version;
    const res = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) as r", [key, JSON.stringify(teil), v])).rows[0].r;
    if (res && res.ok === false) throw new Error("Keine Berechtigung (RPC: " + JSON.stringify(res) + ")");
    return { affectedRows: 1 };
  });
}
const schreibeConf2 = (wert) => schreibeKey("state:conf2", wert);
const schreibeConf = (wert) => schreibeKey("state:conf", wert);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into auth.users (id, email) values ('${MA}', 'hans@probe.test');
    insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ('${MA}', 'hans@probe.test', 'mitarbeiter', '${MAID}', true);`);
  await q(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
    on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ mitarbeiter: [{ id: MAID, name: "Hans Probe", email: "hans@probe.test" }] })]);
  // La Dispo a laissé la Schicht « offen » ; l'autre homme est confirmé.
  await q(`insert into public.app_state (key, value) values ('state:conf2', $1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({
    [K]: { ts: "2026-09-27T08:00:00.000Z", schichten: { "b0:t1:p0": { st: "offen", ts: "2026-09-27T08:00:00.000Z" } } },
    [`${WOCHE}_udo probe`]: { ts: "2026-09-27T08:00:00.000Z", schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-09-27T08:00:00.000Z" } } },
  })]);
  // Septembre 2026 est CLOS (la paie de septembre est partie).
  await q(`insert into public.app_state (key, value) values ('state:monatsabschluss', $1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ "2026-09": { status: "geschlossen" } })]);
  await q(`insert into public.app_state (key, value) values ('state:conf', '{}')
    on conflict (key) do update set value = excluded.value`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const SNAP = { d: "2026-09-29", u: "07:00-15:00", b: "Probe", t: "", f: "" };   // la forme réelle (schnappschuss)

describe("PS-01 · la garde de state:conf2 se fie au snap et au ts que le MA écrit lui-même", () => {
  it("témoin A : le MA ne touche pas l'entrée d'un autre (garde de clé)", async () => {
    const neu = await conf2Lesen();
    neu[`${WOCHE}_udo probe`].schichten["b0:t1:p1"].st = "abgelehnt";
    expect(await fehler(schreibeConf2(neu))).toMatch(/Keine Berechtigung/);
  });

  it("témoin B : Schicht passée, snap réel, ts = maintenant → refusée (trg_15y_conf2_vorbei mord)", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app", v: "fp", snap: SNAP };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|0 Zeilen/);
  });

  it("① même Schicht passée, SANS snap ni v → doit être refusée (la paie la lit bestätigt : woche.js:157-161)", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });

  it("①b même Schicht passée, snap réel, ts ANTIDATÉ par le MA → doit être refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: "2026-09-28T05:00:00.000Z", quelle: "app", v: "fp", snap: SNAP };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });

  it("①c mois CLOS (2026-09) : une réponse du MA sur une Schicht de septembre → doit être refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t1:p0"] = { st: "abgelehnt", grund: "nachträglich", ts: "2026-09-28T05:00:00.000Z", quelle: "app", snap: SNAP };
    expect(await fehler(schreibeConf2(neu))).toMatch(/abgeschlossen|vorbei|Keine Berechtigung/);
  });

  it("② fausse procuration (stellvertretend, erfasst_von) écrite par le MA → doit être refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t2:p0"] = { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app",
      stellvertretend: true, erfasst_von: "Einsatzleitung Probe" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });

  it("③ refus sans motif (Wortlaut : motif obligatoire) → doit être refusé", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t3:p0"] = { st: "abgelehnt", ts: new Date().toISOString(), quelle: "app" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });

  it("④ conf v1 « semaine entière » plus récente que conf2 (v1 l'emporte : woche.js:155-156) → doit être refusée", async () => {
    expect(await fehler(schreibeConf({ [K]: new Date().toISOString() + "|app" })))
      .toMatch(/vorbei|Keine Berechtigung/);
  });
});

describe("PS-01 · relecture : attaques supplémentaires (doivent être refusées)", () => {
  it("R1 clé inventée hors plan (b9), sans snap, semaine passée → refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b9:t1:p0"] = { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });
  it("R2 procuration posée sur une entrée existante sans changer st → refusée", async () => {
    const neu = await conf2Lesen();
    neu[`${WOCHE}_hans probe`].schichten["b0:t1:p0"] = { ...neu[K].schichten["b0:t1:p0"], stellvertretend: true, erfasst_von: "X" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });
  it("R3 effacement de l'entrée passée (offen → retirée) → refusée", async () => {
    const neu = await conf2Lesen();
    delete neu[K].schichten["b0:t1:p0"];
    expect(await fehler(schreibeConf2(neu))).toMatch(/vorbei|Keine Berechtigung/);
  });
});

describe("PS-01 · preuve que l'écriture a bien eu lieu (pas un UPDATE filtré à 0 ligne)", () => {
  it("les entrées forgées sont en base", async () => {
    const c = await conf2Lesen();
    const v1 = JSON.parse((await q("select value from public.app_state where key='state:conf'"))[0].value);
    // ROUGE tant que ①..④ passent : on attend que rien de forgé ne soit en base.
    expect({ st: c[K].schichten["b0:t1:p0"].st, proc: !!c[K].schichten["b0:t2:p0"], v1: !!v1[K] })
      .toEqual({ st: "offen", proc: false, v1: false });
  });
});
