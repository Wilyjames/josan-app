// ============================================================
//  15.10.2026 · LOT D3 — DEUX CLICS NE SONT PAS DEUX LITS, NI DEUX LOYERS.
//  Les SIX cellules `unterkunft` de ma prise ③, à leur cause.
//
//  CE QUI EST MESURÉ (`FAKTEN-K4/prise3-durcissements.d3.json`, tête
//  `3bfbb78ce`), et c'est la recette qui EXIGE ces deux contrôles sur ces
//  deux portes (`kontrollen: ["GOOD ACTOR","DOUBLE CLICK","IDEMPOTENCE",
//  "AUDIT"]`, drehbuch du 28.11 et du 11.12) :
//
//    unterkunftRepository.belegen         DOUBLE CLICK FAIL · IDEMPOTENCE FAIL
//      « <meldungen> : 488 → 490 avis ; …belegungen : [1 entrée] → [2] »
//    unterkunftRepository.zahlungErfassen DOUBLE CLICK FAIL · IDEMPOTENCE FAIL
//      « …zahlungen : [1 ligne] → [2] »  (deux fois : 28.11 et 11.12)
//
//  LA FORME DU REMÈDE N'EST PAS DE MOI : ELLE EST DANS CE FICHIER, À
//  TRENTE LIGNES DE LÀ. `anlegen` (Gate Sweep ⑦, 17.09.2026) : « LA MEME
//  MAISON N'EST PAS DEUX MAISONS. Un second envoi du formulaire (reseau lent,
//  double clic) ouvrait une seconde fiche au meme nom et a la meme adresse
//  […] On rend celle qui existe deja. » Une CLEF NATURELLE, l'anti-doublon
//  avant l'écriture, et la porte rend l'existante. Je ne pose donc pas une
//  forme neuve : j'applique à deux sœurs ce que leur aînée tient déjà.
//
//  ET UN BÉNÉFICE QUI N'EST PAS UN HASARD : l'avis « Bett doppelt belegt »
//  porte déjà un id déterministe (règle 19) — mais construit sur `b.id`, qui
//  était tiré au hasard. Une entrée identifiée rend donc l'avis stable par la
//  même pierre : c'est pourquoi le compte des avis cesse de monter, et ce
//  n'est pas une seconde correction.
//
//  CE QUE JE DÉCLARE PLUTÔT QUE DE LE TAIRE : deux paiements STRICTEMENT
//  identiques (même mois, même montant, même jour, même note) deviennent un
//  seul. Dans le monde de la recette cela n'arrive pas — son second paiement
//  du même mois est « Rest, 100 » quand le premier est « Anzahlung November,
//  350 », et la clause ⑤ le joue. Et si un jour un tel doublon devait être un
//  ACTE VRAI, la maison a déjà sa place pour le dire, et ce n'est pas la
//  porte : le code `D3`/`D5` de la colonne du contrôle —
//  « un second clic est une seconde sortie réelle, qui doit sa ligne »
//  (`scripts/v10/lauf4/banc/pruefer.mjs:529`). Une porte ne décide pas ce
//  qu'un geste SIGNIFIE ; le registre le dit.
//
//  À blanc : MEM, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const QUI = "VT2609 Unterkunft · Rita Falk";
let U = null;

async function maison() {
  const S = (await sGet(UNTERKUNFT_KEY, null)) || {};
  return (S.unterkuenfte || []).find((x) => x && x.id === U.id) || null;
}
async function avis() { return (await notificationsRepository.list()).length; }
async function spuren(aktion) {
  return (await verlaufListe("unterkunft")).filter((e) => e.aktion === aktion).length;
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  U = await unterkunftRepository.anlegen({ name: "D3-20 Haus", adresse: "Teststr. 1",
    plaetze: 4, kostenMonat: 700, betten: ["B1", "B2"] }, QUI);
});

const SEJOUR = { maId: "m-d3-20", name: "Léa Martin", von: "2026-11-28", bis: "2026-12-09", bett: "B1" };
const LOYER = { monat: "2026-11", betrag: 350, bezahltAm: "2026-11-28", notiz: "Anzahlung November" };

