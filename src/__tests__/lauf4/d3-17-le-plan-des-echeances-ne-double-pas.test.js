// ============================================================
//  LAUF 4 · LOT D3 · LA CANDIDATE D'ARGENT QUE D-IDEM M'A RENDUE :
//  `unterkunftZahlungRepository.planErzeugen` — ET ELLE EST SAINE.
//
//  D'OÙ ELLE VIENT. D-IDEM me l'a passée **avec son doute et pas avec un
//  verdict** (« ce n'est pas mon fichier et je n'y touche pas ») : la porte
//  écrit un `betragSoll` par mois, et le patron qui a coûté vingt-cinq portes
//  aujourd'hui est `const alt = x.id && find(x.id)` — une garde armée par
//  l'ID, donc INERTE à la création. Trois de ces vingt-cinq doublaient de
//  l'argent (`versicherungSpeichern` 480 → 960 €, `schulungSpeichern` 350 →
//  700 €, `psaArtikelSpeichern` 20 → 40 casques).
//
//  CE QUE LA LECTURE DONNE, et ce banc le MESURE au lieu de le croire :
//  `planen` (`unterkunft/repository.js:1476`) ne s'arme pas sur un id reçu —
//  elle le FABRIQUE depuis la clef naturelle, `uz:<vertragId>:<monat>`, puis
//  rend l'existante AVANT d'écrire (« anti-doublon : l'existante fait foi »,
//  l.1480). La garde n'est donc pas inerte à la création : la création EST ce
//  qu'elle reconnaît. Le repli `rid()` ne vaut que si `vertragId` ou `monat`
//  manque, et `planErzeugen` passe toujours les deux (l.1515-1516).
//
//  ET LE TÉMOIN CONTRAIRE QUE D-IDEM EXIGE — celui de ses vingt-trois bancs :
//  AVEC une clef présente, rien ne double ; et ce banc vérifie aussi que le
//  légitime passe encore (un mois de PLUS crée bien son échéance), pour qu'un
//  futur « mettons une garde partout » ne passe pas vert en cassant le cas
//  vrai.
//
//  ET LA QUESTION QUE LA COORDINATION A AJOUTÉE — « pas seulement quel montant
//  double, mais QUI LIT CE MONTANT ENSUITE » : `betragSoll` est lu par
//  `erfassen` (les paiements S'AJOUTENT : acompte → Teilbezahlt, solde →
//  Bezahlt) et par le statut de l'échéance. Une échéance en double réclamerait
//  donc deux fois le même loyer. Clause ④ : la somme des `betragSoll` du
//  contrat ne bouge pas au rejeu.
//
//  À blanc : MEM, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository,
  UNTERKUNFT_ZAHLUNG_KEY } = await import("../../modules/unterkunft/repository.js");

const WER = "Rita Falk";
beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

/** Un contrat de trois mois, et son plan jusqu'au troisième. */
async function contrat() {
  const haus = await unterkunftRepository.anlegen({ name: "D3 Plan Probe",
    adresse: "Rosenstraße 2", plaetze: 2, kostenMonat: 900, betten: ["B1", "B2"] }, WER);
  const v = await unterkunftVertragRepository.anlegen({ unterkunftId: haus.id,
    von: "2027-01-01", bis: "2027-03-31", betrag: 800, nebenkosten: 100 }, WER);
  return { haus, v };
}
const plan = async (vertragId) => (await unterkunftZahlungRepository.liste())
  .filter((z) => z.vertragId === vertragId);
const somme = (zs) => zs.reduce((n, z) => n + (+z.betragSoll || 0), 0);

describe("① la clef est NATURELLE, pas un id reçu — donc la garde mord à la création", () => {
  it("chaque échéance porte l'id `uz:<vertragId>:<monat>`", async () => {
    const { v } = await contrat();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER);
    const zs = await plan(v.id);
    expect(zs.length, "trois mois").toBe(3);
    expect(zs.map((z) => z.id).sort())
      .toEqual([`uz:${v.id}:2027-01`, `uz:${v.id}:2027-02`, `uz:${v.id}:2027-03`]);
  });
});

describe("② LE REJEU : rien ne double, et l'argent ne bouge pas", () => {
  it("deux `planErzeugen` de suite laissent trois échéances et la même somme", async () => {
    const { v } = await contrat();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER);
    const avant = await plan(v.id);
    expect(avant.length).toBe(3);
    expect(somme(avant), "3 × 900 €").toBe(2700);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER);
    const apres = await plan(v.id);
    expect(apres.length, "toujours trois").toBe(3);
    expect(somme(apres), "et le même argent").toBe(2700);
    // et ce sont les MÊMES lignes, pas des neuves aux mêmes chiffres
    expect(apres.map((z) => z.ts).sort()).toEqual(avant.map((z) => z.ts).sort());
  });

  it("DEUX APPELS EN VOL (le double clic réel) ne font pas six échéances", async () => {
    const { v } = await contrat();
    await Promise.all([
      unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER),
      unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER),
    ]);
    const zs = await plan(v.id);
    expect(zs.length, "trois, pas six").toBe(3);
    expect(somme(zs), "2 700 € et pas 5 400 €").toBe(2700);
    const ids = zs.map((z) => z.id);
    expect(new Set(ids).size, "aucun id en double").toBe(ids.length);
  });
});

describe("③ TÉMOIN CONTRAIRE : le légitime passe encore", () => {
  it("un mois de PLUS crée bien son échéance — la garde ne gèle pas le plan", async () => {
    const { v } = await contrat();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-02", WER);
    expect((await plan(v.id)).length, "deux mois d'abord").toBe(2);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-03", WER);
    const zs = await plan(v.id);
    expect(zs.length, "le troisième mois est planté").toBe(3);
    expect(somme(zs)).toBe(2700);
  });

  it("et un AUTRE contrat n'est pas confondu avec le premier", async () => {
    const { haus, v } = await contrat();
    const v2 = await unterkunftVertragRepository.anlegen({ unterkunftId: haus.id,
      von: "2027-01-01", bis: "2027-01-31", betrag: 500, nebenkosten: 0 }, WER);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-01", WER);
    await unterkunftZahlungRepository.planErzeugen(v2.id, "2027-01", WER);
    expect((await plan(v.id)).length).toBe(1);
    expect((await plan(v2.id)).length, "le second contrat a son échéance à lui").toBe(1);
    expect(somme(await plan(v2.id)), "500 €, le sien").toBe(500);
  });
});

describe("④ QUI LIT CE MONTANT ENSUITE — la question de la coordination", () => {
  it("encaisser sur le plan rejoué solde UNE fois, pas deux", async () => {
    const { v } = await contrat();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-01", WER);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-01", WER);
    const zs = await plan(v.id);
    expect(zs.length, "une seule échéance de janvier").toBe(1);
    await unterkunftZahlungRepository.erfassen(zs[0].id, { betrag: 900, bezahltAm: "2027-01-05" }, WER);
    const apres = (await plan(v.id))[0];
    expect(+apres.betragIst, "payé une fois").toBe(900);
    expect(+apres.betragSoll, "dû une fois").toBe(900);
    // et le magasin ne porte qu'UNE ligne pour ce mois
    const brut = (await S.sGet(UNTERKUNFT_ZAHLUNG_KEY, null)) || {};
    expect((brut.zahlungen || []).filter((z) => z.monat === "2027-01" && z.vertragId === v.id).length).toBe(1);
  });
});
