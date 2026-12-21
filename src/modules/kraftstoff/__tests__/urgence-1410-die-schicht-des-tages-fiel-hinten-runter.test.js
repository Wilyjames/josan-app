// ============================================================
//  14.10.2026 · URGENCE (Proprietaire) — « pour la demande du carburant les
//  Schichten planifiées ne sont pas reconnues automatiquement ; le chargement
//  des Schichten planifiées est un problème dans le compte des Mitarbeiter ».
//
//  ① LA LISTE ÉTAIT COUPÉE PAR LE MAUVAIS BOUT : triée de la plus ancienne à
//    la plus récente puis réduite aux 15 PREMIÈRES. Avec 21 jours de recul,
//    un homme qui travaille tous les jours a déjà ~15 Schichten passées : la
//    Schicht du JOUR tombait, et `schichtDesTages` ne la proposait jamais.
//  ② TOUTES LES SEMAINES DU PLAN ÉTAIENT LUES, UNE PAR UNE, pour trois
//    gardées ; une seule lecture qui échoue faisait tomber toute la liste.
//
//  Les règles vivent dans modules/kraftstoff/logic.js (`schichtAuswahl`,
//  `schichtWochenImFenster`) ; hooks.js les appelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtAuswahl, schichtWochenImFenster } from "../logic.js";
import { schichtDesTages } from "../verbrauchSchaetzung.js";
import { weekTagFor, isoDay } from "../../../lib/dates.js";

const HEUTE = new Date(2026, 9, 14);             // mercredi 14.10.2026, 00:00
const tag = (n) => { const d = new Date(HEUTE); d.setDate(d.getDate() + n); return d; };
// Un homme qui travaille TOUS les jours : 21 jours passés, aujourd'hui, 10 à venir.
const SCHICHTEN = [];
for (let n = -21; n <= 10; n++) SCHICHTEN.push({ schichtId: `s${n}`, datum: tag(n), bestaetigt: true, baustelle: `B${n}` });

describe("① la Schicht du jour n'est plus coupée par les passées", () => {
  it("TÉMOIN — l'ancienne coupe (tri croissant puis 15 premières) perdait aujourd'hui", () => {
    const alt = [...SCHICHTEN].sort((a, b) => a.datum - b.datum).slice(0, 15);
    expect(schichtDesTages(alt, isoDay(HEUTE)), "voilà le défaut rapporté").toBeNull();
  });

  it("la nouvelle sélection garde aujourd'hui, et `schichtDesTages` la trouve", () => {
    const neu = schichtAuswahl(SCHICHTEN, HEUTE);
    const h = schichtDesTages(neu, isoDay(HEUTE));
    expect(h && h.schichtId).toBe("s0");
  });

  it("10 dernières passées + 20 prochaines au plus, dans l'ordre du calendrier", () => {
    const neu = schichtAuswahl(SCHICHTEN, HEUTE);
    expect(neu.filter((s) => s.datum < HEUTE).map((s) => s.schichtId)).toEqual(["s-10", "s-9", "s-8", "s-7", "s-6", "s-5", "s-4", "s-3", "s-2", "s-1"]);
    expect(neu.filter((s) => s.datum >= HEUTE).length).toBe(11);   // aujourd'hui + 10 à venir
    for (let i = 1; i < neu.length; i++) expect(neu[i].datum >= neu[i - 1].datum).toBe(true);
  });

  it("une liste vide ou sans date ne casse rien", () => {
    expect(schichtAuswahl([], HEUTE)).toEqual([]);
    expect(schichtAuswahl([{ schichtId: "x" }, null], HEUTE)).toEqual([]);
  });
});

describe("② seules les semaines de la fenêtre sont lues", () => {
  const lundi = (n) => { const d = new Date(2026, 9, 12); d.setDate(d.getDate() + 7 * n); return d; };
  const TAGS = [-10, -5, -4, -3, -2, -1, 0, 1, 2].map((n) => weekTagFor(lundi(n)));
  const AB = new Date(HEUTE.getTime() - 21 * 86400000);   // 23.09.2026

  it("les semaines finies avant le début du recul ne sont pas lues ; celles qui le touchent, si", () => {
    const gelesen = schichtWochenImFenster(TAGS, AB);
    expect(gelesen).not.toContain(weekTagFor(lundi(-10)));
    expect(gelesen).not.toContain(weekTagFor(lundi(-5)));
    // la semaine du 21.09 au 27.09 contient le 23.09 : elle est lue
    expect(gelesen).toContain(weekTagFor(lundi(-3)));
    expect(gelesen).toContain(weekTagFor(lundi(0)));
    expect(gelesen).toContain(weekTagFor(lundi(2)));
    expect(gelesen.length).toBe(6);
  });

  it("un tag illisible est LU (prudence) ; sans borne, tout est lu", () => {
    expect(schichtWochenImFenster(["KW-irgendwas"], AB)).toEqual(["KW-irgendwas"]);
    expect(schichtWochenImFenster(TAGS, null)).toEqual(TAGS);
  });
});

describe("③ hooks.js est câblé sur la règle", () => {
  const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  it("la fenêtre, la lecture parallèle qui survit à une semaine illisible, la sélection", () => {
    expect(HOOKS).toContain("schichtWochenImFenster(tags, ab)");
    // 15.11.2026 (wochenplan-schnell ③, f36fcfbba2) : les semaines de la fenêtre partent en UNE lecture groupée ; si elle rejette, repli semaine par semaine, et là une semaine illisible vaut null sans emporter les autres. MÊME règle, nouvelle forme.
    expect(HOOKS).toContain("await wochenLesen(schichtWochenImFenster(tags, ab), { basis: false }).catch(() => Promise.all(schichtWochenImFenster(tags, ab)");
    expect(HOOKS).toContain(".map((tag) => planungRepository.readWeek(tag, { basis: false }).catch(() => null))));");
    expect(HOOKS).toMatch(/\.catch\(\(\) => Promise\.all\(schichtWochenImFenster\(tags, ab\)[^\n]*\n\s*\.map\(\(tag\) => planungRepository\.readWeek\(tag, \{ basis: false \}\)\.catch\(\(\) => null\)\)\)\);/);
    expect(HOOKS).toContain("if (!week) continue;");
    expect(HOOKS).toContain("return schichtAuswahl(out, today0());");
    expect(HOOKS).not.toContain(".slice(0, 15)");
  });
});
