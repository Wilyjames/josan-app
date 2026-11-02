// ============================================================
//  E0 · U0.3 — L'ÉTAT DE DONNÉE SUR CHAQUE NOMBRE.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360, prérequis 3 (C3) et §7 D2 —
//
//      « L'état de donnée sur chaque nombre. Un total qui contient un
//        `unbekannt` LE DIT : "ca. 274 EUR, ohne Unterkunft — Adresse
//        fehlt". `unbekannt` n'est jamais 0, jamais 100, jamais
//        silencieux. »
//
//  Et le tableau de D2 : `geschätzt` **s'affiche** mais ne **départage
//  jamais** — « un écart de 3 € calculé sur une moyenne d'entreprise n'est
//  pas un écart : c'est du bruit qu'on habille en décision ».
//
//  POURQUOI CETTE UNITÉ EXISTE. L'app calcule déjà des totaux dont une
//  partie est inventée : `calcFuelWeek` compte ses échecs (`fails`) — donc
//  il SAIT qu'il ne sait pas — mais son total sort quand même comme un
//  nombre ordinaire. Un zéro qui veut dire « je n'ai pas la donnée » et un
//  zéro qui veut dire « ça ne coûte rien » s'écrivent pareil à l'écran. Le
//  premier fait budgéter dans le vide.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  quatre états, ordonnés. Le plus faible commande.
//   F2  un poste `unbekannt` n'est JAMAIS compté comme 0 — il sort du
//       calcul ET il est nommé.
//   F3  un total dont TOUT est inconnu vaut `null`. Pas 0. Pas 100.
//   F4  l'état d'un total est celui de son maillon le plus faible : une
//       estimation au milieu de mesures rend le total estimé.
//   F5  le total DIT son incomplétude — en nommant ce qui manque et
//       pourquoi. C'est la phrase du concept, mot pour mot.
//   F6  `gemessen` et `berechnet` peuvent départager ; `geschätzt` et
//       `unbekannt` ne le peuvent pas (D2).
//   F7  un total complet et mesuré ne dit RIEN de plus. Si tout nombre
//       s'affichait « ca. », l'avertissement ne voudrait plus rien dire.
//   F8  ne rien savoir ne devient jamais un avantage — c'est la garde G2
//       vue depuis les nombres au lieu des notes.
//
//  Aucune assertion n'est tirée de l'implémentation : elle n'existait pas
//  quand ce fichier a été écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { LAGE, LAGE_RANG, posten, summe, darfRanken, lageText } from "../logic.js";

