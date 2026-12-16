// V2 · T-A vague 2 · Action ≠ résultat (14.7) ; vérification juste avant (14.3, R19) ; R21, R56, R57, R58.
import { describe, it, expect } from "vitest";
import { aktionUndErgebnis, verfolgung, tauschStand, fgStand } from "../wirkung.js";
import { vorAnwendung } from "../vorpruefung.js";
import { antwortEmpfangen } from "../../dossier/entscheidung.js";
import { dossierBereit, GELESEN } from "./_bank.js";

const op = (d, s) => d.operationen.find((o) => o.schritt === s);

describe("14.7 · quatre états, aucun gain sans résultat vérifié", () => {
  it("R21 : un levier lancé sans exécution, puis des confirmations spontanées → aucune preuve, aucun gain attribué", () => {
    const d = dossierBereit();
    expect(aktionUndErgebnis(op(d, "fahrzeug-c"), { antwort: true, ergebnis: true, gewinn: 8 })).toMatchObject({ niveau: "keine_ausfuehrung", gewinn: null });
  });
  it("demandé → attesté → réponse → résultat vérifié", () => {
    let d = dossierBereit();
    const s = op(d, "fahrzeug-c").schluessel;
    d = antwortEmpfangen(d, { schluessel: s, status: "gesendet", antwortId: "1" }).dossier;
    expect(aktionUndErgebnis(op(d, "fahrzeug-c")).niveau).toBe("angefragt");
    d = antwortEmpfangen(d, { schluessel: s, status: "bestaetigt", antwortId: "2" }).dossier;
    expect(aktionUndErgebnis(op(d, "fahrzeug-c")).text).toBe("Vom Modul bestätigt");
    expect(aktionUndErgebnis(op(d, "fahrzeug-c"), { antwort: true }).niveau).toBe("antwort");
    expect(aktionUndErgebnis(op(d, "fahrzeug-c"), { antwort: true, ergebnis: true, gewinn: 480 })).toMatchObject({ niveau: "ergebnis_geprueft", gewinn: 480 });
  });
  it("R56 : deux relances du même cas encore ouvert → 2 tentatives, 1 dossier, 0 clôture", () => {
    let d = dossierBereit();
    const s = op(d, "fahrzeug-c").schluessel;
    d = antwortEmpfangen(d, { schluessel: s, status: "gesendet", antwortId: "a" }).dossier;
    d = antwortEmpfangen(d, { schluessel: s, status: "gesendet", antwortId: "b" }).dossier;
    expect(verfolgung([{ dossier: "D1", op: op(d, "fahrzeug-c") }])).toEqual({ dossiers: 1, angefragt: 1, attestiert: 0, mitAntwort: 0, geschlossenMitBeleg: 0, versuche: 2 });
  });
  it("tableau fictif 14.7 : 12 dossiers, 10 rappels demandés, 9 attestés, 6 réponses, 4 clos avec preuve", () => {
    const basis = dossierBereit();
    const mache = (stufe) => {
      let d = basis; const s = op(d, "fahrzeug-c").schluessel;
      if (stufe >= 1) d = antwortEmpfangen(d, { schluessel: s, status: "gesendet", antwortId: "g" }).dossier;
      if (stufe >= 2) d = antwortEmpfangen(d, { schluessel: s, status: "bestaetigt", antwortId: "b" }).dossier;
      return op(d, "fahrzeug-c");
    };
    const e = [];
    for (let i = 0; i < 12; i += 1) {
      const stufe = i < 2 ? 0 : i < 3 ? 1 : 2;
      e.push({ dossier: `D${i}`, op: mache(stufe), relesen: { antwort: i >= 6, ergebnis: i >= 8, geschlossen: i >= 8 } });
    }
    expect(verfolgung(e)).toMatchObject({ dossiers: 12, angefragt: 10, attestiert: 9, mitAntwort: 6, geschlossenMitBeleg: 4 });
  });
});

describe("R57 · échange accepté, absent du plan", () => {
  it("« akzeptiert · einzutragen », plan modifié → nouvelle vérification ; clôture seulement à l'écriture confirmée", () => {
    expect(tauschStand({ akzeptiert: true, planVersionBeiAnnahme: "v1", planVersionJetzt: "v1" }).text).toBe("Akzeptiert · einzutragen.");
    expect(tauschStand({ akzeptiert: true, planVersionBeiAnnahme: "v1", planVersionJetzt: "v2" }).stand).toBe("neu_pruefen");
    expect(tauschStand({ akzeptiert: true, imPlan: true })).toMatchObject({ stand: "eingetragen", abschluss: true });
  });
});

describe("R58 · covoiturage du lendemain", () => {
  const basis = { team: ["p1", "p2"], fahrer: "p1", fahrzeug: "V-A", zeiten: "21:00", plaetze: 2 };
  it("sans ouverture : analyse non lancée ; puis proposition sans confirmation ; changement de conducteur → recalcul", () => {
    expect(fgStand().stand).toBe("analyse_nicht_gestartet");
    const a = { zeit: 100, ausloeser: "Ansicht geöffnet", basis };
    expect(fgStand({ analyse: a, basisJetzt: basis })).toMatchObject({ stand: "vorschlag", bestaetigt: false, zuletzt: { ausloeser: "Ansicht geöffnet" } });
    expect(fgStand({ analyse: a, basisJetzt: { ...basis, fahrer: "p2" } })).toMatchObject({ stand: "neu_berechnen", geaendert: ["fahrer"] });
    expect(fgStand({ analyse: a, basisJetzt: basis, bestaetigt: true, gefahren: true }).stand).toBe("gefahren");
  });
});

describe("14.3 / R19 · ce qui invalide l'autorisation, ce qui la garde", () => {
  it("lit à 70 € → total 480 € > plafond 470 € : nouvel accord pour l'opération du lit ; 465 € : dans le mandat", () => {
    const d = dossierBereit();
    const hoch = vorAnwendung(d, { quellen: GELESEN, aenderungen: [{ objekt: "bett:C#2", art: "preis", alt: 55, neu: 70 }], neuerBetrag: 480 });
    expect(hoch.ungueltig.map((u) => u.op).sort()).toEqual([op(d, "bett-c").id, op(d, "nachfassen-c").id].sort());
    expect(hoch.ungueltig[0].grund).toContain("10 €");
    const ok = vorAnwendung(d, { quellen: GELESEN, aenderungen: [{ objekt: "bett:C#2", art: "preis" }], neuerBetrag: 465 });
    expect(ok.ungueltig).toEqual([]);
  });
  it("simple changement de libellé : preuves et accords gardés ; changement de personne : nouvel accord", () => {
    const d = dossierBereit();
    expect(vorAnwendung(d, { quellen: GELESEN, aenderungen: [{ objekt: "fahrzeug:V-R", art: "bezeichnung" }] }).neueFreigabe).toBe(false);
    expect(vorAnwendung(d, { quellen: GELESEN, aenderungen: [{ objekt: "fahrzeug:V-R", art: "person" }] }).ungueltig.map((u) => u.op)).toEqual([op(d, "fahrzeug-c").id]);
  });
  it("versions relues comparées à l'état de départ", () => {
    const d = dossierBereit();
    expect(vorAnwendung(d, { quellen: GELESEN, versionen: { wochenplan: "v13", fuhrpark: "v3" } }).versionWechsel).toEqual([{ quelle: "wochenplan", alt: "v12", neu: "v13" }]);
  });
});
