// ============================================================
//  WORTLAUT 532, LAUF 4, LOT K14 : UN INSTANT NE DEVIENT PAS UN JOUR SANS
//  DIRE OÙ.
//
//  Relevé statique des migrations, sans base. La faute du 10.10 tenait en une
//  ligne : `(p_woche ->> 'monday')::timestamptz::date`. Un instant ISO envoyé
//  par un navigateur à Berlin (« 2026-10-18T22:00:00.000Z ») devient une date
//  dans le fuseau de la SESSION, UTC chez Supabase : la veille. La forme juste
//  dit le fuseau : `(x::timestamptz at time zone 'Europe/Berlin')::date`, ou
//  passe par public.plan_montag (migration 20261011140000).
//
//  Ce que le banc tient :
//   ① aucune migration n'écrit `::timestamptz::date` (ni `::timestamp::date`)
//     hors des deux lignes historiques que K14 a remplacées ;
//   ② la DERNIÈRE définition de plan_woche_schreiben et de
//     uebernahme_plan_woche est celle de K14, et elle passe par plan_montag ;
//   ③ ces deux redéfinitions sont leurs sources à UNE ligne près : rien
//     d'autre n'a bougé en recopiant ;
//   ④ l'outil de réparation refuse ce qu'il doit refuser, avant toute porte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { argumenteFehler, berichtZeilen } from "../../scripts/v10/balayage/plandatum-reparatur.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const DATEIEN = readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const lies = (f) => readFileSync(path.join(MIG, f), "utf8");
const K14 = "20261011140000_w532_k14_plan_montag_in_berlin.sql";

/** Ce qui s'exécute : sans commentaires de ligne ni chaînes entre apostrophes
 *  (une chaîne peut NOMMER la faute, comme la garde de K14 qui la cherche). */
const wirkt = (sql) => sql.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n").replace(/'(?:[^']|'')*'/g, "''");

// Un instant tiré en jour sans fuseau : ::timestamptz::date, ::timestamp::date,
// avec ou sans parenthèse et espaces entre les deux.
const FAUTE = /::\s*timestamp(?:tz)?\s*\)?\s*::\s*date\b/gi;

// Les deux lignes du 12.09 et du 10.10, laissées dans leurs fichiers (une
// migration posée ne se réécrit pas) et remplacées par K14.
const HISTORISCH = Object.freeze({
  "20260912140000_m1_planung_schichten_eigene_tabellen.sql": 1,
  "20261010100000_w532_plan_woche_schreiben.sql": 1,
});

/** Le corps d'une fonction tel qu'un fichier le définit (de « create or replace
 *  function public.<nom>( » au premier « end $$; » qui suit). */
