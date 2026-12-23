// ============================================================
//  23.12.2026 · PROJEKTIERUNG · D13 — LES RÉGLAGES DU PLAN SOUS LES QUATRE YEUX DU SERVEUR
//
//  Migration 20261223410000_projektierung_vier_augen_einstellungen.sql, sur
//  20261130122000, sous read_from["projektierung:vier_augen_server_1130"].
//  PGlite (en procès : aucune base n'est touchée), toutes les migrations.
//    ① sans elle : contrôler en changeant un réglage, régler puis contrôler
//       soi-même, changer un réglage d'un plan contrôlé — tout passe ;
//    ② avec elle : refusé, 42501 ; l'écran normal passe comme avant ;
//    ③ son retour rend le comportement d'avant ; deux fois posée, pareil.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { r32Base, ok, nein } from "../../../__tests__/w4/_r32.js";
import * as D from "../dossier.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";

const NAME = "20261223410000_projektierung_vier_augen_einstellungen";
const HIN = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const ZURUECK = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const A = { id: "Anna Planer", name: "Anna Planer" }, B = { id: "Bert Pruefer", name: "Bert Pruefer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const d_ = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };
const M = () => siplaModell(schulfall({ tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } } }));
let db, rev = 0, nr = 0;
const w = (wer, d) => schreiben(db, wer, "projektierung:dossier:" + d.id, { format: 1, revision: ++rev, gespeichert: T(1), dossier: d });
const PLANER = "chefin", PRUEFER = "einsatzleiter";   // deux comptes du décor
async function remis() {
  let d = d_(D.dossierAnlegen({ id: "pj-d13-" + ++nr, modell: M(), datei: null, akteur: A, zeit: T(1) })); ok(await w(PLANER, d), "anlegen");
  d = d_(D.zurPruefungGeben(d, { akteur: A, zeit: T(2) })); ok(await w(PLANER, d), "remettre"); return d;
}
const geprueft = (d) => d_(D.pruefungAbschliessen(d, { akteur: B, zeit: T(3), ergebnis: "geprueft" }));
const mitRegel = (d, s) => ({ ...d, optionen: { ...d.optionen, raeumzeitNglS: s } });
const koerper = async () => (await db.query("select prosrc from pg_proc where proname = 'projektierung_vier_augen_trg'")).rows[0].prosrc;

beforeAll(async () => {
  db = await r32Base({ ohne: [NAME + ".sql"] });
  const n = (await db.query("select count(*)::int n from public.app_config where key = 'read_from'")).rows[0].n;
  if (!n) await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb)");
  await db.query("update public.app_config set value = value || '{\"projektierung:vier_augen_server_1130\":\"an\"}'::jsonb where key = 'read_from'");
  expect(U[PLANER]).not.toBe(U[PRUEFER]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

/** Les trois contournements : ce que chacun répond. */
async function versuche() {
  let d = await remis();
  const imKontrolle = await w(PRUEFER, geprueft(mitRegel(d, 1)));                    // contrôler autre chose que ce qui est remis
  d = await remis();
  await w(PRUEFER, mitRegel(d, 1)); const selbst = await w(PRUEFER, geprueft(mitRegel(d, 1)));   // régler, puis contrôler soi-même
  d = await remis(); const g = geprueft(d); ok(await w(PRUEFER, g), "contrôle");
  const danach = await w(PLANER, mitRegel(g, 99));                                   // toucher un plan contrôlé
  return { imKontrolle, selbst, danach };
}
async function normalerWeg() {
  const d = await remis(); let g = geprueft(d); ok(await w(PRUEFER, g), "contrôle");
  for (const feld of ["bedarf", "kalkulation", "faAbschnitt1", "lfAbschnitt1"]) { g = d_(D.optionSetzen(g, { feld, wert: { a: 1 }, akteur: B, zeit: T(4) })); ok(await w(PRUEFER, g), feld); }
  g = d_(D.unterschriftSetzen(g, { rolle: "pruefer", werte: { name: "Bert" }, akteur: B, zeit: T(4) })); ok(await w(PRUEFER, g), "signature");
  g = d_(D.alsExportiertMarkieren(g, { akteur: A, zeit: T(5) })); ok(await w(PLANER, g), "sortie");
  g = d_(D.optionSetzen(g, { feld: "raeumzeitNglS", wert: 5, akteur: A, zeit: T(6) })); expect(g.version).toBe(2); ok(await w(PLANER, g), "nouvelle version");
  const z = await remis(); const zb = d_(D.optionSetzen(z, { feld: "bedarf", wert: { a: 1 }, akteur: B, zeit: T(3) }));
  ok(await w(PRUEFER, zb), "besoin pendant le contrôle"); ok(await w(PRUEFER, geprueft(zb)), "puis contrôle");
  const r = await remis(); ok(await w(PRUEFER, d_(D.pruefungAbschliessen(r, { akteur: B, zeit: T(3), ergebnis: "zurueck", grund: "x" }))), "retour au Planer");
}

describe("D13 · 20261223410000", () => {
  let vorher;
  it("① sans la migration, les trois contournements passent (le défaut)", async () => {
    vorher = await koerper();
    const v = await versuche(); for (const [k, r] of Object.entries(v)) ok(r, k);
  }, 120000);
  it("② avec elle : refusés, et le chemin de l'écran passe entier", async () => {
    await db.exec(HIN); await db.exec(HIN);   // rejouable
    const v = await versuche(); for (const [k, r] of Object.entries(v)) nein(r, k);
    await normalerWeg();
  }, 120000);
  it("② quittiert et zeichnungen comptent aussi ; une clé absente vaut un objet vide", async () => {
    const d = await remis();
    nein(await w(PRUEFER, geprueft({ ...d, zeichnungen: { 0: { seite: 9, referenzen: [] } } })), "zeichnungen");
    nein(await w(PRUEFER, geprueft({ ...d, quittiert: { "x|": { bemerkung: "ok" } } })), "quittiert");
    ok(await w(PRUEFER, geprueft({ ...d, zeichnungen: {} })), "zeichnungen leer");
  }, 60000);
  it("② la fonction d'aide n'est appelable par aucun client", async () => {
    const r = await db.query("select has_function_privilege('authenticated', 'public._projektierung_planstand(jsonb)', 'execute') a, has_function_privilege('anon', 'public._projektierung_planstand(jsonb)', 'execute') b");
    expect(r.rows[0]).toEqual({ a: false, b: false });
  });
  it("③ son retour rend le corps d'avant, à l'octet, et retire l'aide", async () => {
    await db.exec(ZURUECK); await db.exec(ZURUECK);
    expect(await koerper()).toBe(vorher);
    expect((await db.query("select count(*)::int n from pg_proc where proname = '_projektierung_planstand'")).rows[0].n).toBe(0);
    for (const [k, r] of Object.entries(await versuche())) ok(r, k);
    await normalerWeg();
  }, 120000);
});
