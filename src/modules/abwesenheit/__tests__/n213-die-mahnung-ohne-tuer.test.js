// ============================================================
//  n°213 — L'APP RELANÇAIT POUR UNE PIÈCE QUE PERSONNE NE POUVAIT DÉPOSER.
//
//  RÉFÉRENCE — la promesse, verbatim à l'écran `Abwesenheiten` :
//    « Die Krankmeldung gilt — die AU darf NACHGEREICHT werden. Nichts wird
//      blockiert und nichts einbehalten; erinnert wird nach 3, 7 und 14
//      Tagen. Diese Liste zeigt AUCH vergangene Zeiträume: ein Vorgang ohne
//      Beleg verschwindet nicht, weil das Datum vorbei ist. »
//
//  MESURÉ le 17.08.2026 — balayage exhaustif, pas un fichier : 32 portes
//  `type="file"` dans tout `src/**`. UNE SEULE nomme l'AU
//  (`App.jsx:9240`), et elle vit dans le formulaire de déclaration
//  INITIALE — un formulaire qui CRÉE une Krankmeldung, il n'en complète
//  jamais une existante. Côté Disposition, l'AU se TÉLÉCHARGE seulement
//  (`a.fileId && openAU(a)`). Et la porte ne pouvait pas exister sans
//  `input file` (P4) : les seules écritures de `fileId` sur un Antrag après
//  sa création sont des SUPPRESSIONS (`fileId:null` à la libération).
//
//  FAMILLE (iii) — LA PROMESSE SANS PORTE, et sa forme la plus coûteuse :
//  ce n'est pas un déclencheur qui rate sa cible (n°210) ni un seuil que
//  personne ne compte (n°211) — c'est un FAIT DU MONDE (l'AU apportée le
//  lendemain, en papier au bureau) qui n'a aucun moyen d'entrer. La relance
//  part à 3, 7 puis 14 jours, l'escalade suit vers `verwaltung` et `lohn`,
//  et la liste ne peut que grandir. Troisième occurrence du motif du n°205.
//
//  LA RÈGLE VIT DANS LE MODULE, pas dans l'écran : décider si un dossier
//  peut recevoir sa pièce est une règle métier — même choix que pour les
//  étages de relance, et même raison.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  auNachreichenFehler, mitAuNachgereicht,
  krankOhneAU, AU_MAHN_STUFEN, AU_ESKALATION_EMPFAENGER,
} from "../logic.js";

