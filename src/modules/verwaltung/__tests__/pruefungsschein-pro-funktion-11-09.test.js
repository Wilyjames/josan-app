// ============================================================
//  11.09.2026 — LE PRÜFUNGSSCHEIN BLOQUE PRO FUNKTION.
//
//  ORDRE DU CEO, mot pour mot (11.09.2026) :
//    « il y a un grand problème énorme sur l'application au niveau des
//      documents et Scheine, au niveau du Prüfungsschein. On doit encore
//      mettre à jour, parce que le Prüfungsschein doit bloquer PRO FUNKTION,
//      et le blocage du Mitarbeiter doit concerner la fonction concernée. Un
//      Mitarbeiter peut avoir plusieurs Prüfungsscheine : il peut être OK sur
//      son Prüfungsschein en tant que Sipo et ne pas être OK sur son
//      Prüfungsschein en tant que HiBa ; il doit être planifiable sur sa
//      fonction qui est OK mais bloqué sur son Prüfungsschein en tant que
//      HiBa. Tu as toutes les fonctions possibles : adapte le blocage et le
//      Prüfungsschein pro Fonction, prends cela déjà dans la base de
//      données. »
//
//  CE QUI ÉTAIT MESURÉ AVANT. `istVoraussetzung(typ)` ne lisait qu'un seul
//  paramètre, `typ.pflicht`, et repliait « le type nomme au moins une
//  fonction » sur « le type est exigé de tout le monde ». `maPlanbar` lui
//  passait pourtant les fonctions de l'homme, et la porte de planification lui
//  passait celle de la Schicht (einsatzsteuerung/logic.js l.496) : la
//  plomberie « par fonction » existait de bout en bout, et la règle, au bout,
//  jetait l'argument. Un Prüfungsschein HIB périmé fermait donc la journée
//  entière d'un homme dont le Prüfungsschein Sipo était valable et contrôlé.
//
//  C'est la troisième forme de défaut de cette maison, prise à l'envers : ici
//  le déclencheur EXISTE et appelle bien la règle — c'est la règle qui ne lit
//  pas ce qu'on lui tend.
//
//  DEUX ÉTAGES, comme toute unité de cette maison :
//   · UNIT  — la règle seule, sur des types écrits à la main.
//   · KETTE — le vrai catalogue du repository, la vraie porte de
//             planification, le vrai radar « Wer ist nicht planbar ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, pruefungsscheinName, PRUEFUNGSSCHEIN_TYPEN_STANDARD, VERWALTUNG_KEY } from "../repository.js";
import {
  istVoraussetzung, betroffeneFunktionen, voraussetzungsFunktionen, funktionsSchluessel,
  maPlanbar, maPlanbarFuerEinsaetze, nichtPlanbar, sperrGrundText, sperrGruendeText,
  sperrChipText, dokumenteVon, funktionsLage,
} from "../logic.js";
import auto from "../../../i18n.auto.js";
import { darfEingeplantWerden, SPERRE, sperrText, zellenEntscheidung } from "../../einsatzsteuerung/logic.js";
import { schichtBereitschaft } from "../../../lib/bereitschaft.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";

const NOW = new Date("2026-10-05T09:00:00");

const MA = { id: "ma-hib", name: "Ionut Radu" };
// Il exerce DEUX fonctions : Sicherungsposten (100 SI) et Hilfsbediener (375 HIB).
const FUNKTIONEN = ["100 SI", "375 HIB"];

const T_SI = { id: "t-si", name: "Prüfungsschein 100 SI Sicherungsposten",
  kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
const T_HIB = { id: "t-hib", name: "Prüfungsschein 375 HIB Hilfsbediener",
  kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] };
const T_BAHNARZT = { id: "t-arzt", name: "Bahnarzt-Untersuchung",
  kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };

const geprueft = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
// Son Schein Sipo est valable et contrôlé ; son Schein HIB a expiré le 30.09.
const D_SI = { id: "d-si", mitarbeiterId: MA.id, typId: "t-si",
  ausgestelltAm: "2024-01-01", ablaufAm: "2027-06-30", deletedAt: null, pruefung: geprueft };
const D_HIB = { id: "d-hib", mitarbeiterId: MA.id, typId: "t-hib",
  ausgestelltAm: "2023-09-30", ablaufAm: "2026-09-30", deletedAt: null, pruefung: geprueft };

const TYPEN = [T_SI, T_HIB];
const DOKUMENTE = [D_SI, D_HIB];

