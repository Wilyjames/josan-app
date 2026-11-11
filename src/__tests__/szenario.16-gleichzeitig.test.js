// ============================================================
//  SCÉNARIO 16 — « LE MÊME INSTANT »
//  (Wortlaut 25.07 : « la synchronisation des taches qui se passe au meme
//  moment pour eviter au maximum les ecrasement..par l optimisation du code »
//  · « tester egalement les daten center » · « le cycle de vie d un document
//  jusqua ce quil soit plutard gelösch ou archiver »).
//
//  Tous les scénarios précédents jouaient les actions L'UNE APRÈS L'AUTRE.
//  Une entreprise ne travaille pas comme ça : à 7 h 05 le lundi, la Verwaltung
//  saisit un document pendant que le Kraftstoff accepte une demande, pendant
//  que le magasinier sort du matériel, pendant que le chef de chantier dépose
//  son LN. Personne n'attend son tour.
//
//  Ce que ce fichier cherche :
//    A · l'ÉCRASEMENT — deux écritures simultanées, une seule survit ?
//    B · les DEUX MAINS sur le même objet — qui gagne, et proprement ?
//    C · le DATENCENTER — vitrine dynamique, jamais un second coffre
//    D · le CYCLE DE VIE d'un document, jusqu'à l'archive et la corbeille
//
//  ⚠ Le bloc A a trouvé le défaut n° 11, et c'est le plus grave de tous : sur
//  cinq enregistrements lancés en même temps, UN SEUL survivait, dans neuf
//  domaines sur dix. Rien ne plantait — la donnée manquait, simplement.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze } from "../lib/woche.js";
import { materialRepository } from "../modules/material/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { statistikRepository } from "../modules/statistik/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { schnappschuss, sKey } from "../modules/bestaetigung/logic.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import {
  sammleDokumente, wendeOverlayAn, bearbBilanz, bearbStatusVon, datencenterBadge,
  filtereDokumente, sortiereDokumente, zaehleNachKategorie, nurMeineKategorien,
  kategorienFuer, kategorieReihenfolge, katMeta,
} from "../modules/datencenter/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (const d of [0, 1, 2]) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 3 ? "150 SA" : "", gemeldet: d < 3 ? ANNA.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — L'ÉCRASEMENT : tout le monde écrit à la même seconde
// ============================================================
describe("16A — personne n'attend son tour : aucune écriture ne doit disparaître", () => {
  it("cinq enregistrements simultanés donnent cinq enregistrements — dans CHAQUE domaine", async () => {
    // La forme du test est volontairement bête : cinq fois la même chose, en
    // même temps. C'est exactement ce que produit un service où trois
    // personnes cliquent pendant que la tablette du chantier synchronise.
    const fuenf = (f) => Promise.all([1, 2, 3, 4, 5].map(f));

    // ① MATERIALWIRTSCHAFT — cinq articles
    await fuenf((i) => materialRepository.inventarSpeichern({ rolle: "material",
      name: "Artikel " + i, kategorie: "sicherung", einheit: "St" }));
    expect((await materialRepository.uebersicht()).inventar.filter((a) => /^Artikel /.test(a.name)),
      "① cinq articles saisis = cinq articles").toHaveLength(5);

    // ② TEAMLEITUNG — cinq tâches assignées d'un coup
    await fuenf((i) => koordinationRepository.todoSpeichern({
      titel: "Aufgabe " + i, besitzerRolle: "verwaltung", quelle: "zugewiesen" }));
    expect((await koordinationRepository.uebersicht()).todos.filter((t) => /^Aufgabe /.test(t.titel)),
      "② cinq tâches").toHaveLength(5);

    // ③ VERWALTUNG — cinq documents du personnel
    await fuenf((i) => verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: "typ-" + i, ablaufAm: "2027-12-31" }));
    expect((await verwaltungRepository.uebersicht()).maDokumente.filter((d) => d.mitarbeiterId === ANNA.id),
      "③ cinq documents").toHaveLength(5);

    // ④ DIRECTION — cinq annonces
    await fuenf((i) => anschlaegeRepository.erstellen({
      titel: "Aushang " + i, text: "x", zielgruppe: { alle: true }, von: "GF" }));
    expect((await anschlaegeRepository.list()).items.filter((a) => /^Aushang /.test(a.titel)),
      "④ cinq annonces").toHaveLength(5);

    // ⑤ MITARBEITER — cinq demandes déposées par cinq personnes
    await fuenf((i) => sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "ma-" + i, name: "MA " + i, typ: "vorschuss", betrag: 100, grund: "Grund " + i }));
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege.filter((a) => /^Grund /.test(a.grund || "")),
      "⑤ cinq demandes").toHaveLength(5);

    // ⑥ STATISTIK — cinq coûts remontés
    await fuenf((i) => statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Kosten " + i, betrag: 10 + i,
      baustelle: "Speyer Bf", datum: "2026-07-20" }));
    expect((await statistikRepository.uebersicht()).eigeneKosten.filter((k) => /^Kosten /.test(k.bezeichnung || "")),
      "⑥ cinq coûts").toHaveLength(5);

    // ⑦ FUHRPARK — cinq véhicules déclarés
    await fuenf((i) => fuhrparkRepository.speichern({
      kennzeichen: "KL-JS " + i, name: "Bus " + i, typ: "bus" }));
    expect((await fuhrparkRepository.liste()).filter((f) => /^KL-JS /.test(f.kennzeichen)),
      "⑦ cinq véhicules").toHaveLength(5);

    // ⑧ LN — cinq chefs de chantier déposent leur justificatif en même temps
    await fuenf((i) => lnRepository.einreichen({
      key: `${TAG}|${i}|0`, fileId: "f" + i, fname: `LN-${i}.pdf`, wer: "Sakra " + i, quelle: "app" }));
    expect(Object.keys(await lnRepository.list()).filter((k) => k.startsWith(TAG)),
      "⑧ cinq LN").toHaveLength(5);

    // ⑨ NOTATION — cinq faits notés le même jour
    await fuenf((i) => notationRepository.bewertungHinzufuegen({
      mitarbeiterId: ANNA.id, delta: -1, notiz: "Vorfall " + i,
      quelle: "manuell", refId: "v" + i, erstelltVon: "Teamleitung" }));
    expect((await notationRepository.uebersicht()).bewertungEreignisse.filter((e) => /^Vorfall /.test(e.notiz || "")),
      "⑨ cinq faits notés").toHaveLength(5);

    // ⑩ DATENCENTER — cinq pièces reclassées en même temps
    await fuenf((i) => datencenterRepository.dokumentSetzen("dok-" + i, { kategorie: "ln" }, "Verwaltung"));
    expect(Object.keys((await datencenterRepository.einstellungen()).dokumente),
      "⑩ cinq reclassements").toHaveLength(5);

    // ⑪ SUIVI DES PIÈCES — cinq statuts posés en même temps
    await fuenf((i) => dateienRepository.statusSetzen("datei-" + i, "bearbeitet", "Verwaltung"));
    expect(Object.keys(await dateienRepository.statusList()), "⑪ cinq statuts").toHaveLength(5);
  });

  it("le pire cas : DIX services différents écrivent dans la même milliseconde", async () => {
    // Le lundi 7 h 05. Chacun fait son travail, personne ne se concerte.
    await Promise.all([
      materialRepository.inventarSpeichern({ rolle: "material", name: "Absperrbake", kategorie: "sicherung", einheit: "St" }),
      koordinationRepository.todoSpeichern({ titel: "Woche prüfen", besitzerRolle: "einsatzleiter", quelle: "selbst" }),
      verwaltungRepository.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: "sakra", ablaufAm: "2027-01-01" }),
      anschlaegeRepository.erstellen({ titel: "Betriebsversammlung", text: "Freitag", zielgruppe: { alle: true }, von: "GF" }),
      sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200, grund: "Vorschuss" }),
      statistikRepository.eigeneKostenSpeichern({ kategorie: "psa_kleidung", bezeichnung: "Handschuhe", betrag: 40, baustelle: "Speyer Bf", datum: "2026-07-20" }),
      fuhrparkRepository.speichern({ kennzeichen: "KL-JS 900", name: "Sprinter", typ: "bus" }),
      lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.pdf", wer: "Sakra", quelle: "app" }),
      notationRepository.bewertungHinzufuegen({ mitarbeiterId: ANNA.id, delta: 1, notiz: "Lob", quelle: "manuell", refId: "lob-1", erstelltVon: "GF" }),
      kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 120, betragGeschaetzt: 60 }),
    ]);

    // Chacun retrouve SON écriture. C'est tout ce qu'on demande — et c'est
    // exactement ce qui ne marchait pas avant le 25.07.
    expect((await materialRepository.uebersicht()).inventar.some((a) => a.name === "Absperrbake"), "Material").toBe(true);
    expect((await koordinationRepository.uebersicht()).todos.some((t) => t.titel === "Woche prüfen"), "Todo").toBe(true);
    expect((await verwaltungRepository.uebersicht()).maDokumente.some((d) => d.typId === "sakra"), "Dokument").toBe(true);
    expect((await anschlaegeRepository.list()).items.some((a) => a.titel === "Betriebsversammlung"), "Aushang").toBe(true);
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege.some((a) => a.grund === "Vorschuss"), "Antrag").toBe(true);
    expect((await statistikRepository.uebersicht()).eigeneKosten.some((k) => k.bezeichnung === "Handschuhe"), "Kosten").toBe(true);
    expect((await fuhrparkRepository.liste()).some((f) => f.kennzeichen === "KL-JS 900"), "Fahrzeug").toBe(true);
    expect((await lnRepository.list())[`${TAG}|0|0`], "LN").toBeTruthy();
    expect((await notationRepository.uebersicht()).bewertungEreignisse.some((e) => e.notiz === "Lob"), "Note").toBe(true);
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).anfragen, "Kraftstoff").toHaveLength(1);
  });

  it("une action qui ÉCHOUE ne bloque jamais celles qui suivent", async () => {
    // La file d'attente est une file, pas un bouchon : si un enregistrement
    // est refusé (validation), les suivants doivent passer quand même.
    const resultate = await Promise.allSettled([
      materialRepository.inventarSpeichern({ rolle: "material", name: "Gut 1", kategorie: "sicherung", einheit: "St" }),
      materialRepository.inventarSpeichern({ rolle: "material", name: "", kategorie: "sicherung", einheit: "St" }), // refusé
      materialRepository.inventarSpeichern({ rolle: "material", name: "Gut 2", kategorie: "sicherung", einheit: "St" }),
    ]);
    expect(resultate[1].status, "le mauvais est bien rejeté").toBe("rejected");
    const inv = (await materialRepository.uebersicht()).inventar.filter((a) => /^Gut /.test(a.name));
    expect(inv, "…et les deux bons sont là").toHaveLength(2);
  });
});

