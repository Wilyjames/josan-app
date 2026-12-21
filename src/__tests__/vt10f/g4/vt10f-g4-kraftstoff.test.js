// ============================================================
//  VT10F · G4 · MODULE 16 — KRAFTSTOFF (Anfrage, Annahme/Ablehnung,
//  Reopen, Beleg, OCR, Differenz → Lohnabzug).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 16), §4 (chaîne C3,
//  vt10f-g4-c3-panne.test.js), §5 (NEGATIVE RIGHTS). Portes de
//  src/modules/kraftstoff/repository.js (grep des `export`), sous un
//  acteur, dans le monde VT10F.
//
//  NOTE D'ADAPTATION (10.09, étape 1, voir vt10f-g4-fuhrpark.test.js) :
//  welt.js/WELT-API.md n'existaient pas encore — imports au contrat
//  VT-LNS, fixtures propres (pas de dépendance au semis/kalender pour ce
//  module). À corriger à l'étape 2 si l'API définitive diverge.
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie } from "../../_kasten-ohne-paie/kasten.js";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const AKT_KRAFTSTOFF = { name: "VT10F-G4 Kraftstoff-Manager", drole: "kraftstoff" };
const AKT_LOHN = { name: "VT10F-G4 Lohn", drole: "lohn" };
const AKT_FREMD = { name: "VT10F-G4 Statistiker fremd", drole: "statistiker" };

/** T02 (FR) — Fahrer : l'homme de ce module (cahier §2). */
const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① ANFRAGE — T02 demande, le Kraftstoff-Manager est prévenu.
// ============================================================
describe("① Kraftstoff · Anfrage — la demande ouvre le dossier d'argent", () => {
  it("einreichen pose l'Anfrage « eingereicht », tracée avec son Vorschlag", async () => {
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 45, schichtId: null, besonderheit: true,
    }));
    expect(a.status).toBe("eingereicht");
    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.aktion === "anfrage_eingereicht" && e.ref === a.id)).toBe(true);
  });

  it("einreichen refuse une Anfrage sans Mitarbeiter — même contournée par l'appel direct", async () => {
    await expect(kraftstoffRepository.einreichen({ betragVorschlag: 10 })).rejects.toThrow(/Mitarbeiter/);
  });
});

