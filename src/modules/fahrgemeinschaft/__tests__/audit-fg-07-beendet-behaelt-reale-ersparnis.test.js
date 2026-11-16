// ============================================================
//  27.10.2026 · audit FG n°7 — LA FG DURCHGEFÜHRT PUIS « BEENDET »
//  PERDAIT SON ÉCONOMIE RÉELLE.
//
//  Scénario : Anton a conduit Bruno le 10.08 (40 km évités), l'équipage est
//  marqué « durchgeführt », puis clos « Beendet » une fois la Schicht passée
//  — c'est le sens même du statut (Konzept §11 : « Beendet = Schicht/période
//  terminée »). Sur release/2, `fgStatistik` ne comptait que les
//  « Bestätigt » : l'économie réelle (§15) s'effaçait au moment même où le
//  trajet était terminé.
//
//  Attendu : un « Beendet » avec `durchgefuehrt:true` compte dans l'estimé et
//  dans le réel. Un « Beendet » sans trajet (dissous par un Storno) ne
//  compte toujours rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { fgStatistik } from "../logic.js";

const FG = (o = {}) => ({ id: "fg1", datum: "2026-08-10", baustelle: "Frankfurt West", plaetze: 4,
  fahrer: { name: "Anton" }, mitfahrer: [{ name: "Bruno" }],
  kmErsparnis: 40, liter: 3.4, betrag: 6.12, ...o });

describe("27.10.2026 · n°7 — « Beendet » + durchgeführt garde son économie", () => {
  it("compte au réel et à l'estimé", () => {
    const st = fgStatistik([FG({ status: "Beendet", durchgefuehrt: true })], []);
    expect(st.beendet).toBe(1);
    expect(st.bestaetigtReal).toEqual({ km: 40, liter: 3.4, betrag: 6.12 });
    expect(st.geschaetzt).toEqual({ km: 40, liter: 3.4, betrag: 6.12 });
  });
  it("un « Beendet » sans trajet ne compte rien", () => {
    const st = fgStatistik([FG({ status: "Beendet", durchgefuehrt: false })], []);
    expect(st.bestaetigtReal).toEqual({ km: 0, liter: 0, betrag: 0 });
    expect(st.geschaetzt).toEqual({ km: 0, liter: 0, betrag: 0 });
  });
});