describe("U0.3 — l'état de donnée", () => {
  it("F1 · quatre états, et un ordre de force", () => {
    expect(Object.values(LAGE).sort()).toEqual(
      ["berechnet", "gemessen", "geschaetzt", "unbekannt"].sort());
    // du plus solide au plus faible — c'est cet ordre qui décide de tout
    expect(LAGE_RANG[LAGE.GEMESSEN]).toBeGreaterThan(LAGE_RANG[LAGE.BERECHNET]);
    expect(LAGE_RANG[LAGE.BERECHNET]).toBeGreaterThan(LAGE_RANG[LAGE.GESCHAETZT]);
    expect(LAGE_RANG[LAGE.GESCHAETZT]).toBeGreaterThan(LAGE_RANG[LAGE.UNBEKANNT]);
  });

  it("F2 · un poste inconnu ne vaut pas zéro — il sort du calcul et il est nommé", () => {
    const s = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("Fahrzeug", 34, LAGE.BERECHNET),
      posten("Unterkunft", null, LAGE.UNBEKANNT, "Adresse fehlt"),
    ]);
    // 240 + 34 — et surtout PAS « + 0 » pour l'Unterkunft
    expect(s.betrag).toBe(274);
    expect(s.vollstaendig).toBe(false);
    expect(s.fehlend.map((f) => f.name)).toEqual(["Unterkunft"]);
    expect(s.fehlend[0].grund).toBe("Adresse fehlt");
  });

  it("F3 · tout inconnu → null. Jamais 0, jamais 100", () => {
    const s = summe([
      posten("Unterkunft", null, LAGE.UNBEKANNT, "Adresse fehlt"),
      posten("Kraftstoff", null, LAGE.UNBEKANNT, "kein Verbrauch hinterlegt"),
    ]);
    expect(s.betrag).toBeNull();
    expect(s.betrag).not.toBe(0);
    expect(s.betrag).not.toBe(100);
    expect(s.lage).toBe(LAGE.UNBEKANNT);
    expect(s.vollstaendig).toBe(false);
    expect(s.fehlend).toHaveLength(2);
  });

  it("F4 · l'état du total est celui du maillon le plus faible", () => {
    const messungen = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("VMA", 28, LAGE.GEMESSEN),
    ]);
    expect(messungen.lage).toBe(LAGE.GEMESSEN);

    const mitSchaetzung = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("Kraftstoff", 24, LAGE.GESCHAETZT, "Hausdurchschnitt"),
    ]);
    // une seule estimation suffit à rendre le total estimé : un total ne
    // peut pas être plus sûr que la moins sûre de ses parties.
    expect(mitSchaetzung.lage).toBe(LAGE.GESCHAETZT);
    expect(mitSchaetzung.betrag).toBe(264);
    expect(mitSchaetzung.vollstaendig).toBe(true);   // rien ne MANQUE ; c'est estimé
  });

  it("F5 · le total dit son incomplétude, en nommant ce qui manque et pourquoi", () => {
    const s = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("Fahrzeug", 34, LAGE.BERECHNET),
      posten("Unterkunft", null, LAGE.UNBEKANNT, "Adresse fehlt"),
    ]);
    const t = lageText(s, { einheit: "EUR" });
    // la phrase du concept, mot pour mot
    expect(t).toContain("274");
    expect(t).toContain("EUR");
    expect(t).toContain("Unterkunft");
    expect(t).toContain("Adresse fehlt");
    // et elle annonce que le nombre est approché
    expect(t.startsWith("ca.")).toBe(true);
  });

  it("F6 · geschätzt s'affiche mais ne départage pas (D2)", () => {
    expect(darfRanken(LAGE.GEMESSEN)).toBe(true);
    expect(darfRanken(LAGE.BERECHNET)).toBe(true);
    expect(darfRanken(LAGE.GESCHAETZT), "du bruit habille en decision").toBe(false);
    expect(darfRanken(LAGE.UNBEKANNT)).toBe(false);
    // un total qui contient une estimation n'est pas classable non plus
    const s = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("Kraftstoff", 24, LAGE.GESCHAETZT, "Hausdurchschnitt"),
    ]);
    expect(darfRanken(s.lage)).toBe(false);
  });

  it("F7 · un total complet et mesuré ne dit rien de plus", () => {
    const s = summe([
      posten("Lohn", 240, LAGE.GEMESSEN),
      posten("VMA", 28, LAGE.GEMESSEN),
    ]);
    const t = lageText(s, { einheit: "EUR" });
    expect(s.vollstaendig).toBe(true);
    expect(t.startsWith("ca."), "un nombre sûr ne s'excuse pas").toBe(false);
    expect(t).not.toContain("ohne");
    expect(t).toContain("268");
    // si tout s'affichait « ca. », l'avertissement ne vaudrait plus rien.
  });

  // ---- revue d'etape E0 ----
  it("F9 · un total VIDE n'est pas un total complet", () => {
    // `summe([])` annoncait « vollstaendig: true » avec « betrag: null » :
    // « rien n'a ete fourni » se lisait « rien ne manque ». Un ecran qui
    // affiche des que `vollstaendig` est vrai aurait rendu un total muet.
    const s = summe([]);
    expect(s.betrag).toBeNull();
    expect(s.vollstaendig, "vide n'est pas complet").toBe(false);
    expect(s.vergleichbar).toBe(false);
  });

  it("F10 · « ca. » ne se met que sur un nombre vraiment approché", () => {
    // Un total complet et `berechnet` est assez sur pour departager
    // (darfRanken). L'afficher « ca. » contredirait le moteur — et surtout
    // userait le marqueur : s'il apparait partout, il ne veut plus rien dire.
    const berechnet = summe([
      posten("Fahrzeug", 34, LAGE.BERECHNET),
      posten("VMA", 28, LAGE.BERECHNET),
    ]);
    expect(darfRanken(berechnet.lage)).toBe(true);
    expect(lageText(berechnet, { einheit: "EUR" }).startsWith("ca.")).toBe(false);

    // une estimation, elle, s'annonce toujours
    const geschaetzt = summe([posten("Kraftstoff", 24, LAGE.GESCHAETZT, "Hausdurchschnitt")]);
    expect(lageText(geschaetzt, { einheit: "EUR" }).startsWith("ca.")).toBe(true);
  });

  it("F8 · ne rien savoir ne devient jamais un avantage", () => {
    const complet = summe([posten("Lohn", 300, LAGE.GEMESSEN)]);
    const troue = summe([
      posten("Lohn", 300, LAGE.GEMESSEN),
      posten("Unterkunft", null, LAGE.UNBEKANNT, "Adresse fehlt"),
    ]);
    // les deux affichent 300 — mais le second REFUSE de se laisser comparer
    expect(complet.betrag).toBe(troue.betrag);
    expect(complet.vergleichbar).toBe(true);
    expect(troue.vergleichbar, "un total troue ne se compare pas a un total complet")
      .toBe(false);
  });
});
