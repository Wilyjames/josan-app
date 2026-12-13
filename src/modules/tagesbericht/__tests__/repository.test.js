// ============================================================
//  TAGESBERICHT · BANC DE LA PORTE CLIENT ET DU MAGASIN DE DÉMO (lot A3, 24.11.2026).
//  ① les RPC du contrat §2 : noms, paramètres p_*, rien d'autre ;
//  ② les refus : { fehler, code } — le message allemand du serveur, 40001 tel quel, réseau, technique ;
//  ③ la démo : aucune requête, écrire / relire, version (40001), tâche hors fonction refusée (42501),
//     saisie jugée comme au serveur, vertretung, équipe, référentiel tout-ou-rien ;
//  ④ la démo montre chaque état d'écran ; les pannes se simulent ;
//  ⑤ alignée sur le serveur corrigé (relecture TB.2, A1 ⑧ ⑬ ⑭ ⑮ ⑯ ⑰) : jour futur, signal,
//     korrekturen sans texte, zuordnung, vertretung bornée, rejeu identique.
//  ⑥ A+2 (fiche TB.2 FICHE 2) : hinweisLesen, hinweisBestaetigen, auskunft, schwaerzen — paramètres p_* du contrat
//     §2 ter (tous passés, null compris ; aucun profil pour l'Auskunft) ; la démo rend les mêmes formes et les
//     mêmes refus, dans le même ordre que 20261125100000 ; HINWEIS_FASSUNG = tagesbericht_hinweis_fassung().
//  ⑦ D2 (étape D, clé tagesbericht:vertretung — contrat D1 à confirmer) : vertretung_lesen, vertretungsplan,
//     fenster_schreiben, kann_nicht, rang/geteilt par stamm_schreiben ; la démo : mêmes formes, mêmes refus (42501, 22023,
//     PT409 → KONFLIKT_CODE), NON-FUITE (aucun statut, aucune source, aucune catégorie) ; clé AUS = 42501 et lectures d'hier au bit près.
//  Supabase simulé (vi.mock) : aucun appel réseau. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const zustand = vi.hoisted(() => ({ demo: false, rpc: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => zustand.rpc(...a) } }));
vi.mock("../../../lib/storage.js", () => ({ get DEMO() { return zustand.demo; } }));

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  tagesberichtRepository as repo, istFehler, fehlerAus, tagNutzlast, OHNE_NETZ_TEXT,
  vertretungRepository as vrepo, VERTRETUNG_RPC, fensterNutzlast, rangOp, geteiltOp, KONFLIKT_CODE,
} from "../repository.js";
import { TEXT_MAX, HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG, AUFBEWAHRUNG } from "../konstanten.js";
import {
  demoSpeicherErstellen, _demoZuruecksetzen, demoStoerungSetzen, demoTagesbericht, DEMO_ICH, DEMO_PROFILE, DEMO_THEMEN,
} from "../demo.js";
import { feiertageLand } from "../../../lib/feiertageLand.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const KONFLIKT = "Ein anderes Gerät war schneller — bitte neu laden";
let aufrufe;
const antwort = (r) => { zustand.rpc = vi.fn(async (name, args) => { aufrufe.push([name, args]); return typeof r === "function" ? r(name, args) : r; }); };

beforeEach(() => { aufrufe = []; zustand.demo = false; antwort({ data: { ok: true }, error: null }); _demoZuruecksetzen(); });
afterEach(() => { _demoZuruecksetzen(); });

