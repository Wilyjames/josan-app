// ============================================================
//  R05 · REJEU DES SEPT « SAINS » DU VERROU DU BUREAU
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de le propriétaire). Sept preuves du
//  dossier R05 ont ete declarees saines le 02.09 « par lecture des sources » :
//  la double pose refusee, le mois mal forme refuse, le treizieme mois refuse,
//  le mois mal forme qui ne laisse aucune clef derriere lui, le verrou qui
//  tient ses trois portes, la pose qui ecrit sa ligne au Verlauf, et la mesure
//  voisine du verrou du MOIS. Un verdict rendu en lisant `monatFehler` et
//  `wennOffen` n'est pas un verdict : on les rejoue ici par les portes
//  REELLES (`bueroRepository` / `abschlussRepository`) sur le magasin memoire.
//
//  CE QUE LE REJEU A TROUVE : les sept tiennent, exercees. Elles restent donc
//  comme garde-fou, et chaque `it` dit la porte qu'il a empruntee.
//
//  Ce banc ne double pas `modules/lohn/__tests__/buero.test.js` (le calcul des
//  heures, les Konditionen) : il ne mesure QUE le verrou et ce qu'il ferme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../../lohn/buero.js";
import { abschlussRepository } from "../repository.js";

const MONAT = "2026-04";
const TAG = "2026-04-14";
const ROLLE = "master";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const schliesse = (monat = MONAT, akteur = "Lohnbuero") =>
  bueroRepository.monatSchliessen(monat, akteur, ROLLE);

