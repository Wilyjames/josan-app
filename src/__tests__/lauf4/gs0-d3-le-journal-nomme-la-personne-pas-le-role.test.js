// ============================================================
//  LAUF 4 · GS-0 · D3 ④ — LE POSTFACH DU FUHRPARK JOURNALISAIT UN RÔLE.
//
//  LA PREUVE, ET LA DÉCISION DÉJÀ PRISE. Cellule AUDIT de
//  `fuhrparkRepository.fahrzeugDokumentAnlegen` (BEWEIS-BANC-2026-11-28:294) :
//    « aucune entrée au nom de "VT2609 Fuhrpark · Dennis Baum"
//      (vus : Fuhrpark-Manager) »
//  et la ligne mesurée du Verlauf : `{aktion:"fahrzeug_dokument_angelegt",
//  akteur:"Fuhrpark-Manager", rolle:"fuhrpark"}`. **`rolle` était déjà juste** —
//  donc la session ÉTAIT connue, et seule la colonne `akteur` recevait un rôle.
//
//  CE N'EST PAS MOI QUI LE DÉCIDE : M4 tient ce rouge ouvert exprès
//  (`banc/pruefer.mjs:124-128`, M4-AUDIT:78 du 15.10) — « DEUX CAS RESTENT
//  ROUGES ET LE DOIVENT : "Dennis Baum" contre "Fuhrpark-Manager",
//  "p-rolle-qm" contre "Qualitätsmanagement VT2609". Le journal y enregistre un
//  RÔLE là où il doit enregistrer une personne. **Les absorber serait éteindre
//  le défaut au lieu de le montrer.** » La règle de la maison est plus ancienne
//  encore (n°159, `verlauf.js:317` : « la personne d'abord ; un rôle passé par
//  l'appelant ne la remplace pas — il rejoint `rolle`, sa vraie colonne »), et
//  elle était INOPÉRANTE ici parce qu'`akteurPerson("Fuhrpark-Manager")` rend
//  une valeur : la chaîne ressemble à un nom, donc elle gagne sur la session.
//
//  LE CORRECTIF, et pourquoi il ne régresse rien. `FuhrparkBereich` calcule
//  déjà la bonne valeur à sa l.2266 — `akteurPerson(verlaufAkteur()) ||
//  DROLE_LABEL[drole] || "Fuhrpark"` : la personne de session d'abord, le
//  libellé du rôle EN REPLI. Les quatre `FahrzeugPostfach` reçoivent donc
//  `wer={akteur}` au lieu du littéral ; sans session nommée, l'affichage et le
//  journal gardent exactement ce qu'ils avaient.
//
//  CE QUI NE CHANGE PAS, ET C'EST UNE DÉCISION, PAS UN OUBLI : les deux
//  `FahrzeugProtokollSheet` gardent `wer="Fuhrpark-Manager"`. Q58 (02.09.2026)
//  a tranché que la Rückgabe se SIGNE du rôle, pour la distinguer du flux QR
//  self-service où seul le conducteur signe. Signer un protocole et journaliser
//  un dépôt ne sont pas le même acte.
//
//  CE CORRECTIF NE REND PAS LA CELLULE VERTE, et il faut le dire : le geste du
//  banc apporte son propre `wer`, inscrit dans le registre
//  (`kontrollen.mjs:1778`, `"wer":"Fuhrpark-Manager"`, recopié du Drehbuch
//  `DREHBUCH-14-TAGE.md:435`) et dans `drehbuch/2026-11-28.kontrolle.json`.
//  Le joueur n'appelle pas l'écran. Le rouge ne tombera donc qu'avec cette
//  entrée de registre — **K2/K4** — ou chez le juge. Ce qui est réparé ici est
//  le défaut de PRODUCTION que M4 refusait d'absorber.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");

const PERSONNE = { name: "VT2609 Fuhrpark · Dennis Baum", drole: "fuhrpark", rolle: "fuhrpark" };
const SCHIRM = "src/modules/fuhrpark/components/FuhrparkBereich.jsx";

