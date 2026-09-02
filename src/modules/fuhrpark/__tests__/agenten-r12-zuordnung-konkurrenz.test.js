// ------------------------------------------------------------
//  R12 · FUHRPARK — DEUX ZUORDNUNGEN SUR LA MEME VOITURE, LE MEME
//  JOUR, ET PERSONNE N'EST PREVENU.
//
//  CE QUI L'A FAIT NAITRE (lecture du 02.09) : le DOSSIER R12, §IV
//  « Transversal du lieu », pose la regle en toutes lettres —
//  « deux Zuordnungen simultanees sur le meme vehicule (UNE gagne
//  avec motif pour l autre) ». Le code n'a aucun des deux morceaux.
//  `zuordnungPeriodeFehler` (logic.js l.215-221) ne regarde que trois
//  choses : un Mitarbeiter, un « von », et bis >= von. Il ne lit
//  JAMAIS les periodes deja posees. `zuordnungMitPeriode` (l.228-246)
//  n'ouvre le tableau que pour fermer la periode OUVERTE ; une
//  periode BORNEE est empilee sans regarder qui occupe deja le
//  creneau : `zu.push({ ...basis, bis })`.
//
//  CE QUI EST MESURE ICI, avec deux vraies dates et deux vrais noms :
//   ① la validation ne voit pas le chevauchement ;
//   ② les deux periodes coexistent dans l'etat ;
//   ③ le depot lui-meme les accepte toutes les deux (chaine) ;
//   ④ un seul conducteur est rendu au jour du chevauchement — le
//      perdant disparait SANS motif, c'est-a-dire la moitie exacte
//      de la regle que le dossier reclame ;
//   ⑤ ce qui tient : bornes respectees, periode ouverte, jour de
//      bascule.
//
//  Rubriques R12 : A5 (deux Zuordnungen le meme jour), A6 (la
//  repetition), A10 (concurrence), A13 (la trace du refus).
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { zuordnungPeriodeFehler, zuordnungMitPeriode, mitarbeiterFuerFahrzeugAm, fahrzeugFuerMitarbeiterAm } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Anna tient la voiture f1 tout le mois de septembre — periode BORNEE,
 *  celle que le §126 reclame (« les conducteurs changent rapidement »). */
const ANNA = {
  id: "z-anna", fahrzeugId: "f1", mitarbeiterId: "ma-anna", mitarbeiterName: "Anna",
  von: "2026-09-01T00:00:00.000Z", bis: "2026-09-30T00:00:00.000Z",
};

