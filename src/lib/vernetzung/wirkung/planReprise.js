// ============================================================
//  VERNETZUNG V6.reprise · plan.r1 (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Les pas du domaine plan qui passent par une PORTE DE MODULE (koordination, einsatzsteuerung, bestaetigung, anforderungen,
//  antraege) reçoivent leur exécuteur : jusqu'à 4 avec Rückgängig quand la porte inverse existe, sinon 3 avec Ja. La
//  prudence n'est plus un plafond : c'est le niveau RÉGLÉ du Regler, qui garde sa valeur d'aujourd'hui.
//  Les autres pas gardent un plafond, avec une raison TECHNIQUE (la porte exige le Schreiber ou les setters de la fenêtre,
//  App.jsx ; le Zwilling n'a pas de canal) ou LÉGALE (Art. 9 DSGVO : Krankmeldung ; fait constaté sur place : présence,
//  Durchführung, Check-in), ou parce que le contenu n'est connu que d'un humain (plafond 2 : un brouillon).
//  Les pas d'App.jsx (Erlös, Rechnungen, Zugänge, Versand…) et les befehle.* restent pour plan.r2.
//  Chargé seulement par plan.js (même morceau, même clé vernetzung:wirkung_plan_1217) : clé AUS → rien de neuf.
// ============================================================
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { rueckRepository, bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { anforderungenRepository } from "../../../modules/anforderungen/anforderungen.js";
import { faelleRepository } from "../../../modules/einsatzsteuerung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const WER = "Zwilling";
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";

// --- raisons (allemand : texte de l'app) ---
export const GRUENDE = Object.freeze({
  FENSTER_SCHREIBER: "Die Tür schreibt nie allein: der Schreiber ist der Zustand des offenen Fensters (App.jsx)",
  FENSTER_VERSAND: "Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState)",
  ART9: "Krankmeldungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand",
  VOR_ORT: "Ein Fakt vor Ort (Anwesenheit, Durchführung): nur wer dort war, stellt ihn fest",
  KANAL: "Die Antwort kam per Telefon oder WhatsApp zu einem Menschen: der Zwilling hat diesen Kanal nicht",
  GELESEN: "Gelesen oder gesehen hat es nur, wer es gelesen hat",
  DATEI: "Die Datei wählt ein Mensch auf seinem Gerät",
  NAMENS: "Handlung der Abteilung selbst: der Zwilling schreibt nicht in ihrem Namen",
  INHALT: "Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor",
  ERINNERN: "Die Tür erhöht nur die Mahnstufe; die Erinnerung selbst geht über WhatsApp und die Mitteilungen der Ansicht",
  FORMULAR: "Die Eingabe ist eine ganze Tabelle (Gewichte, Leitlinien): ein Entwurf trägt nur einfache Werte",
  GEO: "Die Berechnung läuft im Fenster gegen den Kartendienst (GeoLauf): kein Schreibweg ohne sie",
  IMPORT: "Die Datei des Imports liegt nur in der Vorschau des offenen Fensters",
  GESENDET: "Ob die WhatsApp-Nachricht wirklich ging, weiß nur, wer sie geschickt hat",
  TERMIN: "Die Uhrzeit fragt die Tür beim Menschen ab (Termin-Dialog): ein Vorschlag",
});

const tStatus = (status) => ({
  entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || status }),
  deckel: 3, deckelGrund: UNWIDERRUF,
  ausfuehren: async (e) => { await koordinationRepository.todoStatus({ id: e.id, status: e.status, wer: WER }); return { id: e.id, status: e.status }; },
});

