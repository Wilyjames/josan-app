// ============================================================
//  03.09.2026 · R14 FAHRGEMEINSCHAFT — LE TRANSVERSAL DU LIEU (dossier IV).
//
//  CONCURRENCE : deux acceptations simultanees de la MEME place ; un changement
//    de conducteur pendant une acceptation.
//  INTEGRITE ET CASCADES : l'equipage et son vehicule retire ; l'equipage et le
//    plan d'accord ; la regle du deuxieme vehicule (Bloc 25) tenue AUX DEUX
//    PORTES.
//  PANNE : le changement interrompu ; et une file qui ne se bloque pas sur le
//    refus qui la traverse.
//  REPETITION : la cascade rejouee ne rebouge rien.
//  FRONTIERES NOMMEES, PROUVEES DES DEUX COTES : R12 (le permis et le
//    vehicule), R8 (le plan qui fait naitre), R10 (l'annulation qui eteint),
//    R13 (qui dort ou), R15 (le carburant du trajet), R19 (les couts).
//    Le cote R14 se JOUE ; le cote voisin se PROUVE par son propre appel — le
//    fichier voisin est lu, jamais ecrit (propriete d'un autre Revier).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../repository.js";
import { fgAktualitaet, fgAnalyse, fgStatistik, startpunktVon, ersparnisRechnen } from "../logic.js";
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { gruppierbar } from "../../kraftstoff/plausibilitaet.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const quelle = (p) => readFileSync(join(RACINE, "src", p), "utf8");

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const EQUIPAGE = (p = {}) => ({
  datum: TAG, baustelle: ZIEL, plaetze: 4,
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }], ...p,
});