function koerper(datei, name) {
  const zeilen = lies(datei).split("\n");
  const i = zeilen.findIndex((l) => l.startsWith(`create or replace function public.${name}(`));
  if (i < 0) return null;
  const j = zeilen.findIndex((l, k) => k > i && l === "end $$;");
  return zeilen.slice(i, j + 1);
}
const letzteDefinition = (name) => [...DATEIEN].reverse().find((f) =>
  new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\s*\\(`, "i").test(lies(f)));

describe("K14 ① · aucun instant tiré en jour sans fuseau", () => {
  it("le motif attrape bien la faute du 10.10 et laisse passer la forme juste", () => {
    expect(wirkt("v := (nullif(p_woche ->> 'monday', ''))::timestamptz::date;").match(FAUTE)).toHaveLength(1);
    expect(wirkt("v := (x::timestamptz)::date;").match(FAUTE)).toHaveLength(1);
    expect(wirkt("v := x :: timestamp :: date;").match(FAUTE)).toHaveLength(1);
    expect(wirkt("v := (x::timestamptz at time zone 'Europe/Berlin')::date;").match(FAUTE)).toBeNull();
    expect(wirkt("-- ::timestamptz::date en commentaire\nraise 'x ::timestamptz::date';").match(FAUTE)).toBeNull();
  });

  it("aucune migration n'en porte, hors les deux lignes historiques que K14 remplace", () => {
    const funde = {};
    for (const f of DATEIEN) {
      const n = (wirkt(lies(f)).match(FAUTE) || []).length;
      if (n) funde[f] = n;
    }
    expect(funde).toEqual(HISTORISCH);
  });
});

describe("K14 ② · la dernière définition des deux écrivains est celle de K14", () => {
  for (const name of ["plan_woche_schreiben", "uebernahme_plan_woche"]) {
    it(`${name} : définie en dernier par K14, le lundi passe par plan_montag`, () => {
      expect(letzteDefinition(name)).toBe(K14);
      const k = koerper(K14, name).join("\n");
      expect(k).toMatch(/v_monday := public\.plan_montag\(/);
      expect(wirkt(k).match(FAUTE)).toBeNull();
    });
  }
});

describe("K14 ③ · une ligne de changée, pas deux", () => {
  const FAELLE = [
    ["plan_woche_schreiben", "20261010100000_w532_plan_woche_schreiben.sql",
      "    v_monday := public.plan_montag(p_woche ->> 'monday');"],
    ["uebernahme_plan_woche", "20260912140000_m1_planung_schichten_eigene_tabellen.sql",
      "    v_monday := public.plan_montag(v_w ->> 'monday');"],
  ];
  for (const [name, quelle, neueZeile] of FAELLE) {
    it(`${name} : identique à ${quelle.slice(0, 14)} sauf la ligne du lundi`, () => {
      const alt = koerper(quelle, name);
      const neu = koerper(K14, name);
      expect(neu).toHaveLength(alt.length);
      const anders = alt.map((l, i) => (l === neu[i] ? null : i)).filter((i) => i != null);
      expect(anders).toHaveLength(1);
      expect(alt[anders[0]]).toMatch(/::timestamptz::date;$/);
      expect(neu[anders[0]]).toBe(neueZeile);
    });
  }
});

describe("K14 ④ · l'outil de réparation", () => {
  it("refuse un monde inconnu, une angabe inconnue (--help compris) et la production sans confirmation", () => {
    expect(argumenteFehler({ welt: undefined })).toMatch(/staging oder production/);
    expect(argumenteFehler({ welt: "--help" })).toMatch(/staging oder production/);
    expect(argumenteFehler({ welt: "staging", unbekannt: ["--help"] })).toMatch(/Unbekannte Angabe/);
    expect(argumenteFehler({ welt: "production", anwenden: true })).toMatch(/--produktion-bestaetigt/);
  });
  it("laisse lire partout, et appliquer au staging ou en production confirmée", () => {
    expect(argumenteFehler({ welt: "production" })).toBeNull();
    expect(argumenteFehler({ welt: "staging", anwenden: true })).toBeNull();
    expect(argumenteFehler({ welt: "production", anwenden: true, produktionBestaetigt: true })).toBeNull();
  });
  it("dit ce qu'il laisse, pas seulement ce qu'il corrige", () => {
    const l = berichtZeilen({ wochen: { einen_tag_frueh: 1 }, schichten: { einen_tag_frueh: 7 }, kraftstoff_neu_zu_verbuchen: 0,
      beispiele: [{ tabelle: "schichten", tag: "19.10-25.10.26", wochentag: 0, ist: "2026-10-18", soll: "2026-10-19" }],
      nicht_angefasst: [{ tabelle: "schichten", tag: "19.10-25.10.26", wochentag: 4, ist: "2026-10-20", soll: "2026-10-23", befund: "abweichend" }] });
    expect(l.join("\n")).toMatch(/2026-10-18 → 2026-10-19/);
    expect(l.join("\n")).toMatch(/LAISSÉ\s+: abweichend schichten 19\.10-25\.10\.26 t4/);
  });
});
