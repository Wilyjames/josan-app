// ============================================================
//  R15 · KRAFTSTOFF — LE ZERO ACCORDE COMPTAIT COMME LA DEMANDE.
//
//  CE QUI L A FAIT NAITRE. Le magasin autorise explicitement une
//  Freigabe a ZERO euro. `repository.js` l. 447 :
//
//      const betrag = rund2(betragFreigegeben);
//      if (!(betrag >= 0)) throw new Error("Freigegebener Betrag fehlt oder ist negativ");
//
//  `>= 0` : zero passe, et c est voulu — le Kraftstoff-Manager peut
//  accepter une demande en n accordant rien (n108, « le refus partiel »).
//  L Anfrage porte alors `status: "angenommen"` et
//  `betragFreigegeben: 0`. Le Wortlaut 19.07 tranche ce que vaut ce
//  chiffre : c est le montant ENVOYE qui fait les Kosten, jamais le
//  Vorschlag. `logic.js` l. 831 le tient au mot :
//
//      if (a.betragFreigegeben != null) return +a.betragFreigegeben || 0;
//
//  Trois autres lectures du meme montant, dans `plausibilitaet.js`, se
//  contentent d un OU logique — et zero est faux en JavaScript :
//
//      l. 45  const betrag = +a.betragFreigegeben || +a.betragVorschlag || 0;
//      l. 194 (+a.betragFreigegeben || +a.betragVorschlag || 0)
//      l. 236 const wert = (a) => +a.betragFreigegeben || +a.betragVorschlag || 0;
//
//  Un zero accorde y redevient le Vorschlag. La l. 236 est celle de
//  `kraftstoffPrognose`, branchee a l ecran par `LeitstandAnfragen.jsx`
//  l. 260 : la prevision du mois annonce un argent que personne n a
//  verse.
//
//  CE QUI EST MESURE ICI. Une seule Anfrage acceptee a 0,00 € sur un
//  Vorschlag de 61,63 €, passee dans les quatre lectures du module. Le
//  scenario est celui du magasin, pas une invention : `annehmen` accepte
//  ce zero, et aucune des quatre fonctions n est protegee par l ecran.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { betragDerAnfrage, freigabeAbweichung } from "../logic.js";
import { kraftstoffPrognose, plausibilitaet, gruppierbar } from "../plausibilitaet.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");

/** L Anfrage acceptee a zero : le manager n a rien accorde, il l a dit. */
const NULL_FREIGABE = {
  id: "a-null", maId: "P-1", name: "Teddy", status: "angenommen",
  createdAt: "2026-08-12T07:00:00.000Z", datum: "2026-08-12",
  betragVorschlag: 61.63, betragFreigegeben: 0,
  bearbeitungNotiz: "Fahrgemeinschaft — kein eigener Tank noetig",
  kmBerechnet: 12, fahrzeugId: "DA-AB 1100",
  schichtInfo: { baustelle: "Speyer Hbf" },
};

describe("R15 · le socle de la mesure (le zero accorde est un etat reel)", () => {
  it("KETTE — le magasin autorise la Freigabe a zero, et l interdit en negatif", () => {
    const src = lies("src", "modules", "kraftstoff", "repository.js");
    expect(src, "la garde du montant accorde")
      .toMatch(/if \(!\(betrag >= 0\)\) throw new Error\("Freigegebener Betrag fehlt oder ist negativ"\)/);
  });

  // 02.09.2026, agents — reparation Q26 : les trois lectures ne se lisent
  // plus elles-memes, elles passent par l autorite du module. La chaine se
  // mesure donc a l envers : plus aucun OU logique, trois appels a
  // `betragDerAnfrage`.
  it("KETTE — plus aucune lecture du montant ne passe par un OU logique", () => {
    const src = lies("src", "modules", "kraftstoff", "plausibilitaet.js");
    const occurrences = src.match(/\+a\.betragFreigegeben \|\| \+a\.betragVorschlag \|\| 0/g) || [];
    expect(occurrences.length, "le motif fautif, compte tenu tel quel").toBe(0);
    expect(src, "l autorite est importee, pas recopiee")
      .toMatch(/import \{ betragDerAnfrage \} from "\.\/logic\.js";/);
    expect((src.match(/betragDerAnfrage\(a\)/g) || []).length,
      "les trois lectures du §4.3").toBe(3);
  });

  it("l autorite du module, elle, tient le zero : betragDerAnfrage = 0,00 €", () => {
    expect(betragDerAnfrage(NULL_FREIGABE)).toBe(0);
    expect(freigabeAbweichung(NULL_FREIGABE), "l ecart vaut tout le Vorschlag").toBe(-61.63);
  });
});

