// ============================================================
//  LA SEMAINE DU JOUR SE COMPTE EN JOURS DE BERLIN (relevé du lot K12, 12.10.2026).
//
//  COMMENT LE DÉFAUT S'EST MONTRÉ. La suite complète du LAUF 4, lancée à 00:47
//  avec TZ=Europe/Berlin, rendait un rouge dans un banc qui n'avait rien
//  demandé à personne : `agenten-konf2-S29`, « le portail du Mitarbeiter ne
//  connaît que la semaine d'aujourd'hui ». Il attend que la semaine du jour
//  soit la semaine 0 ; `weekIndexForDate(data, today0())` rendait -1.
//
//  CE QUI A ÉTÉ MESURÉ, JAMAIS SUPPOSÉ. Trois mesures, dans cet ordre :
//   · le même fichier tombe à l'identique sur `origin/v2-socle` nu, sans rien
//     du lot K12 : ce n'est pas la faute de celui qui l'a trouvé ;
//   · le même fichier rend ses quatorze verts sous TZ=UTC, où l'écart entre
//     l'heure de la maison et l'heure UTC est nul : c'est donc l'HEURE qui
//     tranche, et non la logique ;
//   · relu à la main, l'écart valait deux heures : `revDate("2026-10-12")`
//     rend MINUIT UTC, c'est-à-dire 02:00 à Berlin en été, et la fonction
//     comparait cet instant à l'instant présent.
//
//  CE QUE LE DÉFAUT COÛTAIT DANS LA VRAIE APP : entre minuit et 02:00 l'été
//  (minuit et 01:00 l'hiver), l'instant présent tombait AVANT le lundi de sa
//  propre semaine. Le portail du Mitarbeiter (App.jsx l.13432) ne trouvait
//  plus la semaine du jour : l'homme qui ouvre son plan en rentrant d'une
//  Schicht de nuit voyait un écran sans sa semaine. Le défaut ne se voit pas
//  de jour, et c'est pour cela qu'il a vécu : il fallait qu'une course tombe
//  dans ses deux heures.
//
//  LA FAUSSE PISTE, ÉCRITE ICI POUR QU'ON NE LA REPRENNE PAS. Le premier
//  correctif faisait lire un jour nu à l'heure de la maison, dans `revDate`.
//  Deux bancs l'ont refusé d'une même voix, et ils ont raison : le n°278, qui
//  garde le témoin de l'ancien écart, et l'étalon n°252 (R11 A12, « la fin de
//  l'Einsatz est 23:59:59 À BERLIN, jamais dans le fuseau du lecteur »), qui
//  veut qu'un jour écrit désigne le MÊME instant sous tous les fuseaux. Un
//  jour nu reste donc un instant stable ; c'est la COMPARAISON qui devait se
//  faire en jours de Berlin.
//
//  LA RÉPARATION. `berlinTag` et `berlinTagPlus` dans `src/lib/dates.js`, par
//  la technique déjà éprouvée de `berlinTeile` (Intl, jamais un décalage
//  écrit à la main), et `weekIndexForDate` qui compare le jour de Berlin
//  d'aujourd'hui aux sept jours de Berlin de la semaine.
//
//  Ce banc pose l'horloge à 00:30 : il mesure la fenêtre fautive à toute
//  heure du jour, au lieu de l'attendre.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import process from "node:process";
import { berlinTag, berlinTagPlus, revDate, isoDay, today0 } from "../dates.js";
import { weekIndexForDate, packWeek } from "../woche.js";
// umUhr pose l'horloge « à l'heure de la maison » par new Date(a, m, j, h) : l'heure LOCALE doit être celle de Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

/** Une semaine du plan, telle que la maison l'écrit : son lundi en jour nu. */
const woche = (lundi) => ({ tag: "T", monday: isoDay(lundi), blocks: [] });

/** Le lundi de la semaine d'une date, à l'heure de la maison. */
function montagVon(d) {
  const m = new Date(d);
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

/** L'horloge posée à une heure de la maison, comme la maison la pose. */
function umUhr(jahr, monat, tag, stunde, minute = 0) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(jahr, monat - 1, tag, stunde, minute, 0, 0));
}

afterEach(() => { vi.useRealTimers(); });

