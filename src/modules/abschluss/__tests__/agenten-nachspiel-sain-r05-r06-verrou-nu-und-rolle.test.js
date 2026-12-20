// ============================================================
//  R05 / R06 · REJEU DE DEUX « SAINS » DU VERROU DU MOIS DE PAIE
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de Proprietaire). Deux verdicts du
//  02-03.09 ont ete rendus en LISANT le code, l'un et l'autre appuyes sur un
//  `grep` : « un verrou pose SANS photo est refuse » (R05, seizieme it.fails,
//  assertion inversee faute de producteur) et « aucune source de l'app ne
//  ferme ni ne rouvre un mois sans se nommer » (R06 ⑥). Un grep n'est pas une
//  mesure : on rejoue ici les DEUX etats denonces par les portes reelles du
//  depot, sur le magasin memoire.
//
//  CE QUE LE REJEU A TROUVE.
//   · R05 « le drapeau nu » — SAIN, et l'affirmation est plus forte que
//     prevue : la porte accepte un verrou sans photo (le module lui-meme
//     l'emprunte ainsi), et surtout elle N'EFFACE PLUS la photo d'avant. Les
//     deux moities sont jouees : le mois nu se ferme, et les 709,29 EUR
//     arretes en aout survivent a une refermeture sans photo.
//   · R06 ⑥ « l'appelant qui ne se nomme pas n'est pas juge » — LE TROU EST
//     FERME depuis Q26/Q29 (repository.js l.44 : `!rolle` refuse). Le rejeu
//     l'EXERCE aux deux portes au lieu de lire `rolleFehler`, et garde en
//     plus le marcheur de l'arbre de PRODUCTION : le jour ou une porte de
//     l'app fermerait ou leverait un mois de paie sans profil, ce banc rougit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../logic.js";

// 24.09.2026 — LE CHARGEMENT SE PAIE AVANT QUE LA MONTRE PARTE. `schliessen`
//  charge, depuis la décision ⑤ du 12.09, le dépôt de la documentation, dont
//  `monatArchivieren` charge à son tour SEIZE dépôts de module en imports
//  dynamiques, un par Abteilung. Le PREMIER essai de ce fichier payait cette
//  transformation dans ses vingt secondes et mourait en « Test timed out » sous
//  charge (suite du 24.09 : 25,9 s, zéro assertion fausse), les suivants
//  passaient. Même remède que n231 (fenêtre Dokumentation) : une ligne, ici,
//  et surtout PAS un relèvement de délai — une garde qu'on desserre ne mesure
//  plus rien — ni un préchauffage global dans setupFiles, que les 141 fichiers
//  du module paieraient sans en avoir besoin.
await import("../../dokumentation/repository.js");

const MONAT = "2026-04";
const ROLLE = "master";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const lohnRes = (brutto) => ({
  rows: [{}, {}],
  summe: { mitarbeiter: 2, count: 20, netMin: 12000, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: brutto, abzuege: 0, auszahlung: brutto },
});

// ============================================================
//  R05 · LE DRAPEAU NU — CE QU'IL FAIT, ET CE QU'IL NE DETRUIT PLUS
// ============================================================
describe("R05 · SAIN — un verrou pose SANS photo est accepte, et il n'efface rien", () => {
  it("le mois se ferme sans photo — c'est la porte que le module emprunte partout", async () => {
    // L'etat denonce (« un drapeau sans photo ne protege rien ») demandait de
    // REFUSER cette pose. Joue : le refus aurait casse la porte que le module
    // lui-meme emprunte — `schliessen({ monat, akteur })` — sans qu'aucune
    // source de l'app ne produise jamais l'etat (l'unique appelant,
    // MonatsAbschluss.jsx l.82-86, passe TOUJOURS `schnappschuss({...})`, qui
    // rend toujours un objet).
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: ROLLE });
    expect(a.status).toBe("geschlossen");
    expect(a.schnappschuss, "aucune photo n'existait : le champ est null, pas invente").toBe(null);
  });

  it("l'unique appelant applicatif, lui, apporte TOUJOURS sa photo", async () => {
    // On rejoue le geste de l'ecran, avec l'expression exacte de l'appelant.
    const photo = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29), pruefung: null });
    expect(photo, "`schnappschuss()` rend toujours un objet, jamais null").toBeTruthy();
    const a = await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Chefin", rolle: ROLLE, schnappschuss: photo });
    expect(a.schnappschuss.lohn.brutto).toBe(709.29);
  });

  it("LE VRAI DEFAUT DERRIERE LA PREUVE — un drapeau nu ne detruit plus la photo d'avant", async () => {
    // Aout ferme a 709,29 EUR, rouvert pour corriger un Abzug, referme par un
    // appelant NU (script, porte legacy, reprise apres panne). L'ancienne
    // regle (`schnappschuss: schnappschuss || null`) ecrasait les 709,29 : la
    // porte d'export rendait « geschlossen;;;; » et l'ecart partait chez le
    // Steuerberater sans un mot.
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: ROLLE,
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }) });
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Lohn", rolle: ROLLE, grund: "Abzug korrigiert" });
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lohn", rolle: ROLLE });

    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.status).toBe("geschlossen");
    expect(a.schnappschuss, "la photo heritee tient").toBeTruthy();
    expect(a.schnappschuss.lohn.brutto).toBe(709.29);
    // Et l'ecart avec aujourd'hui reste MONTRABLE — c'est tout l'interet.
    const ecart = abweichungZumSchnappschuss(a.schnappschuss, lohnRes(759.91));
    expect(ecart, "l'ecart se calcule encore").toBeTruthy();
    expect(Object.values(ecart).some((v) => JSON.stringify(v).includes("50.62")),
      "les 50,62 EUR d'ecart sont nommes quelque part dans le releve : "
      + JSON.stringify(ecart)).toBe(true);
  });
});

