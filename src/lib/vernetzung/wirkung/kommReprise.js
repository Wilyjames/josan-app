// ============================================================
//  VERNETZUNG V6.reprise · komm (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Messages : envoi au 4 quand la porte sait le retirer (kommServer.alleSenden ↔ teamServer.alleZurueckziehen,
//  gruppenServer.senden ↔ zurueckziehen), sinon 3 ; l'id de la nouvelle Nachricht est tirée UNE fois dans le brouillon
//  (un rejeu ne double rien). Quand la porte exige l'identité du compte qui écrit (`ich`, `meinIch`, un `msg` objet), le
//  Zwilling n'a pas cette identité hors de la vue : brouillon (2).
//  Aufgaben : les portes de la Koordination (todoSpeichern ↔ todoLoeschen, prüfen ↔ Prüfung aufheben, Organisation ↔
//  zurückziehen) ; Ordnen : archivieren, merken, stumm, anheften (an ↔ aus, ≤ 4) ; löschen, beenden : ≤ 3.
//  Restent plafonnés : « gelesen » (le fait de lire), Sprachnachricht (micro), Push (l'appareil), persönliche Angaben
//  (Status, Name, Stimme, Zusage, Bestätigung), Mitteilungen (setMsgs de la fenêtre), Glocke (données de la fenêtre),
//  Check-in (fait vor Ort), Demodaten.
//  Chargé seulement par komm.js (clé vernetzung:wirkung_komm_1217) : clé AUS → rien de neuf.
// ============================================================
import { kommServer, alleInhalt } from "../../../modules/dispoteam/kommServer.js";
import { teamServer } from "../../../modules/chat/teamRechte.js";
import { gruppenServer, neueGruppenNachrichtId } from "../../../modules/chat/gruppen.js";
import { neueAlleId } from "../../../modules/chat/alleKanal.js";
import { chatRepository } from "../../../modules/chat/repository.js";
import { chatArchiv } from "../../../modules/dispoteam/komm/chatArchiv.js";
import { chatMerker } from "../../../modules/dispoteam/komm/chatMerker.js";
import { dmStumm } from "../../../modules/dispoteam/komm/dmStumm.js";
import { postfachAktionen } from "../../../modules/dispoteam/komm/postfachAktionen.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { fensterSchritt } from "../fensterServer1223.js";   // C2-PLAFONDS lot 4
import { anforderungenRepository } from "../../../modules/anforderungen/anforderungen.js";
import { grundVon, wer, rolleVon } from "../wer.js";
import { aufgabePruefbar } from "./aufgabePruefbar1223.js"; import { koordGeste } from "./koordRueck1224.js"; import { mitBild, sagbar } from "../../rueckBild1224.js"; import { kommRueckweg } from "../../../modules/chat/rueckweg1224.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const RUECK = "Rückgängig (Zwilling)";
const GELESEN_SCHON = "Die Nachricht ist dann schon bei den Leuten und lässt sich nicht zurückholen: nur nach Ja";

export const KOMM_GRUENDE = Object.freeze({
  GELESEN: "„Gelesen“ ist ein Fakt: nur wer gelesen hat, meldet es",
  IDENTITAET: "Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor",
  SPRACHE: "Eine Sprachnachricht nimmt ein Mensch mit dem Mikrofon auf",
  GERAET: "Push erlaubt nur das Gerät des Menschen (Berechtigung des Browsers)",
  PERSON: "Eine persönliche Angabe (Status, Name, Stimme, Zusage, Bestätigung) gibt nur die Person selbst",
  FENSTER_MSGS: "Die Mitteilungen leben im Zustand des offenen Fensters (setMsgs, App.jsx): kein Schreibweg außerhalb",
  GLOCKE: "Läuft in der Glocke der offenen Ansicht, mit deren Stammdaten und Wochen (NotificationBell, App.jsx): kein Schreibweg außerhalb",
  PLAN_FENSTER: "Folgt dem Plan des offenen Fensters (PlanEdit, App.jsx): kein Schreibweg außerhalb",
  OBJEKT: "Die Porte nimmt ein ganzes Objekt der Ansicht (Profil, Vorschlag, Nachricht, Schulung): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  VOR_ORT: "Ein Fakt vor Ort (Check-in, Ankunft): nur wer dort war, stellt ihn fest",
  NAMENS: "Handlung der Abteilung selbst: der Zwilling schreibt nicht in ihrem Namen",
  DEMO: "Kein Vorführtermin ist gespeichert: Demodaten legt der Zwilling nicht ungefragt an",
  MA: "Handlung des Mitarbeiters selbst",
  LEITUNG: "Ob eine Nachricht aus „Alle“ weg muss, entscheidet nur ein Mensch der Leitung",
  SERVER: "Der Server archiviert beantwortete Fäden selbst, 30 Tage nach der letzten Antwort",
});
const G = KOMM_GRUENDE;
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: GELESEN_SCHON, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });
/** JUMEAU-2 24.12 : un geste du chat avec son retour au serveur (modules/chat/rueckweg1224.js) ; `alt` = la porte d'avant la migration. */
const zurueckBar = (art, alt, feld = "id") => ({ entwurf: (c) => ({ [feld]: txt(c[feld]) }), rueckGeht: mitBild,
  ausfuehren: async (e, ctx) => { const grund = grundVon(ctx); return { [feld]: e[feld], wieder: await kommRueckweg.mit(art, e[feld], () => alt(e[feld], grund), { text: art === "alle_entfernt" ? grund : null }) }; },
  rueckgaengig: async (e, ctx, erg = {}) => { await kommRueckweg.zurueck(erg.wieder); } });
