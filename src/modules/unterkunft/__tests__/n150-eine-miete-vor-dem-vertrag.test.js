// ============================================================
//  14.08 · DÉFAUT n°150 — UN LOYER COMPTÉ AVANT QUE LE CONTRAT
//  N'EXISTE, ET UNE ALERTE « ÇA COÛTE POUR RIEN » POUR RIEN.
//
//  MESURÉ EN PRODUCTION, TEST 51, le 14.08.2026. L'Unterkunft
//  `P-TEST49-Unterkunft` porte `vertragsBeginn 2027-02-01` et
//  `vertragsEnde 2027-03-31` — elle ne commence à vivre que dans cinq mois
//  et demi. L'Übersicht affichait pourtant, CE JOUR :
//
//      MIETE GESAMT / MONAT              900,00 €
//      LEERSTAND (BEZAHLT, UNBEWOHNT)    900,00 €
//      ⚠ LEER · P-TEST49-Unterkunft: leer — 900,00 €/Monat für niemanden
//
//  « BEZAHLT ». « kostet für nichts ». Rien n'était payé, et rien ne
//  coûtait : l'engagement n'avait pas commencé.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT.
//
//      export function monatsKostenAm(u, vertraege, datum) {
//        const v = vertragAktivAm(vertraege || [], u && u.id, datum);
//        if (v) return R2(v.betrag + v.nebenkosten);   // le contrat FORMEL borne
//        return R2(+(u && u.kostenMonat) || 0);        // le repli n'a PAS de date
//      }
//
//  Le paramètre `datum` était bien reçu, et le repli legacy ne le regardait
//  pas. `vertragsBeginn` et `vertragsEnde` étaient écrits sur la fiche,
//  affichés à l'écran (« 📄 Vertrag 2027-02-01 → 2027-03-31 ») — et le seul
//  point de lecture du loyer les ignorait.
//
//  ET LA RÈGLE EXISTAIT DÉJÀ : `aktivAb(u)` (même fichier) dit depuis
//  toujours quand la maison commence à vivre — `vertragsBeginn` d'abord,
//  sinon la première occupation, sinon le premier paiement. `monateVon`
//  borne même déjà par `vertragsEnde`. C'est pourquoi les « MIETE OFFEN »
//  étaient JUSTES pendant que les tuiles mentaient : deux chemins, un seul
//  lisait les dates.
//
//  POURQUOI 0 EST LA BONNE RÉPONSE, et pas un contournement : le fichier
//  porte lui-même l'avertissement inverse (« Une alerte qui chiffre à 0 €
//  ne se lit pas comme une alerte »). Il vaut pour une maison EN VIE dont
//  on ignore le loyer. Hors de sa vie, il n'y a pas d'alerte à sauver : il
//  n'y a rien qui coûte. Faire taire une alarme fausse n'est pas perdre une
//  alarme.
//
//  SOURCE DU SOLL : Wortlaut TEST 51 — « Teste la détection : logement
//  vide ; logement sous-utilisé ; aucune Baustelle associée ; contrat
//  bientôt terminé. L'application doit signaler clairement ces cas. »
//  Signaler clairement suppose ne pas signaler ce qui n'a pas lieu.
// ============================================================
import { describe, it, expect } from "vitest";
import { monatsKostenAm, kostenJeKopf, verschwendung, aktivAb } from "../logic.js";

/** Le terrain mesuré : contrat entièrement dans le futur. */
const FUTUR = { id: "u49", name: "P-TEST49-Unterkunft", baustelle: "T12-C",
  plaetze: 4, kostenMonat: 900,
  vertragsBeginn: "2027-02-01", vertragsEnde: "2027-03-31",
  belegungen: [{ id: "b1", name: "T4-MA-STORNO", von: "2027-02-01", bis: "2027-03-31" }] };

