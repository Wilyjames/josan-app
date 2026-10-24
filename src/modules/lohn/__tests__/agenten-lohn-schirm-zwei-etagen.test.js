// ============================================================
//  03.09.2026 — LES TROIS DÉCISIONS DE WILFRID SUR L'ÉCRAN DE LA PAIE.
//  (territoire « lohn-schirm » ; Wortlaut du matin : « toutes les questions
//  ont comme réponse ta recommandation … et tu implémentes tout ».)
//
//  Q4  — LE BULLETIN NE SE VÉRIFIE PAS À LA CALCULETTE.
//        Mesure (R02, nachweis.js l.313) : 06:45–15:20 moins 30 min de pause
//        = 485 min nettes, 18,00 €/h.
//          heures IMPRIMÉES  R2(485/60) = 8,08 h × 18,00 € = 145,44 €
//          euro de la PAIE   485/60 × 18,00 €              = 145,50 €
//        Six centimes, invisibles : les deux surfaces impriment « 8,08 »
//        dans la colonne des heures. Le chiffre NE CHANGE PAS — il vient de
//        la vraie durée (n°65) ; c'est la RAISON de l'écart qui manquait.
//
//  Q15/Q16 — LA PAIE SE LIT À DEUX ÉTAGES.
//        ① les TAUX NOMINATIFS (le €/h de chacun) restent aux trois profils
//           du Lohnbüro, derrière la permission neuve `lohnsatz.select` ;
//        ② les EUROS DU SUIVI (Verdienst, Lohnkosten) restent lisibles à
//           l'Einsatzleitung — le Bloc 15 lui donne le suivi, et un suivi
//           sans euros n'en est pas un.
//        C'est la question que le n°392 laissait ouverte en toutes lettres.
//
//  Q25 — LA SAISIE DES HEURES DE BUREAU EST UN DOMAINE.
//        `BueroTab.jsx#darfBuchen` portait la liste ["master","chefin",
//        "lohn"] RECOPIÉE dans l'écran, la faute même que le n°392 (taux) et
//        R05/A1 (clôture) avaient déjà retirée à ce fichier. Le domaine naît
//        avec EXACTEMENT ces trois profils : proteger n'est pas élargir.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  SCHREIB_BEREICHE, darfSchreiben, schreibRollen, unentziehbar, istProfil,
} from "../../../lib/roles.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";

const BUERO = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
const LOHN = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");

const RUNDUNG = "Stunden gerundet angezeigt — der Lohn rechnet mit der exakten Dauer.";
const VORBEHALT = "Stundensätze bleiben der Lohnbuchhaltung vorbehalten";

describe("Q4 · l'écart de l'arrondi est DIT, le chiffre ne bouge pas", () => {
  it("① le fait mesuré : 8,08 h × 18,00 € ≠ la paie de 485 minutes", () => {
    const exact = (485 / 60) * 18;                       // ce que paie la maison
    const affiche = (Math.round((485 / 60) * 100) / 100) * 18; // ce qu'on lit
    expect(Math.round(exact * 100) / 100).toBe(145.5);
    expect(Math.round(affiche * 100) / 100).toBe(145.44);
    // Six centimes — assez peu pour passer, assez pour faire douter.
    expect(Math.round((exact - affiche) * 100) / 100).toBe(0.06);
  });

  it("② la mention est à l'écran du Lohn-Monat, et par tt()", () => {
    expect(LOHN).toContain(`tt("${RUNDUNG}")`);
  });

  it("③ elle est AUSSI sous la ventilation du Büro, où fh() arrondit pareil", () => {
    expect(BUERO).toContain(`tt("${RUNDUNG}")`);
    expect(BUERO).toContain("RUNDUNG_HINWEIS");
    // fh() est bien l'arrondi à deux décimales que la mention explique.
    expect(BUERO).toMatch(/const fh = \(h\) => \(Math\.round\(\(\+h \|\| 0\) \* 100\) \/ 100\)/);
  });
});

