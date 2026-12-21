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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { argumenteFehler, berichtZeilen } from "../../scripts/v10/balayage/plandatum-reparatur.mjs";
import { ABFRAGEN, FAELLE, MONDES, nurLesen, zeile,
  argumenteFehler as pruefenFehler } from "../../scripts/w532-k14-pruefen.mjs";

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
  // 08.11.2026 · suite-w : _uk_js_berlin_tag (B.k5) portait « (p::timestamp)::date »
  // sur la branche date-heure sans décalage ; remplacée par 20261108270900, et la
  // DERNIÈRE définition est tenue propre plus bas (garde ①b).
  "20261108250800_waechter_uk_bedarf.sql": 1,
  // 29.11.2026 (M9, M3 t39p B3) : kraftstoff_beleg_stellvertretend_protokollieren portait deux fois
  // « createdAt::timestamptz::date » (jour de la transaction pour l'écart ±3 jours), dans 140000 puis dans
  // sa redéfinition 150000 — posées, non réécrites. Remplacées par 20261129901700 ; la DERNIÈRE définition
  // est tenue propre plus bas (garde ①c).
  "20261127140000_kraftstoff_beleg_stellvertretend.sql": 2,
  "20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql": 2,
});
const KS_STV_BERLIN = "20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql";
const UK_BERLIN_TAG_ERSATZ = "20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql";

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

  it("①b la DERNIÈRE définition de _uk_js_berlin_tag est celle de 270900, et ne tire aucun jour sans fuseau", () => {
    expect(letzteDefinition("_uk_js_berlin_tag")).toBe(UK_BERLIN_TAG_ERSATZ);
    const k = koerper(UK_BERLIN_TAG_ERSATZ, "_uk_js_berlin_tag");
    expect(k).not.toBeNull();
    expect(wirkt(k.join("\n")).match(FAUTE)).toBeNull();
  });

  it("①c la DERNIÈRE définition de kraftstoff_beleg_stellvertretend_protokollieren est celle de 901700, et ne tire aucun jour sans fuseau", () => {
    expect(letzteDefinition("kraftstoff_beleg_stellvertretend_protokollieren")).toBe(KS_STV_BERLIN);
    const t = lies(KS_STV_BERLIN);
    const k = t.slice(t.indexOf("create or replace function public.kraftstoff_beleg_stellvertretend_protokollieren("));
    expect(k.length).toBeGreaterThan(1000);
    expect(wirkt(k).match(FAUTE)).toBeNull();
    expect(wirkt(k).match(/::\s*timestamptz\s+at\s+time\s+zone\s+''\)::date/g)).toHaveLength(2);   // les deux jours de transaction, en Berlin
    expect(t).toMatch(/\(nullif\(tx ->> 'createdAt', ''\)::timestamptz at time zone 'Europe\/Berlin'\)::date/);
    expect(t).toMatch(/\(nullif\(an ->> 'createdAt', ''\)::timestamptz at time zone 'Europe\/Berlin'\)::date/);
  });
});

