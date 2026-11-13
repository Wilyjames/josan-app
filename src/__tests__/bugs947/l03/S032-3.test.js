// BUGS-947 / L03 — S032-3 et S032-4 (arbzg.js)
//
// S032-3 : `arbzgMessung` ne lisait qu UNE semaine. Le premier service n avait
//   donc aucune lacune devant lui, et le repos du DIMANCHE SOIR AU LUNDI
//   MATIN n etait JAMAIS mesure. Le cas exact du rapport : un dimanche fini a
//   23:00 suivi d un lundi commence a 06:00 laisse SEPT heures de repos —
//   quatre de moins que les onze exigees — et aucun constat ne sortait.
//
// S032-4 : `ausgleichFenster` reculait de six mois avec `setMonth`. Depuis le
//   31 aout, « moins six mois » donne le 31 fevrier, que la date reporte au
//   3 mars : la fenetre de la moyenne perdait trois jours, et la moyenne par
//   jour ouvrable changeait selon le jour du mois ou quelqu un ouvrait l ecran.
//
// LE REPERE DES CALCULS, celui de la fonction : un service se mesure en
// minutes depuis le LUNDI 00:00 de SA semaine, `tag × 1440 + h × 60 + m`, et
// une fin au plus tot que le debut passe au lendemain (+1440). Les bornes de
// la semaine precedente se ramenent a CETTE semaine en retranchant
// 7 × 1440 = 10 080 minutes.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { arbzgMessung, ausgleichFenster, ARBZG_MINUTEN } from "../../../lib/arbzg.js";

const NAME = "P-S032-MA Muster";
const SO = 6, MO = 0, DI = 1;

function woche(tag, montag, stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-S032-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  for (const d of tage) perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return { tag, monday: montag.toISOString(), blocks: [b] };
}

const vorwoche = (stunden) => woche("10.08-16.08.26", new Date(2026, 7, 10), stunden);
const diese = (stunden) => woche("17.08-23.08.26", new Date(2026, 7, 17), stunden);