const nimm = (praefix, namen, wert) => Object.fromEntries(namen.map((n) => [`km.${praefix}${n}`, wert]));

// --- briques partagées ---
const ALLE_SENDEN = paar((c) => ({ id: txt(c.id) || neueAlleId(), text: txt(c.text) }),
  async (e) => { if (!e.text) throw new Error("Text fehlt"); await kommServer.alleSenden(e.id, alleInhalt(e.text)); return { id: e.id }; },
  async (e) => { await teamServer.alleZurueckziehen(e.id); });
const GRUPPE_SENDEN = paar((c) => ({ gruppe: txt(c.gruppe), id: txt(c.id) || neueGruppenNachrichtId(), text: txt(c.text) }),
  async (e) => { if (!e.text) throw new Error("Text fehlt"); await gruppenServer.senden(e.gruppe, e.id, e.text, false); return { id: e.id }; },
  async (e) => { await gruppenServer.zurueckziehen(e.id); });
const GRUPPE_ANLEGEN = { ...paar((c) => ({ name: txt(c.name), typ: txt(c.typ) || "allgemein", mitglieder: txt(c.mitglieder) }),
  async (e) => { const r = await gruppenServer.anlegen(e.name, e.typ, liste(e.mitglieder)), id = txt(r && (r.id || r)); return { id, wieder: await kommRueckweg.gruppeAngelegt(id) }; },
  async (e, ctx, erg = {}) => { await kommRueckweg.zurueck(erg.wieder); }), rueckGeht: mitBild };
const STATUS = (status) => koordGeste({ entwurf: (c) => ({ id: txt(c.id) }), liste: "todos", tuer: "todoStatus", args: (e, ctx) => [{ id: e.id, status, wer: wer(ctx), grund: grundVon(ctx) }], raus: (e) => ({ id: e.id, status }) });   // JUMEAU-2 24.12 : avec retour
const AUFGABE_NEU = (quelle) => paar((c) => ({ titel: txt(c.titel), besitzerRolle: txt(c.besitzerRolle), beschreibung: txt(c.beschreibung), prioritaet: txt(c.prioritaet) || "wichtig" }),
  async (e, ctx) => { const t = await koordinationRepository.todoSpeichern({ ...e, quelle, zugewiesenVon: wer(ctx) }); return { id: txt(t && t.id) }; },
  async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await koordinationRepository.todoLoeschen(ergebnis.id, RUECK); });
const ARCHIV_KONV = { entwurf: (c) => ({ konvId: txt(c.konvId), drole: txt(c.drole) || null }), rueckGeht: (x) => !!(x && x.am),   // déjà archivé avant nous : rien à rouvrir
  ausfuehren: async (e, ctx) => { const r = await chatRepository.archivieren(e.konvId, { akteur: wer(ctx), drole: e.drole, grund: grundVon(ctx) }); if (r && r.fehler) throw new Error("Faden fehlt: nichts archiviert"); if (r && r.nurAnsicht) throw new Error("Diesen Faden darfst du nur ansehen: nichts archiviert"); return { konvId: e.konvId, am: (r && !r.schon && r.archiviertAm) || null }; },
  rueckgaengig: async (e, ctx) => { const r = await chatRepository.reaktivieren(e.konvId, { akteur: wer(ctx), drole: e.drole }); if (r && r.nurAnsicht) throw sagbar("Diesen Faden darfst du nur ansehen: nichts geöffnet."); } };
