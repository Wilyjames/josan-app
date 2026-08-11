// ============================================================
//  Test final 11.08 · DÉFAUT n°63
//  « Le Nachweis Büro empruntait le contrat du chantier. »
//
//  Le n°143 avait posé la bascule `sollStunden` — le document Büro se juge
//  contre SON Soll. Mais son repli, « null = le contrat décide », renvoyait au
//  contrat de CHANTIER tant que les Konditionen Büro n'étaient pas saisies.
//
//  Mesuré en production le 11.08, sur le Nachweis Büro de FINALTEST-MA-01 :
//    Sollstunden (Vertrag)  168      ← le contrat de chantier
//    Iststunden             7,5      ← les heures de bureau
//    AZK Abbau (+)          160,5
//    AZK NEU               -160,5    ← « Unterdeckung », en rouge
//  Un compte-temps faux sur un document officiel — précisément ce que le n°143
//  existait pour supprimer. La clé `state:buerokonfig` n'existait pas.
//
//  Mettre le Soll à 0 ne vaut pas mieux : `azkMonat` en ferait un Aufbau de
//  +7,5 h, un crédit d'heures tout aussi imaginaire.
//  Sans Soll propre : PAS d'AZK. Et on le dit.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweisMonat } from "../nachweis.js";
import { azkMonat } from "../../../lib/vertrag.js";

const sd = {
  mitarbeiter: [{ id: "m1", name: "FINALTEST-MA-01", vertrag: "vollzeit" }],
  saetze: { "100": 18 },
};
const BUERO = [{ datum: "2026-08-26", kuerzel: "Büro", stunden: 7.5 }];
const bau = (extra) => nachweisMonat({ monat: "2026-08", name: "FINALTEST-MA-01", sd,
  einsaetze: [], kategorien: BUERO, ...extra });

describe("n°63 · sans Soll propre, le document Büro n'invente pas de compte-temps", () => {
  it("le contrat de CHANTIER ne sert plus de Soll au bureau", () => {
    const n = bau({ ohneEigenenSoll: true });
    expect(n.azk.soll, "168 h de chantier n'ont rien à faire ici").toBe(0);
    expect(n.azk.abbau, "le 160,5 mesuré en production").toBe(0);
    expect(n.azk.aufbau, "et pas davantage un crédit imaginaire").toBe(0);
    expect(n.azk.unterdeckung, "aucune sous-couverture à annoncer").toBe(false);
  });

  it("le solde reporté traverse intact — on ne rembourse ni ne prélève", () => {
    const n = bau({ ohneEigenenSoll: true, azkVormonat: 12 });
    expect(n.azk.neu, "le compte ne bouge pas : il ne se calcule pas").toBe(12);
  });

  it("la cause est NOMMÉE — et elle n'est pas « kein Vertrag »", () => {
    const n = bau({ ohneEigenenSoll: true });
    expect(n.azk.ohneBueroSoll, "l'écran doit pouvoir dire laquelle").toBe(true);
    expect(n.azk.ohneVertrag, "ce n'est pas le même silence").toBe(false);
  });

  it("l'en-tête ne prétend plus au contrat de chantier", () => {
    const n = bau({ ohneEigenenSoll: true });
    expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll nicht hinterlegt");
    expect(n.kopf.standArbeitsvertrag, "« Vollzeit 168 h » était le mensonge")
      .not.toMatch(/168|Vollzeit/);
  });

  it("les heures restent DOCUMENTÉES — seul le compte se tait", () => {
    const n = bau({ ohneEigenenSoll: true });
    expect(n.azk.ist, "7,5 h de bureau ont bien été faites").toBe(7.5);
    expect(n.zeilen.length, "la ligne du 26.08 reste au document").toBeGreaterThan(0);
  });
});

describe("n°63 · avec un Soll propre, le compte reprend son travail", () => {
  it("Büro-Soll 20 h et 7,5 h faites → Abbau 12,5, pas 160,5", () => {
    const n = bau({ sollStunden: 20 });
    expect(n.azk.soll).toBe(20);
    expect(n.azk.abbau).toBe(12.5);
    expect(n.azk.ohneBueroSoll).toBeFalsy();
    expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll");
  });
});

describe("n°63 · aucune régression sur le Nachweis Baustelle", () => {
  it("sans le drapeau, le contrat décide comme avant", () => {
    const n = bau({});
    expect(n.kopf.standArbeitsvertrag, "le chantier garde son contrat")
      .not.toBe("Büro-Soll nicht hinterlegt");
  });

  it("le silence « aucun contrat » garde SON drapeau historique", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Inconnu",
      sd: { mitarbeiter: [], saetze: {} }, einsaetze: [], kategorien: BUERO });
    expect(n.azk.ohneVertrag).toBe(true);
    expect(n.azk.ohneBueroSoll).toBe(false);
  });
});

describe("n°63 · pourquoi 0 n'était pas la solution", () => {
  it("un Soll à 0 transforme les heures en crédit — la faute miroir", () => {
    const faux = azkMonat({ soll: 0, ist: 7.5, vormonat: 0 });
    expect(faux.aufbau, "voilà ce qu'on aurait obtenu en mettant 0").toBe(7.5);
    // et voilà ce que la correction produit à la place
    expect(bau({ ohneEigenenSoll: true }).azk.aufbau).toBe(0);
  });
});