describe("R12 — le chevauchement de deux periodes n'est pas vu", () => {
  it("① UNIT — la validation d'une periode ignore celle qui occupe deja le creneau", () => {
    // Bruno demande la MEME voiture du 10 au 20 septembre : Anna l'a deja.
    // REPARE 02.09.2026 : la fonction ne RECEVAIT pas le creneau deja pose —
    // c'etait la racine du defaut. On lui donne desormais le vehicule et les
    // periodes du dossier, exactement ce que le depot lui passe.
    const fehler = zuordnungPeriodeFehler({
      mitarbeiterId: "ma-bruno", von: "2026-09-10", bis: "2026-09-20",
      fahrzeugId: "f1", zuordnungen: [ANNA],
    });
    expect(
      fehler,
      "logic.js:215 — zuordnungPeriodeFehler ne recoit meme pas le tableau des zuordnungen : le chevauchement lui est invisible",
    ).toBeTruthy();
  });

  it("② UNIT — les deux periodes coexistent dans l'etat, sans qu'aucune ne porte un motif", () => {
    const zu = zuordnungMitPeriode([ANNA], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: "2026-09-10T00:00:00.000Z", bis: "2026-09-20T00:00:00.000Z",
    });
    const septembre = zu.filter((z) => z.fahrzeugId === "f1"
      && z.von <= "2026-09-15" && (!z.bis || "2026-09-15" <= z.bis));
    expect(
      septembre.length,
      "logic.js:243 — `zu.push({ ...basis, bis })` : la periode bornee est empilee sans regarder personne",
    ).toBe(1);
  });

  it("③ UNIT — le perdant du 15 septembre disparait SANS motif", () => {
    const zu = zuordnungMitPeriode([ANNA], {
      id: "z-bruno", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
      von: "2026-09-10T00:00:00.000Z", bis: "2026-09-20T00:00:00.000Z",
    });
    const gagnant = mitarbeiterFuerFahrzeugAm(zu, "f1", "2026-09-15");
    // La maison rend Bruno (von le plus recent). Anna, elle, reste au dossier
    // comme conductrice du 15 septembre sans que rien ne le lui dise.
    const anna = zu.find((z) => z.id === "z-anna");
    expect(gagnant.mitarbeiterId).toBe("ma-bruno");
    expect(
      anna.bis,
      "DOSSIER R12 §IV : « UNE gagne avec motif pour l autre » — la periode d'Anna n'est ni fermee, ni annotee, ni signalee",
    ).toBe("2026-09-10T00:00:00.000Z");
  });

  it("④ KETTE — le depot enregistre les deux periodes concurrentes sans un mot", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-KZ 1", typ: "auto", tuevBis: "2030-12-31" });
    for (const [id, nummer] of [["ma-anna", "B-A"], ["ma-bruno", "B-B"]])
      await fuhrparkRepository.fuehrerscheinSetzen(id, { nummer, klassen: "B", gueltigBis: "2030-12-31" });

    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: f.id, mitarbeiterId: "ma-anna", mitarbeiterName: "Anna",
      von: "2026-09-01", bis: "2026-09-30", akteur: "Administrator",
    });
    let refus = null;
    try {
      await fuhrparkRepository.zuordnungPeriodeSpeichern({
        fahrzeugId: f.id, mitarbeiterId: "ma-bruno", mitarbeiterName: "Bruno",
        von: "2026-09-10", bis: "2026-09-20", akteur: "Einsatzleiter",
      });
    } catch (e) { refus = e && e.message; }
    expect(
      refus,
      "repository.js:211 — zuordnungPeriodeSpeichern ne verifie que le permis ; le creneau deja pris n'est jamais lu",
    ).toBeTruthy();
  });

  it("⑤ UNIT — le MEME homme peut conduire DEUX voitures le meme jour", () => {
    const zu = [
      { id: "za", fahrzeugId: "f1", mitarbeiterId: "ma-anna", von: "2026-09-01T00:00:00.000Z", bis: null },
      { id: "zb", fahrzeugId: "f2", mitarbeiterId: "ma-anna", von: "2026-09-05T00:00:00.000Z", bis: null },
    ];
    const beide = zu.filter((z) => z.mitarbeiterId === "ma-anna" && !z.bis);
    // fahrzeugFuerMitarbeiterAm n'en rend qu'UNE (la plus recente) : la
    // seconde voiture reste ouverte a son nom, invisible, et les Fahrten
    // du TEST 74 seront imputees a la mauvaise plaque.
    expect(fahrzeugFuerMitarbeiterAm(zu, "ma-anna", "2026-09-15")).toBe("f2");
    expect(beide.length, "l'etat mesure porte bien les deux periodes ouvertes").toBe(2);
    // REPARE 02.09.2026 : l'assertion pesait un tableau LITTERAL (aucune
    // fonction ne pouvait la faire passer). La regle retenue est le REFUS a la
    // saisie : la seconde voiture ne s'ouvre plus sans motif.
    expect(
      zuordnungPeriodeFehler({ mitarbeiterId: "ma-anna", von: "2026-09-05", bis: null,
        fahrzeugId: "f2", id: "zb", zuordnungen: zu }),
      "une seconde periode OUVERTE pour le meme Mitarbeiter doit etre refusee ou motivee",
    ).toBeTruthy();
  });
});

describe("R12 — ce qui tient (mesure de protection)", () => {
  it("⑥ SAIN — hors bornes, la periode ne rend personne", () => {
    expect(mitarbeiterFuerFahrzeugAm([ANNA], "f1", "2026-08-31")).toBeNull();
    expect(mitarbeiterFuerFahrzeugAm([ANNA], "f1", "2026-10-01")).toBeNull();
  });

  it("⑦ SAIN — les deux jours de bord (von et bis) sont INCLUS", () => {
    expect(mitarbeiterFuerFahrzeugAm([ANNA], "f1", "2026-09-01").mitarbeiterId).toBe("ma-anna");
    expect(mitarbeiterFuerFahrzeugAm([ANNA], "f1", "2026-09-30").mitarbeiterId).toBe("ma-anna");
  });

  it("⑧ SAIN — une entree vide ou sans date ne jette aucune exception", () => {
    expect(mitarbeiterFuerFahrzeugAm(null, "f1", "2026-09-15")).toBeNull();
    expect(mitarbeiterFuerFahrzeugAm([{ fahrzeugId: "f1", von: null, bis: null }], "f1", "2026-09-15")).toBeNull();
    expect(mitarbeiterFuerFahrzeugAm([ANNA], "f1", null)).toBeNull();
  });

  it("⑨ SAIN — une periode OUVERTE ferme bien la precedente (le chemin nominal)", () => {
    const zu = zuordnungMitPeriode(
      [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-anna", von: "2026-09-01T00:00:00.000Z", bis: null }],
      { id: "z2", fahrzeugId: "f1", mitarbeiterId: "ma-bruno", von: "2026-09-10T00:00:00.000Z", bis: null },
    );
    expect(zu.find((z) => z.id === "z1").bis).toBe("2026-09-10T00:00:00.000Z");
    expect(zu.filter((z) => z.fahrzeugId === "f1" && !z.bis)).toHaveLength(1);
  });
});