// ============================================================
//  ② ANNAHME / ABLEHNUNG — la décision du Kraftstoff-Manager.
// ============================================================
describe("② Kraftstoff · Annahme/Ablehnung — la décision ouvre ou ferme le dossier", () => {
  let angenommenId = null;
  let abgelehntId = null;

  it("annehmen libère le montant, ouvre la Transaktion et le Tankbeleg « fehlt »", async () => {
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 50, schichtId: null, besonderheit: true,
    }));
    angenommenId = a.id;
    const r = await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "VT10F-G4 conforme", bearbeiter: AKT_KRAFTSTOFF.name,
    }));
    expect(r.betragFreigegeben).toBe(50);
    expect(r.tankbelegId).toBeTruthy();
    const S = await kraftstoffRepository.leitstand();
    const tx = (S.anfragen || []).find((x) => x.id === a.id);
    expect(tx.status).toBe("angenommen");
    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.aktion === "anfrage_angenommen" && e.ref === a.id)).toBe(true);
  });

  it("annehmen exige une Notiz — la garde documente la décision", async () => {
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 20, schichtId: null, besonderheit: true,
    }));
    await expect(alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 20, notiz: "", bearbeiter: AKT_KRAFTSTOFF.name,
    }))).rejects.toThrow(/Notiz/);
    // on referme proprement pour ne pas fausser les bancs suivants
    await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "VT10F-G4 nettoyage banc", bearbeiter: AKT_KRAFTSTOFF.name,
    }));
  });

  it("ablehnen ferme l'Anfrage avec un motif, T02 est notifié — le motif est Pflicht", async () => {
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 15, schichtId: null, besonderheit: true,
    }));
    abgelehntId = a.id;
    await expect(alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "", bearbeiter: AKT_KRAFTSTOFF.name,
    }))).rejects.toThrow(/Pflicht/);
    const r = await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "VT10F-G4 pas justifié", bearbeiter: AKT_KRAFTSTOFF.name,
    }));
    expect(r.status).toBe("abgelehnt");
    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.aktion === "anfrage_abgelehnt" && e.ref === a.id)).toBe(true);
  });

  // ============================================================
  //  ③ REOPEN — une décision tranchée reste révisable, avec motif.
  // ============================================================
  describe("③ Kraftstoff · Reopen — le refus n'efface pas, il se rouvre", () => {
    it("anfrageWiederOeffnen fait revenir l'Anfrage refusée dans la file", async () => {
      const r = await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.anfrageWiederOeffnen({
        anfrageId: abgelehntId, grund: "VT10F-G4 nouvelle pièce transmise",
        bearbeiter: AKT_KRAFTSTOFF.name, rolle: "kraftstoff",
      }));
      expect(r.status).toBe("eingereicht");
      expect(r.revisionen).toHaveLength(1);
      expect(r.revisionen[0].ablehnungsgrundAlt).toMatch(/pas justifié/);
      const verlauf = await verlaufListe("kraftstoff");
      expect(verlauf.some((e) => e.aktion === "anfrage_wieder_geoeffnet" && e.ref === abgelehntId)).toBe(true);
    });

    it("anfrageWiederOeffnen refuse sur une Anfrage qui n'est pas « abgelehnt »", async () => {
      await expect(alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.anfrageWiederOeffnen({
        anfrageId: angenommenId, grund: "VT10F-G4 tentative sur une Anfrage acceptée",
        bearbeiter: AKT_KRAFTSTOFF.name, rolle: "kraftstoff",
      }))).rejects.toThrow(/Nur eine abgelehnte/);
    });
  });

  // ============================================================
  //  ④ BELEG / OCR — la saisie de T02 fait foi, l'OCR n'est qu'un Vorschlag.
  //  ⑤ DIFFÉRENCE → LOHNABZUG — la dette rejoint la paie sur décision.
  // ============================================================
  describe("④⑤ Kraftstoff · Beleg/OCR et Différence → Lohnabzug", () => {
    let belegId = null;
    let txId = null;

    it("belegEinreichen garde la saisie de T02 — l'OCR reste un Vorschlag à côté", async () => {
      // `leitstand()`/`uebersicht(maId)` embarquent `.transaktion` et `.beleg`
      // SUR chaque Anfrage — c'est par là qu'on retrouve la Transaktion ouverte
      // par `annehmen` (bloc ②, montant libéré 50).
      const leit = await kraftstoffRepository.leitstand();
      const a = leit.anfragen.find((x) => x.id === angenommenId);
      expect(a.transaktion, "la Transaktion de l'Anfrage acceptée doit exister").toBeTruthy();
      txId = a.transaktion.id;
      await alsAkteur(t02(), () => kraftstoffRepository.belegEinreichen({
        maId: t02().id, transaktionId: txId, dateiId: "vt10f-g4-beleg-1",
        belegBetrag: 42, ocrBetrag: 48, tankstelle: "VT10F-G4 Total",
      }));
      const leit2 = await kraftstoffRepository.leitstand();
      const beleg = leit2.anfragen.find((x) => x.id === angenommenId).beleg;
      belegId = beleg.id;
      expect(beleg.belegBetrag, "la saisie du MA fait foi, pas l'OCR").toBe(42);
      expect(beleg.ocrBetrag).toBe(48);
    });

    it("belegPruefen fixe le montant contrôlé — sans reprendre l'OCR par défaut", async () => {
      const r = await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.belegPruefen({
        belegId, betragFinal: 42, ocrUebernommen: false, bearbeiter: AKT_KRAFTSTOFF.name,
      }));
      expect(r.betragFinal).toBe(42);
      // 50 libérés, 42 justifiés : 8 € de différence en défaveur de T02.
      expect(r.differenz).toBeLessThan(0);
      const verlauf = await verlaufListe("kraftstoff");
      expect(verlauf.some((e) => e.aktion === "tankbeleg_geprueft" && e.ref === belegId)).toBe(true);
    });

    itMitPaie("lohnabzugVorschlagen porte la dette de T02 vers la paie du mois", async () => {
      const v = await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.lohnabzugVorschlagen({
        maId: t02().id, maName: t02().name, monat: "2026-09",
        bearbeiter: AKT_KRAFTSTOFF.name, grund: "VT10F-G4 Tankbeleg-Differenz",
      }));
      expect(v.status).toBe("vorgeschlagen");
      expect(v.betrag).toBeGreaterThan(0);
      const verlauf = await verlaufListe("kraftstoff");
      expect(verlauf.some((e) => e.aktion === "lohnabzug_vorgeschlagen" && e.ref === v.id)).toBe(true);

      // AVAL RÉEL — le module Lohn (`modules/lohn/logic.js#abzuegeJeMitarbeiter`)
      // relit `kraftstoffRepository.lohnabzuege(monat)` et NE RETIENT QUE les
      // lignes « bestaetigt » (c'est la garde `l.status !== "bestaetigt"` de
      // cette fonction, pas celle du repository — `lohnabzuege()` rend TOUT).
      // Tant que la paie n'a pas confirmé, la colonne Abzüge du Lohn-Monat de
      // T02 doit donc rester MUETTE sur cette retenue.
      const avant = abzuegeJeMitarbeiter({
        antraege: [], kraftstoff: await kraftstoffRepository.lohnabzuege("2026-09"), monat: "2026-09",
      });
      expect(avant.get(t02().name) || 0, "« vorgeschlagen » ne doit pas encore mordre sur le Lohn-Monat")
        .toBe(0);

      const b = await alsAkteur(AKT_LOHN, () => kraftstoffRepository.lohnabzugBestaetigen({
        id: v.id, bearbeiter: AKT_LOHN.name, monat: "2026-09",
      }));
      expect(b.lohnabzug.status).toBe("bestaetigt");
      const apres = abzuegeJeMitarbeiter({
        antraege: [], kraftstoff: await kraftstoffRepository.lohnabzuege("2026-09"), monat: "2026-09",
      });
      expect(apres.get(t02().name), "AVAL réel : le Lohn-Monat de T02 porte désormais la retenue confirmée")
        .toBe(b.lohnabzug.betrag);
      const verlauf2 = await verlaufListe("kraftstoff");
      expect(verlauf2.some((e) => e.aktion === "lohnabzug_bestaetigt" && e.ref === v.id)).toBe(true);
    });
  });
});

// ============================================================
//  NEGATIVE RIGHTS (§5) — le droit retiré refuse À LA PORTE.
// ============================================================
describe("NEGATIVE RIGHTS · Kraftstoff — un mauvais acteur est refusé au repository", () => {
  it("annehmen refuse un rôle sans droit d'écriture Kraftstoff", async () => {
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 10, schichtId: null, besonderheit: true,
    }));
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 10, notiz: "VT10F-G4 droit retiré",
      bearbeiter: AKT_FREMD.name, rolle: "statistiker",
      schreibRechte: { kraftstoff: ["verwaltung"] },
    })).rejects.toThrow();
  });
});