/** Le voisin de contrôle : contrat en cours le jour du test. */
const EN_COURS = { id: "u51", name: "P-TEST51-LEER-OHNE-BAUSTELLE", baustelle: "",
  plaetze: 4, kostenMonat: 800,
  vertragsBeginn: "2026-08-01", vertragsEnde: "2026-12-31", belegungen: [] };

const JOUR = "2026-08-14";

describe("n°150 · une maison ne coûte pas avant de vivre", () => {
  it("① avant le début du contrat : 0", () => {
    expect(monatsKostenAm(FUTUR, null, JOUR)).toBe(0);
  });

  it("② pendant : le loyer, inchangé", () => {
    expect(monatsKostenAm(FUTUR, null, "2027-02-15")).toBe(900);
    expect(monatsKostenAm(FUTUR, null, "2027-03-31")).toBe(900);
  });

  it("③ après la fin : 0", () => {
    expect(monatsKostenAm(FUTUR, null, "2027-04-01")).toBe(0);
  });

  it("④ le voisin dont le contrat court n'est PAS touché", () => {
    // La non-régression au même appel : sans elle, on aurait éteint la
    // vraie alerte en même temps que la fausse.
    expect(monatsKostenAm(EN_COURS, null, JOUR)).toBe(800);
  });

  it("⑤ la borne vient d'`aktivAb` — la règle n'est pas réécrite", () => {
    expect(aktivAb(FUTUR), "vertragsBeginn d'abord").toBe("2027-02");
    expect(aktivAb(EN_COURS)).toBe("2026-08");
    // Sans vertragsBeginn, `aktivAb` retombe sur la première occupation :
    // une maison habitée coûte, même si personne n'a saisi de contrat.
    const sansContrat = { id: "x", kostenMonat: 500, plaetze: 2,
      belegungen: [{ id: "b", name: "A", von: "2026-08-01", bis: "" }] };
    expect(aktivAb(sansContrat)).toBe("2026-08");
    expect(monatsKostenAm(sansContrat, null, JOUR), "elle coûte bien").toBe(500);
    expect(monatsKostenAm(sansContrat, null, "2026-07-01"), "pas avant").toBe(0);
  });

  it("⑥ sans aucune date, rien ne change — compat legacy intégrale", () => {
    const nu = { id: "y", kostenMonat: 700, plaetze: 1 };
    expect(aktivAb(nu)).toBe(null);
    expect(monatsKostenAm(nu, null, JOUR)).toBe(700);
    expect(monatsKostenAm(nu, null, "2019-01-01")).toBe(700);
  });

  it("⑦ le coût par tête suit la même borne", () => {
    // `kostenJeKopf` lit `monatsKostenAm` : une seule correction suffit.
    expect(kostenJeKopf(FUTUR, JOUR)).toBe(0);
    expect(kostenJeKopf(FUTUR, "2027-02-15"), "1 tête sur place").toBe(900);
  });
});

describe("n°150 · l'alerte ne crie plus sur ce qui n'a pas commencé", () => {
  it("⑧ « kostet für nichts » se tait avant le contrat", () => {
    const v = verschwendung([FUTUR], { datum: JOUR });
    const chiffres = JSON.stringify(v);
    expect(chiffres, "plus de 900 € attribués à ce jour").not.toMatch(/"betragCt":90000|900\b.*für niemanden/);
  });

  it("⑨ et elle crie toujours sur ce qui coûte vraiment", () => {
    // Le test qui empêche la correction d'être une mise en sourdine.
    const v = verschwendung([EN_COURS], { datum: JOUR });
    expect(JSON.stringify(v), "800 € réellement engagés").toMatch(/800/);
  });

  it("⑩ les deux ensemble : une seule des deux maisons est signalée", () => {
    const v = verschwendung([FUTUR, EN_COURS], { datum: JOUR });
    const txt = JSON.stringify(v);
    expect(txt).toMatch(/P-TEST51-LEER-OHNE-BAUSTELLE/);
    expect(txt, "celle de 2027 n'a rien à se reprocher aujourd'hui")
      .not.toMatch(/P-TEST49-Unterkunft[^}]*900/);
  });
});
