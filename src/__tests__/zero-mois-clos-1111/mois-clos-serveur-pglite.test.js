// ============================================================
//  M2.chef-serveur-2 (11.11.2026) — AUDIT-1111 Lohn L23 (lohn.md:44) et gardes de
//  mois clos serveur (lohn.md:73, :121). Migrations 20261111429810 (state:nachweis)
//  et 20261111429820 (azkkorrektur, azkeinstellungen, buero, lohnsonderfall),
//  interrupteur read_from["lohn.monat_geschlossen_serveur"] = "ein" (AUS).
//  Deux mondes : SANS (les deux migrations retirées = la prod d'aujourd'hui) et AVEC.
//  Octobre 2026 clos (paie ET Büro), novembre ouvert. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const M1 = "20261111429810_m2_lohn_monat_nachweis_garde_schalter.sql";
const M2 = "20261111429820_m2_lohn_monat_azk_buero_sonderfall_garde_schalter.sql";
const NW = "state:nachweis", KO = "state:azkkorrektur", EI = "state:azkeinstellungen", BU = "state:buero", SF = "state:lohnsonderfall";
const SCHALTER = "lohn.monat_geschlossen_serveur";
const ROLLEN = [...DROLES, "ma"];

const nw = (o) => ({ azkVormonat: 4, autor: "Erfunden", datum: "2026-11-02", grund: "Übernahme", ...o });
const K = (o) => ({ id: "k-okt", maId: "bert-b", name: "Bert Beispiel", bereich: "baustelle", monat: "2026-10", stunden: 3, grund: "Nachtrag", akteur: "Erfunden", ts: "2026-11-02T08:00:00.000Z", zurueckgenommen: null, ...o });
const E = (o) => ({ id: "e-sep", ziel: "bert-b", ab: "2026-09", werte: { obergrenze: 40 }, grund: "", akteur: "Erfunden", ts: "2026-11-02T08:00:00.000Z", zurueckgenommen: null, ...o });
const ME = (o) => ({ id: "m-okt", art: "monatsentscheid", ziel: "bert-b", monat: "2026-10", werte: { aufbau: "auszahlen" }, grund: "", akteur: "Erfunden", ts: "2026-11-02T08:00:00.000Z", zurueckgenommen: null, ...o });
const B = (o) => ({ id: "b-okt", maId: "bert-b", datum: "2026-10-14", von: "08:00", bis: "16:00", stunden: 7.5, notiz: "", akteur: "Erfunden", ts: "2026-10-14T17:00:00.000Z", ...o });
const ZURUECK = { grund: "falsch", akteur: "Erfunden", ts: "2026-11-03T08:00:00.000Z" };
let SFK_OKT, SFK_NOV, SFK_OKT_NEU;   // clés de la carte Sonderfall (namens_schluessel du serveur)
const sfv = (o) => ({ grund: "Arzttermin", akteur: "Erfunden", ts: "2026-11-02T08:00:00.000Z", ...o });

let alt, neu;
let FAELLE, ERWARTET_EIN;

