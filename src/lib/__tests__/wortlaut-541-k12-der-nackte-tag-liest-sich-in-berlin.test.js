// ============================================================
//  LE JOUR NU SE LIT OÙ IL A ÉTÉ ÉCRIT (relevé du lot K12, 12.10.2026).
//
//  COMMENT IL S'EST MONTRÉ. La suite complète du LAUF 4, lancée à 00:47 avec
//  TZ=Europe/Berlin, rendait un rouge dans un banc qui n'avait rien demandé à
//  personne : `agenten-konf2-S29`, « le portail du Mitarbeiter ne connaît que
//  la semaine d'aujourd'hui ». Il attend que la semaine du jour soit la
//  semaine 0 ; `weekIndexForDate(data, today0())` rendait -1.
//
//  CE QUI A ÉTÉ MESURÉ, JAMAIS SUPPOSÉ. Trois mesures, dans cet ordre :
//   · le même fichier tombe à l'identique sur `origin/v2-socle` nu, sans rien
//     du lot K12 : ce n'est pas la faute de celui qui l'a trouvé ;
//   · le même fichier rend ses quatorze verts sous TZ=UTC, où l'écart entre
//     l'heure de la maison et l'heure UTC est nul : c'est donc l'HEURE qui
//     tranche, et non la logique ;
//   · relu à la main, l'écart valait exactement deux heures : `isoDay` écrit
//     « 2026-10-12 » à l'heure de la maison, et `new Date("2026-10-12")` le
//     relisait à MINUIT UTC, c'est-à-dire 02:00 à Berlin en été.
//
//  CE QUE LE DÉFAUT COÛTAIT DANS LA VRAIE APP, et pas seulement au banc :
//  entre minuit et 02:00 l'été (minuit et 01:00 l'hiver), tout ce qui compare
//  un JOUR ÉCRIT à l'INSTANT PRÉSENT se trompait de semaine. Le portail du
//  Mitarbeiter (App.jsx l.13432) ne trouvait plus la semaine du jour : l'homme
//  qui ouvre son plan en rentrant d'une Schicht de nuit voyait un écran sans
//  sa semaine. Le défaut ne se voit pas de jour, et c'est pour cela qu'il a
//  vécu : il fallait qu'une course tombe dans ses deux heures.
//
//  LA RÉPARATION, dans `src/lib/dates.js` : un jour NU (« AAAA-MM-JJ », ce que
//  `isoDay` écrit) se relit à l'heure de la maison. Une chaîne qui porte une
//  HEURE reste un INSTANT — « …T00:00:00.000Z » est ce que `packWeek` écrit, et
//  le lot K14 a réglé sa conversion côté serveur (migration 20261011140000) :
//  elle ne change pas de sens ici. Le débordement reste refusé.
//
//  Ce banc pose l'horloge à 00:30 : il mesure donc la fenêtre fautive à toute
//  heure du jour, au lieu de l'attendre.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { revDate, isoDay, today0, weekTagFor, dateLabel } from "../dates.js";
import { weekIndexForDate, packWeek } from "../woche.js";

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

describe("Wortlaut 541 · K12 — le jour nu se lit où il a été écrit", () => {
  it("① LA MESURE — un jour écrit par isoDay se relit au même jour, à la même heure de la maison", () => {
    // L'été (CEST, deux heures d'écart) et l'hiver (CET, une heure) : les deux
    // saisons, parce que l'écart change avec elles et que le défaut aussi.
    for (const [a, m, j] of [[2026, 10, 12], [2026, 1, 12], [2026, 7, 1], [2026, 12, 31]]) {
      const ecrit = new Date(a, m - 1, j);
      const relu = revDate(isoDay(ecrit));
      expect(relu.getTime(), `${a}-${m}-${j}`).toBe(ecrit.getTime());
      expect(relu.getHours(), "minuit à la maison, pas 01:00 ni 02:00").toBe(0);
      expect(isoDay(relu)).toBe(isoDay(ecrit));
    }
  });

  it("② LE SYMPTÔME — à 00:30, le portail retrouve la semaine du jour", () => {
    umUhr(2026, 10, 12, 0, 30);               // lundi, dans la fenêtre fautive
    const heute = new Date();
    const data = { weeks: [woche(montagVon(heute))] };
    expect(weekIndexForDate(data, heute), "la semaine du jour est la semaine 0").toBe(0);
    expect(weekIndexForDate(data, today0()), "et à minuit juste aussi").toBe(0);
  });

  it("③ LA FENÊTRE ENTIÈRE — chaque heure du lundi retrouve sa semaine, été comme hiver", () => {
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

  it("④ LE DERNIER JOUR AUSSI — à 23:30 le dimanche, la semaine du jour reste la sienne", () => {
    umUhr(2026, 10, 18, 23, 30);              // dimanche, le bord d'en face
    const heute = new Date();
    const data = { weeks: [woche(montagVon(heute))] };
    expect(weekIndexForDate(data, heute)).toBe(0);
  });

  it("⑤ CE QUI NE CHANGE PAS — un instant reste un instant, et packWeek l'écrit comme avant", () => {
    // « …T00:00:00.000Z » est ce que packWeek envoie, et ce que le lot K14 a
    // réglé côté serveur : son sens ne bouge pas d'un pouce ici.
    const instant = revDate("2026-10-12T00:00:00.000Z");
    expect(instant.toISOString()).toBe("2026-10-12T00:00:00.000Z");
    expect(revDate(new Date(2026, 9, 12)).getHours()).toBe(0);
    // packWeek part d'un jour nu et rend bien l'instant de MINUIT À LA MAISON,
    // la forme que la migration 20261011140000 sait ramener au bon jour.
    const emballe = packWeek(woche(new Date(2026, 9, 12)));
    expect(revDate(emballe.monday).getTime()).toBe(new Date(2026, 9, 12).getTime());
    expect(isoDay(revDate(emballe.monday))).toBe("2026-10-12");
  });

  it("⑥ LA SERRURE TIENT — une date illisible ou débordée ne fait toujours pas un jour", () => {
    for (const x of ["2026-02-30", "2026-13-01", "2026-00-10", "2026-10-32", "pas une date", "", null, undefined, 42, {}])
      expect(revDate(x), String(x)).toBeNull();
    expect(revDate(new Date("x")), "une Date invalide ne passe pas davantage").toBeNull();
  });

  it("⑦ SES VOISINES SUIVENT — le libellé et l'étiquette de semaine disent le même jour", () => {
    expect(dateLabel(revDate("2026-10-12"))).toBe(dateLabel(new Date(2026, 9, 12)));
    expect(weekTagFor("2026-10-12")).toBe(weekTagFor(new Date(2026, 9, 12)));
    // Le piège qui a coûté le défaut : lu en UTC, le jour nu rendait 02:00, et
    // une maison à l'ouest de Greenwich aurait lu la VEILLE.
    expect(revDate("2026-10-12").getDate()).toBe(12);
  });
});
