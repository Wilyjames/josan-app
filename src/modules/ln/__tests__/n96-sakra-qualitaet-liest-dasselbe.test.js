// ============================================================
//  12.08 · DÉFAUT n°96 — LE n°50 N'AVAIT ÉTÉ CORRIGÉ QU'À UN ENDROIT.
//
//  Le n°50 (11.08) : `mapStatus` ne consulte la coche du plan que s'il n'existe
//  aucun rec du jour. Dès qu'un LN a été refusé une fois, le vieux `abgelehnt`
//  gagnait pour toujours — accepter ensuite un Leistungszeitraum n'y changeait
//  rien. `lnManagementListe` a reçu la correction : c'est l'HORODATAGE qui
//  tranche, la dernière décision fait foi.
//
//  `sakraQualitaet` appelait `mapStatus` en direct, sans elle. Mesuré en
//  production, onglet Sakra-Qualität :
//
//      FINALTEST-MA-02 · LN gesamt 1 · akzeptiert 0 · abgelehnt 1 · 100 %
//
//  …pour un LN que la box affiche « ✓ AKZEPTIERT » et que l'onglet Dateien
//  nomme « … v3.png · Akzeptiert », au même instant. Trois écrans, deux
//  vérités.
//
//  Et celui-ci n'est pas décoratif : son en-tête annonce « Grundlage für die
//  spätere Zuverlässigkeitsnote ». Un taux de refus de 100 % sur un
//  justificatif accepté **se paie dans la notation d'une personne**.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { sakraQualitaet, boxKey } from "../management.js";
import { lnKey } from "../logic.js";

const TAG = "10.08-16.08.26";

/** Un bloc, un jour, un Sakra — le cas minimal du défaut. */
function daten() {
  const b = emptyBlock();
  b.titles[0] = "N96-BAU";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", status: "Erfolgreich" };
  const leer = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: leer() }];
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Sonja Sakra", abgerechnet: "", auto: "" };
  return { weeks: [{ tag: TAG, monday: new Date(2026, 7, 10).toISOString(), blocks: [b] }],
    stammdaten: { mitarbeiter: [] } };
}

const REFUS = { st: "abgelehnt", ts: "2026-08-11T08:00:00.000Z", motiv: "unleserlich" };
const q = (lnState) => sakraQualitaet(daten(), lnState)[0];

describe("n°96 · la qualité lit le même statut que les autres écrans", () => {
  it("① un refus seul compte comme un refus — la statistique reste vraie", () => {
    const s = q({ [lnKey(TAG, 0, 0)]: REFUS });
    expect(s.abgelehnt).toBe(1);
    expect(s.akzeptiert).toBe(0);
    expect(s.ablehnQuote).toBe(1);
  });

  it("② le défaut, reproduit : un Zeitraum accepté APRÈS le refus", () => {
    const s = q({
      [lnKey(TAG, 0, 0)]: REFUS,
      [boxKey(TAG, 0)]: { bestaetigt: true, tage: [0], ts: "2026-08-11T10:00:00.000Z" },
    });
    expect(s.akzeptiert, "la dernière décision fait foi").toBe(1);
    expect(s.abgelehnt, "le vieux refus ne gagne plus pour toujours").toBe(0);
    expect(s.ablehnQuote, "100 % était une note infligée à tort").toBe(0);
  });

  it("③ …et l'ordre compte : un refus POSTÉRIEUR à l'acceptation reste un refus", () => {
    const s = q({
      [lnKey(TAG, 0, 0)]: { ...REFUS, ts: "2026-08-11T12:00:00.000Z" },
      [boxKey(TAG, 0)]: { bestaetigt: true, tage: [0], ts: "2026-08-11T10:00:00.000Z" },
    });
    expect(s.abgelehnt, "refuser CE jour après coup doit se voir").toBe(1);
    expect(s.akzeptiert).toBe(0);
  });

  it("④ un Zeitraum qui ne couvre PAS ce jour ne blanchit rien", () => {
    const s = q({
      [lnKey(TAG, 0, 0)]: REFUS,
      [boxKey(TAG, 0)]: { bestaetigt: true, tage: [3], ts: "2026-08-11T10:00:00.000Z" },
    });
    expect(s.abgelehnt).toBe(1);
  });

  it("⑤ sans aucun LN : offen, et un taux de refus de ZÉRO — pas de 0/0 punitif", () => {
    const s = q({});
    expect(s.gesamt).toBe(1);
    expect(s.offen).toBe(1);
    expect(s.ablehnQuote, "rien de tranché ⇒ rien à reprocher").toBe(0);
    expect(s.lieferQuote).toBe(0);
  });

  it("⑥ le taux de livraison compte les LN reçus, pas seulement les acceptés", () => {
    const s = q({ [lnKey(TAG, 0, 0)]: { st: "eingereicht", ts: "2026-08-11T09:00:00.000Z" } });
    expect(s.eingereicht).toBe(1);
    expect(s.lieferQuote).toBe(1);
    expect(s.ablehnQuote, "un LN en attente n'est pas un refus").toBe(0);
  });

  it("⑦ les compteurs font toujours le total — aucun LN ne se perd", () => {
    for (const st of [{}, { [lnKey(TAG, 0, 0)]: REFUS },
      { [lnKey(TAG, 0, 0)]: { st: "eingereicht", ts: "2026-08-11T09:00:00.000Z" } }]) {
      const s = q(st);
      expect(s.akzeptiert + s.abgelehnt + s.eingereicht + s.offen).toBe(s.gesamt);
    }
  });
});