const HEUTE = new Date("2026-08-17T12:00:00");
const krank = (o = {}) => ({
  id: "a1", typ: "krank", status: "genehmigt", name: "FINALTEST-MA-03",
  von: "2026-08-03", bis: "2026-08-05", fileId: null, ...o,
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle du « nachreichen », seule.
// ---------------------------------------------------------------
describe("n213 · UNIT — la porte s'ouvre, et elle sait dire non", () => {

  it("un Krank sans AU accepte sa pièce — c'est TOUT le défaut", () => {
    expect(auNachreichenFehler(krank(), { fileId: "f9" })).toBeNull();
  });

  it("sans fichier, il n'y a rien à rattacher", () => {
    expect(auNachreichenFehler(krank(), { fileId: "" })).toBe("Ohne Datei kann nichts nachgereicht werden");
    expect(auNachreichenFehler(krank(), {})).toBeTruthy();
  });

  it("une AU déjà fournie n'est pas un brouillon — on ne l'écrase pas", () => {
    expect(auNachreichenFehler(krank({ fileId: "alt" }), { fileId: "neu" }))
      .toBe("Für diese Krankmeldung liegt bereits eine AU vor");
  });

  it("un Urlaub ne porte pas d'AU", () => {
    expect(auNachreichenFehler(krank({ typ: "urlaub" }), { fileId: "f9" }))
      .toBe("Nur eine Krankmeldung trägt eine AU-Bescheinigung");
  });

  it("un dossier introuvable se dit, il ne se devine pas", () => {
    expect(auNachreichenFehler(null, { fileId: "f9" })).toBe("Krankmeldung nicht gefunden");
    expect(auNachreichenFehler(undefined, { fileId: "f9" })).toBeTruthy();
  });

  // DÉCISION ÉCRITE : on n'exige PAS `genehmigt`. Une AU apportée avant la
  // décision reste une AU ; la refuser obligerait le bureau à attendre pour
  // classer un papier qu'il a déjà en main.
  it("une AU apportée avant la décision est acceptée", () => {
    expect(auNachreichenFehler(krank({ status: "eingereicht" }), { fileId: "f9" })).toBeNull();
  });

  it("la pièce se pose sur LE bon dossier, et sur lui seul", () => {
    const liste = [krank({ id: "a1" }), krank({ id: "a2" })];
    const apres = mitAuNachgereicht(liste, "a2", { fileId: "f9", fname: "AU.pdf", akteur: "Verwaltung" });
    expect(apres[0].fileId, "le voisin ne bouge pas").toBeNull();
    expect(apres[1].fileId).toBe("f9");
    expect(apres[1].fname).toBe("AU.pdf");
    expect(liste[1].fileId, "l entree d origine n est pas mutee").toBeNull();
  });

  it("QUI l'a apportée et QUAND — sinon un papier apparaît sans auteur", () => {
    const [a] = mitAuNachgereicht([krank()], "a1",
      { fileId: "f9", fname: "AU.pdf", akteur: "Verwaltung", jetzt: "2026-08-17T09:00:00.000Z" });
    expect(a.auNachgereicht).toEqual({ am: "2026-08-17T09:00:00.000Z", von: "Verwaltung" });
  });

  it("un nom de fichier vide ne produit pas une pièce sans nom", () => {
    const [a] = mitAuNachgereicht([krank()], "a1", { fileId: "f9", fname: "  " });
    expect(a.fname).toBe("AU-Bescheinigung");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la porte éteint la relance, et l'écran la porte.
//    logique  -> relance   (`mitAuNachgereicht` -> `krankOhneAU`)
//    logique  -> ecran     (`AbwesenheitenView` appelle les deux)
//    ecran    -> ecrivain  (`App.jsx` passe `setAntraege`, seul ecrivain)
//  Le voisin aval est le monolithe : on le lit en SOURCE, commentaires
//  retires, et on mesure par STRUCTURE (I11).
// ---------------------------------------------------------------
const ohneKommentare = (p) => readFileSync(p, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n213 · KETTE — déposer la pièce éteint la relance", () => {

  it("AVANT : le dossier est réclamé, avec son étage — l'état mesuré", () => {
    const [f] = krankOhneAU([krank()], HEUTE);
    expect(f, "sans entree ce test ne mesurerait rien").toBeTruthy();
    expect(f.tage, "du 03.08 au 17.08").toBe(14);
    expect(f.stufe.tage, "dernier etage : la Verwaltung est saisie").toBe(14);
    expect(AU_MAHN_STUFEN.map((s) => s.tage)).toEqual([3, 7, 14]);
    expect(AU_ESKALATION_EMPFAENGER).toEqual(["verwaltung", "lohn"]);
  });

  // LE CŒUR : une seule variable entre les deux mesures — la pièce (P5).
  it("APRÈS : la relance s'éteint, et la liste peut enfin se vider", () => {
    const apres = mitAuNachgereicht([krank()], "a1", { fileId: "f9", fname: "AU.pdf", akteur: "Verwaltung" });
    expect(krankOhneAU(apres, HEUTE)).toEqual([]);
  });

  it("elle n'éteint QUE le sien — les autres restent réclamés", () => {
    const liste = [krank({ id: "a1" }), krank({ id: "a2", name: "P-TEST36-ANDERER" })];
    const apres = mitAuNachgereicht(liste, "a1", { fileId: "f9" });
    const offen = krankOhneAU(apres, HEUTE);
    expect(offen.map((x) => x.id)).toEqual(["a2"]);
  });

  it("l'ECRAN tient la porte : il importe la règle et rend un input fichier", () => {
    const src = ohneKommentare("src/modules/abwesenheit/components/AbwesenheitenView.jsx");
    expect(src, "la regle vient du module, pas d une copie locale")
      .toMatch(/auNachreichenFehler[\s\S]{0,80}mitAuNachgereicht/);
    expect(src, "une porte, pas seulement un compteur").toMatch(/type="file"/);
    expect(src, "la convention maison : prepFile puis saveFile").toMatch(/prepFile/);
    expect(src).toMatch(/saveFile/);
    // n°158 : aucun acte sans trace — et n°210 : dans SON domaine.
    expect(src).toMatch(/logEreignis/);
    expect(src).toMatch(/domaene:\s*"antraege"/);
    // n°119 : ce qui a des consequences attend le verdict de l ecriture.
    expect(src).toMatch(/const ok = await setAntraege/);
  });

  it("le MONOLITHE fournit l'écrivain — sans lui la porte serait décorative", () => {
    const src = ohneKommentare("src/legacy/App.jsx");
    const bloc = src.slice(src.indexOf("<AbwesenheitenView"), src.indexOf("<AbwesenheitenView") + 400);
    expect(bloc, "AbwesenheitenView doit etre rendu").toBeTruthy();
    expect(bloc, "l unique ecrivain de state:antraege").toMatch(/setAntraege=\{props\.setAntraege\}/);
    expect(bloc, "et de quoi parler a l utilisateur").toMatch(/toast=\{props\.toast\}/);
  });
});
