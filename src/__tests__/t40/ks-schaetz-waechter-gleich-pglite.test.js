// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — LE BANC D'ÉGALITÉ AVEC L'ÉCRAN, SUR PGlite.
//  Un seul monde (PGlite, toutes les migrations, app_state rempli de DONNÉES INVENTÉES). Deux lecteurs :
//   · l'APP : schaetzQuellen.js (les portes de l'écran : planungRepository, stammdatenLesen, kraftstoffRepository,
//     distanzRepository, unterkunftRepository), le magasin servi par app_state de la MÊME base ;
//   · le SERVEUR : supabase/functions/ks-schaetz-waechter/serverQuellen.js sur la même base.
//  ① les 8 sources sont égales, sous plusieurs cartes (planung kv/dual, kraftstoff kv/tables, kvs:* kv/dual/tables) ;
//  ② bout à bout : schaetzLauf rend le MÊME lot des deux côtés ; le gardien (waechterLauf) le remet à la vraie
//     ks_schaetz_glocken_fuehren : 1 cloche ; deux passages → 1 ; AUS → rien lu au-delà de la carte ;
//  ③ les taux de paie (LOHN_FELDER) ne changent ni mitarbeiter ni preis : le serveur ne lit pas state:lohnsaetze ;
//  ④ planung=tables (et carte sans planung = TEAM_STANDARD « tables ») sans accès aux tables du plan : la source weeks
//     LÈVE → rien d'écrit. L'égalité en mode tables : ks-schaetz-waechter-tabellen-pglite (K7 24.12).
//  DIFFÉRENCES DÉCLARÉES : (a) côté app, vitest n'a pas de window.storage : la planung y lit en mode « poste »
//  (KV), ce qui est le chemin KV du serveur ; (b) la porte kv_tabellen_lesen refuse un appel sans compte : le serveur
//  lit app_state (kvQuelle.js) ; (c) aucune écriture de rapprochement (fichenAbgleichen, tabellenAbgleichen) côté serveur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";

const h = vi.hoisted(() => ({ db: null, karte: {}, lesungen: [], fzZeilen: [] }));
const lies = async (key) => { h.lesungen.push(key); const r = (await h.db.query("select value from public.app_state where key = $1", [key])).rows; return r.length && r[0].value != null ? JSON.parse(r[0].value) : null; };
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  const kopie = (v) => JSON.parse(JSON.stringify(v ?? null));
  return { ...m,
    sGet: async (key, fb) => { const v = await lies(key); return v == null ? kopie(fb) : v; },
    sGetStand: async (key, fb) => { const v = await lies(key); return { wert: v == null ? kopie(fb) : v, gefallen: null }; },
    sGetViele: async (keys, fb) => { const o = {}; for (const k of keys) { const v = await lies(k); o[k] = v == null ? kopie(fb) : v; } return o; },
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: (d) => (h.karte[d] === "tables" ? "tables" : "kv") }));
vi.mock("../../supabase.js", () => {
  const kette = () => { const k = {}; for (const m of ["select", "neq", "order", "eq", "in", "not", "is"]) k[m] = () => k;
    k.then = (ok, nein) => Promise.resolve({ data: JSON.parse(JSON.stringify(h.fzZeilen)), error: null }).then(ok, nein); return k; };
  return { supabase: { from: () => kette(), rpc: async () => ({ data: null, error: { code: "PGRST202" } }), auth: {} } };
});

import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { schaetzQuellen } from "../../modules/kraftstoff/schaetzQuellen.js";
import { schaetzLauf } from "../../modules/kraftstoff/schaetzLauf.js";
import { packWeek } from "../../lib/woche.js";
import { normSd } from "../../lib/lohn.js";
import { verschmelzen } from "../../lib/lohnsaetze.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../modules/einsatzsteuerung/logic.js";
import { serverQuellen, planungModus } from "../../../supabase/functions/ks-schaetz-waechter/serverQuellen.js";
import { waechterLauf, SCHALTER } from "../../../supabase/functions/ks-schaetz-waechter/kern.js";