// ============================================================
//  ÉTAGE UNIT — la règle seule
// ============================================================
describe("UNIT · la règle lit les fonctions", () => {
  it("① un Schein de fonction n'est exigé que de SA fonction", () => {
    expect(istVoraussetzung(T_HIB, ["375 HIB"]), "du Hilfsbediener, oui").toBe(true);
    expect(istVoraussetzung(T_HIB, ["100 SI"]), "du Sicherungsposten, non").toBe(false);
    expect(istVoraussetzung(T_HIB, FUNKTIONEN), "de celui qui exerce les deux, oui").toBe(true);
    expect(istVoraussetzung(T_HIB, []), "d'un homme sans fonction au registre, non").toBe(false);
  });

  it("② les écritures anciennes désignent la même fonction que les codes", () => {
    // funktionsCode replie « HIBA », « HIB », « 375 HIB » et « 375 » sur « 375 ».
    for (const schreibweise of ["375", "375 HIB", "HIB", "HIBA", "Helfer FA"])
      expect(istVoraussetzung(T_HIB, [schreibweise]), schreibweise).toBe(true);
    expect(funktionsSchluessel(["375 HIB", "HIBA", "375"]),
      "une seule clef pour trois écritures").toEqual(["375"]);
    // Une écriture que le catalogue ne connaît pas ne DISPARAÎT pas : elle
    // garde sa forme nue et continue de se comparer à elle-même. Sinon un
    // libellé maison cesserait de bloquer, en silence.
    const maison = { id: "t-x", name: "Hausschein", voraussetzungFuerFunktionen: ["Sonderposten Nord"] };
    expect(voraussetzungsFunktionen(maison)).toEqual(["SONDERPOSTEN NORD"]);
    expect(istVoraussetzung(maison, ["sonderposten  nord"]), "casse et espaces repliés").toBe(true);
    expect(istVoraussetzung(maison, ["100 SI"])).toBe(false);
  });

  it("③ un Pflicht ferme TOUT — la moitié du n°75 qui ne bouge pas", () => {
    for (const fn of [["100 SI"], ["375 HIB"], [], null])
      expect(istVoraussetzung(T_BAHNARZT, fn), `Pflicht pour ${JSON.stringify(fn)}`).toBe(true);
    expect(betroffeneFunktionen(T_BAHNARZT, FUNKTIONEN),
      "il ne NOMME aucune fonction : son silence veut dire « partout »").toEqual([]);
  });

  it("④ sans second argument, la question est « ce type peut-il bloquer quelqu'un ? »", () => {
    // C'est CETTE question que posent la pastille de l'écran et le dossier du
    // Mitarbeiter. La confondre avec « pour un homme sans fonction » rendrait
    // l'écran muet sur treize types d'un coup.
    expect(istVoraussetzung(T_HIB)).toBe(true);
    expect(istVoraussetzung(T_HIB, [])).toBe(false);
    expect(istVoraussetzung({ id: "t-frei", name: "Arbeitsvertrag" })).toBe(false);
  });

  it("⑤ maPlanbar : le Schein HIB périmé ferme HIB et laisse le Sipo ouvert", () => {
    const alsSipo = maPlanbar(DOKUMENTE, TYPEN, ["100 SI"], NOW);
    expect(alsSipo.planbar, "sa Schicht de Sicherungsposten tient").toBe(true);
    expect(alsSipo.gruende).toEqual([]);

    const alsHib = maPlanbar(DOKUMENTE, TYPEN, ["375 HIB"], NOW);
    expect(alsHib.planbar, "sa Schicht de Hilfsbediener, non").toBe(false);
    expect(alsHib.gruende).toHaveLength(1);
    expect(alsHib.gruende[0]).toMatchObject({ typName: T_HIB.name, ablaufAm: "2026-09-30", funktionen: ["375"] });
    expect(alsHib.gesperrteFunktionen).toEqual(["375"]);
    expect(alsHib.alleFunktionen, "rien au-delà de HIB").toBe(false);
  });

  it("⑥ appelé avec les DEUX fonctions (le radar), un seul motif sort, et il nomme HIB", () => {
    const p = maPlanbar(DOKUMENTE, TYPEN, FUNKTIONEN, NOW);
    expect(p.planbar).toBe(false);
    expect(p.gruende.map((g) => g.typName), "le Schein Sipo ne dit rien : il est valable")
      .toEqual([T_HIB.name]);
    expect(p.gesperrteFunktionen).toEqual(["375"]);
  });

  it("⑦ un Pflicht périmé, lui, ferme les deux fonctions", () => {
    const dok = [...DOKUMENTE, { id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt",
      ablaufAm: "2026-08-31", deletedAt: null, pruefung: geprueft }];
    const typen = [...TYPEN, T_BAHNARZT];
    for (const fn of [["100 SI"], ["375 HIB"]])
      expect(maPlanbar(dok, typen, fn, NOW).planbar, `fermé aussi pour ${fn}`).toBe(false);
    const p = maPlanbar(dok, typen, FUNKTIONEN, NOW);
    expect(p.alleFunktionen, "un Pflicht dans le lot : tout est fermé").toBe(true);
    expect(p.gesperrteFunktionen, "…et on n'énumère pas une liste qui mentirait").toEqual([]);
  });

  it("⑧ la PHRASE du motif dit pour quelle fonction l'homme est refusé", () => {
    const alsHib = maPlanbar(DOKUMENTE, TYPEN, ["375 HIB"], NOW);
    const phrase = sperrGrundText(alsHib.gruende[0]);
    expect(phrase).toContain("Prüfungsschein 375 HIB Hilfsbediener");
    expect(phrase).toContain("30.09.2026");
    expect(phrase, "« nicht planbar als HIB » — le sigle du catalogue, pas un code nu")
      .toMatch(/nicht planbar als HIB$/);

    // Un Pflicht se tait sur les fonctions : il les ferme toutes.
    const pflichtGrund = maPlanbar(
      [{ id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt", ablaufAm: "2026-08-31", pruefung: geprueft }],
      [T_BAHNARZT], FUNKTIONEN, NOW).gruende[0];
    expect(sperrGrundText(pflichtGrund)).toBe("Bahnarzt-Untersuchung (abgelaufen 31.08.2026)");
  });

  it("⑨ le dossier du Mitarbeiter sait, pour chaque pièce, quelle fonction elle conditionne", () => {
    const dossier = dokumenteVon(DOKUMENTE, TYPEN, MA.id, NOW);
    const parNom = Object.fromEntries(dossier.map((d) => [d.typName, d]));
    expect(parNom[T_HIB.name]).toMatchObject({ fuerFunktionen: ["375"], pflichtFuerAlle: false,
      istVoraussetzung: true, status: "abgelaufen" });
    expect(parNom[T_SI.name]).toMatchObject({ fuerFunktionen: ["100"], status: "gueltig" });
  });
});

// ============================================================
//  ÉTAGE KETTE — le vrai catalogue, la vraie porte, le vrai radar
// ============================================================
describe("KETTE · du catalogue semé jusqu'à la porte de planification", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  it("⑩ le semis pose UN Prüfungsschein par fonction du Nachweis", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD).toHaveLength(FUNKTIONS_KATALOG.length);
    for (const f of FUNKTIONS_KATALOG) {
      const t = u.dokumentTypen.find((x) => x.name === pruefungsscheinName(f));
      expect(t, `Prüfungsschein ${f.code}`).toBeTruthy();
      expect(t.kategorie).toBe("pruefung");
      expect(t.pflicht, "aucun n'est exigé de tout le monde").toBe(false);
      expect(t.voraussetzungFuerFunktionen).toEqual([f.code]);
      expect(t.warnungTage).toEqual([30, 7]);
    }
  });

  it("⑩b LE SEMIS v2 → v3 : il ajoute, il ne renomme rien et ne ressuscite rien", async () => {
    // Un registre déjà semé en v2 : les quatre pièces de base, le
    // Prüfungsschein générique Pflicht, et un type maison. La Verwaltung a
    // renommé le Psychologische Untersuchung et supprimé le Schein 375.
    await verwaltungRepository.standardTypenSicherstellen();      // pose v3
    let u = await verwaltungRepository.uebersicht();
    const hibName = pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === "375"));
    const hib = u.dokumentTypen.find((t) => t.name === hibName);
    await verwaltungRepository.dokumentTypLoeschen(hib.id, "Verwaltung", "Wir haben keine Hilfsbediener");
    const psy = u.dokumentTypen.find((t) => t.name === "Psychologische Untersuchung");
    await verwaltungRepository.dokumentTypSpeichern({ ...psy, name: "Psychologischer Eignungstest" });

    // Le semis rejoué ne fait plus rien : la version est posée.
    expect(await verwaltungRepository.standardTypenSicherstellen()).toEqual({ angelegt: 0 });
    u = await verwaltungRepository.uebersicht();
    const namen = u.dokumentTypen.map((t) => t.name);
    expect(namen, "le type supprimé ne revient pas — le registre est souverain (n°70)").not.toContain(hibName);
    expect(u.dokumentTypenPapierkorb.some((t) => t.name === hibName), "…il est dans la corbeille").toBe(true);
    expect(namen, "le type renommé garde le nom que la Verwaltung lui a donné")
      .toContain("Psychologischer Eignungstest");
    expect(namen).not.toContain("Psychologische Untersuchung");
  });

  it("⑩c LE PRÜFUNGSSCHEIN GÉNÉRIQUE : il garde son nom, il rend son Pflicht", async () => {
    // Le Wortlaut du 04.08 nomme ce type (« sipo n est pas un schein le
    // ducument typ c est prüfungsschein ») : on ne le renomme pas. Ce qu'il
    // perd, c'est de fermer TOUTES les fonctions — un Prüfungsschein qui ne
    // dit pas de quelle fonction il est la preuve ne peut en fermer aucune.
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    const generisch = u.dokumentTypen.find((t) => t.name === "Prüfungsschein");
    expect(generisch, "il reste au catalogue : les documents déjà saisis le portent").toBeTruthy();
    expect(generisch.kategorie).toBe("pruefung");
    expect(generisch.pflicht, "il ne ferme plus toutes les fonctions").toBe(false);
    expect(generisch.voraussetzungFuerFunktionen, "et il n'en nomme aucune").toEqual([]);
    const perime = [{ id: "d-gen", mitarbeiterId: MA.id, typId: generisch.id,
      ablaufAm: "2026-08-31", deletedAt: null, pruefung: geprueft }];
    expect(maPlanbar(perime, u.dokumentTypen, FUNKTIONEN, NOW).planbar,
      "périmé, il ne bloque plus personne — le blocage est passé aux treize").toBe(true);
  });

  it("⑩d LE SEMIS DÉRIVE du Prüfungsschein générique un exemplaire par fonction inscrite — personne ne se réveille bloqué sous le régime strict", async () => {
    // 11.09.2026, 17 h (pupitre). Le monde VT2609 règle `dokumentRegel:
    // "auch_fehlend"` : treize types neufs SANS exemplaire auraient fermé les
    // quinze hommes sur chacune de leurs fonctions au premier écran ouvert
    // après le déploiement. Le générique valait pour toutes les fonctions :
    // le semis en dérive un exemplaire par fonction, mêmes dates, même Prüfung.
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const generisch = u.dokumentTypen.find((t) => t.name === "Prüfungsschein");
    await verwaltungRepository.funktionenSetzen(MA.id, FUNKTIONEN);
    const S = await sGet(VERWALTUNG_KEY, null);
    await sSet(VERWALTUNG_KEY, { ...S, dokumentTypenStandardVersion: 2,
      maDokumente: [...(S.maDokumente || []), { id: "d-gen", mitarbeiterId: MA.id, typId: generisch.id,
        ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: null, pruefung: geprueft }] });
    await verwaltungRepository.standardTypenSicherstellen();
    u = await verwaltungRepository.uebersicht();
    const typ = (code) => u.dokumentTypen.find((t) => t.name === pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === code)));
    const meine = u.maDokumente.filter((d) => d.mitarbeiterId === MA.id && !d.deletedAt);
    expect(meine.map((d) => d.typId).sort(), "le générique reste, un exemplaire par fonction s'ajoute")
      .toEqual([generisch.id, typ("100").id, typ("375").id].sort());
    for (const code of ["100", "375"]) {
      const d = meine.find((x) => x.typId === typ(code).id);
      expect(d, `Prüfungsschein ${code}`).toMatchObject({ ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", abgeleitetVon: "d-gen" });
      expect(d.pruefung, "la Prüfung du générique voyage avec").toMatchObject({ status: "geprueft" });
    }
    // Sous le régime strict, seules les pièces Pflicht que cet homme de banc n'a
    // pas (Bahnarzt, Psychologische Untersuchung, Aufenthaltstitel) peuvent encore
    // le fermer : AUCUN motif ne nomme un Prüfungsschein, aucune fonction n'est
    // fermée pour elle-même.
    const streng = maPlanbar(meine, u.dokumentTypen, FUNKTIONEN, NOW, { dokumentRegel: "auch_fehlend" });
    expect(streng.gruende.map((g) => g.typName).filter((n) => /Prüfungsschein/.test(n)),
      "aucun Prüfungsschein ne manque plus, ni SI ni HIB").toEqual([]);
    expect(streng.gruende.every((g) => !(g.funktionen || []).length), "ce qui reste ferme tout (Pflicht), jamais une fonction").toBe(true);
    // Rejoué (version remise à 2), le semis ne double rien.
    const S2 = await sGet(VERWALTUNG_KEY, null);
    await sSet(VERWALTUNG_KEY, { ...S2, dokumentTypenStandardVersion: 2 });
    await verwaltungRepository.standardTypenSicherstellen();
    u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.filter((d) => d.mitarbeiterId === MA.id && !d.deletedAt), "idempotent").toHaveLength(3);
  });

  it("⑩e LE SEMIS NE DÉRIVE RIEN d'un générique supprimé, ni pour un homme qui n'en a pas, ni pour une fonction hors catalogue", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const generisch = u.dokumentTypen.find((t) => t.name === "Prüfungsschein");
    await verwaltungRepository.funktionenSetzen(MA.id, ["100 SI", "999 XYZ"]);
    await verwaltungRepository.funktionenSetzen("ma-ohne", ["375 HIB"]);
    const S = await sGet(VERWALTUNG_KEY, null);
    await sSet(VERWALTUNG_KEY, { ...S, dokumentTypenStandardVersion: 2,
      maDokumente: [...(S.maDokumente || []),
        { id: "d-weg", mitarbeiterId: MA.id, typId: generisch.id, ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: "2026-09-01T00:00:00.000Z", pruefung: geprueft },
        { id: "d-gen2", mitarbeiterId: MA.id, typId: generisch.id, ausgestelltAm: "2026-02-01", ablaufAm: "2027-06-30", deletedAt: null, pruefung: geprueft }] });
    await verwaltungRepository.standardTypenSicherstellen();
    u = await verwaltungRepository.uebersicht();
    const typ = (code) => u.dokumentTypen.find((t) => t.name === pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === code)));
    const meine = u.maDokumente.filter((d) => d.mitarbeiterId === MA.id && !d.deletedAt);
    expect(meine.map((d) => d.typId).sort(), "un seul exemplaire dérivé : 100 SI ; « 999 XYZ » n'a pas de type ; le générique supprimé ne compte pas")
      .toEqual([generisch.id, typ("100").id].sort());
    expect(meine.find((d) => d.typId === typ("100").id).abgeleitetVon).toBe("d-gen2");
    expect(u.maDokumente.filter((d) => d.mitarbeiterId === "ma-ohne"), "sans générique, rien").toHaveLength(0);
  });

  it("⑪ LA MESURE DE L'ORDRE : une Schicht Sipo passe, la Schicht HIB du même jour est refusée", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const typ = (code) => u.dokumentTypen.find((t) =>
      t.name === pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === code)));

    await verwaltungRepository.funktionenSetzen(MA.id, FUNKTIONEN);
    const si = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: typ("100").id, ausgestelltAm: "2024-01-01", ablaufAm: "2027-06-30" });
    const hib = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: typ("375").id, ausgestelltAm: "2023-09-30", ablaufAm: "2026-09-30" });
    for (const d of [si, hib])
      await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "Verwaltung" });
    u = await verwaltungRepository.uebersicht();

    const kontext = { stammdaten: { mitarbeiter: [MA] }, maDokumente: u.maDokumente,
      dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen,
      antraege: [], schulungen: [], verfuegbarkeit: {} };

    const alsSipo = darfEingeplantWerden(MA, { datum: NOW, funktion: "100 SI", name: MA.name }, kontext);
    expect(alsSipo.erlaubt, "« il doit être planifiable sur sa fonction qui est OK »").toBe(true);

    const alsHib = darfEingeplantWerden(MA, { datum: NOW, funktion: "375 HIB", name: MA.name }, kontext);
    expect(alsHib.erlaubt, "« mais bloqué sur son Prüfungsschein en tant que HiBa »").toBe(false);
    const dokGrund = alsHib.gruende.find((g) => g.code === SPERRE.DOKUMENT);
    expect(dokGrund, "un refus exige son motif").toBeTruthy();
    expect(dokGrund.text).toBe(pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === "375")));
    expect(dokGrund.ablaufAm).toBe("2026-09-30");
    expect(dokGrund.funktionen, "la porte transporte la fonction fermée, elle ne la fabrique pas")
      .toEqual(["375"]);

    // ③ SANS fonction de Schicht, la porte retombe sur les fonctions de
    //    l'homme : un seul motif, et il nomme HIB.
    const ohneFunktion = darfEingeplantWerden(MA, { datum: NOW, funktion: null, name: MA.name }, kontext);
    expect(ohneFunktion.erlaubt).toBe(false);
    expect(ohneFunktion.gruende.filter((g) => g.code === SPERRE.DOKUMENT).map((g) => g.funktionen))
      .toEqual([["375"]]);

    // ④ LE RADAR de la Verwaltung dit QUI, SUR QUOI, et ce qui reste ouvert.
    const radar = nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(radar).toHaveLength(1);
    expect(radar[0].gesperrteFunktionen).toEqual(["375"]);
    expect(radar[0].alleFunktionen).toBe(false);
    expect(sperrChipText(radar[0]), "la pastille NOMME ce qui est fermé, et se tait sur le reste")
      .toBe("gesperrt für HIB");
    expect(sperrGruendeText(radar[0].gruende)).toMatch(/nicht planbar als HIB$/);
  });

  it("⑫ un Pflicht périmé ferme tout, et le radar ne promet aucune fonction ouverte", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const bahnarzt = u.dokumentTypen.find((t) => t.name === "Bahnarzt-Untersuchung");
    expect(bahnarzt.pflicht, "le Bahnarzt se demande à tout le monde").toBe(true);

    await verwaltungRepository.funktionenSetzen(MA.id, FUNKTIONEN);
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: bahnarzt.id, ausgestelltAm: "2024-08-31", ablaufAm: "2026-08-31" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "Verwaltung" });
    u = await verwaltungRepository.uebersicht();

    const kontext = { stammdaten: { mitarbeiter: [MA] }, maDokumente: u.maDokumente,
      dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen,
      antraege: [], schulungen: [], verfuegbarkeit: {} };
    for (const fn of ["100 SI", "375 HIB"])
      expect(darfEingeplantWerden(MA, { datum: NOW, funktion: fn, name: MA.name }, kontext).erlaubt,
        `le Bahnarzt périmé ferme aussi ${fn}`).toBe(false);

    const radar = nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(radar[0].alleFunktionen).toBe(true);
    expect(sperrChipText(radar[0]), "tout est fermé : la pastille ne nomme rien").toBe("gesperrt");
    expect(sperrGruendeText(radar[0].gruende), "et la phrase ne nomme aucune fonction")
      .not.toMatch(/nicht planbar als/);
  });
});

