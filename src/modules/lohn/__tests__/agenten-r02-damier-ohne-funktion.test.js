// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — A5 (les bords : une saisie vide),
//  A9 (l'écran : le damier du gabarit) et le contrôle n° 1 du décodage
//  (docs/VORLAGE-NACHWEIS.md : « somme des lignes = somme du damier »).
//
//  CE QUI L'A FAIT NAÎTRE (mesure du 02.09.2026). Le damier du template
//  comptait PAR CODE :
//    nachweis.js:261  if (z.art === "einsatz" && z.code) zaehler.funktionen[z.code] += z.std
//  tandis que le tableau journalier, le Grundlohn et l'AZK-Ist comptaient
//  TOUTES les lignes d'Einsatz, code ou pas :
//    nachweis.js:271  einsatzStd = R2(zeilen.filter(z => z.art === "einsatz")…)
//    nachweis.js:376  summeZeilen = R2(zeilen.reduce((s, z) => s + z.std, 0))
//
//  `funktionsCode` rend `null` dès que la cellule du plan ne porte pas de
//  code connu (funktionen.js:137-148 : chaîne vide, code hors catalogue,
//  libellé inconnu). Une Schicht planifiée sans fonction — un cas ORDINAIRE
//  depuis Q25 (« + Mitarbeiter » ne pré-choisit plus de fonction, la carte
//  dit « (offen) ») — produisait donc une ligne dont les heures existaient
//  partout SAUF au damier.
//
//  CE QUI A ÉTÉ MESURÉ. Une journée 06:45–15:20, 485 min nettes, sans
//  fonction, août 2026 :
//    · tableau journalier : « … 8,08 » — la ligne était là ;
//    · Grundlohn : 8,08 h × 18,00 €/h — l'argent était là (le TOTAL de cette
//      ligne, 145,44 € le 02.09, appartient au banc voisin
//      `agenten-r02-grundlohn-rundung` : ce banc-ci ne l'épingle pas) ;
//    · damier : toutes les colonnes à zéro — les heures avaient disparu du
//      compteur que le gabarit officiel imprime en tête ;
//    · kontrollen.zeilenGleichZaehler = false, et l'écran (NachweisTab.jsx:427)
//      affichait « Selbstkontrolle fehlgeschlagen — bitte melden
//      (Zeilen/Zähler oder AZK-Kette) » — un message qui ne nommait ni le
//      jour, ni la cause, sur un document qu'on est en train d'imprimer.
//
//  RÉPARÉ LE 03.09.2026 (agent R02). Deux gestes, aucun euro déplacé :
//   ① nachweis.js — les heures d'un Einsatz SANS code ont leur propre
//     compteur, `zaehler.ohneFunktion`. Elles ne sont rangées ni dans un code
//     (ce serait inventer une fonction, et un Zusatz avec) ni dans UP (ce
//     serait déclarer improductif un chantier travaillé). `summeZaehler` le
//     compte : le contrôle n° 1 tient. Le damier imprimé garde ses treize
//     colonnes tant que chaque Schicht porte son code — la case « (offen) »
//     n'apparaît que lorsqu'elle porte des heures (NachweisTab.jsx).
//   ② NachweisTab.jsx — l'alerte de la Selbstkontrolle est coupée en DEUX
//     messages, un par cause, chacun avec ses chiffres (sommes comparées,
//     arithmétique de la chaîne AZK) et les jours concernés quand il y en a.
//
//  INVARIANT : la structure du gabarit (contrôle n° 1), et un message
//  d'erreur qui dit ce qu'il faut réparer.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { nachweisMonat } from "../nachweis.js";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-OHNE", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});
const OHNE_FUNKTION = {
  name: "P-R02-OHNE", monday: MONTAG, tag: 0, funktion: "",
  von: "06:45", bis: "15:20", net: 485, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:45-15:20",
  date: new Date("2026-08-10T00:00:00.000Z"),
};

