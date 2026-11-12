// ============================================================
//  BUGS-947 · L09 — SEPT DÉFAUTS DU MAGASIN DU LN-MANAGEMENT.
//
//  S159-1 · le verrou du mois clos n'était posé que sur la moitié des portes :
//    `ablehnen` et `neuZuordnen` le demandaient, `akzeptieren`, `alsErhalten`,
//    `boxAkzeptieren`, `boxManuellZuordnen`, `zeitraumAlleZuordnen` et
//    `lnHochladen` non. Le commentaire de `neuZuordnen` dit pourtant pourquoi :
//    « poser une preuve dans un mois clos, c'est fabriquer une preuve que la
//    clôture n'a jamais vue ».
//  S159-2 · le compteur de refus partait du rec de l'ÉCRAN : un second refus
//    décidé depuis un écran périmé écrivait 1 par-dessus un 2 stocké, et le
//    seuil d'escalade Teamleiter se perdait.
//  S159-4 · une box sans box rec confirmé se réaffectait, et `moved` sans
//    `tage` se lit comme « couvre TOUS les jours ».
//  S159-5 · `dateiLoeschen` bâtissait le nouveau rec sur le seul rec reçu.
//  S159-6 · un Tankbeleg introuvable était journalisé « datei_geloescht » et
//    rendait `ok: true`.
//  S159-7 · `note: "Freigegeben"` écrasait la note explicative du §94.
//  S158-8 · l'écriture du semis de démo était muette.
//
//  Le mois clos est posé par la VRAIE porte (`abschlussRepository`), jamais à
//  la main dans le magasin : c'est elle que les portes du LN interrogent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY, LN_ESKALATION_SCHWELLE }
  from "../../../modules/ln/managementRepository.js";
import { LN_KEY } from "../../../modules/ln/repository.js";
import { lnMonatAusKey, monateImZeitraum } from "../../../modules/ln/logic.js";

// Semaine à cheval sur le Nouvel An : lundi 29.12.2026 → dimanche 04.01.2027.
const JAHRESWECHSEL = "29.12-04.01.27";
const SEPT = "01.09-07.09.26";