describe("Q15/Q16 · deux étages : les taux au Lohnbüro, les euros du suivi à l'Einsatzleitung", () => {
  it("① l'étage des TAUX NOMINATIFS ne bouge pas", () => {
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    for (const r of ["master", "chefin", "lohn"]) expect(darfLohnsaetze(r)).toBe(true);
    // La vue lit toujours cette autorité-là, jamais une liste recopiée.
    expect(BUERO).toMatch(/saetzeLesbar\s*=\s*!drole\s*\|\|\s*darfLohnsaetze\(drole\)/);
  });

  it("② les deux colonnes € du SUIVI ne sont plus gardées par le rôle", () => {
    // Ce qui a disparu : `{saetzeLesbar ? euro(...)` sur les lignes.
    expect(BUERO).not.toMatch(/saetzeLesbar \? euro\(z\.v\./);
    expect(BUERO).not.toMatch(/saetzeLesbar \? \(z\.v\./);
    const gardes = BUERO.match(/betragZeigen\(z\.v\.[a-z]+\.betrag/g) || [];
    expect(gardes.length, "Verdienst (Baustelle) et Lohnkosten (Büro)").toBe(2);
  });

  it("③ le bandeau ne cite plus lohn.select — il nomme ce qui reste réservé", () => {
    expect(BUERO).toContain(VORBEHALT);
    // Plus une seule occurrence de la permission dans une chaîne d'écran.
    expect(BUERO).not.toMatch(/tt\("[^"]*lohn\.select/);
  });

  it("④ le zéro sans droit, lui, reste « — » : on n'invente aucun euro", () => {
    // Le garde survivant est celui du n°392 — un montant NUL sur des heures
    // RÉELLES, sans droit sur le taux, ne s'écrit pas « 0,00 € ».
    expect(BUERO).toMatch(/betragZeigen\s*=\s*\(betrag,\s*stunden\)\s*=>\s*saetzeLesbar\s*\|\|\s*\+betrag\s*>\s*0\s*\|\|\s*!\(\+stunden\s*>\s*0\)/);
    // La règle, jouée : ce que voit un profil sans les taux.
    const zeigen = (saetze, betrag, stunden) => saetze || +betrag > 0 || !(+stunden > 0);
    expect(zeigen(false, 150, 7.5), "montant lisible → il s'affiche").toBe(true);
    expect(zeigen(false, 0, 7.5), "0 € sur 7,5 h sans droit → « — »").toBe(false);
    expect(zeigen(false, 0, 0), "0 h → 0 € est vrai").toBe(true);
    expect(zeigen(true, 0, 7.5), "le Lohnbüro voit son vrai zéro (n°138)").toBe(true);
  });
});

describe("Q25 · la saisie des heures de bureau est un domaine réglable", () => {
  it("① le domaine existe, étiqueté, et l'Administrator n'en sort pas", () => {
    expect(SCHREIB_BEREICHE.buero).toBeTruthy();
    expect(SCHREIB_BEREICHE.buero.label).toBe("Büro-Stunden");
    expect(SCHREIB_BEREICHE.buero.standard).toContain("master");
  });

  it("② son standard = EXACTEMENT la liste que l'écran portait en dur", () => {
    // Personne ne gagne ni ne perd un droit : le Bloc 15 tient, l'Einsatz-
    // leitung SUIT et ne saisit pas.
    // 24.10.2026, RE-VISEE T11 (« acces a tout dans le lohn et ecrire ») : le
    // `teamleiter` entre au standard de `buero` comme aux quatre autres
    // domaines de la paie. Clause re-visee 1:1.
    expect(SCHREIB_BEREICHE.buero.standard).toEqual(["master", "chefin", "teamleiter", "lohn"]);
    for (const r of ["master", "chefin", "teamleiter", "lohn"]) expect(darfSchreiben("buero", r)).toBe(true);
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
    // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
    // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
    // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
    // sens. Clause re-visee 1:1.
    for (const r of ["einsatzleiter", "verwaltung", "statistiker"])
      expect(darfSchreiben("buero", r), r).toBe(false);
    // R06 : un nom qui n'est pas un profil n'écrit rien.
    expect(istProfil("constructor")).toBe(false);
    expect(darfSchreiben("buero", "constructor")).toBe(false);
  });

  it("③ l'écran lit la matrice — la liste recopiée a disparu", () => {
    expect(BUERO).toMatch(/darfBuchen\s*=\s*!drole\s*\|\|\s*darfSchreiben\("buero",\s*drole,\s*schreibRechte\)/);
    expect(BUERO).not.toMatch(/darfBuchen\s*=\s*!drole\s*\|\|\s*\["master", "chefin", "lohn"\]\.includes/);
    // La surcharge est lue AVANT d'être utilisée (elle était déclarée après).
    expect(BUERO.indexOf("const schreibRechte")).toBeLessThan(BUERO.indexOf("const darfBuchen"));
  });

  it("④ la surcharge fonctionne, et Q9 protège les deux qui décident", () => {
    const ueber = { buero: ["lohn", "verwaltung"] };
    expect(darfSchreiben("buero", "verwaltung", ueber)).toBe(true);
    // Le garde-fou de la maison : l'Administrator revient toujours en tête.
    expect(schreibRollen("buero", ueber)[0]).toBe("master");
    // Q9 : les profils qui CHANGENT les droits et que le standard porte déjà.
    expect(unentziehbar("buero")).toEqual(["master", "chefin"]);
    // Une surcharge vide retombe sur le standard, jamais sur « personne ».
    // RE-VISEE T11 : le standard sur lequel une surcharge vide retombe porte
    // desormais le `teamleiter`. Clause re-visee 1:1.
    expect(schreibRollen("buero", { buero: [] })).toEqual(["master", "chefin", "teamleiter", "lohn"]);
  });
});