describe("S032-3 — le repos du dimanche au lundi se mesure enfin", () => {
  it("sans la semaine precedente, rien n est invente", () => {
    const m = arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME);
    expect(m.gemessen).toBe(true);
    // Un seul service : aucune lacune interne, et aucune lacune FABRIQUEE —
    // une mesure qu on n a pas lue ne devient pas un repos de onze heures.
    expect(m.ruheLuecken).toEqual([]);
  });

  it("LE CAS DU RAPPORT : dimanche fini a 23:00, lundi commence a 06:00", () => {
    // Dimanche : tag 6, 14:00-23:00. Debut 6×1440 + 840 = 9 480, fin
    // 6×1440 + 1 380 = 10 020 (apres le debut, donc pas de lendemain).
    // Ramene a cette semaine : 10 020 − 10 080 = −60, soit « soixante minutes
    // avant le lundi 00:00 », c est-a-dire dimanche 23:00. Le lundi commence a
    // 06:00, soit 360. Lacune = 360 − (−60) = 420 minutes = SEPT heures.
    const m = arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME, vorwoche({ [SO]: "14:00-23:00" }));
    expect(m.ruheLuecken).toHaveLength(1);
    expect(m.ruheLuecken[0].tag).toBe(MO);
    expect(m.ruheLuecken[0].minuten).toBe(420);
    expect(m.ruheLuecken[0].minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);  // 660
  });

  it("un vrai repos de treize heures ne declenche rien", () => {
    // Dimanche 10:00-19:00 : fin 6×1440 + 1 140 = 9 780, soit −300 ici.
    // Lundi 08:00 = 480. Lacune = 480 − (−300) = 780 minutes = TREIZE heures.
    const m = arbzgMessung(diese({ [MO]: "08:00-16:00" }), NAME, vorwoche({ [SO]: "10:00-19:00" }));
    expect(m.ruheLuecken[0].minuten).toBe(780);
    expect(m.ruheLuecken[0].minuten).toBeGreaterThanOrEqual(ARBZG_MINUTEN.ruhe);
  });

  it("un service de nuit du dimanche qui finit le lundi matin se compte aussi", () => {
    // Dimanche 23:00-05:00 : debut 10 020, fin 8 940 ≤ debut donc +1 440 =
    // 10 380, soit 300 ici — le lundi a 05:00. Le lundi commence a 10:00
    // (600). Lacune = 600 − 300 = 300 minutes = CINQ heures.
    const m = arbzgMessung(diese({ [MO]: "10:00-18:00" }), NAME, vorwoche({ [SO]: "23:00-05:00" }));
    expect(m.ruheLuecken[0].minuten).toBe(300);
    expect(m.ruheLuecken[0].minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);
  });

  it("un CHEVAUCHEMENT par-dessus le bord de semaine compte zero", () => {
    // Dimanche 23:00-07:00 finit le lundi a 07:00 (420 ici) ; le lundi
    // commence a 06:00 (360). Les deux services se chevauchent : zero minute
    // de repos, comme JOSAN-V2-R06 l exige a l interieur d une semaine.
    const m = arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME, vorwoche({ [SO]: "23:00-07:00" }));
    expect(m.ruheLuecken[0].minuten).toBe(0);
  });

  it("les lacunes INTERNES restent mesurees, apres celle du bord", () => {
    const m = arbzgMessung(
      diese({ [MO]: "06:00-14:00", [DI]: "04:00-12:00" }), NAME, vorwoche({ [SO]: "14:00-23:00" }),
    );
    expect(m.ruheLuecken).toHaveLength(2);
    expect(m.ruheLuecken[0].tag).toBe(MO);
    expect(m.ruheLuecken[0].minuten).toBe(420);
    expect(m.ruheLuecken[1].tag).toBe(DI);
    // Lundi finit a 14:00 (840), mardi commence a 04:00 (1 440 + 240 = 1 680).
    expect(m.ruheLuecken[1].minuten).toBe(840);
  });

  it("une semaine precedente sans service de cette personne n ajoute rien", () => {
    expect(arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME, vorwoche({})).ruheLuecken).toEqual([]);
  });

  it("une semaine precedente illisible n ajoute rien non plus", () => {
    expect(arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME, {}).ruheLuecken).toEqual([]);
    expect(arbzgMessung(diese({ [MO]: "06:00-14:00" }), NAME, null).ruheLuecken).toEqual([]);
  });
});

describe("S032-4 — la fenetre de six mois ne deborde plus sur le mois suivant", () => {
  it("depuis le 31 aout, six mois en arriere donnent le 28 fevrier, et la fenetre part du lendemain (1er mars)", () => {
    expect(ausgleichFenster("2026-08-31", "6_monate").von).toBe("2026-03-01");
    expect(ausgleichFenster("2026-03-31", "6_monate").von).toBe("2025-10-01");
  });

  it("un jour qui existe des deux cotes ne bouge pas", () => {
    expect(ausgleichFenster("2026-10-15", "6_monate").von).toBe("2026-04-16");
    expect(ausgleichFenster("2026-01-31", "6_monate").von).toBe("2025-08-01");
  });

  it("la borne haute et le choix ne changent pas", () => {
    const f = ausgleichFenster("2026-08-31", "6_monate");
    expect(f.bis).toBe("2026-08-31");
    expect(f.wahl).toBe("6_monate");
    const g = ausgleichFenster("2026-08-31", "24_wochen");
    expect(g.bis).toBe("2026-08-31");
    expect(g.wahl).toBe("24_wochen");
  });

  it("un choix inconnu rend toujours null", () => {
    expect(ausgleichFenster("2026-08-31", "irgendwas")).toBeNull();
    expect(ausgleichFenster("2026-08-31", null)).toBeNull();
  });
});
