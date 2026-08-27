// ============================================================
//  14.08 · DÉFAUT n°138 — UN ZÉRO QUI NE DISAIT PAS POURQUOI IL ÉTAIT ZÉRO.
//
//  Mesuré au TEST 33, en production, sur `T14-MA-B` — cinq jours d'Urlaub
//  posés du 24 au 28.08, soit 40 h. Le Stundenzettel officiel affichait :
//
//      FUNKTION              TOTAL (H)   MENGE (€)   SUMME
//      Grundlohn                 40        0,00 €     0,00 €
//      Urlaub                    40        0,00 €     0,00 €
//      Lohnkosten-Gesamt                              0,00 €
//
//  Le calcul est JUSTE : ce Mitarbeiter n'a aucun Grundlohn réglé, et
//  `rateFor` applique sa règle — « Sans Grundlohn, pas de paie estimée ».
//  Mais sur un document qui part au Mitarbeiter et au Steuerberater, un zéro
//  sans motif ne se distingue pas d'un calcul qui vaut légitimement zéro :
//  quarante heures de congés payés à néant se lisent comme une erreur de paie,
//  ou pire, ne se lisent pas du tout.
//
//  CE QUI REND CELA INDÉFENDABLE : le panneau AZK, à DROITE DE CELUI-CI, sur
//  la même page, dit déjà exactement cela quand il lui manque un contrat —
//  « Kein Vertrag hinterlegt — das AZK rechnet erst, wenn die Vertragsart
//  gesetzt ist. » Deux panneaux voisins, deux traitements du même silence.
//
//  BALAYAGE DE FAMILLE. Un compteur existait déjà : `ohneSatz`
//  (`logic.js:198` — `if (!L.rate) A.ohneSatz += 1`), affiché au Lohn-Monat.
//  Mais il compte les EINSÄTZE. `T14-MA-B` n'a que des catégories (Urlaub) :
//  aucune vacation, donc aucun signalement. Personne ne couvrait les
//  catégories payées — Urlaub, Krank, Feiertag, UP — sans taux. Et le
//  Nachweis, lui, se taisait dans les DEUX cas.
//  La correction porte sur le document : elle regarde le total, pas l'origine.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");

const PHRASE = "Kein Stundensatz hinterlegt — die Stunden stehen, der Lohn rechnet erst, wenn der Grundlohn (Stundenlöhne) gesetzt ist.";

describe("n°138 · le Stundenzettel dit pourquoi il vaut zéro", () => {
  it("① l'avertissement existe, et il est dans le panneau Lohnkosten", () => {
    expect(VUE).toContain(PHRASE);
    const i = VUE.indexOf("Lohnkosten-Gesamt");
    const j = VUE.indexOf(PHRASE);
    expect(j, "il suit le total, il ne flotte pas ailleurs").toBeGreaterThan(i);
  });

  it("② il ne se déclenche QUE sur le cas réel : des heures, et rien à payer", () => {
    expect(VUE).toMatch(/\{n\.lohnkosten\.grundlohn\.stunden > 0 && !n\.lohnkosten\.gesamt &&/);
  });

  it("③ un mois vide ne déclenche rien — zéro heure, zéro euro, c'est normal", () => {
    // La condition exige `stunden > 0` : un Mitarbeiter sans aucune ligne ne
    // reçoit pas un avertissement qui n'aurait aucun sens pour lui.
    const cond = (VUE.match(/n\.lohnkosten\.grundlohn\.stunden > 0/g) || []).length;
    expect(cond).toBe(1);
  });

  it("④ un mois payé ne déclenche rien non plus", () => {
    // `!n.lohnkosten.gesamt` : dès qu'un euro est calculé, le document parle
    // de lui-même et n'a plus besoin d'être expliqué.
    expect(VUE).toMatch(/&& !n\.lohnkosten\.gesamt &&/);
  });

  it("⑤ la phrase part avec ses cinq traductions (I6)", () => {
    // Quatre des cinq formes attendues ici sont nees sans leurs signes ;
    // le LOT 4 (27.08, file v6 l.260) les leur a rendus. Le banc suit la
    // langue, pas l'etat de naissance.
    for (const t of ["Aucun taux horaire enregistré", "No hourly rate on file",
      "Kayıtlı saat ücreti yok", "Brak zapisanej stawki godzinowej",
      "Niciun tarif orar înregistrat"])
      expect(I18N, t).toContain(t);
  });
});

describe("n°138 · le balayage : ce que `ohneSatz` ne voyait pas", () => {
  it("⑥ `ohneSatz` compte bien les Einsätze sans taux — il existait déjà", () => {
    expect(LOGIC).toMatch(/if \(!L\.rate\) A\.ohneSatz \+= 1/);
  });

  it("⑦ …mais il vit dans la boucle des Einsätze, pas des catégories", () => {
    // C'est le point du balayage : un Mitarbeiter qui n'a QUE de l'Urlaub
    // n'a aucune vacation, donc ce compteur reste à zéro et personne n'alerte.
    const i = LOGIC.indexOf("if (!L.rate) A.ohneSatz += 1");
    const bloc = LOGIC.slice(Math.max(0, i - 1400), i);
    expect(bloc, "la boucle qui l'entoure parle d'Einsätze").toMatch(/einsatz|Einsatz|perDay|rows/);
  });

  it("⑧ l'avertissement du Nachweis, lui, regarde le TOTAL — donc les deux cas", () => {
    // `lohnkosten.gesamt` agrège Einsätze ET catégories : la correction ne
    // dépend pas de l'origine des heures, seulement du fait qu'on ne paie rien.
    expect(VUE).toMatch(/!n\.lohnkosten\.gesamt/);
    expect(VUE, "on ne réintroduit pas un compteur par origine").not.toMatch(/ohneSatz/);
  });
});

describe("n°138 · la symétrie avec l'AZK, qui parlait déjà", () => {
  it("⑨ le panneau voisin garde son propre avertissement", () => {
    expect(VUE).toContain("Kein Vertrag hinterlegt — das AZK rechnet erst, wenn die Vertragsart (Konditionen/Stundenlöhne) gesetzt ist.");
  });

  it("⑩ les deux disent la même chose : ce qui manque, et ce qui reste vrai", () => {
    // « die Stunden stehen » ↔ « das AZK rechnet erst » : dans les deux cas on
    // affirme que la donnée saisie n'est pas perdue, seul le calcul attend.
    expect(PHRASE).toMatch(/die Stunden stehen/);
    expect(PHRASE).toMatch(/rechnet erst, wenn/);
  });
});
