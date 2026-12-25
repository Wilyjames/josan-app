// ============================================================
//  VERNETZUNG V6.reprise · plan.r1 (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Les pas du domaine plan qui passent par une PORTE DE MODULE (koordination, einsatzsteuerung, bestaetigung, anforderungen,
//  antraege) reçoivent leur exécuteur : jusqu'à 4 avec Rückgängig quand la porte inverse existe, sinon 3 avec Ja. La
//  prudence n'est plus un plafond : c'est le niveau RÉGLÉ du Regler, qui garde sa valeur d'aujourd'hui.
//  Les autres pas gardent un plafond, avec une raison TECHNIQUE (la porte exige le Schreiber ou les setters de la fenêtre,
//  App.jsx ; le Zwilling n'a pas de canal) ou LÉGALE (Art. 9 DSGVO : Krankmeldung ; fait constaté sur place : présence,
//  Durchführung, Check-in), ou parce que le contenu n'est connu que d'un humain (plafond 2 : un brouillon).
//  plan.r2 (même fichier, PLAN_REPRISE_R2) : les pas dont la trace mène à App.jsx et les befehle.*. Presque tous écrivent par un
//  setter de la fenêtre (setFin, setStammdaten, updateWeek, setMsgs, setLnState, setAbschluss…) : plafond technique. Ceux qui
//  passent par une porte de module (lnDossier, planKonflikt, Barem, rechte_setzen, Bestätigung, Nachtrag) reçoivent un exécuteur.
//  Chargé seulement par plan.js (même morceau, même clé vernetzung:wirkung_plan_1217) : clé AUS → rien de neuf.
// ============================================================
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { rueckRepository } from "../../../modules/bestaetigung/repository.js";
import { anforderungenRepository } from "../../../modules/anforderungen/anforderungen.js";
import { faelleRepository } from "../../../modules/einsatzsteuerung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { baremRepository } from "../../../modules/einsatzsteuerung/repository.js";
import { gewichteFuer, STRATEGIE as STRATEGIEN } from "../../../modules/einsatzsteuerung/logic.js";
import { lnDossierRepository } from "../../../modules/ln/dossierRepository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { nachtragEinreichen as befehlNachtrag } from "../../befehle.metier.js";
import { rechteGeladen, schreibListeSetzen } from "../../rechte.js";
import { schreibRollen, schreibRechteFehler } from "../../roles.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { grundVon, wer, rolleVon } from "../wer.js";
import { aufgabePruefbar } from "./aufgabePruefbar1223.js"; import { koordGeste } from "./koordRueck1224.js"; import { packen, auspacken, mitBild, sagbar } from "../../rueckBild1224.js";
import { kommRueckweg } from "../../../modules/chat/rueckweg1224.js";
import { dossierRueckweg } from "../../../modules/ln/rueckweg1224.js";
import { bestaetigungRueckweg } from "../../../modules/bestaetigung/rueckweg1224.js";
import { projekteRepository, nachtragBild1224, nachtragEinzeln1224 } from "../../../modules/projekte/repository.js";   // JUMEAU-2 24.12 : les gestes de la Koordination savent revenir

const txt = (v) => (v == null ? "" : String(v).trim());
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const GELESEN_SCHON = "Der Kommentar ist dann schon bei den Beteiligten und lässt sich nicht zurückholen: nur nach Ja";

// --- raisons (allemand : texte de l'app) ---
export const GRUENDE = Object.freeze({
  LEITUNG: "Entscheidung der Geschäftsführung: nur von Hand",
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
  FENSTER_SETTER: "Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb",
  FENSTER_ASSISTENT: "Die Türen des Assistenten werden im offenen Fenster gebaut (Wochen, updateWeek): kein Schreibweg außerhalb",
  KONTO_DEMO: "Der Aufruf von admin-accounts lebt im offenen Fenster (callAdmin) und achtet dort den Vorführmodus: kein Schreibweg außerhalb",
  PASSWORT: "Ein Passwort darf der Zwilling weder kennen noch vergeben",
  SELBST_ABLEHNEN: "Ein Vorschlag des Zwillings wird von einem Menschen abgelehnt: der Zwilling lehnt sich nicht selbst ab",
  MA_ANFRAGE: "Handlung des Mitarbeiters selbst",
  VORSCHLAG_ANSICHT: "Der Vorschlag entsteht in der Ansicht (FgVorschlaege): der Zwilling legt ihn vor",
});

