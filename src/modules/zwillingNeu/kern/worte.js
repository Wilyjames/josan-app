// ZWILLING NEU — les mots de la liste, sujet par sujet (codes de règle de lib/entscheidungen.js). PUR.
// thema : le nom du groupe ; was : une chose ; folge : ce qui arrive si rien n'est fait ; geste : le verbe du bouton.
// Une règle absente d'ici garde son propre texte ; `folge` vaut alors null et l'écran n'écrit rien : jamais de conséquence inventée.
import { istRegisterLeer } from "../../ln/rechnungWochen1223.js";
const w = (thema, was, folge, geste) => Object.freeze({ thema, was, folge, geste });
const ANFORDERUNG = w("Anforderungen ohne Antwort", "Antworten auf eine Anforderung fehlen", "Die Angaben der Mitarbeiter fehlen weiter.", "Anforderung öffnen");

export const WORTE = Object.freeze({
  schicht_problem: w("Schichten mit Problem", "Eine Schicht hat ein gemeldetes Problem", "Das Problem ist bei Schichtbeginn noch da.", "Schicht öffnen"),
  schicht_unbestaetigt: w("Offene Zusagen", "Die Zusage für eine Schicht fehlt", "Bis zum Beginn ist offen, ob die Person kommt.", "Zusagen ansehen"),
  schicht_offen: w("Schichten ohne Feierabend", "Eine Schicht ist nicht beendet", "Die Arbeitszeit bleibt offen, der Leistungsnachweis kann nicht fertig werden.", "Zeiten öffnen"),
  einweisung_fehlt: w("Fehlende Einweisungen", "Die Einweisung ist nicht unterschrieben", "Die Schicht beginnt ohne unterschriebene Einweisung.", "Schicht öffnen"),
  problem_gemeldet: w("Gemeldete Probleme", "Ein Mitarbeiter hat ein Problem gemeldet", "Die Meldung bleibt ohne Antwort.", "Meldung lesen"),
  planaenderung: w("Planänderungen", "Der Plan wurde geändert", "Fahrt, Bett und Material passen vielleicht nicht mehr zum Plan.", "Plan öffnen"),
  tausch_offen: w("Schichttausch", "Ein Schichttausch wartet auf deine Entscheidung", "Beide Personen wissen nicht, wer arbeitet.", "Antrag öffnen"),
  abwesenheit_offen: w("Abwesenheiten", "Eine Abwesenheit ist nicht geklärt", "Die geplante Schicht bleibt unsicher.", "Abwesenheit öffnen"),
  krankmeldung: w("Krankmeldungen", "Eine Krankmeldung ist eingegangen", "Die geplanten Schichten bleiben ohne Ersatz.", "Abwesenheit öffnen"),
  // la règle compte toute la semaine : jours à venir et refusés compris. « Fehlt » reste au LN-Management et à la ville, qui ne comptent que ce qui est fini.
  ln_fehlt: w("Offene Leistungsnachweise der Woche", "Ein Leistungsnachweis der Woche ist offen", "Ohne Nachweis gibt es keine Rechnung für diese Stunden.", "Leistungsnachweise öffnen"),
  ln_abgelehnt: w("Abgelehnte Leistungsnachweise", "Der Leistungsnachweis wurde abgelehnt", "Ohne gültigen Nachweis gibt es keine Rechnung für diese Stunden.", "Leistungsnachweis öffnen"),
  ln_scan_ohne_zuordnung: w("Leistungsnachweise ohne Zuordnung", "Ein Leistungsnachweis gehört noch zu keiner Baustelle", "Der Nachweis zählt nicht, bis er zugeordnet ist.", "Zuordnen"),
  ln_freigabe_ohne_empfaenger: w("Leistungsnachweise ohne Empfänger", "Ein freigegebener Leistungsnachweis ist noch nicht verschickt", "Niemand kann ihn unterschreiben.", "Empfänger wählen"),
  ln_unterschrift_fehlt: w("Fehlende Unterschriften", "Auf dem Leistungsnachweis fehlt eine Unterschrift oder Seite", "Der Nachweis ist so nicht gültig.", "Leistungsnachweis öffnen"),
  ln_ruecklauf_zu_pruefen: w("Leistungsnachweise zu prüfen", "Ein Leistungsnachweis ist zurück und wartet auf deine Prüfung", "Die Rechnung für diese Stunden wartet.", "Prüfen"),
  ln_zeitbefund_offen: w("Zeiten zu klären", "Im Leistungsnachweis weichen die Zeiten ab", "Der Nachweis bleibt offen.", "Zeiten prüfen"),
  ln_zuordnung_abweichung: w("Leistungsnachweise falsch zugeordnet", "Auf dem Leistungsnachweis steht eine andere Baustelle", "Die Stunden zählen vielleicht auf der falschen Baustelle.", "Zuordnung prüfen"),
  ln_korrektur_angefordert: w("Korrekturen am Leistungsnachweis", "Für einen Leistungsnachweis ist eine Korrektur verlangt", "Der Nachweis bleibt offen.", "Korrektur öffnen"),
  rechnung_fehlt: w("Fehlende Rechnungen", "Die Rechnung für diese Woche fehlt", "Die geleistete Arbeit ist nicht abgerechnet.", "Woche öffnen"),
  rechnung_ueberfaellig: w("Überfällige Rechnungen", "Eine Rechnung ist nicht bezahlt", "Das Geld fehlt weiter.", "Rechnung öffnen"),
  stunden_ohne_lv: w("Stunden ohne LV-Position", "Geleistete Stunden haben keine Position im Leistungsverzeichnis", "Diese Stunden lassen sich so nicht abrechnen.", "Projekt öffnen"),
  nachtrag_wartet: w("Nachträge ohne Antwort", "Ein Nachtrag liegt ohne Antwort beim Kunden", "Die Mehrarbeit bleibt unbezahlt.", "Nachtrag öffnen"),
  lv_alarm: w("Projekte fast ausgeschöpft", "Das bestellte Budget ist fast verbraucht", "Weitere Stunden sind nicht mehr gedeckt.", "Projekt öffnen"),
  lv_waechter: w("Projekte fast ausgeschöpft", "Bei einem Projekt ist fast alles abgerufen", "Weitere Stunden sind nicht mehr gedeckt.", "Nachtrag prüfen"),
  kraftstoff_offen: w("Tankanfragen", "Eine Tankanfrage wartet auf deine Antwort", "Die Person kann nicht tanken.", "Anfrage öffnen"),
  beleg_fehlt: w("Fehlende Tankbelege", "Ein Tankbeleg fehlt", "Die Ausgabe bleibt ohne Beleg.", "Belege öffnen"),
  fahrzeug_bedarf: w("Fehlende Fahrzeuge", "Für einen Einsatz fehlt ein passendes Fahrzeug", "Das Team kommt so nicht zur Baustelle.", "Fahrzeug zuordnen"),
  fahrzeug_tuev_laeuft_ab: w("TÜV", "Der TÜV eines Fahrzeugs ist fällig", "Ohne gültigen TÜV darf das Fahrzeug nicht fahren.", "Fahrzeug öffnen"),
  fuehrerschein_laeuft_ab: w("Führerscheine", "Der Führerschein eines Fahrers ist am Schichttag nicht gültig", "Diese Person darf nicht fahren.", "Führerschein öffnen"),
  fahrt_nach_planaenderung: w("Fahrgemeinschaften", "Eine Fahrgemeinschaft passt nicht mehr zum Plan", "Platz oder Treffpunkt stimmen nicht.", "Fahrt öffnen"),
  unterkunft_fehlt: w("Fehlende Unterkünfte", "Für eine Schicht ist kein Bett gebucht", "Das Team hat vor Ort keinen Schlafplatz.", "Unterkunft buchen"),
  material_nicht_bereit: w("Fehlendes Material", "Material für eine Schicht ist nicht bereit", "Das Team fährt ohne dieses Material los.", "Material öffnen"),
  material_rueckgabe_ueberfaellig: w("Material nicht zurück", "Material ist nicht zurückgegeben", "Es fehlt im Lager für den nächsten Einsatz.", "Rückgabe öffnen"),
  bestand_niedrig: w("Lager fast leer", "Ein Artikel ist fast aufgebraucht", "Beim nächsten Einsatz fehlt er.", "Bestand öffnen"),
  ma_nicht_planbar: w("Mitarbeiter nicht planbar", "Einer Person fehlt ein gültiger Nachweis", "Die Sperre dafür ist eingeschaltet: Die Person kann nicht eingeplant werden.", "Nachweise öffnen"),
  pflicht_vor_einsatz: w("Pflichten vor dem Einsatz", "Vor dem Einsatz fehlt ein Pflicht-Nachweis", "Der Nachweis ist am Einsatztag nicht gültig. Gesperrt ist die Person nur, wenn die Sperre dafür eingeschaltet ist.", "Nachweis öffnen"),
  nachweis_laeuft_ab: w("Fehlende oder ablaufende Nachweise", "Ein Nachweis läuft vor einer geplanten Schicht ab", "Ab dann ist er ungültig. Gesperrt ist die Person nur, wenn die Sperre dafür eingeschaltet ist.", "Nachweis öffnen"),
  kontrolle_offen: w("Offene Kontrollen", "Eine Kontrolle ist nicht fertig", "Der Nachweis gilt noch nicht als geprüft.", "Kontrolle öffnen"),
  dokument_auffaelligkeit: w("Dokumente mit Unklarheiten", "In den Dokumenten ist etwas unklar", "Vielleicht wird eine alte Fassung benutzt.", "Dokumente öffnen"),
  bericht_kritisch: w("Kritische Berichte", "Ein kritischer Bericht ist nicht bearbeitet", "Eine mögliche Gefahr bleibt offen.", "Bericht lesen"),
  bg_anzeige_frist: w("Arbeitsunfälle", "Über die Unfallanzeige an die BG ist nicht entschieden", "Die gesetzliche Frist von drei Tagen läuft ab.", "Unfall öffnen"),
  nk_wirksamkeit_offen: w("Korrekturen zu prüfen", "Ob eine Korrektur gewirkt hat, ist nicht geprüft", "Der Mangel kann wieder auftreten.", "Abweichung öffnen"),
  nk_frist_ueberschritten: w("Überfällige Maßnahmen", "Eine Maßnahme zu einem Mangel ist überfällig", "Der Mangel besteht weiter.", "Abweichung öffnen"),
  nk_bewertung_offen: w("Neue Abweichungen", "Eine Abweichung ist noch nicht bewertet", "Vorher beginnt keine Maßnahme.", "Bewerten"),
  nk_massnahme_fehlt: w("Abweichungen ohne Maßnahme", "Zu einer Abweichung fehlt eine Maßnahme", "Der Mangel bleibt bestehen.", "Abweichung öffnen"),
  aufgabe_ueberfaellig: w("Überfällige Aufgaben", "Eine Aufgabe ist überfällig", "Wer darauf wartet, kommt nicht weiter.", "Aufgabe öffnen"),
  aufgabe_blockiert: w("Blockierte Aufgaben", "Eine Aufgabe ist blockiert", "Sie bleibt stehen, bis jemand entscheidet.", "Aufgabe öffnen"),
  kette_schritt_wartet: w("Schritte in Abläufen", "Ein Schritt wartet auf dich", "Der Ablauf bleibt bei dir stehen.", "Schritt öffnen"),
  frist_droht: w("Nahe Fristen", "Eine Frist läuft bald ab", "Danach ist die Sache überfällig.", "Öffnen"),
  traeger_ohne_recht: w("Fehlende Rechte", "Eine Person kann ihren Schritt nicht öffnen", "Kommt der Schritt zu ihr, bleibt er liegen.", "Rechte öffnen"),
  // ce que les assistants de l'app publient dans la même file (zwillingZustand/assistenten.js)
  besetzung_abweichung: w("Besetzung weicht ab", "Die Besetzung passt nicht zum Auftrag", "Auf der Baustelle sind zu viele oder zu wenige Personen.", "Plan öffnen"),
  fahrgemeinschaft_problem: w("Probleme mit der Fahrt", "Eine Fahrgemeinschaft hat ein Problem", "Das Team kommt vielleicht nicht an.", "Fahrt öffnen"),
  kraftstoff_plausibilitaet: w("Tankbelege zu prüfen", "Ein Tankvorgang wirkt ungewöhnlich", "Eine falsche Ausgabe bleibt unbemerkt.", "Tankvorgang öffnen"),
  ln_pruefscore: w("Leistungsnachweise mit Fragen", "Ein Leistungsnachweis hat offene Fragen", "Die Rechnung für diese Stunden wartet.", "Leistungsnachweis öffnen"),
  statistik_massnahme: w("Maßnahmen aus der Statistik", "Eine Maßnahme ist fällig", "Die Zahlen verbessern sich nicht.", "Maßnahme öffnen"),
  unterkunft_leerstand: w("Leere Unterkünfte", "Eine Unterkunft steht leer", "Sie kostet weiter Miete.", "Unterkunft öffnen"),
  lohn_ist_abweichung: w("Lohn", "Im Lohn ist etwas zu klären", null, "Lohn öffnen"),
  lohn_abrechnung_ungesehen: w("Lohn", "Im Lohn ist etwas anzusehen", null, "Öffnen"),
  lohn_pruefung: w("Lohn", "Im Lohn ist etwas zu prüfen", null, "Lohn öffnen"),
  monat_nicht_abschliessbar: w("Monatsabschluss", "Der Monat lässt sich noch nicht abschließen", "Der Abschluss des Monats verschiebt sich.", "Monat öffnen"),
  // les événements que le serveur écrit lui-même (zwilling_ereignis_titel) : leur titre finit par une date ou un renvoi, la carte dit déjà le jour
  ausfall: w("Schichten ohne Besetzung", "Eine Schicht hat keine Besetzung", "Zum Beginn der Schicht fehlt jemand.", "Schicht besetzen"),
  panne: w("Pannen", "Ein Fahrzeug hat eine Panne", "Ohne Ersatz kommt das Team nicht zur Baustelle.", "Fahrzeug öffnen"),
  neuer_auftrag: w("Neue Aufträge", "Ein neuer Auftrag ist da", "Die Baustelle ist zum Start nicht vorbereitet.", "Auftrag öffnen"),
  baustellenende: w("Baustellen am Ende", "Eine Baustelle geht zu Ende", "Der Abschluss bleibt liegen.", "Abschluss öffnen"),
  aufnahme: w("Neue Mitarbeiter", "Ein neuer Mitarbeiter fängt an", "Der Einstieg ist nicht vorbereitet.", "Einstieg öffnen"),
  nachweis_ablauf: w("Nachweise zu erneuern", "Ein Nachweis läuft bald ab", "Ab dann ist er ungültig. Gesperrt ist die Person nur, wenn die Sperre dafür eingeschaltet ist.", "Nachweis öffnen"),
  sperrpause: w("Entfallene Sperrpausen", "Eine Sperrpause entfällt", "Einsatz, Fahrt und Unterkunft bleiben umsonst geplant.", "Einsatz prüfen"),
  chat_problem: w("Probleme aus dem Chat", "Im Baustellen-Chat steht ein Problem", "Die Meldung bleibt ohne Antwort.", "Meldung lesen"),
  arbeitsunfall: w("Arbeitsunfälle", "Ein Arbeitsunfall ist gemeldet", "Die gesetzliche Frist von drei Tagen läuft ab.", "Unfall öffnen"),
  sicherheitsrisiko: w("Sicherheitsrisiken", "Ein Sicherheitsrisiko ist gemeldet", "Die Gefahr bleibt offen.", "Meldung öffnen"),
  auftrag_offen: w("Aufträge aus dem Tagesbericht", "Ein Auftrag aus dem Tagesbericht wartet auf dich", "Niemand hat ihn übernommen.", "Auftrag öffnen"),
  anforderung_ueberfaellig_bestaetigung: ANFORDERUNG, anforderung_ueberfaellig_ln: ANFORDERUNG, anforderung_ueberfaellig_kraftstoff: ANFORDERUNG,
  anforderung_ueberfaellig_verfuegbarkeit: ANFORDERUNG, anforderung_ueberfaellig_anschlaege: ANFORDERUNG, anforderung_ueberfaellig_checkliste: ANFORDERUNG,
});
const LEER = w("Weitere Hinweise", null, null, "Öffnen");
/** Le préavis du serveur : une autre chose de la file, dont l'échéance est aujourd'hui ou demain. */
export const VORWARNUNG = "frist_droht";
/** Ces mots de la coque ne disent rien à personne (zwillingZustand/zustand.js) : la liste ne les montre pas. */
export const LEERE_URSACHE = /^(Gemeldet im gemeinsamen Zustand|Ereignis — betrifft dich)$/;
/** Ces règles n'ont pas de phrase à elles : le titre du fait dit déjà de quoi il s'agit (l'étape, l'échéance, l'ordre donné). */
export const EIGENER_TEXT = new Set(["kette_schritt_wartet", "frist_droht", "auftrag_offen"]);
/** Un titre de l'app, lisible : la partie après « — » et les points de liaison partent au deuxième niveau (`warum`). */
export const kurzText = (t) => String(t || "").split(/\s+—\s+/)[0].replace(/\s+·\s+/g, ", ").trim();
/** « … fällt am 24.12.2026 aus » : la carte écrit déjà ce jour en dessous ; un autre jour reste dans la phrase. */
export const ohneTag = (titel, tag) => (tag ? String(titel).replace(` am ${tag}`, "") : String(titel));
/** L'alarme du LV-Wächter porte dans son titre « Projekt · Los N: LV fast verbraucht (…) — Nachtrag prüfen » : le lieu d'un côté, une phrase simple de l'autre. Autre forme : null. */
export function lvSatz(titel) {
  const m = /^LV-Wächter\s*·\s*(.+?):\s*(.+)$/.exec(String(titel || "").trim()); if (!m) return null;
  const mehr = /über dem LV|erschöpft|überschritten/.test(m[2]), ganz = /ganz verbraucht/.test(m[2]), fast = /fast verbraucht/.test(m[2]); if (!mehr && !ganz && !fast) return null;
  return { wo: m[1].replace(/\s+·\s+/g, ", "), was: mehr ? "Mehr geleistet als bestellt" : ganz ? "Alles Bestellte ist abgerufen" : "Fast alles ist abgerufen", geste: /Nachtrag läuft/.test(m[2]) ? "Beim Nachtrag nachfassen" : mehr || ganz ? "Nachtrag beantragen" : "Nachtrag prüfen" };
}
/** Une échéance dépassée n'est plus « bientôt » ni « fällig » : « ist abgelaufen », comme l'écran Entscheidungen. Avant : « läuft bald ab ». */
const ABLAUF = Object.freeze({ fahrzeug_tuev_laeuft_ab: "Der TÜV eines Fahrzeugs" });
export const ablaufWort = (regel, frist, heute, zustand = null) => (ABLAUF[regel] && zustand === "ohne" ? "Das TÜV-Datum eines Fahrzeugs fehlt" : ABLAUF[regel] && frist ? `${ABLAUF[regel]} ${frist < heute ? "ist abgelaufen" : "läuft bald ab"}` : null);
/** La suite d'un délai passé : « läuft ab » serait faux à côté de « Überfällig seit ». (RADAR 26.12) */
const UNGUELTIG = "Der Nachweis ist ungültig. Gesperrt ist die Person nur, wenn die Sperre dafür eingeschaltet ist.";
const FOLGE_VORBEI = Object.freeze({ nachweis_laeuft_ab: UNGUELTIG, nachweis_ablauf: UNGUELTIG, bg_anzeige_frist: "Die gesetzliche Frist von drei Tagen ist vorbei.", arbeitsunfall: "Die gesetzliche Frist von drei Tagen ist vorbei." });
export const folgeVon = (regel, frist, heute, sonst) => (frist && frist < heute && FOLGE_VORBEI[regel]) || sonst;
export const wortVon = (regel) => (Object.prototype.hasOwnProperty.call(WORTE, regel) ? WORTE[regel] : LEER);
/** Une cause pour tous les Kästen (ln/rechnungWochen1223.js) : ses propres mots. */
const REGISTER = w("Rechnungsregister", "Rechnungsregister ist leer", "Die App sieht nicht, was schon abgerechnet ist.", "Rechnungen öffnen");
/** A6 26.12 : « wartet auf deine Entscheidung » stand auch bei sechs Profilen, die nichts entscheiden. Wer nur mitliest, liest, was offen ist. */
const FREMD = Object.freeze({ tausch_offen: "Ein Schichttausch ist noch nicht entschieden", ln_ruecklauf_zu_pruefen: "Ein Leistungsnachweis ist zurück und noch nicht geprüft", kraftstoff_offen: "Eine Tankanfrage ist noch nicht beantwortet" });
export const fremdWort = (regel, was) => (FREMD[regel] && was === WORTE[regel].was ? FREMD[regel] : was);
/** Une règle, deux mesures (lib/entscheidungen.js, `quellen`) : le compte de la semaine (« …:gesamt ») d'abord, puis, une fois le Postfach-Radar lu, les Schichten confirmées sans LN, par Baustelle. 16 puis 4 : ce ne sont pas les mêmes choses, les mots le disent. */
const RADAR = Object.freeze({ ln_fehlt: w("Bestätigte Schichten ohne Leistungsnachweis", "Für eine bestätigte Schicht fehlt der Leistungsnachweis", WORTE.ln_fehlt.folge, WORTE.ln_fehlt.geste) });
/** Eine Regel, drei Lücken : die Worte sagen, welche. */
const NK_LUECKE = Object.freeze({ frist: w("Maßnahmen ohne Frist", "Eine Maßnahme zu einem Mangel hat keine Frist", "Niemand merkt, wenn sie liegen bleibt.", "Abweichung öffnen"), wirkung: w("Korrekturen ohne Wirkung", "Eine Korrektur hat nicht gewirkt, eine neue Maßnahme fehlt", "Der Mangel besteht weiter.", "Abweichung öffnen") });
export const wortZu = (f, regel = f.regel) => (regel === "nk_massnahme_fehlt" && NK_LUECKE[f.stand] ? NK_LUECKE[f.stand] : regel === "rechnung_fehlt" && istRegisterLeer(f) ? REGISTER : RADAR[regel] && (f.baustelle || f.wo || /:baustelle:/.test(String(f.id))) ? RADAR[regel] : wortVon(regel));