const schliesse = (monat) => {
  MEM[ABSCHLUSS_KEY] = { ...(MEM[ABSCHLUSS_KEY] || {}),
    [monat]: { monat, status: "geschlossen", geschlossen_am: "2027-01-10T08:00:00.000Z" } };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("S161-1 / S161-4 · le mois d'une clé LN (règle partagée)", () => {
  it("DÉFAUT · l'année est celle du DIMANCHE, pas celle lue dans le tag", () => {
    // MESURE : la regex d'origine rendait « 2027-12 » pour le lundi 29.12.2026.
    expect(lnMonatAusKey(`${JAHRESWECHSEL}|2|0`)).toBe("2026-12");
  });
  it("DÉFAUT · le mois est celui DU JOUR, pas celui du lundi", () => {
    expect(lnMonatAusKey(`${JAHRESWECHSEL}|2|6`)).toBe("2027-01");
  });
  it("SAIN · une semaine ordinaire ne bouge pas", () => {
    expect(lnMonatAusKey(`${SEPT}|2|3`)).toBe("2026-09");
  });
  it("SAIN · une clé illisible ne rend aucun verdict", () => {
    expect(lnMonatAusKey("n'importe quoi")).toBeNull();
    expect(lnMonatAusKey(null)).toBeNull();
  });
  it("SAIN · les mois d'une période, bornes comprises", () => {
    expect(monateImZeitraum("2026-12-29", "2027-01-04")).toEqual(["2026-12", "2027-01"]);
    expect(monateImZeitraum("2026-11-05", "2026-11-07")).toEqual(["2026-11"]);
    expect(monateImZeitraum("", "x")).toEqual([]);
  });
});

// 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNGEN ANGEPASST, Inhaber-Entscheid
// 28.10 11:40Z (Wortlaut, PR #19) : « on doit toujours pouvoir envoyer les
// Leistungsnachweise à tout moment … mais un Lohn fermé est fermé ». Les six
// portes qui DÉPOSENT et ACCEPTENT un LN ne refusent plus un mois clos : le LN
// ne fait pas le Lohn. Elles le NOTENT (`lohnMonatZu`, Verlauf
// `details.nachAbschluss`) — la règle EXT-05b de la facture. Les leçons
// S159-1 restent mesurées : TOUTES les portes demandent, le mois se lit de la
// clé, CHAQUE mois d'une période compte. Avant : `.rejects.toThrow(/<mois>/)`
// et « rien n'est écrit ».
describe("S159-1 · le mois clos est demandé sur TOUTES les portes (et noté, plus refusé)", () => {
  it("DÉFAUT · akzeptieren demande un mois clos, mois lu de la clé", async () => {
    schliesse("2026-09");
    MEM[LN_KEY] = { [`${SEPT}|2|3`]: { st: "hochgeladen", fileId: "f1" } };
    const r = await lnManagementRepository.akzeptieren({ key: `${SEPT}|2|3`,
      rec: MEM[LN_KEY][`${SEPT}|2|3`], akteur: "le propriétaire", baustelle: "KL", wer: "Sakra" });
    expect(r.lohnMonatZu).toBe("2026-09");
    expect(MEM[LN_KEY][`${SEPT}|2|3`].st).toBe("geprueft");
  });

  it("DÉFAUT · alsErhalten aussi", async () => {
    schliesse("2026-09");
    const r = await lnManagementRepository.alsErhalten({ key: `${SEPT}|2|3`,
      rec: null, akteur: "le propriétaire", baustelle: "KL", wer: "Sakra" });
    expect(r.lohnMonatZu).toBe("2026-09");
  });

  it("DÉFAUT · lnHochladen aussi", async () => {
    schliesse("2026-09");
    const r = await lnManagementRepository.lnHochladen({ key: `${SEPT}|2|3`,
      fileId: "f9", fname: "ln.pdf", akteur: "le propriétaire", baustelle: "KL" });
    expect(r.lohnMonatZu).toBe("2026-09");
    expect(MEM[LN_KEY][`${SEPT}|2|3`].fileId).toBe("f9");
  });

  it("DÉFAUT · boxAkzeptieren regarde CHAQUE mois de la période", async () => {
    // La période court du 29.12.2026 au 04.01.2027 : décembre est clos,
    // janvier ouvert. Le premier jour n'est pas le seul à compter.
    schliesse("2026-12");
    const r = await lnManagementRepository.boxAkzeptieren({ tag: JAHRESWECHSEL, bi: 0,
      von: "2026-12-29", bis: "2027-01-04", vonD: 0, bisD: 6, tage: [0, 1, 2, 3, 4, 5, 6],
      baustelle: "KL", akteur: "le propriétaire" });
    expect(r.lohnMonatZu).toBe("2026-12");
  });

  it("DÉFAUT · et quand c'est le mois de FIN qui est clos", async () => {
    schliesse("2027-01");
    const r = await lnManagementRepository.boxManuellZuordnen({ tag: JAHRESWECHSEL, bi: 0,
      von: "2026-12-29", bis: "2027-01-04", vonD: 0, bisD: 6, tage: [0, 1, 2, 3, 4, 5, 6],
      baustelle: "KL", akteur: "le propriétaire" });
    expect(r.lohnMonatZu).toBe("2027-01");
  });

  it("DÉFAUT · zeitraumAlleZuordnen aussi", async () => {
    schliesse("2027-01");
    const r = await lnManagementRepository.zeitraumAlleZuordnen({ tag: JAHRESWECHSEL,
      von: "2026-12-29", bis: "2027-01-04",
      boxRecs: [{ key: `${JAHRESWECHSEL}|0|box`, rec: { typ: "manuell", bestaetigt: true } }],
      baustellen: ["KL"], anzahlTage: 7, akteur: "le propriétaire" });
    expect(r.lohnMonatZu).toBe("2027-01");
  });

  it("SAIN · un mois ouvert laisse tout passer", async () => {
    MEM[LN_KEY] = { [`${SEPT}|2|3`]: { st: "hochgeladen", fileId: "f1" } };
    const r = await lnManagementRepository.akzeptieren({ key: `${SEPT}|2|3`,
      rec: MEM[LN_KEY][`${SEPT}|2|3`], akteur: "le propriétaire", baustelle: "KL", wer: "Sakra" });
    expect(r.rec.st).toBe("geprueft");
  });

  it("SAIN · le doute ne refuse jamais : clé illisible, mois absent", async () => {
    schliesse("2026-09");
    const r = await lnManagementRepository.akzeptieren({ key: "kaputt",
      rec: { st: "hochgeladen" }, akteur: "le propriétaire", baustelle: "KL", wer: "Sakra" });
    expect(r.rec.st).toBe("geprueft");
  });
});

describe("S159-2 · le compteur de refus se lit au magasin", () => {
  it("DÉFAUT · un écran périmé n'écrase pas le compte stocké", async () => {
    const KEY = `${SEPT}|2|3`;
    MEM[LN_KEY] = { [KEY]: { st: "abgelehnt", grundId: "unleserlich", note: "",
      anzahlAblehnungen: 2, fileId: "f1" } };
    // L'écran, lui, parle encore de l'état d'AVANT le premier refus.
    // REV-LN 1111 · P062-1 (réécrit aussi strict) : un écran périmé ne juge plus
    // du tout — « Inzwischen entschieden » — et le compte stocké reste 2 (avant
    // le S159-2 : 1 ; entre S159-2 et P062-1 : un 3ᵉ refus fondé sur un écran
    // qui n'avait pas vu les deux premiers).
    await expect(lnManagementRepository.ablehnen({ key: KEY,
      rec: { st: "hochgeladen", fileId: "f1" },
      grundId: "falsche_baustelle", note: "", akteur: "le propriétaire",
      baustelle: "KL", wer: "Sakra", maId: null, sprache: "de" })).rejects.toThrow(/Inzwischen entschieden/);
    expect(MEM[LN_KEY][KEY].anzahlAblehnungen).toBe(2);
    expect(MEM[LN_KEY][KEY].grundId).toBe("unleserlich");
    // L'écran RAFRAÎCHI, lui, compte bien le 3ᵉ refus et escalade.
    const r = await lnManagementRepository.ablehnen({ key: KEY, rec: { ...MEM[LN_KEY][KEY] },
      grundId: "falsche_baustelle", note: "", akteur: "le propriétaire",
      baustelle: "KL", wer: "Sakra", maId: null, sprache: "de" });
    expect(r.rec.anzahlAblehnungen).toBe(3);
    expect(r.eskalation).toBe(true);
    expect(LN_ESKALATION_SCHWELLE).toBe(2);
  });

  it("SAIN · un premier refus compte toujours 1", async () => {
    const KEY = `${SEPT}|2|3`;
    MEM[LN_KEY] = { [KEY]: { st: "hochgeladen", fileId: "f1" } };
    const r = await lnManagementRepository.ablehnen({ key: KEY, rec: MEM[LN_KEY][KEY],
      grundId: "unleserlich", note: "", akteur: "le propriétaire", baustelle: "KL",
      wer: "Sakra", maId: null, sprache: "de" });
    expect(r.rec.anzahlAblehnungen).toBe(1);
    expect(r.eskalation).toBe(false);
  });
});

describe("S159-4 · une box sans rattachement ne se réaffecte pas", () => {
  it("DÉFAUT · sans box rec confirmé, la porte refuse au lieu d'inventer", async () => {
    await expect(lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${SEPT}|0|box`, zielBoxKey: `${SEPT}|1|box`, rec: null,
      akteur: "le propriétaire", vonBaustelle: "A", zielBaustelle: "B" }))
      .rejects.toThrow(/Leistungszeitraum/);
    expect(MEM[LN_KEY]).toBeUndefined();
  });

  it("DÉFAUT · un rec non confirmé non plus", async () => {
    await expect(lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${SEPT}|0|box`, zielBoxKey: `${SEPT}|1|box`,
      rec: { typ: "manuell", bestaetigt: false, tage: [1, 2] },
      akteur: "le propriétaire", vonBaustelle: "A", zielBaustelle: "B" }))
      .rejects.toThrow(/Leistungszeitraum/);
  });

  it("DÉFAUT · `tage` est TOUJOURS un tableau sur la box déplacée", async () => {
    const r = await lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${SEPT}|0|box`, zielBoxKey: `${SEPT}|1|box`,
      rec: { typ: "manuell", bestaetigt: true, von: "2026-09-01", bis: "2026-09-03" },
      akteur: "le propriétaire", vonBaustelle: "A", zielBaustelle: "B" });
    // MESURE : avant, `tage` était absent — et `boxDeckt` lit une absence
    // comme « couvre TOUS les jours ».
    expect(Array.isArray(r.rec.tage)).toBe(true);
    expect(r.rec.tage).toEqual([]);
  });

  it("SAIN · les jours confirmés voyagent tels quels", async () => {
    const r = await lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${SEPT}|0|box`, zielBoxKey: `${SEPT}|1|box`,
      rec: { typ: "manuell", bestaetigt: true, tage: [1, 2, 3] },
      akteur: "le propriétaire", vonBaustelle: "A", zielBaustelle: "B" });
    expect(r.rec.tage).toEqual([1, 2, 3]);
  });
});