// ============================================================
//  R06 ⑥ · L'APPELANT QUI NE SE NOMME PAS
// ============================================================
describe("R06 ⑥ · SAIN — nul ne fige ni ne leve un mois de paie sans se nommer", () => {
  it("la porte REFUSE la fermeture d'un appelant sans profil", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    expect(await abschlussRepository.fuerMonat(MONAT), "et rien n'est ecrit").toBe(null);
  });

  it("la porte REFUSE aussi la levee — le geste jumeau passe la meme garde", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: ROLLE });
    await expect(abschlussRepository.oeffnen({ monat: MONAT, akteur: "Skript", grund: "weil" }))
      .rejects.toThrow(/Rolle fehlt/);
    expect((await abschlussRepository.fuerMonat(MONAT)).status,
      "le mois est reste ferme").toBe("geschlossen");
  });

  it("un profil VIDE (\"\", null) ne passe pas non plus — la garde n'a pas de trou", async () => {
    for (const nul of ["", null, undefined, 0])
      await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "X", rolle: nul }))
        .rejects.toThrow(/Rolle fehlt/);
  });

  it("un profil qui EXISTE mais n'a pas le droit est refuse en le nommant", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Fahrer", rolle: "fahrer" }))
      .rejects.toThrow(/schliessen einen Monat/);
  });

  it("la surcharge de la matrice est LUE : retirer la Lohnbuchhaltung ferme la porte", async () => {
    const ohneLohn = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Lohn",
      rolle: "lohn", schreibRechte: ohneLohn })).rejects.toThrow(/schliessen einen Monat/);
    // et la meme surcharge qui AJOUTE la Verwaltung ouvre la porte
    const mitVw = { abschluss: ["master", "chefin", "lohn", "verwaltung"] };
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Verwaltung",
      rolle: "verwaltung", schreibRechte: mitVw });
    expect(a.status).toBe("geschlossen");
  });

  // ------------------------------------------------------------
  //  LE GARDE-FOU : l'ARBRE DE PRODUCTION, marche a chaque execution.
  //  Le grep du 02.09 comptait les appels une fois, a la main. Celui-ci
  //  rougit le jour ou une porte de l'app appelle `schliessen`/`oeffnen`
  //  sans passer `rolle` — sans qu'il faille refaire le comptage.
  // ------------------------------------------------------------
  it("aucune source de PRODUCTION n'appelle les deux portes sans `rolle`", () => {
    const racine = path.resolve(process.cwd(), "src");
    const fichiers = [];
    (function marche(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") marche(p); }
        else if (/\.(js|jsx)$/.test(e.name) && !/\.test\.jsx?$/.test(e.name)) fichiers.push(p);
      }
    })(racine);

    const appels = [];
    for (const f of fichiers) {
      const src = fs.readFileSync(f, "utf8");
      if (!src.includes("abschlussRepository")) continue;
      // L'appel s'ecrit sur plusieurs lignes : on prend la fenetre qui va de
      // l'ouverture de l'accolade jusqu'a la parenthese fermante.
      for (const m of src.matchAll(/abschlussRepository\.(schliessen|oeffnen)\s*\(([\s\S]{0,400}?)\)\s*;/g)) {
        const rel = path.relative(racine, f).replace(/\\/g, "/");
        appels.push({ ou: `${rel} · ${m[1]}`, nomme: /\brolle\s*:/.test(m[2]) });
      }
    }
    expect(appels.length, "la mesure n'est pas vide : les appels de production sont trouves")
      .toBeGreaterThanOrEqual(2);
    expect(appels.filter((a) => !a.nomme).map((a) => a.ou),
      "un appelant nu figerait la paie sans que personne ait a en repondre").toEqual([]);
  });
});
