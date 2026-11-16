// ============================================================
//  QCM F15 — DIREKT AUF DEN PLAN, ABER NUR WER ES SELBST WILL.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile F15
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:98): « Ouverture directe sur
//  le Plan pour l'Exploitation — a) Oui, en option dans son profil
//  (désactivée par défaut) ».
//
//  WAS HEUTE GILT. Seit SMART v2 (Klausel 384, roles.js:190-196) entsteht
//  JEDES Profil auf der Lage: `startAnsicht` rendert `LAGE_ANSICHT`, sobald
//  das Profil sie sehen darf — für alle 15 Profile. Der Entscheid hebt das
//  nicht auf, er legt eine WAHL daneben.
//
//  DREI SÄTZE, DIE DIESE BANK HÄLT:
//   · OHNE WAHL ÄNDERT SICH NICHTS. `startAnsicht(drole)` rendert für alle
//     15 Profile denselben Schirm wie auf ad11ace5f. „Désactivée par
//     défaut" heißt: das Fehlen der Wahl ist der alte Zustand, nicht ein
//     neuer Standard.
//   · DIE WAHL GILT NUR FÜR DEN PLAN. `startAnsicht(drole, "lohnauto")`
//     rendert nicht „lohnauto": der Entscheid nennt einen Schirm, nicht
//     eine freie Wahl des Einstiegs.
//   · UND NIE FÜR EINEN SCHIRM OHNE RECHT. Ein Profil ohne `plan` in
//     DISPO_ALLOW, und ein Konto ohne Profil, bekommen die Wahl nicht.
//
//  WO DIE WAHL WOHNT, UND WARUM DORT. Im Profil-Eintrag des Zugangs
//  (`state:dispoprofiles`, KontoView) — kein neuer Speicherschlüssel, kein
//  neues Recht, keine Migration. Ein Recht hätte je ROLLE gegolten und wäre
//  vom Server zusätzlich dem Administrator gegeben worden (Bank
//  w4-rechte-einheit ⑦): der Haken der Einsatzleitung hätte den Einstieg
//  des Administrators mitverschoben. Und ein Rollenname im Code verstößt
//  gegen die Rechte-Regel ③ des Inhabers (Wache rollen-inventar). Die Wahl
//  steht darum jedem Profil offen, das den Plan sehen darf — aus bei allen,
//  bis einer sie für sich einschaltet.
//
//  ERFUNDENE DATEN: E-Mails „…@muster.test".
// ============================================================
import { afterEach, beforeEach, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, KEIN_PROFIL, LAGE_ANSICHT, metierAnsicht, startAnsicht }
  from "../../../lib/roles.js";
import { PLAN_ANSICHT, START_PLAN_FELD, startAnsichtMitWahl, startPlanGewaehlt, startPlanMoeglich, startWahlAnsicht, startWahlSetzen }
  from "../startWahl.js";
import { qcmP1SchirmSetzen } from "../qcmP1Schirm.js";

//  T44 · 41 P47b (16.11.2026) — `roles.js` est rendu à l'OCTET : la constante du
//  Plan et la règle du choix vivent dans `startWahl.js`, et l'enveloppe
//  `startAnsichtMitWahl` est GARDÉE par `schale:qcm_p1_schirm`. Les essais de ce
//  banc décrivent le geste ALLUMÉ : la clé est donc allumée pour eux, et un essai
//  neuf (①bis) tient la position ÉTEINTE, que ce banc ne disait pas avant.
//  Aucune assertion n'est retirée ni affaiblie.
beforeEach(() => qcmP1SchirmSetzen(true));
afterEach(() => qcmP1SchirmSetzen(null));

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const ROLES = readFileSync("src/lib/roles.js", "utf8");
const WAHL = readFileSync("src/modules/schale/startWahl.js", "utf8");
const STYLES = readFileSync("src/styles.js", "utf8");

const PROFILE = Object.keys(DISPO_ALLOW);
const EM = "thierry@muster.test";
const KARTE = (extra = {}) => ({ [EM]: { email: EM, name: "Thierry Muster", tel: "+49 160 1122334", ...extra } });

