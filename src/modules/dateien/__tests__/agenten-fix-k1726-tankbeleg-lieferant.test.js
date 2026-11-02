// ============================================================
//  PREUVE DE RÉPARATION · 03.09.2026 (soir) · K-1726 (R15, frontière
//  kraftstoff → datencenter → dateien).
//
//  LE CONSTAT (18 h 30, KONSTATE.jsonl), mesuré par le banc
//  `messung-k1726-tankbeleg-sans-lieferant.test.js` : « le TANKBELEG franchit
//  la porte SANS partie ». Conséquence : le Beleg Shell R-1 à 62,40 €
//  photographié puis scanné le même jour sous deux noms restait invisible au
//  niveau ③ des doublons (`dubletten`, dateien/qualitaet.js l.103 : partie +
//  montant + jour).
//
//  LA RÉPARATION, en trois points, tous sur des portes RÉELLES :
//   · kraftstoff/repository.js#tankbelegDirektAnlegen accepte et garde
//     `tankstelle` (saisie du Postfach) ;
//   · kraftstoff/repository.js#belegEinreichen garde `tankstelle`, et à
//     défaut de saisie retient la PREMIÈRE station déjà lue par l'OCR
//     (`ocrTickets[].station`, Bloc 16) — elle existait, on la jetait ;
//   · datencenter/logic.js#sammleDokumente passe ce champ en `lieferant`.
//
//  CE BANC NE MOCKE RIEN : il dépose par la porte du magasin
//  (`kraftstoffRepository`, MEM/DEMO), relit le sidecar `state:fuelreq` tel
//  qu'il est écrit, et le fait traverser `sammleDokumente` puis `dubletten`.
//  Le cas ③ garde l'ANCIEN Beleg (sans station) comme témoin : la réparation
//  n'invente aucune partie, elle transporte celle qui est saisie ou lue.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { sammleDokumente } from "../../datencenter/logic.js";
import { dubletten, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";

/** Même projection que l'écran (DokumentPruefung.jsx), reprise telle quelle du
 *  banc de mesure — la porte RÉELLE entre `sammleDokumente` et `dubletten`. */
const wieDerBildschirm = (dokumente) => dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
}));

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K-1726 · le Tankbeleg porte enfin sa partie", () => {
  it("① le Beleg Shell R-1 à 62,40 € photographié PUIS scanné (deux fichiers, même jour) se rapproche au niveau ③", async () => {
    // La MÊME pièce, déposée deux fois par la VRAIE porte du Postfach : la
    // photo prise sur place, puis le scan rentré au bureau le même jour.
    await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-shell-foto", belegBetrag: 62.40, akteur: "Anna",
      note: "Foto vor Ort", tankstelle: "Shell R-1" });
    await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-shell-scan", belegBetrag: 62.40, akteur: "Büro",
      note: "Scan", tankstelle: "Shell R-1" });

    // Le magasin porte la station — c'est le champ qui n'existait nulle part.
    const fuelreq = await sGet(FUELREQ_KEY, {});
    expect(fuelreq.belege.map((b) => b.tankstelle)).toEqual(["Shell R-1", "Shell R-1"]);

    const dokumente = sammleDokumente({ fuelreq });
    expect(dokumente).toHaveLength(2);
    expect(new Set(dokumente.map((d) => d.dateiId)).size, "deux fichiers distincts").toBe(2);
    for (const d of dokumente)
      expect(d.lieferant, `${d.id} : la station traverse la porte du Datencenter`).toBe("Shell R-1");

    const g = dubletten(wieDerBildschirm(dokumente));
    expect(g, "K-1726 réparé : le doublon économique du Tankbeleg est vu").toHaveLength(1);
    expect(g[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].betragCt).toBe(6240);
    expect(g[0].dateien).toHaveLength(2);
  });

  it("② la station lue par l'OCR (Bloc 16) n'est plus jetée au dépôt du MA", async () => {
    // Une transaction genehmigt, telle que le magasin la porte, puis le dépôt
    // du Beleg par la porte réelle `belegEinreichen` — l'OCR a lu la station,
    // le MA n'a rien saisi.
    await sSet(FUELREQ_KEY, { anfragen: [{ id: "a1", status: "genehmigt" }],
      transaktionen: [{ id: "tx1", anfrageId: "a1", maId: "ma-1", betrag: 70 }],
      belege: [], bewegungen: [], konten: {}, chats: [],
      rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });

    await kraftstoffRepository.belegEinreichen({ maId: "ma-1", transaktionId: "tx1",
      dateiId: "f-ocr", belegBetrag: 62.40,
      ocrBetrag: 62.40, ocrTickets: [{ station: "Shell R-1", menge: 42 }] });

    const fuelreq = await sGet(FUELREQ_KEY, {});
    const beleg = fuelreq.belege.find((b) => b.transaktionId === "tx1");
    expect(beleg.tankstelle, "la première station lue par l'OCR est gardée").toBe("Shell R-1");
    const dok = sammleDokumente({ fuelreq }).find((d) => d.id === "tb:" + beleg.id);
    expect(dok.lieferant).toBe("Shell R-1");
  });

  it("③ un Beleg d'AVANT ce tick (sans station) ne se voit inventer aucune partie", () => {
    // Exactement l'entrée du banc de mesure : le sidecar tel qu'il était écrit
    // hier. La réparation transporte une partie, elle n'en fabrique pas.
    const dokumente = sammleDokumente({ fuelreq: { belege: [
      { id: "tb-alt-1", dateiId: "f-alt-1", fname: "IMG.jpg",
        belegBetrag: 62.40, createdAt: "2027-08-10T08:15:00.000Z", erfasstVon: "Anna" },
      { id: "tb-alt-2", dateiId: "f-alt-2", fname: "Scan.pdf",
        belegBetrag: 62.40, createdAt: "2027-08-10T17:00:00.000Z", erfasstVon: "Büro" },
    ] } });
    for (const d of dokumente) expect(d.lieferant).toBe("");
    expect(dubletten(wieDerBildschirm(dokumente)),
      "aucune partie captée hier : le niveau ③ reste muet, sans faux rapprochement").toHaveLength(0);
  });
});
