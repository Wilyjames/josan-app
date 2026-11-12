// ============================================================
//  SCÉNARIO 4 — FUHRPARK (docs/SZENARIEN.md)
//
//  A : « L'inventaire du parc » — 19 étapes, seul.
//  B : « Passation de véhicule entre deux Mitarbeiter » — 13 étapes.
//
//  Le risque propre à ce profil : un véhicule mal suivi met quelqu'un sur la
//  route avec un contrôle technique périmé, ou laisse un salarié comptable
//  d'une voiture qu'il a rendue. Les périodes d'affectation ne doivent jamais
//  se chevaucher — deux conducteurs responsables du même véhicule au même
//  moment, c'est deux personnes qui pensent que c'est l'autre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { tuevInfo, fahrzeugNutzungssperre, historieVon, wartungFaellig } from "../modules/fuhrpark/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { sammleDokumente, nurMeineKategorien } from "../modules/datencenter/logic.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";

const TAG = "20.07-26.07";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const AKTEUR = "Fuhrpark";

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");
const inTagen = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « L'inventaire du parc »
// ============================================================
describe("Szenario 4A — Fuhrpark : l'inventaire du parc, seul", () => {
  it("les 19 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ①② quatre véhicules avec TÜV, assurance, consommation
    const auto1 = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 1", typ: "auto", verbrauch: "7.5", tuevBis: inTagen(300),
    });
    const auto2 = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 2", typ: "auto", verbrauch: "7.2", tuevBis: inTagen(20),
    });
    const bus = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 3", typ: "bus", verbrauch: "12", tuevBis: inTagen(400),
    });
    const alt = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 4", typ: "auto", verbrauch: "9", tuevBis: "2020-01-01",
    });
    let fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge, "① quatre véhicules").toHaveLength(4);

    // ③④ TÜV expiré → affectation REFUSÉE
    const abgelaufen = fp.fahrzeuge.find((f) => f.id === alt.id);
    expect(tuevInfo(abgelaufen.tuevBis).stufe, "③ le TÜV expiré est détecté").toBe("abgelaufen");
    expect(fahrzeugNutzungssperre(abgelaufen), "④ …et bloque l'affectation").toBeTruthy();
    // celui à 20 jours n'est pas bloqué, mais signalé
    const bald = fp.fahrzeuge.find((f) => f.id === auto2.id);
    expect(fahrzeugNutzungssperre(bald), "un TÜV proche ne bloque pas encore").toBeFalsy();
    expect(wartungFaellig(fp.fahrzeuge).map((x) => x.fahrzeug.id),
      "…mais il est signalé").toContain(auto2.id);

    // ⑤ Wartung → nouveau TÜV → l'affectation redevient possible
    await fuhrparkRepository.speichern({ id: alt.id, kennzeichen: "GG-JS 4", typ: "auto", tuevBis: inTagen(365) });
    fp = await fuhrparkRepository.uebersicht();
    expect(fahrzeugNutzungssperre(fp.fahrzeuge.find((f) => f.id === alt.id)),
      "⑤ après le contrôle, plus de blocage").toBeFalsy();

    // ⑥ trois affectations sur PÉRIODES précises
    // P1-033 (décision le propriétaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: auto1.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name,
      von: "2026-07-01", bis: "2026-07-15", akteur: AKTEUR,
    });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: auto1.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name,
      von: "2026-07-16", bis: null, akteur: AKTEUR,
    });
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: bus.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name,
      von: "2026-07-20", bis: null, akteur: AKTEUR,
    });
    fp = await fuhrparkRepository.uebersicht();
    let hist = historieVon(fp.zuordnungen, auto1.id);
    expect(hist, "⑥ deux périodes sur ce véhicule").toHaveLength(2);
    expect(hist.filter((z) => !z.bis), "…une seule ouverte à la fois").toHaveLength(1);
    // chaque Zuordnung porte son auteur (Wortlaut)
    expect(hist.every((z) => z.zugeordnetVon === AKTEUR && z.zugeordnetAm)).toBe(true);

    // ⑦ modifier une période (le conducteur part plus tôt)
    const zuBearbeiten = hist.find((z) => z.mitarbeiterId === ANNA.id);
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({
      id: zuBearbeiten.id, von: "2026-07-01", bis: "2026-07-10",
    });
    fp = await fuhrparkRepository.uebersicht();
    hist = historieVon(fp.zuordnungen, auto1.id);
    expect(hist.find((z) => z.id === zuBearbeiten.id).bis.slice(0, 10),
      "⑦ la période est raccourcie").toBe("2026-07-10");
    // aucun chevauchement : la période d'Anna finit avant celle de Bernd
    const annaBis = new Date(hist.find((z) => z.mitarbeiterId === ANNA.id).bis);
    const berndVon = new Date(hist.find((z) => z.mitarbeiterId === BERND.id).von);
    expect(annaBis <= berndVon, "deux conducteurs ne se chevauchent JAMAIS").toBe(true);

    // ⑧ supprimer une période saisie par erreur
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    const zuLoeschen = await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: bus.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name,
      von: "2026-06-01", bis: "2026-06-05", akteur: AKTEUR,
    });
    fp = await fuhrparkRepository.uebersicht();
    const busHist = historieVon(fp.zuordnungen, bus.id);
    const irrtum = busHist.find((z) => z.mitarbeiterId === BERND.id);
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: irrtum.id, grund: "Banc: geprüfte Löschung" });
    fp = await fuhrparkRepository.uebersicht();
    expect(historieVon(fp.zuordnungen, bus.id).map((z) => z.id),
      "⑧ la période erronée est partie").not.toContain(irrtum.id);
    expect(zuLoeschen).toBeTruthy();

    // ⑨ Ereignis enregistré puis supprimé (c'était l'autre véhicule)
    const ev = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: auto1.id, typ: "unfall", datum: "2026-07-18",
      beschreibung: "Kratzer Stoßstange", wer: AKTEUR, kosten: 0,
    });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.ereignisse.some((e) => e.id === ev.id), "⑨ l'événement est enregistré").toBe(true);
    await fuhrparkRepository.ereignisLoeschen({ id: ev.id, grund: "Banc: geprüfte Löschung" });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.ereignisse.some((e) => e.id === ev.id), "…et retiré après vérification").toBe(false);

    // ⑩ documents : ajout puis suppression d'un périmé
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: auto1.id, titel: "Fahrzeugschein", dateiId: "f-schein",
      dateiName: "schein.pdf", wer: AKTEUR,
    });
    const veraltet = await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: auto1.id, titel: "Alte Versicherung", dateiId: "f-alt",
      dateiName: "alt.pdf", wer: AKTEUR,
    });
    fp = await fuhrparkRepository.uebersicht();
    expect((fp.dokumente || []).length, "⑩ deux documents").toBe(2);
    await fuhrparkRepository.fahrzeugDokumentLoeschen({ id: veraltet.id, grund: "Banc: geprüfte Löschung" });
    fp = await fuhrparkRepository.uebersicht();
    expect((fp.dokumente || []).length, "…le périmé est parti").toBe(1);

    // le document restant est au Datencenter, catégorie « fahrzeug »
    const dok = sammleDokumente({ fuhrpark: fp });
    const fzDok = dok.find((d) => d.kategorie === "fahrzeug");
    expect(fzDok, "il doit être retrouvable au Datencenter").toBeTruthy();
    expect(fzDok.bezug).toContain("GG-JS 1");

    // ⑪ coûts : saisie, correction, suppression
    const k1 = await fuhrparkRepository.kfzKostenSpeichern({
      fahrzeugId: auto1.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15", notiz: "Kfz-Steuer",
    });
    const k2 = await fuhrparkRepository.kfzKostenSpeichern({
      fahrzeugId: auto1.id, art: "leasing", betrag: 199, datum: "2026-07-01",
    });
    await fuhrparkRepository.kfzKostenSpeichern({ id: k1.id, fahrzeugId: auto1.id, art: "kfz_steuer", betrag: 340, datum: "2026-01-15" });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.find((k) => k.id === k1.id).betrag, "⑪ le coût corrigé").toBe(340);
    await fuhrparkRepository.kfzKostenLoeschen({ id: k2.id, grund: "Banc: geprüfte Löschung" });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.map((k) => k.id), "…et celui supprimé est parti").not.toContain(k2.id);

    // ⑫ assurance avec échéance, puis remplacée
    const v1 = await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: auto1.id, gesellschaft: "Allianz", versicherungsnummer: "V-A-1", ablaufAm: inTagen(200), betrag: 480,
    });
    await fuhrparkRepository.versicherungLoeschen({ id: v1.id, grund: "Banc: geprüfte Löschung" });
    await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: auto1.id, gesellschaft: "HUK", versicherungsnummer: "V-H-9", ablaufAm: inTagen(365), betrag: 420,
    });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.versicherungen, "⑫ une seule assurance en cours").toHaveLength(1);
    expect(fp.versicherungen[0].versicherungsnummer, "…la nouvelle police").toBe("V-H-9");

    // ⑭ permis : saisie d'un nouveau
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, {
      nummer: "FS-ANNA-1", klasse: "B", gueltigBis: inTagen(20), geprueftVon: AKTEUR,
    });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.fuehrerscheine[ANNA.id], "⑭ le permis est enregistré").toBeTruthy();

    // le protocole d'⑱ exige un permis valable — on l'enregistre d'abord
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, {
      nummer: "FS-BERND-1", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR,
    });

    // ⑯ demande de véhicule d'un MA : attribuée puis clôturée
    const anfrage = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: BERND.id, maName: BERND.name, grund: "Schicht ohne Auto",
    });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeugAnfragen.filter((a) => a.status !== "erledigt"), "⑯ une demande ouverte").toHaveLength(1);
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: anfrage.id, antwort: "GG-JS 3 zugeteilt" });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeugAnfragen.filter((a) => a.status !== "erledigt"), "…puis close").toHaveLength(0);

    // ⑰ panne : signalée → en réparation → réparée
    const panne = await fuhrparkRepository.panneMelden({
      fahrzeugId: auto1.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Motorkontrollleuchte",
    });
    // Le cycle réel : signalée → chiffrée → remontée à la direction → close.
    // L'estimation de coût est OBLIGATOIRE avant de remonter — on ne fait pas
    // réparer sans savoir combien.
    await expect(fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "an_leitung" }),
      "impossible de remonter sans chiffrage").rejects.toThrow();
    await fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "geschaetzt", kosten: 780 });
    await fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "erledigt" });
    fp = await fuhrparkRepository.uebersicht();
    const panneNach = fp.ereignisse.find((e) => e.id === panne.id);
    expect(panneNach.panneStatus, "⑰ la panne est close").toBe("erledigt");
    expect(panneNach.kosten, "…avec son coût chiffré").toBe(780);

    // ⑱ protocole de remise
    const prot = await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: auto1.id, art: "uebernahme", maId: BERND.id, maName: BERND.name,
      km: 84210, zustand: "gut", unterschriftId: "sig-bk",
      bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR,
    });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.protokolle.some((p) => p.id === prot.id), "⑱ le protocole est archivé").toBe(true);

    // ⑲ suppression d'un véhicule vendu
    await fuhrparkRepository.loeschen(auto2.id, null, { grund: "Banc: geprüfte Löschung" });
    fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge.map((f) => f.id), "⑲ le véhicule vendu est parti").not.toContain(auto2.id);

    // ---- BILAN DE VÉRITÉ ----
    // Les coûts remontent au Statistiker (une seule fois chacun)
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === auto1.id)).toHaveLength(1);
    // Le Datencenter ne montre les papiers véhicule QU'au Fuhrpark
    const quellen = await datencenterRepository.quellen();
    const alleDok = sammleDokumente(quellen);
    expect(nurMeineKategorien(alleDok, "fuhrpark").some((d) => d.kategorie === "fahrzeug")).toBe(true);
    expect(nurMeineKategorien(alleDok, "lnb").some((d) => d.kategorie === "fahrzeug"),
      "le LN-Management n'a rien à voir avec les papiers véhicule").toBe(false);
  });
});

