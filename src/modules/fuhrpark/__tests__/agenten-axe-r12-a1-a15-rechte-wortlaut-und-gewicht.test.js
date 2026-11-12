// ------------------------------------------------------------
//  R12 · FUHRPARK — A1 (LES DROITS DU LIEU), A15 (SES CLAUSES DU
//  WORTLAUT, UNE PAR UNE), A4 (LES DECLENCHEURS) ET A14 (LE POIDS).
//
//  LOI ANTI-SIMPLIFICATION (REVIERE.md 1bis) : les clauses ci-dessous
//  sont relues VERBATIM a la source (docs/ANFORDERUNGEN-WORTLAUT.md) au
//  moment de jouer, jamais resumees ni recopiees dans un test. Chaque
//  `it` d'A15 ouvre le fichier, retrouve SA clause, et mesure ce que le
//  code en fait.
//
//  Les clauses revendiquees par le DOSSIER R12 §I :
//    (1)   FÜHRERSCHEIN-DATENBANK — n°, classe, validite, pour CHAQUE MA
//    (5)   FAHRZEUG-QR SELF-SERVICE — prendre la voiture sans le Manager
//    (6)   UPLOAD ÜBERGABEPROTOKOLL a l'endroit de la ZUORDNUNG
//    (9)   TOUT le paquet Fuhrpark en MENUS PRINCIPAUX du tiroir
//    (11)  PLANNER ↔ FUHRPARK — l'EINSATZLEITUNG a ACCES au Fuhrpark
//    (23)  Le KRAFTSTOFF-MANAGER : acces COMPLET, mais en LECTURE SEULE
//    (170) PAS DE ZUORDNUNG SANS PERMIS AU DOSSIER — L'ABSENT REFUSE
//
//  A1 est la meme question posee au code : « qui assigne, qui reprend,
//  qui lit ». Sa moitie RESEAU (RLS) et sa moitie ECRAN sont hors d'un
//  banc en memoire et partent a la ronde ; ce qui se joue ici, ce sont
//  les DEUX portes que le code tient seul : la matrice des vues
//  (`roles.js`) et la garde Q58 de la Rueckgabe.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { FUHRPARK_SCHREIBT, darfFuhrparkSchreiben, DISPO_ALLOW } from "../../../lib/roles.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import {
  fuehrerscheinStatus, fuehrerscheinBestand, FS_KLASSEN,
  tuevMeldungStufen, wartungFaellig, tuevWartungInfo, WARTUNG_WARNUNG,
  fahrzeugeSortiert, listeFuerAnfrage, kfzKostenNachFahrzeug, historieVon,
} from "../logic.js";

// 04.09.2026, CORRECTEUR D'INSTRUMENT (K-1884) — LE DEUXIEME DES QUATORZE
// BANCS EN UTC A ATTEINT SON BORD, ET IL A ROUGI. `toISOString()` rend la
// date en UTC ; l'application, elle, juge en heure LOCALE. En CEST (UTC+2),
// entre 00 h et 02 h, `tag(61)` rendait le jour de la VEILLE — donc J+60 —
// et le banc ⑮ exigeait « aucun echelon » d'une voiture que l'app voyait a
// exactement 60 jours du TUEV : « expected [ { stufe: 60, tage: 60 } ] to
// deeply equal [] », mesure a 01:00 locale ce matin. L'app avait raison, le
// banc avait tort, et il accusait l'app a l'heure exacte ou les rondes
// tournent. La date se lit desormais chez l'AUTORITE — `isoDay`
// (src/lib/dates.js), qui calcule en local, et que l'app emploie elle-meme —
// au lieu d'etre recopiee ici. Meme geste que dans le banc a5-a6, qui avait
// rougi une heure plus tot pour la meme raison.
// BUGS-947 (16.10.2026) — LE « AUJOURD HUI » DE CE BANC EST CELUI DE
// L ENTREPRISE. Il venait d `isoDay`, qui lit l horloge du POSTE : sous
// TZ=America/Los_Angeles, `tag(0)` nommait le jour d HIER a Berlin, et la
// clause accusait le code d un verdict qui etait juste. `tuevInfo`,
// `tuevMeldungStufen` et `fuehrerscheinStatus` lisent desormais le jour de
// Berlin, nomme (etalon n°252) : la fixture le nomme aussi. La promesse
// mesuree ne bouge pas d un mot — elle vaut maintenant sous n importe quel
// fuseau. (La racine, `lib/dates.js#isoDay`, est hors du perimetre de ce
// lot et routee a la coordination.)
// 28.10.2026 · train-r355 (EXT-14) — DES JOURS DU CALENDRIER, PAS DES TRANCHES DE 24 H.
// `Date.now() + t * 86400000` franchit le 25.10 (passage CEST → CET, journee de 25 h) :
// le 28.10 entre 23 h et minuit a Berlin, `tag(-4)` et `tag(-3)` nommaient TOUS DEUX le
// 25.10, et « ⑤ avant : rien » accusait l app (rouge aussi sur 3.5.4.1, a la meme heure).
// Le jour de Berlin d aujourd hui, puis `berlinTagPlus` (l autorite de lib/dates.js) :
// la promesse mesuree ne bouge pas d un mot.
const tag = (t) => berlinTagPlus(berlinTag(new Date()), t);
// RESSERRÉ 05.09.2026 — DÉCISION DE LE PROPRIÉTAIRE n°26c-date (ENTSCHEIDUNGEN-26 §C) :
// le refus des quatre portes cite sa date EN CLAIR (« abgelaufen seit
// 30.06.2026 »). La clause (170) que ⑫ défend — « le refus PORTE SA DATE » —
// n'est pas desserrée : elle se mesure sur la forme que l'homme lit.
const tagDe = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tag(t)); return `${m[3]}.${m[2]}.${m[1]}`; };
const WORTLAUT = readFileSync("docs/ANFORDERUNGEN-WORTLAUT.md", "utf8");
/** La clause VERBATIM : on la retrouve a la source, on ne la recopie pas. */
const klausel = (marke) => {
  const i = WORTLAUT.indexOf(marke);
  expect(i, `la clause « ${marke} » doit exister a la source`).toBeGreaterThan(-1);
  return WORTLAUT.slice(i, WORTLAUT.indexOf("]", i) + 1);
};

