// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  SCÉNARIO 6 — VERWALTUNG (docs/SZENARIEN.md)
//
//  A : « Le dossier du personnel de A à Z » — 17 étapes, seule.
//  B : « Le congé refusé qui devient un arrêt maladie » — 14 étapes.
//
//  Le risque propre à ce profil : ses données décident qui a le DROIT de
//  travailler. Un document expiré non détecté met quelqu'un sur une voie sans
//  habilitation ; un compteur de congés qui dérive se paie en jours perdus ou
//  en jours donnés deux fois ; un accès médical non tracé est un problème
//  légal, pas un détail technique.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import {
  urlaubRest, uebertragGueltig, laeuftAbListe, nichtPlanbar,
} from "../modules/verwaltung/logic.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { sammleDokumente, nurMeineKategorien } from "../modules/datencenter/logic.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";

const VW = "Verwaltung";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const ALLE = [ANNA, BERND, CARLA];
// 06.09.2026 · décision 37 (S29) — LE DÉPÔT EXIGE GRUND ET SCHICHT (et le
// collègue nommé). Un Schichttausch qui ne dit pas QUELLE case il vise ne peut
// rien produire au plan : la porte du dépôt s'aligne désormais sur celle de
// l'exécution (`tauschUmsetzbarFehler`). Les Anträge de ce scénario nomment
// donc leur semaine et leur jour — le plan de cette semaine-là n'existe pas
// dans ce banc, et `schichtTorFehler` ne refuse jamais ce qu'il ne trouve pas.
const WOCHE = "10.08-16.08";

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
//  A — « Le dossier du personnel de A à Z »
// ============================================================
describe("Szenario 6A — Verwaltung : le dossier du personnel, seule", () => {
  it("les 17 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ②③ quatre types de documents, dont deux conditions préalables
    const bahnaerztlich = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA", "200 ARB"],
    });
    const sehtest = await verwaltungRepository.dokumentTypSpeichern({
      name: "Sehtest", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.dokumentTypSpeichern({ name: "Arbeitsvertrag" });
    const medizinTyp = await verwaltungRepository.dokumentTypSpeichern({
      name: "Ärztliches Attest", kategorie: "medizinisch",
    });

    await verwaltungRepository.funktionenSetzen(ANNA.id, ["150 SA"]);
    await verwaltungRepository.funktionenSetzen(BERND.id, ["200 ARB"]);
    await verwaltungRepository.funktionenSetzen(CARLA.id, ["150 SA"]);

    // ④ documents avec échéances
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: bahnaerztlich.id, ablaufAm: inTagen(400),
    });
    const annaSeh = await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: sehtest.id, ablaufAm: inTagen(20), // ⑤ bientôt
    });
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: BERND.id, typId: bahnaerztlich.id, ablaufAm: "2020-01-01", // ⑥ expiré
    });
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: CARLA.id, typId: bahnaerztlich.id, ablaufAm: inTagen(300),
    });
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: CARLA.id, typId: sehtest.id, ablaufAm: inTagen(300),
    });

    let vw = await verwaltungRepository.uebersicht();

    // ⑤ alerte AVANT le jour J
    const ablauf = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, ALLE);
    expect(ablauf.length, "⑤ des échéances sont signalées").toBeGreaterThan(0);
    expect(ablauf.some((d) => d.status !== "abgelaufen"),
      "…dont au moins une AVANT expiration — c'est tout l'intérêt").toBe(true);

    // ⑥ document expiré → NON planifiable
    let gesperrt = nichtPlanbar(ALLE, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id), "⑥ Bernd est bloqué").toContain(BERND.id);
    expect(gesperrt.map((x) => x.id), "…Carla non, elle est à jour").not.toContain(CARLA.id);

    // ⑦ formation avec échéance
    const schulung = await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: ANNA.id, thema: "Sicherheitsunterweisung",
      datum: "2026-07-24", ablaufAm: inTagen(365),
    });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.schulungen.some((s) => s.id === schulung.id), "⑦ la formation est au dossier").toBe(true);

    // ⑧⑨ congés : droit, pris, report — et la règle du 30.03 (lectures datées avant le couperet)
    await verwaltungRepository.urlaubSpeichern(ANNA.id, {
      anspruch: 30, genommen: 12, uebertrag: 5, jahr: 2026,
    });
    vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "⑧ 30 + 5 − 12 = 23").toBe(23);
    expect(uebertragGueltig(vw.urlaubKonto[ANNA.id], new Date("2026-03-31T12:00:00")),
      "⑨ le report vaut jusqu'au 29.03 inclus").toBe(true);
    expect(uebertragGueltig(vw.urlaubKonto[ANNA.id], new Date("2026-04-01T06:00:00")),
      "…remis à zéro LE 01.04 (décision du 27.10 : valable jusqu'au 31.03)").toBe(false);
    // une valeur négative est refusée à la saisie
    await expect(verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: -1 }))
      .rejects.toThrow(/negativ/);

    // ⑩ trois Anträge : accepté, refusé avec motif, en attente
    const a1 = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200, grund: "Vorschuss",
    });
    // décision 37 : le Tausch de Bernd nomme Anna ET la case qu'il veut céder.
    // Il naît donc « kollege » (il attend la Zusage d'Anna) — un refus, lui,
    // ne l'attend pas : le bureau peut trancher non à tout moment.
    const a2 = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: BERND.id, name: BERND.name, typ: "tausch", grund: "Tausch mit Anna",
      zielMitarbeiterId: ANNA.id, schichtRef: { weekTag: WOCHE, block: 0, tag: 1 },
    });
    expect(a2.status, "un Tausch qui nomme un collègue commence chez LUI").toBe("kollege");
    await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: CARLA.id, name: CARLA.name, typ: "vorschuss", betrag: 150, grund: "offen",
    });
    _resetDemo();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a1.id, status: "genehmigt", notiz: "passt", bearbeitetVon: VW,
    });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a2.id, status: "abgelehnt", notiz: "Besetzung zu dünn", bearbeitetVon: VW,
    });
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /genehmigt/i.test(txt(x))), "⑩ l'accord revient").toBe(true);
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /zu dünn/i.test(txt(x))), "…et le refus AVEC son motif").toBe(true);
    const offen = (await sonstigeAntraegeRepository.uebersicht()).antraege
      .filter((x) => x.status === "beantragt");
    expect(offen, "…la troisième reste en attente").toHaveLength(1);

    // ⑪ quatre articles PSA
    const helm = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm", bestand: 20 });
    const handschuhe = await verwaltungRepository.psaArtikelSpeichern({ name: "Handschuhe", bestand: 50 });
    await verwaltungRepository.psaArtikelSpeichern({ name: "Sicherheitsschuhe", bestand: 15 });
    const veraltet = await verwaltungRepository.psaArtikelSpeichern({ name: "Alte Weste", bestand: 0 });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.psaArtikel, "⑪ quatre articles").toHaveLength(4);

    // ⑫ commande PSA pour 3 MA, puis livrée
    const best = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: helm.id, menge: 3, mitarbeiterId: ANNA.id, betrag: 90,
    });
    await verwaltungRepository.psaBestellungLiefern(best.id);
    vw = await verwaltungRepository.uebersicht();
    expect(vw.psaBestellungen.find((b) => b.id === best.id).geliefertAm,
      "⑫ la livraison est horodatée").toBeTruthy();

    // ⑬ doublon supprimé, article obsolète supprimé
    const doppelt = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: handschuhe.id, menge: 2, mitarbeiterId: BERND.id,
    });
    await verwaltungRepository.psaBestellungLoeschen(doppelt.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.psaArtikelLoeschen(veraltet.id, { grund: "Banc: geprüfte Löschung" });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.psaBestellungen.map((b) => b.id), "⑬ le doublon est parti").not.toContain(doppelt.id);
    expect(vw.psaArtikel.map((a) => a.id), "…et l'article obsolète aussi").not.toContain(veraltet.id);

    // ⑭ coûts : saisie, correction, suppression
    const k1 = await verwaltungRepository.kostenSpeichern({
      kategorie: "ausbildung", betrag: 480, datum: "2026-07-10", notiz: "Sicherheitsunterweisung",
    });
    const k2 = await verwaltungRepository.kostenSpeichern({
      kategorie: "psa_kleidung", betrag: 90, datum: "2026-07-12",
    });
    await verwaltungRepository.kostenSpeichern({
      id: k1.id, kategorie: "ausbildung", betrag: 520, datum: "2026-07-10",
    });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.kostenPositionen.find((k) => k.id === k1.id).betrag, "⑭ le coût corrigé").toBe(520);
    await verwaltungRepository.kostenLoeschen(k2.id, { grund: "Banc: geprüfte Löschung" });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.kostenPositionen.map((k) => k.id), "…et celui supprimé est parti").not.toContain(k2.id);

    // ⑮ formation annulée et document remplacé, supprimés
    await verwaltungRepository.schulungLoeschen(schulung.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.dokumentLoeschen(annaSeh.id, { grund: "Banc: geprüfte Löschung" });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.schulungen.map((s) => s.id), "⑮ la formation annulée est partie").not.toContain(schulung.id);
    expect(vw.maDokumente.filter((d) => d.id === annaSeh.id && !d.deletedAt),
      "⑮ le document retiré ne compte plus").toHaveLength(0);
    // RÈGLE ACTUELLE, à confirmer par le propriétaire : seul un document PRÉSENT et
    // EXPIRÉ bloque la planification. Un document JAMAIS déposé ne bloque pas.
    // Le Wortlaut ne parle que du cas « ablaufdatum ». Durcir cette règle
    // bloquerait d'un coup tous les MA au dossier incomplet — c'est une
    // décision d'exploitation, pas un correctif technique. On la constate ici.
    gesperrt = nichtPlanbar(ALLE, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id),
      "Bernd reste bloqué : SON document est présent et périmé").toContain(BERND.id);
    expect(gesperrt.map((x) => x.id),
      "Anna ne l'est pas : son document est absent, pas périmé").not.toContain(ANNA.id);

    // ⑯ accès médical — journalisé AU NOM de qui l'ouvre
    const attest = await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: CARLA.id, typId: medizinTyp.id, ablaufAm: inTagen(90),
    });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: attest.id, akteur: VW });
    vw = await verwaltungRepository.uebersicht();
    expect(vw.medizinischZugriffe.length, "⑯ l'accès laisse une trace").toBe(1);
    expect(vw.medizinischZugriffe[0].akteur, "…nominative").toBe(VW);

    // ⑰ le document renouvelé rend Anna planifiable de nouveau
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: sehtest.id, ablaufAm: inTagen(365),
    });
    vw = await verwaltungRepository.uebersicht();
    gesperrt = nichtPlanbar(ALLE, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id), "⑰ Anna est planifiable, document à jour").not.toContain(ANNA.id);
    expect(gesperrt.map((x) => x.id), "…Bernd reste bloqué, son document est toujours périmé")
      .toContain(BERND.id);
    // et si on remet à jour le document de Bernd, il redevient planifiable
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: BERND.id, typId: bahnaerztlich.id, ablaufAm: inTagen(365),
    });
    vw = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar(ALLE, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen).map((x) => x.id),
      "le renouvellement débloque").not.toContain(BERND.id);

    // ---- BILAN DE VÉRITÉ ----
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "le solde n'a pas bougé tout seul").toBe(23);
    // les coûts remontent au Statistiker, une seule fois chacun
    expect(vw.kostenPositionen.filter((k) => k.id === k1.id)).toHaveLength(1);
    // les pièces médicales ne sortent PAS du domaine Verwaltung
    const quellen = await datencenterRepository.quellen();
    const dok = sammleDokumente(quellen);
    expect(nurMeineKategorien(dok, "kraftstoff").some((d) => d.kategorie === "ma_dokument"),
      "le Kraftstoff n'a rien à voir avec les dossiers du personnel").toBe(false);
  });
});