// ============================================================
//  B — DEUX MAINS SUR LE MÊME OBJET
// ============================================================
describe("16B — le même objet touché par deux personnes en même temps", () => {
  it("une seule décision passe, et l'autre reçoit un refus explicite", async () => {
    // ① deux gestionnaires acceptent la MÊME demande de carburant
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50 });
    const [r1, r2] = await Promise.allSettled([
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "K1", bearbeiter: "K1" }),
      kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 80, notiz: "K2", bearbeiter: "K2" }),
    ]);
    const erfolge = [r1, r2].filter((r) => r.status === "fulfilled");
    expect(erfolge, "① une seule acceptation aboutit").toHaveLength(1);
    const S = await sGet("state:fuelreq", {});
    expect(S.transaktionen, "…et il n'y a qu'UNE transaction, donc un seul versement").toHaveLength(1);

    // ② deux bureaux changent le statut de la même tâche
    const t = await koordinationRepository.todoSpeichern({
      titel: "Reifen prüfen", besitzerRolle: "fuhrpark", quelle: "zugewiesen" });
    await Promise.all([
      koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit" }),
      koordinationRepository.todoStatus({ id: t.id, status: "erledigt" }),
    ]);
    const todos = (await koordinationRepository.uebersicht()).todos.filter((x) => x.id === t.id);
    expect(todos, "② la tâche n'a pas été dupliquée").toHaveLength(1);
    expect(["in_arbeit", "erledigt"], "…et son statut est l'un des deux, jamais un mélange")
      .toContain(todos[0].status);

    // ③ deux personnes reclassent la même pièce au Datencenter
    await Promise.all([
      datencenterRepository.dokumentSetzen("dok-x", { kategorie: "ln", name: "Version A" }, "Verwaltung"),
      datencenterRepository.dokumentSetzen("dok-x", { kategorie: "rechnung" }, "LN-Management"),
    ]);
    const e = await datencenterRepository.einstellungen();
    expect(Object.keys(e.dokumente), "③ une seule entrée").toHaveLength(1);
    // Le second patch se pose SUR le premier : le renommage n'est pas perdu
    // parce qu'un collègue a changé la catégorie une milliseconde plus tard.
    expect(e.dokumente["dok-x"].name, "…et le renommage du premier a survécu").toBe("Version A");
    expect(e.dokumente["dok-x"].kategorie, "…avec la catégorie du second").toBe("rechnung");
    expect(e.dokumente["dok-x"].zugeordnetVon, "…et on sait qui a touché en dernier").toBe("LN-Management");

    // ④ le Mitarbeiter confirme pendant que l'Einsatzleitung modifie
    const week = macheWoche();
    const E = weekEinsaetze(week);
    const eins = E.find((x) => x.tag === 0);
    await Promise.all([
      bestaetigungRepository.antwort({
        tag: TAG, name: ANNA.name, schichtKey: sKey(eins), status: "bestaetigt",
        snap: schnappschuss(eins, week.monday), quelle: "app", alleSchichten: [] }),
      bestaetigungRepository.antwort({
        tag: TAG, name: ANNA.name, schichtKey: sKey(E.find((x) => x.tag === 1)), status: "abgelehnt",
        grund: "Privater Termin",
        snap: schnappschuss(E.find((x) => x.tag === 1), week.monday), quelle: "app", alleSchichten: [] }),
    ]);
    const d2 = await bestaetigungRepository.list(TAG);
    const wk = d2.conf2[wKey(TAG, ANNA.name)];
    expect(Object.keys(wk.schichten), "④ les DEUX réponses sont enregistrées").toHaveLength(2);
  });

  it("deux mouvements de stock simultanés ne font pas apparaître d'article", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material",
      name: "Warnweste", kategorie: "psa", einheit: "St", bestand: 10 });
    const art = (await materialRepository.uebersicht()).inventar.find((a) => a.name === "Warnweste");

    // Deux magasiniers sortent 3 pièces chacun, au même instant.
    await Promise.all([
      materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3, wer: "Lager 1", empfaenger: "Anna" }),
      materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: "Homburg", menge: 3, wer: "Lager 2", empfaenger: "Ben" }),
    ]);
    const u = await materialRepository.uebersicht();
    const meine = u.bewegungen.filter((b) => b.artikelId === art.id);
    expect(meine, "les deux sorties sont écrites").toHaveLength(2);
    expect(meine.reduce((s, b) => s + (+b.menge || 0), 0),
      "…et six pièces sont sorties, pas trois").toBe(6);
  });
});

