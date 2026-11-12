// ============================================================
//  13.08 · DÉFAUT n°115 — UN REFUS DE NACHTRAG SANS UN MOT.
//
//  Mesuré en production pendant S-098, josan-cockpit.de. Un clic sur
//  « → abgelehnt (Kunde) » a fait passer N-003 (200 €) à `ABGELEHNT`
//  immédiatement. Aucun dialogue : `prompt`, `confirm` et `alert` étaient
//  interceptés pendant la mesure, et rien n'est venu.
//
//  Deux cents euros que la maison renonce à facturer au client, et pas une
//  ligne pour dire pourquoi. Trois mois plus tard, personne ne saura si
//  c'était un geste commercial, une erreur de saisie ou un oubli.
//
//  LA PLOMBERIE EXISTAIT TOUTE :
//    · la commande `nachtragEinreichen` accepte déjà `notiz` ;
//    · `nachtragStatus` l'écrit dans le `verlauf` (von, nach, akteur, ts) ;
//    · `logEreignis` l'écrit comme `grund`.
//  Seul l'écran ne la produisait jamais — il appelait la commande sans elle.
//  Une valeur sans PRODUCTEUR : le pendant exact des « valeurs sans
//  consommateur » que ce test final trouve partout ailleurs.
//
//  Décision du 09.08 (le propriétaire) : « un refus exige son motif ».
//
//  Et la leçon du S-098, jouée deux heures plus tôt : la règle vit dans la
//  COMMANDE, pas dans le formulaire. Un garde-fou que l'écran est seul à
//  tenir n'en est pas un.
// ============================================================
import { describe, it, expect } from "vitest";
import "../befehle.metier.js";                 // enregistre les commandes
import { befehlDefinition } from "../befehle.js";

/** On n'exerce QUE l'étape `pruefen` de la commande enregistrée — pas
 *  d'écriture, pas de réseau. `befehlDefinition` donne accès à la définition
 *  telle qu'elle tourne en production, et non à une copie du banc. */
const pruefe = (args) => befehlDefinition("nachtragEinreichen").pruefen(args, {});

const EINGEREICHT = { id: "n1", nr: "N-003", status: "eingereicht", betrag: 200 };
const GF = "master";

describe("n°115 · une Ablehnung porte son motif", () => {
  it("① le défaut, reproduit : refuser sans motif est refusé", async () => {
    const f = await pruefe({ nachtrag: EINGEREICHT, status: "abgelehnt", drole: GF });
    expect(f, "un clic suffisait, en production").toBeTruthy();
    expect(f).toContain("Grund");
  });

  it("② un motif vide ou fait d'espaces ne compte pas pour un motif", async () => {
    for (const notiz of ["", "   ", "\n\t "]) {
      expect(await pruefe({ nachtrag: EINGEREICHT, status: "abgelehnt", drole: GF, notiz }),
        JSON.stringify(notiz)).toBeTruthy();
    }
  });

  it("③ avec son motif, le refus passe", async () => {
    expect(await pruefe({ nachtrag: EINGEREICHT, status: "abgelehnt", drole: GF,
      notiz: "Kunde verweist auf den Pauschalpreis vom 02.08." })).toBe(null);
  });

  it("④ le message DIT ce qu'on attend et où le motif ira", async () => {
    const f = await pruefe({ nachtrag: EINGEREICHT, status: "abgelehnt", drole: GF });
    expect(f, "un refus muet serait la même faute que celle qu'on corrige")
      .toMatch(/Verlauf/);
    expect(f).toMatch(/Projektmanager/);
  });

  it("⑤ ACCORDER n'exige pas de motif — le client a dit oui, c'est le fait", async () => {
    expect(await pruefe({ nachtrag: EINGEREICHT, status: "genehmigt", drole: GF })).toBe(null);
  });

  it("⑥ faire avancer le dossier reste libre — on n'a pas alourdi le circuit", async () => {
    expect(await pruefe({ nachtrag: { id: "n2", status: "erfasst" }, status: "pruefung", drole: "projektmanager" }))
      .toBe(null);
    expect(await pruefe({ nachtrag: { id: "n3", status: "pruefung" }, status: "eingereicht", drole: "projektmanager" }))
      .toBe(null);
    // audit 10.11 (ln M4) : « abgerechnet » nomme sa facture — la Rechnungs-Nr. est la seule exigence ajoutée
    expect(await pruefe({ nachtrag: { id: "n4", status: "genehmigt" }, status: "abgerechnet", drole: "projektmanager", rechnungNr: "RE-4" }))
      .toBe(null);
    expect(await pruefe({ nachtrag: { id: "n4", status: "genehmigt" }, status: "abgerechnet", drole: "projektmanager" }))
      .toMatch(/Rechnungs-Nr/);
  });

  it("⑦ le motif ne rachète PAS un droit manquant — S-098 tient", async () => {
    const f = await pruefe({ nachtrag: EINGEREICHT, status: "abgelehnt", drole: "projektmanager",
      notiz: "je trouve que non" });
    expect(f, "un non-GF ne décide pas, motivé ou pas").toMatch(/Geschäftsführung/);
  });

  it("⑧ …ni un pas interdit par le circuit", async () => {
    const f = await pruefe({ nachtrag: { id: "n5", status: "erfasst" }, status: "abgelehnt",
      drole: GF, notiz: "un motif bien réel" });
    expect(f, "erfasst → abgelehnt n'existe pas").toBeTruthy();
    expect(f).not.toContain("Grund —");
  });

  it("⑨ l'ordre des contrôles : le motif AVANT le circuit, pour le dire d'abord", async () => {
    // Un utilisateur qui oublie le motif ET se trompe de pas doit lire le
    // reproche le plus proche de son geste. Il tape « refuser » : on lui
    // parle du motif.
    const f = await pruefe({ nachtrag: { id: "n6", status: "erfasst" }, status: "abgelehnt", drole: GF });
    expect(f).toContain("Grund");
  });

  it("⑩ un Nachtrag absent reste la première erreur — rien à motiver", async () => {
    expect(await pruefe({ nachtrag: null, status: "abgelehnt", drole: GF })).toBe("Nachtrag fehlt");
  });
});
