// ============================================================
//  R33 · DAS PROFIL-POSTFACH ZEIGT, WAS DIE GLOCKE DIESES PROFILS LIEFERT.
//
//  Weg: Administrator öffnet in der Glocke den Postfach-Wähler und wählt die
//  Box eines Profils (z. B. „Kraftstoff“). `imPostfach` nahm für jede
//  Dispo-Box JEDE Meldung des Tronc commun (`an: "dispo"`) auf. Die Glocke des
//  Profils selbst (`wirdGeliefert`) liefert solche Meldungen aber nur, wenn das
//  Profil ihr Ziel-Ansicht öffnen darf (A5, Wortlaut 17.07). Der Admin sah
//  also in fremden Boxen Meldungen, die dieses Profil nie bekommt — die
//  Konsultation „was hat Kraftstoff im Postfach“ war falsch.
// ============================================================
import { describe, it, expect } from "vitest";
import { DISPO_ALLOW, ansichtenVon } from "../../../lib/roles.js";
import { imPostfach } from "../postfach.js";
import { wirdGeliefert } from "../logic.js";

const ALLE_ANSICHTEN = [...new Set(Object.keys(DISPO_ALLOW).flatMap((d) => ansichtenVon(d)))];

describe("R33 · imPostfach(dispo:<rolle>) == wirdGeliefert(…, die Rolle)", () => {
  it("es gibt mindestens eine Rolle, der eine Ansicht fehlt (sonst prüft der Banc nichts)", () => {
    const luecke = Object.keys(DISPO_ALLOW).some((d) => ALLE_ANSICHTEN.some((v) => !ansichtenVon(d).includes(v)));
    expect(luecke).toBe(true);
  });

  it("für jede Rolle und jede Ziel-Ansicht des Tronc commun gleich", () => {
    const abweichungen = [];
    for (const drole of Object.keys(DISPO_ALLOW)) {
      const who = { art: "dispo", drole };
      for (const view of [...ALLE_ANSICHTEN, null]) {
        const n = { id: "t-" + view, an: "dispo", typ: "antrag", ziel: view ? { view } : null };
        const box = imPostfach(n, "dispo:" + drole);
        const glocke = wirdGeliefert(n, who);
        if (box !== glocke) abweichungen.push(`${drole}/${view}: Box ${box}, Glocke ${glocke}`);
      }
      // gezielte und fremde Adressen bleiben wie bisher
      expect(imPostfach({ an: "dispo:" + drole }, "dispo:" + drole)).toBe(true);
    }
    expect(abweichungen).toEqual([]);
  });
});