const FZ_VIEWS = ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein",
  "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten"];

const basis = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 30", name: "P-Bank-Auto", typ: "auto",
    status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: "MA-EINS" }],
  zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
    mitarbeiterName: "Anna", von: new Date(Date.now() - 5 * 86400000).toISOString(), bis: null }],
  ereignisse: [], kfzKosten: [], versicherungen: [], dokumente: [], protokolle: [],
  fahrzeugAnfragen: [], einstellungen: {},
  fuehrerscheine: {
    "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) },
    "MA-ZWEI": { nummer: "FS-2", klassen: ["C"], gueltigBis: tag(900) },
  },
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("R12 · A1 — qui assigne, qui reprend, qui lit", () => {
  it("① QUI REPREND (Q58) — un tiers ne signe pas la Rueckgabe de la voiture d'un autre", async () => {
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1",
      maId: "MA-ZWEI", maName: "Bruno", art: "rueckgabe", km: 900, tank: "1/2",
      zustand: "gut", unterschriftId: "s1", wer: "Bruno", rolle: "mitarbeiter" }))
      .rejects.toThrow(/Rückgabe/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId,
      "la voiture d'Anna ne change pas de main dans son dos").toBe("MA-EINS");
    expect(S.protokolle, "aucun proces-verbal n'est ne").toEqual([]);
  });

  it("② le CONDUCTEUR COURANT, lui, signe sa propre Rueckgabe (self-service, entree 5)", async () => {
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-EINS",
      maName: "Anna", art: "rueckgabe", km: 900, tank: "1/2", zustand: "gut",
      unterschriftId: "s1", wer: "Anna", rolle: "mitarbeiter", selbstAbholung: true });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId).toBeNull();
    expect(S.protokolle[0].selbstAbholung, "le QR sans Manager est marque comme tel").toBe(true);
  });

  it("③ le FUHRPARK, lui aussi, peut reprendre la voiture d'un absent", async () => {
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-ZWEI",
      maName: "Fuhrpark-Manager", art: "rueckgabe", km: 900, tank: "1/2",
      zustand: "gut", unterschriftId: "s1", wer: "Fuhrpark-Manager", rolle: "fuhrpark" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle.length).toBe(1);
    expect(FUHRPARK_SCHREIBT).toContain("fuhrpark");
  });

  it("④ QUI ASSIGNE — la matrice des roles est la meme des deux cotes (frontiere R6)", () => {
    for (const rolle of ["master", "chefin", "fuhrpark"])
      expect(darfFuhrparkSchreiben(rolle), `${rolle} ecrit`).toBe(true);
    for (const rolle of ["kraftstoff", "mitarbeiter", "einsatzleiter", "lohn"])
      expect(darfFuhrparkSchreiben(rolle), `${rolle} n'ecrit PAS`).toBe(false);
  });
});