const KF = "00000000-0000-4000-8000-0000000a4e15";
const BAU = "Probestr. 5, 76131 Karlsruhe";
const MA = [{ id: "ma-1", name: "Testa Fahrerin", start: "Musterweg 1, 67346 Speyer" }, { id: "ma-2", name: "Probe Zwei", start: "Teststr. 9, 68159 Mannheim" }];
const T44 = "26.10-01.11.26", T45 = "02.11-08.11.26", T40 = "28.09-04.10.26";
const HEUTE = "2026-11-04";
const tagX = (n, id) => ({ gemeldet: n, maId: id, auto: "X", funktion: "SAKRA" });
const woche = (tag, monday) => ({ tag, monday, blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
  days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
  pers: [{ perDay: [tagX(MA[0].name, "ma-1"), tagX(MA[0].name, "ma-1"), {}, {}, {}, {}, {}] }] }] });
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU }, { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const WELT = (betrag) => ({
  "plan:index": [T40, T44, T45, "kaputt"],
  [`plan:week:${T44}`]: packWeek(woche(T44, "2026-10-26")),
  [`plan:week:${T45}`]: packWeek(woche(T45, "2026-11-02")),
  [`plan:week:${T40}`]: packWeek(woche(T40, "2026-09-28")),
  "app:stammdaten": { mitarbeiter: MA, preis: "2" },
  "state:lohnsaetze": { loehne: { "ma-1": { std: 17 } }, zuschlaege: {}, vma: {} },
  "state:fuelreq": { anfragen: [{ id: "a1", maId: "ma-1", name: MA[0].name, status: "angenommen", schichtId: `${T45}_0_0_0`, betragFreigegeben: betrag }],
    transaktionen: [{ id: "t1", anfrageId: "a1" }], verbrauchRegeln: { schwelleProzent: 20, wegToleranzProzent: 0 } },
  "state:fuhrpark": { fahrzeuge: [{ id: "fz-1", kennzeichen: "SP-XX 1", mitarbeiterId: "ma-1", verbrauch: 6 }, { id: "fz-0", kennzeichen: "AA-XX 0", status: "stillgelegt" }] },
  "state:distanzmatrix": { eintraege: matrix },
  "state:unterkunft": { unterkuenfte: [] },
});
const q = async (sql, p) => (await h.db.query(sql, p)).rows;
const weltSetzen = async (w) => { for (const [k, v] of Object.entries(w)) await q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]); };
const db = {
  appState: async (key) => { h.lesungen.push("srv:" + key); const r = await q("select value from public.app_state where key = $1", [key]); return r.length ? r[0].value : null; },
  tuer: async (keys) => { try { return await q("select * from public.kv_tabellen_lesen($1::text[])", [keys]); } catch { return null; } },
  fahrzeugeZeilen: async () => JSON.parse(JSON.stringify(h.fzZeilen)),
};
const NAMEN = ["weeks", "mitarbeiter", "preisEurL", "anfragen", "regeln", "fahrzeuge", "matrix", "unterkuenfte"];
const alle = async (quellen) => { const o = {}; for (const n of NAMEN) o[n] = await quellen[n](); return o; };

