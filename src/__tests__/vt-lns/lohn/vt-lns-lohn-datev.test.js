import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  VT-LNS · LOHN ④ — LE DATEV ET LE DÉPÔT (décisions 1, 27, 28, 29)
//
//  DÉCISION 1 — « Filtrer sur la Freigabe : une ligne non freigegeben ne sort
//  pas, et le fichier le dit. »
//  DÉCISION 27 — « Les quatre autres portes d'export : filtrer sur la Freigabe
//  ET recalculer la ligne “Summe” sur les seuls hommes retenus ; le fichier
//  porte la mention “teilweise — N von M freigegeben”. »
//  DÉCISION 28 — « Chaque export s'enregistre comme pièce (mois, type, auteur,
//  horodatage, empreinte) dans le Datencenter ; un second export du même mois
//  remplace le premier et le dit. »
//  DÉCISION 29 — le bureau a SA paie et SON fichier (Lohnart 1010), jamais
//  fondus avec ceux du chantier.
//
//  UN FICHIER DE PAIE NE PORTE JAMAIS DEUX ARITHMÉTIQUES : ce banc mesure les
//  trois états du même mois — personne de libéré, un seul, tout le monde — et
//  exige que la ligne « Summe » soit à chaque fois la somme des lignes que le
//  fichier porte, et rien d'autre.
//
//  À BLANC : les seules écritures sont les Freigaben (porte du Lohn) et les
//  dépôts (porte des fichiers), chacune sous le nom de son acteur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { datevZeilen, csvDatev, csvMonat, freigabeAuswahl, freigabeVermerk,
  freigabeFelder, lohnFreigabeId, FREIGABE_SPALTEN } from "../../../modules/lohn/logic.js";
import { bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../../../modules/lohn/buero.js";
import { lohnRepository, istFreigegeben } from "../../../modules/lohn/repository.js";
// BEFUND LNS-L01 : la Freigabe demande d'abord que le mois n'ait plus de cas
// ouvert — ce banc referme donc les siens par leur propre porte.
import { lohnKlaerungRepository, offeneFaelleImMonat } from "../../../modules/lohn/klaerung.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { lohnExportAblegen, lohnExportRepository, gehalteneExporte, exportBilanz,
  pruefsumme, exportSchluessel, LOHNEXPORT_HERKUNFT } from "../../../modules/dateien/lohnexport.js";
import { datencenterRepository } from "../../../modules/datencenter/repository.js";
import { sammleDokumente } from "../../../modules/datencenter/logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTEURE, alsAkteur } from "../welt/welt.js";
import { ORAKEL, ORAKEL_LOHN, MONATE, D, E2, DATENSATZ,
  weltAufbauen, quellenLesen, lohnMonat } from "./bank.js";

let Q = null;
let SEPT = null;

/** Le tri de la décision 1, tel que l'écran le pose : la Freigabe se cherche
 *  sous l'IDENTIFIANT de l'homme, jamais sous son nom (S15). */
async function istFreiFn(monat) {
  const alle = await lohnRepository.freigaben();
  return (name) => istFreigegeben(alle, monat, lohnFreigabeId(Q.sd, name));
}
/** Le geste de la paie : libérer un homme sur un mois. */
const freigeben = (monat, maId, name) => alsAkteur(AKTEURE.lohn, () =>
  lohnRepository.freigeben({ monat, mitarbeiterId: maId, name,
    akteur: AKTEURE.lohn.name, drole: "lohn" }));

/** LE §10 DU CAHIER, AVANT DE POUVOIR LIBÉRER QUOI QUE CE SOIT.
 *
 *  Depuis la réparation du BEFUND LNS-L01 (05.09), un cas de Klärung encore
 *  ouvert sur le mois REFUSE la Freigabe : « détecter → créer → corriger dans
 *  le module d'origine → recalculer → libérer ». Le monde du territoire ouvre
 *  trois cas sur septembre (`welt/kalender.js`) et ce banc-ci ne mesure pas
 *  leur circuit — c'est `vt-lns-lohn-klaerung-freigabe.test.js` qui le fait,
 *  jusqu'au verrou lui-même. Ici on les referme par LEURS portes, sous le nom
 *  du Lohnbüro, pour que la décision 1 puisse être mesurée sur des lignes
 *  réellement libérables. Pas un euro n'en bouge : trancher un cas documente,
 *  il ne recalcule rien (mesuré dans le banc voisin). */
