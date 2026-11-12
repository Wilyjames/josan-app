// ============================================================
//  28.08 · DÉFAUT n°392 — LA VENTILATION RENDAIT « 0,00 € » LÀ OÙ ELLE
//  N'AVAIT PLUS LE DROIT DE LIRE LE TAUX.
//
//  MESURÉ À L'ÉCRAN EN PRODUCTION LE 28.08, compte `p-rolle-einsatzleiter`,
//  écran « Lohn (automatisch) » ▸ Büro ▸ Ventilation, mois d'août 2026 —
//  la MÊME sonde, le MÊME écran, à 90 minutes d'intervalle :
//
//    08:16 (avant le geste 4 du n°370)   09:04 (après)
//      P-R01-BUERO      7,5 h  150,00 €    7,5 h  0,00 €
//      P-R01-GERING36   7,5 h  135,00 €    7,5 h  0,00 €
//      P-R01-VOLLZEIT    15 h  225,00 €     15 h  0,00 €
//      P-R01-WERKSTUDENT 7,5 h   0,00 €    7,5 h  0,00 €
//      T14-MA-B          15 h    0,00 €     15 h  0,00 €
//      T4-MA-STORNO        4 h   88,00 €      4 h  0,00 €
//
//  LES HEURES N'ONT PAS BOUGÉ. Seuls les euros sont tombés à zéro, et la
//  console est restée muette — 0 erreur.
//
//  LA CAUSE, et elle est le PRIX du n°370 : les taux vivent désormais dans
//  `state:lohnsaetze`, derrière la serrure de la paie. L'Einsatzleitung
//  porte `lohnauto` (Bloc 15, mission 48 : « Le suivi doit être accessible
//  au : Lohnmanager ; Einsatzleiter ; Geschäftsführer ; Admin. ») mais
//  n'a pas `lohn.select` : la RLS lui rend ZÉRO ligne, `sGet` retombe sur
//  son défaut `null`, `rateFor` applique « pas de Grundlohn, pas de paie »
//  et rend 0. Jusqu'au 28.08 ce rôle lisait les taux dans `app:stammdaten`
//  — c'est-à-dire PAR LA FAILLE que le n°370 vient de fermer.
//
//  POURQUOI C'EST UN DÉFAUT ET NON LA SERRURE QUI TRAVAILLE : un droit
//  retiré doit se voir, pas se déguiser. « 4 h → 0,00 € » n'est pas une
//  donnée masquée, c'est une donnée FAUSSE : elle affirme que quatre
//  heures ne valent rien. C'est la doctrine du n°138 mot pour mot — « un
//  zéro sans motif ne se distingue pas d'un calcul qui vaut légitimement
//  zéro » — et les deux dernières lignes du tableau le prouvent : elles
//  valaient DÉJÀ zéro avant, pour la bonne raison (aucun Grundlohn réglé).
//  Après le n°370, les six lignes se ressemblent et plus rien ne distingue
//  le zéro vrai du zéro sans droit.
//
//  ET POURQUOI LE MOTIF DU n°138 NE CONVIENT PAS ICI : « Kein Stundensatz
//  hinterlegt » dirait à l'Einsatzleitung que le taux n'est pas réglé. Il
//  l'est. Ce serait un second mensonge, plus poli. Le motif doit nommer la
//  vraie cause : les montants existent, ce profil n'a pas le droit de les
//  lire.
//
//  CE QUE CE CORRECTIF NE TRANCHE PAS, et qui remonte à le propriétaire (FRAGEN) :
//  l'Einsatzleitung DOIT-ELLE voir ces euros ? Le Wortlaut lui donne le
//  suivi ; la serrure lui refuse les taux. Les réconcilier — lui ouvrir
//  `lohn.select`, ou servir des totaux calculés côté serveur sans exposer
//  les douze taux individuels — est une décision de DROITS, et aucun
//  worker ne la prend. Ici on cesse seulement de mentir.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";

const VUE = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");