describe("R12 · A15 — ses clauses du Wortlaut, une par une, relues VERBATIM", () => {
  it("⑤ (1) FÜHRERSCHEIN-DATENBANK — numero, classe, validite, pour CHAQUE Mitarbeiter", () => {
    const k = klausel("(1) FÜHRERSCHEIN-DATENBANK");
    expect(k).toMatch(/n°, classe, validité/);
    expect(k).toMatch(/CHAQUE Mitarbeiter/);
    expect(k).toMatch(/contrôle avant Zuordnung/);
    // numero : sans lui, le permis « manque » — c'est le champ qui fait foi.
    expect(fuehrerscheinStatus({ klassen: ["B"], gueltigBis: tag(900) }).status).toBe("fehlt");
    // classe : les six classes du lieu sont nommees.
    expect(FS_KLASSEN).toEqual(["B", "BE", "C1", "C1E", "C", "CE"]);
    // validite : elle est jugee, et le prochain echelon est annonce.
    expect(fuehrerscheinStatus({ nummer: "x", gueltigBis: tag(30) }).status).toBe("laeuft_ab");
    expect(fuehrerscheinStatus({ nummer: "x", gueltigBis: tag(-1) }).status).toBe("abgelaufen");
    // CHAQUE Mitarbeiter : le compte parle des HOMMES DE LA LISTE (n°333),
    // et une cle sans homme se DIT au lieu de gonfler le numerateur.
    const b = fuehrerscheinBestand(
      { "MA-EINS": { nummer: "FS-1", gueltigBis: tag(900) }, "SPUK": { nummer: "FS-X" } },
      [{ id: "MA-EINS" }, { id: "MA-ZWEI" }, { id: "MA-DREI" }]);
    expect(b, "5/69 : le numerateur et le denominateur parlent du meme ensemble")
      .toMatchObject({ gesamt: 3, erfasst: 1, fehlt: 2, verwaist: 1 });
    expect(b.verwaisteIds).toEqual(["SPUK"]);
  });

  it("⑥ (5) FAHRZEUG-QR SELF-SERVICE — scan → Uebernahme OU Ruecknahme, signature, Manager NOTIFIE", async () => {
    const k = klausel("(5) FAHRZEUG-QR SELF-SERVICE");
    expect(k).toMatch(/Übernahme.*OU.*Rücknahme/s);
    expect(k).toMatch(/SIGNATURE sur téléphone/);
    expect(k).toMatch(/NOTIFIÉ/);
    // La signature est une obligation de la porte, pas un ornement.
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-EINS",
      maName: "Anna", art: "rueckgabe", km: 900, tank: "1/2", zustand: "gut", wer: "Anna" }))
      .rejects.toThrow(/Unterschrift/);
    // Le self-service passe, et il porte sa marque pour le controle a posteriori.
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-EINS",
      maName: "Anna", art: "rueckgabe", km: 900, tank: "1/2", zustand: "gut",
      unterschriftId: "s1", wer: "Anna", selbstAbholung: true });
    expect(p.selbstAbholung).toBe(true);
    expect(p.ort, "remise/restitution EN ENTREPRISE").toBe("Betrieb");
  });

  it("⑦ (6) UPLOAD ÜBERGABEPROTOKOLL — le document se pose la ou l'on ASSIGNE", async () => {
    const k = klausel("(6) UPLOAD ÜBERGABEPROTOKOLL À LA ZUORDNUNG");
    expect(k).toMatch(/UPLOADER un Übergabe-Protokoll/);
    expect(k).toMatch(/scan\/photo du document signé/);
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "F1",
      art: "uebergabeprotokoll", name: "P-Protokoll.pdf", dateiId: "f-1" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.dokumente.some((x) => x.id === d.id && x.fahrzeugId === "F1"),
      "le scan est rattache A CETTE voiture").toBe(true);
  });

  it("⑧ (9) TOUT le paquet Fuhrpark en MENUS PRINCIPAUX — les onze vues, pas une de moins", () => {
    const k = klausel("(9) TOUT le paquet Fuhrpark");
    expect(k).toMatch(/MENUS PRINCIPAUX du tiroir/);
    expect(k).toMatch(/pas enfoui dans une vue/);
    for (const v of ["fzprotokoll", "fzpostfach", "fzfuehrerschein"])
      expect(k.includes("Übergabe-Protokolle") || k.includes("Fahrzeugpostfach")
        || k.includes("Führerscheine"), `la clause nomme ${v}`).toBe(true);
    const drawer = readFileSync("src/legacy/App.jsx", "utf8");
    const bloc = drawer.slice(drawer.indexOf('["FUHRPARK",'), drawer.indexOf('["FUHRPARK",') + 900);
    for (const v of FZ_VIEWS)
      expect(bloc, `${v} manque au tiroir`).toContain(`"${v}"`);
  });

  it("⑨ (11) PLANNER ↔ FUHRPARK — l'EINSATZLEITUNG a ACCES a l'Uebersicht", () => {
    const k = klausel("(11) PLANNER ↔ FUHRPARK");
    expect(k).toMatch(/l'EINSATZLEITUNG a ACCÈS au Fuhrpark/);
    const vues = DISPO_ALLOW.einsatzleiter;
    for (const v of ["fzliste", "fzzuord", "fzfuehrerschein"])
      expect(vues, `l'Einsatzleiter voit ${v}`).toContain(v);
    expect(darfFuhrparkSchreiben("einsatzleiter"),
      "voir n'est pas ecrire — l'Einsatzleiter regarde").toBe(false);
  });

  it("⑩ (23) LE KRAFTSTOFF-MANAGER — acces COMPLET, mais en LECTURE SEULE", () => {
    const k = klausel("(23) Le KRAFTSTOFF-MANAGER");
    expect(k).toMatch(/accès COMPLET au FUHRPARK/);
    expect(k).toMatch(/LECTURE\s+SEULE|LECTURE\s*\n?\s*SEULE/);
    expect(k).toMatch(/ne peut RIEN modifier/);
    const vues = DISPO_ALLOW.kraftstoff;
    for (const v of FZ_VIEWS)
      expect(vues, `« il voit tout » : ${v} manque`).toContain(v);
    expect(darfFuhrparkSchreiben("kraftstoff"), "et il ne peut RIEN modifier").toBe(false);
    expect(FUHRPARK_SCHREIBT).not.toContain("kraftstoff");
  });

  it("⑪ (170) PAS DE ZUORDNUNG SANS PERMIS — l'absent refuse COMME le perime", async () => {
    const k = klausel("(170) PAS DE ZUORDNUNG SANS PERMIS AU DOSSIER");
    expect(k).toMatch(/L'ABSENT REFUSE/);
    expect(k).toMatch(/les trois portes du Fuhrpark refusent/);
    expect(k).toMatch(/la porte DIT la lacune avec l'endroit où compléter/);
    expect(k, "la glose du TEST 71 est caduque, et le dossier le dit").toMatch(/caduque/);
    // Les TROIS portes, une par une — et chaque refus NOMME sa lacune.
    const drei = [
      () => fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-OHNE",
        mitarbeiterName: "Ohne", akteur: "Fuhrpark-Manager" }),
      () => fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
        mitarbeiterId: "MA-OHNE", mitarbeiterName: "Ohne", von: tag(0), bis: null,
        akteur: "Fuhrpark-Manager" }),
      () => fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-OHNE",
        maName: "Ohne", art: "uebernahme", km: 900, tank: "voll", zustand: "gut",
        bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s1", wer: "Ohne" }),
    ];
    for (const porte of drei)
      await expect(porte(), "l'absent est refuse").rejects.toThrow(/Führerschein|Fuhrpark/);
  });

  it("⑫ (170) le refus PORTE SA DATE quand le papier est perime (n°332)", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(), fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 31",
      typ: "auto", status: "verfuegbar", tuevBis: tag(300) }],
      fuehrerscheine: { "MA-ALT": { nummer: "FS-9", klassen: ["B"], gueltigBis: tag(-30) } } });
    let message = "";
    try {
      await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-ALT",
        mitarbeiterName: "Alt", akteur: "Fuhrpark-Manager" });
    } catch (e) { message = e.message; }
    expect(message, "n°332 + n°26c-date : le refus cite la date du document EN CLAIR").toContain(tagDe(-30));
    expect(message, "n°26c-date : et plus jamais en ISO").not.toContain(tag(-30));
    expect(message, "et il NOMME l'homme").toContain("Alt");
    expect(message, "et il dit LEQUEL des deux (n°333)").toMatch(/abgelaufen/);
  });
});