// ============================================================
//  ÉTAGE KETTE — LES LECTEURS DE LA RÈGLE, UN PAR UN.
//
//  Ordre du CEO, branche C : le Wochenplan, la Bereitschaft d'une Schicht et
//  la Lohnfreigabe doivent dire la MÊME chose que la porte. Chacun est mesuré
//  avec sa vraie fonction, jamais avec une copie du prédicat.
// ============================================================
describe("KETTE · les lecteurs", () => {
  const KONTEXT = {
    stammdaten: { mitarbeiter: [MA] }, maDokumente: DOKUMENTE, dokumentTypen: TYPEN,
    maFunktionen: { [MA.id]: FUNKTIONEN }, antraege: [], schulungen: [], verfuegbarkeit: {},
  };
  const tuer = (ma, funktion, name) =>
    darfEingeplantWerden(ma, { datum: NOW, funktion, name }, KONTEXT);

  it("⑬ LE WOCHENPLAN : la cellule « 100 SI » accepte le nom, la cellule « 375 HIB » le refuse", () => {
    // Le geste EXACT de `setP` (App.jsx) : `zellenEntscheidung` reçoit la
    // fonction DE LA CELLULE et la passe à la porte.
    const schreiben = (funktion) => zellenEntscheidung({
      zelle: { gemeldet: "", abgerechnet: "", funktion },
      feld: "gemeldet", wert: MA.name, stammdaten: KONTEXT.stammdaten,
      tuer, funktion, nurLesen: false });

    const sipo = schreiben("100 SI");
    expect(sipo.erlaubt, "sa Schicht de Sicherungsposten s'écrit").toBe(true);

    const hib = schreiben("375 HIB");
    expect(hib.erlaubt, "sa Schicht de Hilfsbediener, non").toBe(false);
    expect(sperrText(hib.gruende, (x) => x), "et le refus NOMME la fonction fermée")
      .toMatch(/nicht planbar als HIB$/);
  });

  it("⑭ LA BEREITSCHAFT d'une Schicht : bloquante en HIB, prête en Sipo", () => {
    // La personne de la cellule arrive avec le motif de LA PORTE (App.jsx :
    // `nichtPlanbar: u.erlaubt ? null : sperrText(...)`).
    const person = (funktion) => {
      const u = tuer(MA, funktion, MA.name);
      return { name: MA.name, funktion, bestaetigt: true, abwesend: null, doppelt: false,
        warnung: null, nichtPlanbar: u.erlaubt ? null : sperrText(u.gruende, (x) => x) };
    };
    const lage = (funktion) => schichtBereitschaft({ personen: [person(funktion)], zeitOk: true,
      fahrer: { noetig: true, vorhanden: true } });

    const alsSipo = lage("100 SI");
    expect(alsSipo.offen.map((c) => c.bereich),
      "rien de documentaire n'est ouvert sur sa Schicht de Sipo").not.toContain("verwaltung");

    const alsHib = lage("375 HIB");
    const verw = alsHib.offen.find((c) => c.bereich === "verwaltung");
    expect(verw, "la Schicht de Hilfsbediener, elle, n'est pas prête").toBeTruthy();
    expect(verw.text, "…et la Bereitschaft nomme la fonction, comme la porte")
      .toMatch(/nicht planbar als HIB$/);
  });

  it("⑮ LA LOHNFREIGABE : elle juge les fonctions VRAIMENT exercées, à leurs dates", () => {
    const einsatz = (funktion, iso) => ({ funktion, datum: new Date(iso + "T08:00:00") });

    // ① Un mois de Sipo : le Schein HIB périmé ne dit rien de cet argent.
    expect(maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN,
      [einsatz("100 SI", "2026-10-01"), einsatz("100 SI", "2026-10-02")]).planbar).toBe(true);

    // ② Un mois où il a tenu un poste de Hilfsbediener APRÈS l'échéance.
    const hibNach = maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN, [einsatz("375 HIB", "2026-10-01")]);
    expect(hibNach.planbar).toBe(false);
    expect(hibNach.gruende, "un seul motif, même si la fonction revient chaque jour").toHaveLength(1);
    expect(hibNach.gesperrteFunktionen).toEqual(["375"]);

    // ③ Le MÊME poste tenu AVANT l'échéance : le papier était valable ce jour-là.
    expect(maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN, [einsatz("375 HIB", "2026-09-01")]).planbar,
      "on n'arrête pas l'argent d'un travail fait en règle").toBe(true);

    // ④ Vingt journées, deux fonctions, UN motif dédoublonné.
    const monat = [];
    for (let j = 1; j <= 10; j++) {
      monat.push(einsatz("100 SI", `2026-10-${String(j).padStart(2, "0")}`));
      monat.push(einsatz("375 HIB", `2026-10-${String(j).padStart(2, "0")}`));
    }
    expect(maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN, monat).gruende).toHaveLength(1);

    // ⑤ Aucune fonction exercée : seul un Pflicht parle encore.
    expect(maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN, [], null, NOW).planbar,
      "pas une journée sur la voie : aucun Schein de fonction à produire").toBe(true);
    const mitPflicht = maPlanbarFuerEinsaetze(
      [{ id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt", ablaufAm: "2026-08-31", pruefung: geprueft }],
      [T_BAHNARZT], [], null, NOW);
    expect(mitPflicht.planbar, "…mais le Bahnarzt reste dû").toBe(false);
  });
});