async function klaerungenSchliessen() {
  for (const f of await lohnKlaerungRepository.liste()) {
    await alsAkteur(AKTEURE.lohn, () => lohnKlaerungRepository.geklaert(
      f.id, `Entscheidung zu ${f.nummer} — Korrektur im Ursprungsmodul`, AKTEURE.lohn.name));
    await alsAkteur(AKTEURE.lohn, () =>
      lohnKlaerungRepository.freigeben(f.id, AKTEURE.lohn.name));
  }
  // Le banc ne SUPPOSE pas que le circuit s'est refermé : il le relit par
  // l'autorité unique. Sans cela, les Freigaben plus bas échoueraient sur un
  // refus JUSTE, et le banc accuserait la décision 1 d'un défaut qui n'est pas
  // le sien.
  for (const monat of MONATE) {
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), monat);
    if (offen.length) throw new Error(
      `VT-LNS · DATEV : ${offen.length} Klärung(en) offen auf ${monat}`);
  }
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltAufbauen("2026-10-31");
  await klaerungenSchliessen();
  Q = await quellenLesen();
  SEPT = await lohnMonat(Q, "2026-09");
  vi.setSystemTime(D("2026-10-01"));
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① DÉCISION 1 — CE QUI N'EST PAS LIBÉRÉ NE DESCEND PAS
// ============================================================
describe("① DATEV · le fichier ne porte que le freigegeben, et il le dit", () => {
  it("sans question posée, le fichier est celui du mois entier — rien ne change", () => {
    const aus = freigabeAuswahl(SEPT, null);
    expect(aus.gefiltert, "aucune fonction `istFrei` : rien n'est trié").toBe(false);
    expect(aus.rows).toHaveLength(3);
    expect(aus.summe, "le total d'origine, intact").toBe(SEPT.summe);
    expect(freigabeVermerk(aus), "et aucune mention").toBe("");
    expect(freigabeFelder(aus), "les deux colonnes restent VIDES — jamais un 0").toBe(";");
    expect(datevZeilen(SEPT, Q.sd)).toHaveLength(
      datevZeilen(SEPT, Q.sd, { istFrei: null }).length);
  });

  it("personne de libéré : le fichier sort VIDE, et il l'annonce", async () => {
    const istFrei = await istFreiFn("2026-09");
    const aus = freigabeAuswahl(SEPT, istFrei);
    expect(aus.rows, "décision 1 : rien ne descend").toHaveLength(0);
    expect(aus.ohneFreigabe).toHaveLength(3);
    expect(freigabeVermerk(aus)).toBe("teilweise — 0 von 3 freigegeben");
    expect(datevZeilen(SEPT, Q.sd, { istFrei })).toHaveLength(0);
    // Et le total du fichier VIDE est un total VIDE — pas celui du mois.
    expect(aus.summe.mitarbeiter).toBe(0);
    expect(aus.summe.brutto).toBe(0);
  });

  it("un seul libéré : six lignes, un seul nom, et la mention « 1 von 3 »", async () => {
    await freigeben("2026-09", "nw03", DATENSATZ.mitarbeiter[2].name);
    const istFrei = await istFreiFn("2026-09");
    const aus = freigabeAuswahl(SEPT, istFrei);
    expect(aus.rows.map((A) => A.name)).toEqual(ORAKEL_LOHN.datev.freigegeben);
    expect(aus.ohneFreigabe.sort()).toEqual([...ORAKEL_LOHN.datev.ohne_freigabe].sort());
    expect(aus.teilweise).toBe(true);
    expect(freigabeVermerk(aus)).toBe(ORAKEL_LOHN.datev.vermerk);
    const z = datevZeilen(SEPT, Q.sd, { istFrei });
    expect(z).toHaveLength(ORAKEL_LOHN.datev.zeilen);
    expect([...new Set(z.map((x) => x.name))]).toEqual(ORAKEL_LOHN.datev.freigegeben);
    expect([...new Set(z.map((x) => x.lohnart))].sort((a, b) => a - b))
      .toEqual([...ORAKEL_LOHN.datev.lohnarten].sort((a, b) => a - b));
    // La somme du fichier EST l'euro versé à l'homme retenu.
    expect(E2(z.reduce((s, x) => s + x.betrag, 0)))
      .toBe(ORAKEL.auszahlung.NW03["2026-09"]);
  });

  it("le CSV DATEV porte les deux colonnes de la décision 1", async () => {
    const istFrei = await istFreiFn("2026-09");
    // 28.10.2026 · EXT-06b (Koordinator #23) — le DATEV lit SEULEMENT `datevPersonalnr` (aucun repli
    // sur `personalnr`). Le monde n'en porte pas : on pose le numéro DATEV de NW03 et on l'exige.
    const nw = DATENSATZ.mitarbeiter[2];
    const sdD = { ...Q.sd, mitarbeiter: Q.sd.mitarbeiter.map((m) => (m.id === nw.id ? { ...m, datevPersonalnr: "903" } : m)) };
    const txt = csvDatev(SEPT, sdD, await abschlussRepository.fuerMonat("2026-09"), { istFrei });
    const kopf = txt.split(/\r?\n/)[0];
    expect(kopf.endsWith(FREIGABE_SPALTEN), "« FreigabeGeprueft;OhneFreigabe » en queue").toBe(true);
    const zeilen = txt.trim().split(/\r?\n/).slice(1);
    expect(zeilen).toHaveLength(ORAKEL_LOHN.datev.zeilen);
    for (const l of zeilen) {
      expect(l.startsWith("903;")).toBe(true);   // EXT-06b 28.10 : datevPersonalnr
      expect(l.endsWith(ORAKEL_LOHN.datev.freigabe_felder),
        "« ja;2 » : la question a été posée, deux hommes sont restés dehors").toBe(true);
    }
    for (const m of ORAKEL_LOHN.datev.ohne_freigabe) expect(txt).not.toContain(m);
  });
});

