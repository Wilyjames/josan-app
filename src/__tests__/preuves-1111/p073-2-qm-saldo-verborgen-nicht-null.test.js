// ROUGE VOULU : pour le QM, le serveur retire `betrag` des bewegungen d'autrui (spec state:fuelreq, 20261027040770) ; le client le lit comme 0 → « Saldo 0,00 € » (vert) et la Belegdifferenz « ausgeglichen » alors qu'elle est OFFEN — à verdir par la correction dans src/modules/kraftstoff/logic.js (saldenListe, belegdifferenzFaelle)
// Parcours 073 (QM · Kraftstoff), 11.11.2026, en local : Beleg 41,37 € pour 42,50 € envoyés → bewegung −1,13 €.
//   Kraftstoff-Manager : Saldo −1,13 € · Rückzahlungen « BELEGDIFFERENZEN (1) … offen ».
//   QM               : Saldo 0,00 € · Verlauf « Tankbeleg-Differenz 0,00 € » · « (0 offen · 1 ausgeglichen) … ausgeglichen ».
// Un chiffre FAUX, pas un chiffre caché. Cause : logic.js:618 `saldoAus` fait `+b.betrag || 0` ; saldenListe (l.997) et
// kontoSchuld (l.1880, lu par belegdifferenzFaelle l.1914) en héritent.
import { describe, it, expect } from "vitest";
import { saldenListe, belegdifferenzFaelle } from "../../modules/kraftstoff/logic.js";

// Ce que le QM reçoit réellement (lecture app_state_eigen_viele_lesen en compte qm, monde de banc) : `betrag` absent.
const beleg = { id: "b1", status: "eingereicht", belegBetrag: 41.37, betragGesendet: 42.5, betragAusgezahlt: 42.5, verbuchtDifferenz: -1.13, transaktionId: "t1" };
const anfragen = [{ id: "a1", maId: "bank-ma-1", name: "Bank Person 001", status: "angenommen", beleg }];
const maskiert = [{ id: "m1", maId: "bank-ma-1", grund: "tankbeleg_differenz", refId: "b1", createdAt: "2026-11-10T23:09:15.931Z" }];
const voll = [{ ...maskiert[0], betrag: -1.13 }];

describe("parcours 073 · QM · Kraftstoff-Konto masqué ≠ Konto à zéro", () => {
  it("témoin (données complètes) : −1,13 € et « offen »", () => {
    expect(saldenListe({ anfragen, bewegungen: voll })[0].saldo).toBe(-1.13);
    expect(belegdifferenzFaelle({ anfragen, bewegungen: voll })[0].status).toBe("offen");
  });
  it("montant masqué : le solde n'est PAS 0 (inconnu → null)", () => {
    expect(saldenListe({ anfragen, bewegungen: maskiert })[0].saldo).toBeNull();
  });
  it("montant masqué : la Belegdifferenz n'est PAS déclarée « ausgeglichen »", () => {
    expect(belegdifferenzFaelle({ anfragen, bewegungen: maskiert })[0].status).not.toBe("ausgeglichen");
  });
});