beforeAll(async () => {
  h.db = new PGlite({ extensions: { pgcrypto } });
  await h.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(h.db, f);
  await h.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(h.db);
  await q("insert into auth.users (id, email) values ($1, 'kf@t40e5g.test')", [KF]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@t40e5g.test', 'disposition', 'kraftstoff', 'Kara Kraft', true)", [KF]);
  await weltSetzen(WELT(40));
}, 600000);
afterAll(async () => { if (h.db) await h.db.close(); });

const KARTEN = [
  { planung: "kv" }, { planung: "dual" }, { planung: "kv", kraftstoff: "tables" },
  { planung: "kv", "kvs:unterkunft": "tables", "kvs:distanzmatrix": "dual" },
];

describe("T40 e5 · le serveur lit comme l'écran (PGlite)", () => {
  for (const karte of KARTEN) {
    it(`① 8 sources égales — ${JSON.stringify(karte)}`, async () => {
      h.karte = karte;
      h.fzZeilen = [{ id: "u1", kennzeichen: "SP-XX 1", typ: "auto", verbrauch_l_100km: 6, status: "verfuegbar", aktueller_mitarbeiter_id: "uuid-1", tuev_bis: null }];
      const app = await alle(schaetzQuellen(HEUTE));
      const srv = await alle(serverQuellen({ db, karte, heuteIsoTag: HEUTE }));
      for (const n of NAMEN) expect(srv[n], n).toEqual(app[n]);
      expect(app.weeks.map((w) => w.tag).sort()).toEqual([T44, T45].sort());
      expect(app.anfragen.length).toBe(1);
    });
  }

  it("② bout à bout : même lot ; le gardien pose 1 cloche, deux passages → 1 ; AUS → la carte seule", async () => {
    const karte = { planung: "kv" }; h.karte = karte;
    const lApp = await schaetzLauf({ quellen: schaetzQuellen(HEUTE), heuteIsoTag: HEUTE });
    const lSrv = await schaetzLauf({ quellen: serverQuellen({ db, karte, heuteIsoTag: HEUTE }), heuteIsoTag: HEUTE });
    expect(lSrv).toEqual(lApp);
    expect(lApp.lot.length).toBe(1);
    const fuehren = async (p) => (await q("select public.ks_schaetz_glocken_fuehren($1::jsonb) r", [JSON.stringify(p)]))[0].r;
    const setzen = (w) => q(`update public.app_config set value = coalesce(value,'{}'::jsonb) || $1::jsonb where key = 'read_from'`, [JSON.stringify(w)]);
    const karteLesen = async () => { h.lesungen.push("srv:read_from"); return (await q("select value from public.app_config where key = 'read_from'"))[0].value; };
    const lauf = () => waechterLauf({ karteLesen, quellenBauen: ({ karte: k, heuteIsoTag }) => serverQuellen({ db, karte: k, heuteIsoTag }), lauf: schaetzLauf, fuehren, heuteIsoTag: HEUTE });
    await setzen({ planung: "kv", [SCHALTER]: "aus" });
    h.lesungen = [];
    expect(await lauf()).toEqual({ aus: true });
    expect(h.lesungen).toEqual(["srv:read_from"]);
    await setzen({ [SCHALTER]: "an" });
    expect(await lauf()).toMatchObject({ aus: false, bereit: true, ergebnis: { gesetzt: 1 } });
    expect(await lauf()).toMatchObject({ aus: false, bereit: true, ergebnis: { gesetzt: 0 } });
    const g = await q("select empfaenger_id, quelle_id from public.notifications where typ = 'kraftstoff_ueber_schaetzung' and zurueckgezogen_am is null");
    expect(g).toEqual([{ empfaenger_id: KF, quelle_id: lApp.lot[0].id }]);
    await setzen({ [SCHALTER]: "aus" });
  });

  it("③ la paie ne change ni mitarbeiter ni preis ; le serveur ne lit pas state:lohnsaetze", async () => {
    const W = WELT(40);
    for (const ls of [null, W["state:lohnsaetze"], { loehne: { "ma-1": { std: 99 } }, funktionsZusaetze: { x: 1 }, vma: { y: 2 } }]) {
      const a = normSd(verschmelzen(W["app:stammdaten"], ls)), b = normSd(W["app:stammdaten"]);
      expect(a.mitarbeiter).toEqual(b.mitarbeiter);
      expect(+a.preis || null).toBe(+b.preis || null);
    }
    h.lesungen = [];
    await alle(serverQuellen({ db, karte: { planung: "kv" }, heuteIsoTag: HEUTE }));
    expect(h.lesungen.some((k) => k.includes("lohnsaetze"))).toBe(false);
  });

  it("④ planung=tables, ou planung absente (TEAM_STANDARD) : weeks lève, rien n'est écrit", async () => {
    expect(planungModus({})).toBe("tables");
    for (const karte of [{}, { planung: "tables" }, { planung: "n'importe" }]) {
      const taub = { ...db, planWochen: async () => { throw new Error("plan_wochen: panne"); } };
      await expect(serverQuellen({ db: taub, karte, heuteIsoTag: HEUTE }).weeks()).rejects.toThrow("plan_wochen: panne");
      const r = await schaetzLauf({ quellen: serverQuellen({ db: taub, karte, heuteIsoTag: HEUTE }), heuteIsoTag: HEUTE });
      expect(r).toMatchObject({ bereit: false, fehlt: ["weeks"], lot: [] });
    }
  });
});