// ============================================================
//  ② DÉCISION 27 — LE TOTAL EST CELUI DES LIGNES QUI SORTENT
// ============================================================
describe("② Décision 27 · la ligne « Summe » se refait sur les seuls retenus", () => {
  it("la Summe du fichier amputé est celle de son unique ligne", async () => {
    const istFrei = await istFreiFn("2026-09");
    const aus = freigabeAuswahl(SEPT, istFrei);
    const o = ORAKEL_LOHN.datev.summe_gefiltert;
    expect(aus.summe.mitarbeiter).toBe(o.mitarbeiter);
    expect(E2(aus.summe.brutto)).toBe(o.brutto);
    expect(E2(aus.summe.abzuege)).toBe(o.abzuege);
    expect(E2(aus.summe.auszahlung)).toBe(o.auszahlung);
    // …et surtout PAS celle du mois entier.
    expect(E2(aus.summe.brutto)).not.toBe(E2(SEPT.summe.brutto));
  });

  it("le CSV du mois écrit CE total et répète la mention sur chaque ligne", async () => {
    const istFrei = await istFreiFn("2026-09");
    const txt = csvMonat(SEPT, Q.sd, null, { istFrei });
    const lignes = txt.trim().split(/\r?\n/);
    expect(lignes[0].endsWith(";Freigabe"), "la colonne de la mention").toBe(true);
    expect(lignes).toHaveLength(3);            // en-tête + 1 homme + Summe
    const somme = lignes[2].split(";");
    expect(somme[0]).toBe('"Summe"');
    expect(+somme[7].replace(",", "."), "Brutto de la Summe").toBe(ORAKEL_LOHN.datev.summe_gefiltert.brutto);
    expect(+somme[9].replace(",", "."), "Auszahlung de la Summe").toBe(ORAKEL_LOHN.datev.summe_gefiltert.auszahlung);
    for (const l of lignes.slice(1)) expect(l).toContain(ORAKEL_LOHN.datev.vermerk);
  });

  it("tout le monde libéré : la mention DISPARAÎT et le fichier redevient entier", async () => {
    await freigeben("2026-09", "nw01", DATENSATZ.mitarbeiter[0].name);
    await freigeben("2026-09", "nw02", DATENSATZ.mitarbeiter[1].name);
    const istFrei = await istFreiFn("2026-09");
    const aus = freigabeAuswahl(SEPT, istFrei);
    expect(aus.rows).toHaveLength(3);
    expect(aus.ohneFreigabe).toHaveLength(0);
    expect(aus.teilweise).toBe(false);
    expect(freigabeVermerk(aus), "rien quand ils le sont tous").toBe("");
    expect(aus.summe, "l'objet d'origine, intact").toBe(SEPT.summe);
    const txt = csvMonat(SEPT, Q.sd, null, { istFrei });
    expect(txt.split(/\r?\n/)[0].endsWith(";Freigabe"),
      "et la colonne de la mention n'existe même pas").toBe(false);
    expect(txt.trim().split(/\r?\n/)).toHaveLength(5);   // en-tête + 3 + Summe
    // Le fichier entier redit l'euro versé, pour les trois.
    const z = datevZeilen(SEPT, Q.sd, { istFrei });
    for (const A of SEPT.rows) {
      expect(E2(z.filter((x) => x.name === A.name).reduce((s, x) => s + x.betrag, 0)),
        A.name).toBe(A.auszahlung);
    }
  });
});

