// ============================================================
//  BAU-E · 04.09.2026 — L'ARGENT DU CARBURANT PARTAIT AU PREMIER CLIC.
//
//  RÈGLE DE LE PROPRIÉTAIRE (04.09) : avant un acte TRÈS IMPORTANT, la boîte de la
//  maison demande « Bist du sicher ? » ; avant un acte IRRÉVERSIBLE elle dit
//  EN PLUS que c'est irréversible.
//
//  DÉCISION DE LA SESSION (§F de l'audit du 04.09) : les décisions d'ARGENT
//  prises d'un clic — accepter / refuser une Kraftstoff-Anfrage — reçoivent la
//  question SANS le mot d'irréversibilité. Elles restent révisables : les deux
//  portes de retour (`wiederOeffnen`, `korrigieren` — le RevisionKnopf du même
//  fichier) ont été posées le matin même. Dire « unwiderruflich » là où le
//  chemin du retour existe userait le mot là où il est vrai.
//
//  CE QUE CE BANC TIENT, dans l'ORDRE, sur le TEXTE du composant (KETTE —
//  `AnfrageKarte` vit derrière `useState`, il ne se rend pas sans hôte) :
//    ① la question existe et NOMME l'homme, la mission et le montant ;
//    ② elle vient APRÈS les gardes (document ouvert, montant, Notiz Pflicht)
//       et AVANT le magasin — on ne demande pas de confirmer un acte qui
//       n'aura pas lieu, et on n'écrit pas avant d'avoir la réponse ;
//    ③ un « non » arrête tout ;
//    ④ l'okLabel nomme l'acte (n°145), jamais un « OK » ;
//    ⑤ AUCUN mot d'irréversibilité, et la porte de retour existe vraiment ;
//    ⑥ le motif du refus, déjà Pflicht à l'écran, est RAPPELÉ — jamais
//       redemandé dans un second champ ;
//    ⑦ il ne reste AUCUN chemin direct vers `annehmen`/`ablehnen`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..",
  "components", "LeitstandAnfragen.jsx"), "utf8");

/** Le corps d'une des deux décisions, de sa déclaration à son acte. */
const bloc = (nom, acte) => {
  const i = SRC.indexOf(`const ${nom} = async () => {`);
  expect(i, `${nom} existe toujours`).toBeGreaterThan(0);
  const j = SRC.indexOf(acte, i);
  expect(j, `${nom} appelle toujours ${acte}`).toBeGreaterThan(i);
  return SRC.slice(i, j);
};
const IRREVERSIBLE = /unwiderruflich|endgültig|nicht rückgängig|kann nicht rückgängig/i;

describe("§F · Kraftstoff — `frage` est câblée", () => {
  it("le module de la question est importé (plus aucun `window.confirm`)", () => {
    expect(SRC).toContain('import { frage } from "../../../lib/frage.js";');
    expect(SRC).not.toMatch(/window\.confirm|window\.prompt/);
  });

  it("l'objet de la décision est calculé UNE fois pour les deux boîtes", () => {
    // Deux calculs séparés dériveraient : la boîte du refus finirait par
    // nommer autre chose que celle de l'acceptation.
    expect(SRC).toContain('const wer = a.name || a.maId || "—";');
    expect(SRC).toContain("const schichtLabel = a.besonderheit");
  });
});

describe("§F · « Annehmen & senden » — la question avant l'argent", () => {
  const b = () => bloc("tuAnnehmen", "await annehmen({");

  it("① la boîte NOMME l'homme, la mission et le montant libéré", () => {
    expect(b()).toContain('titel: tt("Anfrage freigeben?")');
    expect(b()).toContain("text: `${wer} · ${schichtLabel} · ${euro(b)}`");
  });

  it("② elle vient APRÈS les trois gardes et AVANT le magasin", () => {
    const t = b();
    const beleg = t.indexOf("if (!dateiGeprueft)");
    const betrag = t.indexOf("if (!(b >= 0))");
    const notiz = t.indexOf("if (!clean(notiz))");
    const boite = t.indexOf("await frage({");
    expect(beleg).toBeGreaterThan(-1);
    expect(betrag).toBeGreaterThan(beleg);
    expect(notiz).toBeGreaterThan(betrag);
    expect(boite, "la question ne se pose pas pour un acte déjà refusé")
      .toBeGreaterThan(notiz);
    // `await annehmen({` est la borne du bloc : la boîte le précède par
    // construction — ce que la borne elle-même prouve.
    expect(t).toContain("setBusy(true);");
  });

  it("③ un « non » arrête tout", () => {
    expect(b()).toMatch(/if \(!await frage\(\{[\s\S]*?\}\)\) return;/);
  });

  it("④ l'okLabel nomme l'acte (n°145)", () => {
    expect(b()).toContain('okLabel: tt("Ja, freigeben")');
    expect(b()).toContain("gefahr: true");
  });

  it("⑤ PAS de mot d'irréversibilité — la boîte DIT que ça se reprend", () => {
    expect(b(), "la décision reste révisable : le dire faux userait le mot vrai")
      .not.toMatch(IRREVERSIBLE);
    expect(b()).toContain('tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden.")');
    expect(SRC, "la porte de retour doit exister pour justifier cette phrase")
      .toContain("const tuKorrigieren = async () => {");
  });

  it("⑥ la Notiz déjà Pflicht est RAPPELÉE, jamais redemandée", () => {
    expect(b()).toContain('`${tt("Notiz")}: „${clean(notiz)}“`');
    expect(b(), "un second champ pour le même texte apprend à cliquer sans lire")
      .not.toContain("eingabe:");
  });
});

