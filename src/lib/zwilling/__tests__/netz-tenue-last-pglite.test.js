// ============================================================
//  NETZ — TENUE DE ROUTE (M3 t33p, 29.11) : banc de CHARGE de tagesbericht_netz_lage et des 5 fonctions D2, puis du noyau
//  (netzLauf), sur un monde volontairement GROS (hypothèse « prod ×10 », les tailles exactes de la prod ne sont pas lues ici) :
//    notifications 200 000 (dont 20 000 dans la fenêtre d'un passage) · dossiers funktion_folge 5 000 ·
//    state:fuhrpark 1 000 véhicules, 20 000 Ereignisse, 3 000 polices, 20 000 protocoles · Rechnungsregister 20 000 lignes ·
//    Kaskaden-Journal 5 000 · Projektierungs-Index 5 000 · baustellen 5 000.
//  Les temps sont MESURÉS (deuxième appel, cache chaud) et imprimés (ligne NETZ-LAST). Toutes les clés D2 allumées (pire cas).
//   · à ×10 : garde-fou large (5 s par appel en pglite, WASM plus lent que Postgres) — les temps sont un RELEVÉ pour M3 ;
//   · puis le même monde réduit à ×1 (un dixième de chaque liste) : 1 s par appel, l'attente de M3 (t33p).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { performance } from "node:perf_hooks";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";

const N = { glocken: 200_000, fenster: 20_000, dossiers: 5_000, fahrzeuge: 1_000, ereignisse: 20_000, policen: 3_000, protokolle: 20_000,
  rechnungen: 20_000, kaskade: 5_000, projekte: 5_000, baustellen: 5_000 };