describe("D3 · `belegen` — deux clics ne sont pas deux lits", () => {
  it("① le monde de départ est celui que je crois", async () => {
    const u = await maison();
    expect(u && (u.belegungen || []).length).toBe(0);
    expect(u.betten).toEqual(["B1", "B2"]);
  });

  it("② DEUX APPELS SÉQUENTIELS NE POSENT QU'UNE OCCUPATION", async () => {
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    expect((await maison()).belegungen.length).toBe(1);
    const avantAvis = await avis();
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    expect((await maison()).belegungen.length,
      "le même séjour, saisi deux fois, est UN séjour").toBe(1);
    expect(await avis(),
      "et l'avis « Bett doppelt belegt » ne part pas contre soi-même").toBe(avantAvis);
  });

  it("③ DEUX CLICS EN VOL NON PLUS", async () => {
    await Promise.all([
      unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI),
      unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI),
    ]);
    expect((await maison()).belegungen.length).toBe(1);
    expect(await spuren("bett_doppelt_belegt"),
      "un lit n'est pas en conflit avec lui-même").toBe(0);
  });

  it("④ ET LE LÉGITIME PASSE ENCORE — quatre séjours que rien ne confond", async () => {
    await unterkunftRepository.belegen(U.id, { ...SEJOUR }, QUI);
    // un AUTRE homme, le même lit, les mêmes nuits : c'est le conflit que la
    // règle 15 SIGNALE sans bloquer. Il doit rester DEUX occupations.
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, maId: "m-autre", name: "Jon Fosse" }, QUI);
    // le même homme, le même lit, une AUTRE arrivée
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, von: "2026-12-10", bis: "" }, QUI);
    // le même homme, les mêmes nuits, un AUTRE lit
    await unterkunftRepository.belegen(U.id, { ...SEJOUR, bett: "B2" }, QUI);
    expect((await maison()).belegungen.length, "quatre séjours distincts").toBe(4);
    expect(await spuren("bett_doppelt_belegt"),
      "et le conflit de règle 15 est TOUJOURS signalé").toBeGreaterThan(0);
  });
});

describe("D3 · `zahlungErfassen` — deux clics ne sont pas deux loyers", () => {
  it("⑤ DEUX FOIS LE MÊME ENCAISSEMENT EST UN ENCAISSEMENT — "
    + "et le second paiement du même mois reste un second paiement", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    expect((await maison()).zahlungen.length).toBe(1);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    expect((await maison()).zahlungen.length, "le même loyer, deux fois, est UN loyer").toBe(1);
    // LE MONDE DE LA RECETTE, joué tel quel (drehbuch 2026-11-28) : le SOLDE
    // du même mois, 100 € sous le nom « Rest ». Il doit passer.
    await unterkunftRepository.zahlungErfassen(U.id,
      { monat: "2026-11", betrag: 100, bezahltAm: "2026-11-28", notiz: "Rest" }, QUI);
    expect((await maison()).zahlungen.length, "deux paiements du même mois sont deux").toBe(2);
    expect((await maison()).zahlungen.reduce((s, z) => s + z.betrag, 0),
      "et l'argent encaissé est exactement 450 €, ni 350 ni 800").toBe(450);
  });

  it("⑥ DEUX CLICS EN VOL N'ENCAISSENT QU'UNE FOIS", async () => {
    await Promise.all([
      unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI),
      unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI),
    ]);
    const u = await maison();
    expect(u.zahlungen.length).toBe(1);
    expect(u.zahlungen[0].betrag).toBe(350);
  });

  it("⑦ ET TROIS AUTRES DIFFÉRENCES RESTENT TROIS PAIEMENTS — un montant, "
    + "un jour, une note", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, betrag: 351 }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, bezahltAm: "2026-11-29" }, QUI);
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER, notiz: "zweite Rate" }, QUI);
    expect((await maison()).zahlungen.length).toBe(4);
  });

  it("⑧ une écriture reconnue n'écrit pas de seconde ligne au Verlauf", async () => {
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    const avant = await spuren("zahlung_erfasst");
    await unterkunftRepository.zahlungErfassen(U.id, { ...LOYER }, QUI);
    expect(await spuren("zahlung_erfasst"),
      "la règle 19 : une ré-émission identique rend l'entrée d'origine").toBe(avant);
  });
});
