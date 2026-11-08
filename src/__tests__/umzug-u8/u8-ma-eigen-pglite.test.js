// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — EIGEN-WEG DES MITARBEITER-KONTOS.
//  Die Schlüssel von U8 in lib/kvEigen.js EIGEN_SCHLUESSEL (state:notation,
//  state:fahrgemeinschaft, state:fahrgemeinschaften,
//  state:fahrgemeinschaft_vorschlaege, state:fahrgemeinschaft_probleme)
//  liest ein MA-Konto « en part » (app_state_eigen_lesen) und schreibt sie
//  über app_state_eigen_schreiben. Die Tür (kv_zeilen_setzen) schreibt die
//  KV-Kopie mit den Rechten des Aufrufers : ein MA bekäme 42501. Deshalb
//  geht ein « en part » gelesener Schlüssel NIE durch die Tür (u8Anmelden :
//  !alsTeilGelesen(key)). Bank als MA-Konto unter RLS (role authenticated,
//  Profil mitarbeiter) : Schalter AUS und EIN → beide über
//  app_state_eigen_schreiben, 0 Fehler, keine Tür.  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, admin, nachweis } from "./_zwei-geraete.js";

vi.setConfig({ testTimeout: 180000 });
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MA = "00000000-0000-4000-8000-0000000c8803";
const WERTE = {
  "state:fahrgemeinschaft": { fahrten: [
    { id: "f1", datum: "2026-11-02", baustelle: "Nord", abfahrtOrt: "Annaplatz 1", fahrerId: "m-1", fahrerName: "Anna Muster", plaetze: 3, mitfahrer: [] },
    { id: "f2", datum: "2026-11-02", baustelle: "Süd", abfahrtOrt: "Bertweg 5", fahrerId: "m-2", fahrerName: "Bert Beispiel", plaetze: 3, mitfahrer: [] }] },
  "state:fahrgemeinschaften": { fahrgemeinschaften: [
    { id: "g1", datum: "2026-11-02", baustelle: "Nord", fahrer: { maId: "m-1", name: "Anna Muster" }, mitfahrer: [], status: "Bestätigt" }] },
  "state:fahrgemeinschaft_vorschlaege": { vorschlaege: [
    { id: "v1", datum: "2026-11-02", baustelle: "Nord", fahrer: { maId: "m-1", name: "Anna Muster" }, mitfahrer: [] }], stand: "2026-10-27T08:00:00Z" },
  "state:fahrgemeinschaft_probleme": { probleme: [
    { id: "p1", fgId: "f1", typ: "sonstiges", text: "Anna Muster (Nord 2026-11-02): Reifen", status: "offen", von: "Anna Muster" },
    { id: "p2", fgId: "f2", typ: "sonstiges", text: "Bert Beispiel (Süd 2026-11-02): krank", status: "offen", von: "Bert Beispiel" }] },
  "state:notation": { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [], regeln: null },
  // KV-DROITS A10 (07.11.2026, 20261108100300) : le lien du registre se lit en part (ses fiches) — le MA n'en a aucune ici.
  "state:dokumentregister_zeiger": [{ id: "z1", wurzel: "w-fremd", ziel: "akte" }],
};
const DOMAENE = { "state:fahrgemeinschaft": "fahrgemeinschaft", "state:fahrgemeinschaften": "fahrgemeinschaften",
  "state:fahrgemeinschaft_vorschlaege": "fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme": "fahrgemeinschaft_probleme",
  "state:notation": "notation", "state:dokumentregister_zeiger": "dokumentregister_zeiger" };
// Die Geste des MA je Schlüssel : Problem melden (hängt an) ; sonst die eigene Part unverändert zurück.
const GESTE = {
  "state:fahrgemeinschaft_probleme": (t) => ({ ...t, probleme: [...(t.probleme || []),
    { id: "p9", fgId: "f1", typ: "passagier_offen", text: "Anna Muster (Nord 2026-11-02): verspätet", status: "offen", von: "Anna Muster" }] }),
};

let MAS;   // Browser des MA (eigener Modulgraph)
beforeAll(async () => {
  await buehne({ domaenen: Object.values(DOMAENE), werte: WERTE });
  await admin("insert into auth.users (id, email) values ($1, 'anna@u8.test')", [MA]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, 'anna@u8.test', 'mitarbeiter', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] })]);
  for (const d of Object.values(DOMAENE)) await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  vi.resetModules();
  G.sub = MA;
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  const flag = await import("../../data/backendFlag.js");
  S.setDemo(false);
  await import("../../lib/umzug/u8Domaenen.js");
  for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25));
  MAS = { S, flag };
}, 600000);
afterAll(abbau);

