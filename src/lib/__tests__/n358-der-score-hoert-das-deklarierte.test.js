// ============================================================
//  DÉFAUT n°358 — L'EN-TÊTE REPLIÉ PORTE LA COULEUR DU PIRE, ET LE
//  SCORE ENTEND LE DÉCLARÉ.
//
//  Wortlaut 167 (décision de le propriétaire, 26.08, verbatim « q12) a) c) ») :
//  (a) l'en-tête d'un groupe replié hérite du MAXIMUM déclaré de ses
//  items (kritisch > wichtig > info) ; (c) le score dynamique qui
//  classe ENTEND la priorité déclarée — un wichtig déclaré ne pèse
//  jamais comme un info.
//
//  L'ÉTAT MESURÉ AVANT (21.08, concordance 0/12) : les six critères
//  de `meldungPrioritaet` ignoraient le mot déclaré ; seul un proxy
//  `blockiert` (25 pts, sous hochAb=40) survivait pour kritisch — le
//  groupe « LN 2× abgelehnt — Eskalation » se rendait replié comme
//  une info. §11.1 : « on résume, on ne cache pas ».
//
//  MÉCANIQUE CHOISIE : les planchers déclarés atteignent seuls leur
//  étage (40 = hochAb, 70 = kritischAb) — l'héritage (a) suit alors
//  de la mécanique existante (`spitze` prend le plus haut score), et
//  le mot passe par `prioKlasse` : `hoch` compte comme `wichtig`
//  (Wortlaut 173 / n°344), les mots inconnus comme `info` — la
//  sémantique des mots hors table n'est PAS décidée ici (règle l.16 ③).
//
//  Les attendus viennent du Wortlaut 167, jamais de l'implémentation.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { meldungPrioritaet, meldungenGruppieren, aufgabePrioritaet,
  PRIO_REGELN_STANDARD } from "../aktionen.js";

const CENTRE = readFileSync(new URL("../../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8");
const HEUTE = { heute: new Date("2026-08-27T06:00:00") };

describe("n°358 · UNIT — le déclaré pèse, étage par étage", () => {
  it("① un wichtig déclaré, seul, atteint l'étage hoch — jamais le poids d'un info", () => {
    const p = meldungPrioritaet({ prioritaet: "wichtig" }, HEUTE);
    expect(p.stufe).toBe("hoch");
    expect(p.punkte).toBeGreaterThanOrEqual(PRIO_REGELN_STANDARD.hochAb);
    expect(p.gruende).toContain("wichtig deklariert");
  });

  it("② un kritisch déclaré, seul, atteint l'étage kritisch", () => {
    const p = meldungPrioritaet({ prioritaet: "kritisch" }, HEUTE);
    expect(p.stufe).toBe("kritisch");
    expect(p.gruende).toContain("kritisch deklariert");
  });

  it("③ hoch déclaré compte comme wichtig — Wortlaut 173, une seule table", () => {
    expect(meldungPrioritaet({ prioritaet: "hoch" }, HEUTE).stufe).toBe("hoch");
  });

  it("④ un mot hors table ne décide rien — il retombe sur les critères dynamiques", () => {
    // La sémantique de `warnung`/`normal` n'est pas tranchée ici (l.16 ③).
    expect(meldungPrioritaet({ prioritaet: "warnung" }, HEUTE).punkte).toBe(0);
    expect(meldungPrioritaet({}, HEUTE).punkte).toBe(0);
  });

  it("⑤ les critères s'additionnent — un wichtig déclaré qui bloque monte, jamais l'inverse", () => {
    const p = meldungPrioritaet({ prioritaet: "wichtig", blockiert: true }, HEUTE);
    // 40 (déclaré) + 25 (bloque un processus) = 65 : au-dessus de hochAb,
    // sous kritischAb — l'addition élève sans usurper l'étage kritisch.
    expect(p.punkte).toBe(PRIO_REGELN_STANDARD.deklariertWichtigPunkte + PRIO_REGELN_STANDARD.blockiertPunkte);
    expect(p.stufe).toBe("hoch");
    // et le même déclaré, ÜBERFÄLLIG depuis des jours, atteint kritisch :
    const q = meldungPrioritaet({ prioritaet: "wichtig", blockiert: true, faelligAm: "2026-08-20" }, HEUTE);
    expect(q.stufe).toBe("kritisch");
  });
});

describe("n°358 · KETTE — l'en-tête replié hérite du pire", () => {
  it("⑥ le groupe d'un kritisch déclaré et de deux infos est kritisch — replié aussi", () => {
    // Le cas de la mesure : « LN 2× abgelehnt — Eskalation » (déclaré
    // kritisch) noyé dans des infos → l'en-tête doit porter le rouge.
    const gruppen = meldungenGruppieren([
      { typ: "ln_eskalation", titel: "LN 2× abgelehnt — Eskalation", prioritaet: "kritisch" },
      { typ: "ln_eskalation", titel: "LN 2× abgelehnt — Eskalation", prioritaet: "info" },
      { typ: "ln_eskalation", titel: "LN 2× abgelehnt — Eskalation" },
    ]);
    expect(gruppen).toHaveLength(1);
    expect(gruppen[0].stufe, "le maximum déclaré fait l'en-tête").toBe("kritisch");
  });

  it("⑦ le classement entend le déclaré : le wichtig déclaré passe devant l'info récente", () => {
    const gruppen = meldungenGruppieren([
      { typ: "a", titel: "Info du jour", createdAt: "2026-08-27T05:00:00Z" },
      { typ: "b", titel: "Wichtig déclaré", prioritaet: "wichtig" },
    ]);
    expect(gruppen[0].titel).toBe("Wichtig déclaré");
  });

  it("⑧ la cloche transmet le mot déclaré au score — le proxy est mort", () => {
    expect(CENTRE).toMatch(/prioritaet: n\.prioritaet,/);
    expect(CENTRE).not.toMatch(/blockiert: n\.prioritaet === "kritisch"/);
  });

  it("⑨ le barème des tâches ne bouge pas — sa meldung ne déclare rien", () => {
    const t = { betragCt: 5000, deadline: "2026-08-26", createdAt: "2026-08-01" };
    const avant = aufgabePrioritaet(t, HEUTE);
    expect(avant.gruende.some((g) => g.includes("deklariert"))).toBe(false);
  });
});
