// ============================================================
//  NACHSPIEL · 03.09.2026 — LE REJEU DES DEUX CAS D'ABSCHLUSS ECARTES
//  SANS AVOIR ETE JOUES.
//
//  POURQUOI CE BANC EXISTE. La campagne des 02-03.09 a ecarte deux
//  assertions de ce module en LISANT le code, jamais en le faisant tourner :
//
//   · R05 A2/A11, 3e assertion — « un verrou pose SANS photo est refuse » :
//     ecartee « SCENARIO SANS PRODUCTEUR », au motif que le seul appelant
//     applicatif (components/MonatsAbschluss.jsx l.74-77) passe TOUJOURS
//     `schnappschuss({...})`.
//   · R06, 6e assertion ⑥ — « la garde du depot n'est pas facultative » :
//     ecartee « hors consigne / regle metier reservee a Proprietaire », au motif
//     que `rolle = null` etait une porte laissee ouverte volontairement.
//
//  Proprietaire, le 03.09 : « tout ce qui a ete mis en faux positif doit etre
//  REJOUE et RE-EVALUE ». Un verdict rendu a la lecture n'est pas un verdict.
//  Ce banc ne lit AUCUN fichier source : il ouvre les portes reelles du
//  module (`abschlussRepository.schliessen` / `.oeffnen`) sur le magasin en
//  memoire, et regarde ce qui SORT du magasin. Ce qui est mesure ici, c'est
//  l'enregistrement du mois — jamais une chaine de caracteres du depot.
//
//  CE QUE LE REJEU A DONNE, cas par cas — le detail est au-dessus de chaque
//  `describe`. Les deux etats denonces ne se produisent plus par aucune
//  porte ; les tests restent comme garde-fous, et ils disent quelles portes
//  ont ete essayees.
// ============================================================
import "../../../__tests__/_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../logic.js";

const MONAT = "2026-08";

/** Le resultat de paie tel que `MonatsAbschluss` le tient quand il ferme :
 *  deux hommes, 709,29 EUR de brut arretes. */
const lohnRes = (brutto) => ({
  rows: [{}, {}],
  summe: { mitarbeiter: 2, count: 20, netMin: 12000, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: brutto },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  CAS 1 — R05 A2/A11 : « un verrou pose SANS photo est refuse »
//
//  REJEU. Trois portes ont ete essayees pour produire l'etat denonce — un
//  mois FERME dont la photo a disparu :
//   ① `schliessen` sans `schnappschuss` sur un mois vierge ;
//   ② la sequence complete de la vie reelle : fermer AVEC photo (709,29),
//      rouvrir pour corriger un Abzug, refermer par un appelant NU ;
//   ③ la meme sequence, puis la porte de lecture (`fuerMonat`) et le
//      calcul d'ecart (`abweichungZumSchnappschuss`), qui est ce que le
//      Steuerberater finit par lire.
//
//  VERDICT : SAIN, mesure. La fermeture nue est ACCEPTEE (elle doit l'etre :
//  refuser casserait `schliessen({monat, akteur, rolle})`, la porte que tout
//  le module emprunte) et elle N'EFFACE PLUS la photo heritee. L'etat
//  reellement dangereux — « geschlossen » sans chiffres apres avoir eu des
//  chiffres — n'est produit par aucune de ces trois portes.
// ------------------------------------------------------------
describe("NACHSPIEL R05 — le verrou sans photo : rejoue par les portes reelles", () => {
  it("① un verrou pose sans photo sur un mois vierge est ACCEPTE — et il le dit : la photo vaut null", async () => {
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle: "master" });
    expect(a.status).toBe("geschlossen");
    // Le refus aurait ete l'autre verdict possible ; la mesure dit accepte.
    // Ce qui compte : rien n'a ete detruit, il n'y avait rien.
    expect(a.schnappschuss).toBeNull();
  });

  it("② fermer AVEC photo, rouvrir, refermer NU — les 709,29 EUR arretes survivent au troisieme geste", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Chefin", rolle: "master",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }),
    });
    await abschlussRepository.oeffnen({
      monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Abzug korrigieren",
    });
    // L'appelant NU du scenario : un script, une porte legacy, une reprise
    // apres panne. Il se nomme (Q29 l'exige), il n'apporte PAS de photo.
    const nach = await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Skript", rolle: "master",
    });
    expect(nach.status).toBe("geschlossen");
    expect(nach.schnappschuss, "la photo d'aout ne doit pas disparaitre au troisieme geste").not.toBeNull();
    expect(nach.schnappschuss.lohn.brutto).toBe(709.29);
  });

  it("③ …et l'ecart reste calculable : le mois qui a bouge de 50,62 EUR le montre encore", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Chefin", rolle: "master",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }),
    });
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Abzug" });
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle: "master" });
    // On relit par la porte de lecture, celle qu'ouvre l'ecran de cloture.
    const gelesen = await abschlussRepository.fuerMonat(MONAT);
    const ecart = abweichungZumSchnappschuss(gelesen.schnappschuss, lohnRes(759.91));
    expect(ecart, "sans photo heritee, l'ecart serait nul et les 50,62 partiraient sans un mot").not.toBeNull();
    expect(ecart.damals).toBe(709.29);
    expect(ecart.jetzt).toBe(759.91);
    expect(ecart.differenz).toBe(50.62);
    expect(ecart.auffaellig).toBe(true);
  });

  it("④ GARDE-FOU — la porte que tout le module emprunte reste ouverte : fermer se fait sans photo", async () => {
    // C'est la raison pour laquelle « refuser » aurait ete une mauvaise
    // reparation : cette signature-la est celle de dizaines d'appels verts.
    await expect(abschlussRepository.schliessen({ monat: "2026-07", akteur: "Chefin", rolle: "master" }))
      .resolves.toMatchObject({ status: "geschlossen" });
  });
});

