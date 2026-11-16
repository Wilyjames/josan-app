// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D4 — LE RAPPEL AUTOMATIQUE NE VISAIT PERSONNE.
//
//  Mesure de prod (06.11) : deadline_bestaetigung_h et
//  erinnerung_stufen_intervall_h ne servaient que sur la table zuweisungen,
//  que la prod n'écrit pas (0 ligne) ; state:erinner = 0 relance.
//  Règle : des rappels sur les données réelles — state:wa (envoyé), state:conf2
//  (répondu), les tables du plan — par la cloche, une fois par palier, sans
//  doublon, jamais la nuit, portés par la tâche quotidienne ma-fristen-glocken.
//  Tour 2 (relecture B, décisions de la coordination) :
//   · paliers en JOURS DE BERLIN : palier 1 au premier passage de J+1 de
//     l'envoi, palier 2 à J+3, jamais après le début de la Schicht ;
//   · cloche STABLE par palier (aucun compte dans le texte ni les daten) : un
//     palier posé reste intact quand le nombre de Schichten ouvertes baisse ;
//   · state:conf2 absent ou illisible = quelle_unlesbar, journalisé, aucune cloche ;
//   · un \u0000 dans un motif libre ne coupe pas le passage.
//  Migration 20261106120600, jouée APRÈS les six migrations droits-fuites.
//  DONNÉES INVENTÉES.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9700;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-0000000d4a0${n}`;
const TAG = "09.11-15.11.26";
const ALT = "26.10-01.11.26";
const GESENDET = "2026-11-05T09:00:00.000Z";   // 05.11, 10:00 à Berlin
const lauf = async (jetzt) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [jetzt])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const alle = async () => (await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`)).n;
const zeile = async (quelle) => eins(`select created_at, gelesen_am, text, daten, titel from public.notifications where quelle_id = $1`, [quelle]);
const tagRoh = (status = "") => ["07:00-15:00", "Kunde", "A-1", "", "", "", status];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const P1 = `bestaetigung-erinnerung:${TAG}:m1:1`;
const P2 = `bestaetigung-erinnerung:${TAG}:m1:2`;
let CONF2;

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`Strecke ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id`,
    [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 6) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, $2, $3)`, [s, pi, JSON.stringify(z)]);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const leute = [["Anna Eins", "m1"], ["Bert Zwei", "m2"], ["Cora Drei", "m3"], ["Dora Vier", "m4"], ["Emil Fuenf", "m5"]];
  for (const [i, [name, m]] of leute.entries()) {
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@d4.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@d4.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  }
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-11-09", [
    [0, tagRoh(), [[0, zelle("Anna Eins", "m1")], [1, zelle("Bert Zwei")], [2, zelle("Cora Drei", "m3")], [3, zelle("Dora Vier", "m4")]]],
    [1, tagRoh(), [[0, zelle("Anna Eins", "m1")]]],
    [2, tagRoh("Storniert"), [[0, zelle("Anna Eins", "m1")]]],
  ]);
  await woche(ALT, "2026-10-26", [[0, tagRoh(), [[0, zelle("Emil Fuenf", "m5")]]]]);   // semaine passée, jamais confirmée
  await kv("state:wa", { [`${TAG}_anna eins`]: GESENDET, [`${TAG}_bert zwei`]: GESENDET, [`${TAG}_cora drei`]: GESENDET,
    [`${TAG}_dora vier`]: GESENDET, [`${ALT}_emil fuenf`]: "2026-10-24T09:00:00.000Z" });
  CONF2 = {
    [`${TAG}_bert zwei`]: { ts: GESENDET, schichten: { "b0:t0:p1": { st: "bestaetigt" } } },
    [`${TAG}_cora drei`]: { ts: GESENDET, schichten: { "b0:t0:p2": { st: "abgelehnt", grund: "krank\u0000" } } },   // refusée, motif avec \u0000
  };
  await kv("state:conf2", CONF2);
  await kv("state:conf", { [`${TAG}_dora vier`]: "2026-11-05T12:00:00.000Z|whatsapp" });   // ancien chemin : semaine entière
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("D4 · rappels de Bestätigung sur les données réelles", () => {
  it("la clé du KV est celle du client (namens_schluessel = namensSchluessel)", async () => {
    expect((await eins(`select public.namens_schluessel('  Anna   EINS ') k`)).k).toBe("anna eins");
  });
  it("droits : aucun EXECUTE pour anon ni authenticated", async () => {
    for (const rolle of ["anon", "authenticated"])
      for (const f of ["public.bestaetigung_erinnern(timestamptz)", "public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb)"])
        expect((await eins(`select has_function_privilege($1, $2, 'execute') ok`, [rolle, f])).ok, `${rolle} · ${f}`).toBe(false);
    expect((await eins(`select prosecdef from pg_proc where proname = 'bestaetigung_erinnern'`)).prosecdef).toBe(true);
  });
  it("droits-fuites (20261106120000…120500) est joué AVANT", async () => {
    const mig = migrationsListe();
    const i = mig.indexOf("20261106120600_lauf4_bestaetigung_erinnerung.sql");
    expect(i).toBeGreaterThan(-1);
    const df = mig.filter((x) => x.includes("droits_fuites"));
    // D5 (39, OUI chef-39 …kgi6) : 6 → 8 — le 38 porte aussi 120510 et 120520, toutes deux AVANT 120600 ; vérifiées par NOM et par ORDRE.
    expect(df).toEqual([
      "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql",
      "20261106120100_droits_fuites_glocke_zurueckziehen.sql",
      "20261106120200_droits_fuites_dokumente_vor_ganzer_geste.sql",
      "20261106120300_droits_fuites_ma_dokumente_meta.sql",
      "20261106120400_droits_fuites_team_kontakte.sql",
      "20261106120500_droits_fuites_b2_verwaltung_medizin.sql",
      "20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql",
      "20261106120520_droits_fuites_probe_lotb_angleichen.sql",
    ]);
    expect(df.map((f) => mig.indexOf(f))).toEqual([...df.map((f) => mig.indexOf(f))].sort((x, y) => x - y));   // l'ordre de jeu suit l'ordre des noms
    for (const f of df) expect(mig.indexOf(f), f).toBeLessThan(i);
  });
  it("jamais la nuit : 21:00 Berlin → rien", async () => {
    expect((await lauf("2026-11-05T20:00:00Z")).lauf).toBe("nacht");
    expect(await alle()).toBe(0);
  });
  it("le jour même de l'envoi (J) → rien", async () => {
    expect((await lauf("2026-11-05T13:00:00Z")).erinnert).toBe(0);
    expect(await alle()).toBe(0);
  });
  it("J+1 (06.11, 07:23 Berlin) → palier 1 pour Anna seule (Bert confirmé, Cora refusée, Dora par l'ancien state:conf, Emil semaine passée)", async () => {
    const r = await lauf("2026-11-06T06:23:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", erinnert: 1 });
    expect(await lebend()).toEqual([P1]);
    const n = await eins(`select an, empfaenger_id, titel, text, ziel, daten from public.notifications where quelle_id = $1`, [P1]);
    expect(n.an).toBe("ma:m1");
    expect(n.empfaenger_id).toBe(ID(1));
    expect(n.titel).toBe("Erinnerung: Schicht bestätigen");
    expect(n.text).not.toMatch(/\d/);
    expect(n.daten).toEqual({ erinnerung: 1 });
    expect(n.ziel).toEqual({ tab: "plan", weekTag: TAG });
  });
  it("palier posé à J+1 reste INTACT au rejeu et à J+2, alors que le nombre de Schichten ouvertes baisse", async () => {
    await db.query(`update public.notifications set gelesen_am = now() where quelle_id = $1`, [P1]);
    const avant = await zeile(P1);
    expect((await lauf("2026-11-06T15:00:00Z")).erinnert).toBe(0);
    CONF2 = { ...CONF2, [`${TAG}_anna eins`]: { ts: GESENDET, schichten: { "b0:t0:p0": { st: "bestaetigt" } } } };   // Anna répond en partie
    await kv("state:conf2", CONF2);
    expect((await lauf("2026-11-07T06:23:00Z")).erinnert).toBe(0);
    const apres = await zeile(P1);
    expect(apres.created_at).toEqual(avant.created_at);
    expect(apres.gelesen_am, "toujours lue : rien n'est reparti").toEqual(avant.gelesen_am);
    expect(await alle()).toBe(1);
  });
  it("J+3 (08.11) → palier 2, le palier 1 se retire ; rejeu le même jour : rien", async () => {
    expect((await lauf("2026-11-08T06:23:00Z")).erinnert).toBe(1);
    expect(await lebend()).toEqual([P2]);
    expect((await zeile(P2)).titel).toBe("Letzte Erinnerung: Schicht bestätigen");
    expect((await lauf("2026-11-08T12:00:00Z")).erinnert).toBe(0);
    expect(await alle()).toBe(2);
  });
  it("la tâche quotidienne ma-fristen-glocken porte le lauf (bloc « bestaetigung »)", async () => {
    const r = (await eins(`select public.ma_fristen_glocken('2026-11-08'::date) r`)).r;
    expect(r.bestaetigung).toMatchObject({ lauf: "gelaufen" });
  });
  it("jamais après le début de la Schicht : la dernière Schicht ouverte (10.11, 07:00) a commencé → le rappel se retire", async () => {
    await lauf("2026-11-10T08:00:00Z");
    expect(await lebend()).toEqual([]);
    expect(await alle()).toBe(2);
  });
  it("interrupteur read_from → rien", async () => {
    await db.exec(`update public.app_config set value = '{"bestaetigung:erinnerung_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lauf("2026-11-08T13:00:00Z")).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = '{}'::jsonb where key = 'read_from'`);
  });
  const unlesbar = async () => (await eins(`select count(*)::int n from public.event_log where typ = 'bestaetigung_erinnerung.quelle_unlesbar'`)).n;
  it("state:conf2 ABSENT → quelle_unlesbar, journalisé, aucune cloche (sinon tout le monde serait relancé)", async () => {
    const vorher = await unlesbar();
    await db.query(`delete from public.app_state where key = 'state:conf2'`);
    const r = await lauf("2026-11-06T09:00:00Z");
    expect(r).toMatchObject({ lauf: "quelle_unlesbar", journalisiert: true, unlesbar_7_tage: vorher + 1 });
    expect(await alle()).toBe(2);
    await kv("state:conf2", CONF2);
  });
  it("state:wa illisible → rien envoyé, mais JOURNALISÉ et COMPTÉ (jamais silencieux)", async () => {
    const vorher = await unlesbar();
    await db.query(`update public.app_state set value = 'kaputt' where key = 'state:wa'`);
    const r = await lauf("2026-11-08T13:00:00Z");
    expect(r).toMatchObject({ lauf: "quelle_unlesbar", journalisiert: true, unlesbar_7_tage: vorher + 1 });
    const e = await eins(`select tabelle, payload from public.event_log where typ = 'bestaetigung_erinnerung.quelle_unlesbar' order by id desc limit 1`);
    expect(e.tabelle).toBe("app_state");
    expect(e.payload.grund).toBe(r.grund);
    expect((await lauf("2026-11-08T14:00:00Z")).unlesbar_7_tage, "chaque passage illisible compte").toBe(vorher + 2);
    expect(await alle(), "et aucune cloche n'est partie").toBe(2);
  });
});