// ------------------------------------------------------------
//  A3 · LA DOUBLE POSE
// ------------------------------------------------------------
describe("R05 buero · SAIN — la double pose est refusee", () => {
  it("poser deux fois le meme mois : la seconde est refusee, la premiere tient", async () => {
    const un = await schliesse();
    expect(un.status).toBe("geschlossen");
    await expect(schliesse()).rejects.toThrow(/bereits geschlossen/);
    // Et le refus n'a rien abime : la clef porte toujours UNE seule pose.
    const ab = await bueroRepository.abschluesse();
    expect(ab[MONAT].status).toBe("geschlossen");
    expect(ab[MONAT].verlauf.filter((v) => v.aktion === "geschlossen")).toHaveLength(1);
  });

  it("apres une levee, reposer est permis — le refus vise l'etat, pas la clef", async () => {
    await schliesse();
    await bueroRepository.monatOeffnen(MONAT, "Korrektur Buerostunden", "Chefin", ROLLE);
    const wieder = await schliesse();
    expect(wieder.status).toBe("geschlossen");
    expect(wieder.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
  });
});

// ------------------------------------------------------------
//  A12 / A5 · LE MOIS CALENDAIRE
// ------------------------------------------------------------
describe("R05 buero · SAIN — un mois mal forme ne pose aucun verrou", () => {
  it("« august » est refuse — un verrou se pose sur un mois qui existe", async () => {
    await expect(bueroRepository.monatSchliessen("august", "Lohnbuero", ROLLE))
      .rejects.toThrow(/Monat fehlt/);
  });

  it("un treizieme mois est refuse — « 2026-13 », l'erreur d'un pas de trop", async () => {
    await expect(bueroRepository.monatSchliessen("2026-13", "Lohnbuero", ROLLE))
      .rejects.toThrow(/Monat fehlt/);
    await expect(bueroRepository.monatSchliessen("2026-00", "Lohnbuero", ROLLE))
      .rejects.toThrow(/Monat fehlt/);
  });

  it("le mois mal forme ne laisse AUCUNE clef derriere lui", async () => {
    // La mesure qui compte : un refus qui ecrit quand meme sa clef afficherait
    // « august » comme un mois clos dans la liste des cloturees.
    for (const faux of ["august", "2026-13", "2026-00", "2026-1", "", "  "])
      await expect(bueroRepository.monatSchliessen(faux, "Lohnbuero", ROLLE)).rejects.toThrow();
    expect(await bueroRepository.abschluesse(), "le magasin est intact").toEqual({});
    expect(MEM[BUERO_ABSCHLUSS_KEY], "la clef du magasin n'a meme pas ete creee").toBeUndefined();
  });

  it("la levee refuse la meme forme — les deux gestes lisent le meme mois", async () => {
    await expect(bueroRepository.monatOeffnen("august", "Grund", "Chefin", ROLLE))
      .rejects.toThrow(/Monat fehlt/);
  });
});

// ------------------------------------------------------------
//  A11 · CE QUE LE VERROU FERME VRAIMENT
// ------------------------------------------------------------
describe("R05 buero · SAIN — le verrou correctement pose tient ses portes", () => {
  it("saisir, effacer, valider et valider le mois : les quatre sont refuses", async () => {
    // On sert d'abord une ecriture AVANT la pose, pour avoir de quoi effacer
    // et valider : sans elle, `loeschen` et `pruefen` sortiraient sur
    // « pas trouve » et ne prouveraient rien du verrou.
    const ein = await bueroRepository.eintragen({ maId: "m1", datum: TAG, stunden: 8, akteur: "Lohnbuero" });
    await schliesse();

    await expect(bueroRepository.eintragen({ maId: "m1", datum: TAG, stunden: 4 }),
      "porte 1 — la saisie").rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.loeschen(ein.id, "Lohnbuero"),
      "porte 2 — l'effacement").rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.pruefen(ein.id, "Lohnbuero"),
      "porte 3 — la validation d'une ligne").rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.monatPruefen(MONAT, "Lohnbuero"),
      "porte 4 — la validation du mois entier").rejects.toThrow(/geschlossen/);

    // Et rien n'a bouge derriere le refus.
    const liste = await bueroRepository.liste();
    expect(liste).toHaveLength(1);
    expect(liste[0].geprueft, "la ligne n'a pas ete validee en douce").toBeUndefined();
    expect(liste[0].stunden).toBe(8);
  });

  it("le verrou ne ferme QUE son mois — le mois voisin reste ouvert", async () => {
    await schliesse();
    const autre = await bueroRepository.eintragen({ maId: "m1", datum: "2026-05-04", stunden: 6 });
    expect(autre.stunden).toBe(6);
  });

  it("apres la levee, les quatre portes rouvrent", async () => {
    const ein = await bueroRepository.eintragen({ maId: "m1", datum: TAG, stunden: 8 });
    await schliesse();
    await bueroRepository.monatOeffnen(MONAT, "Nachtrag Krankheit", "Chefin", ROLLE);
    await expect(bueroRepository.eintragen({ maId: "m1", datum: TAG, stunden: 2 })).resolves.toBeTruthy();
    await expect(bueroRepository.pruefen(ein.id, "Lohnbuero")).resolves.toBeTruthy();
    expect(await bueroRepository.monatPruefen(MONAT, "Lohnbuero")).toBeGreaterThanOrEqual(1);
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE
// ------------------------------------------------------------
describe("R05 buero · SAIN — poser et lever ecrivent leur ligne au Verlauf", () => {
  it("la pose ecrit `buero_monat_geschlossen`, la levee `buero_monat_geoeffnet`", async () => {
    await schliesse(MONAT, "Lohnbuero");
    await bueroRepository.monatOeffnen(MONAT, "Korrektur Ueberstunden", "Chefin", ROLLE);
    const lignes = (await verlaufListe("lohn")).filter((e) => e.ref === MONAT);
    const aktionen = lignes.map((e) => e.aktion);
    expect(aktionen, "n158 : chaque geste sur le verrou sort du module").toContain("buero_monat_geschlossen");
    expect(aktionen).toContain("buero_monat_geoeffnet");
    const auf = lignes.find((e) => e.aktion === "buero_monat_geoeffnet");
    expect(auf.details.grund, "la levee dit POURQUOI").toBe("Korrektur Ueberstunden");
    expect(lignes.find((e) => e.aktion === "buero_monat_geschlossen").akteur).toBe("Lohnbuero");
  });

  it("un mois mal forme n'ecrit AUCUNE ligne — un refus n'est pas un evenement", async () => {
    const avant = (await verlaufListe("lohn")).length;
    await expect(bueroRepository.monatSchliessen("august", "Lohnbuero", ROLLE)).rejects.toThrow();
    expect((await verlaufListe("lohn")).length).toBe(avant);
  });
});

// ------------------------------------------------------------
//  MESURE VOISINE — le verrou du MOIS DE PAIE fait desormais pareil
// ------------------------------------------------------------
describe("R05 · SAIN — la mesure voisine : le verrou du mois de paie ecrit lui aussi", () => {
  it("`abschlussRepository.schliessen` pose sa ligne `lohn_monat_geschlossen`", async () => {
    // A la naissance du banc R05, ce geste-la ne s'ecrivait nulle part alors
    // que le voisin Buero, lui, le faisait deja : c'etait l'argument de la
    // reparation. On le rejoue par la porte pour que la comparaison reste
    // vraie le jour ou l'un des deux changerait.
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: ROLLE });
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Chefin", rolle: ROLLE, grund: "Abzug korrigiert" });
    const aktionen = (await verlaufListe("lohn")).filter((e) => e.ref === MONAT).map((e) => e.aktion);
    expect(aktionen).toContain("lohn_monat_geschlossen");
    expect(aktionen).toContain("lohn_monat_wieder_geoeffnet");
  });
});