// ------------------------------------------------------------
//  CAS 2 — R06 ⑥ : « la garde du depot n'est pas facultative »
//
//  REJEU. L'etat denonce : un appelant qui NE SE NOMME PAS fige (ou rouvre)
//  le mois de paie sans qu'aucun profil ait a en repondre. Quatre portes
//  essayees : `schliessen` nu, `oeffnen` nu, `schliessen` sous un profil non
//  autorise, et `schliessen` sous un profil que la MATRICE surchargee vient
//  de retirer.
//
//  VERDICT : SAIN, mesure — l'etat n'est plus produit par aucune de ces
//  portes (Q29, tranchee par Proprietaire le 03.09 : la garde est devenue
//  obligatoire dans `rolleFehler`). Ce banc mesure le COMPORTEMENT, la ou
//  R06 ⑥ mesurait le texte du depot : si quelqu'un rendait le parametre
//  facultatif a nouveau, ces quatre-la rougiraient.
// ------------------------------------------------------------
describe("NACHSPIEL R06 ⑥ — la garde du depot, rejouee au geste", () => {
  it("① un appelant qui ne se nomme pas ne ferme PAS le mois de paie", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    // Et le magasin n'a rien retenu : le refus n'est pas cosmetique.
    expect(await abschlussRepository.fuerMonat(MONAT)).toBeNull();
  });

  it("② …ni ne ROUVRE un mois fige", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master" });
    await expect(abschlussRepository.oeffnen({ monat: MONAT, akteur: "Skript", grund: "weil" }))
      .rejects.toThrow(/Rolle fehlt/);
    expect((await abschlussRepository.fuerMonat(MONAT)).status).toBe("geschlossen");
  });

  it("③ un profil qui se nomme mais n'a pas le droit est refuse — et le refus NOMME la liste effective", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Lager", rolle: "lager" }))
      .rejects.toThrow(/^Nur .+ schliessen einen Monat$/);
  });

  it("④ la matrice surchargee decide vraiment : retirer la Lohnbuchhaltung ferme la porte a « lohn »", async () => {
    const ohneLohn = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Lohn", rolle: "lohn", schreibRechte: ohneLohn,
    })).rejects.toThrow(/Nur /);
    // …et l'ajout marche dans l'autre sens : la Verwaltung ajoutee passe.
    const mitVerwaltung = { abschluss: ["master", "chefin", "lohn", "verwaltung"] };
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Verwaltung", rolle: "verwaltung", schreibRechte: mitVerwaltung,
    })).resolves.toMatchObject({ status: "geschlossen" });
  });
});
