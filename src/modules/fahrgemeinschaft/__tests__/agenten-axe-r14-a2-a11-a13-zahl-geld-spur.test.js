// ============================================================
//  03.09.2026 · R14 FAHRGEMEINSCHAFT — BATTERIE V10, AXES A2 / A11 / A13.
//
//  A2  « UN CHIFFRE SUIVI DE BOUT EN BOUT » (dossier R14 III) : un trajet
//      suivi — l'equipage, les kilometres, le partage des couts, ce que le
//      carburant en lit (frontiere R15), ce que les statistiques en disent
//      (frontiere R19).
//  A11 « L'ARGENT » : le partage des couts au centime ; ce qui remonte aux
//      statistiques ; AUCUN cout fantome pour un trajet annule.
//  A13 « LA TRACE » : qui a propose, qui a accepte, qui a change ; le refus
//      motive.
//
//  TOUT PASSE PAR LES PORTES REELLES : `fahrgemeinschaftRepository`,
//  `fahrgemeinschaftenRepository`, `fgVorschlagRepository` sur le magasin en
//  memoire (MEM/DEMO), et `verlaufListe` pour la trace. Aucun objet d'etat
//  n'est ecrit a la main dans le magasin.
//
//  LE CHIFFRE SUIVI, UNE SEULE FOIS POSE : 201 km de reference contre 100 km
//  en covoiturage → 101 km economises → 8,6 L → 15,48 €. Il doit etre LE MEME
//  a la sortie de `ersparnisRechnen`, dans la Fahrgemeinschaft confirmee, dans
//  `fgStatistik` (R19), et il doit se RECOMPOSER depuis ce que l'ecran montre
//  (litres affiches x prix = euros affiches) — la reparation Q25 du 03.09.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository, fgVorschlagRepository }
  from "../repository.js";
import { ersparnisRechnen, fgStatistik, kraftstoffKonflikte, FG_REGELN_STANDARD } from "../logic.js";

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

/** L'equipage type du dossier : Anna conduit, Bernd et Cem montent. */
const EQUIPAGE = () => ({
  datum: TAG, baustelle: ZIEL, plaetze: 4,
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }],
});

// ------------------------------------------------------------
//  A2 — LE CHIFFRE, DE SA NAISSANCE A LA STATISTIK
// ------------------------------------------------------------
describe("R14 · A2 — un chiffre suivi de bout en bout : 101 km → 8,6 L → 15,48 €", () => {
  it("le calcul naissant : 201 km de reference, 100 km partages", () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    expect(e.kmErsparnis).toBe(101);
    expect(e.liter).toBe(8.6);
    expect(e.betrag).toBe(15.48);
    // Le centime se REFAIT depuis ce que l'ecran montre — c'est la clause Q25.
    expect(Math.round(e.liter * FG_REGELN_STANDARD.kraftstoffPreis * 100) / 100).toBe(e.betrag);
  });

  it("le meme chiffre traverse la porte de confirmation SANS bouger d'un centime", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    expect(fg.status).toBe("Bestätigt");
    expect(fg.kmErsparnis).toBe(101);
    expect(fg.liter).toBe(8.6);
    expect(fg.betrag).toBe(15.48);
  });

  it("frontiere R19 — la Statistik du lieu rend EXACTEMENT le meme chiffre", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.bestaetigt).toBe(1);
    expect(st.geschaetzt).toEqual({ km: 101, liter: 8.6, betrag: 15.48 });
    // Estime n'est pas REEL tant que le trajet n'a pas eu lieu (regles 13/14).
    expect(st.bestaetigtReal).toEqual({ km: 0, liter: 0, betrag: 0 });
    // Deux passagers = deux voitures evitees ; 2 sieges occupes sur 4.
    expect(st.fahrzeugeVermieden).toBe(2);
    expect(st.auslastung).toBe(0.5);
    expect(st.jeBaustelle[ZIEL]).toEqual({ bestaetigt: 1, kmErsparnis: 101 });
  });

  it("le trajet REELLEMENT fait bascule l'estimation en economie confirmee", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL",
      { schichtStatus: "Erfolgreich" });
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.bestaetigtReal).toEqual({ km: 101, liter: 8.6, betrag: 15.48 });
  });

  it("frontiere R15 — le carburant lit l'equipage : 1 voiture confirmee, 3 demandes separees", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    const fgs = await fahrgemeinschaftenRepository.liste();
    const anfragen = [
      { maId: "ma-anna", datum: TAG, baustelle: ZIEL },
      { maId: "ma-bernd", datum: TAG, baustelle: ZIEL },
      { maId: "ma-cem", datum: TAG, baustelle: ZIEL },
    ];
    const k = kraftstoffKonflikte(fgs, anfragen);
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ datum: TAG, baustelle: ZIEL, fahrzeuge: 1, anfragen: 3 });
    expect(k[0].text).toContain("3 getrennte Kraftstoff-Anfragen");
    // Un homme HORS de l'equipage ne fabrique aucun conflit : le ciblage compte
    // les gens de la Fahrgemeinschaft, pas les demandes du chantier.
    expect(kraftstoffKonflikte(fgs, [{ maId: "ma-fremd", datum: TAG, baustelle: ZIEL }])).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A11 — L'ARGENT
