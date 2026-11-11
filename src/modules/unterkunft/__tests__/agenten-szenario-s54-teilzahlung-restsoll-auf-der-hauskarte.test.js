// ============================================================
//  S54 · « TEILZAHLUNG, RESTSOLL UND DAS JE KOPF OHNE NENNER » —
//  LA SECONDE BOÎTE D'ENCAISSEMENT N'AVAIT PAS APPRIS LA RÈGLE.
//
//  CE QUI L'A FAIT NAÎTRE. Le scénario S54 pose deux cellules d'argent :
//  « le second formulaire propose le RESTE, 700,00 €, jamais le Soll
//  entier de 1 600,00 € », et sa signature d'échec mot pour mot : « le
//  second formulaire repropose 1 600,00 € ». Le 02.09 (dossier R13) cette
//  règle a été posée sur la boîte des VERTRÄGE — `zahlungVorgabe`, le
//  reste d'une échéance, verrouillé par
//  `agenten-r13-teilzahlung-repropose-das-ganze-soll`.
//
//  CE QUI EST MESURÉ ICI. La MÊME boîte existe sur la carte de la maison
//  (`UnterkunftHaeuser`, bouton « 💶 Zahlung erfassen ») et elle n'avait
//  jamais appris la règle. Deux défauts, tous deux d'argent :
//
//   ① elle proposait `u.kostenMonat` — le loyer ENTIER, quoi qu'on ait
//      déjà versé sur le mois. 900,00 € encaissés sur 1 600,00 € et la
//      boîte suivante reproposait 1 600,00 € : 2 500,00 € pour un loyer
//      de 1 600,00 €, proposés par l'écran lui-même.
//
//   ② elle écrivait TOUJOURS par la porte legacy
//      (`unterkunftRepository.zahlungErfassen`). Or `zahlungsStand`
//      ignore un paiement legacy posé sur un mois DÉJÀ tenu par une
//      échéance §5D (« un versement legacy sur un mois déjà tenu par la
//      clé sœur serait un doublon »). L'argent entrait au Verlauf, faisait
//      une pastille sur la carte — et le tableau juste au-dessous
//      continuait d'annoncer le mois OFFEN au Soll entier. De l'argent
//      reçu qu'aucun compteur ne lit appelle un second versement.
//
//  LE FAIT ② EST TOUJOURS VRAI DE `zahlungsStand` — c'est sa doctrine, et
//  ce banc l'épingle telle quelle. Ce qui change, c'est la PORTE que
//  l'écran emprunte : quand une échéance tient le mois, le versement entre
//  par elle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlungsStand, restMieteFuerMonat, faelligkeitFuerMonat } from "../logic.js";