// ------------------------------------------------------------
//  T · CONCURRENCE
// ------------------------------------------------------------
describe("R14 · TRANSVERSAL — la concurrence", () => {
  it("DEUX HOMMES SE JETTENT SUR LA MEME PLACE : un seul monte, l'autre recoit un refus nomme", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 1 }, "EL");
    const r = await Promise.allSettled([
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL"),
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-cem", name: "Cem" }, "EL"),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const refus = r.find((x) => x.status === "rejected");
    expect(refus.reason.message).toBe("Kein freier Platz — Auto ist voll.");
    // L'ETAT RELU : une seule place, un seul homme dedans. Pas de surcharge.
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.mitfahrer).toHaveLength(1);
    // Et la trace ne raconte qu'une seule montee.
    expect((await verlaufListe("fahrgemeinschaft")).filter((x) => x.aktion === "eingestiegen"))
      .toHaveLength(1);
  });

  it("CINQ HOMMES POUR TROIS PLACES, tous en meme temps : exactement trois montent", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3 }, "EL");
    const r = await Promise.allSettled(["b", "c", "d", "e", "g"].map((k) =>
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-" + k, name: "MA " + k }, "EL")));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(3);
    expect(r.filter((x) => x.status === "rejected")).toHaveLength(2);
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.mitfahrer).toHaveLength(3);
    expect(new Set(etat.mitfahrer.map((m) => m.maId)).size).toBe(3);   // aucun doublon
  });

  it("UN CHANGEMENT DE CONDUCTEUR PENDANT UNE ACCEPTATION : les deux ecritures se suivent, aucune ne s'ecrase", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    const [wechsel, zustieg] = await Promise.all([
      fahrgemeinschaftRepository.aendern(f.id, { fahrerId: "ma-dirk", fahrerName: "Dirk" }, "EL"),
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL"),
    ]);
    expect(wechsel).toBeTruthy(); expect(zustieg).toBeTruthy();
    const [etat] = await fahrgemeinschaftRepository.liste();
    // Le conducteur EST Dirk ET Bernd EST a bord : la file a serialise les deux.
    expect(etat.fahrerName).toBe("Dirk");
    expect(etat.mitfahrer.map((m) => m.name)).toEqual(["Bernd"]);
    expect(await fahrgemeinschaftRepository.liste()).toHaveLength(1);
  });

  it("DEUX ACCEPTATIONS SIMULTANEES du meme homme le meme jour : une seule tient", async () => {
    const r = await Promise.allSettled([
      fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL"),
      fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE({ baustelle: "Mainz Hbf" }), "EL"),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(r.find((x) => x.status === "rejected").reason.message)
      .toMatch(/Schon in einer bestätigten Fahrgemeinschaft/);
    expect(await fahrgemeinschaftenRepository.liste()).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  T · INTEGRITE ET CASCADES
// ------------------------------------------------------------
describe("R14 · TRANSVERSAL — l'integrite", () => {
  const GARAGE = { id: "fz-1", kennzeichen: "DA-AB 1", status: "werkstatt" };
  const TUEV_TOT = { id: "fz-2", kennzeichen: "DA-CD 2", status: "", tuevBis: "2026-01-01" };
  const GUT = { id: "fz-3", kennzeichen: "DA-EF 3", status: "", tuevBis: "2030-01-01" };

  it("L'EQUIPAGE ET SON VEHICULE : la voiture au garage est refusee A LA CREATION comme AU CHANGEMENT", async () => {
    const parc = [GARAGE, GUT];
    await expect(fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3, fahrzeugId: "fz-1", fahrzeuge: parc }, "EL"))
      .rejects.toThrow(/Werkstatt/);
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3, fahrzeugId: "fz-3", fahrzeuge: parc }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id, { fahrzeugId: "fz-1", fahrzeuge: parc }, "EL"))
      .rejects.toThrow(/Werkstatt/);
    expect((await fahrgemeinschaftRepository.liste())[0].fahrzeugId).toBe("fz-3");
  });

  it("LE VEHICULE RETIRE DU PARC est refuse par son nom meme : « existiert nicht mehr im Fuhrpark »", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3, fahrzeugId: "fz-weg", fahrzeuge: [GUT] }, "EL"))
      .rejects.toThrow("Fahrzeug nicht gefunden — es existiert nicht mehr im Fuhrpark");
  });

  it("BLOC 25 — la justification du deuxieme vehicule tient AUX DEUX PORTES", async () => {
    await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3 }, "EL");
    // ① a la creation
    await expect(fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Cem", plaetze: 3 }, "EL")).rejects.toThrow(/Grund für das weitere Fahrzeug ist Pflicht/);
    // ② au deplacement — la Fahrt d'un autre chantier qu'on ramene ici
    const cem = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Mainz Hbf",
      fahrerName: "Cem", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(cem.id, { baustelle: ZIEL }, "EL"))
      .rejects.toThrow(/Grund für das weitere Fahrzeug ist Pflicht/);
    // ③ avec motif, le deplacement passe — et le motif est CONSERVE
    const neu = await fahrgemeinschaftRepository.aendern(cem.id,
      { baustelle: ZIEL, mehrfahrzeugGrund: "Material im Kofferraum" }, "EL");
    expect(neu.mehrfahrzeugGrund).toBe("Material im Kofferraum");
    // ④ la Fahrt qui redevient seule sur son chantier ne garde pas un motif mort
    const allein = await fahrgemeinschaftRepository.aendern(cem.id, { baustelle: "Speyer Bf" }, "EL");
    expect(allein.mehrfahrzeugGrund).toBe(null);
  });

  it("L'EQUIPAGE ET LE PLAN D'ACCORD : d'accord → rien a dire ; en desaccord → chaque ecart est NOMME", () => {
    const fg = { ...EQUIPAGE(), status: "Bestätigt", fahrzeugId: "fz-3" };
    const parc = [GUT];
    expect(fgAktualitaet(fg, { eintraege: [{ name: "Anna", baustelle: ZIEL },
      { name: "Bernd", baustelle: ZIEL }], fahrzeuge: parc })).toEqual([]);
    const ecarts = fgAktualitaet({ ...fg, fahrzeugId: "fz-2" },
      { eintraege: [{ name: "Anna", baustelle: ZIEL }], fahrzeuge: [TUEV_TOT],
        sperreFn: fahrzeugNutzungssperre });
    const typen = ecarts.map((x) => x.typ);
    expect(typen).toContain("passagier_offen");     // Bernd n'est plus au plan
    expect(typen).toContain("fahrzeug_problem");    // et le TÜV est mort
    expect(ecarts.find((x) => x.typ === "fahrzeug_problem").text).toMatch(/TÜV abgelaufen/);
  });

  it("LA CAPACITE DEPASSEE APRES COUP est vue et dite (regle 8)", () => {
    const trop = { ...EQUIPAGE({ plaetze: 1,
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }] }),
      status: "Bestätigt" };
    const p = fgAktualitaet(trop, { eintraege: [{ name: "Anna", baustelle: ZIEL },
      { name: "Bernd", baustelle: ZIEL }, { name: "Cem", baustelle: ZIEL }] });
    expect(p.map((x) => x.text).join(" ")).toMatch(/2 Mitfahrer für 1 Plätze/);
  });
});