// ============================================================
//  ③ DÉCISION 28 — CHAQUE EXPORT EST UNE PIÈCE, LA SECONDE REMPLACE
// ============================================================
describe("③ Décision 28 · le dépôt garde la pièce, jamais les octets", () => {
  let ersteId = null;

  it("l'export dépose une pièce : mois, type, auteur, horodatage, empreinte", async () => {
    const istFrei = await istFreiFn("2026-09");
    const inhalt = csvDatev(SEPT, Q.sd, null, { istFrei });
    const r = await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("datev",
      { modul: "Lohn-Monat", monat: "2026-09", datei: "DATEV-2026-09.csv",
        mitarbeiter: 3, ohneFreigabe: 0 },
      { inhalt, akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(r, "le dépôt rend la pièce").toBeTruthy();
    ersteId = r.eintrag.id;
    expect(r.eintrag.typ).toBe(ORAKEL_LOHN.datev.depot.typ);
    expect(r.eintrag.monat).toBe("2026-09");
    expect(r.eintrag.akteur).toBe(AKTEURE.lohn.name);
    expect(r.eintrag.herkunft).toBe(LOHNEXPORT_HERKUNFT);
    expect(r.eintrag.schluessel).toBe(ORAKEL_LOHN.datev.depot.schluessel);
    expect(r.eintrag.schluessel).toBe(exportSchluessel(r.eintrag));
    expect(r.eintrag.status).toBe("aktuell");
    expect(r.ersetzt, "il n'y avait rien à remplacer").toBeNull();
    // L'empreinte porte sur le CONTENU RÉEL — et elle le dit.
    expect(r.eintrag.summeQuelle).toBe(ORAKEL_LOHN.datev.depot.summeQuelle);
    expect(r.eintrag.pruefsumme).toBe(pruefsumme(inhalt));
    const spur = (await verlaufListe("dateien"))
      .find((x) => x.aktion === "lohn_export_abgelegt");
    expect(spur, "une pièce déposée entre au journal (n°158)").toBeTruthy();
    expect(spur.nachher).toBe("aktuell");
  });

  it("un second export du même mois REMPLACE le premier — et rien n'est détruit", async () => {
    const inhalt = csvDatev(SEPT, Q.sd, null, { istFrei: null }) + "";
    const r = await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("datev",
      { modul: "Lohn-Monat", monat: "2026-09", datei: "DATEV-2026-09.csv", mitarbeiter: 3 },
      { inhalt, akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(r.anzahlErsetzt).toBe(1);
    expect(r.ersetzt.id, "et il DIT lequel").toBe(ersteId);
    const liste = await lohnExportRepository.liste();
    expect(liste).toHaveLength(2);
    const alt = liste.find((e) => e.id === ersteId);
    expect(alt.status, "archivée, jamais détruite").toBe("archiviert");
    expect(alt.ersetztDurch).toBe(r.eintrag.id);
    expect(alt.ersetztAm).toBeTruthy();
    expect(alt.pruefsumme, "l'empreinte d'hier reste lisible")
      .not.toBe(r.eintrag.pruefsumme);
    expect(gehalteneExporte(liste, "2026-09"))
      .toBe(ORAKEL_LOHN.datev.depot.gehalten_nach_zwei_exporten);
    expect(exportBilanz(liste, "2026-09"))
      .toEqual({ gehalten: 1, ersetzt: ORAKEL_LOHN.datev.depot.ersetzt, typen: ["DATEV"] });
    const ersetztSpur = (await verlaufListe("dateien"))
      .filter((x) => x.aktion === "lohn_export_ersetzt");
    expect(ersetztSpur, "deux faits, deux codes").toHaveLength(1);
    expect(ersetztSpur[0].vorher).toBe("aktuell");
    expect(ersetztSpur[0].nachher).toBe("archiviert");
  });

  it("un export d'un AUTRE mois ne remplace rien — la clef nomme le mois", async () => {
    const okt = await lohnMonat(Q, "2026-10");
    await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("csv",
      { modul: "Lohn-Monat", monat: "2026-10", datei: "Lohn-2026-10.csv", mitarbeiter: 3 },
      { inhalt: csvMonat(okt, Q.sd, null, {}), akteur: AKTEURE.lohn.name, drole: "lohn" }));
    const liste = await lohnExportRepository.liste();
    expect(gehalteneExporte(liste, "2026-09"), "septembre garde la sienne").toBe(1);
    expect(gehalteneExporte(liste, "2026-10"), "octobre a la sienne").toBe(1);
    expect(exportBilanz(liste, "2026-10").typen).toEqual(["CSV"]);
  });

  it("la pièce arrive au DATENCENTER, rangée sous « lohn », avec sa Zuordnung", async () => {
    const dokumente = sammleDokumente(await datencenterRepository.quellen());
    const meine = dokumente.filter((d) => String(d.id).startsWith(
      ORAKEL_LOHN.datev.depot.datencenter_id_praefix));
    expect(meine, "trois pièces déposées, trois documents").toHaveLength(3);
    const aktuell = meine.find((d) => d.name === "DATEV-2026-09.csv" && d.status !== "archiviert");
    expect(aktuell.kategorie).toBe(ORAKEL_LOHN.datev.depot.datencenter_kategorie);
    expect(aktuell.bezug).toContain(LOHNEXPORT_HERKUNFT);
    expect(aktuell.bezug).toContain("2026-09");
    expect(aktuell.bezug).toContain("DATEV");
    expect(aktuell.wer).toBe(AKTEURE.lohn.name);
    // « Un export n'est pas une tâche » : la pièce qui vaut arrive `bearbeitet`,
    // celle qu'un second export a remplacée arrive `archiviert`.
    const stand = meine.map((d) => d.startStatus).sort();
    expect(stand).toEqual([ORAKEL_LOHN.datev.depot.stand_ersetzt,
      ORAKEL_LOHN.datev.depot.stand_aktuell, ORAKEL_LOHN.datev.depot.stand_aktuell].sort());
  });
});

// ============================================================
//  ④ DÉCISION 29 — LE BUREAU A SON PROPRE FICHIER
// ============================================================
describe("④ Décision 29 · deux paies, deux fichiers, aucune fusion", () => {
  it("le DATEV du bureau porte la Lohnart 1010, jamais le 1000 du chantier", () => {
    for (const monat of MONATE) {
      const lohn = bueroLohnMonat(Q.buero, Q.sd, monat, Q.bkonfig);
      const z = bueroDatevZeilen(lohn, Q.sd, monat);
      expect(z, `${monat}`).toHaveLength(ORAKEL_LOHN.buero_datev.zeilen_je_monat);
      for (const x of z) {
        expect(x.lohnart).toBe(ORAKEL_LOHN.buero_datev.lohnart);
        expect(x.bezeichnung).toBe(ORAKEL_LOHN.buero_datev.bezeichnung);
        expect(x.monat).toBe(monat);
      }
      // Le montant est celui de l'oracle du monde — la seconde paie.
      for (const m of DATENSATZ.mitarbeiter) {
        expect(E2(z.find((x) => x.name === m.name).betrag), `${m.name} ${monat}`)
          .toBe(ORAKEL.buero_lohn[monat][m.id.toUpperCase()]);
      }
    }
  });

  it("les deux fichiers d'un même mois ne partagent aucune ligne", async () => {
    const istFrei = await istFreiFn("2026-09");
    const chantier = datevZeilen(SEPT, Q.sd, { istFrei });
    const buero = bueroDatevZeilen(bueroLohnMonat(Q.buero, Q.sd, "2026-09", Q.bkonfig),
      Q.sd, "2026-09");
    const artenChantier = new Set(chantier.map((z) => z.lohnart));
    for (const z of buero) expect(artenChantier.has(z.lohnart),
      "aucun numéro de Lohnart commun").toBe(false);
    // Le Bürolohn n'entre dans AUCUN Brutto du chantier.
    const bruttoChantier = E2(SEPT.rows.reduce((s, A) => s + A.brutto, 0));
    const bruttoBuero = E2(buero.reduce((s, z) => s + z.betrag, 0));
    expect(bruttoBuero).toBe(E2(ORAKEL.buero_lohn["2026-09"].NW01
      + ORAKEL.buero_lohn["2026-09"].NW02 + ORAKEL.buero_lohn["2026-09"].NW03));
    expect(bruttoChantier).not.toBe(bruttoBuero);
    // Et son CSV porte les mêmes colonnes que celui du chantier (n°238).
    const txt = bueroCsvDatev(bueroLohnMonat(Q.buero, Q.sd, "2026-09", Q.bkonfig),
      Q.sd, "2026-09", null);
    expect(txt.split(/\r?\n/)[0]).toContain("MonatStatus");
    expect(txt.trim().split(/\r?\n/)).toHaveLength(4);
  });

});

// ============================================================
//  BEFUND — l'attendu est GARDÉ. Le banc se déclarait `it.fails` tant que le
//  défaut vivait ; réparé, il perd le `.fails` et garde son assertion.
// ============================================================
describe("BEFUNDE — ce que le dépôt a mis au jour", () => {
  it("BEFUND LNS-L03 — le DATEV du bureau ARCHIVE le DATEV du chantier", async () => {
    // Décision 29 : « Deux cloches séparées … chacune avec son compte. Aucune
    // fusion, aucun geste lié. » Le journal de la clôture sait déjà lire le
    // canal d'une pièce (`abschluss/repository.js#exportKanal`, qui lit
    // `ref.modul` : « Büro-Stunden » ou « Lohn-Monat »). Le DÉPÔT, lui, range
    // sous `exportSchluessel({monat, typ, mitarbeiter})` — le module n'y entre
    // pas. Les deux DATEV de septembre partageaient donc une seule clef et le
    // second archivait le premier : la maison ne gardait plus qu'UN des deux
    // fichiers de paie du mois, et personne ne l'avait demandé.
    // Attendu : la maison garde les DEUX, comme la décision 29 les compte.
    // RÉPARÉ le 05.09 — la clef porte le canal, lu sur le module de la pièce
    // par la règle de la clôture elle-même. Le banc a perdu son `.fails` et
    // garde son assertion, mot pour mot : c'est la preuve.
    const buero = bueroCsvDatev(bueroLohnMonat(Q.buero, Q.sd, "2026-09", Q.bkonfig),
      Q.sd, "2026-09", null);
    await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("datev",
      { modul: "Büro-Stunden", monat: "2026-09", datei: "DATEV-Buero-2026-09.csv", mitarbeiter: 3 },
      { inhalt: buero, akteur: AKTEURE.lohn.name, drole: "lohn" }));
    const liste = await lohnExportRepository.liste();
    const sept = liste.filter((e) => e.monat === "2026-09" && e.status !== "archiviert");
    expect(sept.map((e) => e.modul).sort()).toEqual(["Büro-Stunden", "Lohn-Monat"]);
  });

  it("…et voici la mesure, LNS-L03 refermé : les deux paies de septembre vivent, chacune sous SA clef", async () => {
    const liste = await lohnExportRepository.liste();
    const sept = liste.filter((e) => e.monat === "2026-09" && e.status !== "archiviert");
    expect(sept, "le chantier a été chassé par le bureau").toHaveLength(2);
    expect(sept.map((e) => e.datei).sort())
      .toEqual(["DATEV-2026-09.csv", "DATEV-Buero-2026-09.csv"]);
    // Aucune des deux n'a été remplacée par l'autre : le second export ne
    // parlait pas de la même paie, il n'avait donc rien à remplacer.
    for (const e of sept) {
      expect(e.status).toBe("aktuell");
      expect(e.ersetztDurch, `${e.modul} archivée par l'autre paie`).toBeNull();
    }
    // Les deux clefs DIFFÈRENT — c'est là que les deux paies se séparent.
    // Celle du chantier est celle de l'oracle, inchangée : le canal du
    // chantier ne s'écrit pas, une clef d'hier EST déjà la sienne.
    const chantier = sept.find((e) => e.modul === "Lohn-Monat");
    const buero = sept.find((e) => e.modul === "Büro-Stunden");
    expect(chantier.kanal).toBe("baustelle");
    expect(buero.kanal).toBe("buero");
    expect(chantier.schluessel).toBe(ORAKEL_LOHN.datev.depot.schluessel);
    expect(buero.schluessel).not.toBe(chantier.schluessel);
    expect(buero.schluessel).toBe(exportSchluessel(buero));
    // Conséquence directe sur le compte de la décision 28 : la maison garde
    // bien DEUX fichiers de paie pour septembre, un par canal.
    expect(gehalteneExporte(liste, "2026-09")).toBe(2);
    expect(gehalteneExporte(liste, "2026-09", "baustelle")).toBe(1);
    expect(gehalteneExporte(liste, "2026-09", "buero")).toBe(1);
    // …et le remplacement n'a pas été désarmé au passage : un SECOND export du
    // bureau remplace bien le sien, et ne touche toujours pas au chantier.
    await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("datev",
      { modul: "Büro-Stunden", monat: "2026-09", datei: "DATEV-Buero-2026-09.csv", mitarbeiter: 3 },
      { inhalt: "zweite Fassung", akteur: AKTEURE.lohn.name, drole: "lohn" }));
    const danach = await lohnExportRepository.liste();
    expect(gehalteneExporte(danach, "2026-09", "buero")).toBe(1);
    expect(gehalteneExporte(danach, "2026-09", "baustelle")).toBe(1);
    expect(danach.find((e) => e.id === buero.id).status).toBe("archiviert");
    expect(danach.find((e) => e.id === chantier.id).status,
      "le chantier a été archivé par un fichier du bureau").toBe("aktuell");
  });
});
