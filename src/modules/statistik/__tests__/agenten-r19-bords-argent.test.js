// ============================================================
//  R19 · RECETTES ET STATISTIQUE — A5 (les bords) / A11 (l'argent)
//
//  La loi du lieu, écrite deux fois dans `logic.js` : « un montant écarté doit
//  rester visible, jamais s'évaporer » (l.495) et « ce qui n'est PAS réparti
//  reste un chiffre VISIBLE du résultat » (l.859). Ce banc mesure les bords où
//  elle ne tient pas — et ceux où elle tient.
//
//  CE QUI A FAIT NAÎTRE CHAQUE MESURE :
//
//   ① `rentabilitaetJeBaustelle` (logic.js:707-710) accueille le matériel
//      valorisé par le module Material :
//          if (bs.has(key)) bs.get(key).materialCt += ct(betrag);
//      Le `if` sans `else`. `verteileKostenPositionen`, dix lignes plus bas,
//      CRÉE la ligne manquante (`if (!bs.has(key)) bs.set(key, …)`). Deux
//      portes voisines, deux comportements : le matériel d'un chantier qui n'a
//      pas d'Einsatz comptant dans la période disparaît — pas dans « pauschal »,
//      pas dans « nichtUmgelegt », nulle part.
//
//   ② la ventilation en % (logic.js:509) : `const totalPz = … || 100`. Des
//      pourcentages tous à zéro donnent donc 0 à chaque part sauf la DERNIÈRE,
//      qui reçoit `rest` — c'est-à-dire la totalité. L'étalon n°274 est
//      exactement là : « une même facture sur deux chantiers coupait l'argent
//      en silence ».
//
//   ③ `eigeneKostenFehler` (logic.js:1125) écarte le vide, le texte et le
//      négatif — mais `isNaN(+"1e400")` vaut `false` : l'infini passe la porte.
//
//   ④ `csvFeld` (logic.js:948) échappe `;`, `"` et les sauts de ligne. Un
//      chantier dont le nom commence par `=` reste une FORMULE pour le tableur
//      qui ouvrira le Bericht.
//
//  Rien n'est supposé : chaque assertion lit un retour du moteur.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  rentabilitaetJeBaustelle, verteileKostenPositionen, positionBetragCt,
  eigeneKostenFehler, csvFeld,
} from "../logic.js";

const ANKER = new Date("2026-07-20T10:00:00");

const zeile = (name, extra = {}) => [name, {
  baustelle: name, kunde: "", anr: "",
  lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
  erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set(), ...extra,
}];

const EINSATZ = { id: "e1", date: "2026-07-10", baustelle: "BAU-A",
  wi: "2026-W28", tag: "Mo", wirk: { zaehlt: true } };

describe("R19 · les bords de l'argent", () => {
  // ---------- ce qui est SAIN ----------
  it("un mois vide ne casse rien et ne prétend rien", () => {
    const res = rentabilitaetJeBaustelle({ periode: "monat", ankerIso: ANKER });
    expect(res.zeilen).toEqual([]);
    expect(res.summe.kosten).toBe(0);
    expect(res.summe.gewinn).toBe(0);
    expect(res.summe.marge).toBeNull();
    expect(res.pauschal.gesamt).toBe(0);
  });

  it("un coût « direkt » sans cible ATTEND, visible — il ne se dilue pas", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [EINSATZ], erloes: { e1: 1000 },
      kostenPositionen: [{ id: "k1", kategorie: "material", betrag: 300, datum: "2026-07-11" }],
      periode: "jahr", ankerIso: ANKER,
    });
    // « material » est direkt par défaut, sans Baustelle → question ouverte.
    expect(res.pauschal.nichtZugeordnet).toBe(300);
    expect(res.summe.material).toBe(0);
  });

  it("un chantier sans recette n'est pas déclaré déficitaire — il est incomplet", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [EINSATZ], lohnBy: { e1: 800 },
      periode: "jahr", ankerIso: ANKER,
    });
    expect(res.summe.defizitaer).toBe(0);
    expect(res.summe.erloesFehlt).toBe(1);
  });

  // ---------- les défauts ----------
  it.fails("① le matériel d'un chantier sans Einsatz de la période s'évapore sans trace", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [EINSATZ], erloes: { e1: 1000 },
      // Le module Material a valorisé 500 € sortis sur BAU-B. BAU-B n'a aucun
      // Einsatz comptant dans la période (chantier arrêté, Schicht stornierte…).
      materialJeBaustelle: { "BAU-B": 500 },
      periode: "jahr", ankerIso: ANKER,
    });
    const total = res.summe.material
      + res.pauschal.gesamt + res.pauschal.nichtUmgelegt + res.pauschal.nichtZugeordnet;
    // Attendu : les 500 € existent quelque part. Mesuré : 0 partout.
    expect(total).toBe(500);
  });

  it.fails("② une ventilation à 0 % verse la TOTALITÉ au dernier chantier, en silence", () => {
    const bs = new Map([zeile("BAU-A", { tage: 5 }), zeile("BAU-B", { tage: 5 })]);
    verteileKostenPositionen({
      bs,
      kostenPositionen: [{
        id: "k1", kategorie: "frei", betrag: 1000, datum: "2026-07-10",
        verteilungsregel: "aufteilen",
        aufteilung: [{ baustelle: "BAU-A", prozent: 0 }, { baustelle: "BAU-B", prozent: 0 }],
      }],
      decisions: {}, periode: "jahr", ankerIso: ANKER,
    });
    // Mesuré : BAU-A 0,00 € et BAU-B 1 000,00 €. Personne n'a demandé cela, et
    // rien ne le dit — `|| 100` a remplacé un total nul par un total plein.
    expect(bs.get("BAU-B").sonstigeCt).toBeLessThan(100000);
  });

  it.fails("③ un montant infini passe la porte de saisie et contamine tout le tableau", () => {
    // "1e400" est une saisie plausible (copier-coller, export d'un tableur).
    expect(eigeneKostenFehler({ kategorie: "material", betrag: "1e400" }),
      "un Betrag non fini doit être refusé, comme le négatif l'est").toBeTruthy();
    expect(Number.isFinite(positionBetragCt({ betrag: "1e400" }))).toBe(true);
  });

  it.fails("④ le CSV du Bericht laisse passer une formule de tableur", () => {
    // n°88 a rendu ce fichier lisible par Excel — il l'a aussi rendu
    // exécutable : un chantier nommé « =1+1 » sort tel quel.
    const f = csvFeld("=1+1");
    expect(f.startsWith("="), `le champ sort « ${f} » — une formule, pas un nom`).toBe(false);
  });
});