// ------------------------------------------------------------
//  T · PANNE
// ------------------------------------------------------------
describe("R14 · TRANSVERSAL — la panne", () => {
  it("UN REFUS QUI TRAVERSE LA FILE ne bloque pas le geste suivant", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 2 }, "EL");
    const r = await Promise.allSettled([
      fahrgemeinschaftRepository.aussteigen(f.id, "Fantomas", "EL"),     // refus
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL"),
      fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-cem", name: "Cem" }, "EL"),
    ]);
    expect(r[0].status).toBe("rejected");
    expect(r[1].status).toBe("fulfilled");
    expect(r[2].status).toBe("fulfilled");
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.mitfahrer.map((m) => m.name).sort()).toEqual(["Bernd", "Cem"]);
  });

  it("LE CHANGEMENT INTERROMPU ne laisse ni equipage sans conducteur ni etat a moitie ecrit", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    await expect(fahrgemeinschaftenRepository.aendern(fg.id,
      { fahrer: { maId: null, name: "" }, treffpunkt: "Lager" }, "EL"))
      .rejects.toThrow("Fahrer ist Pflicht");
    const [etat] = await fahrgemeinschaftenRepository.liste();
    expect(etat.fahrer.name).toBe("Anna");
    expect(etat.treffpunkt).toBeUndefined();      // le champ voisin n'a pas fui
    // Et le Verlauf ne raconte AUCUN changement qui n'a pas eu lieu.
    expect((await verlaufListe("fahrgemeinschaft")).filter((x) => x.aktion === "geaendert"))
      .toHaveLength(0);
  });

  it("UN ETAT DE DEPART CORROMPU ne fait pas tomber la lecture", async () => {
    const { sSet } = await import("../../../lib/storage.js");
    await sSet("state:fahrgemeinschaft", { fahrten: "pas-un-tableau" });
    expect(await fahrgemeinschaftRepository.liste()).toEqual([]);
    await sSet("state:fahrgemeinschaften", {});
    expect(await fahrgemeinschaftenRepository.liste()).toEqual([]);
  });
});

