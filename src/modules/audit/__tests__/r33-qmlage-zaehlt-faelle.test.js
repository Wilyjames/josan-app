// ============================================================
//  R3.3 QM/Audit — die QM-Übersicht zählte Zeilen statt Fälle.
//
//  Die Menü-Welt liefert manche Quellen nur als ZAHL (App.jsx:
//  `bestaetigungOffen: ub.badge`). Die Warteschlange macht daraus EINE
//  Entscheidung mit `anzahl: 7`. Der Menüzähler rechnet `anzahl`
//  (Wortlaut 294, `zaehlerFuerMenue`: « la pastille compte des cas, pas des
//  lignes ») und zeigt 7; die QM-Übersicht zählte `fakten.length` und zeigte
//  „1 offen“ — im Kopf, in der Phase und im Raum.
//
//  Rechenbeispiel: 7 unbestätigte Schichten (nur als Zahl) + 1 überfällige
//  Maßnahme (benannt) = 8 offene Fälle; Menü: plan 7, abweichungen 1.
// ============================================================
import { describe, it, expect } from "vitest";
import { qmLage } from "../qmLage.js";
import { zaehlerFuerMenue } from "../../../lib/entscheidungen.js";

const WELT = {
  bestaetigungOffen: 7,
  nkFristUeberschritten: [{ id: "NK-1", massnahme: "NK-1-M01", titel: "Absperrung", frist: "2026-10-01" }],
};

describe("R3.3 · QM-Übersicht zählt Fälle wie der Menüzähler", () => {
  it("Raum, Phase und Kopf tragen die Fallzahl", () => {
    const l = qmLage(WELT, { profil: "qm" });
    const raum = (c) => l.raeume.find((r) => r.code === c);
    expect(raum("einsatzbereitschaft").offen).toBe(7);
    expect(raum("abweichungen").offen).toBe(1);
    expect(l.offen).toBe(8);
    const summePhasen = l.phasen.reduce((n, p) => n + p.offen, 0);
    expect(summePhasen).toBe(8);
    const plan = l.phasen.find((p) => p.code === "plan");
    expect(plan.raeume.find((r) => r.code === "einsatzbereitschaft").offen).toBe(7);
  });

  it("und stimmt mit dem Menü überein", () => {
    const menue = zaehlerFuerMenue("qm", WELT);
    const l = qmLage(WELT, { profil: "qm" });
    expect(l.raeume.find((r) => r.code === "einsatzbereitschaft").offen).toBe(menue.plan);
  });
});
