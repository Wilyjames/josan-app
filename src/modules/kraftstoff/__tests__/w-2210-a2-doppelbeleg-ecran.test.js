// ============================================================
//  ORDRE DE LE PROPRIÉTAIRE, 23.10 04 h 43 (§0 bis, point 7, A2) — LE DOPPELBELEG
//  DÉTECTÉ, SIGNALÉ À L'ÉCRAN DE LA PRÜFUNG.
//
//  « l application doit avoir un systeme pour reconnaitre les doppelbeleg..
//  si un tankbeleg est doppel ca doit signaler » (22.10, 23 h 50).
//
//  MESURE (avant ce banc) : `doppelBefund`/`doppelBelege`/`doppelSignal`
//  (doppelbeleg.js) jugent déjà DEUX Belege donnés — mais rien dans
//  src/modules/kraftstoff/ ne les appelle : aucun écran ne les présente
//  l'un à l'autre. `LeitstandBelege.jsx` (la Prüfung) ne voit qu'UN Beleg
//  à la fois ; il manque le geste qui rassemble « les AUTRES Belege RÉELS
//  de ce Mitarbeiter/de la maison » pour ce Beleg-ci.
//
//  CE BANC teste cette collecte — `doppelbelegSignale`, pas encore écrite —
//  qui doit être ROUGE avant le correctif.
// ============================================================
import { describe, it, expect } from "vitest";
import { doppelbelegSignale } from "../logic.js";

const beleg = (id, extra = {}) => ({ id, dateien: [], ocrTickets: [], ...extra });

describe("A2 — le Doppelbeleg se signale à l'écran de la Prüfung", () => {
  it("un vrai doublon (même ticket, même station) chez un AUTRE Beleg est signalé", () => {
    const ciblé = beleg("b1", { ocrTickets: [{ ticketNr: "4711", station: "Shell Speyer" }] });
    const autre = beleg("b2", { ocrTickets: [{ ticketNr: "4711", station: "Shell Speyer" }] });
    const anfragen = [{ beleg: ciblé }, { beleg: autre }];
    const sig = doppelbelegSignale(ciblé, anfragen);
    expect(sig.length).toBe(1);
    expect(sig[0].rang).toBe("ticket");
    expect(sig[0].andere.id).toBe("b2");
  });

  it("le Beleg ne se compare jamais à lui-même (même id présent deux fois dans anfragen)", () => {
    const ciblé = beleg("b1", { ocrTickets: [{ ticketNr: "4711", station: "Shell Speyer" }] });
    const anfragen = [{ beleg: ciblé }, { beleg: ciblé }];
    const sig = doppelbelegSignale(ciblé, anfragen);
    expect(sig.length).toBe(0);
  });

  it("aucun Beleg : rien à signaler (anfragen vide ou tout 'fehlt')", () => {
    const ciblé = beleg("b1", { ocrTickets: [{ ticketNr: "4711", station: "Shell Speyer" }] });
    expect(doppelbelegSignale(ciblé, [])).toEqual([]);
    expect(doppelbelegSignale(ciblé, [{ beleg: null }, { maId: "x" }])).toEqual([]);
  });

  it("deux Belege sans aucun champ commun ne sont jamais signalés (zéro faux positif)", () => {
    const ciblé = beleg("b1", { ocrTickets: [{ ticketNr: "1111", station: "Aral Landau" }] });
    const autre = beleg("b2", { ocrTickets: [{ ticketNr: "2222", station: "Esso Mainz" }] });
    const sig = doppelbelegSignale(ciblé, [{ beleg: ciblé }, { beleg: autre }]);
    expect(sig).toEqual([]);
  });

  it("les plus sûrs d'abord : un signal 'ticket' (certain) passe avant un 'aehnlich' (à vérifier)", () => {
    const ciblé = beleg("b1", { maId: "ma1",
      ocrTickets: [{ ticketNr: "9999", station: "Shell Speyer", datum: "2026-11-04", betrag: 62.4 }] });
    const ressemble = beleg("b2", { maId: "ma1",
      ocrTickets: [{ datum: "2026-11-04", betrag: 62.4 }] });
    const certain = beleg("b3",
      { ocrTickets: [{ ticketNr: "9999", station: "Shell Speyer" }] });
    const sig = doppelbelegSignale(ciblé, [{ beleg: ciblé }, { beleg: ressemble }, { beleg: certain }]);
    expect(sig.map((s) => s.rang)).toEqual(["ticket", "aehnlich"]);
  });
});
