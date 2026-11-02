// ============================================================
//  R13 · UNTERKUNFT — LA BOÎTE D'ENCAISSEMENT REPROPOSE LE SOLL ENTIER
//  SUR UN MOIS DÉJÀ SOLDÉ.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R13 porte la fin ouverte
//  RETEST-QUEUE l.225 (« NEUVE — après un versement partiel, le
//  formulaire de paiement repropose le SOLL ENTIER, pas le reste ») et
//  la rubrique A2 exige le chiffre suivi de bout en bout « le paiement
//  (partiel puis solde) … au centime ». Le tick relit le code du jour.
//
//  CE QUI EST MESURÉ. Le cas PARTIEL a été réparé : la boîte propose
//  bien le reste (mesuré ci-dessous, en SAIN). Mais la réparation est un
//  `||`, et un `||` ne distingue pas « rien à payer » de « pas de
//  valeur » :
//
//    src/modules/unterkunft/components/UnterkunftVertraege.jsx l.66-68
//      const a = await frage({ titel: tt("Gezahlter Betrag €?"), …
//        eingabe: { label: tt("Betrag €"), pflicht: true,
//          vorgabe: String(zahlungDifferenz(z) || z.betragSoll) }, … });
//
//  Quand la différence vaut 0 — le mois est SOLDÉ — `0 || z.betragSoll`
//  retombe sur le SOLL ENTIER. Et le bouton qui ouvre cette boîte n'est
//  caché que sur le statut « Bezahlt » (l.150) :
//
//      {status !== "Bezahlt" && <button … onClick={() => erfassen(z)}>
//
//  Or « In Klärung » est une DÉCISION qui PRIME sur les montants
//  (logic.js l.930 : `if (clean(z.status) === "In Klärung") return "In
//  Klärung"`). Un mois payé au centime près, mis en clarification, garde
//  donc son bouton 💶 — et la boîte se pré-remplit du loyer entier.
//
//  SCÉNARIO (entrées → sortie fausse). Échéance P-* du mois 2026-08 :
//  betragSoll 1 000,00 € · betragIst 1 000,00 € (déjà soldée) · status
//  « In Klärung » posé par la Verwaltung pour un litige de charges.
//  Le 2026-09-02 la ligne affiche « Differenz — » et « In Klärung ».
//  L'opérateur clique 💶 erfassen : la boîte propose « 1000 ».
//  Il valide sans relire — le geste normal, la valeur proposée étant
//  d'habitude le reste. `unterkunftZahlungRepository.erfassen` AJOUTE
//  (repository.js l.711 : « les paiements S'AJOUTENT ») : betragIst
//  passe à 2 000,00 €. Mille euros payés deux fois, proposés par
//  l'écran lui-même.
//
//  La bonne valeur par défaut du reste est ce que `zahlungDifferenz`
//  répond — 0 — et une boîte qui ne propose rien à payer est le seul
//  message vrai. Le `||` la remplace par son contraire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlungStatus, zahlungDifferenz, zahlungVorgabe, zahlungsStand } from "../logic.js";

const VERTRAEGE_VUE = readFileSync(
  new URL("../components/UnterkunftVertraege.jsx", import.meta.url), "utf8");

const JOUR = "2026-09-02";

/** RÉPARÉ le 02.09.2026 : l'écran n'a plus d'arithmétique à lui. Il appelle
 *  `zahlungVorgabe` — la seule autorité du RESTE — et le test appelle la même
 *  fonction, plus une copie de l'expression qui pouvait diverger d'elle.
 *  La KETTE ci-dessous épingle l'appel dans la source. */
const vorgabeDerBox = (z) => String(zahlungVorgabe(z));

const SOLDEE_IN_KLAERUNG = { id: "uz:p-r13-v:2026-08", unterkunftId: "p-r13",
  vertragId: "p-r13-v", monat: "2026-08", faelligAm: "2026-08-01",
  betragSoll: 1000, betragIst: 1000, bezahltAm: "2026-08-03", status: "In Klärung" };

const TEIL = { id: "uz:p-r13-v:2026-09", unterkunftId: "p-r13", vertragId: "p-r13-v",
  monat: "2026-09", faelligAm: "2026-09-01",
  betragSoll: 1000, betragIst: 300, bezahltAm: "2026-09-01", status: "" };