describe("QCM F15 — der Plan als Einstieg, als Wahl im Profil", () => {
  it("① OHNE WAHL ändert sich nichts: jedes Profil entsteht auf der Lage, wie vorher", () => {
    expect(PROFILE.length, "15 Profile").toBe(15);
    for (const d of PROFILE) expect(startAnsicht(d), d).toBe(LAGE_ANSICHT);
    for (const d of PROFILE) expect(startAnsichtMitWahl(d, null), d).toBe(LAGE_ANSICHT);
    for (const d of PROFILE) expect(startAnsichtMitWahl(d, undefined), d).toBe(LAGE_ANSICHT);
    for (const d of PROFILE) expect(startAnsichtMitWahl(d, false), d).toBe(LAGE_ANSICHT);
  });

  it("①bis OHNE SCHLÜSSEL ändert sich auch nichts: `schale:qcm_p1_schirm` ist aus", () => {
    qcmP1SchirmSetzen(null);
    for (const d of PROFILE) expect(startAnsichtMitWahl(d, PLAN_ANSICHT), d).toBe(startAnsicht(d));
    expect(startAnsichtMitWahl("einsatzleiter", PLAN_ANSICHT)).toBe(LAGE_ANSICHT);
  });

  it("② mit der Wahl entsteht das Profil auf dem Plan", () => {
    for (const d of PROFILE) {
      expect(startPlanMoeglich(d), d + " darf den Plan sehen").toBe(true);
      expect(startAnsichtMitWahl(d, PLAN_ANSICHT), d).toBe(PLAN_ANSICHT);
    }
  });

  it("③ die Wahl gilt NUR für den Plan — kein freier Einstieg", () => {
    expect(startAnsichtMitWahl("lohn", "lohnauto")).toBe(LAGE_ANSICHT);
    expect(startAnsichtMitWahl("master", "datencenter")).toBe(LAGE_ANSICHT);
    expect(startAnsichtMitWahl("einsatzleiter", "cockpit")).toBe(LAGE_ANSICHT);
    expect(startAnsichtMitWahl("einsatzleiter", "konto")).toBe(LAGE_ANSICHT);
  });

  it("④ nie ein Schirm ohne Recht: ohne Profil bleibt es das eigene Konto", () => {
    expect(startAnsichtMitWahl(KEIN_PROFIL, PLAN_ANSICHT)).toBe("konto");
    expect(startAnsichtMitWahl("gibtesnicht", PLAN_ANSICHT)).toBe("konto");
    expect(startPlanMoeglich(KEIN_PROFIL)).toBe(false);
    expect(startPlanMoeglich("gibtesnicht")).toBe(false);
    expect(startPlanMoeglich(undefined)).toBe(false);
  });

  it("⑤ nur ein echtes `true` ist eine Wahl — alles andere ist aus", () => {
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: true }), EM)).toBe(true);
    expect(startPlanGewaehlt(KARTE(), EM), "Feld fehlt").toBe(false);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: false }), EM)).toBe(false);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: 1 }), EM), "eine 1 ist keine Wahl").toBe(false);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: "ja" }), EM), "ein Wort ist keine Wahl").toBe(false);
    expect(startPlanGewaehlt({}, EM), "kein Eintrag").toBe(false);
    expect(startPlanGewaehlt(null, EM)).toBe(false);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: true }), ""), "ohne Konto").toBe(false);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: true }), "  THIERRY@MUSTER.TEST "),
      "die E-Mail wird wie überall klein und ohne Rand gelesen").toBe(true);
    expect(startPlanGewaehlt(KARTE({ [START_PLAN_FELD]: true }), "andere@muster.test"),
      "die Wahl des einen ist nicht die des anderen").toBe(false);
  });

  it("⑥ der Einstieg des Profils folgt der Wahl, und nur ihr", () => {
    expect(startWahlAnsicht(KARTE(), EM, "einsatzleiter")).toBe(null);
    expect(startWahlAnsicht(KARTE({ [START_PLAN_FELD]: true }), EM, "einsatzleiter")).toBe(PLAN_ANSICHT);
    expect(startWahlAnsicht(KARTE({ [START_PLAN_FELD]: true }), EM, KEIN_PROFIL),
      "ohne Profil keine Wahl").toBe(null);
    expect(startWahlAnsicht(KARTE({ [START_PLAN_FELD]: true }), EM),
      "ohne drole wird nur die Wahl gelesen").toBe(PLAN_ANSICHT);
    // und am Ende derselbe Schirm wie über startAnsicht
    const w = startWahlAnsicht(KARTE({ [START_PLAN_FELD]: true }), EM, "einsatzleiter");
    expect(startAnsichtMitWahl("einsatzleiter", w)).toBe(PLAN_ANSICHT);
  });

  it("⑦ der Haken wird gesetzt UND wieder entfernt, ohne den Rest anzufassen", () => {
    const an = startWahlSetzen(KARTE(), EM, true);
    expect(an[EM][START_PLAN_FELD]).toBe(true);
    expect(an[EM].name, "der Name bleibt").toBe("Thierry Muster");
    expect(an[EM].tel, "das Telefon bleibt").toBe("+49 160 1122334");
    const aus = startWahlSetzen(an, EM, false);
    expect(START_PLAN_FELD in aus[EM], "das Feld ist WEG, nicht `false`").toBe(false);
    expect(startPlanGewaehlt(aus, EM)).toBe(false);
    expect(aus[EM].name).toBe("Thierry Muster");
    // immer ein NEUES Objekt (App.jsx:2199 : eine Karte, die sich nicht ändert, schreibt keine Version)
    const karte = KARTE();
    expect(startWahlSetzen(karte, EM, true)).not.toBe(karte);
    expect(karte[EM][START_PLAN_FELD], "das Alte bleibt unberührt").toBe(undefined);
    // ein fremdes Konto bleibt stehen
    const zwei = startWahlSetzen({ ...KARTE(), "andere@muster.test": { name: "Andere" } }, EM, true);
    expect(zwei["andere@muster.test"].name).toBe("Andere");
    expect(startWahlSetzen(null, "", true)).toEqual({});
  });

  it("⑧ der Schirm des METIERS bleibt unberührt", () => {
    expect(metierAnsicht("einsatzleiter")).toBe("cockpit");
    expect(metierAnsicht("master")).toBe("datencenter");
    expect(ROLES, "metierAnsicht nimmt keine Wahl").toMatch(/export function metierAnsicht\(drole\)\{/);
    expect(ROLES, "und startAnsicht auch nicht mehr — roles.js ist unberührt (P47b)").toMatch(/export function startAnsicht\(drole\)\{/);
  });

  it("⑨ QUELLE — der Einstieg liest die Wahl des Profils, einmal", () => {
    expect(APP, "das Modul ist importiert").toContain('from "../modules/schale/startWahl.js"');
    expect(APP, "und am Einstieg gelesen").toMatch(/startWahlAnsicht\(props\.dispoProfiles/);
    expect(APP, "genau einmal, und nie über einen Schirm, den die Hand schon verlassen hat")
      .toMatch(/startWahlGetan\.current/);
    const zeile = APP.split("\n").find((l) => l.includes("startWahlAnsicht(props.dispoProfiles"));
    expect(zeile, "der Wechsel nur, solange der Einstiegs-Schirm noch steht")
      .toMatch(/alt===startAnsicht\(drole\)/);
  });

  it("⑩ QUELLE — der Haken steht im Profil und wird über das Modul geschrieben", () => {
    expect(APP, "der Haken").toContain('data-testid="konto-start-plan"');
    expect(APP, "auf deutsch").toContain("Direkt auf den Wochenplan starten");
    // RECALAGE MOTIVÉ — T44 · 41 P47 : la part ÉCRAN du QCM P1 est posée sous
    // UNE clé, `schale:qcm_p1_schirm`, ÉTEINTE (ordre M3 …sx59). La clause
    // d'origine épinglait `startPlanDa=startPlanMoeglich(drole)` ; elle est
    // RENFORCÉE, pas affaiblie : le lien à `startPlanMoeglich(drole)` est
    // toujours épinglé, ET la garde qui l'éteint l'est désormais aussi. Sans
    // la clé, la coche n'existe pas — c'est ce que dit la ligne.
    expect(APP, "nur wo der Plan sichtbar ist — und nur mit dem Schlüssel")
      .toMatch(/startPlanDa\s*=\s*qcmP1SchirmAn\(\)&&startPlanMoeglich\(drole\)/);
    // Même recalage, même raison : sous AUS la carte du profil doit partir
    // INTACTE — ni haken posé, ni haken retiré. La carte est donc nommée
    // (`kBasis`) avant d'être, ou non, passée au module. Les deux moitiés
    // sont épinglées : le module est bien l'écrivain, et il n'écrit que sous
    // la clé. Rien n'est devenu permis.
    expect(APP, "gespeichert über das Modul").toMatch(/startWahlSetzen\(kBasis,/);
    expect(APP, "und die Karte geht unter AUS unberührt weiter")
      .toMatch(/const kNeu=qcmP1SchirmAn\(\)\?startWahlSetzen\(kBasis,em,startPlanDa&&pStartPlan\):kBasis;/);
    expect(APP, "kein neuer data-anker").not.toContain('data-anker="konto-start-plan"');
  });

  it("⑪ die Klasse des Hakens steht in styles.js", () => {
    expect(STYLES).toContain(".k2-marke{");
  });

  it("⑫ Rechte-Regel ③: kein Rollenname im Modul", () => {
    for (const d of [...PROFILE, "mitarbeiter"])
      expect(WAHL, d).not.toMatch(new RegExp('["\'`]' + d + '["\'`]'));
    expect(WAHL, "die Sichtbarkeit kommt aus DISPO_ALLOW").toContain("DISPO_ALLOW");
  });
});
