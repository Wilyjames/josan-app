// ============================================================
//  KRAFTSTOFF, Bloc 4.2 — cahier §7 (25.07)
//
//  « Plusieurs PDF par demande ; OCR multi-tickets et Multitank ;
//    Belegverlust une fois par mois et par personne, enregistrable par le
//    seul Tank-Manager ; avance non remboursée sur Schicht annulée =
//    argent manquant. »
//  (Le blocage sans Schicht confirmée est déjà la porte du Bloc 1.3 :
//  wirk.fuel=false — testé dans bestaetigung/tor.test.js.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository as fuelRepository, FUELREQ_KEY } from "../repository.js";
import { belegverlustErlaubt, ocrSummeAusTexten, stornoKandidaten, belegFehlt, saldoAus } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

/** Un monde minimal : une demande acceptée, l'argent est parti. */
async function mitVorschuss() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", maName: "Anna", status: "ausgezahlt",
      schichtInfo: { baustelle: "Speyer Bf" } }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 80, gesendetAm: "2026-08-01T08:00:00Z" }],
    belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
}

describe("Belegverlust — 1× par mois et par personne, Tank-Manager seul", () => {
  it("le Tank-Manager l'enregistre : la chasse au Beleg s'arrête, tout est tracé", async () => {
    await mitVorschuss();
    const e = await fuelRepository.belegverlustErfassen({ transaktionId: "t1", grund: "Beleg im Regen verloren" }, "Kraftstoff-Manager", "kraftstoff");
    expect(e.monat).toMatch(/^\d{4}-\d{2}$/);
    const S = await sGet(FUELREQ_KEY, {});
    const a = S.anfragen[0];
    expect(a.belegVerlust, "① la demande porte la perte").toBe(true);
    expect(belegFehlt({ ...a, transaktion: S.transaktionen[0], beleg: null }),
      "② plus de badge, plus de Mahnungen").toBe(false);
    const v = await verlaufListe("kraftstoff");
    expect(v[0].aktion).toBe("belegverlust");
    expect(v[0].grund).toBe("Beleg im Regen verloren");
  });

  it("un AUTRE profil est refusé — le Wortlaut dit « le seul Tank-Manager »", async () => {
    await mitVorschuss();
    await expect(fuelRepository.belegverlustErfassen({ transaktionId: "t1", grund: "x" }, "Dispo", "einsatzleiter"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
  });

  it("une DEUXIÈME perte le même mois pour la même personne est refusée", async () => {
    await mitVorschuss();
    await fuelRepository.belegverlustErfassen({ transaktionId: "t1", grund: "Verloren" }, "KM", "kraftstoff");
    const S = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S, transaktionen: [...S.transaktionen,
      { id: "t2", anfrageId: "a1", maId: "m1", betrag: 40 }] });
    await expect(fuelRepository.belegverlustErfassen({ transaktionId: "t2", grund: "Schon wieder" }, "KM", "kraftstoff"))
      // message precis desormais : combien de fois, et sur quelle limite reglee
      .rejects.toThrow(/bereits 1× in .* — Grenze 1\/Monat/);
    const monat = new Date().toISOString().slice(0, 7);
    expect(belegverlustErlaubt([{ maId: "m1", monat }], "m1", monat)).toBe(false);
    expect(belegverlustErlaubt([{ maId: "m1", monat }], "m2", monat), "un autre MA garde son droit").toBe(true);
  });
});

describe("Argent manquant — l'avance d'une Schicht annulée", () => {
  it("la machine LISTE les candidats, l'humain TRANCHE : dette au compte du MA", async () => {
    await mitVorschuss();
    const S0 = await sGet(FUELREQ_KEY, {});
    // La Schicht ne compte plus (storniert au plan) : candidate.
    const kandidaten = stornoKandidaten(S0, () => false);
    expect(kandidaten).toHaveLength(1);
    expect(kandidaten[0]).toMatchObject({ transaktionId: "t1", maId: "m1", betrag: 80 });
    const bw = await fuelRepository.vorschussFehlend({ transaktionId: "t1", grund: "Schicht storniert, Geld nie zurück" }, "KM", "kraftstoff");
    expect(bw.betrag, "① la dette est née — même canal que la Tankbeleg-Differenz").toBe(-80);
    const S = await sGet(FUELREQ_KEY, {});
    expect(saldoAus(S.bewegungen.filter((x) => x.maId === "m1")), "② le compte du MA la porte").toBe(-80);
    expect(stornoKandidaten(S, () => false), "③ plus jamais proposée deux fois").toHaveLength(0);
    expect(await fuelRepository.vorschussFehlend({ transaktionId: "t1", grund: "encore" }, "KM", "kraftstoff"),
      "④ idempotent").toBeNull();
  });

  it("une Schicht qui compte encore n'est JAMAIS candidate", async () => {
    await mitVorschuss();
    expect(stornoKandidaten(await sGet(FUELREQ_KEY, {}), () => true)).toEqual([]);
  });

  it("seul le Tank-Manager tranche, avec motif", async () => {
    await mitVorschuss();
    await expect(fuelRepository.vorschussFehlend({ transaktionId: "t1", grund: "x" }, "GF", "chefin"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
    await expect(fuelRepository.vorschussFehlend({ transaktionId: "t1" }, "KM", "kraftstoff"))
      .rejects.toThrow(/Grund/);
  });
});

describe("Plusieurs PDF par demande — Multitank", () => {
  it("l'OCR multi-tickets additionne, ticket par ticket", () => {
    expect(ocrSummeAusTexten(["Summe 45,20 EUR", "Gesamt 34,80 EUR"])).toBe(80);
    expect(ocrSummeAusTexten(["rien de lisible"]), "aucun montant : null, pas zéro").toBeNull();
  });

  it("un deuxième ticket se NACHREICHT — il n'écrase jamais le premier", async () => {
    await mitVorschuss();
    await fuelRepository.belegEinreichen({ maId: "m1", transaktionId: "t1",
      dateiId: "f1", dateiIds: ["f2"], belegBetrag: 45.2 });
    let b = (await sGet(FUELREQ_KEY, {})).belege[0];
    expect(b.dateien, "① deux PDF dès le dépôt").toEqual(["f1", "f2"]);
    // CORRIGÉ AU n°249 — cette ligne passait `ocrBetrag: 34.8` et attendait un
    // Beleg à 80,00 €, c'est-à-dire un montant qui FAIT FOI construit par la
    // machine. C'était l'implémentation copiée dans son propre banc : le
    // Wortlaut du 17.07 dit l'inverse (« lecture automatique du montant sur la
    // photo, MAIS ça doit être un Vorschlag validé par celui qui s'occupe des
    // carburants ») et chaque écran du module répète « Deine Eingabe zählt ».
    // C'est donc la SAISIE du Mitarbeiter qui s'ajoute ; l'OCR s'archive à côté.
    await fuelRepository.belegErgaenzen({ transaktionId: "t1", dateiId: "f3",
      belegBetrag: 34.8, ocrBetrag: 34.8 }, "Anna");
    b = (await sGet(FUELREQ_KEY, {})).belege[0];
    expect(b.dateien, "② le troisième s'ajoute").toEqual(["f1", "f2", "f3"]);
    expect(b.belegBetrag, "③ le montant grandit avec ce que le Mitarbeiter déclare").toBe(80);
    expect(b.ocrBetrag, "④ et l'OCR reste un Vorschlag, à côté").toBe(34.8);
    const v = await verlaufListe("kraftstoff");
    expect(v[0].aktion).toBe("beleg_ergaenzt");
  });
});
