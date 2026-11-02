// ============================================================
//  BUGS-947 · LOT L09 — TROIS ETATS QUI SE CONTREDISAIENT.
//
//  S157-8 (`dossier.js` L207-209) — `phase` et `st` habitent le MEME rec de
//  `state:ln`, et aucune porte d'ecriture n'efface `phase`. Un
//  `in_korrektur` pose avant la correction gagnait encore apres
//  l'acceptation : le dossier n'etait jamais `akzeptiert`, et le pas suivant
//  — akzeptiert vers archiviert — etait refuse par `uebergangErlaubt`.
//
//  S158-1 (`dossier.js` L503) — `anrs.length` dans la condition faisait
//  SAUTER la verification d'A-Nummer quand la ligne de registre n'en portait
//  aucune. Avec un Zeitraum pose, cette facture devenait celle de chaque
//  dossier dont la periode chevauche la sienne.
//
//  S158-7 (`management.js` L402-407) — `boxRec.bestaetigt` suffisait a rendre
//  « akzeptiert » sans jamais regarder les journees. Apres le refus d'un
//  jour (qui repose le haken a faux), la vue box restait verte pendant que
//  la liste des jours disait « abgelehnt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { dossierStatusVonRec, rechnungAbgleich, uebergangErlaubt,
  PHASE_VOR_ANNAHME } from "../../../modules/ln/dossier.js";
import { lnBaustellenboxen, boxKey } from "../../../modules/ln/management.js";
import { lnKey, LN_AKZEPTIERT_ST } from "../../../modules/ln/logic.js";

// ------------------------------------------------------------
describe("S157-8 — une phase perimee ne gagne plus contre une acceptation", () => {
  it("LE CAS MESURE : in_korrektur + st accepte rend « akzeptiert »", () => {
    for (const st of LN_AKZEPTIERT_ST) {
      expect(dossierStatusVonRec({ phase: "in_korrektur", st }), st).toBe("akzeptiert");
    }
  });

  it("les trois phases d'AVANT l'acceptation cedent toutes", () => {
    expect(PHASE_VOR_ANNAHME).toEqual(["entwurf", "in_korrektur", "rueckgabe_erhalten"]);
    for (const phase of PHASE_VOR_ANNAHME) {
      expect(dossierStatusVonRec({ phase, st: "geprueft" }), phase).toBe("akzeptiert");
    }
  });

  it("et le pas akzeptiert → archiviert n'est plus refuse", () => {
    const st = dossierStatusVonRec({ phase: "in_korrektur", st: "geprueft" });
    expect(uebergangErlaubt(st, "archiviert").erlaubt,
      "c'etait exactement le blocage du releve S157-8").toBe(true);
  });

  it("`archiviert` vient APRES l'acceptation : il garde la main", () => {
    expect(dossierStatusVonRec({ phase: "archiviert", st: "geprueft" })).toBe("archiviert");
  });

  it("sans acceptation, la phase gagne comme avant", () => {
    expect(dossierStatusVonRec({ phase: "in_korrektur", st: "abgelehnt" })).toBe("in_korrektur");
    expect(dossierStatusVonRec({ phase: "entwurf" })).toBe("entwurf");
    expect(dossierStatusVonRec({ phase: "rueckgabe_erhalten", st: "hochgeladen" }))
      .toBe("rueckgabe_erhalten");
  });

  it("une phase inconnue reste rendue telle quelle, acceptation ou non", () => {
    expect(dossierStatusVonRec({ phase: "irgendwas", st: "geprueft" })).toBe("irgendwas");
  });
});