const SCHWELLE_MS = 1000;   // ×1
const GARDE_MS = 5000;     // ×10
const tag = (n) => { const d = new Date("2026-12-01T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const TYPEN = ["wartung", "bussgeld", "panne", "unfall", "tuev"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeit = async (fn) => { await fn(); const t0 = performance.now(); const r = await fn(); return { ms: Math.round(performance.now() - t0), r }; };
const MESSUNG = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(Object.fromEntries(
    ["tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung",
      "tagesbericht:netz_bussgeld", "tagesbericht:netz_tuev", "tagesbericht:netz_rueckgabe_mangel", "tagesbericht:netz_rechnung_ueberfaellig",
      "tagesbericht:netz_rechnung_storno", "tagesbericht:netz_rechnung_bezahlt", "tagesbericht:netz_austritt",
      "tagesbericht:netz_projektierung_geprueft", "tagesbericht:netz_baustelle_abgeschlossen"].map((k) => [k, "an"])))]);
  // notifications : 180 000 anciennes, 20 000 dans la fenêtre (glocken_bis = J−1)
  await q(`insert into public.notifications (empfaenger_id, typ, titel, created_at)
    select $1::uuid, (array['arbeitsunfall','fz_panne','antrag_neu','lohn_abrechnung','fz_protokoll'])[1 + g % 5], 'x',
           case when g <= $2 then timestamptz '2026-12-01 10:00+00' - (g % 600) * interval '1 minute'
                else timestamptz '2026-10-01 10:00+00' - (g % 50000) * interval '1 minute' end
      from generate_series(1, $3) g`, [KONTEN.chefin.sub, N.fenster, N.glocken]);
  await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-11-30T12:00:00Z' where id = 1");
  const ketten = Array.from({ length: N.dossiers }, (_, i) => ({ id: `funktion_folge:arbeitsunfall:u${i}`, kette: "funktion_folge",
    kontext: { folge: { modell: { id: "arbeitsunfall" } } }, schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }] }));
  const fahrzeuge = Array.from({ length: N.fahrzeuge }, (_, i) => ({ id: `fz${i}`, status: i % 50 ? "verfuegbar" : "stillgelegt", tuevBis: tag((i % 120) - 40) }));
  const fp = { fahrzeuge,
    ereignisse: Array.from({ length: N.ereignisse }, (_, i) => ({ id: `e${i}`, fahrzeugId: `fz${i % N.fahrzeuge}`, typ: TYPEN[i % 5], datum: tag((i % 90) - 45) })),
    versicherungen: Array.from({ length: N.policen }, (_, i) => ({ id: `v${i}`, fahrzeugId: `fz${i % N.fahrzeuge}`, bis: tag((i % 400) - 30), status: "aktiv" })),
    protokolle: Array.from({ length: N.protokolle }, (_, i) => ({ id: `p${i}`, fahrzeugId: `fz${i % N.fahrzeuge}`, art: i % 2 ? "rueckgabe" : "uebernahme",
      ts: `${tag((i % 60) - 59)}T08:00:00.000Z`, maengel: i % 7 ? "keine" : `Kratzer ${i % 13}`,
      ...(i % 5 === 0 ? { formular: { version: 1, zustand: { karosserie: i % 3 ? "ok" : "mangel" } } } : {}) })) };
  const rechnreg = { rows: Array.from({ length: N.rechnungen }, (_, i) => ({ nr: `RE-${i}`, status: ["offen", "bezahlt", "storniert"][i % 3],
    faellig: tag((i % 200) - 100), datum: tag((i % 200) - 150) })) };
  const kaskade = Array.from({ length: N.kaskade }, (_, i) => ({ art: "mitarbeiter_entfernt", ziele: [`k${i}`], begonnenAm: `${tag((i % 60) - 59)}T08:00:00Z` }));
  const projekte = Array.from({ length: N.projekte }, (_, i) => ({ id: `pj${i}`, zustand: i % 2 ? "geprueft" : "entwurf", geaendert: tag((i % 60) - 59) }));
  for (const [key, v] of [["state:ketten", ketten], ["state:fuhrpark", fp], ["state:rechnreg", rechnreg],
    ["state:kaskade_journal", kaskade], ["state:projektierung_index", projekte]]) {
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  }
  await q(`insert into public.baustellen (id, name, status, updated_at)
    select gen_random_uuid(), 'B ' || g, (array['aktiv','abgeschlossen'])[1 + g % 2]::public.baustelle_status, timestamptz '2026-12-01 10:00+00' - (g % 60) * interval '1 day'
      from generate_series(1, $1) g`, [N.baustellen]);
}, 900_000);
afterAll(async () => {
  // le relevé des temps, en clair dans la sortie du banc (pour le RENDU à M3)
  console.log(`NETZ-LAST ${JSON.stringify(MESSUNG)}`);
  await db?.close();
});