function faelleBauen() {
  FAELLE = {
    "Nachweis Okt : Vormonat neu (L23)": [NW, {}, { "bert-b|2026-10": nw() }],
    "Nachweis Okt : Vormonat geändert": [NW, { "bert-b|2026-10": nw() }, { "bert-b|2026-10": nw({ azkVormonat: 40 }) }],
    "Nachweis Okt : Vormonat entfernt": [NW, { "bert-b|2026-10": nw() }, {}],
    "Nachweis Büro Okt : neu": [NW, {}, { "bert-b|buero|2026-10": nw() }],
    "Nachweis Nov : neu, Okt unverändert": [NW, { "bert-b|2026-10": nw() }, { "bert-b|2026-10": nw(), "bert-b|2026-11": nw({ azkVormonat: 2 }) }],
    "AZK-Korrektur Okt : neu": [KO, [], [K()]],
    "AZK-Korrektur Okt : zurückgenommen": [KO, [K()], [K({ zurueckgenommen: ZURUECK })]],
    "AZK-Korrektur Okt → Nov verschoben": [KO, [K()], [K({ monat: "2026-11" })]],
    "AZK-Korrektur Nov : neu, Okt unverändert": [KO, [K()], [K(), K({ id: "k-nov", monat: "2026-11" })]],
    "AZK-Einstellung ab Sep : neu": [EI, [], [E()]],
    "AZK-Einstellung ab Sep : zurückgenommen": [EI, [E()], [E({ zurueckgenommen: ZURUECK })]],
    "AZK-Einstellung ab Nov : neu": [EI, [E()], [E(), E({ id: "e-nov", ab: "2026-11" })]],
    "AZK-Monatsentscheid Okt : neu": [EI, [], [ME()]],
    "AZK-Monatsentscheid Nov : neu": [EI, [], [ME({ id: "m-nov", monat: "2026-11" })]],
    "Büro Okt : eintragen": [BU, [], [B()]],
    "Büro Okt : geprüft": [BU, [B()], [B({ geprueft: { von: "Erfunden", ts: "2026-11-02T08:00:00.000Z" } })]],
    "Büro Okt : gelöscht (Papierkorb)": [BU, [B()], [B({ geloescht: true, deletedAt: "2026-11-02T08:00:00.000Z", loeschGrund: "doppelt" })]],
    "Büro Okt → Nov verschoben": [BU, [B()], [B({ datum: "2026-11-04" })]],
    "Büro Nov : eintragen, Okt unverändert": [BU, [B()], [B(), B({ id: "b-nov", datum: "2026-11-04" })]],
    "Büro Aug (wieder geöffnet) : eintragen": [BU, [], [B({ id: "b-aug", datum: "2026-08-12" })]],
    "Sonderfall Okt : setzen": [SF, {}, { [SFK_OKT]: sfv() }],
    "Sonderfall Okt : aufheben": [SF, { [SFK_OKT]: sfv() }, {}],
    "Sonderfall Okt : Grund geändert": [SF, { [SFK_OKT]: sfv() }, { [SFK_OKT]: sfv({ grund: "anders" }) }],
    "Sonderfall Nov : setzen": [SF, { [SFK_OKT]: sfv() }, { [SFK_OKT]: sfv(), [SFK_NOV]: sfv() }],
    "Sonderfall Okt : Umbenennung (Kopie, gleicher Wert)": [SF, { [SFK_OKT]: sfv() }, { [SFK_OKT]: sfv(), [SFK_OKT_NEU]: sfv() }],
    "Sonderfall Okt : anderer Name, anderer Wert": [SF, { [SFK_OKT]: sfv() }, { [SFK_OKT]: sfv(), [SFK_OKT_NEU]: sfv({ grund: "erfunden" }) }],
  };
  const zu = new Set(["Nachweis Okt : Vormonat neu (L23)", "Nachweis Okt : Vormonat geändert", "Nachweis Okt : Vormonat entfernt",
    "Nachweis Büro Okt : neu", "AZK-Korrektur Okt : neu", "AZK-Korrektur Okt : zurückgenommen", "AZK-Korrektur Okt → Nov verschoben",
    "AZK-Einstellung ab Sep : neu", "AZK-Einstellung ab Sep : zurückgenommen", "AZK-Monatsentscheid Okt : neu",
    "Büro Okt : eintragen", "Büro Okt : geprüft", "Büro Okt : gelöscht (Papierkorb)", "Büro Okt → Nov verschoben",
    "Sonderfall Okt : setzen", "Sonderfall Okt : aufheben", "Sonderfall Okt : Grund geändert", "Sonderfall Okt : anderer Name, anderer Wert"]);
  ERWARTET_EIN = Object.fromEntries(Object.keys(FAELLE).map((k) => [k, zu.has(k) ? "42501" : "ok"]));
}