describe("R02 · une Schicht sans fonction garde ses heures au damier du gabarit", () => {
  const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
    einsaetze: [OHNE_FUNKTION], kategorien: [] });
  // Les treize codes officiels + les catégories : le damier IMPRIMÉ du gabarit.
  const damierKodiert = Object.values(n.zaehler.funktionen).reduce((a, b) => a + b, 0)
    + Object.values(n.zaehler.kategorien).reduce((a, b) => a + b, 0);
  // …plus la case « (offen) » : le damier ENTIER, celui que le contrôle compte.
  const damier = damierKodiert + n.zaehler.ohneFunktion;

  it("MESURE — la ligne, l'argent, l'AZK et le damier comptent les mêmes heures", () => {
    expect(funktionsCode(""), "aucun code : la cellule du plan est vide").toBe(null);
    expect(n.zeilen).toHaveLength(1);
    expect(n.zeilen[0].std, "le tableau journalier les imprime").toBe(8.08);
    expect(n.zeilen[0].code).toBe(null);
    expect(n.lohnkosten.grundlohn.stunden, "le Grundlohn les paie").toBe(8.08);
    expect(n.azk.ist, "l'AZK-Ist les compte").toBe(8.08);
    expect(damier, "et le damier du gabarit aussi").toBe(8.08);
  });

  it("RÉPARÉ — le damier du gabarit officiel totalise la journée", () => {
    expect(damier).toBe(n.zeilen[0].std);
  });

  it("RÉPARÉ — le contrôle n° 1 du décodage tient sur une saisie ordinaire", () => {
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
    expect(n.kontrollen.summeZeilen, "les deux sommes du contrôle voyagent avec le verdict").toBe(8.08);
    expect(n.kontrollen.summeZaehler).toBe(8.08);
    expect(n.kontrollen.ohneZaehler, "aucune heure sans compteur").toEqual([]);
  });

  it("RÉPARÉ — aucune fonction inventée, aucun UP inventé : la case dit « (offen) »", () => {
    // Le prix de la réparation : zéro. Ces heures n'ont pris ni code ni
    // catégorie — donc ni Funktionszusatz, ni « improductif » sur un jour
    // de chantier travaillé.
    expect(n.zaehler.ohneFunktion, "leur propre compteur, nommé").toBe(8.08);
    expect(damierKodiert, "les treize codes et les catégories restent à zéro").toBe(0);
    expect(n.zaehler.kategorien.up, "un chantier travaillé n'est pas de l'improductif").toBe(0);
    expect(Object.values(n.lohnkosten.funktionen).some((f) => f.stunden > 0),
      "aucune ligne de Zusatz n'a été ouverte").toBe(false);
  });

  it("RÉPARÉ — l'écran sépare les deux causes et chiffre l'écart", () => {
    // A13 : une alerte doit dire QUOI réparer. Un seul message couvrait
    // DEUX causes sans rapport (« Zeilen/Zähler oder AZK-Kette ») et ne
    // citait aucun chiffre — sur un document qu'on est en train d'imprimer.
    expect(VUE, "la condition unique des deux causes a disparu")
      .not.toContain("!(n.kontrollen.zeilenGleichZaehler && n.kontrollen.azkKette)");
    expect(VUE, "le message fourre-tout aussi")
      .not.toContain("Selbstkontrolle fehlgeschlagen — bitte melden (Zeilen/Zähler oder AZK-Kette).");

    const i = VUE.indexOf("{!n.kontrollen.zeilenGleichZaehler &&");
    expect(i, "la cause « Zeilen/Zähler » a son propre message").toBeGreaterThan(0);
    const bloc = koerperAb(VUE, i);
    expect(bloc, "il compare les deux sommes").toContain("n.kontrollen.summeZeilen");
    expect(bloc, "…l'une contre l'autre").toContain("n.kontrollen.summeZaehler");
    expect(bloc, "…et nomme les jours sans compteur").toContain("n.kontrollen.ohneZaehler");

    const j = VUE.indexOf("{!n.kontrollen.azkKette &&");
    expect(j, "la cause « AZK-Kette » a le sien").toBeGreaterThan(0);
    expect(koerperAb(VUE, j), "avec l'arithmétique de la chaîne, chiffrée")
      .toContain("n.azk.vormonat");
  });

  it("RÉPARÉ — la colonne « (offen) » n'apparaît que si elle porte des heures", () => {
    // Le gabarit officiel n'a pas cette colonne : elle ne s'imprime que le
    // jour où des heures n'ont pas de code, et disparaît sitôt le code posé.
    expect(VUE).toContain('{n.zaehler.ohneFunktion > 0 && <th className="r">{tt("(offen)")}</th>}');
    expect(VUE).toContain('{n.zaehler.ohneFunktion > 0 && <td className="r">{fh(n.zaehler.ohneFunktion)}</td>}');
  });
});

describe("R02 · SAIN — le damier quand le code est là", () => {
  it("avec sa fonction, la même journée totalise partout pareil", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
      einsaetze: [{ ...OHNE_FUNKTION, funktion: "100 SI" }], kategorien: [] });
    expect(n.zaehler.funktionen["100"]).toBe(8.08);
    expect(n.zaehler.ohneFunktion, "la case « (offen) » reste vide, donc invisible").toBe(0);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });

  it("les catégories, elles, ont toujours leur case au damier", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
      einsaetze: [], kategorien: [{ datum: "2026-08-11", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.zaehler.kategorien.urlaub).toBe(8);
    expect(n.zaehler.ohneFunktion).toBe(0);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
});