describe("§F · « Ablehnen » — la question avant le refus", () => {
  const b = () => bloc("tuAblehnen", "await ablehnen({");

  it("① la boîte NOMME l'homme, la mission et le montant en jeu", () => {
    expect(b()).toContain('titel: tt("Anfrage ablehnen?")');
    expect(b()).toContain("text: `${wer} · ${schichtLabel} · ${a.betragVorschlag != null ? euro(a.betragVorschlag) : \"—\"}`");
  });

  it("② elle vient APRÈS les gardes (Beleg ouvert, motif Pflicht)", () => {
    const t = b();
    const beleg = t.indexOf("if (!dateiGeprueft)");
    const motif = t.indexOf("if (!clean(grund))");
    const boite = t.indexOf("await frage({");
    expect(beleg).toBeGreaterThan(-1);
    expect(motif).toBeGreaterThan(beleg);
    expect(boite).toBeGreaterThan(motif);
  });

  it("③ un « non » arrête tout", () => {
    expect(b()).toMatch(/if \(!await frage\(\{[\s\S]*?\}\)\) return;/);
  });

  it("④ l'okLabel nomme l'acte (n°145)", () => {
    expect(b()).toContain('okLabel: tt("Ja, ablehnen")');
    expect(b()).toContain("gefahr: true");
  });

  it("⑤ PAS de mot d'irréversibilité — le refus se rouvre", () => {
    expect(b()).not.toMatch(IRREVERSIBLE);
    expect(b()).toContain('tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden.")');
    expect(SRC, "`wiederOeffnen` est la porte de retour du refus")
      .toContain("const tuWiederOeffnen = async () => {");
  });

  it("⑥ le motif SAISI est rappelé — la boîte n'ouvre PAS un second champ", () => {
    expect(b()).toContain('`${tt("Ablehnungsgrund")}: „${clean(grund)}“`');
    expect(b(), "le motif est déjà Pflicht à l'écran (`disabled` + garde)")
      .not.toContain("eingabe:");
  });
});

describe("§F · aucun chemin direct ne reste ouvert", () => {
  it("⑦ `annehmen` et `ablehnen` ne s'appellent QU'une fois chacun", () => {
    expect((SRC.match(/await annehmen\(\{/g) || []).length, "un seul appel, gardé").toBe(1);
    expect((SRC.match(/await ablehnen\(\{/g) || []).length, "un seul appel, gardé").toBe(1);
  });

  it("⑦ les deux boutons passent par les fonctions gardées, pas par le magasin", () => {
    expect(SRC).toContain("onClick={tuAnnehmen}");
    expect(SRC).toContain("onClick={tuAblehnen}");
    expect(SRC).not.toMatch(/onClick=\{\(\) => (annehmen|ablehnen)\(/);
  });

  // 11.09.2026 (S38, « un refus exige son motif ») — CE QUE CE CAS GARDE, ET
  // CE QU'IL NE DOIT PAS GARDER. Il gardait le verrou en épinglant la LIGNE
  // ENTIÈRE, espaces compris. Le jour où le bouton a reçu son `title` — le
  // verrou intact, un mot de plus pour l'homme — le cas est devenu rouge.
  // Un garde qui interdit d'AJOUTER une phrase ne garde plus une règle, il
  // garde une mise en page. Les deux mesures sont donc séparées : le VERROU
  // (le couple `disabled` / `onClick`, quelle que soit la coupure de ligne)
  // et, en plus, le MOTIF qui doit maintenant l'accompagner.
  it("les verrous existants ne sont pas désarmés", () => {
    expect(SRC, "on ne décide pas sans avoir ouvert le justificatif")
      .toMatch(/<button className="bst-ok" disabled=\{!dateiGeprueft\}[\s\S]{0,220}?onClick=\{\(\) => setModus\("annehmen"\)\}>/);
    expect(SRC)
      .toMatch(/<button className="bst-nein" disabled=\{!dateiGeprueft\}[\s\S]{0,220}?onClick=\{\(\) => setModus\("ablehnen"\)\}>/);
  });

  it("et le refus dit pourquoi — la même phrase que la garde du clic", () => {
    const phrase = "Bitte zuerst den hochgeladenen Beleg öffnen";
    expect(SRC.split(`title={dateiGeprueft ? "" : tt("${phrase}")}`).length - 1,
      "les deux boutons de décision portent le motif").toBe(2);
  });
});