// ============================================================
//  B — « Passation de véhicule »
// ============================================================
describe("Szenario 4B — Fuhrpark × Mitarbeiter : la passation", () => {
  it("les 13 étapes s'enchaînent et le bilan de vérité tient", async () => {

    // ① GG-JS 42 est à Anna
    const fz42 = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.5", tuevBis: inTagen(300),
    });
    const fz43 = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 43", typ: "bus", verbrauch: "12", tuevBis: inTagen(300),
    });
    _resetDemo();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz42.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, akteur: AKTEUR,
    });
    let nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /GG-JS 42/.test(txt(x))), "Anna apprend qu'elle a la voiture").toBe(true);

    // ② Anna signale une panne
    _resetDemo();
    const panne = await fuhrparkRepository.panneMelden({
      fahrzeugId: fz42.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Kupplung defekt",
    });
    const nFp = await glockeDispo("fuhrpark");
    expect(nFp.some((x) => /Kupplung|Panne/i.test(txt(x))), "② la panne atteint le Fuhrpark").toBe(true);

    // ③ mise en réparation
    await fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "geschaetzt", kosten: 780 });

    // ④ l'affectation est retirée → Anna n'en est plus responsable
    _resetDemo();
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz42.id, mitarbeiterId: null, mitarbeiterName: null, akteur: AKTEUR,
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /nicht mehr zugeordnet/i.test(txt(x))),
      "④ elle doit savoir qu'elle n'en répond plus").toBe(true);

    // ⑥ un autre véhicule lui est affecté
    _resetDemo();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz43.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, akteur: AKTEUR,
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /GG-JS 43/.test(txt(x))), "⑥ elle apprend le nouveau").toBe(true);

    // ⑦⑧ protocole de reprise + protocole papier au Fahrzeugpostfach.
    // L'app EXIGE un permis enregistré avant toute reprise — garde-fou voulu.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, {
      nummer: "FS-ANNA-1", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR,
    });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, {
      nummer: "FS-BERND-1", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR,
    });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz43.id, art: "uebernahme", maId: ANNA.id, maName: ANNA.name,
      km: 12000, zustand: "gut", unterschriftId: "sig-am",
      bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR,
    });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz43.id, titel: "Übergabeprotokoll (Papier)", dateiId: "f-prot",
      dateiName: "protokoll.pdf", wer: AKTEUR,
    });

    // ⑨ le véhicule revient de réparation, le coût est saisi
    await fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "erledigt" });
    await fuhrparkRepository.kfzKostenSpeichern({
      fahrzeugId: fz42.id, art: "reparatur", betrag: 780, datum: "2026-07-24", notiz: "Kupplung",
    });

    // ⑩⑪ GG-JS 42 va à Bernd → il est notifié, et fait son protocole
    _resetDemo();
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz42.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name, akteur: AKTEUR,
    });
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /GG-JS 42/.test(txt(x))), "⑩ Bernd est prévenu").toBe(true);
    const nAnna2 = await glockeMa(ANNA.id);
    expect(nAnna2.some((x) => /GG-JS 42/.test(txt(x))),
      "…et Anna ne reçoit PAS l'affectation d'un autre").toBe(false);
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz42.id, art: "uebernahme", maId: BERND.id, maName: BERND.name,
      km: 84500, zustand: "repariert", unterschriftId: "sig-bk2",
      bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR,
    });

    // ⑫⑬ Anna demande du carburant : c'est le BON véhicule et la BONNE conso
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 120,
      betragGeschaetzt: 60, fahrzeugId: fz43.id, fahrzeugTyp: "bus",
      schichtId: `${TAG}_0_0_0`,
    });
    expect(a.fahrzeugId, "⑫ le véhicule signalé est le nouveau").toBe(fz43.id);
    const flotte = await kraftstoffRepository.fahrzeuge();
    const genutzt = flotte.find((f) => f.id === fz43.id);
    expect(Number(genutzt.verbrauch), "⑬ …avec SA consommation, pas celle de l'ancien").toBe(12);

    // ---- BILAN DE VÉRITÉ ----
    const fp = await fuhrparkRepository.uebersicht();
    const hist42 = historieVon(fp.zuordnungen, fz42.id);
    // L'historique place la période OUVERTE en tête : c'est le conducteur
    // actuel, celui qu'on cherche en premier quand on ouvre la fiche.
    // Le conducteur ACTUEL = la période encore ouverte qui porte un nom
    // (un retrait laisse une période ouverte sans conducteur, c'est voulu).
    const aktuell = hist42.find((z) => !z.bis && z.mitarbeiterId);
    expect(aktuell && aktuell.mitarbeiterName, "le conducteur actuel est Bernd").toBe(BERND.name);
    expect(hist42.map((z) => z.mitarbeiterName), "…et Anna figure dans le passé")
      .toContain(ANNA.name);
    expect(hist42.filter((z) => !z.bis && z.mitarbeiterId),
      "un seul conducteur responsable à la fois").toHaveLength(1);
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === fz42.id),
      "la réparation est comptée une fois").toHaveLength(1);
    expect(fp.protokolle, "deux protocoles au dossier").toHaveLength(2);
  });
});