describe("n°392 · la ventilation ne rend pas 0,00 € quand elle n'a pas le droit de lire", () => {
  it("① le fait qui a causé le défaut est toujours vrai : lohnauto sans les taux", () => {
    // Si un jour ce rôle reçoit les taux, ce test tombe — et c'est voulu :
    // il faudra alors relire le correctif, pas le contourner.
    // G40 (le propriétaire 09.11) : l Einsatzleitung n a même plus la vue lohnauto — le correctif reste vrai pour un profil qui verrait le suivi sans les taux.
    expect(DISPO_ALLOW.einsatzleiter).not.toContain("lohnauto");
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    // Les trois rôles qui règlent la paie les lisent, eux.
    for (const r of ["master", "chefin", "lohn"]) expect(darfLohnsaetze(r)).toBe(true);
  });

  it("② la vue décide de la lisibilité des taux, et par la source unique", () => {
    expect(VUE).toContain("darfLohnsaetze");
    expect(VUE).toMatch(/saetzeLesbar\s*=\s*!drole\s*\|\|\s*darfLohnsaetze\(drole\)/);
  });

  // ============================================================
  //  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q15 / Q16). CE BANC ÉPINGLAIT L'ÉTAT
  //  D'AVANT LA DÉCISION, et il le disait lui-même : « CE QUE CE CORRECTIF
  //  NE TRANCHE PAS, et qui remonte à le propriétaire (FRAGEN) : l'Einsatzleitung
  //  DOIT-ELLE voir ces euros ? » (en-tête ci-dessus, inchangé).
  //
  //  LA RÉPONSE : la paie se lit à DEUX étages. Les TAUX NOMINATIFS restent
  //  aux trois profils du Lohnbüro (permission neuve `lohnsatz.select`) ;
  //  les EUROS DU SUIVI sont lisibles à l'Einsatzleitung, à qui le Bloc 15
  //  donne le suivi. ③ et ④ suivent la décision — ce que le n°392 défendait
  //  vraiment, « jamais un faux zéro », reste debout et se mesure en ③.
  // ============================================================
  it("27.10.2026 — Inhaber-QCM ersetzt Q16 : les deux cellules € reprennent une garde de RÔLE (master/chefin/lohn)", () => {
    // L'option « Einsatzleiter » n'a PAS été choisie : hors LOHN_JE_PERSON,
    // la colonne dit « — », photo du mois clos comprise. Le garde du ZÉRO
    // (③ ci-dessous) reste la marche suivante.
    expect(VUE).toContain("const euroJePerson = siehtLohnJePerson(drole);");   // K4-QCM-LUECKEN 30.10 (Lücke 3) : ohne Profil kein €
    expect((VUE.match(/\{!euroJePerson \? STRICH : /g) || []).length).toBe(2);
  });

  it("③ un euro NUL sur des heures réelles ne s'affiche jamais sans le droit de lire le taux", () => {
    // Q16 (03.09) avait retiré le garde de RÔLE ; depuis le 27.10.2026
    // l'Inhaber-QCM le remet (test au-dessus). Ici, le zéro. Ce qui reste gardé, c'est le ZÉRO du n°392 : un montant nul
    // sur des heures travaillées, sans droit sur le taux, reste « — ».
    expect(VUE).toContain("const betragZeigen");
    expect(VUE).toMatch(/betragZeigen\s*=\s*\(betrag,\s*stunden\)\s*=>\s*saetzeLesbar/);
    // Les deux colonnes € (Baustelle et Büro) passent par ce garde-là.
    const cellules = VUE.match(/betragZeigen\(z\.v\.[a-z]+\.betrag/g) || [];
    expect(cellules.length, "les deux colonnes € passent par betragZeigen").toBe(2);
    // Et aucun `euro(` de ligne n'échappe au garde.
    for (const m of VUE.matchAll(/euro\(z\.v\.[a-z]+\.betrag\)/g)) {
      const avant = VUE.slice(Math.max(0, m.index - 200), m.index);
      expect(avant, `euro() non gardé à l'offset ${m.index}`).toContain("betragZeigen");
    }
  });

  it("④ le motif nomme le DROIT, jamais un taux manquant (sinon second mensonge)", () => {
    const i = VUE.indexOf("const N392_HINWEIS");
    expect(i, "le motif existe et porte son numéro").toBeGreaterThan(-1);
    const bloc = bisMarke(VUE, i, ";\n");
    // Q16 : le bandeau ne cite plus `lohn.select` — ce n'est plus lui qui
    // coupe. Il nomme ce qui reste réservé : les Stundensätze.
    expect(bloc).toContain("Stundensätze bleiben der Lohnbuchhaltung vorbehalten");
    expect(bloc).not.toContain("lohn.select");
    // Le motif du n°138 dit « pas de taux réglé » : ce serait faux ici.
    expect(bloc).not.toContain("Kein Stundensatz hinterlegt");
  });

  it("⑤ les heures, elles, restent affichées — on masque le prix, pas le travail", () => {
    expect(VUE).toContain("fh(z.v.baustelle.stunden)");
    const i = VUE.indexOf("fh(z.v.baustelle.stunden)");
    expect(VUE.slice(Math.max(0, i - 100), i)).not.toContain("saetzeLesbar");
  });
});
