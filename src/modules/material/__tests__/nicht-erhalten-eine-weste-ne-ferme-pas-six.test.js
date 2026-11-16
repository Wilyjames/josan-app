// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — UNE REMISE PARTIELLE
//  FERMAIT UN MANQUE ENTIER.
//
//  S4 / Wortlaut 268 : un signalement « nicht erhalten » ne porte pas de case
//  « erledigt » — il se ferme sur un FAIT du magasin, « lorsque la remise est
//  enregistrée » (`uebergabeFuer`). Le juge vérifiait l'équipement, la
//  personne, le chantier et l'heure. Il ne regardait JAMAIS la quantité.
//
//  MESURÉ le 11.11 : « 6 Warnwesten nicht erhalten », une `ausgabe` de 1 à la
//  même personne sur le même chantier une heure plus tard →
//  `meldungStand: "erledigt"`, `offeneMeldungen: 0`. Cinq vestes manquent
//  toujours, la tâche de la Materialverwaltung a disparu et la pastille du
//  menu (`materialNichtBereitQuelle`) s'est éteinte. Personne n'a menti :
//  l'app a simplement cessé de compter.
//
//  LA DOCTRINE DE LA MAISON TRANCHE LE SENS DU CORRECTIF. Décision 38 : « le
//  défaut penche du côté qui garde la trace » ; n°450 : jamais « une liste
//  vide qui dirait plus rien ne manque ». La remise qui FERME est donc celle
//  où le CUMUL des remises atteint la quantité signalée.
//
//  ET LA GARDE SYMÉTRIQUE, pour qu'aucun manque ne reste ouvert pour
//  toujours : un signalement SANS quantité se ferme à la première remise
//  (comme avant — on ne devine pas un manque de six quand personne n'a dit
//  combien), et une remise sans quantité lisible couvre le reste (inconnu ne
//  devient pas zéro, règle S169-4 de la maison).
//
//  Fichier PUR, aucun droit touché, aucun fichier à jeton touché. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { meldungStand, offeneMeldungen, uebergabeFuer, erhalteneMenge,
  NICHT_ERHALTEN_STAND } from "../nichterhalten.js";

const ORT = "Bahnhof Nord";
const PERSON = "Nadja Lager";
const M = (x = {}) => ({ id: "n1", sid: "s1", artikelId: "a1", artikel: "Warnwesten",
  menge: 6, person: PERSON, baustelle: ORT, gemeldetAm: "2026-11-11T06:00:00.000Z", ...x });
const aus = (id, menge, uhr, x = {}) => ({ id, typ: "ausgabe", artikelId: "a1", menge,
  empfaenger: PERSON, baustelle: ORT, ts: `2026-11-11T${uhr}:00:00.000Z`, ...x });

describe("une remise partielle ne ferme pas le manque entier", () => {
  it("LE CAS MESURÉ : 1 veste remise sur 6 signalées — le manque reste OUVERT", () => {
    const bew = [aus("b1", 1, "07")];
    expect(meldungStand(M(), bew)).toBe(NICHT_ERHALTEN_STAND.OFFEN);
    expect(uebergabeFuer(M(), bew)).toBe(null);
    expect((offeneMeldungen([M()], bew) || []).length).toBe(1);
    expect(erhalteneMenge(M(), bew)).toEqual({ erhalten: 1, offen: 5, gemeldet: 6 });
  });

  it("le cumul des remises ferme le manque, et c'est la DERNIÈRE qui le ferme", () => {
    const bew = [aus("b1", 2, "07"), aus("b2", 3, "09"), aus("b3", 1, "11")];
    expect(meldungStand(M(), bew)).toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
    expect((uebergabeFuer(M(), bew) || {}).id).toBe("b3");
    expect(erhalteneMenge(M(), bew)).toEqual({ erhalten: 6, offen: 0, gemeldet: 6 });
  });

  it("une remise PLUS GRANDE que le manque le ferme d'un coup", () => {
    const bew = [aus("b1", 10, "07")];
    expect(meldungStand(M(), bew)).toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
    expect(erhalteneMenge(M(), bew)).toEqual({ erhalten: 10, offen: 0, gemeldet: 6 });
  });

  it("un signalement SANS quantité se ferme à la première remise, comme avant", () => {
    const bew = [aus("b1", 1, "07")];
    expect(meldungStand(M({ menge: null }), bew)).toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
    expect((uebergabeFuer(M({ menge: null }), bew) || {}).id).toBe("b1");
    expect(erhalteneMenge(M({ menge: null }), bew)).toEqual({ erhalten: 1, offen: null, gemeldet: null });
  });

  it("une remise SANS quantité lisible couvre le reste — inconnu ne devient pas zéro", () => {
    const bew = [aus("b1", null, "07")];
    expect(meldungStand(M(), bew)).toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
  });

  it("seules les remises QUI COMPTENT s'additionnent : l'heure, la personne, le chantier", () => {
    const bew = [
      aus("avant", 5, "05"),                                  // avant le signalement
      aus("autre-personne", 5, "08", { empfaenger: "T. Leiter" }),
      aus("autre-ort", 5, "08", { baustelle: "BÜ Wiesloch" }),
      aus("autre-typ", 5, "08", { typ: "rueckgabe" }),
      aus("compte", 2, "09"),
    ];
    expect(erhalteneMenge(M(), bew)).toEqual({ erhalten: 2, offen: 4, gemeldet: 6 });
    expect(meldungStand(M(), bew)).toBe(NICHT_ERHALTEN_STAND.OFFEN);
  });

  it("un signalement RETIRÉ reste retiré — la quantité ne le rouvre pas", () => {
    const bew = [aus("b1", 1, "07")];
    expect(meldungStand(M({ zurueckgezogen: true }), bew)).toBe(NICHT_ERHALTEN_STAND.ZURUECKGEZOGEN);
  });

  it("magasin non lu : toujours `null`, jamais une liste vide", () => {
    expect(offeneMeldungen([M()], null)).toBe(null);
    expect(erhalteneMenge(M(), null)).toBe(null);
  });
});
