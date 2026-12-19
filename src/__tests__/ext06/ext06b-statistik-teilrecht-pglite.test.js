// ============================================================
//  EXT-06 · 28.10.2026 — state:statistik : LES RÉGLAGES N'APPARTIENNENT QU'À
//  « kosten » — PREUVE AU SERVEUR (Koordinator #23 05:46:54Z, variante (c)).
//
//  CE QUE LA MESURE A MONTRÉ (et qui corrige la Messbank 49acf638) : la
//  Teilrecht-Regel (c) EXISTE DÉJÀ. W4 phase 2 (20261027050000, l.633–644)
//  pose sur state:statistik : kosten → tout ; verwaltung → une Zuordnung à la
//  fois ; plan → la cascade (retraits) ; sicherung (config.write) → tout ; le
//  RESTE « gleich ». `einstellungen.datev` et `einstellungen.kostenmodell` ne
//  changent donc que par kosten ou sicherung. La Messbank disait « qm, lohn,
//  verwaltung passent » parce que ses profils portaient `role 'dispo'` : hors
//  session Dispo, trg_16 se tait. Avec le décor W4 (`role 'disposition'`),
//  ils sont refusés. AUCUNE MIGRATION n'est donc posée par EXT-06.
//
//  BANC PAR LE GESTE RÉEL : chaque porte qui écrit state:statistik aujourd'hui
//  est jouée pour de vrai (magasin de démo) — Statistik (Zuordnung, eigene
//  Kosten et leur corbeille, Kostenmodell posé/rendu, réglages DATEV) et
//  Verwaltung (Kostenposition supprimée puis rendue : la Zuordnung part et
//  revient). AVANT/APRÈS relevés, puis rejoués au serveur (PGlite) par les
//  seize profils (quinze Dispo + un Mitarbeiter) :
//   ① les gestes hors réglages passent pour ceux que leur porte admet ;
//   ② einstellungen.datev ET einstellungen.kostenmodell : master, chefin,
//      statistiker passent ; tous les autres (qm, lohn, verwaltung,
//      Mitarbeiter compris) → 42501 ;
//   ③ ROUGE sans les lignes Teilrecht de state:statistik : qm, lohn,
//      verwaltung réécrivent les réglages.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const KEY = "state:statistik";
const { MEM, setDemo, sGet, sSet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { statistikRepository } = await import("../../modules/statistik/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");

const SECHZEHN = [...PROFILE, "anna"];   // anna = le Mitarbeiter du décor W4
const KOSTEN = ["master", "chefin", "statistiker"];
const DATEV = { berater: "29098", mandant: "55003", wjBeginn: "01-01", sachkontenlaenge: 4, skr: "SKR03",
  konten: { erloes: { konto: "8400", gegenkonto: "1400" } } };

/** Les gestes réels : { name, einstellungen (touche un réglage ?), vor, nach }. */
const GESTEN = [];
async function geste(name, fn) {
  const vor = structuredClone(await sGet(KEY, null));
  await fn();
  const nach = structuredClone(await sGet(KEY, null));
  expect(nach, `${name} n'a rien écrit`).not.toEqual(vor);
  // un réglage vide ({}) vaut absent — comme le juge du serveur (app_state_ma_leer)
  const leer = (x) => (x && typeof x === "object" && Object.keys(x).length ? x : null);
  const e = (v) => JSON.stringify([leer(v?.einstellungen?.datev), leer(v?.einstellungen?.kostenmodell)]);
  GESTEN.push({ name, einstellungen: e(vor) !== e(nach), vor, nach });
}

let neu, alt;
const urteil = {};   // urteil[db][geste][profil] = { ok, code }
async function spielen(db, tag) {
  urteil[tag] = {};
  for (const g of GESTEN) {
    urteil[tag][g.name] = {};
    for (const p of SECHZEHN) {
      await setzen(db, KEY, g.vor ?? {});
      const r = await aendern(db, p, KEY, () => g.nach);
      urteil[tag][g.name][p] = { ok: r.ok, code: r.code || null };
    }
  }
}

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-28T10:00:00.000Z"));
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Sina Statistik", drole: "statistiker" });
  const a = { akteur: "Sina Statistik", drole: "statistiker" };
  await geste("zuordnungSetzen", () => statistikRepository.zuordnungSetzen({ ...a, kostenId: "kp-1", status: "manuell",
    baustelle: "Musterstrecke Nord", datum: "2026-10-20" }));
  await geste("eigeneKostenSpeichern", () => statistikRepository.eigeneKostenSpeichern({ ...a, kategorie: "frei",
    kategorieFrei: "Nachunternehmer", bezeichnung: "Fremdleistung", betrag: 480, datum: "2026-10-20",
    baustelle: "Musterstrecke Nord", verteilungsregel: "direkt" }));
  const stId = (await sGet(KEY, null)).eigeneKosten[0].id;
  await geste("eigeneKostenLoeschen", () => statistikRepository.eigeneKostenLoeschen(stId, a.akteur, { drole: a.drole, grund: "Doppelt erfasst" }));
  await geste("eigeneKostenWiederherstellen", () => statistikRepository.eigeneKostenWiederherstellen({ ...a, id: stId, grund: "Doch richtig" }));
  await geste("kostenmodellSetzen", () => statistikRepository.kostenmodellSetzen({ ...a, kategorie: "material", wirkung: "pauschal_umsatz", monat: "2026-10" }));
  await geste("kostenmodellZuruecksetzen", () => statistikRepository.kostenmodellZuruecksetzen({ ...a, kategorie: "material", monat: "2026-10", grund: "Zurück zur Regel" }));
  await geste("datevEinstellungenSetzen", () => statistikRepository.datevEinstellungenSetzen({ ...a, datev: DATEV }));
  // la Verwaltung : sa Kostenposition part (la Zuordnung du Statistiker avec), puis revient
  const V = (await sGet("state:verwaltung", null)) || {};
  await sSet("state:verwaltung", { ...V, kostenPositionen: [{ id: "kp-1", bezeichnung: "Schotter", kategorie: "material",
    betrag: 120, datum: "2026-10-20", baustelle: "Musterstrecke Nord" }] });
  setVerlaufAkteur({ name: "Vera Verwaltung", drole: "verwaltung" });
  await geste("verwaltung.kostenLoeschen", () => verwaltungRepository.kostenLoeschen("kp-1", { grund: "Falsch gebucht", akteur: "Vera Verwaltung" }));
  await geste("verwaltung.kostenWiederherstellen", () => verwaltungRepository.kostenWiederherstellen({ id: "kp-1",
    grund: "Doch richtig", akteur: "Gerd Führung", drole: "chefin" }));
  setDemo(false);
  vi.useRealTimers();
  neu = await r32Base();
  // le contre-banc : la même base, sans les lignes Teilrecht de state:statistik
  alt = await r32Base();
  await alt.query("delete from public.app_state_teilrecht where grundschluessel = $1", [KEY]);
  await spielen(neu, "neu");
  await spielen(alt, "alt");
}, 600000);
afterAll(async () => { if (neu) await neu.close(); if (alt) await alt.close(); setDemo(false); });