describe("S159-5 · dateiLoeschen part de l'état STOCKÉ", () => {
  it("DÉFAUT · un écran périmé n'efface pas les champs plus récents", async () => {
    const KEY = `${SEPT}|2|3`;
    MEM[LN_KEY] = { [KEY]: { st: "abgelehnt", fileId: "f-neu", fname: "neu.pdf",
      anzahlAblehnungen: 2, pruefer: "le propriétaire", grundId: "unleserlich" } };
    const r = await lnManagementRepository.dateiLoeschen({ key: KEY,
      // le rec de l'écran : vieux de deux décisions
      rec: { st: "hochgeladen", fileId: "f-alt", fname: "alt.pdf" },
      akteur: "le propriétaire", baustelle: "KL", grund: "falsche Seite" });
    // MESURE : avant, st retombait à « hochgeladen », le compteur de refus
    // disparaissait, et la corbeille nommait le MAUVAIS fichier.
    expect(r.rec.st).toBe("abgelehnt");
    expect(r.rec.anzahlAblehnungen).toBe(2);
    expect(r.rec.dateiPapierkorb.fileId).toBe("f-neu");
    expect(r.rec.fileId).toBeNull();
  });

  it("SAIN · sans état stocké, le rec de l'appelant sert encore", async () => {
    const KEY = `${SEPT}|2|4`;
    const r = await lnManagementRepository.dateiLoeschen({ key: KEY,
      rec: { st: "hochgeladen", fileId: "f-alt", fname: "alt.pdf" },
      akteur: "le propriétaire", baustelle: "KL", grund: "falsche Seite" });
    expect(r.rec.dateiPapierkorb.fileId).toBe("f-alt");
  });
});