// 22.10.2026 — CPU 2210 : plan_woche_schreiben est LEGITIMEMENT redéfinie par
// 20261022130000 (une Schicht/ligne/Baustelle inchangée ne se réécrit plus).
// La LOI de ce banc ne change pas : la dernière définition, QUELLE QU'ELLE
// SOIT, passe par plan_montag et ne tire aucun instant en jour sans fuseau.
// Le banc nomme donc le dernier écrivain ATTENDU de chaque fonction au lieu
// de supposer K14 pour toujours — supposer, c'est ce que ce fichier reproche
// aux autres.
const CPU2210 = "20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql";
const EXT21_PLAN = "20261030340000_ext21_papierkorb_plan.sql";
// 12.11.2026 (T14, M2.t-urgent) : 20261112431130 renomme à son tour l'enveloppe
// Papierkorb en plan_woche_schreiben_monat_vorher et pose devant elle une
// enveloppe du même nom (mois clos). Elle lit le lundi par plan_montag (pour
// savoir quels jours sont clos), n'écrit rien elle-même et passe tout à
// l'enveloppe d'avant. La LOI est tenue pour elle aussi (ci-dessous).
const T14_PLAN = "20261112431130_m2_t14_plan_monat_zu_server.sql";
const LETZTE_ERWARTET = Object.freeze({
  plan_woche_schreiben: CPU2210,
  uebernahme_plan_woche: K14,
});
describe("K14 ② · la dernière définition des deux écrivains est connue, et passe par plan_montag", () => {
  for (const [name, datei] of Object.entries(LETZTE_ERWARTET)) {
    it(`${name} : définie en dernier par ${datei === K14 ? "K14" : "CPU 2210"}, le lundi passe par plan_montag`, () => {
      // 28.10.2026 (EXT-21, 3.5.5) : 20261030340000 renomme le corps de CPU 2210
      // en plan_woche_schreiben_kern (ALTER … RENAME, corps inchangé) et pose
      // devant lui une enveloppe du même nom (Papierkorb). L'écrivain reste donc
      // CPU 2210 ; l'enveloppe ne calcule aucun lundi et passe tout au noyau.
      if (name === "plan_woche_schreiben" && letzteDefinition(name) === T14_PLAN) {
        const h = koerper(T14_PLAN, name).join("\n");
        expect(h).toMatch(/public\.plan_woche_schreiben_monat_vorher\(p_tag, p_woche, p_gelesen\)/);
        expect(h).toMatch(/public\.plan_montag\(p_woche ->> 'monday'\)/);
        expect(wirkt(h).match(FAUTE)).toBeNull();
        expect(lies(T14_PLAN)).toMatch(/alter function public\.plan_woche_schreiben\(text, jsonb, jsonb\) rename to plan_woche_schreiben_monat_vorher;/);
        // sous T14 : l'enveloppe Papierkorb, puis le noyau CPU 2210 (assertions d'EXT-21 ci-dessous, inchangées)
        const vorT14 = [...DATEIEN].reverse().find((f) => f !== T14_PLAN &&
          /create\s+or\s+replace\s+function\s+public\.plan_woche_schreiben\s*\(/i.test(lies(f)));
        expect(vorT14).toBe(EXT21_PLAN);
        const h21 = koerper(EXT21_PLAN, name).join("\n");
        expect(h21).not.toMatch(/v_monday|::\s*date/);
        expect(h21).toMatch(/public\.plan_woche_schreiben_kern\(p_tag, p_woche, p_gelesen\)/);
        expect(lies(EXT21_PLAN)).toMatch(/alter function public\.plan_woche_schreiben\(text, jsonb, jsonb\) rename to plan_woche_schreiben_kern;/);
        expect([...DATEIEN].reverse().find((f) => f !== EXT21_PLAN && f !== T14_PLAN &&
          /create\s+or\s+replace\s+function\s+public\.plan_woche_schreiben\s*\(/i.test(lies(f)))).toBe(datei);
      } else if (name === "plan_woche_schreiben" && letzteDefinition(name) === EXT21_PLAN) {
        const h = koerper(EXT21_PLAN, name).join("\n");
        expect(h).not.toMatch(/v_monday|::\s*date/);
        expect(h).toMatch(/public\.plan_woche_schreiben_kern\(p_tag, p_woche, p_gelesen\)/);
        expect(lies(EXT21_PLAN)).toMatch(/alter function public\.plan_woche_schreiben\(text, jsonb, jsonb\) rename to plan_woche_schreiben_kern;/);
        expect([...DATEIEN].reverse().find((f) => f !== EXT21_PLAN &&
          /create\s+or\s+replace\s+function\s+public\.plan_woche_schreiben\s*\(/i.test(lies(f)))).toBe(datei);
      } else expect(letzteDefinition(name)).toBe(datei);
      const k = koerper(datei, name).join("\n");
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

// ------------------------------------------------------------
//  LE SCRIPT DE VÉRIFICATION (scripts/w532-k14-pruefen.mjs), celui que Proprietaire
//  lance après chaque application. Ce qui se mesure ici sans aucun monde : il
//  ne peut QUE lire, il refuse ce qu'il ne connaît pas, et sa liste de cas est
//  celle qu'il dit relire.
// ------------------------------------------------------------
describe("K14 ⑤ · le script de vérification ne peut que lire", () => {
  it("le garde refuse tout geste d'écriture, où qu'il soit dans la requête", () => {
    for (const faute of [
      "update public.schichten set datum = datum + 1",
      "insert into public.plan_datum_reparatur (lauf) values (gen_random_uuid())",
      "select 1; delete from public.schichten",
      "with x as (select 1) update public.plan_wochen set monday = null",
      "do $$ begin perform 1; end $$",
      "select set_config('josan.intern', 'on', true)",
      "truncate public.plan_wochen",
    ]) expect(() => nurLesen(faute), faute).toThrow(/lecture seule/);
  });

  it("il laisse passer une lecture, et chacune de SES requêtes en est une", () => {
    expect(nurLesen("select 1")).toBe("select 1");
    expect(ABFRAGEN.length).toBeGreaterThanOrEqual(5);
    for (const a of ABFRAGEN) expect(() => nurLesen(a), a.slice(0, 50)).not.toThrow();
  });

  it("il refuse un monde inconnu et toute angabe inconnue, --help comprise", () => {
    expect(pruefenFehler({ welt: undefined })).toMatch(/staging oder production/);
    expect(pruefenFehler({ welt: "--help" })).toMatch(/staging oder production/);
    expect(pruefenFehler({ welt: "staging", unbekannt: ["--anwenden"] })).toMatch(/Unbekannte Angabe/);
    for (const w of MONDES) expect(pruefenFehler({ welt: w })).toBeNull();
  });

  it("les seize cas sont distincts, et chacun dit ce qu'il prouve", () => {
    expect(FAELLE).toHaveLength(16);
    expect(new Set(FAELLE.map((f) => f[0])).size).toBe(16);
    for (const [marke, titel, warum] of FAELLE) {
      expect(marke, titel).toMatch(/^[①-⑳]$/u);
      expect(warum.length, titel).toBeGreaterThan(30);
    }
  });

  it("une ligne de verdict porte son état et sa marque", () => {
    expect(zeile("④", "gruen", "un lundi d'été")).toBe("VERT  ④ un lundi d'été");
    expect(zeile("⑫", "rot", "sept Schichten de retard")).toBe("ROUGE ⑫ sept Schichten de retard");
    expect(zeile("⑯", "info", "read_from.planung = tables")).toBe("INFO  ⑯ read_from.planung = tables");
  });
});