describe("R12 · A4 — les declencheurs dates", () => {
  it("⑬ le radar « TUV & Wartung » a sa PROPRE fenetre (60/30), plus large que l'ampoule de la fiche", () => {
    expect(WARTUNG_WARNUNG).toEqual({ bald: 60, dringend: 30 });
    expect(tuevWartungInfo(tag(90)).stufe).toBe("ok");
    expect(tuevWartungInfo(tag(45)).stufe).toBe("bald");
    expect(tuevWartungInfo(tag(10)).stufe).toBe("dringend");
    expect(tuevWartungInfo(tag(-1)).stufe).toBe("abgelaufen");
  });

  it("⑭ le radar range le PLUS URGENT en tete et pousse le stillgelegt en queue", () => {
    const flotte = [
      { id: "A", kennzeichen: "P-A", tuevBis: tag(50) },
      { id: "B", kennzeichen: "P-B", tuevBis: tag(-3) },
      { id: "C", kennzeichen: "P-C", tuevBis: tag(-9), status: "stillgelegt" },
      { id: "D", kennzeichen: "P-D", tuevBis: tag(400) },
    ];
    const r = wartungFaellig(flotte).map((x) => x.fahrzeug.id);
    expect(r, "D est loin : il ne sonne pas").toEqual(["B", "A", "C"]);
  });

  it("⑮ le declencheur est DATE, jamais fige : la meme voiture change d'echelon avec l'horloge", () => {
    const fz = (t) => ({ id: "F", tuevBis: tag(t) });
    expect(tuevMeldungStufen(fz(61))).toEqual([]);
    expect(tuevMeldungStufen(fz(59)).map((s) => s.stufe)).toEqual([60]);
    expect(tuevMeldungStufen(fz(29)).map((s) => s.stufe)).toEqual([60, 30]);
    expect(tuevMeldungStufen(fz(6)).map((s) => s.stufe)).toEqual([60, 30, 7]);
  });
});

