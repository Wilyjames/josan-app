// ============================================================
//  Z0 · 24.12.2026 — CE QUE JOSAN PEUT FAIRE D'UNE CHOSE QUI ATTEND (V5 §4.3 et §5). PUR.
//  Une chose de la liste commune, ou une ligne de la fiche d'un profil → la phrase d'un ordre que Josan sait déjà exécuter
//  (assistent/handelnBuero.js, handelnEmpfaenger.js), avec la personne, la Baustelle et la semaine de la chose. Aucun ordre neuf, aucune porte neuve :
//  la phrase pose sa carte (à qui, quel texte), et rien ne part sans le « Ja ».
//   · `ergaenzen` : il manque une chose que seule la personne sait (une date, une plaque) ; la phrase attend dans le champ.
//   · une chose qu'un autre métier porte : la question part à ce métier, la réponse revient (Staffelstab).
//   · rien trouvé, ou pas le droit : null, le bouton n'existe pas.
//  Le texte d'une question ne porte jamais le nom d'un document : il peut dire une visite médicale.
// ============================================================
import { ansichtenVon, darfSchreiben } from "../../../lib/roles.js";
import { regelVon } from "../../../lib/entscheidungen.js";
import { anzeigeTag, isoWeek } from "../../../lib/dates.js";
import { istRegisterLeer } from "../../ln/rechnungWochen1223.js";

const s = (v) => String(v ?? "").trim();
const A = (wort, satz, mehr = {}) => ({ wort, satz, ...mehr });
/** Les métiers, comme Josan les reconnaît dans « Frag … : ». */
export const FRAG = Object.freeze({ lohn: "die Lohnbuchhaltung", verwaltung: "die Verwaltung", einsatzleiter: "die Einsatzleitung", fuhrpark: "den Fuhrpark", kraftstoff: "den Kraftstoff", material: "das Material",
  lnb: "das LN-Management", projektmanager: "den Projektmanager", unterkunft: "die Unterkunft", fahrgemeinschaft: "die Fahrgemeinschaft", qm: "das Qualitätsmanagement", statistiker: "den Statistiker", teamleiter: "den Teamleiter", chefin: "die Geschäftsführung" });

const tagVon = (e) => { const m = /^\d{4}-\d{2}-\d{2}/.exec(s(e.tag)); return m ? m[0] : ""; };
const am = (e) => (tagVon(e) ? ` am ${anzeigeTag(tagVon(e))}` : "");
const kw = (e) => (tagVon(e) ? ` der KW ${isoWeek(new Date(`${tagVon(e)}T12:00:00Z`))}` : "");
const einer = (e) => ((e.anzahl || 1) === 1 ? s(e.person) : "");
const ort = (e) => (s(e.wo) && s(e.wo) !== s(e.person) ? s(e.wo).replace(/:/g, " ") : "");
const plakette = (e) => (/\b[A-ZÄÖÜ]{1,3}-[A-ZÄÖÜ]{1,2}\s?\d{1,4}\b/u.exec([e.wo, e.was, e.warum, e.person].map(s).join(" ")) || [])[0] || "";
const bald = (e, jetzt) => !tagVon(e) || tagVon(e) >= new Date(jetzt).toISOString().slice(0, 10);