// ============================================================
//  11.09.2026, SUITE DU CHANTIER — L'ÉTAT PAR FONCTION, ET SES ÉCRANS.
//
//  La règle savait dire « fermé comme HIB » ; la Verwaltung, elle, ne pouvait
//  toujours pas LE LIRE. Son dossier montrait deux listes qui ne se parlaient
//  pas : les fonctions de l'homme (« 100 SI · 375 HIB », sans état) et ses
//  papiers (avec leur état, mais sans dire quelle fonction chacun ouvre). La
//  jonction se faisait dans la tête du lecteur — celle-là même qu'un
//  planificateur au téléphone n'a pas le temps de faire.
//
//  `funktionsLage` la fait, et elle ne calcule rien de neuf : elle pose à
//  `maPlanbar` la MÊME question que la porte, une fois par fonction (S24).
// ============================================================
describe("UNIT · l'état de chaque fonction d'un homme", () => {
  it("⑯ une ligne par fonction : le Sipo ouvert, le Hilfsbediener fermé avec son motif", () => {
    const lage = funktionsLage(DOKUMENTE, TYPEN, FUNKTIONEN, NOW);
    expect(lage.map((f) => f.label), "l'ordre du registre est celui de l'écran")
      .toEqual(["100 SI", "375 HIB"]);
    expect(lage[0]).toMatchObject({ funktion: "100", planbar: true, gruende: [] });
    expect(lage[1]).toMatchObject({ funktion: "375", planbar: false });
    expect(sperrGruendeText(lage[1].gruende),
      "le motif est la phrase de la porte, pas une seconde écriture")
      .toBe("Prüfungsschein 375 HIB Hilfsbediener (abgelaufen 30.09.2026) — nicht planbar als HIB");
  });

  it("⑰ un Pflicht périmé ferme CHAQUE ligne, et aucune ne nomme de fonction", () => {
    const dok = [...DOKUMENTE, { id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt",
      ablaufAm: "2026-08-31", deletedAt: null, pruefung: geprueft }];
    const lage = funktionsLage(dok, [...TYPEN, T_BAHNARZT], FUNKTIONEN, NOW);
    expect(lage.every((f) => !f.planbar), "le Bahnarzt ferme les deux voies").toBe(true);
    expect(sperrGruendeText(lage[0].gruende), "et il ne nomme aucune fonction : il les ferme toutes")
      .toBe("Bahnarzt-Untersuchung (abgelaufen 31.08.2026)");
  });

  it("⑱ les écritures du registre sont repliées, les inconnues gardées", () => {
    // « HIBA », « 375 » et « 375 HIB » sont le même homme sur la même voie :
    // une seule ligne, pas trois.
    expect(funktionsLage(DOKUMENTE, TYPEN, ["HIBA", "375", "375 HIB"], NOW)
      .map((f) => f.label)).toEqual(["375 HIB"]);
    // Une fonction que le catalogue ne connaît pas ne DISPARAÎT pas de l'écran.
    const maison = funktionsLage([], [], ["Sonderposten Nord"], NOW);
    expect(maison.map((f) => f.label)).toEqual(["SONDERPOSTEN NORD"]);
    expect(maison[0].planbar, "aucun papier ne la conditionne : elle est ouverte").toBe(true);
    // Aucune fonction au registre : rien à montrer, et le bloc s'efface.
    expect(funktionsLage(DOKUMENTE, TYPEN, [], NOW)).toEqual([]);
  });
});

