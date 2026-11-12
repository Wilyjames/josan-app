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
import { verwaltungRepository, pruefungsscheinName, pruefungsscheinNameVon,
  pruefungsscheinFunktionen, PRUEFUNGSSCHEIN_TYPEN_STANDARD, PRUEFUNGSSCHEIN_FUSIONEN,
  DOKUMENT_TYPEN_BASIS, VERWALTUNG_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  istVoraussetzung, betroffeneFunktionen, voraussetzungsFunktionen, funktionsSchluessel,
  maPlanbar, maPlanbarFuerEinsaetze, nichtPlanbar, sperrGrundText, sperrGruendeText,
  sperrChipText, dokumenteVon, funktionsLage,
} from "../logic.js";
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
// HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et Bahnerder et Helfer
// n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne doit pas être un facteur
// bloquant pour ces trois fonctions-là. » Le Bahnarzt n'est donc plus LE Pflicht qui ferme tout sans rien nommer : la
// moitié du n°75 « qui ne bouge pas » se mesure sur l'Aufenthaltstitel (T_PFLICHT), et le Bahnarzt sur la règle nouvelle
// — il ferme les fonctions non exemptées de l'homme, et les NOMME.
const T_PFLICHT = { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis",
  kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7] };
const D_ARZT_ALT = { id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt", ablaufAm: "2026-08-31", deletedAt: null,
  pruefung: { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" } };
const D_AUF_ALT = { ...D_ARZT_ALT, id: "d-auf", typId: "t-auf" };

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
    for (const fn of [["100 SI"], ["375 HIB"], ["200 HELFER"], ["250 BAE"], ["300 SAS"], [], null])
      expect(istVoraussetzung(T_PFLICHT, fn), `Pflicht pour ${JSON.stringify(fn)}`).toBe(true);
    for (const fn of [FUNKTIONEN, ["200 HELFER"], []])
      expect(betroffeneFunktionen(T_PFLICHT, fn),
        "il ne NOMME aucune fonction : son silence veut dire « partout »").toEqual([]);
    // 10.11.2026 — le Bahnarzt : dû à tous sauf à qui n'est QUE Helfer / Bahnerder / SAS ; il nomme ce qu'il ferme.
    for (const fn of [["100 SI"], ["375 HIB"], ["100 SI", "200 HELFER"], null, undefined])
      expect(istVoraussetzung(T_BAHNARZT, fn), `Bahnarzt dû pour ${JSON.stringify(fn)}`).toBe(true);
    for (const fn of [["200 HELFER"], ["250 BAE"], ["300 SAS"], ["200 HELFER", "300 SAS"], []])   // restes 2 A (10.11.2026) : `[]` = homme sans fonction = Helfer
      expect(istVoraussetzung(T_BAHNARZT, fn), `Bahnarzt non dû pour ${JSON.stringify(fn)}`).toBe(false);
    expect(betroffeneFunktionen(T_BAHNARZT, FUNKTIONEN)).toEqual(["100", "375"]);
    expect(betroffeneFunktionen(T_BAHNARZT, [...FUNKTIONEN, "200 HELFER", "250 BAE"])).toEqual(["100", "375"]);
    expect(betroffeneFunktionen(T_BAHNARZT, []), "sans fonction : il ferme tout").toEqual([]);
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
    const dok = [...DOKUMENTE, D_AUF_ALT];
    const typen = [...TYPEN, T_PFLICHT];
    for (const fn of [["100 SI"], ["375 HIB"], ["200 HELFER"]])
      expect(maPlanbar(dok, typen, fn, NOW).planbar, `fermé aussi pour ${fn}`).toBe(false);
    const p = maPlanbar(dok, typen, FUNKTIONEN, NOW);
    expect(p.alleFunktionen, "un Pflicht dans le lot : tout est fermé").toBe(true);
    expect(p.gesperrteFunktionen, "…et on n'énumère pas une liste qui mentirait").toEqual([]);
    // 10.11.2026 — le Bahnarzt périmé ferme aussi les deux fonctions de CET homme (Sipo, HIB), mais en les nommant ;
    // le même homme, planifié Helfer, passe.
    const dokArzt = [...DOKUMENTE, D_ARZT_ALT];
    const typenArzt = [...TYPEN, T_BAHNARZT];
    for (const fn of [["100 SI"], ["375 HIB"]])
      expect(maPlanbar(dokArzt, typenArzt, fn, NOW).planbar, `Bahnarzt : fermé aussi pour ${fn}`).toBe(false);
    const q = maPlanbar(dokArzt, typenArzt, FUNKTIONEN, NOW);
    expect(q.alleFunktionen, "il nomme ce qu'il ferme : pas « tout »").toBe(false);
    expect([...q.gesperrteFunktionen].sort()).toEqual(["100", "375"]);
    expect(q.gruende.find((g) => g.typId === "t-arzt").funktionen).toEqual(["100", "375"]);
    for (const fn of [["200 HELFER"], ["250 BAE"], ["300 SAS"]])
      expect(maPlanbar(dokArzt, typenArzt, fn, NOW).planbar, `Bahnarzt : ouvert pour ${fn}`).toBe(true);
  });

  it("⑧ la PHRASE du motif dit pour quelle fonction l'homme est refusé", () => {
    const alsHib = maPlanbar(DOKUMENTE, TYPEN, ["375 HIB"], NOW);
    const phrase = sperrGrundText(alsHib.gruende[0]);
    expect(phrase).toContain("Prüfungsschein 375 HIB Hilfsbediener");
    expect(phrase).toContain("30.09.2026");
    expect(phrase, "« nicht planbar als HIB » — le sigle du catalogue, pas un code nu")
      .toMatch(/nicht planbar als HIB$/);

    // Un Pflicht se tait sur les fonctions : il les ferme toutes.
    const pflichtGrund = maPlanbar([D_AUF_ALT], [T_PFLICHT], FUNKTIONEN, NOW).gruende[0];
    expect(sperrGrundText(pflichtGrund)).toBe("Aufenthaltstitel und Arbeitserlaubnis (abgelaufen 31.08.2026)");
    // 10.11.2026 — le Bahnarzt, lui, dit pour quelles fonctions (Helfer, BAE et SAS n'y figurent jamais).
    const arztGrund = maPlanbar([D_ARZT_ALT], [T_BAHNARZT], [...FUNKTIONEN, "200 HELFER"], NOW).gruende[0];
    expect(sperrGrundText(arztGrund)).toBe("Bahnarzt-Untersuchung (abgelaufen 31.08.2026) — nicht planbar als SI, HIB");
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

  it("⑩ le semis pose ONZE Prüfungsscheine : un par fonction, sauf SA W et ARB W qui partagent celui de SA et d'ARB", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    // Treize FONCTIONS, onze PAPIERS : l'ordre du 11.09 (17 h 50) ne touche
    // pas le catalogue des fonctions, il fusionne deux paires de Scheine.
    expect(FUNKTIONS_KATALOG, "le catalogue des fonctions ne bouge pas").toHaveLength(13);
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD).toHaveLength(11);
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD)
      .toHaveLength(FUNKTIONS_KATALOG.length - Object.keys(PRUEFUNGSSCHEIN_FUSIONEN).length);
    for (const f of FUNKTIONS_KATALOG) {
      const t = u.dokumentTypen.find((x) => x.name === pruefungsscheinName(f));
      if (PRUEFUNGSSCHEIN_FUSIONEN[f.code]) {
        expect(t, `${f.code} n'a plus de papier à lui : c'est celui de ${PRUEFUNGSSCHEIN_FUSIONEN[f.code]}`).toBeFalsy();
        continue;
      }
      expect(t, `Prüfungsschein ${f.code}`).toBeTruthy();
      expect(t.kategorie).toBe("pruefung");
      expect(t.pflicht, "aucun n'est exigé de tout le monde").toBe(false);
      expect(t.voraussetzungFuerFunktionen).toEqual(pruefungsscheinFunktionen(f.code));
      expect(t.warnungTage).toEqual([30, 7]);
    }
    // Les deux survivants nomment DEUX fonctions, dans l'ordre du Nachweis —
    // c'est cet ordre que l'écran rend (« ⚙ Voraussetzung für 150 SA · 175 SA W »).
    expect(u.dokumentTypen.find((t) => t.name === pruefungsscheinNameVon("150"))
      .voraussetzungFuerFunktionen).toEqual(["150", "175"]);
    expect(u.dokumentTypen.find((t) => t.name === pruefungsscheinNameVon("200"))
      .voraussetzungFuerFunktionen).toEqual(["200", "225"]);
  });

  it("⑩b LE SEMIS v2 → v3 : il ajoute, il ne renomme rien et ne ressuscite rien", async () => {
    // Un registre déjà semé en v2 : les quatre pièces de base, le
    // Prüfungsschein générique Pflicht, et un type maison. La Verwaltung a
    // renommé le Psychologische Untersuchung et supprimé le Schein 375.
    await verwaltungRepository.standardTypenSicherstellen();      // pose v3
    let u = await verwaltungRepository.uebersicht();
    const hibName = pruefungsscheinName(FUNKTIONS_KATALOG.find((f) => f.code === "375"));
    const hib = u.dokumentTypen.find((t) => t.name === hibName);
    await verwaltungRepository.dokumentTypLoeschen(hib.id, "Verwaltung", "Wir haben keine Hilfsbediener", "Banc: geprüfte Löschung");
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
    // 10.11.2026 : l'Aufenthaltstitel ferme tout ; Bahnarzt et Psycho ferment les fonctions de l'homme (Sipo, HIB) en
    // les nommant — ce sont des Pflicht, pas des Prüfungsscheine.
    expect(Object.fromEntries(streng.gruende.map((g) => [g.typName, g.funktionen])), "ce qui reste : les trois Pflicht, et eux seuls")
      .toEqual({ "Psychologische Untersuchung": ["100", "375"], "Bahnarzt-Untersuchung": ["100", "375"],
        "Aufenthaltstitel und Arbeitserlaubnis": [] });
    expect(streng.alleFunktionen, "l'Aufenthaltstitel manquant ferme tout").toBe(true);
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

  it("⑫ le Bahnarzt périmé ferme Sipo et HIB mais pas Helfer (10.11.2026) ; un autre Pflicht périmé ferme tout, et le radar ne promet rien", async () => {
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

    // 10.11.2026 — décision du propriétaire : le Bahnarzt ne ferme ni Helfer, ni Bahnerder, ni SAS.
    for (const fn of ["200 HELFER", "250 BAE", "300 SAS"])
      expect(darfEingeplantWerden(MA, { datum: NOW, funktion: fn, name: MA.name }, kontext).erlaubt,
        `le Bahnarzt périmé ne ferme pas ${fn}`).toBe(true);
    let radar = nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(radar[0].alleFunktionen, "il ferme les fonctions inscrites de l'homme, en les nommant").toBe(false);
    expect(sperrChipText(radar[0])).toBe("gesperrt für SI, HIB");
    expect(sperrGruendeText(radar[0].gruende)).toBe("Bahnarzt-Untersuchung (abgelaufen 31.08.2026) — nicht planbar als SI, HIB");

    // Un AUTRE Pflicht périmé (Aufenthaltstitel) : tout est fermé, Helfer compris, et rien n'est nommé.
    const aufenthalt = u.dokumentTypen.find((t) => t.name === "Aufenthaltstitel und Arbeitserlaubnis");
    expect(aufenthalt.pflicht).toBe(true);
    const d2 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: aufenthalt.id, ausgestelltAm: "2024-08-31", ablaufAm: "2026-08-31" });
    await verwaltungRepository.dokumentPruefen({ id: d2.id, status: "geprueft", akteur: "Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    const kontext2 = { ...kontext, maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen };
    for (const fn of ["100 SI", "375 HIB", "200 HELFER", "250 BAE", "300 SAS"])
      expect(darfEingeplantWerden(MA, { datum: NOW, funktion: fn, name: MA.name }, kontext2).erlaubt,
        `l'Aufenthaltstitel périmé ferme aussi ${fn}`).toBe(false);
    radar = nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(radar[0].alleFunktionen).toBe(true);
    expect(sperrChipText(radar[0]), "tout est fermé : la pastille ne nomme rien").toBe("gesperrt");
    expect(sperrGrundText(radar[0].gruende.find((g) => g.typId === aufenthalt.id)), "et la phrase du Pflicht ne nomme aucune fonction")
      .not.toMatch(/nicht planbar als/);
  });
});