describe("R12 · A14 — le poids : toute la flotte, des annees de protocoles", () => {
  it("⑯ 400 vehicules, 4 000 protocoles, 4 000 couts : la fiche reste vive", async () => {
    const fahrzeuge = Array.from({ length: 400 }, (_, i) => ({
      id: "F" + i, kennzeichen: "P-R12 " + String(1000 + i), typ: i % 3 ? "auto" : "bus",
      status: i % 40 === 0 ? "stillgelegt" : "verfuegbar", tuevBis: tag((i % 500) - 60) }));
    const protokolle = Array.from({ length: 4000 }, (_, i) => ({
      id: "P" + i, fahrzeugId: "F" + (i % 400), art: i % 2 ? "rueckgabe" : "uebernahme",
      km: 1000 + i, ts: new Date(Date.now() - i * 3600000).toISOString() }));
    const kfzKosten = Array.from({ length: 4000 }, (_, i) => ({
      id: "K" + i, fahrzeugId: "F" + (i % 400), art: "leasing", betrag: 10, datum: tag(-(i % 300)) }));
    const zuordnungen = Array.from({ length: 2000 }, (_, i) => ({
      id: "Z" + i, fahrzeugId: "F" + (i % 400), mitarbeiterId: "MA-" + (i % 60),
      von: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
      bis: new Date(Date.now() - i * 86400000).toISOString() }));
    await sSet(FUHRPARK_KEY, { ...basis(), fahrzeuge, protokolle, kfzKosten, zuordnungen });

    const t0 = Date.now();
    const u = await fuhrparkRepository.uebersicht();
    const sortiert = fahrzeugeSortiert(u.fahrzeuge);
    const anfrage = listeFuerAnfrage(u.fahrzeuge, u.einstellungen);
    const pro = kfzKostenNachFahrzeug(u.kfzKosten);
    const radar = wartungFaellig(u.fahrzeuge);
    const hist = historieVon(u.zuordnungen, "F7");
    const dauer = Date.now() - t0;

    expect(u.fahrzeuge.length).toBe(400);
    expect(sortiert.length).toBe(400);
    expect(sortiert[sortiert.length - 1].status,
      "le stillgelegt reste en queue meme a 400").toBe("stillgelegt");
    expect(anfrage.length, "les stillgelegt sortent de la liste d'Anfrage").toBe(390);
    expect(Object.keys(pro).length).toBe(400);
    expect(radar.length, "le radar ne rend que ce qui sonne").toBeGreaterThan(0);
    expect(hist.length, "l'historique d'UNE voiture reste lisible").toBe(5);
    expect(dauer, `la fiche doit rester vive (mesure ${dauer} ms)`).toBeLessThan(4000);
  });

  it("⑰ une flotte VIDE ne casse aucune des lectures du lieu", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(), fahrzeuge: [], zuordnungen: [], protokolle: [] });
    const u = await fuhrparkRepository.uebersicht();
    expect(fahrzeugeSortiert(u.fahrzeuge)).toEqual([]);
    expect(listeFuerAnfrage(u.fahrzeuge, u.einstellungen)).toEqual([]);
    expect(wartungFaellig(u.fahrzeuge)).toEqual([]);
    expect(historieVon(u.zuordnungen, "F1")).toEqual([]);
  });
});
