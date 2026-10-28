// ============================================================
//  R3.4 · 27.10.2026 — DIE SELBST-EINTRAGUNG INS DISPO-VERZEICHNIS LIEF BEI
//  JEDER ANSICHT.
//
//  Prod-3.3-Rundgang, lesend: `app_state_eigen_schreiben[state:dispoprofiles]`
//  137 × (13 Rollen), dazu PATCH state:dispoprofiles bei master/chefin. Das
//  Konto hatte keinen Eintrag; die Schreibung wurde gesperrt; jede Ansicht
//  lud die dispoprofiles neu (ohne Eintrag) und der Effekt in App.jsx
//  (`dispoEintragFaellig`, dpEintragRef) schrieb erneut.
//
//  Gespielt wird der Effekt genau wie in App.jsx: Urteil, dann
//  `ref.current = drole`, geschrieben nur bei `schreiben`. Zehn Ansichten,
//  der Server behält das Verzeichnis ohne Eintrag → genau EIN Versuch.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoEintragFaellig } from "../roles.js";

function sitzung(email, drole) {
  const ref = { current: null };
  let versuche = 0;
  const effekt = (dispoProfiles) => {
    const e = dispoEintragFaellig({ email, drole, dispoProfiles, zuletzt: ref.current });
    ref.current = drole;
    if (e.schreiben) versuche++;
  };
  return { effekt, versuche: () => versuche };
}

describe("R3.4 · Dispo-Verzeichnis: höchstens ein Versuch je Sitzung", () => {
  it("gesperrte Schreibung + zehn Ansichten → ein Versuch, nicht zehn", () => {
    const s = sitzung("p-rolle-lohn@r34.test", "lohn");
    const server = { "andere@r34.test": { email: "andere@r34.test", drole: "master" } };
    for (let i = 0; i < 10; i++) s.effekt({ ...server });   // jede Ansicht liefert ein neues Objekt ohne Eintrag
    expect(s.versuche()).toBe(1);
  });

  it("die nächste Sitzung holt die Eintragung nach", () => {
    const s2 = sitzung("p-rolle-lohn@r34.test", "lohn");
    s2.effekt({});
    expect(s2.versuche()).toBe(1);
  });

  it("vorhandener Eintrag: kein Versuch", () => {
    const s = sitzung("p-rolle-qm@r34.test", "qm");
    for (let i = 0; i < 5; i++) s.effekt({ "p-rolle-qm@r34.test": { email: "p-rolle-qm@r34.test", drole: "qm" } });
    expect(s.versuche()).toBe(0);
  });
});
