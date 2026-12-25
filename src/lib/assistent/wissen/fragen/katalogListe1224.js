// ============================================================
//  JOSAN · DER GANZE KATALOG VON WILY ALS LISTE (S1, 24.12.2026) : für das Modell davor (S5) und für jeden, der wissen will, was Wily beantwortet. PUR.
//  Eine Zeile je Thema : id, Titel, ein Satz, die Angaben, die der Leser wirklich liest, wer es fragen darf, wo es steht. Nichts von Hand : alles kommt aus LESER, KATALOG, SAETZE, THEMEN und den Rechten.
//  Die Datei `katalog-wily-1224.json` daneben ist diese Liste ; `WILY_KATALOG=bauen npx vitest run …/katalog-liste-1224.test.js` schreibt sie neu, derselbe Test hält sie aktuell.
// ============================================================
import { LESER } from "./leser/index.js";
import { ALLE_FRAGEN, darfFrage, MIT_PERSON } from "./index.js";
import { FUEHRT_NICHT } from "./leser/fuehrtNicht.js";
import { SAETZE, themaSatz } from "../../themenSatz1224.js";
import { THEMEN } from "../../themen1224.js";
import { BUERO_PROFILE } from "../szenario.js"; import { SMART_KATALOG } from "../../../smart/katalog.js"; import { KATALOG_AUFTRAG_1219 } from "../../auftragKatalog1219.js"; import { ansichtenVon } from "../../../roles.js";
const KATALOG = new Map(ALLE_FRAGEN.map((e) => [e.id, e]));