describe("① les RPC du contrat", () => {
  it("lesen → tagesbericht_lesen(p_profil, p_von, p_bis) ; profil absent = null (soi)", async () => {
    await repo.lesen({ von: "2026-11-01", bis: "2026-11-30" });
    await repo.lesen({ profil: DEMO_PROFILE.ben, von: "2026-11-01", bis: "2026-11-30" });
    expect(aufrufe).toEqual([
      ["tagesbericht_lesen", { p_profil: null, p_von: "2026-11-01", p_bis: "2026-11-30" }],
      ["tagesbericht_lesen", { p_profil: DEMO_PROFILE.ben, p_von: "2026-11-01", p_bis: "2026-11-30" }],
    ]);
  });

  it("tagSchreiben → tagesbericht_tag_schreiben(p_datum, p_tag, p_version) ; seuls les champs du contrat, texte vide = null", async () => {
    const tag = { status: "buero", von: "09:00", bis: "17:30", fremd: "x", version: 9,
      eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo", geplant: "  ", zielbezug: "", extra: 1 }] };
    await repo.tagSchreiben({ datum: "2026-11-23", tag, version: 3 });
    await repo.tagSchreiben({ datum: "2026-11-24", tag: { status: "" } });
    expect(aufrufe[0]).toEqual(["tagesbericht_tag_schreiben", { p_datum: "2026-11-23", p_version: 3,
      p_tag: { status: "buero", von: "09:00", bis: "17:30", eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo", geplant: null, zielbezug: null }] } }]);
    expect(aufrufe[1]).toEqual(["tagesbericht_tag_schreiben", { p_datum: "2026-11-24", p_version: null, p_tag: { status: null, von: null, bis: null, eintraege: [] } }]);
    expect(tagNutzlast(null)).toEqual({ status: null, von: null, bis: null, eintraege: [] });
  });

  it("team, stammLesen, stammSchreiben", async () => {
    await repo.team({ von: "2026-11-01", bis: "2026-11-30" });
    await repo.stammLesen();
    const ops = [{ art: "funktion", id: "disposition", name: "Disposition", position: 1 }];
    await repo.stammSchreiben(ops);
    expect(aufrufe).toEqual([
      ["tagesbericht_team", { p_von: "2026-11-01", p_bis: "2026-11-30" }],
      ["tagesbericht_stamm_lesen", {}],
      ["tagesbericht_stamm_schreiben", { p_ops: ops }],
    ]);
  });

  it("les noms sont écrits EN LITTÉRAL dans le code (relevés de la maison), et chacun existe dans SA migration (lot 1, lot 5, A+1a, G1, F2)", () => {
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/repository.js"), "utf8");
    const genannt = [...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    const LOT5 = ["tagesbericht_erinnern", "tagesbericht_erinnerung_kanal", "tagesbericht_stand"];
    const DS = ["tagesbericht_auskunft", "tagesbericht_hinweis_bestaetigen", "tagesbericht_hinweis_lesen", "tagesbericht_text_schwaerzen"];
    // G3 (Lernen, 20261125230000) : ses trois RPC
    const G3 = ["tagesbericht_lernen_ablehnen", "tagesbericht_lernen_annehmen", "tagesbericht_lernen_lesen"];
    // D2 : les RPC de l'étape D (contrat D1 à confirmer) — vérifiées contre la migration de D1 au bloc ⑦
    const D = [...VERTRETUNG_RPC];
    const VORRAT = ["tagesbericht_vorrat_lesen"];   // C1 (20261125210000, clé tagesbericht:vorrat)
    expect(genannt.filter((n) => D.includes(n))).toEqual(D);
    genannt.splice(0, genannt.length, ...genannt.filter((n) => !D.includes(n)));
    // E (section E de repository.js, 20261125240000) : jugés à part, ci-dessous
    const E = ["tagesbericht_hindernis_auszuege", "tagesbericht_messpunkt_schreiben", "tagesbericht_ziele_jauge", "tagesbericht_ziele_lesen",
      "tagesbericht_ziele_schreiben", "tagesbericht_zielbezug_schreiben"];
    const migE = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125240000_tagesbericht_ziele.sql"), "utf8");
    expect(genannt.filter((n) => E.includes(n))).toEqual([...E].sort());
    for (const n of E) expect(migE, n).toContain(`create or replace function public.${n}(`);
    genannt.splice(0, genannt.length, ...genannt.filter((n) => !E.includes(n)));
    // A+3 (section A+3 de repository.js, 20261125310000) : jugé à part
    const A3 = ["tagesbericht_stufen_schwaerzen"];
    const migA3 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125310000_tagesbericht_dsgvo_etapes.sql"), "utf8");
    expect(genannt.filter((n) => A3.includes(n))).toEqual(A3);
    for (const n of A3) expect(migA3, n).toContain(`create or replace function public.${n}(`);
    genannt.splice(0, genannt.length, ...genannt.filter((n) => !A3.includes(n)));
    // Mein digitaler Zwilling (20261205112300, M40-R17 05.12) : sa RPC, jugée à part
    const MZ = ["tagesbericht_mein_zwilling_lesen"];
    const migMZ = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261205112300_tagesbericht_mein_zwilling.sql"), "utf8");
    expect(genannt.filter((n) => MZ.includes(n))).toEqual(MZ);
    for (const n of MZ) expect(migMZ, n).toContain(`create or replace function public.${n}(`);
    genannt.splice(0, genannt.length, ...genannt.filter((n) => !MZ.includes(n)));
    // Mein Zwilling servi par la file PAR PROFIL (t7, lignes 144 + 188, 20261213731000) : sa RPC, jugée à part
    const MZP = ["zwilling_mein_zwilling_profil_lesen", "zwilling_mein_zwilling_spiegeln"];   // INV (13.12) : + le miroir sorti de la lecture
    const migMZP = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261213731000_q2_mein_zwilling_profil.sql"), "utf8");
    expect(genannt.filter((n) => MZP.includes(n))).toEqual(MZP);
    for (const n of MZP) expect(migMZP, n).toContain(`create or replace function public.${n}(`);
    genannt.splice(0, genannt.length, ...genannt.filter((n) => !MZP.includes(n)));
    // G1 (Auftrag, 20261125260000) : ses cinq RPC
    const G1 = ["tagesbericht_auftraege_lesen", "tagesbericht_auftrag_abteilung_setzen", "tagesbericht_auftrag_anlegen", "tagesbericht_auftrag_auskunft",
      "tagesbericht_auftrag_uebernehmen"];
    // F2 (Vorschlag, 20261125280000) : ses quatre RPC
    const F2 = ["tagesbericht_herkunft_lesen", "tagesbericht_herkunft_setzen", "tagesbericht_vorschlag_abwahl", "tagesbericht_vorschlag_lesen"];
    // A+2b (Angaben Art. 13, 20261125330000) : ses deux RPC
    const A2B = ["tagesbericht_hinweis_angaben_lesen", "tagesbericht_hinweis_angaben_schreiben"];
    expect(genannt).toEqual([...G1, "tagesbericht_auskunft", "tagesbericht_erinnern", "tagesbericht_erinnerung_kanal", "tagesbericht_herkunft_lesen", "tagesbericht_herkunft_setzen", ...A2B, "tagesbericht_hinweis_bestaetigen", "tagesbericht_hinweis_lesen",
      ...G3, "tagesbericht_lesen", "tagesbericht_stamm_lesen", "tagesbericht_stamm_schreiben", "tagesbericht_stand", "tagesbericht_tag_schreiben", "tagesbericht_team", "tagesbericht_text_schwaerzen",
      "tagesbericht_vorrat_lesen", "tagesbericht_vorschlag_abwahl", "tagesbericht_vorschlag_lesen"]);
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261124210000_tagesbericht_basis.sql"), "utf8");
    const mig5 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261124230000_tagesbericht_erinnerung.sql"), "utf8");
    const migDs = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125100000_tagesbericht_datenschutz.sql"), "utf8");
    const migG3 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125230000_tagesbericht_lernen.sql"), "utf8");
    const migA2b = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125330000_tagesbericht_hinweis_angaben.sql"), "utf8");
    const migF2 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125280000_tagesbericht_vorschlag.sql"), "utf8");
    const migC = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125210000_tagesbericht_vorrat.sql"), "utf8");
    const migG1 = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125260000_tagesbericht_auftrag.sql"), "utf8");
    for (const n of genannt) expect(A2B.includes(n) ? migA2b : F2.includes(n) ? migF2 : G1.includes(n) ? migG1 : VORRAT.includes(n) ? migC : G3.includes(n) ? migG3 : DS.includes(n) ? migDs : LOT5.includes(n) ? mig5 : mig, n).toContain(`create or replace function public.${n}(`);
    // F2b SUPPRIMÉ (P2 NON) : aucune porte de paie depuis le client
    expect(quelle).not.toMatch(/vorschlag_lohn/);
    // A+2 : jamais la purge (A+1b, service_role seul) depuis le client
    expect(quelle).not.toMatch(/aufbewahrung_purgen/);
  });

  it("stammSchreiben : 0 ou plus de 500 opérations → refus sans requête", async () => {
    expect(await repo.stammSchreiben([])).toEqual({ fehler: "Eingabe ungültig — 1 bis 500 Änderungen", code: "22023" });
    expect(await repo.stammSchreiben(Array(501).fill({ art: "funktion" }))).toMatchObject({ code: "22023" });
    expect(await repo.stammSchreiben(null)).toMatchObject({ code: "22023" });
    expect(aufrufe).toEqual([]);
  });

  it("la donnée du serveur passe telle quelle", async () => {
    antwort({ data: { angewendet: 2 }, error: null });
    expect(await repo.stammSchreiben([{ art: "x" }, { art: "y" }])).toEqual({ angewendet: 2 });
    expect(istFehler({ angewendet: 2 })).toBe(false);
  });
});

describe("② les refus : { fehler, code }", () => {
  it("22023 : le message allemand du serveur, tel quel", async () => {
    antwort({ data: null, error: { code: "22023", message: "Bis muss nach Von liegen" } });
    const r = await repo.tagSchreiben({ datum: "2026-11-23", tag: { von: "10:00", bis: "09:00" } });
    expect(r).toEqual({ fehler: "Bis muss nach Von liegen", code: "22023" });
    expect(istFehler(r)).toBe(true);
  });

  it("40001 rendu tel quel (l'écran recharge)", async () => {
    antwort({ data: null, error: { code: "40001", message: KONFLIKT } });
    expect(await repo.tagSchreiben({ datum: "2026-11-23", tag: {}, version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
  });

  it("FIX6 : PT409 (version dépassée, HTTP 409, jamais rejoué par PostgREST) = le même conflit que 40001 pour les écrans", async () => {
    antwort({ data: null, error: { code: "PT409", message: KONFLIKT } });
    expect(await repo.tagSchreiben({ datum: "2026-11-23", tag: {}, version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    expect(fehlerAus({ code: "PT409", message: "" })).toEqual({ fehler: KONFLIKT, code: "40001" });
  });

  it("42501 : le message du serveur ; un texte technique anglais devient générique", async () => {
    antwort({ data: null, error: { code: "42501", message: "Tagesbericht ist ausgeschaltet" } });
    expect(await repo.lesen({ von: "2026-11-01", bis: "2026-11-30" })).toEqual({ fehler: "Tagesbericht ist ausgeschaltet", code: "42501" });
    antwort({ data: null, error: { code: "42501", message: "permission denied for function tagesbericht_lesen" } });
    expect(await repo.lesen({ von: "2026-11-01", bis: "2026-11-30" })).toEqual({ fehler: "Keine Berechtigung", code: "42501" });
  });

  it("une RPC absente (PGRST202) : texte générique, code gardé", async () => {
    antwort({ data: null, error: { code: "PGRST202", message: "Could not find the function public.tagesbericht_team" } });
    const r = await repo.team({ von: "2026-11-01", bis: "2026-11-30" });
    expect(r.code).toBe("PGRST202");
    expect(r.fehler).toMatch(/nicht geladen/);
  });

  it("réseau coupé (rejet ou erreur sans réponse) : ohneNetz", async () => {
    zustand.rpc = vi.fn(async () => { throw new TypeError("fetch failed"); });
    expect(await repo.lesen({ von: "2026-11-01", bis: "2026-11-30" })).toEqual({ fehler: OHNE_NETZ_TEXT, code: null, ohneNetz: true });
    antwort({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } });
    expect(await repo.stammLesen()).toMatchObject({ ohneNetz: true });
    expect(fehlerAus(null, "X")).toEqual({ fehler: "X", code: null });
  });
});

describe("③ la démo : même formes, mêmes règles, aucune requête", () => {
  const HEUTE = "2026-11-24";   // mardi
  const neu = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, ...o });

  it("sous DEMO, la porte répond par le magasin, sans requête", async () => {
    zustand.demo = true;
    const b = await repo.lesen({ von: "2026-11-01", bis: "2026-11-30" });
    expect(istFehler(b)).toBe(false);
    expect(b.profil_id).toBe(DEMO_ICH);
    const t = await repo.team({ von: "2026-11-01", bis: "2026-11-30" });
    expect(t.personen.length).toBe(4);
    expect(await repo.stammLesen()).toHaveProperty("einstellungen.standardzeit");
    expect(aufrufe).toEqual([]);
    expect(zustand.rpc).not.toHaveBeenCalled();
    // le magasin de l'onglet est le même d'un appel à l'autre
    expect(demoTagesbericht()).toBe(demoTagesbericht());
  });

  it("le Bericht a la forme du contrat", () => {
    const b = neu().lesen({ von: "2026-11-01", bis: "2026-11-23" });
    expect(Object.keys(b).sort()).toEqual(["funktionen", "person", "profil_id", "standard", "tage", "themen", "vertretung_aktiv", "zuordnungen"]);
    expect(b.standard).toEqual({ von: "09:00", bis: "17:30" });
    expect(b.funktionen.map((f) => f.id)).toEqual(["disposition", "abrechnung"]);
    expect(b.zuordnungen.map((z) => [z.funktion_id, z.art])).toEqual([["abrechnung", "vertretung"], ["disposition", "haupt"]]);
    const tag = b.tage.find((g) => g.eintraege.length);
    expect(Object.keys(tag).sort()).toEqual(["bis", "datum", "eintraege", "geaendert_am", "nachgetragen", "status", "version", "von"]);
    expect(Object.keys(tag.eintraege[0]).sort()).toEqual(["erledigt", "geplant", "thema_id", "zielbezug"]);
    expect(b.vertretung_aktiv.length).toBeGreaterThan(0);
    for (const v of b.vertretung_aktiv) expect(v.funktion_id).toBe("abrechnung");
  });

  it("écrire puis relire ; un texte vide vaut null ; la version monte", () => {
    const s = neu();
    const t1 = s.tagSchreiben({ datum: HEUTE, tag: { status: "buero", von: "09:00", bis: "17:00",
      eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: Plan fertig", geplant: " ", zielbezug: "" }] }, version: null });
    expect(t1).toMatchObject({ datum: HEUTE, status: "buero", von: "09:00", bis: "17:00", version: 1, nachgetragen: false });
    expect(t1.eintraege).toEqual([{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: Plan fertig", geplant: null, zielbezug: null }]);
    const t2 = s.tagSchreiben({ datum: HEUTE, tag: { status: "homeoffice", von: null, bis: null,
      eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: Plan korrigiert" }] }, version: 1 });
    expect(t2.version).toBe(2);
    const b = s.lesen({ von: HEUTE, bis: HEUTE });
    expect(b.tage).toEqual([t2]);
    expect(b.tage[0].eintraege[0].erledigt).toBe("Demo: Plan korrigiert");
    // la correction garde l'ancienne valeur (état interne, comme le serveur)
    const roh = s._stand().tage.find((g) => g.datum === HEUTE);
    expect(roh.korrekturen.map((k) => k.feld)).toEqual(["status", "zeit", "erledigt"]);
  });

  it("version dépassée → 40001, rien n'est écrit ; jour neuf avec une version → 40001", () => {
    const s = neu();
    s.tagSchreiben({ datum: HEUTE, tag: { status: "buero" }, version: null });
    s.tagSchreiben({ datum: HEUTE, tag: { status: "einsatz" }, version: 1 });
    expect(s.tagSchreiben({ datum: HEUTE, tag: { status: "frei" }, version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    expect(s.tagSchreiben({ datum: HEUTE, tag: { status: "frei" }, version: null })).toEqual({ fehler: KONFLIKT, code: "40001" });
    expect(s.lesen({ von: HEUTE, bis: HEUTE }).tage[0]).toMatchObject({ status: "einsatz", version: 2 });
    const leer = "2026-11-22";   // dimanche, rien d'écrit
    expect(s.lesen({ von: leer, bis: leer }).tage).toEqual([]);
    expect(s.tagSchreiben({ datum: leer, tag: {}, version: 4 })).toMatchObject({ code: "40001" });
  });

  it("une tâche hors des fonctions de la personne ce jour-là → 42501 ; tout ou rien", () => {
    const s = neu();
    const r = s.tagSchreiben({ datum: HEUTE, tag: { status: "buero", eintraege: [
      { thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: ok" },
      { thema_id: DEMO_THEMEN.post, erledigt: "Demo: pas ma fonction" },
    ] }, version: null });
    expect(r).toEqual({ fehler: "Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen", code: "42501" });
    expect(s.lesen({ von: HEUTE, bis: HEUTE }).tage).toEqual([]);
    // la vertretung ouvre ses tâches ; une tâche close (gueltig_bis 31.03) non
    expect(istFehler(s.tagSchreiben({ datum: HEUTE, tag: { eintraege: [{ thema_id: DEMO_THEMEN.nachweise, erledigt: "Demo" }] } }))).toBe(false);
    expect(s.tagSchreiben({ datum: "2026-11-23", tag: { eintraege: [{ thema_id: DEMO_THEMEN.jahresabschluss, erledigt: "Demo" }] }, version: s.lesen({ von: "2026-11-23", bis: "2026-11-23" }).tage[0]?.version ?? null })).toMatchObject({ code: "42501" });
  });

  it("une tâche qui a déjà une entrée ce jour-là reste écrivable", () => {
    const s = neu();
    s.stammSchreiben([{ art: "zuordnung", id: "7b000000-0000-4000-8000-00000000b001", profil_id: DEMO_ICH, funktion_id: "disposition", rolle: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-23" }]);
    const b = s.lesen({ von: "2026-11-23", bis: "2026-11-23" });
    const tag = b.tage[0];
    expect(tag.eintraege.some((e) => e.thema_id === DEMO_THEMEN.einsatzplanung)).toBe(true);
    // affectation close la veille d'aujourd'hui : écrire aujourd'hui est refusé…
    expect(s.tagSchreiben({ datum: HEUTE, tag: { eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo" }] } })).toMatchObject({ code: "42501" });
  });

  it("la saisie est jugée comme au serveur (22023)", () => {
    const s = neu();
    const f = (tag, datum = HEUTE) => s.tagSchreiben({ datum, tag, version: null });
    expect(f({ status: "ferien" })).toEqual({ fehler: "Status: bitte aus der Liste wählen", code: "22023" });
    expect(f({ von: "9:00", bis: "17:00" })).toEqual({ fehler: "Von: Uhrzeit als HH:MM", code: "22023" });
    expect(f({ von: "09:00" })).toEqual({ fehler: "Von und Bis gehören zusammen", code: "22023" });
    expect(f({ von: "10:00", bis: "10:00" })).toEqual({ fehler: "Bis muss nach Von liegen", code: "22023" });
    expect(f({}, "2026-11-25")).toEqual({ fehler: "Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text", code: "22023" });
    expect(f({}, "2025-12-31")).toMatchObject({ code: "22023" });
    expect(f(null)).toEqual({ fehler: "Eingabe ungültig — kein Tag", code: "22023" });
    expect(f({ eintraege: [{ thema_id: "kein-uuid" }] })).toMatchObject({ fehler: "Eintrag ungültig — keine Aufgabe" });
    expect(f({ eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung }, { thema_id: DEMO_THEMEN.einsatzplanung }] })).toMatchObject({ fehler: "Eintrag ungültig — Aufgabe fehlt oder doppelt" });
    expect(f({ eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "x".repeat(TEXT_MAX + 1) }] })).toEqual({ fehler: `erledigt: höchstens ${TEXT_MAX} Zeichen`, code: "22023" });
    expect(s.lesen({ von: "2026-01-01", bis: "2027-03-01" })).toEqual({ fehler: "Zeitraum ungültig (höchstens 400 Tage)", code: "22023" });
    expect(s.lesen({ von: "2026-11-30", bis: "2026-11-01" })).toMatchObject({ code: "22023" });
  });

  it("nachgetragen : le jour DEVIENT saisi plus de 7 jours après sa date (un statut seul ne suffit pas ; un jour déjà saisi ne le devient pas)", () => {
    const s = neu();
    const b = s.lesen({ von: "2026-10-01", bis: "2026-11-15" });
    const geschrieben = new Set(b.tage.map((g) => g.datum));
    let leer = "2026-11-15";
    while (geschrieben.has(leer) || [0, 6].includes(new Date(leer + "T00:00:00Z").getUTCDay())) leer = berlinTagPlus(leer, -1);
    const nurStatus = s.tagSchreiben({ datum: leer, tag: { status: "buero" }, version: null });
    expect(nurStatus.nachgetragen).toBe(false);
    const r = s.tagSchreiben({ datum: leer, tag: { status: "buero", eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: spät" }] }, version: nurStatus.version });
    expect(r.nachgetragen).toBe(true);
    const erfasst = b.tage.find((g) => !g.nachgetragen && g.eintraege.some((e) => e.erledigt) && g.datum < "2026-11-10");
    const r2 = s.tagSchreiben({ datum: erfasst.datum, tag: { status: "buero", eintraege: [{ thema_id: erfasst.eintraege[0].thema_id, erledigt: "Demo: korrigiert" }] }, version: erfasst.version });
    expect(r2.nachgetragen).toBe(false);
    const frisch = s.tagSchreiben({ datum: HEUTE, tag: { status: "urlaub" } });
    expect(frisch.nachgetragen).toBe(false);
  });

  it("équipe et référentiel : Leitung seulement ; un compte bureau simple lit son seul rapport", () => {
    const s = neu({ leitung: false });
    expect(s.team({ von: "2026-11-01", bis: "2026-11-30" })).toMatchObject({ code: "42501" });
    expect(s.stammLesen()).toMatchObject({ code: "42501" });
    expect(s.stammSchreiben([{ art: "funktion", id: "neu", name: "Neu" }])).toMatchObject({ code: "42501" });
    expect(s.lesen({ profil: DEMO_PROFILE.ben, von: "2026-11-01", bis: "2026-11-30" })).toEqual({ fehler: "Keine Berechtigung — nur den eigenen Tagesbericht", code: "42501" });
    expect(neu().lesen({ profil: DEMO_PROFILE.ben, von: "2026-11-01", bis: "2026-11-30" }).profil_id).toBe(DEMO_PROFILE.ben);
  });

  it("référentiel : tout ou rien, puis relu ; une tâche neuve s'écrit le jour même", () => {
    const s = neu();
    const vorher = s.stammLesen();
    const ID = "7b000000-0000-4000-8000-0000000000aa";
    const kaputt = s.stammSchreiben([
      { art: "thema", id: ID, funktion_id: "disposition", titel: "Demo: neue Aufgabe", position: 40, gueltig_ab: "2026-11-01" },
      { art: "zuordnung", id: "7b000000-0000-4000-8000-00000000b0aa", profil_id: "7b000000-0000-4000-8000-00000000ffff", funktion_id: "disposition", rolle: "haupt", gueltig_ab: "2026-11-01" },
    ]);
    expect(kaputt).toEqual({ fehler: "Änderung Nr. 2 ungültig — Zuordnung: nur ein Büro-Konto", code: "22023" });
    expect(s.stammLesen()).toEqual(vorher);
    expect(s.stammSchreiben([{ art: "thema", id: ID, funktion_id: "disposition", titel: "Demo: neue Aufgabe", position: 40, gueltig_ab: "2026-11-01" },
      { art: "einstellung", schluessel: "standardzeit", wert: { von: "08:00", bis: "16:30" } }])).toEqual({ angewendet: 2 });
    const nachher = s.stammLesen();
    expect(nachher.themen.find((t) => t.id === ID)).toMatchObject({ titel: "Demo: neue Aufgabe", archiviert: false, gueltig_bis: null });
    expect(nachher.einstellungen.standardzeit).toEqual({ von: "08:00", bis: "16:30" });
    expect(istFehler(s.tagSchreiben({ datum: HEUTE, tag: { eintraege: [{ thema_id: ID, erledigt: "Demo" }] } }))).toBe(false);
    expect(s.stammSchreiben([{ art: "irgendwas" }])).toEqual({ fehler: "Änderung unbekannt: irgendwas", code: "22023" });
    expect(s.stammSchreiben([])).toMatchObject({ code: "22023" });
  });
});

describe("④ la démo montre chaque état ; les pannes se simulent", () => {
  const HEUTE = "2026-11-24";
  const s = demoSpeicherErstellen({ heute: HEUTE });
  const von = berlinTagPlus(HEUTE, -60), bis = berlinTagPlus(HEUTE, -1);
  const b = s.lesen({ von, bis });
  const wd = (d) => new Date(d + "T00:00:00Z").getUTCDay();
  const werktage = []; for (let d = von; d <= bis; d = berlinTagPlus(d, 1)) if (wd(d) % 6 !== 0) werktage.push(d);

  it("Anna : haupt + vertretung ; vides, remplis, corrigés, nachgetragen, Urlaub, Krank, Feiertag, week-end, heure manquante", () => {
    const tage = new Map(b.tage.map((g) => [g.datum, g]));
    expect(werktage.some((d) => !tage.has(d))).toBe(true);                                         // offen
    expect(b.tage.some((g) => g.eintraege.some((e) => e.erledigt) && g.von && g.bis)).toBe(true);   // rempli
    expect(b.tage.some((g) => g.version > 1)).toBe(true);                                           // corrigé
    expect(b.tage.some((g) => g.nachgetragen)).toBe(true);
    for (const st of ["urlaub", "krank", "feiertag", "bereitschaft"]) expect(b.tage.some((g) => g.status === st), st).toBe(true);
    expect(b.tage.some((g) => wd(g.datum) % 6 === 0 && g.eintraege.length)).toBe(true);            // week-end saisi
    expect(b.tage.some((g) => g.eintraege.length && !g.von && !g.bis)).toBe(true);                  // heure manquante
    expect(s._stand().tage.some((g) => g.korrekturen.length > 0)).toBe(true);
    // aucun jour ne tombe sur un férié de RP sans le statut « feiertag »
    const ft = new Set(feiertageLand(2026, "RP"));
    for (const g of b.tage) if (ft.has(g.datum)) expect(g.status).toBe("feiertag");
  });

  it("équipe : quatre personnes de démo, quatre couleurs ; Stamm complet", () => {
    const t = s.team({ von, bis });
    expect(t.personen).toHaveLength(4);
    expect(new Set(t.personen.map((p) => p.person.farbe)).size).toBe(4);
    expect(t.personen.every((p) => p.email.endsWith("@demo.invalid"))).toBe(true);
    const st = s.stammLesen();
    expect(st.funktionen).toHaveLength(3);
    expect(st.themen.filter((x) => !x.archiviert && !x.gueltig_bis)).toHaveLength(8);
    expect(st.themen.some((x) => x.archiviert)).toBe(true);
    expect(st.themen.some((x) => x.gueltig_bis)).toBe(true);
    expect(st.zuordnungen.some((z) => z.gueltig_bis)).toBe(true);
    expect(st.personen).toHaveLength(4);
    expect(st.signale).toEqual([]);   // vide jusqu'à la Stufe C
    expect(st.zuordnungen.some((z) => z.archiviert || z.gueltig_bis)).toBe(true);
  });

  it("pannes simulées (démo) : 42501 partout, 40001 à l'écriture d'un jour, hors ligne partout ; retirées, tout repart", async () => {
    zustand.demo = true;
    demoStoerungSetzen("42501");
    expect(await repo.lesen({ von: "2026-11-01", bis: "2026-11-23" })).toMatchObject({ code: "42501" });
    expect(await repo.stammLesen()).toMatchObject({ code: "42501" });
    demoStoerungSetzen("40001");
    expect(istFehler(await repo.lesen({ von: "2026-11-01", bis: "2026-11-23" }))).toBe(false);
    expect(await repo.tagSchreiben({ datum: "2026-11-23", tag: {}, version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    demoStoerungSetzen("offline");
    expect(await repo.team({ von: "2026-11-01", bis: "2026-11-23" })).toEqual({ fehler: OHNE_NETZ_TEXT, code: null, ohneNetz: true });
    demoStoerungSetzen(null);
    expect(istFehler(await repo.team({ von: "2026-11-01", bis: "2026-11-23" }))).toBe(false);
    demoStoerungSetzen("quatsch");
    expect(istFehler(await repo.stammLesen())).toBe(false);
    expect(aufrufe).toEqual([]);
  });

  it("aucun nom réel : les quatre comptes de démo seulement", () => {
    const st = s.stammLesen();
    expect(new Set(st.zuordnungen.map((z) => z.email))).toEqual(new Set(["anna.arndt@demo.invalid", "ben.bauer@demo.invalid", "carla.conrad@demo.invalid", "david.dietz@demo.invalid", "eva.ernst@demo.invalid"]));
  });
});

describe("⑤ alignée sur le serveur corrigé (relecture TB.2)", () => {
  const HEUTE = "2026-11-24";   // mardi
  const neu = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, ...o });
  const VORAUS = "Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text";
  const ZU_WEIT = "Datum ungültig — bis heute, oder höchstens 90 Tage im Voraus (Urlaub, Frei)";

  it("TB2-1 jour futur : urlaub/frei sans heure ni texte jusqu'à J+90 ; sinon 22023 au mot près", () => {
    const s = neu();
    const f = (datum, tag) => s.tagSchreiben({ datum, tag, version: null });
    const j1 = berlinTagPlus(HEUTE, 1), j90 = berlinTagPlus(HEUTE, 90), j91 = berlinTagPlus(HEUTE, 91);
    expect(f(j1, { status: "urlaub" })).toMatchObject({ datum: j1, status: "urlaub", von: null, bis: null, version: 1 });
    expect(f(j90, { status: "frei", eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "  " }] })).toMatchObject({ datum: j90, status: "frei", eintraege: [] });
    expect(f(j91, { status: "urlaub" })).toEqual({ fehler: ZU_WEIT, code: "22023" });
    const j2 = berlinTagPlus(HEUTE, 2);
    expect(f(j2, { status: "krank" })).toEqual({ fehler: VORAUS, code: "22023" });
    expect(f(j2, { status: "buero" })).toEqual({ fehler: VORAUS, code: "22023" });
    expect(f(j2, {})).toEqual({ fehler: VORAUS, code: "22023" });
    expect(f(j2, { status: "urlaub", von: "09:00", bis: "12:00" })).toEqual({ fehler: VORAUS, code: "22023" });
    expect(f(j2, { status: "urlaub", eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, geplant: "Demo" }] })).toEqual({ fehler: VORAUS, code: "22023" });
    expect(f("2025-12-31", {})).toEqual({ fehler: ZU_WEIT, code: "22023" });
    expect(s.lesen({ von: j2, bis: j2 }).tage).toEqual([]);
  });

  it("TB2-2 op signal → 22023 « Änderung Nr. n ungültig — Signale kommen erst mit Stufe C », tout ou rien", () => {
    const s = neu();
    const vorher = s.stammLesen();
    expect(s.stammSchreiben([
      { art: "funktion", id: "neu_f", name: "Neu" },
      { art: "signal", typ: "baustelle_rueckfrage", funktion_id: "disposition" },
    ])).toEqual({ fehler: "Änderung Nr. 2 ungültig — Signale kommen erst mit Stufe C", code: "22023" });
    expect(s.stammLesen()).toEqual(vorher);
    expect(vorher.signale).toEqual([]);
  });

  it("TB2-3 korrekturen : un texte changé laisse { feld, thema_id, am, art:'text_geaendert' }, jamais son contenu ; status et von/bis gardent l'ancienne valeur", () => {
    const s = neu();
    const T = DEMO_THEMEN.einsatzplanung;
    const t1 = s.tagSchreiben({ datum: HEUTE, tag: { status: "buero", von: "09:00", bis: "17:00", eintraege: [{ thema_id: T, erledigt: "Demo: GEHEIM-ALT", geplant: "Demo: plan" }] } });
    s.tagSchreiben({ datum: HEUTE, tag: { status: "homeoffice", von: "08:00", bis: "16:00", eintraege: [{ thema_id: T, erledigt: "Demo: neu", geplant: "" }] }, version: t1.version });
    const k = s._stand().tage.find((g) => g.datum === HEUTE && g.profil_id === DEMO_ICH).korrekturen;
    expect(k.find((x) => x.feld === "status")).toMatchObject({ vorher: "buero" });
    expect(k.find((x) => x.feld === "zeit")).toMatchObject({ vorher: { von: "09:00", bis: "17:00" } });
    const texte = k.filter((x) => ["erledigt", "geplant", "zielbezug"].includes(x.feld));
    expect(texte.map((x) => x.feld)).toEqual(["erledigt", "geplant"]);
    for (const x of texte) {
      expect(Object.keys(x)).toEqual(["feld", "thema_id", "am", "art"]);
      expect(x).toMatchObject({ thema_id: T, art: "text_geaendert" });
    }
    expect(JSON.stringify(k)).not.toContain("GEHEIM-ALT");
    expect(JSON.stringify(s._stand())).not.toContain("GEHEIM-ALT");
  });

  it("TB2-4 zuordnung : jamais d'autre personne ni fonction sur un id ; compte bureau actif ; une personne partie : seulement clore ou archiver", () => {
    const s = neu();
    const st = s.stammLesen();
    const anna = st.zuordnungen.find((z) => z.profil_id === DEMO_ICH && z.funktion_id === "disposition");
    const op = (o) => ({ art: "zuordnung", id: anna.id, profil_id: anna.profil_id, funktion_id: anna.funktion_id, rolle: anna.art, gueltig_ab: anna.gueltig_ab, ...o });
    expect(s.stammSchreiben([op({ profil_id: DEMO_PROFILE.ben })])).toEqual({ fehler: "Änderung Nr. 1 ungültig — eine Zuordnung wechselt nie Person oder Funktion (neue Zuordnung anlegen)", code: "22023" });
    expect(s.stammSchreiben([op({ funktion_id: "verwaltung" })])).toMatchObject({ code: "22023", fehler: expect.stringContaining("wechselt nie Person oder Funktion") });
    expect(s.stammSchreiben([op({ gueltig_bis: "2026-12-31" })])).toEqual({ angewendet: 1 });
    // la personne partie (compte inactif) : rien de neuf, rien de rouvert ; clore ou archiver l'existante seulement
    const eva = st.zuordnungen.find((z) => z.profil_id === DEMO_PROFILE.eva);
    expect(eva).toBeTruthy();
    const NEU_ID = "7b000000-0000-4000-8000-00000000b0ee";
    const AKTIV_NUR = "Änderung Nr. 1 ungültig — Zuordnung: nur ein aktives Büro-Konto (eine bestehende wird nur beendet oder archiviert)";
    expect(s.stammSchreiben([{ art: "zuordnung", id: NEU_ID, profil_id: DEMO_PROFILE.eva, funktion_id: "verwaltung", rolle: "haupt", gueltig_ab: "2026-11-01" }])).toEqual({ fehler: AKTIV_NUR, code: "22023" });
    const evaOp = (o) => ({ art: "zuordnung", id: eva.id, profil_id: eva.profil_id, funktion_id: eva.funktion_id, rolle: eva.art, gueltig_ab: eva.gueltig_ab, gueltig_bis: eva.gueltig_bis, ...o });
    expect(s.stammSchreiben([evaOp({ gueltig_bis: null })])).toEqual({ fehler: AKTIV_NUR, code: "22023" });          // rouvrir
    expect(s.stammSchreiben([evaOp({ rolle: "vertretung" })])).toEqual({ fehler: AKTIV_NUR, code: "22023" });         // autre rolle
    expect(s.stammSchreiben([evaOp({ archiviert: true })])).toEqual({ angewendet: 1 });                               // archiver
    expect(s.stammLesen().zuordnungen.find((z) => z.id === eva.id).archiviert).toBe(true);
    // une valeur mal formée : le message générique du serveur, numéroté
    expect(s.stammSchreiben([{ art: "funktion", id: "ok_f", name: "Ok" }, op({ gueltig_ab: "2026-13-40" })])).toEqual({ fehler: "Änderung Nr. 2 ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen", code: "22023" });
  });

  it("TB2-5 vertretung_aktiv borné à [heute−7 ; heute+90] ∩ période", () => {
    const s = neu();
    const b = s.lesen({ von: "2026-08-01", bis: "2027-03-31" });
    expect(b.vertretung_aktiv.length).toBeGreaterThan(0);
    for (const v of b.vertretung_aktiv) {
      expect(v.datum >= berlinTagPlus(HEUTE, -7), v.datum).toBe(true);
      expect(v.datum <= berlinTagPlus(HEUTE, 90), v.datum).toBe(true);
    }
    expect(b.vertretung_aktiv.some((v) => v.datum > HEUTE)).toBe(true);   // l'absence posée d'avance du titulaire
    // une absence ancienne du titulaire existe bien, mais ne sort plus
    const alt = s._stand().tage.filter((g) => g.profil_id === DEMO_PROFILE.ben && g.status === "urlaub" && g.datum < berlinTagPlus(HEUTE, -7));
    expect(alt.length).toBeGreaterThan(0);
    const eng = s.lesen({ von: HEUTE, bis: HEUTE });
    for (const v of eng.vertretung_aktiv) expect(v.datum).toBe(HEUTE);
  });

  it("TB2-6 rejeu identique → le Tag actuel, même avec une version dépassée (plus de 40001) ; un vrai changement sur version dépassée → 40001", () => {
    const s = neu();
    const tag = { status: "buero", von: "09:00", bis: "17:00", eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "Demo: fertig" }] };
    const t1 = s.tagSchreiben({ datum: HEUTE, tag, version: null });
    expect(s.tagSchreiben({ datum: HEUTE, tag, version: null })).toEqual(t1);   // le même envoi, rejoué
    expect(s.tagSchreiben({ datum: HEUTE, tag: { ...tag, eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: " Demo: fertig " }] }, version: 0 })).toEqual(t1);
    const t2 = s.tagSchreiben({ datum: HEUTE, tag: { ...tag, status: "homeoffice" }, version: 1 });
    expect(t2.version).toBe(2);
    expect(s.tagSchreiben({ datum: HEUTE, tag: { ...tag, status: "homeoffice" }, version: 1 })).toEqual(t2);
    expect(s.tagSchreiben({ datum: HEUTE, tag: { ...tag, status: "einsatz" }, version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    // le rejeu passe après le droit : une tâche hors fonction reste refusée
    expect(s.tagSchreiben({ datum: HEUTE, tag: { ...tag, eintraege: [...tag.eintraege, { thema_id: DEMO_THEMEN.post }] }, version: 2 })).toMatchObject({ code: "42501" });
  });

  it("TB2-7 TEXT_MAX lu (20000) ; un champ qui n'est pas du texte → « Text erwartet »", () => {
    const s = neu();
    expect(TEXT_MAX).toBe(20000);
    const f = (e) => s.tagSchreiben({ datum: HEUTE, tag: { eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, ...e }] } });
    expect(istFehler(f({ erledigt: "x".repeat(TEXT_MAX) }))).toBe(false);
    const s2 = neu();
    expect(s2.tagSchreiben({ datum: HEUTE, tag: { eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, geplant: 42 }] } })).toEqual({ fehler: "geplant: Text erwartet", code: "22023" });
  });
});

// ============================================================
describe("⑥ A+2 · Datenschutz : la porte et la démo (contrat §2 ter)", () => {
  // A+2b r2 : des Angaben INVENTÉES, complètes (la garde « vollständig » de « Verstanden »)
  const ANGABEN_DEMO = { verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt", kontakt: "datenschutz@beispiel.invalid",
    auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026", rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026",
    freigabe: "Die Geschäftsführung", freigabe_am: "2026-11-20" };
  const HEUTE = "2026-11-24";
  const neu = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, ...o });
  const KEIN_RECHT = "Keine Berechtigung — nur den eigenen Tagesbericht";

  it("les RPC : hinweis_lesen({}), hinweis_bestaetigen(p_fassung, p_textfassung — r2 : le couple, défaut la version du texte du code), auskunft(p_jahr) SANS profil, text_schwaerzen(les 5 p_*)", async () => {
    await repo.hinweisLesen();
    await repo.hinweisBestaetigen(1);
    await repo.hinweisBestaetigen(undefined);
    await repo.hinweisBestaetigen(3, 2);
    await repo.hinweisBestaetigen("2", null);
    await repo.auskunft();
    await repo.auskunft({ jahr: 2026, profil: DEMO_PROFILE.ben });   // un profil glissé n'est JAMAIS transmis
    await repo.schwaerzen({ datum: "2026-11-23", thema_id: DEMO_THEMEN.einsatzplanung, feld: "erledigt", version: 2 });
    await repo.schwaerzen({ profil: DEMO_PROFILE.ben, datum: "2026-11-23", feld: "verlauf", version: "3" });
    expect(aufrufe).toEqual([
      ["tagesbericht_hinweis_lesen", {}],
      ["tagesbericht_hinweis_bestaetigen", { p_fassung: 1, p_textfassung: HINWEIS_TEXT_FASSUNG }],
      ["tagesbericht_hinweis_bestaetigen", { p_fassung: null, p_textfassung: HINWEIS_TEXT_FASSUNG }],
      ["tagesbericht_hinweis_bestaetigen", { p_fassung: 3, p_textfassung: 2 }],
      ["tagesbericht_hinweis_bestaetigen", { p_fassung: 2, p_textfassung: null }],
      ["tagesbericht_auskunft", { p_jahr: null }],
      ["tagesbericht_auskunft", { p_jahr: 2026 }],
      ["tagesbericht_text_schwaerzen", { p_profil: null, p_datum: "2026-11-23", p_thema_id: DEMO_THEMEN.einsatzplanung, p_feld: "erledigt", p_version: 2 }],
      ["tagesbericht_text_schwaerzen", { p_profil: DEMO_PROFILE.ben, p_datum: "2026-11-23", p_thema_id: null, p_feld: "verlauf", p_version: 3 }],
    ]);
  });

  it("refus · les messages du serveur tels quels (42501 clé AUS, 22023 Fassung / Jahr / Feld, 40001)", async () => {
    antwort({ data: null, error: { code: "42501", message: "Datenschutz-Funktionen sind ausgeschaltet" } });
    expect(await repo.hinweisLesen()).toEqual({ fehler: "Datenschutz-Funktionen sind ausgeschaltet", code: "42501" });
    antwort({ data: null, error: { code: "22023", message: "Veraltete Fassung des Datenschutzhinweises — bitte neu laden" } });
    expect(await repo.hinweisBestaetigen(2)).toEqual({ fehler: "Veraltete Fassung des Datenschutzhinweises — bitte neu laden", code: "22023" });
    antwort({ data: null, error: { code: "22023", message: "Der Datenschutzhinweis ist noch nicht vollständig" } });
    expect(await repo.hinweisBestaetigen(1)).toEqual({ fehler: "Der Datenschutzhinweis ist noch nicht vollständig", code: "22023" });
    antwort({ data: null, error: { code: "22023", message: "Jahr ungültig" } });
    expect(await repo.auskunft({ jahr: 1999 })).toEqual({ fehler: "Jahr ungültig", code: "22023" });
    antwort({ data: null, error: { code: "40001", message: KONFLIKT } });
    expect(await repo.schwaerzen({ datum: "2026-11-23", feld: "verlauf", version: 1 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    antwort({ data: null, error: { code: "PGRST202", message: "Could not find the function public.tagesbericht_auskunft" } });
    expect(await repo.auskunft()).toEqual({ fehler: "Meine Daten konnten nicht geladen werden.", code: "PGRST202" });
  });

  it("HINWEIS_FASSUNG = tagesbericht_hinweis_fassung() de la migration ; AUFBEWAHRUNG = §0 Q5", () => {
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125100000_tagesbericht_datenschutz.sql"), "utf8");
    const m = /function public\.tagesbericht_hinweis_fassung\(\)[\s\S]*?select (\d+)/.exec(mig);
    expect(m && Number(m[1])).toBe(HINWEIS_FASSUNG);
    expect(AUFBEWAHRUNG).toEqual({ textJahre: 3, vorschlagTage: 90, entwurfTage: 14 });
  });

  it("démo · sous DEMO aucune requête ; Hinweis : rien de lu, puis (Angaben complètes, r2) « Verstanden » ; rejeu garde la première date", async () => {
    zustand.demo = true;
    const h0 = await repo.hinweisLesen();
    expect(h0).toEqual({ aktuell: HINWEIS_FASSUNG, text_aktuell: HINWEIS_TEXT_FASSUNG, fassung: null, text: null, am: null, vollstaendig: false });
    expect(await repo.hinweisBestaetigen(HINWEIS_FASSUNG), "r2 : texte incomplet").toEqual({ fehler: "Der Datenschutzhinweis ist noch nicht vollständig", code: "22023" });
    await repo.hinweisAngabenSchreiben({ felder: ANGABEN_DEMO, version: 0 });
    const h1 = await repo.hinweisBestaetigen(HINWEIS_FASSUNG);
    expect(h1).toMatchObject({ aktuell: 1, fassung: 1, text: HINWEIS_TEXT_FASSUNG, vollstaendig: true });
    expect(typeof h1.am).toBe("string");
    const h2 = await repo.hinweisBestaetigen(HINWEIS_FASSUNG);
    expect(h2.am).toBe(h1.am);
    expect(aufrufe).toEqual([]);
  });

  it("refus · démo : texte incomplet → 22023 (r2) ; Fassung 0, 2 ou null, ou texte ≠ celui du code → 22023 ; clé AUS → 42501 sur les quatre ; rien écrit", () => {
    const s = neu();
    expect(s.hinweisBestaetigen(1, HINWEIS_TEXT_FASSUNG)).toEqual({ fehler: "Der Datenschutzhinweis ist noch nicht vollständig", code: "22023" });
    s.hinweisAngabenSchreiben({ p_felder: ANGABEN_DEMO, p_version: 0 });
    for (const f of [0, 2, null]) expect(s.hinweisBestaetigen(f)).toEqual({ fehler: "Veraltete Fassung des Datenschutzhinweises — bitte neu laden", code: "22023" });
    for (const t of [0, HINWEIS_TEXT_FASSUNG + 1, null]) expect(s.hinweisBestaetigen(1, t)).toEqual({ fehler: "Veraltete Fassung des Datenschutzhinweises — bitte neu laden", code: "22023" });
    expect(s.hinweisLesen().fassung).toBeNull();
    const aus = neu({ datenschutz: false });
    const vorher = JSON.stringify(aus._stand());
    for (const r of [aus.hinweisLesen(), aus.hinweisBestaetigen(1), aus.auskunft(null), aus.schwaerzen({ p_datum: HEUTE, p_feld: "verlauf", p_version: 1 })]) {
      expect(r).toEqual({ fehler: "Datenschutz-Funktionen sind ausgeschaltet", code: "42501" });
    }
    expect(JSON.stringify(aus._stand())).toBe(vorher);
  });

  it("démo · Auskunft sommaire : soi seul, la forme du contrat, jamais von_profil ; refus · année 1999 ou future → 22023", () => {
    const s = neu();
    const a = s.auskunft(null);
    expect(Object.keys(a).sort()).toEqual(["erinnerungen", "jahre", "person", "zuordnungen"]);
    expect(Object.keys(a.person).sort()).toEqual(["farbe", "geaendert_am", "hinweis_am", "hinweis_fassung", "hinweis_textfassung", "profil_id", "std_bis", "std_von"]);   // r2 : + hinweis_textfassung (to_jsonb de la ligne)
    expect(a.person.profil_id).toBe(DEMO_ICH);
    expect(a.zuordnungen.map((z) => [z.funktion, z.art])).toEqual(expect.arrayContaining([["Disposition", "haupt"], ["Abrechnung", "vertretung"]]));
    for (const z of a.zuordnungen) expect(Object.keys(z).sort()).toEqual(["archiviert", "art", "funktion", "funktion_id", "gueltig_ab", "gueltig_bis"]);
    expect(a.jahre.map((j) => j.jahr)).toContain(2026);
    expect(a.erinnerungen.length).toBeGreaterThan(0);
    for (const e of a.erinnerungen) expect(Object.keys(e).sort()).toEqual(["archiviert", "gesendet_am", "kanal", "tag", "tage"]);
    const json = JSON.stringify(a);
    expect(json).not.toContain("von_profil");
    for (const andere of [DEMO_PROFILE.ben, DEMO_PROFILE.carla, DEMO_PROFILE.david]) expect(json).not.toContain(andere);
    for (const j of [1999, 2027]) expect(s.auskunft(j)).toEqual({ fehler: "Jahr ungültig", code: "22023" });
  });

  it("démo · Auskunft d'une année : les jours, leurs korrekturen, les tâches citées — jamais un jour d'autrui", () => {
    const s = neu();
    const a = s.auskunft(2026);
    expect(a.jahr).toBe(2026);
    expect(a.tage.length).toBe(s.auskunft(null).jahre.find((j) => j.jahr === 2026).tage);
    for (const g of a.tage) expect(Object.keys(g)).toEqual(expect.arrayContaining(["datum", "version", "eintraege", "korrekturen", "erstellt_am", "archiviert"]));
    expect(a.tage.some((g) => g.korrekturen.some((k) => k.feld === "zeit" && k.vorher))).toBe(true);
    const ids = new Set(a.tage.flatMap((g) => g.eintraege.map((e) => e.thema_id)));
    expect(new Set(a.themen.map((t) => t.id))).toEqual(ids);
    const eigene = s._stand().tage.filter((g) => g.profil_id === DEMO_ICH && g.datum.startsWith("2026")).length;
    expect(a.tage.length).toBe(eigene);
  });

  it("démo · Schwärzen soi : champ null, version + 1, korrektur { art:'geschwaerzt', durch:'selbst' } sans texte", () => {
    const s = neu();
    const tag = s.lesen({ von: "2026-11-01", bis: "2026-11-23" }).tage.find((g) => g.eintraege.some((e) => e.erledigt));
    const e = tag.eintraege.find((x) => x.erledigt);
    const r = s.schwaerzen({ p_datum: tag.datum, p_thema_id: e.thema_id, p_feld: "erledigt", p_version: tag.version });
    expect(r.version).toBe(tag.version + 1);
    expect(r.eintraege.find((x) => x.thema_id === e.thema_id).erledigt).toBeNull();
    const k = s._stand().tage.find((g) => g.profil_id === DEMO_ICH && g.datum === tag.datum).korrekturen.at(-1);
    expect(k).toMatchObject({ art: "geschwaerzt", feld: "erledigt", thema_id: e.thema_id, durch: "selbst" });
    expect(Object.keys(k).sort()).toEqual(["am", "art", "durch", "feld", "thema_id"]);
    expect(JSON.stringify(s._stand().tage.map((g) => g.korrekturen))).not.toContain(e.erledigt);
  });

  it("démo · leitung sur un autre → durch:'leitung' ; refus · un bureau sur un autre profil → 42501, rien écrit", () => {
    const ben = (st) => st.lesen({ profil: DEMO_PROFILE.ben, von: "2026-11-01", bis: "2026-11-23" }).tage.find((g) => g.eintraege.some((x) => x.erledigt));
    const s = neu();
    const t = ben(s);
    const e = t.eintraege.find((x) => x.erledigt);
    const r = s.schwaerzen({ p_profil: DEMO_PROFILE.ben, p_datum: t.datum, p_thema_id: e.thema_id, p_feld: "erledigt", p_version: t.version });
    expect(r.version).toBe(t.version + 1);
    expect(s._stand().tage.find((g) => g.profil_id === DEMO_PROFILE.ben && g.datum === t.datum).korrekturen.at(-1).durch).toBe("leitung");
    const buero = neu({ leitung: false });
    const vorher = JSON.stringify(buero._stand());
    expect(buero.schwaerzen({ p_profil: DEMO_PROFILE.ben, p_datum: t.datum, p_thema_id: e.thema_id, p_feld: "erledigt", p_version: t.version }))
      .toEqual({ fehler: KEIN_RECHT, code: "42501" });
    expect(JSON.stringify(buero._stand())).toBe(vorher);
  });

  it("refus · démo : feld inconnu, verlauf AVEC thema, texte SANS thema → 22023 ; jour absent → 22023 ; version périmée → 40001 ; champ vide → 22023 ; rien écrit", () => {
    const s = neu();
    const tag = s.lesen({ von: "2026-11-01", bis: "2026-11-23" }).tage.find((g) => g.eintraege.some((e) => e.erledigt));
    const e = tag.eintraege.find((x) => x.erledigt);
    const vorher = JSON.stringify(s._stand());
    const FELD = { fehler: "Schwärzen: Feld ungültig", code: "22023" };
    expect(s.schwaerzen({ p_datum: tag.datum, p_thema_id: e.thema_id, p_feld: "status", p_version: tag.version })).toEqual(FELD);
    expect(s.schwaerzen({ p_datum: tag.datum, p_thema_id: e.thema_id, p_feld: null, p_version: tag.version })).toEqual(FELD);
    expect(s.schwaerzen({ p_datum: tag.datum, p_thema_id: e.thema_id, p_feld: "verlauf", p_version: tag.version })).toEqual(FELD);
    expect(s.schwaerzen({ p_datum: tag.datum, p_feld: "erledigt", p_version: tag.version })).toEqual(FELD);
    expect(s.schwaerzen({ p_datum: "2026-01-02", p_feld: "verlauf", p_version: 1 })).toEqual({ fehler: "Kein Eintrag an diesem Tag", code: "22023" });
    expect(s.schwaerzen({ p_datum: tag.datum, p_thema_id: e.thema_id, p_feld: "erledigt", p_version: tag.version + 5 })).toEqual({ fehler: KONFLIKT, code: "40001" });
    const leer = tag.eintraege.find((x) => x.zielbezug == null);
    expect(s.schwaerzen({ p_datum: tag.datum, p_thema_id: leer.thema_id, p_feld: "zielbezug", p_version: tag.version })).toEqual({ fehler: "Nichts zu schwärzen", code: "22023" });
    expect(JSON.stringify(s._stand())).toBe(vorher);
  });

  it("démo · Verlauf : plus aucune « vorher » non nulle, feld et am gardés ; rejeu → 22023 « Nichts zu schwärzen »", () => {
    const s = neu();
    const jahr = s.auskunft(2026);
    const tag = jahr.tage.find((g) => g.korrekturen.some((k) => Object.prototype.hasOwnProperty.call(k, "vorher") && k.vorher != null));
    const r = s.schwaerzen({ p_datum: tag.datum, p_feld: "verlauf", p_version: tag.version });
    expect(r.version).toBe(tag.version + 1);
    const nach = s.auskunft(2026).tage.find((g) => g.datum === tag.datum).korrekturen;
    const alt = tag.korrekturen.filter((k) => Object.prototype.hasOwnProperty.call(k, "vorher"));
    expect(nach.filter((k) => Object.prototype.hasOwnProperty.call(k, "vorher")).map((k) => [k.feld, k.am, k.vorher])).toEqual(alt.map((k) => [k.feld, k.am, null]));
    expect(nach.at(-1)).toMatchObject({ art: "geschwaerzt", feld: "verlauf", thema_id: null, durch: "selbst" });
    expect(s.schwaerzen({ p_datum: tag.datum, p_feld: "verlauf", p_version: r.version })).toEqual({ fehler: "Nichts zu schwärzen", code: "22023" });
  });
});

// ============================================================
describe("⑦ D2 · Vertretung : la porte (contrat D1) et la démo", () => {
  const HEUTE = "2026-11-24";   // mardi ; jours ouvrés suivants : 25, 26, 27.11, 30.11, 01.12, 02.12, 03.12, 04.12, 07.12…
  // la démo suit la carte (clé du module ET tagesbericht:vertretung) comme le serveur ; ici : allumée, sauf mention
  const neu = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, vertretung: true, ...o });
  const AUS = { fehler: "Vertretungs-Funktionen sind ausgeschaltet", code: "42501" };
  const P = DEMO_PROFILE;
  // les libellés de statut et les catégories d'absence : jamais dans ce que reçoit un remplaçant
  const LIBELLES = ["urlaub", "krank", "frei", "Urlaub", "Krank", "Frei", "Abwesend", "Nicht verfügbar", "quelle", "selbst", "leitung", "grund", "kategorie"];
  const D1_MIGRATION = (() => {
    const dir = path.resolve(process.cwd(), "supabase/migrations");
    const f = fs.readdirSync(dir).find((n) => n.startsWith("20261125200000_") && !/inverse|rueck|down/i.test(n));
    return f ? path.join(dir, f) : null;
  })();

  it("les RPC : vertretung_lesen(p_von, p_bis), vertretungsplan(p_von, p_bis), fenster_schreiben(p_fenster, p_version), kann_nicht(p_funktion_id text, p_datum, p_zurueck)", async () => {
    await vrepo.lesen({ von: "2026-11-24", bis: "2026-12-31" });
    await vrepo.planLesen({ von: "2026-11-24", bis: "2026-12-24" });
    await vrepo.fensterSchreiben({ fenster: { von: "2026-12-01", bis: "", grund: "GEHEIM", quelle: "selbst", kategorie: "krank" }, version: "2" });
    await vrepo.fensterSchreiben({ fenster: { id: "x", profil_id: P.ben, von: "2026-12-01T00:00:00Z", bis: "2026-12-02", archiviert: true } });
    await vrepo.kannNicht({ funktion_id: "abrechnung", datum: "2026-12-04" });
    await vrepo.kannNicht({ funktion_id: "abrechnung", datum: "2026-12-04", zurueck: true });
    expect(aufrufe).toEqual([
      ["tagesbericht_vertretung_lesen", { p_von: "2026-11-24", p_bis: "2026-12-31" }],
      ["tagesbericht_vertretungsplan", { p_von: "2026-11-24", p_bis: "2026-12-24" }],
      ["tagesbericht_fenster_schreiben", { p_fenster: { id: null, profil_id: null, von: "2026-12-01", bis: null, archiviert: false }, p_version: 2 }],
      ["tagesbericht_fenster_schreiben", { p_fenster: { id: "x", profil_id: P.ben, von: "2026-12-01", bis: "2026-12-02", archiviert: true }, p_version: null }],
      ["tagesbericht_kann_nicht", { p_funktion_id: "abrechnung", p_datum: "2026-12-04", p_zurueck: false }],
      ["tagesbericht_kann_nicht", { p_funktion_id: "abrechnung", p_datum: "2026-12-04", p_zurueck: true }],
    ]);
    // D1 : p_funktion_id est un TEXTE (le code de la fonction), jamais un uuid
    expect(typeof aufrufe[4][1].p_funktion_id).toBe("string");
    // aucun motif ne part : un champ glissé (grund, quelle, kategorie) n'est jamais transmis
    expect(JSON.stringify(aufrufe)).not.toMatch(/GEHEIM|quelle|kategorie|krank/);
    expect(Object.keys(fensterNutzlast({ grund: "x" })).sort()).toEqual(["archiviert", "bis", "id", "profil_id", "von"]);
  });

  it("rang et geteilt : UNE op de tagesbericht_stamm_schreiben, bâtie sur la ligne du Stamm, le reste inchangé", async () => {
    const z = { id: "7b000000-0000-4000-8000-00000000b002", profil_id: P.anna, email: "x@demo.invalid", funktion_id: "abrechnung", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false };
    const f = { id: "disposition", name: "Disposition", position: 10, archiviert: false };
    await vrepo.rangSetzen(z, 2);
    await vrepo.rangSetzen(z, null);
    await vrepo.geteiltSetzen(f, true);
    expect(aufrufe).toEqual([
      ["tagesbericht_stamm_schreiben", { p_ops: [{ art: "zuordnung", id: z.id, profil_id: P.anna, funktion_id: "abrechnung", rolle: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false, rang: 2 }] }],
      ["tagesbericht_stamm_schreiben", { p_ops: [{ ...rangOp(z, null) }] }],
      ["tagesbericht_stamm_schreiben", { p_ops: [{ art: "funktion", id: "disposition", name: "Disposition", position: 10, archiviert: false, geteilt: true }] }],
    ]);
    expect(rangOp(z, null).rang).toBeNull();
    expect(geteiltOp({ ...f, archiviert: true }, "ja")).toMatchObject({ archiviert: true, geteilt: false });
  });

  it("contrat D1 : les quatre noms, chacun défini par la migration 20261125200000 avec ces paramètres", () => {
    expect([...VERTRETUNG_RPC]).toEqual(["tagesbericht_fenster_schreiben", "tagesbericht_kann_nicht", "tagesbericht_vertretung_lesen", "tagesbericht_vertretungsplan"]);
    expect(D1_MIGRATION).toBeTruthy();
    const mig = fs.readFileSync(D1_MIGRATION, "utf8");
    for (const n of VERTRETUNG_RPC) expect(mig, n).toContain(`create or replace function public.${n}(`);
    expect(mig).toContain("public.tagesbericht_kann_nicht(p_funktion_id text, p_datum date, p_zurueck boolean default false)");
    expect(mig).toContain("public.tagesbericht_fenster_schreiben(p_fenster jsonb, p_version int)");
    expect(mig).toContain("public.tagesbericht_vertretung_lesen(p_von date, p_bis date)");
    expect(mig).toContain("public.tagesbericht_vertretungsplan(p_von date, p_bis date)");
    // version dépassée : PT409, jamais le code de sérialisation dans un corps (règle 20261021225500) — D1 ne lève que
    //  22023, 42501 et PT409
    expect(mig).toMatch(/errcode = 'PT409'/);
    expect([...new Set([...mig.matchAll(/errcode\s*=\s*'(\w+)'/g)].map((m) => m[1]))].sort()).toEqual(["22023", "42501", "PT409"]);
  });

  it("refus · les messages du serveur tels quels : 42501 clé AUS, 22023 « Rang schon vergeben », PT409 → KONFLIKT_CODE", async () => {
    antwort({ data: null, error: { code: "42501", message: AUS.fehler } });
    expect(await vrepo.lesen({ von: HEUTE, bis: HEUTE })).toEqual(AUS);
    antwort({ data: null, error: { code: "22023", message: "Änderung Nr. 1 ungültig — Rang schon vergeben" } });
    expect(await vrepo.rangSetzen({ id: "z" }, 1)).toEqual({ fehler: "Änderung Nr. 1 ungültig — Rang schon vergeben", code: "22023" });
    antwort({ data: null, error: { code: "PT409", message: KONFLIKT } });
    expect(await vrepo.fensterSchreiben({ fenster: { von: HEUTE }, version: 1 })).toEqual({ fehler: KONFLIKT, code: KONFLIKT_CODE });
    antwort({ data: null, error: { code: "PGRST202", message: "Could not find the function public.tagesbericht_vertretungsplan" } });
    expect(await vrepo.planLesen({ von: HEUTE, bis: HEUTE })).toEqual({ fehler: "Vertretungsplan konnte nicht geladen werden.", code: "PGRST202" });
  });

  it("démo · sous DEMO aucune requête ; la démo suit la carte comme le serveur ; une panne simulée est rendue comme le serveur", async () => {
    zustand.demo = true;
    // sans la clé (carte absente) : 42501, comme tagesbericht_vertretung_konto
    expect(await vrepo.lesen({ von: HEUTE, bis: HEUTE })).toEqual(AUS);
    _demoZuruecksetzen();
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" }));
    const v = await vrepo.lesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, 30) });
    expect(Object.keys(v).sort()).toEqual(["bis", "fenster", "kann_nicht", "vertreter", "von", "zu_vertreten"]);
    // PT409 du magasin (comme D1) → KONFLIKT_CODE à la porte, comme fehlerAus pour le serveur
    expect(await vrepo.fensterSchreiben({ fenster: { von: "2027-03-01", bis: "2027-03-02" }, version: 4 })).toEqual({ fehler: KONFLIKT, code: KONFLIKT_CODE });
    demoStoerungSetzen("42501");
    expect(await vrepo.planLesen({ von: HEUTE, bis: HEUTE })).toMatchObject({ code: "42501" });
    demoStoerungSetzen(KONFLIKT_CODE);
    expect(await vrepo.kannNicht({ funktion_id: "abrechnung", datum: "2026-12-04" })).toMatchObject({ code: KONFLIKT_CODE });
    expect(aufrufe).toEqual([]);
    schalterLeserSetzen(null);
  });

  it("démo · Anna : l'Abrechnung « zu vertreten » les jours d'absence de Ben (rang 1), sa fenêtre future, sans un mot du motif", () => {
    const s = neu();
    const v = s.vertretungLesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, 30) });
    expect(v.zu_vertreten).toEqual(expect.arrayContaining([{ funktion_id: "abrechnung", datum: "2026-12-04", rang: 1 }, { funktion_id: "abrechnung", datum: "2026-12-07", rang: 1 }]));
    for (const x of v.zu_vertreten) expect(Object.keys(x).sort()).toEqual(["datum", "funktion_id", "rang"]);
    expect(v.fenster).toEqual([{ id: expect.any(String), profil_id: DEMO_ICH, von: "2026-12-15", bis: "2026-12-19", version: 1, archiviert: false, rueckwirkend: false }]);
    // la Disposition est partagée : Anna absente, David la tient — Ben (rang 1) n'est pas appelé
    expect(neu({ ich: P.ben }).vertretungLesen({ von: "2026-12-15", bis: "2026-12-19" }).zu_vertreten).toEqual([]);
    expect(v.vertreter).toEqual([{ funktion_id: "disposition", profil_id: P.ben, rang: 1 }]);
    // NON-FUITE
    const json = JSON.stringify(v);
    for (const mot of LIBELLES) expect(json, mot).not.toContain(mot);
    expect(JSON.stringify(v.zu_vertreten)).not.toContain(P.ben);
  });

  it("démo · borné comme vertretung_aktiv : jamais avant heute − 7 ni après heute + 90 ; refus · plus de 62 jours → 22023", () => {
    const s = neu();
    const v = s.vertretungLesen({ von: berlinTagPlus(HEUTE, -60), bis: HEUTE });
    for (const x of v.zu_vertreten) expect(x.datum >= berlinTagPlus(HEUTE, -7)).toBe(true);
    // Ben a des jours d'Urlaub il y a trois semaines : ils ne sortent pas
    const alt = s._stand().tage.filter((g) => g.profil_id === P.ben && g.status === "urlaub" && g.datum < berlinTagPlus(HEUTE, -7));
    expect(alt.length).toBeGreaterThan(0);
    for (const g of alt) expect(v.zu_vertreten.some((x) => x.datum === g.datum)).toBe(false);
    expect(s.vertretungLesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, 63) })).toEqual({ fehler: "Zeitraum ungültig (höchstens 62 Tage)", code: "22023" });
    expect(s.vertretungLesen({ von: HEUTE, bis: "2026-11-23" })).toMatchObject({ code: "22023" });
  });

  it("démo · David : la Verwaltung pendant la fenêtre FUTURE de Carla, sauf le jour de son « Kann nicht »", () => {
    const v = neu({ ich: P.david }).vertretungLesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, 30) });
    const verw = v.zu_vertreten.filter((x) => x.funktion_id === "verwaltung").map((x) => x.datum);
    expect(verw).toEqual(["2026-12-01", "2026-12-03"]);
    expect(v.kann_nicht).toEqual([{ funktion_id: "verwaltung", datum: "2026-12-02" }]);
    expect(JSON.stringify(v)).not.toContain(P.carla);
  });

  it("démo · Vertretungsplan (leitung) : partagée, ungedeckt, fenêtres avec quelle, rangs ; refus · un bureau → 42501", () => {
    const s = neu();
    const plan = s.vertretungsplan({ von: "2026-11-30", bis: "2026-12-07" });
    const am = (f, d) => plan.tage.find((x) => x.funktion_id === f && x.datum === d);
    expect(plan.funktionen.find((f) => f.id === "disposition").geteilt).toBe(true);
    expect(am("verwaltung", "2026-12-01")).toMatchObject({ traeger: P.david, art: "vertretung", rang: 1, werktag: true });
    expect(am("verwaltung", "2026-12-02")).toMatchObject({ traeger: null, art: "ungedeckt", werktag: true, konflikt: false });
    expect(am("abrechnung", "2026-12-04")).toMatchObject({ traeger: P.anna, art: "vertretung", rang: 1 });
    expect(am("abrechnung", "2026-12-05")).toMatchObject({ traeger: P.ben, art: "haupt", werktag: false });
    expect(plan.fenster.every((f) => f.quelle === "selbst" || f.quelle === "leitung")).toBe(true);
    expect(plan.fenster.some((f) => f.archiviert)).toBe(false);
    expect(plan.raenge).toEqual(expect.arrayContaining([expect.objectContaining({ funktion_id: "verwaltung", profil_id: P.david, rang: 1 })]));
    expect(plan.kann_nicht).toEqual([{ funktion_id: "verwaltung", datum: "2026-12-02", profil_id: P.david }]);
    expect(neu({ leitung: false }).vertretungsplan({ von: "2026-11-30", bis: "2026-12-07" })).toEqual({ fehler: "Keine Berechtigung", code: "42501" });
  });

  it("démo · fenêtre : poser (future), relire, déplacer (version + 1), archiver — jamais effacée", () => {
    const s = neu({ ich: P.ben, leitung: false });
    const f = s.fensterSchreiben({ fenster: { von: "2027-01-11", bis: "2027-01-15" }, version: null });
    expect(f).toEqual({ id: expect.any(String), profil_id: P.ben, von: "2027-01-11", bis: "2027-01-15", version: 1, archiviert: false, rueckwirkend: false });
    expect(s.vertretungLesen({ von: "2027-01-01", bis: "2027-01-31" }).fenster).toEqual([f]);
    const g = s.fensterSchreiben({ fenster: { id: f.id, von: "2027-01-11", bis: null }, version: 1 });
    expect(g).toMatchObject({ version: 2, bis: null });
    const rejeu = s.fensterSchreiben({ fenster: { id: f.id, von: "2027-01-11", bis: null }, version: 1 });
    expect(rejeu).toEqual(g);
    const a = s.fensterSchreiben({ fenster: { id: f.id, von: "2027-01-11", bis: null, archiviert: true }, version: 2 });
    expect(a).toMatchObject({ version: 3, archiviert: true });
    expect(s.vertretungLesen({ von: "2027-01-01", bis: "2027-01-31" }).fenster).toEqual([]);
    expect(s._stand().fenster.some((x) => x.id === f.id)).toBe(true);
    expect(s.fensterSchreiben({ fenster: { id: f.id, von: "2027-01-11", bis: "2027-01-12" }, version: 3 })).toEqual({ fehler: "Abwesenheit ist archiviert", code: "22023" });
    // D1 : archiver à nouveau = rejeu (la fenêtre telle quelle, quelle que soit la version), rien ne bouge
    const vorher = JSON.stringify(s._stand());
    expect(s.fensterSchreiben({ fenster: { id: f.id, archiviert: true }, version: 1 })).toEqual(a);
    expect(JSON.stringify(s._stand())).toBe(vorher);
    // archiver une fenêtre qui n'existe pas → 22023
    expect(s.fensterSchreiben({ fenster: { id: "7b000000-0000-4000-8000-0000000f9999", archiviert: true }, version: 1 })).toEqual({ fehler: "Eingabe ungültig — keine Abwesenheit", code: "22023" });
  });

  it("démo · D1 : fenêtre RÉTROACTIVE permise et marquée rueckwirkend ; bornes von ≥ 2026-01-01 et ≤ heute + 400", () => {
    const s = neu({ ich: P.ben, leitung: false });
    const f = s.fensterSchreiben({ fenster: { von: "2026-11-02", bis: "2026-11-06" }, version: null });
    expect(f).toMatchObject({ von: "2026-11-02", rueckwirkend: true, version: 1 });
    // heute − 7 pile : pas encore rétroactif
    expect(s.fensterSchreiben({ fenster: { von: "2026-11-17", bis: "2026-11-17" }, version: null })).toMatchObject({ rueckwirkend: false });
    // la marque reste (trace) : allonger dans le futur ne l'efface pas
    expect(s.fensterSchreiben({ fenster: { id: f.id, von: "2026-11-02", bis: "2026-11-09" }, version: 1 })).toMatchObject({ rueckwirkend: true, version: 2 });
    const DATUM = { fehler: "Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)", code: "22023" };
    expect(s.fensterSchreiben({ fenster: { von: "2025-12-31", bis: null }, version: null })).toEqual(DATUM);
    expect(s.fensterSchreiben({ fenster: { von: berlinTagPlus(HEUTE, 401), bis: null }, version: null })).toEqual(DATUM);
    expect(s.fensterSchreiben({ fenster: { von: berlinTagPlus(HEUTE, 400), bis: null }, version: null })).toMatchObject({ rueckwirkend: false });
  });

  it("refus · démo, D1 : un compte bureau et l'id de la fenêtre d'un AUTRE → 42501 ; la leitung → 22023 « wechselt nie die Person »", () => {
    const fremd = neu().vertretungsplan({ von: "2026-12-01", bis: "2026-12-31" }).fenster.find((f) => f.profil_id === P.carla);
    expect(fremd).toBeTruthy();
    const buero = neu({ leitung: false });
    const vorher = JSON.stringify(buero._stand());
    expect(buero.fensterSchreiben({ fenster: { id: fremd.id, von: fremd.von, bis: fremd.bis }, version: fremd.version }))
      .toEqual({ fehler: "Keine Berechtigung — nur die eigene Abwesenheit", code: "42501" });
    expect(buero.fensterSchreiben({ fenster: { id: fremd.id, archiviert: true }, version: fremd.version }))
      .toEqual({ fehler: "Keine Berechtigung — nur die eigene Abwesenheit", code: "42501" });
    expect(JSON.stringify(buero._stand())).toBe(vorher);
    expect(neu().fensterSchreiben({ fenster: { id: fremd.id, profil_id: P.ben, von: fremd.von, bis: fremd.bis }, version: fremd.version }))
      .toEqual({ fehler: "Eingabe ungültig — eine Abwesenheit wechselt nie die Person", code: "22023" });
  });

  it("démo · la leitung pose la fenêtre d'un autre (l'appel du matin) : quelle « leitung » au plan seulement", () => {
    const s = neu();
    const f = s.fensterSchreiben({ fenster: { profil_id: P.ben, von: HEUTE, bis: HEUTE }, version: null });
    expect(f).not.toHaveProperty("quelle");
    expect(s.vertretungsplan({ von: HEUTE, bis: HEUTE }).fenster.find((x) => x.id === f.id).quelle).toBe("leitung");
    expect(s.vertretungLesen({ von: HEUTE, bis: HEUTE }).zu_vertreten).toEqual([{ funktion_id: "abrechnung", datum: HEUTE, rang: 1 }]);
  });

  it.each([
    ["bis avant von", { von: "2026-12-10", bis: "2026-12-09" }, null, "Abwesenheit: bis liegt vor von", "22023"],
    ["date illisible", { von: "10.12.2026", bis: null }, null, "Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)", "22023"],
    ["plus de 400 jours", { von: "2027-01-01", bis: "2028-02-05" }, null, "Abwesenheit: höchstens 400 Tage", "22023"],
    ["chevauche sa fenêtre du 15.12", { von: "2026-12-18", bis: "2026-12-22" }, null, "Abwesenheit überschneidet sich mit einer anderen — bitte die bestehende ändern", "22023"],
    ["version d'une fenêtre neuve ≠ 0 (PT409 comme D1)", { von: "2027-03-01", bis: "2027-03-02" }, 4, KONFLIKT, "PT409"],
    ["pas un objet", null, null, "Eingabe ungültig — keine Abwesenheit", "22023"],
  ])("refus · démo, fenêtre : %s → %s, rien écrit", (_n, fenster, version, text, code) => {
    const s = neu();
    const vorher = JSON.stringify(s._stand());
    expect(s.fensterSchreiben({ fenster, version })).toEqual({ fehler: text, code });
    expect(JSON.stringify(s._stand())).toBe(vorher);
  });

  it("refus · démo : un bureau pour un autre → 42501 ; version périmée → PT409 ; personne partie → 22023 ; rien écrit", () => {
    const buero = neu({ leitung: false });
    const vorher = JSON.stringify(buero._stand());
    expect(buero.fensterSchreiben({ fenster: { profil_id: P.ben, von: "2027-01-04", bis: null } })).toEqual({ fehler: "Keine Berechtigung — nur die eigene Abwesenheit", code: "42501" });
    const eigene = buero.vertretungLesen({ von: "2026-12-01", bis: "2026-12-31" }).fenster[0];
    expect(buero.fensterSchreiben({ fenster: { id: eigene.id, von: "2026-12-15", bis: "2026-12-16" }, version: 7 })).toEqual({ fehler: KONFLIKT, code: "PT409" });
    expect(JSON.stringify(buero._stand())).toBe(vorher);
    expect(neu().fensterSchreiben({ fenster: { profil_id: P.eva, von: "2027-01-04", bis: null } })).toEqual({ fehler: "Person unbekannt oder kein aktives Büro-Konto", code: "22023" });
  });

  it("démo · « Kann nicht vertreten » : le rang suivant (ici aucun) → ungedeckt ; rejeu = la même réponse", () => {
    const s = neu({ ich: P.david });
    expect(s.kannNicht({ funktion_id: "verwaltung", datum: "2026-12-01" })).toEqual({ funktion_id: "verwaltung", datum: "2026-12-01", kann_nicht: true });
    expect(s.kannNicht({ funktion_id: "verwaltung", datum: "2026-12-01" })).toEqual({ funktion_id: "verwaltung", datum: "2026-12-01", kann_nicht: true });
    expect(s.vertretungLesen({ von: HEUTE, bis: "2026-12-31" }).zu_vertreten.filter((x) => x.funktion_id === "verwaltung").map((x) => x.datum)).toEqual(["2026-12-03"]);
    expect(s._stand().kannNicht.filter((k) => k.datum === "2026-12-01")).toHaveLength(1);
  });

  it("démo · « Doch vertreten » (zurueck) : l'absage est ARCHIVÉE, jamais effacée ; le jour revient ; sans absage = sans effet", () => {
    const s = neu({ ich: P.david });
    const n = s._stand().kannNicht.length;
    expect(s.kannNicht({ funktion_id: "verwaltung", datum: "2026-12-02", zurueck: true })).toEqual({ funktion_id: "verwaltung", datum: "2026-12-02", kann_nicht: false });
    const st = s._stand().kannNicht;
    expect(st).toHaveLength(n);   // rien d'effacé
    expect(st.find((k) => k.datum === "2026-12-02").archiviert_am).toEqual(expect.any(String));
    const v = s.vertretungLesen({ von: HEUTE, bis: "2026-12-31" });
    expect(v.kann_nicht).toEqual([]);
    expect(v.zu_vertreten.filter((x) => x.funktion_id === "verwaltung").map((x) => x.datum)).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
    // rejeu du retrait : sans effet, rien ne bouge
    const vorher = JSON.stringify(s._stand());
    expect(s.kannNicht({ funktion_id: "verwaltung", datum: "2026-12-02", zurueck: true })).toEqual({ funktion_id: "verwaltung", datum: "2026-12-02", kann_nicht: false });
    expect(JSON.stringify(s._stand())).toBe(vorher);
    // retirer sans être remplaçant en vigueur → 42501
    expect(neu({ ich: P.ben }).kannNicht({ funktion_id: "verwaltung", datum: "2026-12-02", zurueck: true })).toMatchObject({ code: "42501" });
  });

  it.each([
    ["pas appelé ce jour (Ben présent)", { ich: DEMO_ICH }, { funktion_id: "abrechnung", datum: "2026-11-25" }, "Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht", "42501"],
    ["titulaire, pas remplaçant", { ich: DEMO_PROFILE.ben }, { funktion_id: "abrechnung", datum: "2026-12-04" }, "Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht", "42501"],
    ["jour passé", { ich: DEMO_ICH }, { funktion_id: "abrechnung", datum: "2026-11-23" }, "Datum ungültig — heute oder später (höchstens 90 Tage im Voraus)", "22023"],
    ["fonction inconnue", { ich: DEMO_ICH }, { funktion_id: "lager", datum: "2026-12-04" }, "Funktion unbekannt", "22023"],
  ])("refus · démo, Kann nicht : %s → %s, rien écrit", (_n, o, args, text, code) => {
    const s = neu(o);
    const vorher = JSON.stringify(s._stand());
    expect(s.kannNicht(args)).toEqual({ fehler: text, code });
    expect(JSON.stringify(s._stand())).toBe(vorher);
  });

  it("démo · le rang au référentiel ; refus · « Rang schon vergeben », deux titulaires sans la case, retirer la case → 22023, tout ou rien", () => {
    const s = neu();
    const stamm = s.stammLesen();
    const z = (id) => stamm.zuordnungen.find((x) => x.id === id);
    expect(s.stammSchreiben([rangOp(z("7b000000-0000-4000-8000-00000000b004"), 3)])).toEqual({ angewendet: 1 });
    expect(s._stand().zuordnungen.find((x) => x.id === "7b000000-0000-4000-8000-00000000b004").rang).toBe(3);
    const vorher = JSON.stringify(s._stand());
    const carla = { art: "zuordnung", id: "7b000000-0000-4000-8000-00000000b0f1", profil_id: P.carla, funktion_id: "abrechnung", gueltig_ab: "2026-12-01", gueltig_bis: null };
    expect(s.stammSchreiben([{ ...carla, rolle: "vertretung", rang: 1 }])).toEqual({ fehler: "Änderung Nr. 1 ungültig — Rang schon vergeben", code: "22023" });
    expect(s.stammSchreiben([{ art: "person", profil_id: P.ben, std_von: "07:00", std_bis: "15:00" }, { ...carla, rolle: "haupt" }]))
      .toEqual({ fehler: "Änderung Nr. 2 ungültig — Zwei Hauptverantwortliche gleichzeitig nur bei geteilter Funktion", code: "22023" });
    expect(s.stammSchreiben([geteiltOp(stamm.funktionen.find((f) => f.id === "disposition"), false)]))
      .toEqual({ fehler: "Änderung Nr. 1 ungültig — Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden", code: "22023" });
    expect(s.stammSchreiben([{ ...carla, rolle: "vertretung", rang: 0 }])).toMatchObject({ code: "22023" });
    expect(JSON.stringify(s._stand())).toBe(vorher);
    // la case posée, le second titulaire passe
    expect(s.stammSchreiben([geteiltOp(stamm.funktionen.find((f) => f.id === "abrechnung"), true), { ...carla, rolle: "haupt" }])).toEqual({ angewendet: 2 });
    expect(s.vertretungsplan({ von: "2026-12-04", bis: "2026-12-04" }).tage.find((x) => x.funktion_id === "abrechnung")).toMatchObject({ traeger: P.carla, art: "haupt" });
  });

  it("clé AUS (vertretung:false) : les quatre RPC D → 42501 ; le référentiel ignore rang et geteilt (Stufe A) ; rien écrit par un refus", () => {
    const aus = neu({ vertretung: false });
    const vorher = JSON.stringify(aus._stand());
    for (const r of [aus.vertretungLesen({ von: HEUTE, bis: HEUTE }), aus.vertretungsplan({ von: HEUTE, bis: HEUTE }),
      aus.fensterSchreiben({ fenster: { von: HEUTE, bis: HEUTE } }), aus.kannNicht({ funktion_id: "abrechnung", datum: "2026-12-04" })]) expect(r).toEqual(AUS);
    expect(JSON.stringify(aus._stand())).toBe(vorher);
    const carla = { art: "zuordnung", id: "7b000000-0000-4000-8000-00000000b0f1", profil_id: P.carla, funktion_id: "abrechnung", rolle: "haupt", gueltig_ab: "2026-12-01", gueltig_bis: null, rang: 1 };
    expect(aus.stammSchreiben([carla])).toEqual({ angewendet: 1 });
    // D1 clé AUS : le rang de l'op est ignoré (un haupt n'en a jamais) ; le Stamm d'hier ne le montre pas
    expect(aus._stand().zuordnungen.find((x) => x.id === carla.id).rang).toBeNull();
    expect(aus.stammLesen().zuordnungen.find((x) => x.id === carla.id)).not.toHaveProperty("rang");
  });

  it("hooks · éteint : une clé de cache à part (jamais celle d'une période) ; relire = Vertretung, plan, rapport", async () => {
    const { vertretungSchluessel, vertretungsplanSchluessel, vertretungNeuLaden } = await import("../hooks.js");
    expect(vertretungSchluessel(HEUTE, HEUTE)).toEqual(["tagesbericht", "vertretung", HEUTE, HEUTE]);
    expect(vertretungSchluessel(HEUTE, HEUTE, false)).toEqual(["tagesbericht", "vertretung", "aus"]);
    expect(vertretungsplanSchluessel(HEUTE, HEUTE, false)).toEqual(["tagesbericht", "vertretungsplan", "aus"]);
    const client = { invalidateQueries: vi.fn(async () => {}) };
    await vertretungNeuLaden(client);
    // audit lot C (28.11) : une fenêtre ou un « Kann nicht » relit aussi l'Übergabe, « Gelesen » et la Rückgabe du même écran
    expect(client.invalidateQueries.mock.calls.map((c) => c[0].queryKey)).toEqual([["tagesbericht", "vertretung"], ["tagesbericht", "vertretungsplan"], ["tagesbericht", "bericht"],
      ["tagesbericht", "uebergabe"], ["tagesbericht", "uebergabe_quittung"], ["tagesbericht", "rueckgabe"]]);
  });

  it("clé AUS : les lectures d'hier au bit près ; clé AN (D1) : team, stand, auskunft inchangés, lesen et stammLesen enrichis", () => {
    const an = neu(), aus = neu({ vertretung: false });
    const unveraendert = (s) => JSON.stringify([s.team({ von: "2026-10-01", bis: "2026-12-31" }), s.standLesen({ von: "2026-10-01", bis: "2026-11-24" }), s.auskunft(null)]);
    expect(unveraendert(an)).toBe(unveraendert(aus));
    const lA = aus.lesen({ von: "2026-10-01", bis: "2026-12-31" }), sA = aus.stammLesen();
    expect(JSON.stringify([lA, sA])).not.toMatch(/"rang"|"geteilt"|"fenster"|"kann_nicht"|"korrekturen"/);
    // vertretung_aktiv v1 (AUS) : { funktion_id, datum } seulement
    for (const x of lA.vertretung_aktiv) expect(Object.keys(x).sort()).toEqual(["datum", "funktion_id"]);
    // AN : vertretung_aktiv v2 = zu_vertreten de vertretung_lesen (même liste), rang des affectations
    const lN = an.lesen({ von: "2026-11-24", bis: "2026-12-31" });
    expect(lN.vertretung_aktiv).toEqual(an.vertretungLesen({ von: "2026-11-24", bis: "2026-12-24" }).zu_vertreten.concat(
      an.vertretungLesen({ von: "2026-12-25", bis: "2026-12-31" }).zu_vertreten));
    for (const x of lN.vertretung_aktiv) expect(Object.keys(x).sort()).toEqual(["datum", "funktion_id", "rang"]);
    expect(lN.zuordnungen.find((z) => z.funktion_id === "abrechnung")).toMatchObject({ art: "vertretung", rang: 1 });
    expect(lN.zuordnungen.find((z) => z.funktion_id === "disposition")).toMatchObject({ art: "haupt", rang: null });
    // le reste du rapport : les mêmes octets que clé AUS
    const ohne = (b) => JSON.stringify({ ...b, vertretung_aktiv: null, zuordnungen: b.zuordnungen.map((z) => { const o = { ...z }; delete o.rang; return o; }) });
    expect(ohne(lN)).toBe(ohne(aus.lesen({ von: "2026-11-24", bis: "2026-12-31" })));
    const sN = an.stammLesen();
    expect(sN.funktionen.find((f) => f.id === "disposition").geteilt).toBe(true);
    expect(sN.zuordnungen.find((z) => z.funktion_id === "verwaltung" && z.art === "vertretung")).toMatchObject({ rang: 1, korrekturen: [] });
  });
});