// « geprueft » valide le travail d'un autre : jamais seul, même ici (Vier Augen)
const tStatus = (status) => koordGeste({
  entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || status, ...(txt(c.blockGrund || c.grund) ? { blockGrund: txt(c.blockGrund || c.grund) } : {}) }), deckelFuer: (c) => (txt(c && c.status) === "geprueft" ? 3 : 4), deckelFuerGrund: "Prüfen entscheidet eine Person",
  liste: "todos", tuer: "todoStatus", args: (e, ctx) => [{ id: e.id, status: e.status, wer: wer(ctx), grund: grundVon(ctx), ...(e.blockGrund ? { blockGrund: e.blockGrund } : {}) }], raus: (e) => ({ id: e.id, status: e.status }),
});

/** Les portes de la Bestätigung veulent la SEMAINE, l'ordre ne porte que son nom (« KW 52 ») : avec le nom seul elles ne trouvaient aucune Schicht, et
 *  l'ordre se disait fait sans rien avoir posé. Semaine illisible : rien ne se fait, et c'est dit. */
async function wocheVon(tag) {
  const w = tag ? await planungRepository.readWeek(tag) : null;
  if (!w || !Array.isArray(w.blocks) || !w.monday) throw sagbar("Die Woche ist nicht gelesen. Nichts geändert.");
  return w;
}
/** La semaine reprise revient avec ses réponses, sauf si la personne a répondu entre-temps. */
const WOCHE_ZURUECK = {
  entwurf: (c) => ({ tag: txt(c.tag), name: txt(c.name) }), rueckGeht: mitBild,
  ausfuehren: async (e, ctx) => { const { k, bild } = await bestaetigungRueckweg.wocheZuruecknehmen(e.tag, e.name, grundVon(ctx)); return { tag: e.tag, name: e.name, wieder: packen(bild && { k, bild }) }; },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { await bestaetigungRueckweg.wocheZurueckstellen({ tag: e.tag, name: e.name, ...auspacken(ergebnis.wieder), wer: wer(ctx), grund: RUECK }); },
};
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
  "pl.koordination.aufgabePflegen.aufgabeLoeschen": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "todos", tuer: "todoLoeschen", args: (e, ctx) => [e.id, grundVon(ctx)] }),
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen": {
    entwurf: (c) => ({ besitzerRolle: txt(c.besitzerRolle), titel: txt(c.titel), beschreibung: txt(c.beschreibung), prioritaet: txt(c.prioritaet) || "wichtig", deadline: txt(c.deadline) || null }),
    ausfuehren: async (e, ctx) => { const t = await koordinationRepository.todoSpeichern({ ...e, deadline: e.deadline || berlinTagPlus(berlinTag(new Date()), 7), quelle: "zugewiesen", zugewiesenVon: wer(ctx) }); return { id: t && t.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.todoLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabeKommentieren": {
    entwurf: (c) => ({ id: txt(c.id), text: txt(c.text) }), deckel: 3, deckelGrund: GELESEN_SCHON,
    ausfuehren: async (e, ctx) => { await koordinationRepository.todoNachricht({ id: e.id, von: wer(ctx), text: e.text }); return { id: e.id }; } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefen": { vierAugen: true, vorJa: aufgabePruefbar,   // « Wer eine Aufgabe gemeldet hat, prüft sie nicht selbst »
    entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e, ctx) => { await koordinationRepository.todoStatus({ id: e.id, status: "geprueft", wer: wer(ctx) }); return { id: e.id }; },
    rueckgaengig: async (e, ctx) => { await koordinationRepository.todoPruefungAufheben({ id: e.id, wer: rolleVon(ctx), grund: RUECK }); } },
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefungAufheben": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "todos", tuer: "todoPruefungAufheben", args: (e, ctx) => [{ id: e.id, wer: rolleVon(ctx), grund: grundVon(ctx) }] }),
  // ---------- Koordination : Organisation ----------
  "pl.koordination.organisationVorschlagen.organisationVorschlagen": koordGeste({ entwurf: (c) => ({ id: txt(c.id), organisationDeadline: txt(c.organisationDeadline) }),
    liste: "todos", tuer: "todoOrganisation", args: (e, ctx) => [{ id: e.id, organisationDeadline: e.organisationDeadline, wer: wer(ctx) }] }),
  "pl.koordination.organisationAkzeptieren.organisationAkzeptieren": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "todos", tuer: "todoOrganisationAkzeptieren", args: (e) => [{ id: e.id }] }),
  "pl.koordination.organisationAkzeptieren.organisationZuruecknehmen": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "todos", tuer: "todoOrganisationZurueckziehen", args: (e, ctx) => [{ id: e.id, wer: rolleVon(ctx), grund: grundVon(ctx) }] }),
  // ---------- Koordination : Ziele ----------
  "pl.koordination.zielSetzenUndPruefen.zielAnlegen": {
    entwurf: (c) => ({ titel: txt(c.titel), periode: txt(c.periode) === "tag" ? "tag" : "woche", datum: txt(c.datum), rolle: txt(c.rolle) }),
    ausfuehren: async (e) => { const z = await koordinationRepository.zielSpeichern({ ...e }); return { id: z && z.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.zielLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.zielSetzenUndPruefen.zielPruefen": koordGeste({ entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || "erreicht" }),
    liste: "ziele", tuer: "zielStatus", args: (e, ctx) => [{ id: e.id, status: e.status, wer: wer(ctx) }], raus: (e) => ({ id: e.id, status: e.status }) }),
  "pl.koordination.zielSetzenUndPruefen.zielLoeschen": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "ziele", zielRecht: true, tuer: "zielLoeschen", args: (e, ctx) => [e.id, grundVon(ctx)] }),
  "pl.koordination.zielRueckmelden.zielRueckmelden": { deckel: 1, deckelGrund: GRUENDE.NAMENS },
  // ---------- Koordination : Berichte ----------
  "pl.koordination.berichtHochmelden.berichtSpeichern": { deckel: 1, deckelGrund: GRUENDE.NAMENS },
  "pl.koordination.berichtLesenUndBearbeiten.berichtAlsGelesen": { deckel: 1, deckelGrund: GRUENDE.GELESEN },
  "pl.koordination.befundWiederkehr.faktenGesehen": { deckel: 1, deckelGrund: GRUENDE.GELESEN },
  "pl.koordination.berichtLesenUndBearbeiten.berichtStatusSetzen": koordGeste({ entwurf: (c) => ({ id: txt(c.id), status: txt(c.status) || "in_bearbeitung", rolle: txt(c.rolle) || null }),
    liste: "berichte", tuer: "berichtStatusSetzen", args: (e, ctx) => [{ id: e.id, status: e.status, akteur: wer(ctx), rolle: e.rolle }], raus: (e) => ({ id: e.id, status: e.status }) }),
  "pl.koordination.berichtLesenUndBearbeiten.berichtArchivieren": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e, ctx) => { await koordinationRepository.berichtArchivieren({ id: e.id, akteur: wer(ctx), rolle: e.rolle }); return { id: e.id }; },
    rueckgaengig: async (e, ctx) => { await koordinationRepository.berichtWiederherstellen({ id: e.id, grund: RUECK, akteur: wer(ctx), rolle: e.rolle }); } },
  "pl.koordination.berichtLesenUndBearbeiten.berichtWiederherstellen": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e, ctx) => { await koordinationRepository.berichtWiederherstellen({ id: e.id, grund: grundVon(ctx), akteur: wer(ctx), rolle: e.rolle }); return { id: e.id }; },
    rueckgaengig: async (e, ctx) => { await koordinationRepository.berichtArchivieren({ id: e.id, akteur: wer(ctx), rolle: e.rolle }); } },
  // 25.12. (ZWILLING-SMART-3) : « Bericht hochmelden » hat diese Folge ; auf Stufe 4 wäre jeder Bericht an die Geschäftsführung nach 24 Stunden gelöscht worden. Der Grund steht in plan.js : nur von Hand.
  "pl.koordination.berichtGfVerwalten.berichtLoeschen": { deckel: 1, deckelGrund: GRUENDE.LEITUNG },   // ohne Tür : auch ein schon wartender Auftrag löscht nichts mehr
  // ---------- Koordination : Entscheidungen ----------
  "pl.koordination.entscheidungsfeld.entscheidungUebernehmen": {
    entwurf: (c) => ({ besitzerRolle: txt(c.besitzerRolle), titel: txt(c.titel), beschreibung: txt(c.beschreibung), prioritaet: txt(c.prioritaet) || "wichtig" }),
    ausfuehren: async (e, ctx) => { const t = await koordinationRepository.todoSpeichern({ ...e, deadline: e.deadline || berlinTagPlus(berlinTag(new Date()), 7), quelle: "zugewiesen", zugewiesenVon: wer(ctx) }); return { id: t && t.id }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.todoLoeschen(ergebnis.id, RUECK); } },
  "pl.koordination.entscheidungKorrigieren.entscheidungVertagen": {
    entwurf: (c) => ({ id: txt(c.id), bis: txt(c.bis), grund: txt(c.grund) || GRUND }),
    ausfuehren: async (e, ctx) => { const r = await koordinationRepository.entscheidungVertagen({ id: e.id, bis: e.bis, grund: e.grund, wer: wer(ctx) }); return { id: e.id, lfd: txt(r && r.lfd) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.lfd) await koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: ergebnis.lfd, grund: RUECK, wer: wer(ctx) }); } },
  "pl.koordination.entscheidungKorrigieren.entscheidungAufschubZuruecknehmen": koordGeste({ entwurf: (c) => ({ lfd: txt(c.lfd) }), id: (e) => e.lfd, raus: (e) => ({ lfd: e.lfd }),
    liste: "entscheidungAufschuebe", tuer: "entscheidungAufschubZuruecknehmen", args: (e, ctx) => [{ lfd: e.lfd, grund: grundVon(ctx), wer: wer(ctx) }] }),
  "pl.koordination.entscheidungKorrigieren.entscheidungZuruecknehmen": koordGeste({ entwurf: (c) => ({ id: txt(c.id) }),
    liste: "entscheidungen", tuer: "entscheidungZuruecknehmen", args: (e, ctx) => [{ id: e.id, grund: grundVon(ctx), wer: wer(ctx) }] }),
  "pl.koordination.gfSteuerung.gfLeitlinienSpeichern": { deckel: 2, deckelGrund: GRUENDE.FORMULAR },
  // ---------- Einsatzsteuerung ----------
  "pl.einsatzsteuerung.steuerfall.fallBeantworten": { deckel: 2, deckelGrund: GRUENDE.INHALT },
  "pl.einsatzsteuerung.steuerfall.fallAntwortZuruecknehmen": {
    entwurf: (c) => ({ schluessel: txt(c.schluessel), wer: txt(c.wer), text: txt(c.text), am: txt(c.am), bereich: txt(c.bereich) }), rueckGeht: (x) => !!(x && x.zurueck === true),
    ausfuehren: async (e, ctx) => { const r = await faelleRepository.antwortZuruecknehmen({ ...e, grund: grundVon(ctx) }, wer(ctx)); return { ok: !(r && r.ok === false), schluessel: e.schluessel, zurueck: !(r && (r.schon || r.ok === false)) }; },
    rueckgaengig: async (e, ctx) => { await faelleRepository.antwortWiederherstellen({ ...e, grund: RUECK }, wer(ctx)); } },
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
    ausfuehren: async (e, ctx) => { const r = await rueckRepository.validieren({ id: e.id, week: await wocheVon(e.week), entschiedenVon: wer(ctx) }); if (!r) throw sagbar("Diese Rückmeldung ist nicht mehr offen. Nichts übernommen."); return { id: e.id }; },
    rueckgaengig: async (e, ctx) => { const r = await rueckRepository.zuruecknehmen({ id: e.id, week: await wocheVon(e.week), entschiedenVon: wer(ctx), grund: RUECK }); if (!r) throw sagbar("Diese Rückmeldung ist schon zurückgenommen."); } },
  "pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id), week: txt(c.week) }), rueckGeht: mitBild,
    ausfuehren: async (e, ctx) => { const { rueck, k, conf } = await bestaetigungRueckweg.rueckmeldungZuruecknehmen({ id: e.id, week: await wocheVon(e.week), entschiedenVon: wer(ctx), grund: grundVon(ctx) }); return { id: e.id, wieder: packen(rueck && { rueck, k, conf }) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { await bestaetigungRueckweg.rueckmeldungZurueckstellen({ id: e.id, ...auspacken(ergebnis.wieder), wer: wer(ctx), grund: RUECK }); } },
  "pl.bestaetigung.erinnern.alleErinnern": { deckel: 1, deckelGrund: GRUENDE.ERINNERN },
  "pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen": {
    entwurf: (c) => ({ id: txt(c.id) }), rueckGeht: mitBild,
    ausfuehren: async (e, ctx) => { const { bild } = await bestaetigungRueckweg.fallErledigt(e.id, wer(ctx)); return { id: e.id, wieder: packen(bild) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { await bestaetigungRueckweg.fallWiederOeffnen({ id: e.id, bild: auspacken(ergebnis.wieder), wer: wer(ctx), grund: RUECK }); } },
  "pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen": WOCHE_ZURUECK,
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
    entwurf: (c) => ({ id: txt(c.id) }), rueckGeht: mitBild,   // retour : l'Anforderung et ses cloches reviennent, sans nouveau Push
    ausfuehren: async (e) => ({ id: e.id, wieder: await kommRueckweg.mit("anforderung_zurueckgezogen", e.id, () => anforderungenRepository.zurueckziehen(e.id)) }),
    rueckgaengig: async (e, ctx, erg = {}) => { await kommRueckweg.zurueck(erg.wieder); } },
  "pl.antraege.antragKorrigieren.genehmigungZuruecknehmen": {
    entwurf: (c) => ({ id: txt(c.id), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e, ctx) => { await sonstigeAntraegeRepository.genehmigungZuruecknehmen({ id: e.id, grund: grundVon(ctx), akteur: wer(ctx), rolle: e.rolle }); return { id: e.id }; },
    // la même porte qui genehmigt : elle prévient la personne, le Lohn et l'Einsatzleitung, à qui la reprise avait dit « wird erneut geprüft »
    rueckgaengig: async (e, ctx) => { const { antraege } = await sonstigeAntraegeRepository.uebersicht(), a = (antraege || []).find((x) => x && x.id === e.id);
      if (!a || a.status !== "pruefung") throw sagbar("Über den Antrag wurde inzwischen neu entschieden. Nichts geändert.");
      await sonstigeAntraegeRepository.antragBearbeiten({ id: e.id, status: "genehmigt", notiz: RUECK, bearbeitetVon: wer(ctx) }); } },
  // ---------- Versand du plan (la porte exige les setters de la fenêtre) ----------
  ...Object.fromEntries(["app.personEntfernen", "app.planMitAssistent", "app.tagDuplizieren", "app.wocheKopieren", "app.wochenplanAufbauen",
    "app.zwilling", "einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.wochePlanenUndSenden"]
    .map((a) => [`pl.${a}.planAnAlleSenden`, { deckel: 1, deckelGrund: GRUENDE.FENSTER_VERSAND }])),
});

// ============================================================
//  plan.r2 — App.jsx et befehle.*
// ============================================================
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const SETTER = nur(GRUENDE.FENSTER_SETTER);
/** Über Geld entscheidet eine Person : genehmigen und ablehnen bleiben nach Ja (autopilot:geld bleibt aus) ; reprendre geht für jeden Schritt. */
const NACHTRAG = {
  entwurf: (c) => ({ id: txt(c.id), status: txt(c.status), drole: txt(c.drole) }), rueckGeht: mitBild,
  deckelFuer: (c) => (["genehmigt", "abgelehnt"].includes(txt(c && c.status)) ? 3 : 4), deckelFuerGrund: "Über einen Nachtrag entscheidet eine Person",
  ausfuehren: async (e, ctx) => { const vor = await nachtragEinzeln1224(e.id); await befehlNachtrag({ nachtrag: { id: e.id }, status: e.status, akteur: wer(ctx), drole: e.drole, notiz: grundVon(ctx) }); return { id: e.id, status: e.status, wieder: packen(nachtragBild1224(vor, await nachtragEinzeln1224(e.id))) }; },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { await projekteRepository.nachtragZurueckstellen({ id: e.id, bild: auspacken(ergebnis.wieder), akteur: wer(ctx), grund: RUECK }); },
};
/** Un Schreibrecht par domaine, une case (comme StammdatenSchirm.jsx#rechteSetzen) : seulement quand les droits viennent de la
 *  table (rechteGeladen) — sinon ils vivent dans les Stammdaten de la fenêtre ; « master » garde toujours l'écriture ; au moins
 *  une rolle (schreibRechteFehler). Rückgängig : la liste d'avant revient. Partagé avec verw (st.schreibrechteSetzen). */
export const SCHREIBRECHT_UMSCHALTEN = Object.freeze({
  entwurf: (c) => ({ bereich: txt(c.bereich), drole: txt(c.drole), an: c.an === true }),
  ausfuehren: async (e) => {
    if (!rechteGeladen()) throw new Error("Rechte nicht aus der Datenbank geladen: nur in den Stammdaten des Fensters");
    if (e.drole === "master" && !e.an) throw new Error("Administrator behält das Schreibrecht");
    const jetzt = schreibRollen(e.bereich, null);
    const neu = e.an ? [...new Set([...jetzt, e.drole])] : jetzt.filter((r) => r !== e.drole);
    const fehler = schreibRechteFehler(e.bereich, neu); if (fehler) throw new Error(fehler);
    const { supabase } = await import("../../../supabase.js");
    await schreibListeSetzen(supabase, e.bereich, jetzt, neu.includes("master") ? neu : ["master", ...neu]);
    return { vorher: jetzt.join(",") }; },
  rueckgaengig: async (e, ctx, ergebnis = {}) => {
    if (typeof ergebnis.vorher !== "string" || !ergebnis.vorher) return;
    const { supabase } = await import("../../../supabase.js");
    await schreibListeSetzen(supabase, e.bereich, schreibRollen(e.bereich, null), ergebnis.vorher.split(",")); },
});
const STRATEGIE = {
  entwurf: (c) => ({ strategie: txt(c.strategie) }),
  ausfuehren: async (e, ctx) => {
    // Comme App.jsx : « benutzerdefiniert » ouvre l'éditeur et n'écrit rien ; une stratégie inconnue n'est pas une stratégie.
    if (e.strategie === STRATEGIEN.BENUTZERDEFINIERT || !Object.values(STRATEGIEN).includes(e.strategie)) throw new Error("Unbekannte oder eigene Strategie: nur im Editor");
    const h = await baremRepository.lesen(); const letzte = Array.isArray(h) && h.length ? h[h.length - 1] : null;
    const r = await baremRepository.wechseln({ nach: { strategie: e.strategie, gewichte: gewichteFuer(e.strategie) }, wer: wer(ctx), abIso: berlinTag(new Date()) }, wer(ctx));
    if (r && r.ok === false) throw new Error("Die Auswahl wurde nicht gespeichert");
    return { vorher: letzte && letzte.nach ? letzte.nach : null }; },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { if (ergebnis.vorher) await baremRepository.wechseln({ nach: ergebnis.vorher, wer: wer(ctx), abIso: berlinTag(new Date()) }, wer(ctx)); },
};
export const PLAN_REPRISE_R2 = Object.freeze({
  // Le même geste (strategieWaehlen, App.jsx) derrière deux écrans : la même porte (baremRepository.wechseln).
  "pl.einsatzsteuerung.planungsregelnEinstellen.strategieWaehlen": STRATEGIE,
  // --- portes de module ---
  "pl.app.bestaetigungRuecknahme.waBestaetigungZuruecknehmen": WOCHE_ZURUECK,
  "pl.app.lnDossier.lnDossierPhaseSetzen": {
    entwurf: (c) => ({ key: txt(c.key), phase: txt(c.phase), rolle: txt(c.rolle) || null }),
    ausfuehren: async (e, ctx) => { await lnDossierRepository.phaseSetzen({ key: e.key, phase: e.phase, akteur: wer(ctx), rolle: e.rolle }); return { key: e.key, phase: e.phase }; },
    rueckgaengig: async (e, ctx) => { await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: RUECK }); } },
  "pl.app.lnDossier.lnDossierPhaseZuruecknehmen": {
    entwurf: (c) => ({ key: txt(c.key), rolle: txt(c.rolle) || null }), rueckGeht: mitBild,
    ausfuehren: async (e, ctx) => { const a = ((await lnDossierRepository.list()) || {})[e.key] || {}; await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: grundVon(ctx) }); return { key: e.key, wieder: packen(a.phase ? { phase: a.phase, phaseTs: a.phaseTs || null, phaseGrund: a.phaseGrund || null, korrekturFrist: a.korrekturFrist || null } : null) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { await dossierRueckweg.phaseWiederherstellen({ key: e.key, vorher: auspacken(ergebnis.wieder), akteur: wer(ctx), rolle: e.rolle, grund: RUECK }); } },
  "pl.app.planKonflikt.planKonfliktEntscheiden": {
    entwurf: (c) => ({ tag: txt(c.tag), pfad: txt(c.pfad), wahl: txt(c.wahl) }), rueckGeht: mitBild,
    ausfuehren: async (e, ctx) => { const k = (planungRepository.offeneKonflikte(e.tag) || []).find((x) => x && x.pfad === e.pfad) || null, r = await planungRepository.planKonfliktWahlSetzen(e.tag, e.pfad, e.wahl, grundVon(ctx));
      if (r && r.gesetzt === false) throw sagbar("Dieser Widerspruch ist nicht mehr offen. Nichts geändert.");
      return { tag: e.tag, pfad: e.pfad, wahl: e.wahl, wieder: packen(k) }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { await planungRepository.planKonfliktWiederOffen(e.tag, auspacken(ergebnis.wieder), e.wahl, RUECK); } },
  "pl.app.planMitAssistent.baremStrategieWaehlen": STRATEGIE,
  "pl.app.schreibrechte.schreibrechtUmschalten": SCHREIBRECHT_UMSCHALTEN,
  "pl.befehle.nachtragEinreichen.nachtragEinreichen": NACHTRAG,
  "pl.befehle.nachtragEntscheiden.nachtragEntscheiden": NACHTRAG,
  // --- raisons techniques ou légales ---
  "pl.app.schreibrechte.schreibrechteStandard": SETTER,
  "pl.app.abwesenheitTelefon.abwesenheitTelefonischErfassen": nur(GRUENDE.KANAL),
  "pl.app.antragEntscheidung.antragInPruefung": nur(GRUENDE.FENSTER_SCHREIBER),
  "pl.app.antragEntscheidung.antragGenehmigen": nur(GRUENDE.FENSTER_SCHREIBER),
  "pl.app.antragEntscheidung.antragStornieren": nur(GRUENDE.FENSTER_SCHREIBER),
  ...Object.fromEntries(["app.arbzgAusnahme.arbzgAusnahmeSetzen", "app.kontingentFreigabe.kontingentFreigeben", "app.baustellenAdressen.baustellenAdresseSetzen",
    "app.einsatzplanungEntfernen.einsatzplanungEntfernen", "app.erloesZuordnen.rechnungsNrAmKastenSetzen", "app.erloesZuordnen.rechnungsVorschlagUebernehmen",
    "app.erloesZuordnen.leistungszeitraumSetzen", "app.erloesZuordnen.leistungszeitraumZuruecksetzen", "app.ersterStart.leerStarten",
    "app.istZeitEntscheiden.istZeitBestaetigen", "app.kostenmodell.pauschaleAnlegen", "app.kostenmodell.pauschaleEntfernen", "app.kostenmodell.margeZielSetzen",
    "app.kraftstoffAuswertung.kraftstoffParameterSetzen", "app.lnKlassisch.lnGeprueft", "app.lnKlassisch.lnHakenSetzen", "app.lnKlassisch.lnAkzeptanzZuruecknehmen",
    "app.manuelleRechnung.manuelleRechnungBezahltUmschalten", "app.manuelleRechnung.manuelleRechnungEntfernen", "app.rechnungManuell.rechnungManuellErfassen",
    "app.rechnungRegister.rechnungsausgangImportieren", "app.rechnungRegister.rechnungsausgangEntfernen", "app.wocheAbrechnen.wocheAbrechnen",
    "app.zwilling.zwillingUebernehmen", "app.mitarbeiterUmbenennen.mitarbeiterUmbenennen", "app.nachweisVerwaltung.nachweisLoeschen",
    "app.meinZugang.kontoInfoSpeichern", "app.planMitAssistent.adressenErfassen", "app.planVersand.waSendezeitSetzen", "befehle.schichtAendern.schichtAendern"]
    .map((k) => [`pl.${k}`, SETTER])),
  "pl.app.excelImport.sharepointImportieren": nur(GRUENDE.IMPORT),
  "pl.app.excelImport.excelImportieren": nur(GRUENDE.IMPORT),
  "pl.app.lnKlassisch.lnSakraAnschreiben": nur(GRUENDE.FENSTER_VERSAND),
  "pl.app.materialWoche.materialTagesNachrichtSenden": nur(GRUENDE.FENSTER_VERSAND),
  "pl.app.planVersand.waPlanAnAlleSenden": nur(GRUENDE.FENSTER_VERSAND),
  ...Object.fromEntries(["app.assistentMeldung.assistentMeldungSenden", "app.assistentPlan.assistentPlanSchreiben", "app.assistentPlan.assistentPlanZuruecknehmen",
    "app.josanHandeln.josanTuerHandeln", "app.planMitAssistent.planungsassistentRelais", "einsatzsteuerung.planungsregelnEinstellen.relaisSchicken"]
    .map((k) => [`pl.${k}`, nur(GRUENDE.FENSTER_ASSISTENT)])),
  ...Object.fromEntries(["app.zugangEntziehen.zugangAktivUmschalten", "app.zugangEntziehen.zugangLoeschen", "app.zugangVergeben.zugangEinladen", "app.zugangVergeben.rollenSpeichern"]
    .map((k) => [`pl.${k}`, nur(GRUENDE.KONTO_DEMO)])),
  "pl.app.zugangVergeben.passwortZuruecksetzen": nur(GRUENDE.PASSWORT),
  "pl.app.passwortAendern.passwortAendern": nur(GRUENDE.PASSWORT),
  "pl.app.meinZugang.dispoProfilfotoHochladen": nur(GRUENDE.DATEI),
  "pl.app.meinZugang.dispoProfilfotoEntfernen": nur(GRUENDE.DATEI),
  "pl.app.materialLager.inventarArtikelSpeichern": nur(GRUENDE.VOR_ORT),
  "pl.app.optimierung.optimierungAblehnen": nur(GRUENDE.SELBST_ABLEHNEN),
  "pl.app.unterkunftBedarf.fallBeantworten": nur(GRUENDE.INHALT, 2),
  "pl.befehle.durchfuehrung.durchfuehrungAbschliessen": nur(GRUENDE.VOR_ORT),
  "pl.befehle.materialAusgabe.materialAusgeben": nur(GRUENDE.VOR_ORT),
  "pl.befehle.tankAnfrage.tankAnfrageEinreichen": nur(GRUENDE.MA_ANFRAGE),
  "pl.befehle.fahrgemeinschaft.fahrgemeinschaftBestaetigen": nur(GRUENDE.VORSCHLAG_ANSICHT, 2),
});