async function ligneDuDepot() {
  const l = (await verlaufListe()) || [];
  return l.find((e) => e.aktion === "fahrzeug_dokument_angelegt") || null;
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur(PERSONNE);
  await S.sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-gs0", kennzeichen: "AB-VT 2608", name: "Sprinter" }], dokumente: [] });
});

describe("LAUF 4 · GS-0 · D3 ④ le journal nomme la personne, pas le rôle", () => {
  it("① avec la personne : le Verlauf porte la personne, et `rolle` reste le rôle", async () => {
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: "fz-gs0", art: "fahrzeugschein", titel: "Fahrzeugschein",
      dateiId: "file-gs0", dateiName: "schein.pdf", wer: PERSONNE.name, rolle: "fuhrpark",
    });
    const e = await ligneDuDepot();
    expect(e).toBeTruthy();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.akteur).not.toBe("Fuhrpark-Manager");
  });

  // ② RETOURNÉ PAR M4 VERLAUF (14.11.2026, train 42, F4 — décision de M4 à 12:39Z,
  //  comme P52 l'a fait pour ① du témoin voisin). Ce test TENAIT le défaut ouvert
  //  exprès : « le rôle gagne sur la session parce qu'il RESSEMBLE à un nom, n°159
  //  inopérant ». F4 le ferme à la PORTE : `fahrzeugDokumentAnlegen` ne dicte plus
  //  `akteur` (fuhrpark/repository.js:1181), donc la mention du dossier ne peut
  //  plus occuper la colonne de la personne. Rien n'est perdu : elle reste sur la
  //  fiche et dans `details.wer`, et c'est l'acteur de session qui est nommé.
  //  Aucune assertion retirée : les deux phrases sont gardées et dites dans
  //  l'autre sens, et la troisième vérifie que le poste est toujours au dossier.
  it("② LE DÉFAUT EST FERMÉ : même avec le poste dicté, la personne de session est nommée, et le poste reste dans details.wer", async () => {
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: "fz-gs0", art: "versicherung", titel: "Versicherung",
      dateiId: "file-gs0-b", dateiName: "vers.pdf", wer: "Fuhrpark-Manager", rolle: "fuhrpark",
    });
    const e = await ligneDuDepot();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.akteur).not.toBe("Fuhrpark-Manager");
    expect(e.details && e.details.wer, "le poste n'est pas perdu : il reste la mention du dossier").toBe("Fuhrpark-Manager");
  });

  it("③ sans `wer` du tout, la maison retombe sur la personne de session (n°159)", async () => {
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: "fz-gs0", art: "tuev", titel: "TÜV",
      dateiId: "file-gs0-c", dateiName: "tuev.pdf", rolle: "fuhrpark",
    });
    const e = await ligneDuDepot();
    expect(e.akteur).toBe(PERSONNE.name);
  });

  it("④ LA CHAÎNE DE L'ÉCRAN : les quatre Postfach passent la personne, aucun le littéral", () => {
    const src = readFileSync(SCHIRM, "utf8");
    const postfach = src.split("\n").filter((l) => l.includes("<FahrzeugPostfach"));
    expect(postfach.length).toBe(4);
    for (const l of postfach) {
      expect(l).toContain("wer={akteur}");
      expect(l).not.toContain('wer="Fuhrpark-Manager"');
    }
    // et la valeur passée est bien celle qui retombe sur le rôle en dernier
    expect(src).toContain('const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("Fuhrpark");');
  });

  it("⑤ Q58 n'est PAS touchée : la signature du protocole nomme toujours le rôle", () => {
    const src = readFileSync(SCHIRM, "utf8");
    const sheets = src.split("\n").filter((l) => l.includes("wer=\"Fuhrpark-Manager\"") && l.includes("rolle=\"fuhrpark\""));
    expect(sheets.length).toBe(2);   // les deux FahrzeugProtokollSheet, intacts
  });
});
