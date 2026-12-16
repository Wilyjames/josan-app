// ============================================================
//  PLANSPIEL A4 17.12. — banc de FIDÉLITÉ « N faits → N animations, 0 sans fait » (règle FIDÉLITÉ 16.12, e484b33258).
//  Le chemin RÉEL de l'app, de bout en bout, sauf le réseau :
//   les dossiers (state:ketten) et leurs étapes (state:koordination) sont des lignes de public.app_state dans PGlite (arbre
//   ENTIER des migrations, monde _welt.js) → ablaufGesten.liste() (tagesbericht/ablaufRepository.js, ses portes lisent ces
//   lignes) → alleLesen (host/leser.js : lecteur « Was läuft? ») → window.PL_APP.lesen → la ville réelle
//   (docs/planspiel-1215/plan/p1b-app.js : PL.appLeben, PL.appFakten, chargé tel quel) → neuMalen() (host/neuMalen.js) →
//   window.PL.karte.fakt(f) : UNE animation par appel (une pastille glisse une fois, l'heure s'affiche).
//   ① première lecture : rien n'a été observé → 0 animation ; relectures sans changement → 0, toujours
//   ② N faits écrits en base entre deux lectures (un pas suivant, un départ, une fin) → exactement N animations, chacune le
//      bon fait (art, de → vers, heure) ; puis de nouveau 0
//   ③ plus de 8 faits d'un coup : 8 animations (la borne de neuMalen), jamais une de plus ; un dossier de paie : jamais
//  DONNÉES INVENTÉES (dossiers de banc) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";
import { alleLesen } from "../../host/leser.js";
import { neuMalen } from "../../host/neuMalen.js";
import { PLANSPIEL_PROFILE } from "../../host/schalter.js";
import { folgeAufgabeId } from "../../../tagesbericht/ablauf.js";
import { ablaufGesten, _bancToreSetzen } from "../../../tagesbericht/ablaufRepository.js";

const HEUTE = "2026-12-15";
const STADT = path.resolve(__dirname, "../../../../../docs/planspiel-1215/plan/p1b-app.js");
let W;

// ---------- les dossiers de banc ----------
const modell = (id, name, schritte) => ({ id, name, schritte: schritte.map(([funktion_id, titel, frist], i) => ({ nr: i + 1, funktion_id, funktion_name: `Funktion ${funktion_id}`, titel, frist_werktage: frist })) });
const M = modell("tankbeleg", "Tankbeleg prüfen", [["tank_ln", "Beleg ansehen", 2], ["verwaltung", "Beleg ablegen", 1], ["buchhaltung", "Buchen", 3]]);
const M_LOHN = modell("monatsabschluss_lohn", "Monatsabschluss", [["einsatzleitung", "Stunden prüfen", 2], ["personal_lohn", "Abrechnen", 3]]);
const kette = (id, m = M) => ({ id, kette: "funktion_folge", abgebrochen: false, kontext: { folge: { modell: { id: m.id, name: m.name }, schritte: m.schritte } }, schritte: [] });
const todo = (k, nr, status, am = null) => ({ id: folgeAufgabeId(k, nr), status, ...(am ? { erledigtAm: am, aktualisiert: am } : {}) });

