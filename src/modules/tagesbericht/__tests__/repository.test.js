// ============================================================
//  TAGESBERICHT · BANC DE LA PORTE CLIENT ET DU MAGASIN DE DÉMO (lot A3, 24.11.2026).
//  ① les RPC du contrat §2 : noms, paramètres p_*, rien d'autre ;
//  ② les refus : { fehler, code } — le message allemand du serveur, 40001 tel quel, réseau, technique ;
//  ③ la démo : aucune requête, écrire / relire, version (40001), tâche hors fonction refusée (42501),
//     saisie jugée comme au serveur, vertretung, équipe, référentiel tout-ou-rien ;
//  ④ la démo montre chaque état d'écran ; les pannes se simulent.
//  Supabase simulé (vi.mock) : aucun appel réseau. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const zustand = vi.hoisted(() => ({ demo: false, rpc: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => zustand.rpc(...a) } }));
vi.mock("../../../lib/storage.js", () => ({ get DEMO() { return zustand.demo; } }));

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tagesberichtRepository as repo, istFehler, fehlerAus, tagNutzlast, OHNE_NETZ_TEXT } from "../repository.js";
import { TEXT_MAX } from "../konstanten.js";
import {
  demoSpeicherErstellen, _demoZuruecksetzen, demoStoerungSetzen, demoTagesbericht, DEMO_ICH, DEMO_PROFILE, DEMO_THEMEN,
} from "../demo.js";
import { feiertageLand } from "../../../lib/feiertageLand.js";
import { berlinTagPlus } from "../../../lib/dates.js";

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

  it("les cinq noms sont écrits EN LITTÉRAL dans le code (relevés de la maison), et chacun existe dans la migration", () => {
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/repository.js"), "utf8");
    const genannt = [...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect(genannt).toEqual(["tagesbericht_lesen", "tagesbericht_stamm_lesen", "tagesbericht_stamm_schreiben", "tagesbericht_tag_schreiben", "tagesbericht_team"]);
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261124210000_tagesbericht_basis.sql"), "utf8");
    for (const n of genannt) expect(mig, n).toContain(`create or replace function public.${n}(`);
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
    expect(f({}, "2026-11-25")).toEqual({ fehler: "Datum ungültig — höchstens heute", code: "22023" });
    expect(f({}, "2025-12-31")).toMatchObject({ code: "22023" });
    expect(f(null)).toEqual({ fehler: "Eingabe ungültig — kein Tag", code: "22023" });
    expect(f({ eintraege: [{ thema_id: "kein-uuid" }] })).toMatchObject({ fehler: "Eintrag ungültig — keine Aufgabe" });
    expect(f({ eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung }, { thema_id: DEMO_THEMEN.einsatzplanung }] })).toMatchObject({ fehler: "Eintrag ungültig — Aufgabe fehlt oder doppelt" });
    expect(f({ eintraege: [{ thema_id: DEMO_THEMEN.einsatzplanung, erledigt: "x".repeat(TEXT_MAX + 1) }] })).toEqual({ fehler: `erledigt: höchstens ${TEXT_MAX} Zeichen`, code: "22023" });
    expect(s.lesen({ von: "2026-01-01", bis: "2027-03-01" })).toEqual({ fehler: "Zeitraum ungültig (höchstens 400 Tage)", code: "22023" });
    expect(s.lesen({ von: "2026-11-30", bis: "2026-11-01" })).toMatchObject({ code: "22023" });
  });

  it("nachgetragen : un jour écrit plus de 7 jours après sa date", () => {
    const s = neu();
    const alt = "2026-11-02";   // lundi, 22 jours avant
    const v = s.lesen({ von: alt, bis: alt }).tage[0];
    const r = s.tagSchreiben({ datum: alt, tag: { status: "buero" }, version: v ? v.version : null });
    expect(r.nachgetragen).toBe(true);
    const frisch = s.tagSchreiben({ datum: HEUTE, tag: { status: "buero" } });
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
    expect(kaputt).toEqual({ fehler: "Zuordnung: nur ein Büro-Konto", code: "22023" });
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
    expect(st.signale.length).toBeGreaterThan(0);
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
    expect(new Set(st.zuordnungen.map((z) => z.email))).toEqual(new Set(["anna.arndt@demo.invalid", "ben.bauer@demo.invalid", "carla.conrad@demo.invalid", "david.dietz@demo.invalid"]));
  });
});