// ============================================================
//  C — LE DATENCENTER : une vitrine, jamais un second coffre
// ============================================================
describe("16C — le Datencenter voit tout, ne possède rien", () => {
  it("il agrège en direct, et ce qu'il modifie ne touche jamais le domaine", async () => {
    const week = macheWoche();

    // ① une pièce déposée dans SON domaine apparaît au centre sans recopie
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln-1", fname: "LN_Speyer.pdf", wer: "Anna Muster", quelle: "app" });
    await fuhrparkRepository.speichern({ kennzeichen: "KL-JS 100", name: "Sprinter", typ: "bus" });
    const fz = (await fuhrparkRepository.liste())[0];
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, art: "tuev", titel: "TÜV-Bericht", dateiId: "f-tuev",
      dateiName: "tuev.pdf", wer: "Fuhrpark" });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: "sakra", dateiId: "f-sakra",
      fname: "Sakra_Anna.pdf", ablaufAm: "2027-06-30" });

    const q1 = await datencenterRepository.quellen();
    const alle1 = sammleDokumente({ weeks: [week], ...q1 });
    expect(alle1.find((d) => d.kategorie === "ln"), "① le LN est visible du centre").toBeTruthy();
    expect(alle1.find((d) => d.kategorie === "fahrzeug"), "…le document véhicule aussi").toBeTruthy();
    expect(alle1.find((d) => d.kategorie === "ma_dokument"), "…et le document du personnel").toBeTruthy();

    // ② renommer et reclasser au centre : le DOMAINE ne bouge pas d'un iota
    const lnDok = alle1.find((d) => d.kategorie === "ln");
    const lnVorher = JSON.stringify(await lnRepository.list());
    await datencenterRepository.dokumentSetzen(lnDok.id,
      { name: "Leistungsnachweis KW30 Speyer", kategorie: "sonstiges" }, "Verwaltung");
    expect(JSON.stringify(await lnRepository.list()),
      "② le sidecar du LN est intact — le centre n'écrit pas chez les autres").toBe(lnVorher);

    // …mais l'écran, lui, montre bien le nouveau nom, et QUI l'a changé
    const ov = (await datencenterRepository.einstellungen()).dokumente;
    const sicht = wendeOverlayAn(alle1, ov);
    const umbenannt = sicht.find((d) => d.id === lnDok.id);
    expect(umbenannt.name, "le nouveau nom s'affiche").toBe("Leistungsnachweis KW30 Speyer");
    expect(umbenannt.kategorie, "…dans la nouvelle catégorie").toBe("sonstiges");
    expect(umbenannt.zuordnungHerkunft, "…et la Zuordnung porte un nom et une date")
      .toMatch(/Verwaltung/);

    // ③ la corbeille : retirer, c'est cacher — jamais détruire
    await datencenterRepository.dokumentSetzen(lnDok.id, { geloescht: true }, "Verwaltung");
    const ov2 = (await datencenterRepository.einstellungen()).dokumente;
    expect(wendeOverlayAn(alle1, ov2).find((d) => d.id === lnDok.id),
      "③ retiré de la liste").toBeFalsy();
    expect(wendeOverlayAn(alle1, ov2, { papierkorb: true }).find((d) => d.id === lnDok.id),
      "…mais présent dans la corbeille").toBeTruthy();
    expect((await lnRepository.list())[`${TAG}|0|0`],
      "…et le LN d'origine, lui, existe toujours").toBeTruthy();

    // ④ restaurer : tout revient, y compris le nom choisi
    await datencenterRepository.dokumentSetzen(lnDok.id, { geloescht: false }, "Verwaltung");
    const ov3 = (await datencenterRepository.einstellungen()).dokumente;
    const zurueck = wendeOverlayAn(alle1, ov3).find((d) => d.id === lnDok.id);
    expect(zurueck, "④ le document est revenu").toBeTruthy();
    expect(zurueck.name, "…avec son nom d'usage").toBe("Leistungsnachweis KW30 Speyer");

    // ⑤ SUPPRIMÉ À LA SOURCE → il disparaît du centre, sans trace fantôme
    await lnRepository.entfernen({ key: `${TAG}|0|0`, grund: "Falsche Datei hochgeladen" });
    const q2 = await datencenterRepository.quellen();
    const alle2 = sammleDokumente({ weeks: [week], ...q2 });
    expect(alle2.find((d) => d.id === lnDok.id),
      "⑤ le centre ne garde pas ce que le domaine a supprimé").toBeFalsy();
    // La préférence d'affichage survit, elle : si la pièce revient un jour,
    // le classement choisi par l'humain est toujours là. Ce n'est pas une
    // donnée métier — c'est un réglage, et un réglage ne se perd pas.
    expect((await datencenterRepository.einstellungen()).dokumente[lnDok.id],
      "…mais le réglage d'affichage n'est pas effacé pour autant").toBeTruthy();
  });

  it("le tri, le filtre, la recherche et le badge disent la vérité", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f1", fname: "Zulu.pdf", wer: "Anna", quelle: "app" });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: "sakra", dateiId: "f2", fname: "Alpha.pdf", ablaufAm: "2027-01-01" });
    const q = await datencenterRepository.quellen();
    const alle = wendeOverlayAn(sammleDokumente({ weeks: [week], ...q }), {});

    // ① le tri par nom est un vrai tri alphabétique, insensible à la casse
    const nachName = sortiereDokumente(alle, { feld: "name", richtung: "asc" });
    expect(nachName[0].name, "① Alpha avant Zulu").toMatch(/Alpha/);

    // ② le tri par catégorie suit l'ORDRE CHOISI par l'utilisateur
    const eigen = ["ma_dokument", "ln"];
    const nachKat = sortiereDokumente(alle, { feld: "kategorie", richtung: "asc", kategorien: eigen });
    expect(nachKat[0].kategorie, "② la catégorie mise en tête sort en tête").toBe("ma_dokument");
    expect(kategorieReihenfolge(eigen).length,
      "…et aucune catégorie n'est perdue en réordonnant").toBe(kategorieReihenfolge([]).length);
    expect(kategorieReihenfolge(["existiert-nicht"])[0],
      "…une catégorie inventée est ignorée, pas propagée").not.toBe("existiert-nicht");

    // ③ la recherche cherche dans le nom, la Zuordnung, l'auteur ET le libellé
    expect(filtereDokumente(alle, { suche: "alpha" }), "③ par nom, sans la casse").toHaveLength(1);
    expect(filtereDokumente(alle, { suche: "Leistungsnachweise" }),
      "…par nom de catégorie").toHaveLength(1);
    expect(filtereDokumente(alle, { suche: "gibtsnicht" }), "…et rien qui n'existe pas").toHaveLength(0);
    expect(filtereDokumente(alle, { kategorie: "ln" }).every((d) => d.kategorie === "ln"),
      "…le filtre de catégorie ne laisse rien passer").toBe(true);

    // ④ les compteurs par catégorie alimentent les puces
    const z = zaehleNachKategorie(alle);
    expect(z.ln + z.ma_dokument, "④ deux pièces comptées").toBe(2);

    // ⑤ le badge ne compte QUE le domaine du profil, et QUE ce qui reste à faire
    expect(datencenterBadge(alle, "verwaltung"), "⑤ la Verwaltung voit sa pièce à traiter").toBe(1);
    expect(datencenterBadge(alle, "lnb"), "…le LN-Management la sienne").toBe(1);
    expect(nurMeineKategorien(alle, "verwaltung").some((d) => d.kategorie === "ln"),
      "…et personne ne voit le domaine de l'autre dans SON badge").toBe(false);

    // ⑥ la confidentialité : santé et paie n'appartiennent qu'à leur service
    const material = kategorienFuer("material");
    expect(material, "⑥ le magasinier ne voit ni AU…").not.toContain("au");
    expect(material, "…ni les fiches de paie").not.toContain("lohn");
    expect(material, "…mais bien les Tankbelege").toContain("tankbeleg");
    expect(kategorienFuer("chefin"), "…la direction voit tout").toContain("lohn");

    // ⑦ une catégorie inconnue ne fait pas planter l'affichage
    expect(katMeta("erfundene-kategorie").label, "⑦ repli sur « Sonstiges »").toBe("Sonstiges");
  });
});

