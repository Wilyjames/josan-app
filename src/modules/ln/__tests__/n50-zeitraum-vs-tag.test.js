// ============================================================
//  Test final 11.08 · DÉFAUT n°50 — DEUX VUES DU MÊME JOUR, DEUX VERDICTS.
//
//  Mesuré en production : après acceptation du Leistungszeitraum de
//  FINALTEST-BAU-001 (10.08 – 11.08), la vue par box affichait
//  « ✓ AKZEPTIERT · MO ✓ · DI ✓ » pendant que la vue « Nach Tag » affichait,
//  au MÊME instant, « ✕ ABGELEHNT · OHNE LN · 2× ESKALATION » — et la
//  bannière comptait 3 jours dus au lieu de 2.
//
//  Cause : `mapStatus` ne consulte la coche du plan QUE s'il n'existe aucun
//  rec du jour. Un refus antérieur gagnait donc pour toujours.
//
//  La règle retenue n'est PAS « la coche l'emporte » — ce serait masquer un
//  refus postérieur. C'est l'HORODATAGE : la dernière décision fait foi.
// ============================================================
import { describe, it, expect } from "vitest";
import { lnManagementListe, mgmtBilanz, boxKey } from "../management.js";
import { lnKey } from "../logic.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();

/** Un bloc : lundi + mardi travaillés, LN coché sur les deux (Zeitraum). */
function woche({ hakenTage = [0, 1] } = {}) {
  const days = Array.from({ length: 7 }, () => ({}));
  for (const d of [0, 1]) days[d] = { uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status: "" };
  for (const d of hakenTage) days[d].ln = "X";
  return { tag: TAG, monday: MONTAG,
    blocks: [{ titles: ["FINALTEST-BAU-001", "FINALTEST-BAU-001", "", "", "", "", ""],
      days, pers: [] }] };
}

const refusLe = (ts) => ({ st: "abgelehnt", motiv: "Unleserlich", ts, anzahlAblehnungen: 2 });
const boxAkzeptiertLe = (ts, tage = [0, 1]) => ({ typ: "manuell", bestaetigt: true, tage, ts });

describe("n°50 · la dernière décision fait foi, jour par jour", () => {
  it("① AVANT : un refus ancien survivait à l'acceptation du Zeitraum", () => {
    // Sans box rec, l'ancien comportement : le refus gagne malgré la coche.
    const liste = lnManagementListe(woche(), {
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T09:00:00Z"),
    });
    const lundi = liste.find((e) => e.d === 0);
    expect(lundi.lnStatus, "c'est bien l'état d'origine du défaut").toBe("abgelehnt");
    expect(lundi.needsLn).toBe(true);
  });

  it("② le Zeitraum accepté APRÈS le refus couvre le jour", () => {
    const liste = lnManagementListe(woche(), {
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T09:00:00Z"),
      [boxKey(TAG, 0)]: boxAkzeptiertLe("2026-08-10T17:23:00Z"),
    });
    const lundi = liste.find((e) => e.d === 0);
    expect(lundi.lnStatus, "la vue par jour doit dire ce que dit la box").toBe("akzeptiert");
    expect(lundi.needsLn, "…et ne plus réclamer un Nachweis déjà accepté").toBe(false);
  });

  it("③ …et la bannière retrouve son compte", () => {
    const avant = mgmtBilanz(lnManagementListe(woche(), {
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T09:00:00Z"),
    }));
    const apres = mgmtBilanz(lnManagementListe(woche(), {
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T09:00:00Z"),
      [boxKey(TAG, 0)]: boxAkzeptiertLe("2026-08-10T17:23:00Z"),
    }));
    expect(avant.ohneLn, "un jour réclamé à tort").toBe(1);
    expect(apres.ohneLn, "plus aucun").toBe(0);
  });

  it("④ LE POINT DUR : un refus POSTÉRIEUR au Zeitraum n'est jamais masqué", () => {
    const liste = lnManagementListe(woche(), {
      // le Zeitraum a été accepté, PUIS ce jour a été refusé
      [boxKey(TAG, 0)]: boxAkzeptiertLe("2026-08-10T09:00:00Z"),
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T17:23:00Z"),
    });
    const lundi = liste.find((e) => e.d === 0);
    expect(lundi.lnStatus,
      "« la coche l'emporte » aurait masqué le refus — c'est pire que le défaut")
      .toBe("abgelehnt");
    expect(lundi.needsLn).toBe(true);
  });

  it("⑤ un Zeitraum qui ne couvre PAS ce jour ne le couvre pas", () => {
    const liste = lnManagementListe(woche(), {
      [lnKey(TAG, 0, 1)]: refusLe("2026-08-10T09:00:00Z"),
      [boxKey(TAG, 0)]: boxAkzeptiertLe("2026-08-10T17:23:00Z", [0]), // lundi seul
    });
    const mardi = liste.find((e) => e.d === 1);
    expect(mardi.lnStatus, "le mardi reste dû").toBe("abgelehnt");
  });

  it("⑥ un box rec NON confirmé ne couvre rien", () => {
    const liste = lnManagementListe(woche(), {
      [lnKey(TAG, 0, 0)]: refusLe("2026-08-10T09:00:00Z"),
      [boxKey(TAG, 0)]: { typ: "manuell", bestaetigt: false, tage: [0, 1], ts: "2026-08-10T17:23:00Z" },
    });
    expect(liste.find((e) => e.d === 0).lnStatus).toBe("abgelehnt");
  });

  it("⑦ sans aucun rec, la coche du plan suffit toujours — rien n'a régressé", () => {
    const liste = lnManagementListe(woche(), {});
    expect(liste.find((e) => e.d === 0).lnStatus).toBe("akzeptiert");
    // R35 W1-Rest : sans coche ni rec, le jour n'est « ohne LN » que si une PERSONNE y est posée.
    const sansHaken = lnManagementListe(woche({ hakenTage: [] }), {});
    expect(sansHaken.find((e) => e.d === 0), "ni personne ni LN : pas un jour de la file").toBeUndefined();
    const mitPerson = woche({ hakenTage: [] });
    mitPerson.blocks[0].pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "100", gemeldet: d < 2 ? "Jonas Weber" : "", abgerechnet: "", auto: "" })) }];
    expect(lnManagementListe(mitPerson, {}).find((e) => e.d === 0).lnStatus).toBe("angefordert");
  });
});