// ------------------------------------------------------------
describe("R14 · A11 — l'argent au centime, et aucun euro fantome", () => {
  it("le partage se recompose pour VINGT valeurs de suite (litres affiches x prix = euros)", () => {
    for (let km = 1; km <= 20; km++) {
      const e = ersparnisRechnen({ kmReferenz: 2 * km, kmFahrgemeinschaft: km });
      expect(Math.round(e.liter * FG_REGELN_STANDARD.kraftstoffPreis * 100) / 100).toBe(e.betrag);
    }
  });

  it("sans distance connue, aucun euro n'est INVENTE — tout reste null, jamais 0", () => {
    expect(ersparnisRechnen({ kmReferenz: null, kmFahrgemeinschaft: 100 }))
      .toEqual({ kmReferenz: null, kmFahrgemeinschaft: null, kmErsparnis: null, liter: null, betrag: null });
  });

  it("un covoiturage plus long que les trajets separes ne rend jamais un negatif", () => {
    const e = ersparnisRechnen({ kmReferenz: 40, kmFahrgemeinschaft: 90 });
    expect(e.kmErsparnis).toBe(0); expect(e.liter).toBe(0); expect(e.betrag).toBe(0);
  });

  it("A11/A10 · le trajet ANNULE ne laisse aucun cout : la cascade l'eteint et la Statistik le retire", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    expect(fgStatistik(await fahrgemeinschaftenRepository.liste(), []).geschaetzt.betrag).toBe(15.48);
    // La Schicht est stornierte : plus personne n'est planifie sur ce chantier.
    const wirkung = await fahrgemeinschaftenRepository.stornoKaskade({
      datum: TAG, baustelle: ZIEL,
      eintraege: [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
        { name: "Bernd", baustelle: ZIEL, status: "Storniert" },
        { name: "Cem", baustelle: ZIEL, status: "Storniert" }] }, "EL");
    expect(wirkung.map((w) => w.wirkung)).toEqual(["aufloesen"]);
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.beendet).toBe(1);
    expect(st.geschaetzt).toEqual({ km: 0, liter: 0, betrag: 0 });
    expect(st.bestaetigtReal).toEqual({ km: 0, liter: 0, betrag: 0 });
  });

  it("A11 · une Schicht ANNULEE refuse d'etre declaree « effectuee » — pas d'economie reelle sur un Ausfall", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL",
      { schichtStatus: "Ausfallschicht bezahlt" })).rejects.toThrow(/keine reale Ersparnis/);
    expect(fgStatistik(await fahrgemeinschaftenRepository.liste(), []).bestaetigtReal.betrag).toBe(0);
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE
// ------------------------------------------------------------
describe("R14 · A13 — qui a propose, qui a accepte, qui a change, qui a refuse", () => {
  it("le fil complet d'une Fahrt s'ancre sur UN identifiant : angelegt → eingestiegen → ausgestiegen → geloescht", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: ZIEL, fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await fahrgemeinschaftRepository.aussteigen(f.id, "ma-bernd", "EL");
    await fahrgemeinschaftRepository.loeschen(f.id, "EL", "Einsatz abgesagt");
    const log = (await verlaufListe("fahrgemeinschaft")).filter((x) => x.ref === f.id);
    expect(log.map((x) => x.aktion).sort())
      .toEqual(["ausgestiegen", "eingestiegen", "fahrt_angelegt", "fahrt_geloescht"].sort());
    // Le refus documente : la suppression porte son motif (regle 18).
    expect(log.find((x) => x.aktion === "fahrt_geloescht").grund).toBe("Einsatz abgesagt");
    // Chacune des quatre lignes ancre la Fahrt : le fil se recolle.
    expect(log.every((x) => x.ref === f.id)).toBe(true);
  });

  it("QUI A PROPOSE : le calcul des Vorschlaege est trace avec son compte", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [{ fahrer: { maId: "ma-anna", name: "Anna" },
        mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }], kmErsparnis: 101 }] }, "Fahrgemeinschaft");
    const l = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "vorschlaege_berechnet");
    expect(l).toBeTruthy();
    // n°159 : un ROLE passe par l'appelant ne devient pas une personne — il
    // rejoint sa vraie colonne (`rolle`), et `akteur` reste « System ».
    expect(l.rolle).toBe("Fahrgemeinschaft");
    expect(l.details).toMatchObject({ datum: TAG, baustelle: ZIEL, anzahl: 1 });
  });

  it("QUI A ACCEPTE : la confirmation nomme l'acteur, l'equipage, et retire le Vorschlag source", async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [{ fahrer: { maId: "ma-anna", name: "Anna" },
        mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }], plaetze: 4, kmErsparnis: 101 }] }, "Fahrgemeinschaft");
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...v, datum: TAG, baustelle: ZIEL }, "Einsatzleitung");
    expect(fg.quelleVorschlagId).toBe(v.id);
    expect(fg.bestaetigtVon).toBe("Einsatzleitung");
    expect(await fgVorschlagRepository.liste()).toEqual([]);   // le Vorschlag est TRAITE
    const l = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "bestaetigt");
    expect(l.rolle).toBe("Einsatzleitung");
    expect(l.ref).toBe(fg.id);
    expect(l.details).toMatchObject({ datum: TAG, baustelle: ZIEL, fahrer: "Anna", mitfahrer: ["Bernd"] });
  });

  it("QUI A CHANGE : le changement de conducteur ecrit ANCIEN → NOUVEAU dans la trace", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    await fahrgemeinschaftenRepository.aendern(fg.id,
      { fahrer: { maId: "ma-dirk", name: "Dirk" }, abfahrtZeit: "05:30" }, "Fuhrpark");
    const l = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "geaendert");
    expect(l.rolle).toBe("Fuhrpark");
    expect(l.vorher).toContain("Anna");
    expect(l.nachher).toContain("Dirk");
    expect(l.nachher).toContain("05:30");
    expect(l.details.felder).toEqual(["fahrer", "abfahrtZeit"]);
  });

  it("LE REFUS EST MOTIVE — sans motif la porte se ferme, avec motif il est trace et compte", async () => {
    await expect(fahrgemeinschaftenRepository.ablehnen({ ...EQUIPAGE() }, "   ", "EL"))
      .rejects.toThrow("Grund der Ablehnung ist Pflicht.");
    const ab = await fahrgemeinschaftenRepository.ablehnen({ ...EQUIPAGE() },
      "Fahrer hat einen Arzttermin", "EL");
    expect(ab.status).toBe("Abgelehnt");
    expect(ab.ablehnGrund).toBe("Fahrer hat einen Arzttermin");
    const l = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "abgelehnt");
    expect(l.grund).toBe("Fahrer hat einen Arzttermin");
    expect(l.ref).toBe(ab.id);
    // R19 : le motif remonte a la Statistik, compte par motif.
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.abgelehnt).toBe(1);
    expect(st.ablehnGruende["Fahrer hat einen Arzttermin"]).toBe(1);
  });
});
