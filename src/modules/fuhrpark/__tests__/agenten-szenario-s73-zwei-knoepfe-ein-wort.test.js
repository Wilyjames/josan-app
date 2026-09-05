// ============================================================
//  05.09.2026 · S73 — DEUX BOUTONS, UN SEUL MOT : « Speichern ».
//
//  CE QUI L'A FAIT NAÎTRE, mesuré à l'écran (lauf du 05.09, rendu S73) :
//    « Tentative réelle de semis d'un véhicule témoin P-KETTE-S73-01 :
//      formulaire ouvert, Kennzeichen et date TÜV saisis et relus corrects,
//      Speichern cliqué — mais le véhicule N'A PAS PERSISTÉ. Le message de
//      refus éventuel n'a pas été capturé : cause exacte non isolée. »
//
//  La cause, elle, est dans l'écran. `FahrzeuglisteTab` empile, DANS CET
//  ORDRE : la section « EINSTELLUNGEN — VERBRAUCH (AUTO & BUS) », qui porte
//  un bouton d'enregistrement, puis la section « FUHRPARK — FAHRZEUGE », où
//  s'ouvre le formulaire « ＋ Fahrzeug hinzufügen », qui porte le SIEN. Les
//  deux disaient exactement le même mot, dans la même classe
//  (`btn-prim fp-einst-btn`). Qui vise le second et attrape le premier
//  n'enregistre pas son véhicule — ET RÉÉCRIT UN RÉGLAGE DE TOUTE LA MAISON
//  (Verbrauch Auto/Bus) sans l'avoir demandé. C'est le n°145 : le bouton
//  nomme sa tâche, le geste affiché est le geste réel.
//
//  CE QUI EST MESURÉ : le texte de l'écran lui-même (KETTE) — l'ordre des
//  deux blocs dans le document, et le fait qu'aucun libellé ne se répète.
//  Ce que le banc NE dit pas : que le formulaire enregistre (c'est le rôle
//  de repository.test.js#speichern) — seulement qu'on peut le viser.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ECRAN = readFileSync(
  join(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");

// Les deux blocs, découpés à leur frontière réelle dans le fichier.
const iEinst = ECRAN.indexOf("function VerbrauchEinstellungen");
const iForm = ECRAN.indexOf("function FahrzeugFormular");
const iTab = ECRAN.indexOf("function FahrzeuglisteTab");
const BLOC_EINST = ECRAN.slice(iEinst, iForm);
const BLOC_FORM = ECRAN.slice(iForm, iTab);
// 06.09.2026 · S45, seconde confirmation KONF2 — DÉFAUT D'INSTRUMENT, corrigé
// dans le banc et dit. Ce découpage-ci n'était PAS « à sa frontière réelle »
// comme ses deux voisins : c'était une fenêtre de 6000 signes comptés depuis
// le début de la fonction. `<FahrzeugFormular` vivait au signe 5699 — à 300
// d'un rouge. Une phrase ajoutée plus haut dans la MÊME fonction (ici le
// `catch` qui donne enfin une voix au refus de suppression) poussait le repère
// au-delà du mur et faisait rougir un banc dont l'objet — l'ORDRE des deux
// blocs — n'avait pas bougé d'un iota. Le bloc se découpe désormais comme les
// autres, à la fonction suivante : 14 257 signes au lieu de 6 000, la
// frontière est celle du langage et plus celle d'un nombre rond.
const iNachTab = ECRAN.indexOf("\nfunction ", iTab + 10);
const BLOC_TAB = ECRAN.slice(iTab, iNachTab > -1 ? iNachTab : undefined);

/** Tous les libellés de bouton d'un bloc, tels que l'écran les rend. */
const knopfTexte = (src) =>
  [...src.matchAll(/<button[^>]*>\{tt\("([^"]+)"\)\}<\/button>/g)].map((m) => m[1]);

describe("S73 · Fuhrpark — le bouton nomme sa tâche (n°145)", () => {
  it("SAIN — les trois blocs de l'écran sont bien ceux que le banc croit lire", () => {
    expect(iEinst, "VerbrauchEinstellungen").toBeGreaterThan(-1);
    expect(iForm, "FahrzeugFormular").toBeGreaterThan(-1);
    expect(iTab, "FahrzeuglisteTab").toBeGreaterThan(-1);
    // Le banc dit maintenant OÙ s'arrête le troisième bloc, au lieu de le
    // supposer : sans cette ligne, un découpage faux se lisait comme un défaut.
    expect(iNachTab, "la fonction qui suit FahrzeuglisteTab borne le bloc").toBeGreaterThan(iTab);
    expect(BLOC_EINST).toContain("EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)");
    expect(BLOC_FORM).toContain("Fahrzeug hinzufügen");
  });

  it("① les DEUX blocs coexistent dans la même page, réglages EN PREMIER", () => {
    // C'est cet ordre qui fait le piège : le premier « Speichern » du document
    // est celui des réglages, pas celui du formulaire ouvert plus bas.
    const iEinstDansTab = BLOC_TAB.indexOf("<VerbrauchEinstellungen");
    const iFormDansTab = BLOC_TAB.indexOf("<FahrzeugFormular");
    expect(iEinstDansTab, "les réglages sont rendus dans l'onglet").toBeGreaterThan(-1);
    expect(iFormDansTab, "le formulaire aussi").toBeGreaterThan(-1);
    expect(iEinstDansTab).toBeLessThan(iFormDansTab);
  });

  it("② le bouton des réglages dit VERBRAUCH — plus jamais « Speichern » nu", () => {
    expect(knopfTexte(BLOC_EINST)).toContain("Verbrauch speichern");
    expect(knopfTexte(BLOC_EINST), "le mot nu revenait à mentir sur le geste")
      .not.toContain("Speichern");
  });

  it("③ le bouton du formulaire dit FAHRZEUG — et garde son Abbrechen", () => {
    const t = knopfTexte(BLOC_FORM);
    expect(t).toContain("Fahrzeug speichern");
    expect(t, "on n'a pas retiré la sortie de secours").toContain("Abbrechen");
    expect(t).not.toContain("Speichern");
  });

  it("④ AUCUN des deux libellés d'enregistrement ne se répète dans l'écran", () => {
    for (const mot of ["Verbrauch speichern", "Fahrzeug speichern"]) {
      const n = [...ECRAN.matchAll(new RegExp(`\\{tt\\("${mot}"\\)\\}<\\/button>`, "g"))].length;
      expect(n, `« ${mot} » doit être unique dans l'écran`).toBe(1);
    }
  });

  it("⑤ le refus du formulaire reste écrit À L'ENDROIT DE LA SAISIE (S11)", () => {
    // Ce que S73 n'a pas pu lire : le motif du refus. Il est là, il ne doit
    // pas repartir avec cette correction-ci.
    expect(BLOC_FORM).toContain("fp-form-fehler");
    expect(BLOC_FORM).toContain("setFehler(");
  });
});