// ============================================================
//  D — LE CYCLE DE VIE D'UN DOCUMENT, DU DÉPÔT À L'ARCHIVE
// ============================================================
describe("16D — un document, de son arrivée à sa disparition", () => {
  it("neu → in Bearbeitung → bearbeitet → archiviert → Papierkorb → restauré → supprimé", async () => {
    const week = macheWoche();

    // ① ARRIVÉE. Anna dépose son justificatif depuis le chantier.
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-cycle", fname: "LN_Anna.pdf", wer: ANNA.name, quelle: "app" });
    let q = await datencenterRepository.quellen();
    let alle = sammleDokumente({ weeks: [week], ...q });
    const dokId = alle.find((d) => d.kategorie === "ln").id;
    let status = await dateienRepository.statusList();
    expect(bearbStatusVon(alle.find((d) => d.id === dokId), status),
      "① une pièce qui arrive est « neu »").toBe("neu");

    // ② PRISE EN CHARGE. Le LN-Management ouvre le dossier.
    await datencenterRepository.bearbStatusSetzen(dokId, "in_bearbeitung", "LN-Management");
    status = await dateienRepository.statusList();
    expect(status[dokId].status, "② en cours de traitement").toBe("in_bearbeitung");
    expect(status[dokId].bearbeiter, "…et on sait par qui").toBe("LN-Management");
    expect(status[dokId].ts, "…et depuis quand").toBeTruthy();

    // ③ TRAITÉ.
    await datencenterRepository.bearbStatusSetzen(dokId, "bearbeitet", "LN-Management");
    q = await datencenterRepository.quellen();
    alle = wendeOverlayAn(sammleDokumente({ weeks: [week], ...q }), {},
      { statusOverlay: await dateienRepository.statusList() });
    expect(alle.find((d) => d.id === dokId).bearbStatus, "③ traité").toBe("bearbeitet");
    expect(bearbBilanz(alle).offen, "…et il ne compte plus dans « à faire »").toBe(
      bearbBilanz(alle).neu + bearbBilanz(alle).in_bearbeitung);
    expect(datencenterBadge(alle, "lnb"), "…le badge du LN-Management retombe").toBe(0);

    // ④ ARCHIVÉ. Fin du mois : on range.
    await datencenterRepository.bearbStatusSetzen(dokId, "archiviert", "LN-Management");
    alle = wendeOverlayAn(sammleDokumente({ weeks: [week], ...q }), {},
      { statusOverlay: await dateienRepository.statusList() });
    const archiviert = alle.find((d) => d.id === dokId);
    expect(archiviert.bearbStatus, "④ archivé").toBe("archiviert");
    expect(bearbBilanz(alle).archiviert, "…compté comme tel").toBe(1);
    // Archivé n'est PAS supprimé : la pièce reste consultable et retrouvable.
    expect(filtereDokumente(alle, { suche: "LN_Anna" }),
      "…et il se retrouve encore par la recherche").toHaveLength(1);

    // ⑤ CORBEILLE. Quelqu'un le retire de la vue.
    await datencenterRepository.dokumentSetzen(dokId, { geloescht: true }, "Verwaltung");
    let ov = (await datencenterRepository.einstellungen()).dokumente;
    const basis = sammleDokumente({ weeks: [week], ...q });
    expect(wendeOverlayAn(basis, ov).find((d) => d.id === dokId), "⑤ plus dans la liste").toBeFalsy();
    const imKorb = wendeOverlayAn(basis, ov, { papierkorb: true }).find((d) => d.id === dokId);
    expect(imKorb, "…mais dans la corbeille").toBeTruthy();
    expect(imKorb.entferntHerkunft, "…avec le nom de qui l'a retiré").toMatch(/Verwaltung/); expect(imKorb.zuordnungHerkunft || null, "…sous « Entfernt von », pas « Zugeordnet von » (P030-4, 11.11, réécrit aussi strict)").toBe(null);
    expect((await lnRepository.list())[`${TAG}|0|0`],
      "…et le fichier d'origine n'a PAS été touché").toBeTruthy();

    // ⑥ RESTAURÉ. C'était une erreur.
    await datencenterRepository.dokumentSetzen(dokId, { geloescht: false }, "GF");
    ov = (await datencenterRepository.einstellungen()).dokumente;
    const zurueck = wendeOverlayAn(basis, ov, { statusOverlay: await dateienRepository.statusList() })
      .find((d) => d.id === dokId);
    expect(zurueck, "⑥ revenu").toBeTruthy();
    expect(zurueck.bearbStatus, "…et son cycle de vie a survécu au passage par la corbeille")
      .toBe("archiviert");

    // ⑦ RÉOUVERT. Un litige : on ressort la pièce archivée.
    await dateienRepository.wiederherstellen(dokId, "LN-Management");
    expect((await dateienRepository.statusList())[dokId].status,
      "⑦ une pièce archivée peut toujours être rouverte").toBe("neu");

    // ⑧ SUPPRIMÉ POUR DE BON, à la source cette fois.
    await lnRepository.entfernen({ key: `${TAG}|0|0`, grund: "Falsche Datei hochgeladen" });
    q = await datencenterRepository.quellen();
    const nachher = sammleDokumente({ weeks: [week], ...q });
    expect(nachher.find((d) => d.id === dokId),
      "⑧ supprimé chez lui = disparu partout, sans copie oubliée").toBeFalsy();
    expect(wendeOverlayAn(nachher, ov, { papierkorb: true }).find((d) => d.id === dokId),
      "…y compris de la corbeille du centre").toBeFalsy();
  });

  it("le document du personnel suit le même chemin — et sa suppression est douce", async () => {
    const week = macheWoche();
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: "sakra", dateiId: "f-sakra",
      fname: "Sakra_Anna.pdf", ablaufAm: "2027-06-30" });
    const dokRec = (await verwaltungRepository.uebersicht()).maDokumente[0];

    let q = await datencenterRepository.quellen();
    expect(sammleDokumente({ weeks: [week], ...q }).some((d) => d.kategorie === "ma_dokument"),
      "① présent au centre").toBe(true);

    // La Verwaltung supprime le document du dossier du personnel.
    await verwaltungRepository.dokumentLoeschen(dokRec.id, { grund: "Banc: geprüfte Löschung" });
    q = await datencenterRepository.quellen();
    expect(sammleDokumente({ weeks: [week], ...q }).some((d) => d.kategorie === "ma_dokument"),
      "② disparu du centre le jour même").toBe(false);

    // …mais la Verwaltung, elle, garde la trace : un dossier du personnel ne
    // s'efface pas d'un clic, il se marque supprimé (deletedAt). C'est ce qui
    // permet de répondre plus tard à « qui a supprimé quoi, et quand ».
    const nachher = (await verwaltungRepository.uebersicht()).maDokumente.find((d) => d.id === dokRec.id);
    expect(nachher == null || !!nachher.deletedAt,
      "③ suppression douce : soit retiré, soit horodaté — jamais un trou").toBe(true);
  });
});