async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } })]);
  await db.query("insert into public.app_state (key, value, version) values ('state:bueroabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { monat: "2026-10", status: "geschlossen", von: "Erfunden" }, "2026-08": { monat: "2026-08", status: "offen", historie: [{ aktion: "geoeffnet" }] } })]);
}
const stabil = (v) => (Array.isArray(v) ? v.map(stabil) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
const gleich = (a, b) => JSON.stringify(stabil(a)) === JSON.stringify(stabil(b));
/** Écrit `wert` sous `key` dans la session de `wer`, partant de `start` (transaction annulée) :
 *  "ok" (écrit), "ok·still" (accepté mais une garde antérieure a gardé l'ancienne valeur : écriture muette d'aujourd'hui), ou SQLSTATE. */
async function schreibe(db, wer, key, start, wert, { upsert = false } = {}) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(start)]);
    const r = await als(db, wer, async () => {
      await db.exec("savepoint s");
      try {
        if (upsert) await db.query("insert into public.app_state (key, value, version) values ($2, $1, 2) on conflict (key) do update set value = excluded.value, version = 2", [JSON.stringify(wert), key]);
        else await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), key]);
        return "ok";
      } catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message); }
    });
    if (r !== "ok") return r;
    const v = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return v && gleich(JSON.parse(v.value), wert) ? "ok" : "ok·still";
  } finally { await db.exec("rollback"); }
}
const schalter = (db, ein) => db.exec(ein
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "ein"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "ein"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
async function matrix(db, wer) { const o = {}; for (const [k, [key, a, b]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, key, a, b); return o; }
/** Les rôles qui écrivent la clé dans le monde SANS (AUS) : les écrivains légitimes d'aujourd'hui. */
async function schreiber(db, key) {
  const [, a, b] = Object.values(FAELLE).find(([k]) => k === key);   // le premier cas de la clé (mois clos), joué dans le monde SANS
  const out = []; for (const w of ROLLEN) if (await schreibe(db, w, key, a, b) === "ok") out.push(w);
  return out;
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [M1, M2] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
  const nk = async (n) => (await neu.query("select public.namens_schluessel($1) k", [n])).rows[0].k;
  SFK_OKT = `${await nk("Bert Beispiel")}|2026-10-14`;
  SFK_NOV = `${await nk("Bert Beispiel")}|2026-11-04`;
  SFK_OKT_NEU = `${await nk("Bert Neuname")}|2026-10-14`;
  faelleBauen();
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("zero-mois-clos-1111 · mois de paie clos : gardes serveur (interrupteur AUS)", () => {
  it("AVANT (monde SANS 429810/429820) : constat L23 — le Lohn écrit l'AZK Vormonat d'octobre (clos) ; et les 4 autres clés", async () => {
    const m = await matrix(alt, "lohn");
    for (const k of ["Nachweis Okt : Vormonat neu (L23)", "AZK-Korrektur Okt : neu", "AZK-Einstellung ab Sep : neu",
      "Büro Okt : eintragen", "Sonderfall Okt : setzen"]) expect(m[k], k).toBe("ok");
  });

  it("AUS (défaut) : identique à aujourd'hui, 16 profils × 26 cas", async () => {
    for (const w of ROLLEN) expect(await matrix(neu, w), w).toEqual(await matrix(alt, w));
  });

  it("EIN : mois clos refusé (42501), mois ouvert et mois rouvert inchangés, renommage passe — pour chaque écrivain d'aujourd'hui", async () => {
    const schreibend = new Set();
    for (const key of [NW, KO, EI, BU, SF]) for (const w of await schreiber(alt, key)) schreibend.add(w);
    // droits de prod (rollenrechte-produktion.json) : master, chefin, lohn écrivent réellement les 5 clés ;
    // teamleiter / einsatzleiter reçoivent « ok » sans rien écrire (garde antérieure, écriture muette d'aujourd'hui)
    expect([...schreibend].sort()).toEqual(["chefin", "lohn", "master"]);
    await schalter(neu, true);
    try {
      for (const w of schreibend) {
        const m = await matrix(neu, w); const aus = await matrix(alt, w);
        for (const k of Object.keys(FAELLE)) {
          // un profil qui n'écrit pas la clé aujourd'hui reste refusé avec le MÊME code
          if (aus[k] !== "ok") expect(m[k], `${w} · ${k}`).toBe(aus[k]);
          else expect(m[k], `${w} · ${k}`).toBe(ERWARTET_EIN[k]);
        }
      }
    } finally { await schalter(neu, false); }
  });

  it("EIN : qui ne peut pas écrire reste refusé comme avant (même code)", async () => {
    await schalter(neu, true);
    try { for (const w of ROLLEN) { const an = await matrix(neu, w), aus = await matrix(alt, w); for (const k of Object.keys(FAELLE)) if (aus[k] !== "ok") expect(an[k], `${w} · ${k}`).toBe(aus[k]); } }
    finally { await schalter(neu, false); }
  });

  it("EIN : le message est allemand et nomme le mois (paie et Büro)", async () => {
    await schalter(neu, true);
    try {
      const msg = async (key, a, b) => {
        await neu.exec("begin");
        try {
          await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(a)]);
          return await als(neu, "lohn", async () => {
            await neu.exec("savepoint s");
            try { await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(b), key]); return "ok"; }
            catch (e) { await neu.exec("rollback to savepoint s"); return `${e.code} ${e.message}`; }
          });
        } finally { await neu.exec("rollback"); }
      };
      expect(await msg(NW, {}, { "bert-b|2026-10": nw() })).toBe("42501 Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen");
      expect(await msg(EI, [], [E()])).toBe("42501 Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen");
      expect(await msg(BU, [], [B()])).toBe("42501 Büro-Monat 2026-10 ist geschlossen — zuerst den Büro-Monat wieder öffnen");
    } finally { await schalter(neu, false); }
  });

  it("EIN : un upsert (insert … on conflict) qui garde octobre tel quel et ajoute novembre passe ; qui change octobre est refusé", async () => {
    await schalter(neu, true);
    try {
      const [, a, b] = FAELLE["Nachweis Nov : neu, Okt unverändert"];
      expect(await schreibe(neu, "lohn", NW, a, b, { upsert: true })).toBe("ok");
      const [, a2, b2] = FAELLE["Nachweis Okt : Vormonat geändert"];
      expect(await schreibe(neu, "lohn", NW, a2, b2, { upsert: true })).toBe("42501");
      const [, a3, b3] = FAELLE["Büro Nov : eintragen, Okt unverändert"];
      expect(await schreibe(neu, "lohn", BU, a3, b3, { upsert: true })).toBe("ok");
    } finally { await schalter(neu, false); }
  });

  it("EIN · écrivains légitimes : le Lohn qui ROUVRE octobre écrit ; le monde démo juge par sa propre clôture", async () => {
    await schalter(neu, true);
    try {
      await neu.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'",
        [JSON.stringify({ "2026-10": { status: "offen", wiedergeoeffnetGrund: "Nachtrag" } })]);
      await neu.query("update public.app_state set value = $1 where key = 'state:bueroabschluss'",
        [JSON.stringify({ "2026-10": { monat: "2026-10", status: "offen" } })]);
      for (const k of ["Nachweis Okt : Vormonat neu (L23)", "AZK-Korrektur Okt : neu", "AZK-Einstellung ab Sep : neu",
        "AZK-Monatsentscheid Okt : neu", "Büro Okt : eintragen", "Sonderfall Okt : setzen", "Sonderfall Okt : aufheben"]) {
        const [key, a, b] = FAELLE[k];
        expect(await schreibe(neu, "lohn", key, a, b), `rouvert · ${k}`).toBe("ok");
      }
      await decor(neu);
      // monde démo : demo:state:monatsabschluss sans mois clos → demo:state:nachweis d'octobre comme AUS ; clos → refusé
      const demoAlt = await schreibe(alt, "lohn", "demo:state:nachweis", {}, { "bert-b|2026-10": nw() });
      await neu.query("insert into public.app_state (key, value, version) values ('demo:state:monatsabschluss', '{}', 1) on conflict (key) do update set value = '{}'");
      expect(await schreibe(neu, "lohn", "demo:state:nachweis", {}, { "bert-b|2026-10": nw() })).toBe(demoAlt);
      await neu.query("update public.app_state set value = $1 where key = 'demo:state:monatsabschluss'", [JSON.stringify({ "2026-10": { status: "geschlossen" } })]);
      expect(await schreibe(neu, "lohn", "demo:state:nachweis", {}, { "bert-b|2026-10": nw() })).toBe(demoAlt === "ok" ? "42501" : demoAlt);
    } finally {
      await neu.query("delete from public.app_state where key = 'demo:state:monatsabschluss'");
      await decor(neu); await schalter(neu, false);
    }
  });

  it("EIN · écrivains légitimes : le serveur sans claims (migration, cron) et service_role passent", async () => {
    await schalter(neu, true);
    try {
      await neu.exec("begin");
      try {
        await neu.query("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do update set value = '{}'", [NW]);
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify({ "bert-b|2026-10": nw() }), NW]);
        await neu.query("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do update set value = '[]'", [BU]);
        await neu.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify([B()]), BU]);
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify({ "bert-b|2026-10": nw({ azkVormonat: 1 }) }), NW]);
        expect(JSON.parse((await neu.query("select value from public.app_state where key = $1", [NW])).rows[0].value)["bert-b|2026-10"].azkVormonat).toBe(1);
      } finally { await neu.exec("rollback"); await neu.query("select set_config('request.jwt.claims', '', false)"); }
    } finally { await schalter(neu, false); }
  });

  it("EIN · écrivain légitime : mitarbeiter_umbenennen recopie le Sonderfall d'octobre (clos) sous le nom neuf — même résultat qu'AUS", async () => {
    const umbenennen = async (db) => {
      await db.exec("begin");
      try {
        await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
          [JSON.stringify({ mitarbeiter: [{ id: "bert-b", name: "Bert Beispiel", aktiv: true }] })]);
        await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value",
          [SF, JSON.stringify({ [SFK_OKT]: sfv() })]);
        const r = await als(db, "master", async () => {
          await db.exec("savepoint u");
          try { await db.query("select public.mitarbeiter_umbenennen('bert-b', 'Bert Beispiel', 'Bert Neuname')"); return "ok"; }
          catch (e) { await db.exec("rollback to savepoint u"); return e.code || e.message; }
        });
        const karte = JSON.parse((await db.query("select value from public.app_state where key = $1", [SF])).rows[0].value);
        return { r, karte };
      } finally { await db.exec("rollback"); }
    };
    const aus = await umbenennen(alt);
    expect(aus.r).toBe("ok");
    expect(Object.keys(aus.karte).sort()).toEqual([SFK_OKT, SFK_OKT_NEU].sort());
    await schalter(neu, true);
    try { expect(await umbenennen(neu)).toEqual(aus); } finally { await schalter(neu, false); }
  });

  it("retour AUS : après EIN puis AUS, identique au monde SANS (profil lohn, 26 cas)", async () => {
    await schalter(neu, true); await schalter(neu, false);
    expect(await matrix(neu, "lohn")).toEqual(await matrix(alt, "lohn"));
  });

  it("les migrations se rejouent ; un déclencheur chacune ; gardes non exécutables par un compte ; sonde alignée", async () => {
    const SQL1 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", M1), "utf8");
    const SQL2 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", M2), "utf8");
    await neu.exec("begin");
    try { await neu.exec(SQL1); await neu.exec(SQL2); await neu.exec(SQL1); await neu.exec(SQL2); } finally { await neu.exec("rollback"); }
    const t = (await neu.query("select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname in ('trg_17_lohn_monat_nachweis', 'trg_17_lohn_monat_listen') order by tgname")).rows.map((r) => r.tgname);
    expect(t).toEqual(["trg_17_lohn_monat_listen", "trg_17_lohn_monat_nachweis"]);
    for (const f of ["lohn_monat_nachweis_garde()", "lohn_monat_listen_garde()"]) {
      expect((await neu.query(`select has_function_privilege('authenticated', 'public.${f}', 'execute') x`)).rows[0].x, f).toBe(false);
      expect((await neu.query(`select has_function_privilege('anon', 'public.${f}', 'execute') x`)).rows[0].x, f).toBe(false);
    }
    for (const f of ["lohn_monat_geschlossen_serveur_an()", "lohnmonat_geschlossen_ab(text, text)", "buero_kv_monat_geschlossen(text, text)"]) {
      expect((await neu.query(`select has_function_privilege('anon', 'public.${f}', 'execute') x`)).rows[0].x, f).toBe(false);
      expect((await neu.query(`select p.prosecdef and array_to_string(p.proconfig, ',') like '%search_path=public, pg_temp%' x from pg_proc p where p.oid = 'public.${f}'::regprocedure`)).rows[0].x, f).toBe(true);
    }
    const p = (await neu.query("select public.dokumente_probe_paritaet() p")).rows[0].p;
    expect([p.fehlt, p.zuviel]).toEqual([[], []]);
  });
});