describe("S159-6 · un Tankbeleg introuvable se dit", () => {
  it("DÉFAUT · sans magasin Kraftstoff, la porte refuse au lieu de rendre ok", async () => {
    const avant = (await verlaufListe()).length;
    await expect(lnManagementRepository.tankbelegDateiLoeschen({ belegId: "b-inconnu",
      dateiId: "d1", akteur: "le propriétaire", grund: "doppelt" })).rejects.toThrow(/nicht gefunden/);
    // MESURE : avant, `datei_geloescht` partait au registre pour un retrait
    // qui n'a pas eu lieu.
    expect((await verlaufListe()).length).toBe(avant);
  });

  it("DÉFAUT · un belegId absent de la liste non plus", async () => {
    MEM["state:fuelreq"] = { belege: [{ id: "b-autre", dateiId: "d9" }] };
    await expect(lnManagementRepository.tankbelegDateiLoeschen({ belegId: "b-inconnu",
      dateiId: "d1", akteur: "le propriétaire", grund: "doppelt" })).rejects.toThrow(/nicht gefunden/);
  });

  it("SAIN · le Beleg trouvé part à la corbeille, et le registre le dit", async () => {
    MEM["state:fuelreq"] = { belege: [{ id: "b1", dateiId: "d1", dateiName: "beleg.jpg" }] };
    const r = await lnManagementRepository.tankbelegDateiLoeschen({ belegId: "b1",
      dateiId: "d1", akteur: "le propriétaire", grund: "doppelt erfasst" });
    expect(r).toEqual({ ok: true, papierkorb: true });
    expect(MEM["state:fuelreq"].belege[0].dateiId).toBeNull();
    expect(MEM["state:fuelreq"].belege[0].dateiPapierkorb.fileId).toBe("d1");
  });
});

describe("S159-7 · la note explicative survit à la libération", () => {
  it("DÉFAUT · la note du §94 n'est pas remplacée par « Freigegeben »", async () => {
    MEM[TANKBELEG_ZUORDNUNG_KEY] = { b1: { baustelleKey: "k1", baustelle: "KL",
      note: "Automatisch: gleiche A-Nummer, gleicher Tag", automatisch: true, status: "vorschlag" } };
    const rec = await lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: "b1", akteur: "le propriétaire" });
    expect(rec.status).toBe("freigegeben");
    expect(rec.note).toBe("Automatisch: gleiche A-Nummer, gleicher Tag");
    expect(rec.noteVorher).toBe("Automatisch: gleiche A-Nummer, gleicher Tag");
    expect(rec.freigegebenVon).toBe("le propriétaire");
  });

  it("SAIN · sans note d'avant, rien n'est inventé", async () => {
    MEM[TANKBELEG_ZUORDNUNG_KEY] = { b2: { baustelleKey: "k1", baustelle: "KL",
      automatisch: true, status: "vorschlag" } };
    const rec = await lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: "b2", akteur: "le propriétaire" });
    expect(rec.noteVorher).toBeUndefined();
    expect(rec.status).toBe("freigegeben");
  });
});

describe("S158-8 · l'écriture du semis de démo n'est plus muette", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/ln/managementRepository.js"), "utf8");
  it("DÉFAUT · l'échec de sSet est rapporté", () => {
    expect(src).toMatch(/Promise\.resolve\(sSet\(LN_KEY, merged\)\)\s*\n?\s*\.catch\(/);
    expect(src, "l'appel nu EST le défaut").not.toMatch(/\n\s*sSet\(LN_KEY, merged\);/);
  });
  it("SAIN · les cinq aides de semis disaient déjà leurs pannes", () => {
    for (const nom of ["seed vorschau", "seed ln-datei", "seed verlauf"])
      expect(src).toContain(nom);
  });
});