// ---------- le stockage : public.app_state de PGlite ----------
const schreiben = async (key, wert) => W.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
  on conflict (key) do update set value = excluded.value, updated_at = now()`, [key, JSON.stringify(wert)]);
const lesenZeile = async (key) => { const r = (await W.query("select value from public.app_state where key = $1", [key])).rows[0]; return r ? JSON.parse(r.value) : null; };
async function stand(ketten, todos) { await schreiben("state:ketten", ketten); await schreiben("state:koordination", { todos }); }

// ---------- la ville réelle, chargée telle quelle ----------
function stadtLaden() {
  const PL = { ORT: new Map(PLANSPIEL_PROFILE.map((p) => [`prof.${p}`, { typ: "profil" }])) };
  const karte = { fakt: vi.fn(), zuege: vi.fn(), wecken: vi.fn(), neuZeichnen: vi.fn() };
  const window = { PL, PL_APP: null };
  const ctx = vm.createContext({ window, document: { querySelectorAll: () => [] }, Intl, Date, Map, Set, console });
  vm.runInContext(fs.readFileSync(STADT, "utf8"), ctx);
  PL.karte = karte;
  return { window, PL, karte };
}

/** Une relecture, comme la boucle de 60 s de l'hôte (appDaten.jsx) : liste() → lecteurs → neuMalen() ; → les animations jouées. */
async function relesen(S) {
  const dossiers = await ablaufGesten.liste();
  expect(dossiers.fehler, JSON.stringify(dossiers)).toBeUndefined();
  S.window.PL_APP = { lesen: alleLesen({ dossiers, modelle: [M, M_LOHN], karte: {} }, { profil: "chefin", heute: HEUTE }) };
  const vor = S.karte.fakt.mock.calls.length;
  globalThis.window = S.window;
  vi.useFakeTimers({ toFake: ["setTimeout"] });   // seulement autour de neuMalen : les faits partent à 0,9 s d'écart
  try { neuMalen(); vi.runAllTimers(); } finally { vi.useRealTimers(); delete globalThis.window; }
  return S.karte.fakt.mock.calls.slice(vor).map(([f]) => f);
}

beforeAll(async () => {
  W = await weltAufbauen();
  _bancToreSetzen({
    ketten: { liste: async () => (await lesenZeile("state:ketten")) || [] },
    todos: { uebersicht: async () => ({ todos: ((await lesenZeile("state:koordination")) || {}).todos || [] }) },
  });
}, 600000);
afterAll(async () => { _bancToreSetzen(null); if (W) await W.close(); });

describe("FIDÉLITÉ · N faits → N animations, 0 sans fait", () => {
  it("① première lecture et relectures sans changement : 0 animation", async () => {
    const S = stadtLaden();
    await stand([kette("k-1"), kette("k-2"), kette("k-3")], [todo("k-1", 1, "offen"), todo("k-2", 1, "offen"), todo("k-3", 1, "erledigt"), todo("k-3", 2, "offen")]);
    expect(await relesen(S)).toEqual([]);   // rien n'a été observé : la ville ne joue rien d'inventé
    expect(S.PL.appLeben().zuege.map((z) => [z.key, z.nr])).toEqual([["k-1", 1], ["k-2", 1], ["k-3", 2]]);
    for (let i = 0; i < 5; i += 1) expect(await relesen(S)).toEqual([]);
    expect(S.karte.fakt).not.toHaveBeenCalled();
    globalThis.__S = S;
  }, 120000);

  it("② trois faits en base (pas suivant, départ, fin) → exactement trois animations, les bonnes ; puis 0", async () => {
    const S = globalThis.__S;
    // en base : k-1 fait son pas 1 (→ pas 2), k-4 démarre, k-2 a fait ses trois pas (fin) ; k-3 ne bouge pas
    await stand([kette("k-1"), kette("k-2"), kette("k-3"), kette("k-4")],
      [todo("k-1", 1, "erledigt", "2026-12-15T09:12:00Z"), todo("k-1", 2, "offen"), todo("k-2", 1, "erledigt"), todo("k-2", 2, "erledigt"), todo("k-2", 3, "erledigt"),
        todo("k-3", 1, "erledigt"), todo("k-3", 2, "offen"), todo("k-4", 1, "offen")]);
    const F = await relesen(S);
    expect(F).toHaveLength(3);
    const je = Object.fromEntries(F.map((f) => [f.art, f]));
    expect(Object.keys(je).sort()).toEqual(["ende", "start", "weiter"]);
    expect(je.weiter.z.key).toBe("k-1");
    expect(je.weiter.z.nr).toBe(2);
    expect(je.start.z.key).toBe("k-4");
    expect(je.start.von).toBe(null);
    expect(je.ende.z.key).toBe("k-2");
    expect(je.ende.nach).toBe(null);
    for (const f of F) expect(f.text).toMatch(/ · (um|erkannt um) \d{2}:\d{2}$/);   // chaque animation dit son heure
    expect(F.some((f) => /k-3/.test(f.z.key))).toBe(false);                        // ce qui n'a pas bougé ne bouge pas
    for (let i = 0; i < 3; i += 1) expect(await relesen(S)).toEqual([]);
    expect(S.karte.fakt).toHaveBeenCalledTimes(3);
  }, 120000);

  it("③ dix départs d'un coup : 8 animations (borne de neuMalen), jamais plus ; un dossier de paie n'anime jamais", async () => {
    const S = globalThis.__S;
    const alt = (await lesenZeile("state:ketten")) || [];
    const altT = ((await lesenZeile("state:koordination")) || {}).todos || [];
    const neu = Array.from({ length: 10 }, (_, i) => `k-n${String(i).padStart(2, "0")}`);
    await stand([...alt, ...neu.map((id) => kette(id)), kette("k-lohn", M_LOHN)], [...altT, ...neu.map((id) => todo(id, 1, "offen")), todo("k-lohn", 1, "erledigt"), todo("k-lohn", 2, "offen")]);
    const F = await relesen(S);
    expect(F).toHaveLength(8);
    expect(F.every((f) => f.art === "start")).toBe(true);
    expect(F.some((f) => f.z.key === "k-lohn")).toBe(false);
    expect(S.PL.appLeben().zuege.some((z) => z.key === "k-lohn")).toBe(false);
    expect(await relesen(S)).toEqual([]);
    // la paie avance : toujours rien
    await stand([...alt, ...neu.map((id) => kette(id)), kette("k-lohn", M_LOHN)], [...altT, ...neu.map((id) => todo(id, 1, "offen")), todo("k-lohn", 1, "erledigt"), todo("k-lohn", 2, "erledigt")]);
    expect(await relesen(S)).toEqual([]);
  }, 120000);
});