describe("NETZ · banc de charge (monde « prod ×10 »)", () => {
  it("tagesbericht_netz_lage < 1 s ; elle ne rend que la fenêtre des Glocken", async () => {
    const { ms, r } = await zeit(async () => (await q("select public.tagesbericht_netz_lage('2026-12-01T12:00:00Z') r"))[0].r);
    MESSUNG.lage = ms;
    expect(r.dossiers.length).toBe(N.dossiers);
    expect(r.glocken.length).toBeLessThanOrEqual(5 * 600);   // distinct (typ, objet) de la fenêtre seulement
    expect(ms, `lage ${ms} ms`).toBeLessThan(SCHWELLE_MS);
  }, 300_000);

  it("×10 : chaque fonction D2 sous le garde-fou (relevé des temps), toutes les clés allumées", async () => {
    for (const g of NETZ_EREIGNIS_GRUPPEN) {
      const { ms, r } = await zeit(async () => (await q(`select public.tagesbericht_netz_ereignisse_${g}() r`))[0].r);
      MESSUNG[`${g}_x10`] = ms;
      expect(Array.isArray(r), g).toBe(true);
      expect(ms, `${g} ${ms} ms`).toBeLessThan(GARDE_MS);
    }
  }, 300_000);

  it("×10 : le noyau (netzLauf) sur la LAGE complète, sous le garde-fou ; il plafonne à MAX_ZEILEN", async () => {
    const lage = (await q("select public.tagesbericht_netz_lage('2026-12-01T12:00:00Z') r"))[0].r;
    const antworten = [];
    for (const g of NETZ_EREIGNIS_GRUPPEN) antworten.push({ gruppe: g, data: (await q(`select public.tagesbericht_netz_ereignisse_${g}() r`))[0].r });
    lage.ereignisse = ereignisseSammeln(antworten).ereignisse;
    MESSUNG.ereignisse = lage.ereignisse.length;
    lage.entscheidungen = DRAHT_VORSCHLAEGE.map((d) => ({ draht_id: d.id, entscheidung: "ja", stufe: 1 }));
    // un modèle par Ablauf visé (le monde n'en a pas) : le noyau produit vraiment des lignes, jusqu'au plafond
    lage.funktionen = [{ id: "f", name: "f" }];
    lage.ablaeufe = [...new Set(DRAHT_VORSCHLAEGE.map((d) => d.nach))].map((id) => ({ id, name: id,
      schritte: [1, 2, 3].map((nr) => ({ nr, funktion_id: "f", titel: `${id} ${nr}`, frist_werktage: 1 })) }));
    const t0 = performance.now();
    const r = netzLauf({ lage, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    MESSUNG.kern_x10 = Math.round(performance.now() - t0);
    MESSUNG.zeilen = r.zeilen.length; MESSUNG.gekappt = r.zaehler.gekappt;
    expect(r.zeilen.length).toBe(500);          // le monde donne bien plus : le plafond MAX_ZEILEN tient
    expect(r.zaehler.gekappt).toBe(true);
    expect(MESSUNG.kern_x10, `kern ${MESSUNG.kern_x10} ms`).toBeLessThan(GARDE_MS);
  }, 300_000);
  it("×1 (un dixième de chaque liste) : chaque fonction D2 < 1 s", async () => {
    const zehntel = (a) => a.slice(0, Math.ceil(a.length / 10));
    for (const key of ["state:fuhrpark", "state:rechnreg", "state:kaskade_journal", "state:projektierung_index"]) {
      const v = (await q("select value from public.app_state where key = $1", [key]))[0].value;
      const o = typeof v === "string" ? JSON.parse(v) : v;
      const klein = Array.isArray(o) ? zehntel(o) : Object.fromEntries(Object.entries(o).map(([k, x]) => [k, Array.isArray(x) ? zehntel(x) : x]));
      await q("update public.app_state set value = $2 where key = $1", [key, JSON.stringify(klein)]);
    }
    for (const g of NETZ_EREIGNIS_GRUPPEN) {
      const { ms } = await zeit(async () => (await q(`select public.tagesbericht_netz_ereignisse_${g}() r`))[0].r);
      MESSUNG[`${g}_x1`] = ms;
      expect(ms, `${g} ${ms} ms`).toBeLessThan(SCHWELLE_MS);
    }
    // le noyau à ×1 : les faits du monde réduit, un dixième des dossiers
    const lage = (await q("select public.tagesbericht_netz_lage('2026-12-01T12:00:00Z') r"))[0].r;
    const antworten = [];
    for (const g of NETZ_EREIGNIS_GRUPPEN) antworten.push({ gruppe: g, data: (await q(`select public.tagesbericht_netz_ereignisse_${g}() r`))[0].r });
    Object.assign(lage, { ereignisse: ereignisseSammeln(antworten).ereignisse, dossiers: lage.dossiers.slice(0, N.dossiers / 10),
      entscheidungen: DRAHT_VORSCHLAEGE.map((d) => ({ draht_id: d.id, entscheidung: "ja", stufe: 1 })), funktionen: [{ id: "f", name: "f" }],
      ablaeufe: [...new Set(DRAHT_VORSCHLAEGE.map((d) => d.nach))].map((id) => ({ id, name: id,
        schritte: [1, 2, 3].map((nr) => ({ nr, funktion_id: "f", titel: `${id} ${nr}`, frist_werktage: 1 })) })) });
    const t0 = performance.now();
    netzLauf({ lage, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    MESSUNG.kern_x1 = Math.round(performance.now() - t0);
    expect(MESSUNG.kern_x1, `kern ${MESSUNG.kern_x1} ms`).toBeLessThan(SCHWELLE_MS);
  }, 300_000);
});