// ============================================================
//  LE QUATRIÈME LECTEUR — l'écran « Klassisch ».
//
//  Mesuré au même instant, sur FINALTEST-BAU-001 · Mo 10.08 :
//    · box            → « ✓ AKZEPTIERT · MO ✓ DI ✓ »
//    · Dateien        → « … v3.png · Akzeptiert »
//    · Sakra-Qualität → akzeptiert 1 (après la correction ci-dessus)
//    · **Klassisch**  → « abgelehnt (Unleserlich / schlechte Qualität) »
//
//  Le Verlauf tranche, et il est indépendant : « ✕ LN abgelehnt », puis
//  « ✓ LN-Zeitraum akzeptiert (Vorschlag) · 10.8.2026, 17:23:39 ».
//
//  Ce banc garde la RÈGLE que les quatre lecteurs doivent partager, sous la
//  forme exacte qu'emploie l'écran Klassisch (rec v1, `st: "geprueft"`).
// ============================================================
/** La décision de l'écran Klassisch, extraite du même calcul que le JSX. */
function recEffektiv(lnState, tag, bi, d) {
  const rec0 = lnState[lnKey(tag, bi, d)] || null;
  const boxRec = lnState[boxKey(tag, bi)] || null;
  const deckt = !!(boxRec && boxRec.bestaetigt
    && (!Array.isArray(boxRec.tage) || boxRec.tage.includes(d)));
  const neuer = deckt && String(boxRec.ts || "") > String((rec0 && rec0.ts) || "");
  return neuer ? { ...(rec0 || {}), st: "geprueft", ts: boxRec.ts } : rec0;
}

describe("n°96 ter · l'écran Klassisch dit la même chose que les autres", () => {
  const BOX = (ts, tage = [0]) => ({ [boxKey(TAG, 0)]: { bestaetigt: true, tage, ts } });

  it("⑧ le défaut, reproduit : refusé puis Zeitraum accepté → « geprueft »", () => {
    const r = recEffektiv({ [lnKey(TAG, 0, 0)]: REFUS, ...BOX("2026-08-11T10:00:00.000Z") }, TAG, 0, 0);
    expect(r.st, "il affichait « abgelehnt »").toBe("geprueft");
  });

  it("⑨ un refus POSTÉRIEUR reste un refus, ici aussi", () => {
    const r = recEffektiv({ [lnKey(TAG, 0, 0)]: { ...REFUS, ts: "2026-08-11T12:00:00.000Z" },
      ...BOX("2026-08-11T10:00:00.000Z") }, TAG, 0, 0);
    expect(r.st).toBe("abgelehnt");
  });

  it("⑩ un Zeitraum qui ne couvre pas ce jour ne blanchit rien", () => {
    const r = recEffektiv({ [lnKey(TAG, 0, 0)]: REFUS, ...BOX("2026-08-11T10:00:00.000Z", [3]) }, TAG, 0, 0);
    expect(r.st).toBe("abgelehnt");
  });

  it("⑪ sans box, le rec du jour fait foi — rien n'est inventé", () => {
    expect(recEffektiv({ [lnKey(TAG, 0, 0)]: REFUS }, TAG, 0, 0).st).toBe("abgelehnt");
    expect(recEffektiv({}, TAG, 0, 0)).toBe(null);
  });

  it("⑫ le motif du refus SURVIT à l'acceptation — le passé ne s'efface pas", () => {
    const r = recEffektiv({ [lnKey(TAG, 0, 0)]: REFUS, ...BOX("2026-08-11T10:00:00.000Z") }, TAG, 0, 0);
    expect(r.motiv, "le Verlauf et la trace gardent ce qui s'est passé").toBe("unleserlich");
  });
});