async function schalter(an) {
  const karte = an ? Object.fromEntries(Object.values(DOMAENE).map((d) => ["schreib_zeile." + d, "ein"])) : null;
  if (an) await admin("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
  else await admin("delete from public.app_config where key = 'read_from'");
  MAS.flag._readFromFuerBank(karte);
}

describe("U8 · MA-Konto : Eigen-Schlüssel gehen nie durch die Tür", () => {
  for (const an of [false, true]) {
    for (const key of Object.keys(WERTE)) {
      it(`${key} · Schalter ${an ? "EIN" : "AUS"} : über app_state_eigen_schreiben, 0 Fehler, keine Tür`, async () => {
        await schalter(an);
        G.sub = MA;
        MAS.S._resetFuerTests && MAS.S._resetFuerTests();
        const teil = await MAS.S.sGet(key, null, { frisch: true });
        expect(teil, "das MA liest seine Part").toBeTruthy();
        expect(globalThis.window.storage.alsTeilGelesen(key), "« en part » gelesen").toBe(true);
        const vorher = (await admin("select version from public.app_state where key = $1", [key]))[0].version;
        G.protokoll.length = 0;
        const neu = GESTE[key] ? GESTE[key](teil) : teil;
        const e = await MAS.S.sSet(key, neu).then(() => null, (x) => x);
        expect(nachweis(e), "0 Fehler").toBeNull();
        expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "keine Tür").toEqual([]);
        expect(G.protokoll.filter((p) => p.status >= 400), "kein 403/42501").toEqual([]);
        expect(G.protokoll.some((p) => p.rpc === "app_state_eigen_schreiben"), "der Eigen-Weg").toBe(true);
        if (GESTE[key]) {
          const voll = JSON.parse((await admin("select value from public.app_state where key = $1", [key]))[0].value);
          expect(voll.probleme.map((p) => p.id), "angehängt, das Fremde bleibt").toEqual(["p1", "p2", "p9"]);
          await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(WERTE[key]), key]);
        } else {
          expect(Number((await admin("select version from public.app_state where key = $1", [key]))[0].version)).toBeGreaterThanOrEqual(Number(vorher));
        }
      });
    }
  }
});

describe("U8 · Wache des Eigen-Wegs : jede angemeldete U8-Domäne, Mutationsprobe", () => {
  it("jeder U8-Schlüssel aus EIGEN_SCHLUESSEL ist angemeldet und trägt die Wache ; die Wache gilt für ALLE U8-Türen", async () => {
    const fs = await import("node:fs");
    const { EIGEN_SCHLUESSEL } = await import("../../lib/kvEigen.js");
    const U8 = await import("../../lib/umzug/u8Domaenen.js");
    // KV-DROITS (06.11.2026, 20261108100000) : state:unterkunft se lit en part, la MA ne l'écrit jamais (aucune règle MA) — pas de geste ici.
    // DOKU-MINEURS D-3 (07.11.2026, 20261107115200) : state:dokumentationen n'a AUCUNE part MA (« ma » : {}) ; la Dispo sans
    // montants lit et écrit en part — la même Wache `!alsTeilGelesen` la tient hors de la porte des lignes.
    const NUR_LESEN = ["state:unterkunft", "state:dokumentationen"];
    const eigen = U8.U8_ANGEMELDET.filter((d) => EIGEN_SCHLUESSEL.includes(d.key) && !NUR_LESEN.includes(d.key)).map((d) => d.key).sort();
    expect(eigen).toEqual(Object.keys(WERTE).sort());
    const quelle = fs.readFileSync("src/lib/umzug/u8Domaenen.js", "utf8");
    expect(quelle, "passt : … && !alsTeilGelesen(key)").toMatch(/passt: \(key\) => [^\n]*&& !alsTeilGelesen\(key\),/);
    expect(quelle.match(/zeilenTuerSetzen\(/g), "eine einzige Anmeldestelle (u8Anmelden)").toHaveLength(1);
  });
  // Mutationsprobe (31.10.2026, von Hand) : `&& !alsTeilGelesen(key)` entfernt → die Klausel
  // « state:fahrgemeinschaft_probleme · Schalter EIN » oben wird ROT (die Geste geht an kv_zeilen_setzen, 42501).
});