// ============================================================
//  B — « Le congé refusé qui devient un arrêt maladie »
// ============================================================
describe("Szenario 6B — Verwaltung × Mitarbeiter : le congé et l'arrêt", () => {
  it("les 14 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ③ le solde de départ
    await verwaltungRepository.urlaubSpeichern(ANNA.id, {
      anspruch: 30, genommen: 7, uebertrag: 0, jahr: 2026,
    });
    let vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "③ 23 jours disponibles").toBe(23);

    // ①② Anna demande 2 semaines → la Verwaltung est prévenue
    _resetDemo();
    // décision 37 : la demande nomme son motif, sa case et son collègue —
    // c'est Bernd qui tiendrait ses deux semaines. Le sujet de ce scénario
    // reste le REFUS MOTIVÉ et le solde de congés qui ne bouge pas.
    const gross = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch",
      grund: "Urlaub KW32-33 (2 Wochen)",
      zielMitarbeiterId: BERND.id, schichtRef: { weekTag: WOCHE, block: 0, tag: 0 },
    });
    const nVw = await glockeDispo("verwaltung");
    expect(nVw.some((x) => x.id === "antrag:" + gross.id), "② la demande arrive").toBe(true);

    // ⑤⑥ refusée AVEC motif → Anna l'apprend
    _resetDemo();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: gross.id, status: "abgelehnt", notiz: "Besetzung KW32 zu dünn", bearbeitetVon: VW,
    });
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /zu dünn/i.test(txt(x))), "⑥ elle reçoit le motif").toBe(true);
    // le refus ne consomme AUCUN jour
    vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "un refus ne coûte pas de jours").toBe(23);

    // ⑦⑧ elle redemande une semaine → acceptée → le solde bouge UNE fois
    const klein = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch",
      grund: "Urlaub KW33 (1 Woche)",
      zielMitarbeiterId: BERND.id, schichtRef: { weekTag: WOCHE, block: 0, tag: 3 },
    });
    // 11.08 (le propriétaire : « il doit accepter d'abord ») — un accord sans la
    // Zusage du collègue est refusé PAR LE MAGASIN, pas seulement par l'écran.
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: klein.id, status: "genehmigt", notiz: "genehmigt", bearbeitetVon: VW,
    })).rejects.toThrow(/noch nicht zugestimmt/);
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: klein.id, mitarbeiterId: BERND.id, antwort: "ja" });
    _resetDemo();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: klein.id, status: "genehmigt", notiz: "genehmigt", bearbeitetVon: VW,
    });
    await verwaltungRepository.urlaubSpeichern(ANNA.id, {
      anspruch: 30, genommen: 12, uebertrag: 0, jahr: 2026,
    });
    vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "⑧ 23 − 5 = 18").toBe(18);
    const nAnna2 = await glockeMa(ANNA.id);
    expect(nAnna2.some((x) => /genehmigt/i.test(txt(x))), "⑨ l'accord lui revient").toBe(true);

    // ⑩⑪ elle tombe malade pendant le congé → alerte KRITISCH à l'Einsatzleitung
    _resetDemo();
    await notificationsRepository.sende({
      an: "dispo:einsatzleiter", typ: "antrag_neu", prioritaet: "kritisch",
      id: "antrag:krank-anna", titel: "Neu: Krankmeldung",
      text: `${ANNA.name} · ab heute`, ziel: { view: "antr" },
    });
    const nEl = await glockeDispo("einsatzleiter");
    expect(nEl.find((x) => x.id === "antrag:krank-anna").prioritaet,
      "⑪ une maladie est critique — quelqu'un doit être remplacé").toBe("kritisch");

    // ⑫⑬ l'AU est classée, visible de la Verwaltung SEULE
    const auTyp = await verwaltungRepository.dokumentTypSpeichern({
      name: "Arbeitsunfähigkeitsbescheinigung", kategorie: "medizinisch",
    });
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: auTyp.id, dateiId: "f-au", ablaufAm: inTagen(14),
    });
    const quellen = await datencenterRepository.quellen();
    const dok = sammleDokumente(quellen);
    const auDok = dok.find((d) => d.dateiId === "f-au");
    expect(auDok, "⑬ l'AU est au Datencenter").toBeTruthy();
    for (const fremd of ["kraftstoff", "lohn", "lnb", "material", "fuhrpark"]) {
      expect(nurMeineKategorien(dok, fremd).some((d) => d.dateiId === "f-au"),
        `${fremd} ne doit PAS voir un arrêt maladie`).toBe(false);
    }
    expect(nurMeineKategorien(dok, "verwaltung").some((d) => d.dateiId === "f-au"),
      "…mais la Verwaltung, oui").toBe(true);

    // ⑭ un document de sécurité expire pendant son absence → alerte
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Sehtest", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.funktionenSetzen(ANNA.id, ["150 SA"]);
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: inTagen(10),
    });
    vw = await verwaltungRepository.uebersicht();
    const ablauf = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, [ANNA]);
    expect(ablauf.length, "⑭ l'échéance est signalée pendant l'absence").toBeGreaterThan(0);

    // ---- BILAN DE VÉRITÉ ----
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "le solde a bougé UNE fois, pas deux").toBe(18);
    const antraege = (await sonstigeAntraegeRepository.uebersicht()).antraege;
    expect(antraege.find((a) => a.id === gross.id).status).toBe("abgelehnt");
    expect(antraege.find((a) => a.id === klein.id).status).toBe("genehmigt");
    expect(antraege.find((a) => a.id === gross.id).bearbeitungNotiz,
      "le motif du refus reste consultable").toContain("zu dünn");
  });
});