/** id du geste (pl.<Ablauf sans D1.>.<pas>) → surcharge. */
export const PLAN_REPRISE = Object.freeze({
  // ---------- Koordination : Aufgaben ----------
  "pl.app.lnEskalation.aufgabeStatusSetzen": tStatus("erledigt"),
  "pl.koordination.aufgabePflegen.aufgabeStatusSetzen": tStatus("in_arbeit"),
  "pl.koordination.aufgabePflegen.aufgabeUnteraufgabeSetzen": {
    entwurf: (c) => ({ id: txt(c.id), unteraufgabe: txt(c.unteraufgabe), erledigt: c.erledigt !== false }),
    ausfuehren: async (e) => { await koordinationRepository.todoSpeichern({ id: e.id, unteraufgabe: { id: e.unteraufgabe, erledigt: e.erledigt } }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.todoSpeichern({ id: e.id, unteraufgabe: { id: e.unteraufgabe, erledigt: !e.erledigt } }); } },
  "pl.koordination.aufgabePflegen.aufgabeAnhangHinzufuegen": { deckel: 1, deckelGrund: GRUENDE.DATEI },
  "pl.koordination.aufgabePflegen.aufgabeLoeschen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.todoLoeschen(e.id, GRUND); return { id: e.id }; } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen": {
    entwurf: (c) => ({ besitzerRolle: txt(c.besitzerRolle), titel: txt(c.titel), beschreibung: txt(c.beschreibung), prioritaet: txt(c.prioritaet) || "wichtig", deadline: txt(c.deadline) || null }),
    ausfuehren: async (e) => { const t = await koordinationRepository.todoSpeichern({ ...e, quelle: "zugewiesen", zugewiesenVon: WER }); return { id: t && t.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.todoLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabeKommentieren": {
    entwurf: (c) => ({ id: txt(c.id), text: txt(c.text) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.todoNachricht({ id: e.id, von: WER, text: e.text }); return { id: e.id }; } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefen": {
    entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e) => { await koordinationRepository.todoStatus({ id: e.id, status: "geprueft", wer: WER }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.todoPruefungAufheben({ id: e.id, wer: WER, grund: RUECK }); } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefungAufheben": {
    entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e) => { await koordinationRepository.todoPruefungAufheben({ id: e.id, wer: WER, grund: GRUND }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.todoStatus({ id: e.id, status: "geprueft", wer: WER }); } },
  // ---------- Koordination : Organisation ----------
  "pl.koordination.organisationVorschlagen.organisationVorschlagen": {
    entwurf: (c) => ({ id: txt(c.id), organisationDeadline: txt(c.organisationDeadline) }),
    ausfuehren: async (e) => { await koordinationRepository.todoOrganisation({ id: e.id, organisationDeadline: e.organisationDeadline, wer: WER }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.todoOrganisationZurueckziehen({ id: e.id, wer: WER, grund: RUECK }); } },
  "pl.koordination.organisationAkzeptieren.organisationAkzeptieren": {
    entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e) => { await koordinationRepository.todoOrganisationAkzeptieren({ id: e.id }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.todoOrganisationZurueckziehen({ id: e.id, wer: WER, grund: RUECK }); } },
  "pl.koordination.organisationAkzeptieren.organisationZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.todoOrganisationZurueckziehen({ id: e.id, wer: WER, grund: GRUND }); return { id: e.id }; } },
  // ---------- Koordination : Ziele ----------
  "pl.koordination.zielSetzenUndPruefen.zielAnlegen": {
    entwurf: (c) => ({ titel: txt(c.titel), periode: txt(c.periode) === "tag" ? "tag" : "woche", datum: txt(c.datum), rolle: txt(c.rolle) }),
    ausfuehren: async (e) => { const z = await koordinationRepository.zielSpeichern({ ...e }); return { id: z && z.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.zielLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.zielSetzenUndPruefen.zielPruefen": {
    entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || "erreicht" }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.zielStatus({ id: e.id, status: e.status, wer: WER }); return { id: e.id, status: e.status }; } },
  "pl.koordination.zielSetzenUndPruefen.zielLoeschen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.zielLoeschen(e.id, GRUND); return { id: e.id }; } },
  "pl.koordination.zielRueckmelden.zielRueckmelden": { deckel: 1, deckelGrund: GRUENDE.NAMENS },
  // ---------- Koordination : Berichte ----------
  "pl.koordination.berichtHochmelden.berichtSpeichern": { deckel: 1, deckelGrund: GRUENDE.NAMENS },
  "pl.koordination.berichtLesenUndBearbeiten.berichtAlsGelesen": { deckel: 1, deckelGrund: GRUENDE.GELESEN },
  "pl.koordination.befundWiederkehr.faktenGesehen": { deckel: 1, deckelGrund: GRUENDE.GELESEN },
  "pl.koordination.berichtLesenUndBearbeiten.berichtStatusSetzen": {
    entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || "in_bearbeitung", rolle: txt(c.rolle) || null }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.berichtStatusSetzen({ id: e.id, status: e.status, akteur: WER, rolle: e.rolle }); return { id: e.id, status: e.status }; } },
  "pl.koordination.berichtLesenUndBearbeiten.berichtArchivieren": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e) => { await koordinationRepository.berichtArchivieren({ id: e.id, akteur: WER, rolle: e.rolle }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.berichtWiederherstellen({ id: e.id, grund: RUECK, akteur: WER, rolle: e.rolle }); } },
  "pl.koordination.berichtLesenUndBearbeiten.berichtWiederherstellen": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e) => { await koordinationRepository.berichtWiederherstellen({ id: e.id, grund: GRUND, akteur: WER, rolle: e.rolle }); return { id: e.id }; },
    rueckgaengig: async (e) => { await koordinationRepository.berichtArchivieren({ id: e.id, akteur: WER, rolle: e.rolle }); } },
  "pl.koordination.berichtGfVerwalten.berichtLoeschen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.berichtLoeschen(e.id, GRUND); return { id: e.id }; } },
  // ---------- Koordination : Entscheidungen ----------
  "pl.koordination.entscheidungsfeld.entscheidungUebernehmen": {
    entwurf: (c) => ({ besitzerRolle: txt(c.besitzerRolle), titel: txt(c.titel), beschreibung: txt(c.beschreibung), prioritaet: txt(c.prioritaet) || "wichtig" }),
    ausfuehren: async (e) => { const t = await koordinationRepository.todoSpeichern({ ...e, quelle: "zugewiesen", zugewiesenVon: WER }); return { id: t && t.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.todoLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.entscheidungKorrigieren.entscheidungVertagen": {
    entwurf: (c) => ({ id: txt(c.id), bis: txt(c.bis), grund: txt(c.grund) || GRUND }),
    ausfuehren: async (e) => { const r = await koordinationRepository.entscheidungVertagen({ id: e.id, bis: e.bis, grund: e.grund, wer: WER }); return { id: e.id, lfd: txt(r && r.lfd) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.lfd) await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: ergebnis.lfd, grund: RUECK, wer: WER }); } },
  "pl.koordination.entscheidungKorrigieren.entscheidungAufschubZuruecknehmen": {
    entwurf: (c) => ({ lfd: txt(c.lfd) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: e.lfd, grund: GRUND, wer: WER }); return { lfd: e.lfd }; } },
  "pl.koordination.entscheidungKorrigieren.entscheidungZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await koordinationRepository.entscheidungZuruecknehmen({ id: e.id, grund: GRUND, wer: WER }); return { id: e.id }; } },
  "pl.koordination.gfSteuerung.gfLeitlinienSpeichern": { deckel: 2, deckelGrund: GRUENDE.FORMULAR },
  // ---------- Einsatzsteuerung ----------
  "pl.einsatzsteuerung.steuerfall.fallBeantworten": { deckel: 2, deckelGrund: GRUENDE.INHALT },
  "pl.einsatzsteuerung.steuerfall.fallAntwortZuruecknehmen": {
    entwurf: (c) => ({ schluessel: txt(c.schluessel), wer: txt(c.wer), text: txt(c.text), am: txt(c.am), bereich: txt(c.bereich) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { const r = await faelleRepository.antwortZuruecknehmen({ ...e, grund: GRUND }, WER); return { ok: !(r && r.ok === false), schluessel: e.schluessel }; } },
  "pl.einsatzsteuerung.entfernungsMatrix.adressenErfassen": { deckel: 2, deckelGrund: GRUENDE.INHALT },
  "pl.einsatzsteuerung.entfernungsMatrix.distanzKorrigieren": { deckel: 2, deckelGrund: GRUENDE.INHALT },
  "pl.einsatzsteuerung.entfernungsMatrix.matrixFuellen": { deckel: 1, deckelGrund: GRUENDE.GEO },
  "pl.einsatzsteuerung.planungsregelnEinstellen.baremSpeichern": { deckel: 2, deckelGrund: GRUENDE.FORMULAR },
  "pl.einsatzsteuerung.wochePlanenUndSenden.importBestaetigen": { deckel: 1, deckelGrund: GRUENDE.IMPORT },
  "pl.einsatzsteuerung.planPerWhatsapp.planPerWhatsappGesendetMarkieren": { deckel: 1, deckelGrund: GRUENDE.GESENDET },
  // ---------- Bestätigung ----------
  "pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungErfassen": { deckel: 1, deckelGrund: GRUENDE.KANAL },
  "pl.bestaetigung.ablehnungKorrigieren.ablehnungKorrigieren": { deckel: 1, deckelGrund: GRUENDE.KANAL },
  "pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungValidieren": {
    entwurf: (c) => ({ id: txt(c.id), week: txt(c.week) }),
    ausfuehren: async (e) => { await rueckRepository.validieren({ id: e.id, week: e.week, entschiedenVon: WER }); return { id: e.id }; },
    rueckgaengig: async (e) => { await rueckRepository.zuruecknehmen({ id: e.id, week: e.week, entschiedenVon: WER, grund: RUECK }); } },
  "pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id), week: txt(c.week) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await rueckRepository.zuruecknehmen({ id: e.id, week: e.week, entschiedenVon: WER, grund: GRUND }); return { id: e.id }; } },
  "pl.bestaetigung.erinnern.alleErinnern": { deckel: 1, deckelGrund: GRUENDE.ERINNERN },
  "pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await rueckRepository.fallErledigt(e.id, WER); return { id: e.id }; } },
  "pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen": {
    entwurf: (c) => ({ tag: txt(c.tag), name: txt(c.name) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await bestaetigungRepository.zuruecknehmen(e.tag, e.name, GRUND); return { tag: e.tag, name: e.name }; } },
  // ---------- Abwesenheit ----------
  "pl.abwesenheit.entscheiden.entscheidTor": { deckel: 1, deckelGrund: GRUENDE.FENSTER_SCHREIBER },
  "pl.abwesenheit.urlaubAenderungEntscheiden.urlaubAenderungAnnehmen": { deckel: 1, deckelGrund: GRUENDE.FENSTER_SCHREIBER },
  "pl.abwesenheit.gespraechTermin.gespraechTerminAnlegen": { deckel: 2, deckelGrund: GRUENDE.TERMIN },
  "pl.abwesenheit.gespraechTermin.gespraechTerminVerschieben": { deckel: 2, deckelGrund: GRUENDE.TERMIN },
  "pl.abwesenheit.krankAusDurchfuehrung.krankAusDurchfuehrungAnlegen": { deckel: 1, deckelGrund: GRUENDE.ART9 },
  "pl.abwesenheit.krankAusDurchfuehrung.krankAusDurchfuehrungZuruecknehmen": { deckel: 1, deckelGrund: GRUENDE.ART9 },
  "pl.app.krankmeldung.krankmeldungBestaetigen": { deckel: 1, deckelGrund: GRUENDE.ART9 },
  // ---------- Durchführung (fait constaté sur place) ----------
  "pl.durchfuehrung.feststellen.durchgefuehrtFesthalten": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.durchfuehrung.feststellen.feststellungZuruecknehmen": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.durchfuehrung.feststellen.lnKlaerungBeantworten": { deckel: 2, deckelGrund: GRUENDE.INHALT },
  "pl.durchfuehrung.praesenzKontrolle.anwesenheitSetzen": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.durchfuehrung.praesenzKontrolle.situationBestaetigen": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.durchfuehrung.praesenzKontrolle.kontrolleAbschliessen": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.durchfuehrung.praesenzKontrolle.kontrolleWiederOeffnen": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  "pl.antraege.checkinKorrigieren.checkinKorrigieren": { deckel: 1, deckelGrund: GRUENDE.VOR_ORT },
  // ---------- Anforderungen, Anträge ----------
  "pl.anforderungen.anforderungStellen.anforderungStellen": {
    entwurf: (c) => ({ id: txt(c.id), typ: txt(c.typ), frist: txt(c.frist), an: txt(c.an) }),
    ausfuehren: async (e) => { const r = await anforderungenRepository.stellen({ id: e.id, typ: e.typ, frist: e.frist, an: e.an }); return { id: txt(e.id || (r && (r.id || r))) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { const id = ergebnis.id || e.id; if (id) await anforderungenRepository.zurueckziehen(id); } },
  "pl.anforderungen.anforderungStellen.anforderungZurueckziehen": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await anforderungenRepository.zurueckziehen(e.id); return { id: e.id }; } },
  "pl.antraege.antragKorrigieren.genehmigungZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e) => { await sonstigeAntraegeRepository.genehmigungZuruecknehmen({ id: e.id, grund: GRUND, akteur: WER, rolle: e.rolle }); return { id: e.id }; } },
  // ---------- Versand du plan (la porte exige les setters de la fenêtre) ----------
  ...Object.fromEntries(["app.personEntfernen", "app.planMitAssistent", "app.tagDuplizieren", "app.wocheKopieren", "app.wochenplanAufbauen",
    "app.zwilling", "einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.wochePlanenUndSenden"]
    .map((a) => [`pl.${a}.planAnAlleSenden`, { deckel: 1, deckelGrund: GRUENDE.FENSTER_VERSAND }])),
});