/** C2-PLAFONDS lot 4 (23.12., clé zwilling:fenster_server_1223) : le serveur trouve le fil et l'archive ; l'app ne le lance pas elle-même (plafond 1) et sait le rouvrir. */
const FADEN_SERVER = { entwurf: (c) => ({ konvId: txt(c.konvId), letzte: txt(c.letzte) }), deckel: 1, deckelGrund: G.SERVER,
  ausfuehren: (e) => fensterSchritt("km.mitteilungen.fadenArchivieren.fadenArchivieren", e), rueckgaengig: async (e, ctx) => { await chatRepository.reaktivieren(e.konvId, { akteur: wer(ctx) }); } };
/** 25.12. (ZWILLING-SMART-3) : « An „Alle“ schreiben » hat diese Folge ; auf Stufe 4 wäre die eben geschriebene Nachricht nach 24 Stunden wieder verschwunden. */
const ALLE_ENTFERNEN = nur(G.LEITUNG);   // ohne Tür : auch ein schon wartender Auftrag entfernt nichts mehr

export const KOMM_REPRISE = Object.freeze({
  // ---------- notifications ----------
  ...nimm("notifications.glockeDispoBearbeiten.", ["alsGelesenMarkieren", "zurKenntnisBestaetigen"], nur(G.GELESEN)),
  ...nimm("notifications.glockeDispoBearbeiten.", ["ablehnen", "erinnern", "relaisBeantworten"], nur(G.GLOCKE)),
  "km.notifications.glockeDispoBearbeiten.erledigteAufraeumen": nur(G.OBJEKT, 2),
  "km.notifications.demoSeed.demoNotificationsSeeden": nur(G.DEMO),
  // ---------- chat ----------
  "km.chat.maTeamHeute.teamHeldCheckin": nur(G.MA),
  "km.chat.dispoAntwortet.dispoAlsGelesen": nur(G.GELESEN),
  "km.chat.dispoAntwortet.dispoSenden": nur(G.IDENTITAET, 2),
  "km.chat.abteilungPostfach.abteilungAntworten": nur(G.IDENTITAET, 2),
  "km.chat.abteilungPostfach.abteilungArchivieren": ARCHIV_KONV,
  "km.chat.alleModeration.alleEntfernen": ALLE_ENTFERNEN,
  "km.chat.alleModeration.alleNachrichtEntfernen": ALLE_ENTFERNEN,
  ...nimm("chat.alleProfil.", ["alleProfilSetzen", "gruppeProfilSetzen", "dispoteam.alleProfilSetzen"], nur(G.OBJEKT, 2)),
  "km.chat.gruppeUnterweisung.gruppeAnlegen": GRUPPE_ANLEGEN,
  "km.chat.gruppeUnterweisung.gruppeVerwalten": paar((c) => ({ gruppe: txt(c.gruppe), hinzu: txt(c.hinzu), weg: txt(c.weg) }),
    async (e) => { await gruppenServer.mitgliederSetzen(e.gruppe, liste(e.hinzu), liste(e.weg)); return { gruppe: e.gruppe }; },
    async (e) => { await gruppenServer.mitgliederSetzen(e.gruppe, liste(e.weg), liste(e.hinzu)); }),
  "km.chat.gruppeUnterweisung.gruppeSenden": GRUPPE_SENDEN,
  "km.chat.faedenVerschieben.faedenVerschieben": nur(G.PLAN_FENSTER),
  "km.chat.faktFaden.faktFadenSenden": nur(G.IDENTITAET, 2),
  // ---------- mitteilungen (setMsgs de la fenêtre) ----------
  "km.mitteilungen.maNachrichtBeantworten.gelesenQuittieren": nur(G.GELESEN),
  ...nimm("mitteilungen.", ["maNachrichtBeantworten.nachrichtAnMaSenden", "maNachrichtBeantworten.nachrichtBearbeiten", "anAlle.anAlleSenden"], nur(G.FENSTER_MSGS)),
  "km.mitteilungen.fadenArchivieren.fadenArchivieren": FADEN_SERVER,
  // ---------- todo (portes de la Koordination) ----------
  "km.todo.selbstAufgabe.selbstAufgabeAnlegen": AUFGABE_NEU("selbst"),
  ...nimm("todo.", ["selbstAufgabe.aufgabeStarten", "vorschlagUebernehmen.aufgabeStarten", "zugewieseneAufgabeBearbeiten.aufgabeStarten"], STATUS("in_arbeit")),
  ...nimm("todo.", ["selbstAufgabe.aufgabeErledigtMelden", "vorschlagUebernehmen.aufgabeErledigtMelden", "zugewieseneAufgabeBearbeiten.aufgabeErledigtMelden"], STATUS("erledigt")),
  "km.todo.vorschlagUebernehmen.vorschlagUebernehmen": nur(G.OBJEKT, 2),
  "km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen": koordGeste({ entwurf: (c) => ({ id: txt(c.id), organisationDeadline: txt(c.organisationDeadline) }),
    liste: "todos", tuer: "todoOrganisation", args: (e, ctx) => [{ id: e.id, organisationDeadline: e.organisationDeadline, wer: wer(ctx) }] }),
  "km.todo.aufgabeZuweisen.aufgabeZuweisen": AUFGABE_NEU("zugewiesen"),
  "km.todo.aufgabePruefen.aufgabePruefen": { vierAugen: true, vorJa: aufgabePruefbar, ...paar((c) => ({ id: txt(c.id) }),
    async (e, ctx) => { await koordinationRepository.todoStatus({ id: e.id, status: "geprueft", wer: wer(ctx) }); return { id: e.id }; },
    async (e, ctx) => { await koordinationRepository.todoPruefungAufheben({ id: e.id, wer: rolleVon(ctx), grund: RUECK }); }) },
  "km.todo.aufgabeWiederoeffnen.aufgabeWiederoeffnen": STATUS("offen"),
  "km.todo.berichtAnDieLeitung.berichtSenden": nur(G.NAMENS),
  // ---------- dispoteam ----------
  ...nimm("dispoteam.", ["alleMitarbeiter.alleGelesen", "aufgabeErledigen.direktnachrichtGelesen", "chatOrdnen.baustellenChatGelesen", "chatOrdnen.mitteilungGelesen",
    "direktnachrichtEmpfangen.direktnachrichtGelesen", "ganzesTeam.gruppeGelesen", "mitarbeiterFaden.maFadenGelesen", "teamGruppe.teamGruppeGelesen"], nur(G.GELESEN)),
  "km.dispoteam.alleMitarbeiter.alleSenden": ALLE_SENDEN,
  "km.dispoteam.alleMitarbeiter.alleGratulieren": ALLE_SENDEN,
  "km.dispoteam.alleMitarbeiter.alleReagieren": paar((c) => ({ id: txt(c.id), emoji: txt(c.emoji) }),
    async (e) => { if (!e.emoji) throw new Error("Emoji fehlt"); await kommServer.alleReagieren(e.id, e.emoji); return { id: e.id }; },
    async (e) => { await kommServer.alleReagieren(e.id, null); }),
  "km.dispoteam.alleMitarbeiter.alleErledigt": zurueckBar("alle_erledigt", (id) => kommServer.alleErledigt(id)),
  "km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen": zurueckBar("alle_geloescht", (id) => teamServer.alleZurueckziehen(id)),
  "km.dispoteam.anfragen.postfachArchivieren": ARCHIV_KONV,
  "km.dispoteam.anfragen.anforderungenErinnern": drei((c) => ({ ids: txt(c.ids) }), async (e) => { const n = await anforderungenRepository.erinnern(liste(e.ids)); return { erinnert: Number(n) || 0 }; }),
  "km.dispoteam.anfragen.aufgabeUebernehmen": nur(G.IDENTITAET, 2),
  "km.dispoteam.anheften.nachrichtAnheften": paar((c) => ({ quelle: txt(c.quelle), id: txt(c.id), an: c.an !== false }),
    async (e) => { await kommServer.anheften(e.quelle, e.id, e.an); return { id: e.id }; },
    async (e) => { await kommServer.anheften(e.quelle, e.id, !e.an); }),
  "km.dispoteam.aufgabeErledigen.aufgabeErledigtDirekt": STATUS("erledigt"),
  "km.dispoteam.aufgabeGeben.aufgabeGeben": nur(G.IDENTITAET, 2),
  "km.dispoteam.chatOrdnen.chatArchivieren": paar((c) => ({ zeile: txt(c.zeile), an: c.an !== false }),
    async (e) => { await chatArchiv.setzen(e.zeile, e.an); return { zeile: e.zeile }; }, async (e) => { await chatArchiv.setzen(e.zeile, !e.an); }),
  "km.dispoteam.chatOrdnen.chatMerken": paar((c) => ({ zeile: txt(c.zeile), art: txt(c.art), an: c.an !== false }),
    async (e) => { await chatMerker.setzen(e.zeile, e.art, e.an); return { zeile: e.zeile }; }, async (e) => { await chatMerker.setzen(e.zeile, e.art, !e.an); }),
  "km.dispoteam.chatOrdnen.dmStummSchalten": paar((c) => ({ partner: txt(c.partner), an: c.an !== false }),
    async (e) => { await dmStumm.setzen(e.partner, e.an); return { partner: e.partner }; }, async (e) => { await dmStumm.setzen(e.partner, !e.an); }),
  "km.dispoteam.chatOrdnen.nachrichtMarkieren": nur(G.OBJEKT, 2),
  "km.dispoteam.chatOrdnen.weiterleiten": nur(G.IDENTITAET, 2),
  ...nimm("dispoteam.", ["checkinKorrektur.checkinKorrigieren", "checkinPruefung.checkinKorrekturUebernehmen", "checkinPruefung.checkinKorrekturVerwerfen"], nur(G.VOR_ORT)),
  ...nimm("dispoteam.", ["direktnachricht.direktnachrichtSenden", "direktnachricht.direktnachrichtZuruecknehmen", "direktnachrichtEmpfangen.reagierenDirekt",
    "direktnachrichtEmpfangen.frageBeantworten", "erinnerung.direktnachrichtSenden", "erinnerung.erinnerungAbsagen", "ganzesTeam.gruppeSenden", "ganzesTeam.gruppeReagieren",
    "ganzesTeam.nachrichtBearbeiten", "ganzesTeam.gruppeNachrichtLoeschen", "ganzesTeam.gruppeStumm", "mitarbeiterFaden.maNachrichtSenden",
    "showroomUebernahme.nachrichtenUebernehmen"], nur(G.IDENTITAET, 2)),
  ...nimm("dispoteam.", ["direktnachricht.sprachnachrichtDirekt", "ganzesTeam.gruppeSprachnachricht"], nur(G.SPRACHE)),
  "km.dispoteam.direktnachrichtEmpfangen.empfehlungAlsAufgabe": AUFGABE_NEU("zugewiesen"),
  "km.dispoteam.ganzesTeam.gruppeErinnerungErledigt": zurueckBar("gruppe_erledigt", (id) => kommServer.gruppeErledigt(id)),
  ...nimm("dispoteam.", ["namenVerwalten.anzeigenameFuerAndere", "profil.statusSetzen", "profil.anzeigenameSetzen", "umfrage.umfrageAbstimmen", "umfrage.terminZusagen",
    "teamGruppe.teamGruppeBestaetigen"], nur(G.PERSON)),
  ...nimm("dispoteam.", ["profil.pushAktivieren", "profil.pushDeaktivieren"], nur(G.GERAET)),
  "km.dispoteam.schulung.schulungZuweisen": nur(G.OBJEKT, 2),
  "km.dispoteam.schulung.schulungArchivieren": zurueckBar("schulung_archiviert", (id) => postfachAktionen.schulungArchivieren(id, {})),
  "km.dispoteam.teamGruppe.teamGruppeAnlegen": GRUPPE_ANLEGEN,
  "km.dispoteam.teamGruppe.teamGruppeSenden": GRUPPE_SENDEN,
  "km.dispoteam.teamGruppe.teamGruppeNachrichtLoeschen": zurueckBar("gruppe_nachricht_geloescht", (id) => gruppenServer.zurueckziehen(id)),
  "km.dispoteam.teamGruppe.teamGruppeVerlassen": zurueckBar("gruppe_verlassen", (id) => gruppenServer.verlassen(id), "gruppe"),
  "km.dispoteam.umfrage.umfrageAnlegen": drei((c) => ({ faden: txt(c.faden), id: txt(c.id) || neueGruppenNachrichtId(), frage: txt(c.frage), optionen: txt(c.optionen), mehrfach: c.mehrfach === true }),
    async (e) => { const o = liste(e.optionen); if (!e.frage || o.length < 2) throw new Error("Frage und mindestens zwei Antworten"); await kommServer.umfrageAnlegen(e.faden, e.id, e.frage, o, e.mehrfach); return { id: e.id }; }),
  "km.dispoteam.umfrage.umfrageBeenden": zurueckBar("umfrage_beendet", (id) => kommServer.umfrageSchliessen(id)),
});