// ------------------------------------------------------------
//  T · REPETITION
// ------------------------------------------------------------
describe("R14 · TRANSVERSAL — la repetition", () => {
  it("LA CASCADE REJOUEE ne rebouge rien, et ne repose pas une seconde trace", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    const arg = { datum: TAG, baustelle: ZIEL,
      eintraege: [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
        { name: "Bernd", baustelle: ZIEL, status: "Storniert" }] };
    const un = await fahrgemeinschaftenRepository.stornoKaskade(arg, "EL");
    const deux = await fahrgemeinschaftenRepository.stornoKaskade(arg, "EL");
    expect(un.map((x) => x.wirkung)).toEqual(["aufloesen"]);
    expect(deux).toEqual([]);
    expect((await verlaufListe("fahrgemeinschaft")).filter((x) => x.aktion === "storno_aufgeloest"))
      .toHaveLength(1);
    expect(fgStatistik(await fahrgemeinschaftenRepository.liste(), []).geschaetzt.betrag).toBe(0);
  });

  it("LE MEME PROBLEME OUVERT ne s'empile pas — il attend sa decision", async () => {
    const { fgProblemRepository } = await import("../repository.js");
    const a = await fgProblemRepository.melden({ fgId: "fg-1", typ: "sonstiges",
      text: "Fahrer meldet sich nicht" }, "EL");
    const b = await fgProblemRepository.melden({ fgId: "fg-1", typ: "sonstiges",
      text: "Fahrer meldet sich nicht" }, "EL");
    expect(b.id).toBe(a.id);
    expect(await fgProblemRepository.liste()).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  T · LES FRONTIERES, DES DEUX COTES
// ------------------------------------------------------------
describe("R14 · TRANSVERSAL — les six frontieres nommees", () => {
  it("R12 · LE PERMIS ET LE VEHICULE — R14 n'a pas de regle a lui : il IMPORTE celle du Fuhrpark", () => {
    // Cote R14 : la regle est importee, jamais recopiee (le source le dit).
    const src = quelle("modules/fahrgemeinschaft/logic.js");
    expect(src).toContain('import { fahrzeugFuerMitarbeiterAm, fuehrerscheinStatus } from "../fuhrpark/logic.js";');
    expect(quelle("modules/fahrgemeinschaft/repository.js"))
      .toContain('import { fahrzeugNutzungssperre } from "../fuhrpark/logic.js";');
    // Cote R12 : la MEME fonction rend le MEME verdict.
    expect(fahrzeugNutzungssperre({ tuevBis: "2026-01-01" }, new Date("2026-09-07")))
      .toMatch(/TÜV abgelaufen/);
    expect(fahrzeugNutzungssperre({ tuevBis: "2030-01-01" }, new Date("2026-09-07"))).toBe(null);
    // Et le banc d'interaction du voisin existe : la frontiere est tenue la-bas aussi.
    expect(quelle("__tests__/interaktion.fahrgemeinschaft-fahrzeug.test.js")).toContain("TÜV");
  });

  it("R8 · LE PLAN QUI FAIT NAITRE — sans entree de plan, R14 ne propose rien ; avec, il propose", () => {
    const mitarbeiter = [{ id: "ma-anna", name: "Anna", start: "Weg 1, 64283 Darmstadt" },
      { id: "ma-bernd", name: "Bernd", start: "Weg 2, 64283 Darmstadt" }];
    const scheine = { "ma-anna": { nummer: "B-1", klasse: "B", gueltigBis: "2030-01-01",
      privatAuto: true, privatAutoSitze: 5 } };
    expect(fgAnalyse({ datum: TAG, baustelle: ZIEL, eintraege: [], mitarbeiter,
      fuehrerscheine: scheine }).vorschlaege).toEqual([]);
    expect(fgAnalyse({ datum: TAG, baustelle: ZIEL, mitarbeiter, fuehrerscheine: scheine,
      eintraege: [{ name: "Anna", baustelle: ZIEL, von: "07:00" },
        { name: "Bernd", baustelle: ZIEL, von: "07:00" }] }).vorschlaege).toHaveLength(1);
    // Cote R8 : c'est l'ecran du plan qui fournit les entrees a l'analyse.
    expect(quelle("modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"))
      .toContain("weekEinsaetze");
  });

  it("R10 · L'ANNULATION QUI ETEINT — R14 expose la cascade, et le plan l'APPELLE a sa porte", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    const w = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: ZIEL,
      eintraege: [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
        { name: "Bernd", baustelle: ZIEL, status: "Storniert" }] }, "EL");
    expect(w).toEqual([{ id: fg.id, wirkung: "aufloesen" }]);
    // Cote R10 : la porte de l'annulation appelle NOMMEMENT cette cascade.
    expect(quelle("legacy/App.jsx"))
      .toContain("fahrgemeinschaftenRepository.stornoKaskade({datum,baustelle,eintraege}");
  });

  it("R13 · QUI DORT OU — le point de depart vient du LOGEMENT, par la fonction du voisin", () => {
    const unterkuenfte = [{ id: "uk-1", name: "Pension Rhein", adresse: "Rheinstr. 5, 67547 Worms",
      belegungen: [{ maId: "ma-anna", von: "2026-09-01", bis: "2026-09-30" }] }];
    const s = startpunktVon({ ma: { id: "ma-anna", start: "Weg 1, 64283 Darmstadt" },
      name: "Anna", datum: TAG, unterkuenfte });
    expect(s).toMatchObject({ adresse: "Rheinstr. 5, 67547 Worms", quelle: "unterkunft",
      unterkunftId: "uk-1", unterkunftName: "Pension Rhein" });
    // Hors sejour, le domicile reprend la main : la frontiere est bornee dans le temps.
    expect(startpunktVon({ ma: { id: "ma-anna", start: "Weg 1, 64283 Darmstadt" },
      name: "Anna", datum: "2026-10-15", unterkuenfte }).quelle).toBe("wohnort");
    // Cote R13 : R14 lit la regle du logement chez son proprietaire.
    expect(quelle("modules/fahrgemeinschaft/logic.js"))
      .toContain('import { maUnterkunftAm } from "../unterkunft/logic.js";');
  });

  it("R15 · LE CARBURANT DU TRAJET — R14 nomme le conflit, et le Kraftstoff groupe PAR l'id de la FG", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    // Cote R15 : `gruppierbar` traite d'un bloc les demandes qui portent le
    // MEME `fgId` — la Fahrgemeinschaft prime sur le vehicule et la Baustelle.
    const g = gruppierbar([
      { id: "a1", datum: TAG, fgId: fg.id, baustelle: ZIEL },
      { id: "a2", datum: TAG, fgId: fg.id, baustelle: ZIEL },
    ]);
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe("fahrgemeinschaft");
    expect(g[0].schluessel).toBe(fg.id);
    expect(g[0].anzahl).toBe(2);
    // Cote R14 : l'ecran du lieu confronte les demandes a ses equipages.
    expect(quelle("legacy/App.jsx")).toContain("kraftstoffKonflikte(fgKfQ.data||[],anfragen)");
  });

  it("R19 · LES COUTS — ce que R14 confirme est ce que la Statistik additionne, sans arrondi perdu", async () => {
    const a = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });   // 15,48 €
    const b = ersparnisRechnen({ kmReferenz: 61, kmFahrgemeinschaft: 30 });
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...a }, "EL");
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE({ datum: "2026-09-08" }), ...b }, "EL");
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.geschaetzt.betrag).toBe(Math.round((a.betrag + b.betrag) * 100) / 100);
    expect(st.geschaetzt.liter).toBe(Math.round((a.liter + b.liter) * 100) / 100);
    // Chaque ligne se refait toute seule ; la somme aussi.
    for (const e of [a, b])
      expect(Math.round(e.liter * 1.8 * 100) / 100).toBe(e.betrag);
  });
});