const DING = { P: "person", F: "fahrzeug", B: "baustelle", K: "kunde", J: "projekt", H: "haus", M: "artikel" };
const LIEST = [["person", /istPerson|leuteDer|f\.person/], ["baustelle", /istOrt|ortWort|f\.baustelle/], ["zeit", /zeitraum\(|zeitDer\(|tagDer\(|frist\(|f\.zeit/], ["kunde", /f\.kunde/], ["fahrzeug", /istFz|wagen\(|f\.fahrzeug|fahrzeugDer/], ["haus", /f\.haus|hausDer/], ["artikel", /f\.artikel|artikelDer/], ["projekt", /projektDer|projekteDerFrage|f\.projekt/], ["rangfolge", /f\.viel|f\.wenig|@meist|schwelle\(/]];
const beispiel = (s) => themaSatz(s, { P: "Max Muster", F: "Bus 5", B: "Bahnhof Muster", K: "Kunde Muster", J: "Projekt Muster", H: "Haus Muster", M: "Handlampe" });
/** Themen ohne Satz im Katalog : so fragt man sie. */
const SO_FRAGT_MAN = {
  "plan-f50": ["Wann ist das nächste Mal Nachtschicht in Musterstadt?", "Wie viele Leute sind nächste Woche nachts draußen?", "An welchem Tag im Januar arbeiten die meisten?", "Wie viele Tage am Stück arbeitet Max Muster?", "Wo fehlen am Wochenende noch Leute?", "Um wie viel Uhr geht es morgen in Musterstadt los?"],
  "lohn-f23": ["Wie hoch ist der Nachtzuschlag in Prozent?", "Bei wem ist kein Stundensatz eingetragen?", "Wann hat Max Muster zuletzt mehr Geld bekommen?", "Hat noch jemand einen Stundensatz unter 16 Euro?", "Wie viele Tage Verpflegungspauschale je Mann?"],
  "lohn-f24": ["Wer hat mehr als 48 Stunden in der letzten Woche gemacht?", "Passen bei Max Muster die gearbeiteten Stunden zu den geplanten?", "Wer hat an den Stunden von Max Muster etwas geändert?"],
  "lohn-f25": ["Läuft bei Max Muster noch die Lohnfortzahlung oder zahlt schon die Krankenkasse?", "Wie viele Urlaubstage sind bei Max Muster im Dezember bezahlt?"],
  "lohn-f26": ["Wie hoch ist der höchste Vorschuss dieses Jahr?"],
  "lohn-f27": ["Zeig mir alle Abrechnungen von Max Muster dieses Jahr"],
  "frei-f1": ["Für welchen Kunden arbeiten wir morgen?", "Was hat Cleo Musterfeld diese Woche gemacht?"],
  "frei-f2": ["Welche Baustellen haben keinen Treffpunkt?", "Welche Schichten haben keine Uhrzeit?"],
  "frei-f3": ["Welche LN sind älter als zwei Wochen?", "Wer muss den LN von Musterstadt Gbf schicken?"],
  "frei-f4": ["Welche Abweichung ist die schlimmste?", "Welche Maßnahme wartet auf Prüfung?"],
  "frei-f5": ["Welcher Auftrag endet diesen Monat?", "Was kostet Projekt Übung Eins?"],
  "frei-f6": ["Gibt es Probleme bei den Fahrten?", "Ist die Fahrt nach Beispielhausen Bf bestätigt?"],
  "frei-f7": ["Welche Mitarbeiter haben keine Telefonnummer?"],
  "frei-f8": ["Welche Funktion fehlt am Freitag?", "Wie viele Leute brauchen wir für Beispielhausen Bf?"],
  "frei-f9": ["Wann ist die nächste Übergabe?", "Welche Buchung muss ich verlängern?"],
  "ma-f30": ["Hat sich mein Plan geändert?", "Wurde meine Schicht abgesagt?"],
  "ma-f91": ["Welche Daueraufträge laufen?"],
  "ma-f92": ["Was habe ich zuletzt gefragt?"],
  "ma-f93": ["Ist die KI an?"],
  "nb-f1": ["Wer ist am längsten nicht eingeplant?"],
  "nb-f2": ["Wie lange geht die Schicht in Beispielhausen Bf?", "Wann fangen wir morgen an?"],
  "nb-f3": ["Wie viele Nächte war Cleo Musterfeld im Hotel?", "Wie viele Nächte war Sverre im November auswärts?"],
  "nb-f4": ["Welcher Mitarbeiter hat noch nie in Beispielhausen Bf gearbeitet?", "Welcher Mitarbeiter hat noch nie in Bahnhof Muster gearbeitet?"],
  "nb-f5": ["Wie viele Leute sitzen im Auto von Cleo Musterfeld?", "Wie viele Leute sitzen im Auto von Max Muster?"],
  "nb-f6": ["Was habe ich heute genehmigt?"],
  "nb-f7": ["Welche Tankungen sind ohne Schicht?"],
  "nb-f8": ["Wie viele Tankanfragen gab es diese Woche?"],
  "nb-f9": ["Welche Belege sind doppelt?", "Gibt es Belege, die doppelt eingereicht wurden?"],
  "nb-f10": ["Welche Baustelle hat die meisten offenen LN?"],
  "nb-f11": ["Was habe ich heute geprüft?"],
  "nb-f13": ["Welche Rolle darf den Plan schreiben?"],
  "nb-f14": ["Welche Daten fehlen?"],
  "nb-f16": ["Welche Lehren haben wir gezogen?"],
  "nb-f17": ["Welche Projekte sind fertig?"],
  "lohn-f32": ["Welche Steuerklasse hat Max Muster?"],
  "unt-f18": ["Hat die Wohnung eine Waschmaschine?", "Ab wann kann man in das Haus rein?", "Wann war zuletzt Reinigung im Haus?", "Hat Haus Muster WLAN?", "Bis wann kann ich Haus Muster stornieren?", "Wie viele Zimmer hat Haus Muster?"],
  "unt-f19": ["Wie war die Auslastung der Unterkünfte im letzten Quartal?", "Wie viele Nächte war Max Muster im November auswärts?", "Wie viele Nächte hatten wir im November in Haus Muster?", "Wie gut ist Haus Muster ausgelastet?"],
  "fg-f10": ["Wer fährt morgen als Erster los?", "Welche Fahrt hat keinen Treffpunkt?", "Welche Fahrt geht morgen als erste los?", "Haben alle Fahrer bestätigt?"],
  "plan-f32": ["Wer kann morgen einspringen?"],
  "sm-f1": ["Welche Dossiers sind offen?"],
  "sm-f2": ["Welche Wörter kennst du?"],
  "sm-f3": ["Welche Daueraufträge laufen?"],
  "sm-f4": ["Was habe ich dich zuletzt gefragt?", "Was hast du dir gemerkt?"],
  "sm-f5": ["Wer ist gerade dran?", "Welche Anfragen sind bei mir?"],
  "sm-f6": ["Ist die KI an?"],
  "sm-f7": ["Warum ist diese Zahl so hoch?"],
  "sm-f8": ["Was ist heute erledigt worden?", "Welche Aufträge warten auf mein Ja?"],
  "sm-f9": ["Was bedeutet Sakra?"],
  "sm-f10": ["Was ist mit Max Muster verbunden?"],
  "sm-f11": ["Was läuft in 30 Tagen ab?"],
  "sm-f12": ["Was ist offen zu Bahnhof Muster?"],
  "sm-f13": ["Was ist nicht zugeordnet?"],
  "sm-f14": ["Was lief beim letzten Mal in Bahnhof Muster schief?"],
  "sm-f15": ["Welche Fälle sind nicht beurteilbar?"],
  "sm-f16": ["Wie war die letzte Audit-Probe?"],
  "sm-f17": ["Was muss ich freigeben?", "Welche Freigaben warten auf mich?"],
  "zw-f1": ["Was wartet auf mein Ja?"],
  "zw-f2": ["Was hat der Zwilling heute getan?"],
  "zw-f3": ["Was tut der Zwilling gerade von allein?"],
  "zw-f4": ["Welche Abläufe hängen gerade?"],
  "zw-f5": ["Bei wem liegt der nächste Schritt?"],
  "zw-f7": ["Was tut der Zwilling heute Nacht?"],
  "zw-f6": ["Was soll ich bei „Schicht ohne Besetzung, Bahnhof Muster“ tun?", "Was soll ich bei „Schicht ohne Besetzung“ tun?"],
};
/** Die Angaben eines Auftrags, aus seinem Satz. */
const BRAUCHT = [["person", /Person|Besatzung|\balle\b|Ersatz/], ["baustelle", /Baustelle|Schicht|Auftrag/], ["zeit", /Tag|Woche|Monat|Nächte|Termin|Schicht/], ["kunde", /Kunde/], ["fahrzeug", /Fahrzeug|\bAutos?\b|Fahrt/], ["haus", /Unterkunft/], ["projekt", /Auftrag|Nachtrag/], ["artikel", /Material|Ausgabe|Bedarf/]];
/** Aufträge : dieselbe Form wie eine Frage, `art` « auftrag ». `tut` : « karte » (Wily bereitet vor, du sagst Ja) oder « schirm » (Wily öffnet, du machst es dort). */
export function auftraegeListe() {
  return SMART_KATALOG.filter((e) => e.art === "auftrag").map((e) => {
    const r = KATALOG_AUFTRAG_1219[e.id], profile = e.id.startsWith("ma-") ? ["mitarbeiter"] : BUERO_PROFILE.filter((p) => !e.ansicht || (ansichtenVon(p) || []).includes(e.ansicht));
    return { id: e.id, art: "auftrag", titel: e.satz.replace(/[.]$/u, ""), saetze: [e.satz], felder: BRAUCHT.filter(([, re]) => re.test(e.satz)).map(([n]) => n).sort(), profile, ...(e.ansicht ? { ansicht: e.ansicht } : {}), tut: r && r.oeffnen ? "schirm" : "karte" };
  });
}
export function katalogListe() {
  const je = new Map(Object.keys(LESER).map((id) => [id, { saetze: new Set(), dinge: new Set() }]));
  for (const [id, k] of KATALOG) if (je.has(id) && k.satz) je.get(id).saetze.add(k.satz);
  for (const s of Object.keys(SAETZE)) { const e = je.get(s.split("/")[0]), t = beispiel(s); if (e && t && !s.startsWith("koo-f7/")) e.saetze.add(t); }
  for (const [id, l] of Object.entries(SO_FRAGT_MAN)) if (je.has(id)) for (const t of l) je.get(id).saetze.add(t);
  for (const [id, dinge] of THEMEN) if (je.has(id)) for (const d of dinge.replace(/!/g, "")) if (DING[d]) je.get(id).dinge.add(DING[d]);
  const themen = [...je].filter(([id]) => id !== "koo-f7").sort((a, b) => a[0].localeCompare(b[0], "de", { numeric: true })).map(([id, e]) => {
    const L = LESER[id], k = KATALOG.get(id) || {}, text = String(L.leser || ""), felder = [...new Set([...LIEST.filter(([, re]) => re.test(text)).map(([n]) => n), ...e.dinge, ...(MIT_PERSON.has(id) ? ["person"] : [])])].filter((n) => n !== "person" || !L.ohnePerson || e.dinge.has("person")).sort();
    const ma = id.startsWith("ma-"), profile = ma ? ["mitarbeiter"] : BUERO_PROFILE.filter((p) => darfFrage(id, { drole: p }));
    return { id, art: "frage", titel: L.titel || k.satz || id, saetze: [...e.saetze].slice(0, 6), felder, profile, ...(L.ansicht || k.ansicht ? { ansicht: L.ansicht || k.ansicht } : {}), ...(L.quelle ? { quelle: L.quelle } : {}) };
  });
  const nicht = Object.entries(FUEHRT_NICHT).map(([schluessel, [kopf, statt]]) => ({ schluessel, satz: beispiel(`koo-f7/${schluessel}`) || null, kopf, ...(statt ? { statt } : {}) }));
  return { aufruf: "⇢<id> <Satz der Person> : so ruft das Modell ein Thema (art « frage ») auf ; Recht, Zahl und Text kommen immer vom Leser. Ein Auftrag (art « auftrag ») geht als Satz an den Weg der Aufträge, nie mit ⇢ ; geschrieben wird erst nach « Ja »", angaben: ["person", "baustelle", "kunde", "projekt", "fahrzeug", "haus", "artikel", "zeit", "rangfolge"], themen, auftraege: auftraegeListe(), nichtInDerApp: nicht };
}
