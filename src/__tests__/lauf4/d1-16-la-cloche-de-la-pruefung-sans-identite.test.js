// ============================================================
//  LAUF 4 · D1 — LA DETTE QUE MA PROPRE CORRECTION A CRÉÉE, ET QUI EST À MOI.
//
//  LE COMPTEUR DU WORTLAUT 477 NE DOIT QUE BAISSER. Son banc
//  (`src/lib/__tests__/wortlaut-477-notifikationen.test.js` ③) compte les
//  émissions SANS clé stable : « les émissions sans clé restantes sont des
//  événements ponctuels, soldés par la lecture ou la quittance. Le nombre ne
//  doit que baisser. » Plafond : 64.
//
//  MESURÉ, par l'inventaire du 477 rejoué sur les deux arbres :
//    socle `12d5b06e7` : 313 cloches, 64 sans clé.
//    ma branche        : 315 cloches, 65 sans clé — et l'écart est ENTIER
//                        dans `src/modules/kraftstoff/repository.js` (8 → 9).
//
//  C'EST MA CORRECTION D-AVIS-QUI-NE-PART-PAS (`d1-04`) qui l'a créée : pour
//  que la BONNE NOUVELLE cesse d'être muette, j'ai coupé la cloche de la
//  Prüfung en DEUX — `tankbeleg_korrektur` quand le compte bouge,
//  `tankbeleg_geprueft` quand il ne bouge pas. La seconde est née SANS clé.
//  Le plafond du 477 est une GARDE : on ne la relève pas, on paie la dette.
//
//  ET LA CLÉ N'EST PAS UN CONFORT : le commentaire que j'ai écrit moi-même
//  au-dessus de ces deux cloches dit « DEUX AVIS DISTINCTS, JAMAIS DEUX À LA
//  FOIS ». Sans identité, rien ne le TIENT : il suffit qu'une Prüfung soit
//  rejouée avec un autre montant pour que l'homme porte les deux avis
//  contradictoires à la fois. AVEC une identité commune, `sende` fait
//  exactement ce que la phrase promet : même clé + même contenu → l'avis
//  d'origine, avec sa date de naissance ; même clé + contenu neuf → la ligne
//  est REMPLACÉE. La règle devient mécanique au lieu d'être une intention.
//
//  Harness : celui de `d1-04`, les portes réelles de bout en bout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const MA = { id: "P-D1-16", name: "Fiktiv Tankfahrer" };
const CHEF = "Kraftstoff-Manager";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Kraftstoff", drole: "kraftstoff" });
  _readFromFuerBank({ "kraftstoff:pruefung_glocke_immer": "ein" });   // KS-11 : la cloche sans correction est derrière cet interrupteur (STANDARD AUS)
});

const S = async () => MEM[FUELREQ_KEY];
const glocke = () => notificationsRepository.list({ art: "ma", id: MA.id });
const pruefAvis = async () =>
  (await glocke()).filter((m) => m.typ === "tankbeleg_geprueft" || m.typ === "tankbeleg_korrektur");

const ANFRAGE = {
  maId: MA.id, name: MA.name, maName: MA.name,
  besonderheit: true, besonderheitGrund: "Sonderfahrt Speyer",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  kmBerechnet: 42.4, betragVorschlag: 61.63,
  fahrzeugId: "DA-AB 1100",
};

async function jusquAuBeleg({ verse, beleg }) {
  const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
  const tx = await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: verse, notiz: "ok", bearbeiter: CHEF });
  await kraftstoffRepository.belegEinreichen({
    maId: MA.id, transaktionId: tx.transaktionId, dateiId: "d-16",
    belegBetrag: beleg, ocrBetrag: beleg });
  const bel = (await S()).belege.find((b) => b.transaktionId === tx.transaktionId);
  expect(bel, "le ticket déposé").toBeTruthy();
  return { anfrageId: a.id, beleg: bel };
}

describe("① la cloche de la Prüfung porte une clé stable, dans les deux branches", () => {
  it("sans correction : UN avis, et il porte la clé de la pièce", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });

    const avis = await pruefAvis();
    expect(avis).toHaveLength(1);
    expect(avis[0].typ).toBe("tankbeleg_geprueft");
    expect(avis[0].id).toBe("tankbeleg-pruefung:" + beleg.id);
  });

  it("avec correction : UN avis, MÊME clé — c'est le même fait, pas un second", async () => {
    // `delta` = ce que la Prüfung change à la retenue DÉJÀ comptée au dépôt
    // (`verbucht`), pas l'écart au ticket : confirmer le ticket à 48,90 €
    // laisse delta = 0. Pour que le compte bouge, la Prüfung doit retenir un
    // AUTRE montant — mesuré, et c'est ma quatrième erreur de mesure de la
    // nuit attrapée par mes propres témoins.
    const { beleg } = await jusquAuBeleg({ verse: 55, beleg: 48.9 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 45, bearbeiter: CHEF });

    const avis = await pruefAvis();
    expect(avis).toHaveLength(1);
    expect(avis[0].typ).toBe("tankbeleg_korrektur");
    expect(avis[0].id).toBe("tankbeleg-pruefung:" + beleg.id);
  });
});

describe("② « DEUX AVIS DISTINCTS, JAMAIS DEUX À LA FOIS » — maintenant mécanique", () => {
  it("la Prüfung rejouée à l'identique ne pose pas un second avis", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    const premier = (await pruefAvis())[0];

    // Rejouée : la porte peut refuser (son ticket est déjà `geprueft`), et
    // c'est très bien — ce que ce banc interdit, c'est un SECOND avis.
    try {
      await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    } catch { /* un refus est une réponse acceptable : rien ne doit sonner */ }

    const avis = await pruefAvis();
    expect(avis).toHaveLength(1);
    expect(avis[0].id).toBe(premier.id);
    // Même clé + même contenu : l'avis d'ORIGINE, avec sa date de naissance.
    expect(avis[0].erstelltAm || avis[0].createdAt || avis[0].am)
      .toBe(premier.erstelltAm || premier.createdAt || premier.am);
  });
});

describe("③ et le texte de chaque branche ne mentionne que ce qui est vrai", () => {
  it("sans correction, l'avis ne parle PAS d'un ajustement de compte", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 50, beleg: 50 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 50, bearbeiter: CHEF });
    const [avis] = await pruefAvis();
    expect(`${avis.titel} ${avis.text}`).toContain("keine Korrektur");
    expect(`${avis.titel} ${avis.text}`).not.toContain("angepasst");
  });

  it("avec correction, l'avis dit le montant ET l'ajustement", async () => {
    const { beleg } = await jusquAuBeleg({ verse: 55, beleg: 48.9 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 45, bearbeiter: CHEF });
    const [avis] = await pruefAvis();
    expect(`${avis.titel} ${avis.text}`).toContain("angepasst");
  });
});