describe("R15 · DEFAUT — zero accorde relit le Vorschlag comme s il etait verse", () => {
  it("la prevision du mois n annonce que l argent reellement accorde", () => {
    const p = kraftstoffPrognose([NULL_FREIGABE], { budget: 0, tagImMonat: 0 });
    // Le manager a accorde 0,00 €. Le mois a donc coute 0,00 €.
    expect(p.bisher, "« bisher diesen Monat » (LeitstandAnfragen.jsx l. 260)").toBe(0);
  });

  it("la prevision et l autorite du module donnent le meme chiffre", () => {
    const p = kraftstoffPrognose([NULL_FREIGABE], { tagImMonat: 0 });
    expect(p.bisher, "prognose.bisher vs betragDerAnfrage").toBe(betragDerAnfrage(NULL_FREIGABE));
  });

  it("le traitement groupe somme l argent accorde, pas le propose", () => {
    const groupe = gruppierbar([
      NULL_FREIGABE,
      { ...NULL_FREIGABE, id: "a-null-2", betragVorschlag: 40, betragFreigegeben: 0 },
    ], { nach: "baustelle" });
    expect(groupe, "deux demandes, meme Baustelle, meme jour").toHaveLength(1);
    expect(groupe[0].summe, "zero + zero accorde = zero").toBe(0);
  });

  it("le score de plausibilite juge le montant ACCORDE, pas le propose", () => {
    // 0,00 € pour 12 km : rien a redire, rien n a ete verse.
    const s = plausibilitaet(NULL_FREIGABE, {});
    expect(s.punkte.map((p) => p.grund),
      "aucun soupcon ne peut naitre d un argent jamais verse").toEqual([]);
    expect(s.stufe).toBe("plausibel");
  });
});

describe("R15 · SAIN — ce que ces memes lectures tiennent deja", () => {
  it("un montant accorde non nul est bien prefere au Vorschlag", () => {
    const a = { ...NULL_FREIGABE, betragFreigegeben: 8 };
    expect(kraftstoffPrognose([a], { tagImMonat: 0 }).bisher).toBe(8);
    expect(betragDerAnfrage(a)).toBe(8);
  });

  it("une Anfrage encore non tranchee compte son Vorschlag (rien d autre a lire)", () => {
    const a = { ...NULL_FREIGABE, status: "eingereicht", betragFreigegeben: undefined };
    expect(kraftstoffPrognose([a], { tagImMonat: 0 }).bisher).toBe(61.63);
    expect(betragDerAnfrage(a)).toBe(61.63);
  });

  it("la prevision reste une ESTIMATION nommee, jamais une facture", () => {
    const p = kraftstoffPrognose([NULL_FREIGABE], { budget: 500, tagImMonat: 10, tageImMonat: 31 });
    expect(p.art).toBe("geschaetzt");
    expect(p.hochrechnung, "extrapolee, pas encaissee").not.toBeNull();
  });

  it("liste vide : zero partout, aucune extrapolation inventee", () => {
    const p = kraftstoffPrognose([], { budget: 0, tagImMonat: 0 });
    expect(p.bisher).toBe(0);
    expect(p.hochrechnung).toBeNull();
    expect(p.ueberschreitung).toBeNull();
  });
});