/** Un cas du Planspiel (sa sorte) → la règle de la Lage qui dit la même chose, et s'il en porte TOUS les faits (`alle`) ou un seul. Sans ligne ici : un cas que seul le Planspiel calcule. */
export const SORTE = Object.freeze({
  "Zusage fehlt": ["schicht_unbestaetigt", true], "Leistungsnachweis fehlt": ["ln_fehlt", true], "Leistungsnachweis zu prüfen": ["ln_ruecklauf_zu_pruefen", true], "Rechnung fehlt": ["rechnung_fehlt", true],
  "Tankbeleg fehlt": ["beleg_fehlt", true], "Tankanfrage offen": ["kraftstoff_offen", true], "Antrag offen": ["abwesenheit_offen", true], "Dokument-Auffälligkeit": ["dokument_auffaelligkeit", true],
  "Schicht nicht beendet": ["schicht_offen", true], Planänderung: ["planaenderung", true], "Rolle ohne Recht": ["traeger_ohne_recht", true], Lohn: ["lohn_ist_abweichung", true], "Neuer Auftrag": ["neuer_auftrag", true],
  "TÜV abgelaufen": ["fahrzeug_tuev_laeuft_ab", false], "Fahrzeug benötigt": ["fahrzeug_bedarf", false], "Pflicht vor dem Einsatz": ["pflicht_vor_einsatz", false], "Nachweis abgelaufen": ["nachweis_laeuft_ab", false],
  "Material nicht bereit": ["material_nicht_bereit", false], Unterkunft: ["unterkunft_fehlt", false], "Stunden ohne LV-Position": ["stunden_ohne_lv", false], "Aufgabe überfällig": ["aufgabe_ueberfaellig", false], "Panne oder Schaden": ["panne", false],
});

