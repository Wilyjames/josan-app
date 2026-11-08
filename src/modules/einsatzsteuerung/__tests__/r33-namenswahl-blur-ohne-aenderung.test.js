// ============================================================
//  R3.3 Einsatzsteuerung — EIN UNVERAENDERTES NAMENSFELD SCHREIBT NICHTS.
//
//  Der Disponent klickt oder tabbt durch den Wochenplan. Eine Zelle traegt
//  noch « Ali » (ehemaliger Mitarbeiter, nicht mehr im Stamm). Der Stamm
//  kennt « Alina Schmidt ». Beim Verlassen der Zelle (blur/Tab/Enter) ohne
//  eine einzige Taste loeste `abschliessen` den alten Text wie eine neue
//  Eingabe auf: ein Teiltreffer -> eindeutig -> SETZEN. Die Schicht wurde
//  still auf Alina umgeschrieben, nur weil man durch die Zelle gegangen ist.
//
//  Fixtures erfunden, keine personenbezogenen Daten.
// ============================================================
import { describe, it, expect } from "vitest";
import { wahlSchritt, WAHL_LEER, WIRKUNG } from "../namenKern.js";

const eintraege = [{ wert: "Alina Schmidt", name: "Alina Schmidt", maId: "a1" }];

describe("R3.3 · blur ohne Eingabe", () => {
  for (const geste of [{ art: "blur" }, { art: "taste", taste: "Tab" }, { art: "taste", taste: "Enter" }]) {
    it(`${geste.art}${geste.taste ? " " + geste.taste : ""}: alter Name bleibt, nichts wird gesetzt`, () => {
      const r = wahlSchritt({ ...WAHL_LEER, text: "Ali" }, geste, { eintraege, aktuell: "Ali" });
      expect(r.wirkung.art).not.toBe(WIRKUNG.SETZEN);
      expect(r.zustand.text).toBe("Ali");
    });
  }

  it("wer « Ali » NEU tippt, bekommt weiter die Ergaenzung", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "Ali" }, { art: "blur" }, { eintraege, aktuell: "" });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Alina Schmidt", maId: "a1" });
  });
});