describe("Wortlaut 541 · K12 — la semaine du jour se compte en jours de Berlin", () => {
  it("① LE SYMPTÔME — à 00:30, le portail retrouve la semaine du jour", () => {
    umUhr(2026, 10, 12, 0, 30);               // lundi, dans la fenêtre fautive
    const heute = new Date();
    const data = { weeks: [woche(montagVon(heute))] };
    expect(weekIndexForDate(data, heute), "la semaine du jour est la semaine 0").toBe(0);
    expect(weekIndexForDate(data, today0()), "et à minuit juste aussi").toBe(0);
  });

  it("② LA FENÊTRE ENTIÈRE — chaque heure du lundi retrouve sa semaine, été comme hiver", () => {
    for (const [a, m, j] of [[2026, 10, 12], [2026, 1, 12]]) {
      for (const h of [0, 1, 2, 3, 12, 23]) {
        umUhr(a, m, j, h, 1);
        const heute = new Date();
        const data = { weeks: [woche(montagVon(heute))] };
        expect(weekIndexForDate(data, heute), `${a}-${m}-${j} ${h}:01`).toBe(0);
        vi.useRealTimers();
      }
    }
  });

  it("③ LES DEUX BORDS — le dimanche à 23:30 est encore dans sa semaine, le lundi suivant n'y est plus", () => {
    const lundi = new Date(2026, 9, 12);
    const data = { weeks: [woche(lundi)] };
    umUhr(2026, 10, 18, 23, 30);              // dimanche, le bord d'en face
    expect(weekIndexForDate(data, new Date())).toBe(0);
    vi.useRealTimers();
    umUhr(2026, 10, 19, 0, 30);               // lundi suivant, hors de la semaine
    expect(weekIndexForDate(data, new Date()), "la semaine d'après n'est pas celle-ci").toBe(-1);
  });

  it("④ LA NUIT DE BASCULE — la semaine du changement d'heure compte sept jours, pas six ni huit", () => {
    // 25.10.2026 : la nuit dure 25 heures. Une semaine comptée en millisecondes
    // y perdrait une heure ; comptée en jours, elle tient.
    const lundi = new Date(2026, 9, 19);
    const data = { weeks: [woche(lundi)] };
    expect(berlinTagPlus("2026-10-19", 6)).toBe("2026-10-25");
    for (const [j, h] of [[19, 0], [25, 2], [25, 23]]) {
      umUhr(2026, 10, j, h, 30);
      expect(weekIndexForDate(data, new Date()), `25.10 ${h}:30`).toBe(0);
      vi.useRealTimers();
    }
    umUhr(2026, 10, 26, 0, 30);
    expect(weekIndexForDate(data, new Date()), "le lundi d'après sort de la semaine").toBe(-1);
  });

  it("⑤ L'ENTREPRISE DÉCIDE, PAS LE NAVIGATEUR — le même instant rend la même semaine sous quatre fuseaux", () => {
    // L'étalon n°252, appliqué ici : le fuseau du lecteur n'entre pas.
    const TZ0 = process.env.TZ;
    const instant = new Date("2026-10-12T05:00:00.000Z");   // lundi 07:00 à Berlin
    const data = { weeks: [{ tag: "T", monday: "2026-10-12", blocks: [] }] };
    const vus = [];
    try {
      for (const tz of ["Europe/Berlin", "UTC", "Asia/Tokyo", "Pacific/Auckland"]) {
        process.env.TZ = tz;
        vus.push(weekIndexForDate(data, instant));
      }
    } finally { process.env.TZ = TZ0; }
    expect(new Set(vus).size, `une seule réponse pour les quatre fuseaux : ${vus.join(", ")}`).toBe(1);
    expect(vus[0]).toBe(0);
  });

  it("⑥ LES DEUX FORMES DU LUNDI — jour nu et instant de packWeek donnent la même semaine", () => {
    umUhr(2026, 10, 12, 0, 30);
    const heute = new Date();
    const nu = { weeks: [{ tag: "T", monday: "2026-10-12", blocks: [] }] };
    const emballe = { weeks: [packWeek(woche(new Date(2026, 9, 12)))] };
    expect(weekIndexForDate(nu, heute)).toBe(0);
    expect(weekIndexForDate(emballe, heute), "la forme que packWeek écrit compte pareil").toBe(0);
  });

  it("⑦ LE JOUR DE BERLIN — ce que berlinTag rend, et ce qu'il refuse", () => {
    expect(berlinTag("2026-10-12")).toBe("2026-10-12");
    expect(berlinTag("2026-10-11T22:00:00.000Z"), "minuit à Berlin, le 12").toBe("2026-10-12");
    expect(berlinTag("2026-10-12T21:59:59.000Z"), "23:59:59 à Berlin, encore le 12").toBe("2026-10-12");
    expect(berlinTag("2026-10-12T22:00:00.000Z"), "minuit à Berlin, le 13").toBe("2026-10-13");
    for (const x of ["pas une date", "", null, undefined, new Date("x")]) expect(berlinTag(x), String(x)).toBe("");
    expect(berlinTagPlus("2026-12-31", 1), "le passage d'année").toBe("2027-01-01");
    expect(berlinTagPlus("2026-02-28", 1), "une année ordinaire").toBe("2026-03-01");
    for (const x of ["pas un jour", "", null]) expect(berlinTagPlus(x, 6), String(x)).toBe("");
  });

  it("⑧ CE QUI NE CHANGE PAS — un jour nu reste l'instant stable que les deux étalons exigent", () => {
    // Le n°278 et l'étalon n°252 tiennent à cette lecture : on la mesure ici,
    // pour que le prochain qui voudra « réparer » revDate trouve le refus écrit.
    expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z");
    const TZ0 = process.env.TZ;
    const vus = [];
    try {
      for (const tz of ["Europe/Berlin", "UTC", "Pacific/Auckland"]) {
        process.env.TZ = tz;
        vus.push(revDate("2026-10-12").toISOString());
      }
    } finally { process.env.TZ = TZ0; }
    expect(new Set(vus).size, "le même instant sous tous les fuseaux").toBe(1);
  });
});