describe("state:statistik — les gestes réels, les seize profils", () => {
  it("prémisse : neuf gestes relevés, chacun a écrit ; trois touchent un réglage", () => {
    expect(GESTEN.map((g) => g.name)).toHaveLength(9);
    expect(GESTEN.filter((g) => g.einstellungen).map((g) => g.name))
      .toEqual(["kostenmodellSetzen", "kostenmodellZuruecksetzen", "datevEinstellungenSetzen"]);
  });
  it("la règle en place : celle de W4 phase 2 (20261027050000), rien d'autre", async () => {
    const q = "select bereich, recht from public.app_state_teilrecht where grundschluessel = $1 order by bereich";
    expect((await neu.query(q, [KEY])).rows).toEqual([
      { bereich: "kosten", recht: null }, { bereich: "plan", recht: null },
      { bereich: "sicherung", recht: "config.write" }, { bereich: "verwaltung", recht: null }]);
    // 28.10.2026 (Nachzug 3.5, Koordinator #20) : EXT-06 pose désormais deux migrations (datevPersonalnr,
    // medizinisch) — la promesse de ce banc reste entière : AUCUNE ne touche state:statistik.
    const ext06 = fs.readdirSync("supabase/migrations").filter((f) => f.includes("_ext06_"));
    expect(ext06.filter((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8").includes("state:statistik"))).toEqual([]);
  });
  it("① hors réglages : qui tient kosten passe tout ; la Verwaltung passe ses deux gestes", () => {
    for (const g of GESTEN.filter((x) => !x.einstellungen))
      for (const p of KOSTEN) expect(urteil.neu[g.name][p].ok, `${g.name} · ${p}`).toBe(true);
    for (const n of ["verwaltung.kostenLoeschen", "verwaltung.kostenWiederherstellen"])
      expect(urteil.neu[n].verwaltung.ok, n).toBe(true);
  });
  it("② les réglages (datev ET kostenmodell) : seuls master, chefin, statistiker ; les autres → 42501", () => {
    for (const g of GESTEN.filter((x) => x.einstellungen)) {
      expect(SECHZEHN.filter((p) => urteil.neu[g.name][p].ok), g.name).toEqual(KOSTEN);
      for (const p of SECHZEHN.filter((x) => !KOSTEN.includes(x)))
        // S1 (03.11.2026, 20261103180290 EIN) : le Mitarbeiter ne LIT plus la clé (hors liste blanche) — son
        // UPDATE ne trouve aucune ligne (0ROWS) au lieu d'être refusé par la policy : refus dans les deux cas.
        expect(urteil.neu[g.name][p], `${g.name} · ${p}`).toEqual({ ok: false, code: p === "anna" ? expect.stringMatching(/^(42501|0ROWS)$/) : "42501" });
    }
  });
  it("③ ROUGE sans les lignes Teilrecht : qm, lohn et verwaltung réécrivent les réglages", () => {
    for (const g of GESTEN.filter((x) => x.einstellungen))
      for (const p of ["qm", "lohn", "verwaltung"]) expect(urteil.alt[g.name][p].ok, `${g.name} · ${p}`).toBe(true);
  });
});

describe("ce que la règle ferme, ce qu'elle laisse", () => {
  it("la Verwaltung change une Zuordnung, mais pas les réglages DATEV glissés dans la même écriture", async () => {
    const basis = GESTEN.find((g) => g.name === "datevEinstellungenSetzen").nach;
    await setzen(neu, KEY, basis);
    const r = await aendern(neu, "verwaltung", KEY, (v) => ({ ...v, zuordnungen: { ...v.zuordnungen, "kp-9": { status: "bestaetigt" } },
      einstellungen: { ...v.einstellungen, datev: { ...v.einstellungen.datev, berater: "11111" } } }));
    expect(r).toMatchObject({ ok: false, code: "42501" });
    expect(r.message).toMatch(/einstellungen/);
    expect((await lesen(neu, KEY)).value).toEqual(basis);
    const z = await aendern(neu, "verwaltung", KEY, (v) => ({ ...v, zuordnungen: { ...v.zuordnungen, "kp-9": { status: "bestaetigt" } } }));
    expect(z.ok).toBe(true);
  });
  it("la Geschäftsführung (config.write) restaure tout", async () => {
    await setzen(neu, KEY, {});
    const r = await aendern(neu, "chefin", KEY, () => GESTEN.at(-1).nach);
    expect(r.ok).toBe(true);
  });
});