describe("R13 · la boîte d'encaissement et le reste", () => {
  it("KETTE · l'écran lit sa valeur par défaut dans la logique, pas dans un `||`", () => {
    // Verbatim à la source : si cette ligne change, le test doit être relu.
    expect(VERTRAEGE_VUE).toContain("vorgabe: String(zahlungVorgabe(z))");
    expect(VERTRAEGE_VUE, "le `||` qui confondait 0 et « pas de valeur » a disparu")
      .not.toContain("zahlungDifferenz(z) || z.betragSoll");
    // Et le bouton n'apparaît plus que s'il RESTE quelque chose à encaisser.
    // 04.09.2026, ronde ABC — LA CONDITION A GAGNÉ UN PREMIER TERME, ELLE N'EN
    // A PERDU AUCUN. La liste B du 04.09 (« les gestes ANCIENS de cet écran
    // sans garde de rôle ») a préfixé `darfIchSchreiben &&` : encaisser un
    // loyer est un geste d'argent, et il s'efface pour qui n'a pas le droit
    // d'écrire dans le domaine `unterkunft`. Ce que ce banc protège — « il ne
    // reste plus rien à encaisser, donc plus de bouton » — est intact et
    // toujours exigé mot pour mot ; on épingle la ligne telle qu'elle est
    // aujourd'hui, sans relâcher le `zahlungVorgabe(z) > 0`.
    expect(VERTRAEGE_VUE).toContain('status !== "Bezahlt" && zahlungVorgabe(z) > 0 && <button');
    expect(VERTRAEGE_VUE, "et le geste d'argent consulte la matrice d'écriture")
      .toContain('{darfIchSchreiben && status !== "Bezahlt" && zahlungVorgabe(z) > 0 && <button');
  });

  it("SAIN — après un versement PARTIEL, la boîte propose bien le RESTE", () => {
    expect(zahlungDifferenz(TEIL), "1000 − 300, au centime").toBe(700);
    expect(vorgabeDerBox(TEIL), "le reste, pas le Soll entier").toBe("700");
  });

  it("SAIN — zahlungsStand dit le même reste, par la même arithmétique", () => {
    const haus = { id: "p-r13", name: "P-R13", vertragsBeginn: "2026-09-01",
      belegungen: [], zahlungen: [] };
    const vertraege = [{ id: "p-r13-v", unterkunftId: "p-r13", von: "2026-09-01",
      bis: "2026-09-30", betrag: 1000, nebenkosten: 0, status: "Aktiv" }];
    const stand = zahlungsStand(haus, "2026-09", [TEIL], vertraege);
    expect(stand.zeilen).toHaveLength(1);
    expect(stand.zeilen[0].status).toBe("teilweise");
    expect(stand.summeOffen, "le reste, au centime").toBe(700);
  });

  it("LE FAIT MESURÉ — un mois soldé et mis « In Klärung » garde son bouton 💶", () => {
    expect(zahlungDifferenz(SOLDEE_IN_KLAERUNG), "plus rien à payer").toBe(0);
    // La décision prime sur les montants : le statut n'est PAS « Bezahlt ».
    expect(zahlungStatus(SOLDEE_IN_KLAERUNG, JOUR)).toBe("In Klärung");
    expect(zahlungStatus(SOLDEE_IN_KLAERUNG, JOUR) !== "Bezahlt",
      "le mot ne suffisait donc pas à cacher le bouton — c'est le RESTE qui le décide"
    ).toBe(true);
  });

  // ---- LE DÉFAUT ----
  it("la boîte repropose le SOLL ENTIER quand il n'y a plus rien à payer", () => {
    expect(vorgabeDerBox(SOLDEE_IN_KLAERUNG),
      "le reste vaut 0 — l'écran propose 1000").toBe("0");
  });

  it("le geste proposé DOUBLE l'encaissement du mois", () => {
    // `erfassen` ajoute : betragIst + la valeur proposée par la boîte.
    const propose = +vorgabeDerBox(SOLDEE_IN_KLAERUNG);
    const apres = Math.round(((+SOLDEE_IN_KLAERUNG.betragIst || 0) + propose) * 100) / 100;
    expect(apres, "valider la valeur proposée ne doit rien changer à un mois soldé")
      .toBe(SOLDEE_IN_KLAERUNG.betragSoll);
  });
});