/** Une sorte du Planspiel qui n'est pas lue ne manque qu'à qui la porte : le Fuhrpark n'attend pas les Tankanfragen. Sans ligne ici : dite à tous. */
const el = ["einsatzleiter"], fp = ["fuhrpark"], vw = ["verwaltung"], lnb = ["lnb"], kr = ["kraftstoff"];
export const SORTE_BEI = Object.freeze({
  "Niemand eingeteilt": el, "Stelle unbesetzt": el, "Zusage fehlt": el, "Zusage abgelehnt": el, "Absage gemeldet": el, "Schicht nicht beendet": el, Planänderung: el, "Kein passendes Fahrzeug": fp, "Fahrzeug benötigt": fp, "TÜV abgelaufen": fp, "Panne oder Schaden": [...fp, ...el],
  "Pflicht vor dem Einsatz": vw, "Nachweis abgelaufen": vw, "Antrag offen": vw, "Dokument-Auffälligkeit": [...vw, "qm"], "Leistungsnachweis fehlt": lnb, "Leistungsnachweis zu prüfen": lnb, "Rechnung fehlt": [...lnb, ...vw], "Tankbeleg fehlt": kr, "Tankanfrage offen": kr,
  Unterkunft: ["unterkunft"], "Material nicht bereit": ["material"], "Stunden ohne LV-Position": ["projektmanager"], "Aufgabe überfällig": ["teamleiter"], "Rolle ohne Recht": ["master"], Lohn: ["lohn"], "Neuer Auftrag": ["projektmanager"],
});