const CARTE = readFileSync(
  new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");

// Le sol du scénario, au centime : P-UK-HAUS-LINDEN, 1 600,00 €/mois,
// contrat du 01.06.2026, plan d'échéances 2026-06 → 2026-09.
const HAUS = { id: "p-s54-linden", name: "P-UK-HAUS-LINDEN", plaetze: 8,
  vertragsBeginn: "2026-06-01", belegungen: [], zahlungen: [] };
const VERTRAEGE = [{ id: "p-s54-v", unterkunftId: "p-s54-linden", von: "2026-06-01",
  bis: "", betrag: 1600, nebenkosten: 0, status: "Aktiv" }];
const faellig = (monat, ist = 0) => ({ id: `uz:p-s54-v:${monat}`, unterkunftId: "p-s54-linden",
  vertragId: "p-s54-v", monat, faelligAm: `${monat}-01`, betragSoll: 1600,
  betragIst: ist, bezahltAm: ist ? `${monat}-09` : "", status: "" });

describe("S54 · la boîte d'encaissement de la carte propose le RESTE", () => {
  it("rien de versé — la boîte propose le loyer du mois, 1 600,00 €", () => {
    const zahlungen = [faellig("2026-09")];
    expect(restMieteFuerMonat(HAUS, "2026-09", zahlungen, VERTRAEGE)).toBe(1600);
  });

  it("LE GESTE DU SCÉNARIO — 900,00 € versés, la boîte propose 700,00 €", () => {
    const zahlungen = [faellig("2026-09", 900)];
    expect(restMieteFuerMonat(HAUS, "2026-09", zahlungen, VERTRAEGE),
      "le reste, jamais le Soll entier de 1 600,00 €").toBe(700);
  });

  it("le solde versé — la boîte propose 0, pas le loyer entier", () => {
    // R13 (02.09) : un `||` ne distingue pas « rien à payer » de « pas de
    // valeur ». Un mois soldé propose 0 — le seul message vrai.
    const zahlungen = [faellig("2026-09", 1600)];
    expect(restMieteFuerMonat(HAUS, "2026-09", zahlungen, VERTRAEGE)).toBe(0);
  });

  it("et la ligne du mois bascule à bezahlt : 900 + 700 = 1 600,00 €", () => {
    const stand = zahlungsStand(HAUS, "2026-09", [faellig("2026-09", 1600)], VERTRAEGE);
    const ligne = stand.zeilen.find((z) => z.monat === "2026-09");
    expect(ligne.soll).toBe(1600);
    expect(ligne.ist).toBe(1600);
    expect(ligne.status).toBe("bezahlt");
  });

  it("maison sans plan d'échéances : le reste vaut le Soll du contrat", () => {
    expect(restMieteFuerMonat(HAUS, "2026-07", [], VERTRAEGE)).toBe(1600);
  });

  it("sans mois ni maison, on n'invente aucun montant", () => {
    expect(restMieteFuerMonat(null, "2026-09", [], VERTRAEGE)).toBe(0);
    expect(restMieteFuerMonat(HAUS, "", [], VERTRAEGE)).toBe(0);
  });
});

describe("S54 · l'argent entre par la porte qui COMPTE", () => {
  it("LE FAIT — un versement legacy sur un mois tenu par une échéance ne compte pas", () => {
    // La doctrine de `zahlungsStand`, épinglée telle quelle : c'est
    // précisément pourquoi l'écran ne doit plus écrire là.
    const avecLegacy = { ...HAUS, zahlungen: [{ id: "z1", monat: "2026-09", betrag: 900,
      bezahltAm: "2026-09-09" }] };
    const stand = zahlungsStand(avecLegacy, "2026-09", [faellig("2026-09")], VERTRAEGE);
    const ligne = stand.zeilen.find((z) => z.monat === "2026-09");
    expect(ligne.ist, "les 900,00 € legacy restent invisibles du compteur").toBe(0);
    expect(ligne.status).toBe("offen");
  });

  it("faelligkeitFuerMonat nomme l'échéance qui tient le mois", () => {
    const zahlungen = [faellig("2026-08"), faellig("2026-09", 900)];
    const z = faelligkeitFuerMonat(HAUS, "2026-09", zahlungen);
    expect(z && z.id).toBe("uz:p-s54-v:2026-09");
    expect(faelligkeitFuerMonat(HAUS, "2026-10", zahlungen)).toBe(null);
    // Une échéance d'une AUTRE maison ne tient pas ce mois-ci.
    expect(faelligkeitFuerMonat({ id: "autre" }, "2026-09", zahlungen)).toBe(null);
  });

  it("KETTE · la carte ne propose plus `u.kostenMonat` et lit la seule autorité", () => {
    expect(CARTE, "le loyer ENTIER n'est plus la valeur par défaut de la boîte")
      .not.toContain('betrag: u.kostenMonat || ""');
    expect(CARTE).toContain("betrag: String(restMieteFuerMonat(u, m, zahlungen, vertraege))");
    // Et le champ suit le MOIS qu'on choisit.
    expect(CARTE).toContain("betrag: String(restMieteFuerMonat(u, e.target.value, zahlungen, vertraege))");
  });

  it("KETTE · quand une échéance tient le mois, l'écran encaisse par elle", () => {
    expect(CARTE).toContain("const faellig = faelligkeitFuerMonat(haus, zahlung.monat, zahlungen);");
    // ============================================================
    //  BUGS-947 — CE CAS EPINGLAIT LA LIGNE ENTIERE, ARGUMENTS COMPRIS.
    //
    //  Il attendait `erfassen(faellig.id, { betrag: +zahlung.betrag },
    //  akteur);` au caractere pres, et il a rougi sur une CORRECTION
    //  REUSSIE : le bouton porte desormais la clef du geste
    //  (`clientRequestId`) pour qu'un double clic n'encaisse pas deux fois,
    //  ce qui allonge la liste d'arguments et passe le geste a la ligne.
    //  Aucun comportement n'avait change.
    //
    //  C'est la famille d'erreur nommee ce jour-la : un temoin qui ancre une
    //  POSITION ou une ORTHOGRAPHE mesure l'adresse d'une preuve au lieu de
    //  la preuve. On epingle donc la PROPRIETE — « la branche de l'echeance
    //  passe par SA porte, avec le montant » — et elle survit a un
    //  argument de plus comme a un retour a la ligne.
    // ============================================================
    // PR-verw-c-05 : la branche passe par `einzahlen` (Ist attendu, confirmation
    // d'une échéance soldée), qui encaisse par la porte de l'échéance. Deux
    // épingles : la branche avec le montant, et `einzahlen` → la porte.
    expect(CARTE, "la branche de l'echeance encaisse par la porte de l'echeance, avec le montant")
      .toMatch(/if \(faellig\) await einzahlen\(faellig\.id, \+zahlung\.betrag/);
    expect(CARTE, "einzahlen encaisse par la porte de l'echeance")
      .toMatch(/const einzahlen = async \(zid, betrag, rufKey\) => \{[\s\S]{0,300}await unterkunftZahlungRepository\.erfassen\(zid, basis, akteur\)/);
    // La porte legacy reste — une maison sans plan doit pouvoir encaisser.
    expect(CARTE).toContain("else await unterkunftRepository.zahlungErfassen(zahlung.unterkunftId,");
  });
});