// LAUF 4 · M3 (décision de la coordination, 06.11) — « Ganze Woche » d'une
// session « John Doe » ma-7 écrit conf2 sous la clé de la CELLULE « Jon Doe » :
// le rappel serveur la compte comme confirmée. Clé de session → toujours ouverte.
describe("D4 · M3 — la Bestätigung sous la clé de la CELLULE est comptée", () => {
  const T3 = "23.11-29.11.26";
  const offen = async (conf2) => (await q(`select wk, ma_id from public.bestaetigung_offen($1::timestamptz, $2::jsonb, $3::jsonb, '{}'::jsonb)
    where tag = $4`, ["2026-11-20T08:00:00Z", JSON.stringify({ [`${T3}_jon doe`]: GESENDET }), JSON.stringify(conf2), T3]));
  it("cellule « Jon Doe » ma-7 (fiche « John Doe ») : ouverte, puis confirmée sous « jon doe » → plus rien", async () => {
    await db.exec(`insert into public.mitarbeiter (name, source_key) values ('John Doe', 'm7')`);
    await woche(T3, "2026-11-23", [[0, tagRoh(), [[0, zelle("Jon Doe", "m7")]]]]);
    expect(await offen({})).toEqual([{ wk: `${T3}_jon doe`, ma_id: "m7" }]);
    expect(await offen({ [`${T3}_jon doe`]: { schichten: { "b0:t0:p0": { st: "bestaetigt" } } } })).toEqual([]);
  });
  it("mutant : sous la clé de SESSION « john doe », D4 la voit toujours ouverte", async () => {
    expect((await offen({ [`${T3}_john doe`]: { schichten: { "b0:t0:p0": { st: "bestaetigt" } } } })).length).toBe(1);
  });
});