// ============================================================
//  ÉTAGE KETTE — LA FUSION SA / SA W ET ARB / ARB W (11.09.2026, 17 h 50).
//
//  ORDRE DE LE PROPRIÉTAIRE, mot pour mot :
//    « fusionne SA / SA W également ARB et ARB W dans les Prüfungsscheine ».
//
//  CE QUE CE BLOC MESURE. Les maisons ouvertes entre 17 h et 17 h 50 portent
//  le registre v3 : TREIZE Prüfungsscheine, un par fonction, et des
//  exemplaires déjà dérivés du générique. Le staging est dans cet état. Le
//  passage v3 → v4 doit donc faire trois choses sans rien perdre : réunir les
//  deux fonctions sur un seul type, faire suivre les pièces, et ranger le type
//  absorbé dans la corbeille d'où la Verwaltung peut le rappeler.
// ============================================================
describe("KETTE · SA W rejoint SA, ARB W rejoint ARB", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  /** Le registre tel que le semis v3 le laissait : quatre pièces de base et
   *  TREIZE Prüfungsscheine, chacun sur sa seule fonction. Écrit à la main,
   *  parce que le code ne sait plus le produire — c'est un état du passé, et
   *  c'est celui que la migration doit savoir lire. */
  const registerV3 = (extra = {}) => ({
    dokumentTypen: [
      ...DOKUMENT_TYPEN_BASIS.map((t, i) => ({ id: "b" + i, voraussetzungFuerFunktionen: [],
        warnungTage: [30, 7], ...t })),
      ...FUNKTIONS_KATALOG.map((f) => ({ id: "ps-" + f.code, name: pruefungsscheinName(f),
        kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: [f.code],
        warnungTage: [30, 7] })),
    ],
    maDokumente: [], schulungen: [], kostenPositionen: [], urlaubKonto: {}, urlaubFreigaben: {},
    maFunktionen: {}, medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [],
    dokumentTypenPapierkorb: [], dokumentTypenStandardVersion: 3,
    ...extra,
  });
  const dok = (id, maId, typId, extra = {}) => ({ id, mitarbeiterId: maId, typId,
    ausgestelltAm: "2026-02-01", ablaufAm: "2027-12-31", deletedAt: null, pruefung: geprueft, ...extra });

  it("⑩f v3 → v4 : le type SA W quitte le registre, ses pièces suivent, et celles qui font doublon vont à la corbeille", async () => {
    await sSet(VERWALTUNG_KEY, registerV3({
      maFunktionen: { "ma-w": ["175 SA W"], "ma-zwei": ["150 SA", "175 SA W"] },
      maDokumente: [
        // Un homme n'a QUE le Schein SA W : sa pièce doit suivre le type.
        dok("d-w", "ma-w", "ps-175"),
        // Un autre a les deux : la pièce SA reste, la pièce SA W fait doublon.
        dok("d-zwei-sa", "ma-zwei", "ps-150"),
        dok("d-zwei-saw", "ma-zwei", "ps-175", { ablaufAm: "2028-06-30" }),
      ] }));
    const vorher = (await verlaufListe()).length;
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();

    // ① le registre : onze Prüfungsscheine, et le SA en porte deux.
    const scheine = u.dokumentTypen.filter((t) => t.kategorie === "pruefung" && /^Prüfungsschein \d/.test(t.name));
    expect(scheine, "treize moins les deux absorbés").toHaveLength(11);
    expect(u.dokumentTypen.some((t) => t.name === pruefungsscheinNameVon("175")), "SA W n'a plus de ligne").toBe(false);
    expect(u.dokumentTypen.some((t) => t.name === pruefungsscheinNameVon("225")), "ARB W non plus").toBe(false);
    const sa = u.dokumentTypen.find((t) => t.id === "ps-150");
    expect(sa.voraussetzungFuerFunktionen, "un seul papier, deux fonctions").toEqual(["150", "175"]);
    expect(u.dokumentTypen.find((t) => t.id === "ps-200").voraussetzungFuerFunktionen).toEqual(["200", "225"]);

    // ② le type absorbé est dans la corbeille DES TYPES, avec son motif.
    const korb = u.dokumentTypenPapierkorb.find((t) => t.id === "ps-175");
    expect(korb, "jamais effacé : la Verwaltung peut le rappeler").toBeTruthy();
    expect(korb.geloeschtVon).toBe("Systemmigration");
    expect(korb.geloeschtGrund).toBe("Prüfungsschein 175 SA W mit Prüfungsschein 150 SA zusammengeführt");

    // ③ la pièce de l'homme qui n'avait que SA W a suivi son type.
    const dW = u.maDokumente.find((d) => d.id === "d-w");
    expect(dW.typId, "elle est rattachée au Schein SA").toBe("ps-150");
    expect(dW.typIdAlt, "…et se souvient d'où elle vient").toBe("ps-175");
    expect(dW.deletedAt, "rien n'est supprimé de ce côté").toBeFalsy();

    // ④ celle qui faisait doublon est à la corbeille DES DOCUMENTS, lisible.
    const dDoppelt = u.maDokumente.find((d) => d.id === "d-zwei-saw");
    expect(dDoppelt, "jamais effacée").toBeTruthy();
    expect(dDoppelt.deletedAt, "elle est archivée").toBeTruthy();
    expect(dDoppelt.geloeschtGrund).toBe("Mit Prüfungsschein 150 SA zusammengeführt");
    expect(u.maDokumente.find((d) => d.id === "d-zwei-sa").deletedAt, "son Schein SA, lui, ne bouge pas").toBeFalsy();
    expect(u.maDokumente.filter((d) => d.mitarbeiterId === "ma-zwei" && !d.deletedAt),
      "un seul papier vivant pour ses deux fonctions").toHaveLength(1);

    // ⑤ UNE ligne de journal pour les deux fusions, et elle nomme son acte.
    const journal = await verlaufListe();
    const spur = journal.slice(0, journal.length - vorher)
      .filter((e) => e.aktion === "dokumenttypen_pruefungsscheine_zusammengefuehrt");
    expect(spur, "une action, pas une par fusion").toHaveLength(1);
    expect(spur[0].akteur).toBe("Systemmigration");
    expect(spur[0].details.fusionen.map((f) => `${f.von}→${f.ziel}`)).toEqual(["175→150", "225→200"]);
    expect(spur[0].details.version).toBe(4);
  });

  it("⑩g rejoué, il ne refait rien : ni type, ni pièce, ni ligne de journal", async () => {
    await sSet(VERWALTUNG_KEY, registerV3({
      maFunktionen: { "ma-w": ["175 SA W"] },
      maDokumente: [dok("d-w", "ma-w", "ps-175")] }));
    await verwaltungRepository.standardTypenSicherstellen();
    const eins = await verwaltungRepository.uebersicht();
    const vorher = (await verlaufListe()).length;

    // La version seule suffirait ; on la remet à 3 pour forcer le passage et
    // prouver que c'est le FAIT, et non le compteur, qui l'arrête.
    const S = await sGet(VERWALTUNG_KEY, null);
    await sSet(VERWALTUNG_KEY, { ...S, dokumentTypenStandardVersion: 3 });
    await verwaltungRepository.standardTypenSicherstellen();
    const zwei = await verwaltungRepository.uebersicht();

    expect(zwei.dokumentTypen.map((t) => t.id).sort()).toEqual(eins.dokumentTypen.map((t) => t.id).sort());
    expect(zwei.dokumentTypen.find((t) => t.id === "ps-150").voraussetzungFuerFunktionen,
      "le code absorbé n'entre pas deux fois").toEqual(["150", "175"]);
    expect(zwei.dokumentTypenPapierkorb.filter((t) => t.id === "ps-175"), "une seule fois en corbeille").toHaveLength(1);
    expect(zwei.maDokumente.filter((d) => !d.deletedAt), "aucune pièce dédoublée").toHaveLength(1);
    expect((await verlaufListe()).length, "et pas une ligne de plus au journal").toBe(vorher);
  });

  it("⑩h un type SA W RENOMMÉ par la Verwaltung n'est pas touché — et SA ne prend pas sa fonction", async () => {
    // Le registre est souverain (n°70). Un type renommé appartient à la
    // maison : la migration ne le déplace pas. Et elle n'ajoute PAS 175 au
    // Schein SA, sinon la fonction SA W réclamerait DEUX papiers — l'exact
    // contraire de la fusion demandée.
    const register = registerV3();
    await sSet(VERWALTUNG_KEY, {
      ...register,
      dokumentTypen: register.dokumentTypen.map((t) => (t.id === "ps-175"
        ? { ...t, name: "Weichenschein Nord (Haus)" } : t)) });
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    const maison = u.dokumentTypen.find((t) => t.id === "ps-175");
    expect(maison, "il reste au registre").toBeTruthy();
    expect(maison.name, "avec le nom que la Verwaltung lui a donné").toBe("Weichenschein Nord (Haus)");
    expect(maison.voraussetzungFuerFunktionen).toEqual(["175"]);
    expect(u.dokumentTypen.find((t) => t.id === "ps-150").voraussetzungFuerFunktionen,
      "le Schein SA ne réclame pas une fonction qu'un autre papier couvre déjà").toEqual(["150"]);
    expect(u.dokumentTypenPapierkorb.some((t) => t.id === "ps-175")).toBe(false);
    // …et l'autre fusion, elle, s'est bien jouée : une main posée sur un type
    // n'arrête pas la migration des autres.
    expect(u.dokumentTypen.find((t) => t.id === "ps-200").voraussetzungFuerFunktionen).toEqual(["200", "225"]);
  });

  it("⑩i UN SEUL SCHEIN POUR DEUX FONCTIONS : valable il ouvre SA et SA W, expiré il ferme les deux, et le refus nomme la fonction DEMANDÉE", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const typ = (code) => u.dokumentTypen.find((t) => t.name === pruefungsscheinNameVon(code));
    await verwaltungRepository.funktionenSetzen(MA.id, ["100 SI", "150 SA", "175 SA W"]);
    const si = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: typ("100").id, ausgestelltAm: "2024-01-01", ablaufAm: "2027-06-30" });
    const sakra = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: typ("150").id, ausgestelltAm: "2023-09-30", ablaufAm: "2026-09-30" });
    for (const d of [si, sakra])
      await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    const kontext = { stammdaten: { mitarbeiter: [MA] }, maDokumente: u.maDokumente,
      dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen,
      antraege: [], schulungen: [], verfuegbarkeit: {} };

    expect(darfEingeplantWerden(MA, { datum: NOW, funktion: "100 SI", name: MA.name }, kontext).erlaubt,
      "le Sipo tient : son Schein est valable").toBe(true);
    for (const [fn, sigle] of [["150 SA", "SA"], ["175 SA W", "SA W"]]) {
      const u2 = darfEingeplantWerden(MA, { datum: NOW, funktion: fn, name: MA.name }, kontext);
      expect(u2.erlaubt, `le Schein Sakra expiré ferme ${fn}`).toBe(false);
      const g = u2.gruende.find((x) => x.code === SPERRE.DOKUMENT);
      expect(g.text, "et c'est bien le Schein SA qui est nommé").toBe(pruefungsscheinNameVon("150"));
      expect(sperrText(u2.gruende, (x) => x),
        "le refus nomme la fonction demandée, pas les deux").toMatch(new RegExp("nicht planbar als " + sigle + "$"));
    }

    // RENOUVELÉ, le même papier rouvre les DEUX cartes du dossier : on juge
    // par TYPE, et l'exemplaire qui satisfait l'emporte (audit du 24.07).
    const neu = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA.id,
      typId: typ("150").id, ausgestelltAm: "2026-09-01", ablaufAm: "2027-12-31" });
    await verwaltungRepository.dokumentPruefen({ id: neu.id, status: "geprueft", akteur: "Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    const meine = u.maDokumente.filter((d) => d.mitarbeiterId === MA.id && !d.deletedAt);
    const lage = funktionsLage(meine, u.dokumentTypen, ["100 SI", "150 SA", "175 SA W"], NOW);
    expect(lage.map((f) => f.label), "trois fonctions, trois cartes").toEqual(["100 SI", "150 SA", "175 SA W"]);
    expect(lage.every((f) => f.planbar), "un seul papier alimente SA et SA W").toBe(true);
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

    // ⑤ Aucune fonction exercée : l'homme se lit Helfer (restes 2 A, 10.11.2026) — seul un Pflicht NON exempté parle encore.
    expect(maPlanbarFuerEinsaetze(DOKUMENTE, TYPEN, [], null, NOW).planbar,
      "pas une journée sur la voie : aucun Schein de fonction à produire").toBe(true);
    const mitPflicht = maPlanbarFuerEinsaetze(
      [{ id: "d-arzt", mitarbeiterId: MA.id, typId: "t-arzt", ablaufAm: "2026-08-31", pruefung: geprueft }],
      [T_BAHNARZT], [], null, NOW);
    expect(mitPflicht, "le Bahnarzt périmé ne ferme pas la paie d'un homme sans journée (lu Helfer)").toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    const mitAuf = maPlanbarFuerEinsaetze([{ id: "d-auf", mitarbeiterId: MA.id, typId: "t-auf", ablaufAm: "2026-08-31", pruefung: geprueft }], [T_PFLICHT], [], null, NOW);
    expect([mitAuf.planbar, mitAuf.alleFunktionen, mitAuf.gruende.map((g) => g.typId)], "…mais l'Aufenthaltstitel reste dû, et ferme tout").toEqual([false, true, ["t-auf"]]);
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
    const lage = funktionsLage([...DOKUMENTE, D_AUF_ALT], [...TYPEN, T_PFLICHT], [...FUNKTIONEN, "200 HELFER"], NOW);
    expect(lage.map((f) => f.planbar), "l'Aufenthaltstitel ferme les trois voies, Helfer compris").toEqual([false, false, false]);
    for (const zeile of [lage[0], lage[2]])
      expect(sperrGruendeText(zeile.gruende), "et il ne nomme aucune fonction : il les ferme toutes")
        .toBe("Aufenthaltstitel und Arbeitserlaubnis (abgelaufen 31.08.2026)");
    // 10.11.2026 — le Bahnarzt périmé : la ligne Sipo et la ligne HIB sont fermées et le disent, la ligne Helfer reste ouverte.
    const mitArzt = funktionsLage([...DOKUMENTE, D_ARZT_ALT], [...TYPEN, T_BAHNARZT], [...FUNKTIONEN, "200 HELFER"], NOW);
    expect(mitArzt.map((f) => [f.funktion, f.planbar])).toEqual([["100", false], ["375", false], ["200", true]]);
    expect(sperrGruendeText(mitArzt[0].gruende)).toBe("Bahnarzt-Untersuchung (abgelaufen 31.08.2026) — nicht planbar als SI");
    expect(mitArzt[2].gruende).toEqual([]);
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
    // Aucune fonction au registre : rien à montrer, et le bloc s'efface (LOT I, 11.11.2026 : pas de ligne « Helfer » présumée).
    expect([funktionsLage(DOKUMENTE, TYPEN, [], NOW), funktionsLage(DOKUMENTE, TYPEN, [""], NOW), funktionsLage(DOKUMENTE, TYPEN, null, NOW)]).toEqual([[], [], []]);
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
    const ohne = maPlanbar([], alle, [], NOW, streng);   // LOT I (11.11.2026) : sans fonction, AUCUN Schein de fonction — pas même celui du Helfer
    expect([ohne.planbar, ohne.gruende, ohne.gesperrteFunktionen, maPlanbar([], alle, ["200 HELFER"], NOW, streng).gesperrteFunktionen], "un homme sans fonction au registre n'a aucun Schein de fonction à produire ; le Helfer inscrit produit le sien")
      .toEqual([true, [], [], ["200"]]);
    expect(maPlanbar([], alle, null, NOW, streng).gruende.length, "sans liste (« pour quelqu'un ») : les treize").toBe(alle.length);
  });
});