// ============================================================
//  ÉTAGE KETTE — LES TROIS SURFACES DE LA VERWALTUNG.
//
//  Lues à la source, comme le banc S24 voisin lit les siennes : ce qui compte
//  ici n'est pas qu'un composant se monte, c'est que l'écran APPELLE la règle
//  au lieu d'en recopier une phrase. Une phrase recopiée est une phrase qui
//  divergera (n°321, n°393).
// ============================================================
describe("KETTE · l'écran de la Verwaltung nomme la fonction", () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const ECRAN = src("../components/VerwaltungBereich.jsx");

  it("⑲ le dossier d'un homme rend le bloc « état par fonction », et il vient de la règle", () => {
    expect(ECRAN, "le bloc existe et se repère au banc d'écran").toContain('data-testid="funktions-lage"');
    expect(ECRAN, "il appelle `funktionsLage` — la règle, pas une copie").toMatch(/funktionsLage\(/);
    expect(ECRAN, "et son motif est la phrase de la maison").toMatch(/sperrGruendeText\(f\.gruende\)/);
    // Le régime de blocage descend jusqu'au dossier : sans lui, l'état par
    // fonction jugerait au défaut de la maison et contredirait le Wochenplan.
    expect(ECRAN).toContain("einstellungen={einstellungen}");
  });

  it("⑳ la matrice des hommes NOMME ce qu'elle ferme, comme le radar", () => {
    // Elle portait une pastille « gesperrt » nue, sur un simple Set d'ids :
    // un homme fermé pour la seule fonction HIB y était annoncé perdu.
    expect(ECRAN).toMatch(/sperrChipText\(gesperrtJeMa\.get\(ma\.id\)\)/);
    expect(ECRAN, "plus aucune pastille rouge muette dans cet écran")
      .not.toMatch(/kf-chip rot">\{tt\("gesperrt"\)\}/);
  });

  it("㉑ le catalogue ne promet pas de fonction sur un type Pflicht", () => {
    // Un Pflicht ferme TOUT et ne nomme aucune fonction (`betroffeneFunktionen`
    // rend []). Afficher « Voraussetzung für 375 HIB » sur la ligne même où
    // « ⚠ Pflicht » dit l'inverse serait une promesse que la règle ne tient pas.
    expect(betroffeneFunktionen({ pflicht: true, voraussetzungFuerFunktionen: ["375"] }, FUNKTIONEN))
      .toEqual([]);
    expect(ECRAN).toMatch(/!pflichtFuerAlle\(t\)\s*&&\s*!!typFunktionenText\(t\)/);
  });

  it("㉒ le libellé neuf vit dans les six langues, avec ses signes", () => {
    // Le banc n°337 l'a prouvé : une entrée présente mais mal orthographiée
    // traverse les gardiens sans un mot. Chaque valeur est ici vérifiable par
    // un locuteur, et porte les diacritiques de sa langue.
    const CLE = "Keine Funktion angekreuzt: dieses Dokument sperrt niemanden.";
    const SOLL = {
      fr: "Aucune fonction cochée : ce document ne bloque personne.",
      en: "No function ticked: this document blocks nobody.",
      tr: "Hiçbir işlev işaretlenmedi: bu belge kimseyi engellemez.",
      pl: "Nie zaznaczono żadnej funkcji: ten dokument nikogo nie blokuje.",
      ro: "Nicio funcție bifată: acest document nu blochează pe nimeni.",
    };
    for (const [lg, wort] of Object.entries(SOLL))
      expect(auto[lg] && auto[lg][CLE], `${lg} — l'allemand fait foi, les cinq autres le disent`).toBe(wort);
    // Les libellés du chantier, eux aussi, dans les cinq langues.
    for (const cle of ["nicht planbar als", "gesperrt für", "Voraussetzung für",
      "Voraussetzung für Funktionen", "Prüfungsscheine je Funktion eingerichtet"])
      for (const lg of ["fr", "en", "tr", "pl", "ro"])
        expect(typeof (auto[lg] || {})[cle], `${lg} · ${cle}`).toBe("string");
    expect(ECRAN, "et l'écran pose bien la clef allemande").toContain(CLE);
  });
});

// ============================================================
//  CE QUE LE SEMIS CHANGE LE JOUR OÙ IL PASSE — MESURÉ, PAS SUPPOSÉ.
//
//  Treize types entrent au catalogue d'un coup. Sous le régime PAR DÉFAUT
//  (`nur_abgelaufen`), seul un exemplaire PRÉSENT et PÉRIMÉ ferme : les treize
//  arrivent sans dossier, donc ils ne ferment personne, et la maison ne
//  s'arrête pas le matin de la migration.
//
//  Sous le régime STRICT (`auch_fehlend`, réglé par la Verwaltung), c'est
//  l'inverse et c'est VOULU : chaque homme doit produire le Schein de la
//  fonction qu'il exerce. Ce n'est pas un effet de bord, c'est la clause du
//  CEO appliquée — mais c'est un jour où le téléphone sonne, et cela doit se
//  savoir AVANT, pas se découvrir. Le banc le dit donc tout haut, et prouve du
//  même coup que le blocage reste borné à SA fonction : le Sicherungsposten
//  n'a jamais à produire le Schein du Hilfsbediener.
// ============================================================
describe("KETTE · le jour du semis", () => {
  const streng = { dokumentRegel: "auch_fehlend" };

  it("㉓ régime par défaut : les treize types neufs ne ferment personne", () => {
    const alle = [...TYPEN, ...PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t, i) => ({ ...t, id: "std-" + i }))];
    expect(maPlanbar(DOKUMENTE, alle, ["100 SI"], NOW).planbar,
      "aucun exemplaire déposé, donc rien de périmé, donc rien de fermé").toBe(true);
  });

  it("㉔ régime strict : chacun produit le Schein de SA fonction, et de la sienne seulement", () => {
    const alle = PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t, i) => ({ ...t, id: "std-" + i }));
    const sipo = maPlanbar([], alle, ["100 SI"], NOW, streng);
    expect(sipo.planbar, "le Sicherungsposten doit produire le sien").toBe(false);
    expect(sipo.gruende.map((g) => g.typName),
      "UN seul motif : les douze autres fonctions ne le regardent pas")
      .toEqual([pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === "100"))]);
    expect(sipo.gesperrteFunktionen).toEqual(["100"]);
    expect(maPlanbar([], alle, [], NOW, streng).planbar,
      "un homme sans fonction au registre n'a aucun Schein de fonction à produire").toBe(true);
  });
});