const POSTEN = { sicht: ["plan"], recht: ["plan"], satz: (e, j) => (bald(e, j) ? A("Besetzen lassen", `Fülle die offenen Posten${kw(e) || " der Woche"}.`) : null) };
const ERSATZ = { sicht: ["plan"], recht: ["plan"], satz: (e, j) => (einer(e) && tagVon(e) && bald(e, j) ? A("Ersatz suchen", `Such einen Ersatz für ${einer(e)}${am(e)}.`) : null) };
const AUSFALL = { ...ERSATZ, satz: (e, j) => ERSATZ.satz(e, j) || POSTEN.satz(e, j) };
const NACHWEIS = { sicht: ["dokumente"], recht: ["verwaltung"], satz: (e) => (einer(e) && s(e.dokument) ? A("Anfordern", `Fordere das Dokument ${s(e.dokument)} von ${einer(e)} an.`) : A("Alle erinnern", "Erinnere alle, deren Nachweis bald abläuft.")) };
const BESTAETIGEN = { sicht: ["unbest"], satz: (e) => (einer(e) ? A("Erinnern", `Erinnere ${einer(e)} an die Bestätigung der Schicht${am(e)}.`) : A("Alle erinnern", "Erinnere alle, die noch nicht bestätigt haben.")) };
const LN = { sicht: ["ln"], recht: ["ln", "ln_anforderung"], satz: (e) => A("Anmahnen", `Mahne die fehlenden Leistungsnachweise${kw(e)} an.`) };
const MASSNAHME = { sicht: ["abweichungen"], recht: ["nichtkonformitaet_massnahme"], satz: (e) => A("Maßnahme anlegen", `Lege eine Maßnahme${ort(e) ? ` zu ${ort(e)}` : ""} an: `, { ergaenzen: true }) };
const IST = { sicht: ["plan", "lohnauto"], recht: ["plan", "lohn"], satz: () => A("Ist-Zeiten anfordern", "Fordere die fehlenden Ist-Zeiten an.") };
const TANK = { sicht: ["fuel"], recht: ["kraftstoff"], satz: (e) => A("Vorbereiten", `Bereite die Entscheidung über ${einer(e) ? `die Tankanfrage von ${einer(e)}` : "eine Tankanfrage"} vor.`) };
const BELEG = { sicht: ["fuel"], recht: ["kraftstoff", "lohn"], satz: (e) => A("Anfordern", einer(e) ? `Fordere die fehlenden Tankbelege von ${einer(e)} an.` : "Fordere die fehlenden Tankbelege an.") };
const RUECKGABE = { sicht: ["matverfolgung", "material"], recht: ["material"], satz: () => A("Anmahnen", "Mahne die überfälligen Rückgaben an.") };
const FAHRZEUG_EINER = { sicht: ["fzzuord", "fzliste"], recht: ["fuhrpark"], satz: (e, j) => (einer(e) && tagVon(e) && bald(e, j) ? A("Fahrzeug zuweisen", `Weise ${einer(e)}${am(e)} ein Fahrzeug zu, Kennzeichen `, { ergaenzen: true }) : null) };
const FAHRZEUG = [FAHRZEUG_EINER, { sicht: ["fzzuord", "fzliste"], recht: ["fuhrpark"], satz: (e, j) => (bald(e, j) ? A("Freie Fahrzeuge zuteilen", `Teile${am(e)} allen ohne Auto ein freies Fahrzeug zu.`) : null) }];
const schreib = (sicht, recht, text) => ({ sicht, recht, satz: (e) => (einer(e) ? A("Person fragen", `Schick ${einer(e)} eine Nachricht: ${text(e)}`) : null) });
/** Bei der eigenen Sache fragt Josan den, der die Antwort hat ; die Sache eines anderen geht zu ihrem Träger (« Nachfragen »). */
const frag = (an, wort, text, sicht = null) => ({ fragt: an, sicht, eigen: true, satz: (e) => A(wort, `Frag ${FRAG[an]}: ${text(e, `${ort(e) ? ` in ${ort(e)}` : ""}${am(e)}`)}`) });
const LN_FRAGE = (text) => frag("einsatzleiter", "Einsatzleitung fragen", text, ["ln"]);
// SMART-1 26.12 (« utile ») : plusieurs personnes, ou personne de nommé. La même affaire va jusqu'au bout : le nombre, le lieu et le jour, au métier qui a la réponse ; un appui, rien à compléter.
/** « Bei einem Fahrer » · « Bei 3 Fahrern » : le nombre de la ligne, jamais un autre. */
const zahl = (e, ein, viele) => ((e.anzahl || 1) > 1 ? `${e.anzahl} ${viele}` : ein);
/** Le lieu d'une ligne qui réunit plusieurs cas : seulement une Baustelle ; « zuerst: X, bis … » ne nomme que le premier. */
const stelle = (e) => { const w = s(e.wo), z = /^zuerst:\s*([^,]+)/u.exec(w); if (z) return `, zuerst in ${s(z[1])},`; return !w || e.woArt === "objekt" || e.woArt === "person" || w === s(e.person) || /^\d+ Zusagen offen$/u.test(w) ? "" : ` in ${w.replace(/:/g, " ")}`; };
const mehrere = (an, wort, text, sicht) => ({ fragt: an, sicht, eigen: true, satz: (e) => A(wort, `Frag ${FRAG[an]}: ${text(e, `${stelle(e)}${stelle(e).endsWith(",") ? "" : am(e)}`)}`) });
const ANTWORT = [schreib(["showroom"], null, () => "Zu einer Anfrage der Disposition ist deine Antwort noch offen. Bitte schau in die App."),
  mehrere("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `${zahl(e, "Eine Anfrage", "Anfragen")}${wo} ${(e.anzahl || 1) > 1 ? "sind" : "ist"} noch ohne Antwort. Wer fasst nach?`, ["showroom"])];
const GENEHMIGEN = { sicht: ["urlaubverw"], recht: ["antraege", "verwaltung"], satz: () => A("Vorbereiten", "Bereite die Genehmigung eines Urlaubs vor.") };

const PROBLEM = schreib(["msgs"], null, (e) => `Dein Problem${am(e)} ist gelesen. Bitte antworte kurz.`);
const FAHRTEN = { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: (e, j) => (tagVon(e) && bald(e, j) ? A("Fahrten anpassen", `Pass die Fahrgemeinschaften${am(e)} an den Plan an.`) : null) };
const NACHTRAG = { sicht: ["projekte"], recht: ["nachtrag"], satz: (e) => A("Nachtrag erfassen", `Trag einen Nachtrag${ort(e) ? ` für ${ort(e).split(",")[0]}` : ""} ein: `, { ergaenzen: true }) };
const titel = (e) => (e.regel === "aufgabe" ? s(e.was) : e.woArt === "objekt" && (e.anzahl || 1) === 1 ? s(e.wo) : "").replace(/[„“”]/g, "");
const AUFGABE = { sicht: ["todos"], satz: (e) => (titel(e) ? A("Frist verschieben", `Verschieb die Aufgabe „${titel(e)}“ auf `, { ergaenzen: true }) : null) };

/** Les tâches de tous (Teamleiter, « Aufgaben aller Abteilungen ») : à la personne, sinon à tous ceux que cela touche. */
const ALLE_AUFGABEN = (text, sonst) => [{ sicht: ["todosall"], satz: (e) => (einer(e) ? A("Person fragen", `Schick ${einer(e)} eine Nachricht: Deine Aufgabe${titel(e) ? ` „${titel(e)}“` : ""} ${text}`) : null) }, { sicht: ["todosall"], ...sonst }];

// S2 24.12 (ordre du Chef : « Josan doit faire tous les gestes ») : les sortes qui n'ouvraient encore que l'écran.
const UNTERSCHRIFT = { sicht: ["ln"], recht: ["ln", "ln_anforderung"], satz: (e) => (ort(e) ? A("Unterschrift anfordern", `Fordere die Unterschrift des Kunden für ${ort(e)} an.`) : null) };
const WEITER = { sicht: ["todos"], satz: (e) => A("Als Aufgabe geben", `Gib die Aufgabe „${(titel(e) || s(e.was) || "Schritt im Ablauf").replace(/[„“”"]/g, "")}“ an die Abteilung `, { ergaenzen: true }) };
const zwei = (text, sicht = null) => [frag("verwaltung", "Verwaltung fragen", text, sicht), frag("chefin", "Geschäftsführung fragen", text, sicht)];
const SIMULIEREN = { sicht: ["lohnmonat", "lohnauto"], recht: ["lohn"], satz: () => A("Abschluss simulieren", "Simuliere den Abschluss ohne die offenen Punkte.") };

// SMART-1 26.12 : « Erinnere Max an die Bestätigung … » demande le droit du plan ; Lohn et QM voyaient le bouton et recevaient un refus. Sans ce droit : le même rappel, comme message à la personne.
const ERINNERN = [{ ...BESTAETIGEN, recht: ["plan"] }, { sicht: ["unbest"], satz: (e) => (einer(e) ? A("Erinnern", `Schick ${einer(e)} eine Nachricht: Bitte bestätige deine Schicht${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} in der App.`) : null) }, BESTAETIGEN];

/** La règle d'une chose → l'ordre ; plusieurs : le premier que ce profil a le droit de donner. */
export const JE_REGEL = Object.freeze({
  schicht_unbestaetigt: ERINNERN, anforderung_ueberfaellig_bestaetigung: ERINNERN,
  ausfall: POSTEN, posten: POSTEN, niemand: POSTEN, abgesagt: AUSFALL, absage_gemeldet: AUSFALL, abwesend: AUSFALL,   // les sortes du Planspiel (planspielFassung/direkt, `sorteId`)
  schicht_problem: [ERSATZ, frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Was ist die Ursache bei der Schicht mit Problem${wo}?`, ["plan"])], abwesenheit_offen: [ERSATZ, GENEHMIGEN],
  // S5 24.12 : ces choses n'avaient qu'un lien
  einweisung_fehlt: [schreib(["plan"], ["plan"], (e) => `Für deinen Einsatz${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} ist deine Einweisung noch offen. Bitte melde dich bei der Einsatzleitung.`),
    mehrere("teamleiter", "Teamleiter fragen", (e, wo) => `Bei ${zahl(e, "einer Schicht", "Schichten")}${wo} fehlt die Einweisung. Wer weist die Leute vor Schichtbeginn ein?`, ["plan"])],
  problem_gemeldet: [schreib(["msgs"], null, (e) => `Danke für deine Meldung${ort(e) ? ` zu ${ort(e)}` : ""}. Ist das Problem noch offen?`),
    mehrere("teamleiter", "Teamleiter fragen", (e, wo) => `${zahl(e, "Ein Problem", "Probleme")}${wo} ${(e.anzahl || 1) > 1 ? "sind" : "ist"} gemeldet. Was ist noch offen?`, ["msgs"])],
  ln_abgelehnt: [schreib(["ln"], ["ln"], (e) => `Dein Leistungsnachweis${ort(e) ? ` für ${ort(e)}` : ""}${am(e)} wurde abgelehnt. Bitte lade eine neue Fassung hoch.`), LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} wurde abgelehnt. Wer holt ihn neu ein?`)],
  ln_unterschrift_fehlt: [UNTERSCHRIFT, LN_FRAGE((e, wo) => `Auf dem Leistungsnachweis${wo} fehlt eine Unterschrift oder eine Seite. Wer holt sie nach?`)],
  ln_scan_ohne_zuordnung: [{ sicht: ["ln", "postfach", "datencenter"], recht: ["dateien"], satz: () => A("Zuordnen", "Ordne einen Scan der Baustelle zu: ", { ergaenzen: true }) }, LN_FRAGE((e, wo) => `Zu welcher Schicht gehört der Leistungsnachweis ohne Zuordnung${wo}?`)],
  ln_zuordnung_abweichung: LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} nennt eine andere Baustelle als der Plan. Was stimmt?`),
  ln_korrektur_angefordert: LN_FRAGE((e, wo) => `Für den Leistungsnachweis${wo} wurde eine Korrektur verlangt. Welche Angabe stimmt?`),
  ln_freigabe_ohne_empfaenger: frag("projektmanager", "Projektmanager fragen", (e, wo) => `An wen beim Kunden geht der Leistungsnachweis${wo}?`, ["ln"]),
  lohn_ist_abweichung: frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Die Ist-Stunden${einer(e) ? ` von ${einer(e)}` : ""}${wo} weichen vom Plan ab. Welche Zeiten stimmen?`, ["lohnmonat", "lohnauto"]),
  material_nicht_bereit: [{ sicht: ["material"], recht: ["material"], satz: () => A("Meldung bearbeiten", "Bearbeite eine Meldung über nicht erhaltenes Material.") }, frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Das Material für die Schicht${wo} ist noch nicht bereit. Bis wann wird es gebraucht?`, ["material"])],
  dokument_auffaelligkeit: frag("verwaltung", "Verwaltung fragen", () => "Im Datencenter ist ein Dokument auffällig. Könnt ihr es prüfen?", ["datencenter"]),
  nk_wirksamkeit_offen: frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Hat die Korrektur zur Abweichung${wo} gewirkt?`, ["abweichungen"]),
  lv_alarm: [NACHTRAG, frag("chefin", "Geschäftsführung fragen", (e) => `Das LV-Budget${ort(e) ? ` in ${ort(e)}` : ""} ist fast ausgeschöpft. Soll ein Nachtrag gestellt werden?`, ["projekte"])],
  anforderung_ueberfaellig_ln: LN, anforderung_ueberfaellig_kraftstoff: BELEG,
  anforderung_ueberfaellig_verfuegbarkeit: ANTWORT, anforderung_ueberfaellig_anschlaege: ANTWORT, anforderung_ueberfaellig_checkliste: ANTWORT,
  ln_fehlt: LN, beleg_fehlt: BELEG, kraftstoff_offen: TANK, material_rueckgabe_ueberfaellig: RUECKGABE,
  nachweis_laeuft_ab: NACHWEIS, ma_nicht_planbar: NACHWEIS, pflicht_vor_einsatz: NACHWEIS,
  monat_nicht_abschliessbar: IST,
  nk_frist_ueberschritten: MASSNAHME, nk_bewertung_offen: MASSNAHME, nk_massnahme_fehlt: MASSNAHME,
  unterkunft_fehlt: [schreib(["unterkunft"], ["unterkunft"], (e) => `Für deinen Einsatz${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} ist noch kein Bett gebucht. Brauchst du eins?`),
    mehrere("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Für ${zahl(e, "eine Schicht", "Schichten")}${wo} ist keine Unterkunft gebucht. Wer braucht ein Bett?`, ["unterkunft"])],
  fuehrerschein_laeuft_ab: [schreib(["fzfuehrerschein"], ["fuhrpark"], () => "Dein Führerschein läuft ab oder ist abgelaufen. Bitte melde dich beim Fuhrpark."),
    mehrere("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Bei ${zahl(e, "einer geplanten Fahrt", "geplanten Fahrten")}${wo} hat der Fahrer keinen gültigen Führerschein. Wer fährt stattdessen?`, ["fzfuehrerschein"])],
  fahrt_nach_planaenderung: [{ sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: (e, j) => (ort(e) && tagVon(e) && bald(e, j) ? A("Besatzung informieren", `Informiere die Besatzung für ${ort(e)}${am(e)}: Der Plan hat sich geändert, deine Fahrt wird geprüft.`) : null) },
    { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: () => A("Fahrten prüfen", "Prüfe die Fahrten nach einem Ersatz.") }],
  fahrzeug_tuev_laeuft_ab: [{ sicht: ["fzwartung"], recht: ["fuhrpark"], satz: (e) => (plakette(e) ? A("Termin eintragen", `Lege einen TÜV-Termin für ${plakette(e)} an am `, { ergaenzen: true }) : null) },
    mehrere("einsatzleiter", "Einsatzleitung fragen", (e) => `Bei ${zahl(e, "einem Fahrzeug", "Fahrzeugen")} läuft der TÜV ab. An welchem Tag ${(e.anzahl || 1) > 1 ? "können sie" : "kann es"} in die Werkstatt?`, ["fzwartung"])],
  fahrzeug_bedarf: FAHRZEUG, fahrzeug: FAHRZEUG,
  // P1 24.12 (c4/josan-alertes-1224) : le reste des sortes de la Lage. Une liste : le premier ordre que ce profil a le droit de donner.
  schicht_offen: { ...IST, satz: (e) => (einer(e) ? A("Ist-Zeiten anfordern", `Fordere die Ist-Zeiten von ${einer(e)} an.`) : IST.satz(e)) },
  ln_zeitbefund_offen: [schreib(["ln"], ["ln"], (e) => `Deine Zeiten${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} passen nicht zum Leistungsnachweis. Bitte antworte kurz, wann du gearbeitet hast.`),
    mehrere("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Bei ${zahl(e, "einem Leistungsnachweis", "Leistungsnachweisen")}${wo} passen die Zeiten nicht zum Plan. Welche Zeiten stimmen?`, ["ln"])],
  chat_problem: PROBLEM, sperrpause: { ...PROBLEM, sicht: ["plan"], recht: ["plan"], satz: (e, j) => (einer(e) && bald(e, j) ? A("Person informieren", `Schick ${einer(e)} eine Nachricht: Die Sperrpause${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} entfällt. Deine Schicht wird geprüft.`) : null) },
  krankmeldung: AUSFALL, besetzung_abweichung: { ...POSTEN, satz: (e, j) => (/zu viel/iu.test(`${s(e.was)} ${s(e.warum)}`) ? null : POSTEN.satz(e, j)) },
  planaenderung: FAHRTEN, fahrgemeinschaft_problem: FAHRTEN,
  rechnung_fehlt: [{ fragt: "verwaltung", nur: ["lnb", "statistiker", "chefin", "einsatzleiter", "projektmanager"], satz: (e) => A("Verwaltung fragen", istRegisterLeer(e) ? "Frag die Verwaltung: Wann wird das Rechnungsregister in die App eingelesen?" : `Frag die Verwaltung: Ist die Rechnung${ort(e) ? ` für ${ort(e)}` : ""}${kw(e)} schon geschrieben, und welche Nummer hat sie?`) },
    { fragt: "lnb", nur: ["verwaltung"], satz: (e) => A("LN-Management fragen", istRegisterLeer(e) ? "Frag das LN-Management: Wann wird das Rechnungsregister in die App eingelesen?" : `Frag das LN-Management: Ist die Rechnung${ort(e) ? ` für ${ort(e)}` : ""}${kw(e)} schon geschrieben, und welche Nummer hat sie?`) }],
  rechnung_ueberfaellig: { fragt: "verwaltung", nur: ["chefin", "statistiker", "lnb"], satz: (e) => A("Verwaltung fragen", `Frag die Verwaltung: Ist die überfällige Rechnung${ort(e) ? ` für ${ort(e)}` : ""} bezahlt oder angemahnt?`) },
  lv_waechter: NACHTRAG,
  nachtrag_wartet: [{ fragt: "projektmanager", nur: ["chefin", "statistiker", "einsatzleiter", "lnb", "verwaltung"], satz: (e) => A("Projektmanager fragen", (e.anzahl || 1) > 1 ? `Frag ${FRAG.projektmanager}: Was sagen die Kunden zu den ${e.anzahl} offenen Nachträgen?` : `Frag ${FRAG.projektmanager}: Hat der Kunde zu dem offenen Nachtrag schon geantwortet?`) },
    frag("chefin", "Geschäftsführung fragen", (e) => `${zahl(e, "Ein Nachtrag liegt", "Nachträge liegen")} ohne Antwort beim Kunden. Wer fragt dort nach?`, ["projekte"])],
  kraftstoff_plausibilitaet: schreib(["fuel"], ["kraftstoff"], (e) => `Zu deinem Tankvorgang${am(e)} brauchen wir noch den Kilometerstand und die Quittung.`),
  panne: { sicht: ["fzwartung"], recht: ["fuhrpark"], satz: (e) => (plakette(e) ? A("Werkstatt-Termin", `Lege einen Werkstatt-Termin für ${plakette(e)} an am `, { ergaenzen: true }) : null) },
  bestand_niedrig: { fragt: "chefin", nur: ["material"], satz: (e) => A("Bestellung fragen", `Frag die Geschäftsführung: Darf ich ${ort(e) || "den fehlenden Artikel"} nachbestellen? Der Bestand ist unter der Mindestmenge.`) },
  neuer_auftrag: { sicht: ["projekte"], recht: ["projekte"], satz: (e) => (ort(e) ? A("Baustelle anlegen", `Lege die Baustelle ${ort(e)} aus dem Auftrag an.`) : null) },
  baustellenende: { sicht: ["projekte"], recht: ["projekte"], satz: (e) => (ort(e) ? A("Abschluss prüfen", `Schließ die Baustelle ${ort(e)} ab.`) : null) },
  aufnahme: { sicht: ["schulungen", "stamm", "dokumente"], recht: ["verwaltung"], satz: (e) => (einer(e) ? A("Unterweisungen zuweisen", `Weise ${einer(e)} die Pflichtunterweisungen zu.`) : null) },
  nachweis_ablauf: NACHWEIS, sicherheitsrisiko: MASSNAHME, bericht_kritisch: MASSNAHME,
  aufgabe: AUFGABE, aufgabe_ueberfaellig: [AUFGABE, ...ALLE_AUFGABEN("ist überfällig. Bis wann ist sie erledigt?", { satz: () => A("Alle erinnern", "Erinnere alle an ihre fälligen Aufgaben.") })],
  aufgabe_blockiert: [AUFGABE, ...ALLE_AUFGABEN("kommt nicht weiter. Was fehlt dir?", { fragt: "einsatzleiter", eigen: true, satz: (e) => A("Einsatzleitung fragen", `Frag die Einsatzleitung: ${zahl(e, "Eine Aufgabe kommt", "Aufgaben kommen")} nicht weiter. Wer kann helfen?`) })],
  // S2 24.12 : un vrai geste de Wily d'abord ; sinon la question au métier qui sait. Plus aucune sorte n'ouvre seulement l'écran.
  tausch_offen: [schreib(["plan"], ["plan"], (e) => `Zu deinem Schichttausch${am(e)}: Mit wem tauschst du, und ist die andere Person einverstanden?`), frag("teamleiter", "Teamleiter fragen", (e, wo) => `Ein Schichttausch${wo} wartet auf die Entscheidung. Wer tauscht mit wem?`), frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Ein Schichttausch${wo} wartet auf die Entscheidung. Wer tauscht mit wem?`)],
  ln_ruecklauf_zu_pruefen: LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} ist vom Kunden zurück. Stimmen die Stunden mit eurer Schicht?`),
  ln_pruefscore: LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} hat offene Fragen. Welche Zeiten stimmen?`),
  kontrolle_offen: [schreib(["msgs"], null, (e) => `Dein Nachweis${ort(e) ? ` für ${ort(e)}` : ""}${am(e)} ist noch nicht fertig geprüft. Bis wann ist er abgeschlossen?`), frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Die Kontrolle${wo} ist noch nicht fertig. Wer schließt sie ab?`)],
  bg_anzeige_frist: zwei((e, wo) => `Über die Unfallanzeige an die Berufsgenossenschaft${wo} ist noch nicht entschieden. Die Frist von drei Tagen ${e.seit ? "ist vorbei" : "läuft"}. Wer meldet?`),
  arbeitsunfall: zwei((e, wo) => `Ein Arbeitsunfall${wo} ist gemeldet. Ist die Unfallanzeige vorbereitet?`),
  auftrag_offen: WEITER, kette_schritt_wartet: WEITER, ablauf: WEITER,
  traeger_ohne_recht: zwei((e) => `${einer(e) || "Eine Person"} kann den eigenen Schritt im Ablauf nicht öffnen: Es fehlt ein Recht. Wer gibt es frei?`),
  statistik_massnahme: [MASSNAHME, frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Die Maßnahme${wo} aus der Statistik ist fällig. Wie weit ist sie?`)],
  unterkunft_leerstand: frag("einsatzleiter", "Einsatzleitung fragen", (e) => `Die Unterkunft${ort(e) ? ` ${ort(e)}` : ""} steht leer. Wird sie in den nächsten Wochen gebraucht?`, ["unterkunft"]),
  lohn_pruefung: SIMULIEREN, lohn_abrechnung_ungesehen: SIMULIEREN,
  stunden_ohne_lv: { fragt: "einsatzleiter", satz: (e) => A("Einsatzleitung fragen", `Frag die Einsatzleitung: Zu welcher LV-Position gehören die Stunden${ort(e) ? ` in ${ort(e)}` : " ohne Zuordnung"}?`) },
});
/** Une ligne de « Dein Tag » que la file ne porte pas (fiche.js, `rechner`) → l'ordre. */
export const JE_ZEILE = Object.freeze({
  posten: { ...POSTEN, satz: () => A("Besetzen lassen", "Fülle die offenen Posten der Woche.") },
  durchfuehrung: IST, eilig: TANK,
  protokoll: { sicht: ["fzprotokoll"], recht: ["fuhrpark"], satz: () => A("Anfordern", "Fordere die fehlenden Protokolle an.") },
  antraege: GENEHMIGEN,
  platz: { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: () => A("Fahrt bestätigen", "Bestätige eine Fahrt.") },
  kosten: { fragt: "einsatzleiter", satz: () => A("Einsatzleitung fragen", "Frag die Einsatzleitung: Zu welcher Baustelle gehören die Kosten ohne Zuordnung?") },
});

/** Le même droit que le geste lui-même : l'écran au menu, l'écriture du domaine. */
function darf(x, profil, schreibRechte) {
  if (x.fragt && (x.fragt === profil || (x.nur && !x.nur.includes(profil)))) return false;
  let sicht = []; try { sicht = ansichtenVon(profil) || []; } catch { return false; }
  if (x.fragt) return !x.sicht || x.sicht.some((v) => sicht.includes(v));
  return x.sicht.some((v) => sicht.includes(v)) && (!x.recht || x.recht.some((b) => { try { return darfSchreiben(b, profil, schreibRechte || undefined); } catch { return false; } }));
}
const rechne = (x, e, profil, jetzt, rechte) => { for (const o of Array.isArray(x) ? x : x ? [x] : []) { const a = !(o.eigen && e.meins === false) && darf(o, profil, rechte) ? o.satz(e, jetzt) : null; if (a) return a; } return null; };

/** Une chose de la liste commune (`wasLiegtBei`) → { wort, satz, ergaenzen? } ou null. */
export function auftragFuer(profil, e, { jetzt = Date.now(), schreibRechte = null } = {}) {
  if (!e || !profil || profil === "mitarbeiter") return null;
  const regel = e.vor ? s(e.vor).split(":")[0] : e.regel, eigen = rechne(JE_REGEL[regel], e, profil, jetzt, schreibRechte); if (eigen) return eigen;   // `vor` : une Frist proche, le geste de la chose elle-même
  const r = regelVon(regel), an = r && r.besitzer;
  if (e.meins !== false || !an || an === profil || !FRAG[an] || !s(r.text)) return null;
  const wo = [einer(e), ort(e), tagVon(e) ? anzeigeTag(tagVon(e)) : ""].filter(Boolean).join(", ");
  return A("Nachfragen", `Frag ${FRAG[an]}: Wie ist der Stand bei „${s(r.text).replace(/:/g, "")}“${wo ? ` (${wo})` : ""}?`);
}
/** Une ligne de « Dein Tag » (tag.js) → pareil ; plusieurs cas : sans nom. */
export function auftragFuerZeile(profil, z, opt = {}) {
  if (!z || z.art !== "offen" || z.stand) return null;
  const jetzt = opt.jetzt || Date.now(); if (JE_ZEILE[z.id]) return rechne(JE_ZEILE[z.id], {}, profil, jetzt, opt.schreibRechte);
  for (const regel of z.regeln || []) { const a = rechne(JE_REGEL[regel], { regel }, profil, jetzt, opt.schreibRechte); if (a) return a; }
  return null;
}