// ------------------------------------------------------------
describe("S158-1 — une facture sans A-Nummer ne se colle plus a tout le monde", () => {
  const zeitraum = { von: "2026-08-17", bis: "2026-08-23" };

  it("LE CAS MESURE : A-Nummer demandee, registre muet → aucun rapprochement", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum },
      [{ anr: "", von: "2026-08-17", bis: "2026-08-23", eingNetto: 9000 }]);
    expect(r.stand, "cette facture etait collee a chaque dossier qui chevauche").toBe("offen");
    expect(r.nummern).toEqual([]);
  });

  it("une A-Nummer qui ne correspond pas reste une non-correspondance", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum },
      [{ anr: "A-9999", von: "2026-08-17", bis: "2026-08-23", eingNetto: 9000 }]);
    expect(r.stand).toBe("offen");
  });

  it("la bonne A-Nummer se rapproche toujours — rien n'est perdu", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum },
      [{ nummer: "R-1", anr: "A-4711", von: "2026-08-17", bis: "2026-08-23", eingNetto: 9000 }]);
    expect(r.stand).not.toBe("offen");
    expect(r.nummern).toContain("R-1");
  });

  it("une Sammelrechnung qui porte l'A-Nummer parmi d'autres compte encore", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum },
      [{ nummer: "R-2", anr: "A-1000; A-4711", von: "2026-08-17", bis: "2026-08-23" }]);
    expect(r.nummern).toContain("R-2");
  });

  it("un dossier SANS A-Nummer n'est pas devenu plus strict", () => {
    const r = rechnungAbgleich({ anr: "", zeitraum },
      [{ nummer: "R-3", anr: "", von: "2026-08-17", bis: "2026-08-23" }]);
    expect(r.nummern).toContain("R-3");
  });
});

// ------------------------------------------------------------
describe("S158-7 — un refus plus recent que la box gagne sur la box", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null)
    .map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

  function mkWeek() {
    const b = emptyBlock();
    b.titles[3] = "BOX-MIT-REFUS";
    b.titles[4] = "BOX-MIT-REFUS";
    for (const d of [3, 4]) {
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-4711" };
    }
    b.pers = [mkPers()];
    for (const d of [3, 4]) {
      b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    }
    return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
  }
  const TAG = "17.08-23.08.26";
  const SD = { mitarbeiter: [{ id: "b", name: "Ben" }] };
  const box = (lnState) => lnBaustellenboxen(mkWeek(), lnState, SD)[0];

  it("LE CAS MESURE : box confirmee, PUIS un jour refuse → plus « akzeptiert »", () => {
    const b = box({
      [boxKey(TAG, 0)]: { bestaetigt: true, typ: "manuell", ts: "2026-08-24T08:00:00.000Z" },
      [lnKey(TAG, 0, 3)]: { st: "abgelehnt", ts: "2026-08-25T09:00:00.000Z" },
    });
    expect(b.lnStatus, "la box disait vert pendant que le jour disait abgelehnt")
      .toBe("abgelehnt");
    expect(b.needsLn, "et le LN manque donc encore").toBe(true);
  });

  it("une box reconfirmee APRES le refus reprend la main", () => {
    const b = box({
      [boxKey(TAG, 0)]: { bestaetigt: true, typ: "manuell", ts: "2026-08-26T08:00:00.000Z" },
      [lnKey(TAG, 0, 3)]: { st: "abgelehnt", ts: "2026-08-25T09:00:00.000Z" },
    });
    expect(b.lnStatus).toBe("akzeptiert");
  });

  it("sans horodatage comparable, c'est le refus qui l'emporte", () => {
    const b = box({
      [boxKey(TAG, 0)]: { bestaetigt: true, typ: "manuell" },
      [lnKey(TAG, 0, 3)]: { st: "abgelehnt" },
    });
    expect(b.lnStatus).toBe("abgelehnt");
  });

  it("une box confirmee SANS refus reste « akzeptiert » — rien n'est casse", () => {
    const b = box({ [boxKey(TAG, 0)]: { bestaetigt: true, typ: "manuell",
      ts: "2026-08-24T08:00:00.000Z" } });
    expect(b.lnStatus).toBe("akzeptiert");
    expect(b.needsLn).toBe(false);
  });

  it("un jour accepte a cote du refus ne rachete pas la box", () => {
    const b = box({
      [boxKey(TAG, 0)]: { bestaetigt: true, typ: "manuell", ts: "2026-08-24T08:00:00.000Z" },
      [lnKey(TAG, 0, 3)]: { st: "abgelehnt", ts: "2026-08-25T09:00:00.000Z" },
      [lnKey(TAG, 0, 4)]: { st: "geprueft", ts: "2026-08-25T10:00:00.000Z" },
    });
    expect(b.lnStatus).not.toBe("akzeptiert");
  });
});
