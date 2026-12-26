// ============================================================
//  WILY · LES PHRASES DONNÉES À L'IA (S5, 24.12.2026 ; ordre du Chef : « Wily doit tout comprendre »). PUR. Chargé à la première phrase non comprise.
//
//  L'IA ne connaît pas l'app : elle tourne une phrase libre en UNE phrase que Wily sait lire. Hier, elle ne recevait que 18 modèles fixes.
//  Ici : tout le catalogue du profil (questions, domaines, ordres) et, pour CHAQUE phrase, les 38 modèles les plus proches. La ressemblance se
//  mesure par les idées de begriffe.js (six langues) et par morceaux de mots (fautes de frappe). Aucun nom : des jetons « ⟦P1⟧ », « ⟦B1⟧ », « ⟦K1⟧ ».
//  Les droits ne sont pas ici : la phrase rendue est relue par Wily, qui refuse ou demande le « Ja » comme pour toute phrase tapée.
// ============================================================
import { ALLE_FRAGEN, darfFrage } from "../assistent/wissen/fragen/index.js";
import { domaenenFuer } from "../assistent/wissen/stellen.js";
import { ideen, teile, istAuftrag } from "../assistent/wissen/fragen/erkennen.js";
import { FRAGEN_GESAGT, ORDRES_GESAGT } from "./saetze1224.gen.js";
import { SMART_KATALOG } from "../smart/katalog.js";
import { ansichtenVon } from "../roles.js";

export const KI_NAH = 24;

/** « … einer Person », « … an einem Tag » : le modèle reçoit la phrase comme on la dit, avec un jeton ou un jour. */
const FUELLEN = [
  [/an einem bestimmten Tag|an einem Tag/g, "morgen"], [/(Lohn|Zuschläge|Abrechnung|Verlauf) einer Person/g, "$1 von ⟦P1⟧"], [/\beiner? (?:ausgefallene )?Person\b/g, "⟦P1⟧"],
  [/im Chat einer Baustelle/g, "im Chat von ⟦B1⟧"], [/(auf) einer Baustelle/g, "in ⟦B1⟧"], [/(für|zu|gehören zu) einer? Baustelle/g, "$1 ⟦B1⟧"], [/(Leistungsnachweis|Kraftstoff) einer Baustelle/g, "$1 von ⟦B1⟧"], [/\beine Baustelle\b/g, "⟦B1⟧"],
  [/(Marge) eines Auftrags/g, "$1 von ⟦B1⟧"], [/zu einem Projekt/g, "zum Projekt ⟦B1⟧"], [/auf einem Projekt/g, "in ⟦B1⟧"], [/(von) einem Kunden/g, "$1 ⟦K1⟧"], [/für eine Woche/g, "diese Woche"], [/in einem Monat/g, "im November"], [/\beinen Monat\b/g, "den November"],
  [/eine Funktion/g, "die Funktion SA"], [/Wie viel haben wir von einem Artikel/g, "Wie viele Helme sind im Lager"],
];
export const gefuellt = (satz) => FUELLEN.reduce((s, [re, zu]) => s.replace(re, zu), String(satz || ""));

/** Les ordres comme on les dit : numéro du catalogue (il porte le droit de les voir), puis la phrase. Chacune donne sa carte. */
const ORDRES = `
plan-a1 Wer arbeitet morgen in ⟦B1⟧?
plan-a1 Wer fehlt morgen?
plan-a1 Wer ist heute auf der Baustelle?
fz-a1 Welche Fahrzeuge sind frei?
fz-a1 Welche Autos müssen zum TÜV?
fz-a1 Welches Auto ist kaputt?
unt-a1 Welche Betten sind frei?
unt-a1 Wer schläft wo?
fg-a1 Wer hat noch keine Fahrt für morgen?
fg-a1 Wer fährt morgen wen?
mat-a1 Welches Material fehlt?
ln-a1 Welche Leistungsnachweise fehlen?
wi-a1 Welche Rechnungen sind offen?
wi-a1 Was kostet uns die Woche?
pers-a1 Welche Nachweise laufen diesen Monat ab?
pers-a4 Wie viel Urlaub hat ⟦P1⟧ noch?
plan-a1 Wer kann morgen einspringen?
plan-a1 Welche Schichten sind noch offen?
plan-a1 Wer hat nicht bestätigt?
plan-a1 Wer hat diese Woche zu viele Stunden?
plan-a1 Gibt es offene Urlaubsanträge?
plan-a1 Wer ist Sakra in ⟦B1⟧ morgen?
plan-a1 Wer darf als Sakra arbeiten?
plan-a1 Wer kommt heute zu spät?
plan-a1 Hat ⟦P1⟧ nächste Woche Urlaub?
plan-a1 Wie viele Stunden hat ⟦P1⟧ diese Woche?
plan-a1 Welche Baustellen laufen gerade?
plan-a1 Plane ⟦P1⟧ morgen in ⟦B1⟧ als SA.
plan-a1 Nimm ⟦P1⟧ morgen aus dem Plan.
plan-a1 Verschiebe ⟦P1⟧ morgen nach ⟦B1⟧.
plan-a2 Dupliziere den Montag auf den Dienstag.
plan-a3 Lege für ⟦B1⟧ in KW 3 eine Nachtschicht auf dieselbe Zeile, 22 bis 6 Uhr
plan-a4 Fülle die offenen Posten der KW 53.
plan-a5 Tausche ⟦P1⟧ und ⟦P2⟧ morgen.
plan-a6 Such einen Ersatz für ⟦P1⟧.
plan-a7 Frag ⟦P1⟧, ob er morgen arbeiten kann.
plan-a8 Erinnere alle, die noch nicht bestätigt haben.
plan-a9 ⟦P1⟧ ist krank.
plan-a9 Melde ⟦P1⟧ heute krank.
plan-a10 Kopiere die KW 52 auf die KW 53.
plan-a11 Nimm den letzten Vorschlag zurück.
kom-a2 Schick den Plan für nächste Woche.
pers-a1 Fordere das fehlende Dokument von ⟦P1⟧ an.
pers-a2 Bereite die Aufnahme einer neuen Person vor.
pers-a3 Weise ⟦P1⟧ die Pflichtunterweisungen zu.
pers-a4 Genehmige den Urlaub von ⟦P1⟧.
pers-a4 Lehne den Urlaub von ⟦P1⟧ ab.
pers-a4 Setz den Urlaubsanspruch von ⟦P1⟧ auf 28 Tage.
pers-a5 Lege eine Schulung für ⟦P1⟧ an.
pers-a6 Erinnere alle, deren Nachweis bald abläuft.
ln-a1 Bereite die Leistungsnachweise der KW 52 für ⟦K1⟧ vor.
ln-a3 Fordere die Unterschrift des Kunden an.
ln-a4 Mahne die fehlenden Leistungsnachweise an.
ln-a5 Sag mir, wenn der LN von ⟦B1⟧ da ist.
ln-a6 Erstelle das Nachweis-Paket für ⟦B1⟧, KW 52.
lohn-a1 Fordere die fehlenden Ist-Zeiten an.
lohn-a2 Fordere die fehlenden Tankbelege an.
lohn-a3 Genehmige den Vorschuss von ⟦P1⟧.
lohn-a3 Lehne den Vorschuss von ⟦P1⟧ ab.
lohn-a3 Schick ⟦P1⟧ seine Lohnabrechnung.
lohn-a6 Gib den Lohn von ⟦P1⟧ frei.
lohn-a6 Bereite den Abschluss des Monats vor.
mat-a1 Bereite die Ausgabe für eine Schicht vor.
mat-a1 Bestell 10 Helme.
mat-a2 Mahne eine überfällige Rückgabe an.
mat-a4 Lege den Bedarf für ⟦B1⟧ an.
fz-a1 Gib ⟦P1⟧ diese Woche ein Fahrzeug.
fz-a3 Lege einen Werkstatt-Termin an.
fz-a5 Bereite die Meldung eines Ereignisses an die Versicherung vor.
fuel-a1 Genehmige die Tankanfrage von ⟦P1⟧.
fuel-a1 Lehne die Tankanfrage von ⟦P1⟧ ab.
fuel-a2 Ordne den Beleg von ⟦P1⟧ der Baustelle ⟦B1⟧ zu.
fuel-a3 Schlag eine Einbehaltung für ⟦P1⟧ vor.
fuel-a4 Fordere die fehlenden Belege an.
unt-a1 Buche ⟦P1⟧ und ⟦P2⟧ in die Pension, vom 12.01.2027 bis 15.01.2027.
unt-a1 Buch ein Bett für ⟦P1⟧ ab morgen.
unt-a2 Storniere die Unterkunft von ⟦P1⟧.
unt-a2 Verlängere die Unterkunft von ⟦P1⟧ bis 31.01.2027.
unt-a4 Prüfe die Fälle, die nicht beurteilbar sind.
fg-a1 Stell die Autos für ⟦B1⟧ am 12.01.2027 zusammen.
fg-a1 Setz ⟦P1⟧ morgen in das Auto von ⟦P2⟧.
fg-a1 Mach ⟦P1⟧ morgen zum Fahrer.
fg-a3 Verschiebe die Abfahrt von ⟦P1⟧ morgen auf 5:30 Uhr.
fg-a3 Ändere den Treffpunkt von ⟦P1⟧ morgen auf den Bahnhof.
wi-a1 Erstell den Wochenbericht.
wi-a4 Bereite den Monatsbericht für die Geschäftsführung vor.
pro-a1 Prüfe die Machbarkeit für ⟦B1⟧: 2 SA, 1 BE vom 12.01.2027 bis 16.01.2027, 22:00-06:00
pro-a2 Lege die Baustelle ⟦B1⟧ aus dem Auftrag an.
pro-a3 Schließ die Baustelle ⟦B1⟧ ab.
pro-a4 Bereite den Kundentermin für ⟦B1⟧ am 12.01.2027 um 10 Uhr vor.
pro-a5 Erstell einen Nachtrag für ⟦B1⟧.
qm-a1 Erfass eine Abweichung zu ⟦B1⟧.
qm-a2 Lege eine Maßnahme an.
qm-a3 Starte die Audit-Probe für ⟦B1⟧, KW 52.
qm-a6 Bereite die Meldung an den Auftraggeber für ⟦B1⟧ vor.
koo-a1 Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag.
koo-a2 Verschieb eine Aufgabe auf einen anderen Tag.
kom-a1 Schick ⟦P1⟧ eine Nachricht: Bitte ruf mich an.
kom-a1 Schreib ⟦P1⟧, dass er morgen um 6 Uhr da sein soll.
kom-a1 Schick dem Team in ⟦B1⟧ eine Nachricht: Treffpunkt ist um 6 Uhr.
kom-a1 Schick allen eine Nachricht: Frohe Weihnachten.
kom-a1 Sag allen in ⟦B1⟧ am Montag Bescheid: Treffpunkt ist um 5 Uhr
kom-a1 Ruf ⟦P1⟧ an
kom-a4 Erinnere ⟦P1⟧ an seine Bestätigung.
dok-a2 Erstell die Dokumentation einer Abteilung für einen Monat.
sys-a1 Lade ⟦P1⟧ zur App ein.
sys-a2 Gib der Rolle Fuhrpark das Schreibrecht für Material.
sys-a3 Spiel eine Sicherung ein.
`.trim().split("\n").map((z) => { const i = z.indexOf(" "); return { id: z.slice(0, i), satz: z.slice(i + 1) }; });

/** Le Mitarbeiter : ce qu'il demande et ce qu'il fait depuis son téléphone. */
const MA = `
Wann fange ich morgen an?|Wo arbeite ich morgen?|Mit wem arbeite ich morgen?|Wann habe ich Pause?|Was habe ich gestern gearbeitet?|Wie lange arbeite ich morgen?|Wer fährt mich morgen?|Wann ist meine nächste Schicht?|Arbeite ich am Samstag?|Hab ich nächste Woche Nachtschicht?
Wo ist der Treffpunkt?|Wie ist die Adresse der Baustelle?|Wer ist mein Ansprechpartner?|Wie viele Stunden habe ich diese Woche?|Wie viele Stunden habe ich diesen Monat?|Wie viele Überstunden habe ich?|Meine Stunden stimmen nicht
Wie viel Urlaub habe ich noch?|Ist mein Urlaub genehmigt?|Ich möchte Urlaub vom 04.01.2027 bis 08.01.2027|Ich brauche morgen frei|Ich bin krank|Ich kann morgen nicht kommen|Ich komme 20 Minuten später|Schicht ist ok, ich komme
Ich möchte die Schicht am Montag mit ⟦P1⟧ tauschen|Ich bin fertig|Melde meine Ist-Zeiten für heute: 7:00 bis 15:30|Der Kollege ist nicht da|Ich finde die Baustelle nicht|Was fehlt mir noch?|Was muss ich heute noch machen?
Welches Auto habe ich?|Das Auto ist kaputt|Ich habe getankt|Lade meinen Tankbeleg hoch|Ich brauche Tankgeld|Wo schlafe ich?|Der Schlüssel für die Wohnung fehlt|Ich brauche neue Handschuhe|Melde Material als nicht erhalten: Signalhorn
Welche Dokumente fehlen mir?|Läuft ein Nachweis von mir ab?|Wann kommt mein Lohn?|Ist meine Lohnabrechnung da?|Bekomme ich Zuschläge?|Ich brauche einen Vorschuss von 200 Euro|Wie ändere ich meine Adresse?
Ich hatte einen Unfall|Melde eine Abweichung|Schreib der Disposition: Ich komme heute 30 Minuten später|Ich will mit dem Büro telefonieren|Habe ich eine neue Nachricht?|Lies mir meine Schicht vor.|Was kannst du?|Wie mache ich etwas in der App?
`.trim().split(/[|\n]/).map((s) => s.trim()).filter(Boolean);

/** Des phrases du bureau que le catalogue dit autrement. */
const BUERO = ["Hallo", "Danke", "Ist mein Team vollständig?", "Wer ist morgen in meinem Team?", "Zeig mir den Plan für nächste Woche", "Was liegt im Papierkorb?", "Was hast du heute gemacht?", "Was kannst du?", "Was ist heute wichtig?", "Was muss ich heute entscheiden?", "Was ist diese Woche schiefgelaufen?", "Was gibt es Neues?", "Welche Baustelle macht mir Sorgen?", "Was passiert, wenn ⟦P1⟧ morgen ausfällt?", "Wo ist ⟦P1⟧ heute?", "Wie viele Leute sind morgen im Einsatz?", "Ist die nächste Woche voll besetzt?", "Was ist bei ⟦B1⟧ offen?", "Öffne den Wochenplan"];

const speicher = new Map();
/** Felder, die erst beim ersten Lesen gerechnet werden, und dann bleiben. */
const spaet = (o, felder) => { for (const [k, f] of Object.entries(felder)) Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const wert = f(); Object.defineProperty(o, k, { value: wert, enumerable: true }); return wert; } }); return o; };
/** Toutes les phrases d'un profil, sans doublon. */
export function vorratFuer(kontext = null) {
  const drole = (kontext && kontext.drole) || null, da = speicher.get(drole); if (da) return da;
  const saetze = [], dom = new Set(domaenenFuer(kontext || { person: {} }).map((d) => `wissen:${d.id}`)), gesagt1 = (id) => (id.startsWith("ma-") ? !drole : !!drole && (/-f\d+$/.test(id) ? darfFrage(id, kontext) : id.startsWith("wissen:") ? dom.has(id) : (ansichtenVon(drole) || []).includes("plan")));   // [phrase, numéro]
  if (!drole) saetze.push(...MA, ...SMART_KATALOG.filter((e) => e.domaene === "mitarbeiter").map((e) => gefuellt(e.satz)), ...ALLE_FRAGEN.filter((e) => e.id.startsWith("ma-")).map((e) => gefuellt(e.satz)));
  else {
    const sieht = new Set(ansichtenVon(drole) || []), ansicht = new Map(SMART_KATALOG.map((e) => [e.id, e.ansicht])), offen = (id) => sieht.has(ansicht.get(id)), gesagt = new Set(ORDRES.map((o) => o.id));
    saetze.push(...BUERO, ...ORDRES.filter((o) => offen(o.id)).map((o) => o.satz), ...ALLE_FRAGEN.filter((e) => !e.id.startsWith("ma-") && darfFrage(e.id, kontext)).map((e) => gefuellt(e.satz)),
      ...SMART_KATALOG.filter((e) => e.art === "auftrag" && e.domaene !== "mitarbeiter" && !gesagt.has(e.id) && offen(e.id)).map((e) => e.satz), ...domaenenFuer(kontext).map((d) => d.beispiel));
  }
  const nr = new Map(ALLE_FRAGEN.map((e) => [gefuellt(e.satz), e.id])); for (const [id, s] of FRAGEN_GESAGT) if (gesagt1(id)) { if (!nr.has(s)) nr.set(s, id); saetze.push(s); } if (drole) for (const [id, s] of ORDRES_GESAGT) { if (!nr.has(s)) nr.set(s, `o:${id}`); saetze.push(s); }
  const liste = [...new Set(saetze.map((s) => String(s || "").trim().replace(/[1-9][\d.,]*\s?(?:€|Euro\b)/gu, "⟦G1⟧")).filter(Boolean))].map((satz) => spaet({ satz, nr: nr.get(satz) || satz }, { ordre: () => istAuftrag(satz), ideen: () => new Set(ideen(teile(satz)).keys()), stuecke: () => stuecke(satz) }));   // Z2 26.12 : Ideen und Stücke erst, wenn jemand vergleicht ; „kenne ich den Satz schon?“ braucht nur die Sätze (vorher 0,6 s bei der ersten Frage)
  let je = null; const haeufig = { get(i) { if (!je) { je = new Map(); for (const x of liste) for (const y of x.ideen) je.set(y, (je.get(y) || 0) + 1); } return je.get(i); } };
  const r = { liste, gewicht: (i) => Math.log(1 + liste.length / (1 + (haeufig.get(i) || 0))) }; speicher.set(drole, r); return r;
}
/** Les morceaux de trois lettres, mot par mot : « Leistngsnachweis » ressemble encore à « Leistungsnachweis ». */
function stuecke(text) { const s = new Set(); for (const w of teile(String(text).replace(/⟦[A-Z]\d+⟧/g, " "))) { const t = ` ${w} `; for (let i = 0; i + 3 <= t.length; i++) s.add(t.slice(i, i + 3)); } return s; }

function punkteVon(frage, kontext) {
  const { liste, gewicht } = vorratFuer(kontext), meine = new Set(ideen(teile(frage)).keys()), st = stuecke(frage), p = (String(frage).match(/⟦P\d+⟧/g) || []).length, b = /⟦B\d+⟧/.test(frage), k = /⟦K\d+⟧/.test(frage);
  return liste.map((x, i) => {
    let n = 0; for (const id of x.ideen) if (meine.has(id)) n += gewicht(id); let gleich = 0; for (const s of x.stuecke) if (st.has(s)) gleich += 1;
    n = n / Math.sqrt(2 + x.ideen.size) + 3 * gleich / Math.sqrt((1 + x.stuecke.size) * (1 + st.size));
    if (p && x.satz.includes("⟦P1⟧")) n += 0.35; if (!p && x.satz.includes("⟦P1⟧")) n -= 0.25; if (p < 2 && x.satz.includes("⟦P2⟧")) n -= 0.4; if (b && x.satz.includes("⟦B1⟧")) n += 0.35; if (!b && x.satz.includes("⟦B1⟧")) n -= 0.2; if (k && x.satz.includes("⟦K1⟧")) n += 0.35;
    return { satz: x.satz, nr: x.nr, ordre: x.ordre, n, i, thema: [...x.ideen].some((id) => meine.has(id) && gewicht(id) > 2) };
  });
}
/** Les phrases du profil les plus proches ; une langue sans mot connu reçoit un échantillon de tout le catalogue. */
export function beispieleFuer(frage, kontext = null, max = KI_NAH) {
  const punkte = punkteVon(frage, kontext);
  const je = new Map(), mal = (nr) => { const m = (je.get(nr) || 0) + 1; je.set(nr, m); return m; }, nah = [...punkte].sort((a, c) => c.n - a.n || a.i - c.i).filter((x) => mal(x.nr) <= 2), stark = nah.filter((x) => x.n > 0.3).slice(0, max - 3), drin = new Set(stark.map((x) => x.satz)), rest = nah.filter((x) => !drin.has(x.satz)).sort((a, c) => a.i - c.i), schritt = Math.max(1, rest.length / Math.max(1, max - stark.length));
  for (let i = 0; i < max - stark.length && Math.floor(i * schritt) < rest.length; i++) drin.add(rest[Math.floor(i * schritt)].satz);
  return [...drin];
}

/** Ce que Wily propose quand personne n'a compris : au plus deux QUESTIONS du profil, qui partagent un sujet avec la phrase et ne demandent aucun nom. */
export function naechsteFragen(frage, kontext = null, ab = 0.8) {
  const kern = teile(frage).filter((w) => !KLEIN.has(w)).join(" "); if (!kern) return [];
  return punkteVon(kern, kontext).filter((x) => !x.ordre && x.thema && !x.satz.includes("⟦") && x.n > ab).sort((a, b) => b.n - a.n || a.i - b.i).filter((x, i, l) => l.findIndex((y) => y.nr === x.nr) === i).slice(0, 2).map((x) => x.satz);
}

/** Les petits mots de tous les jours : ils ne disent rien du sujet, ils ne font pas douter. */
const KLEIN = new Set(teile(`aber alle allem allen aller alles also andere anderen anderer auch auf aus bald beim bereits bitte bleibt bloss brauche brauchen braucht bringt da dabei dafür damit dann dass davon dazu dein deine deinem deinen deiner dem den denn der des deshalb dich die dies diese diesem diesen dieser dieses dir doch dort draussen drei drin du durch eben eher eigentlich ein eine einem einen einer eines einfach einmal er erst es etwas euch euer eure fertig früh für gab ganz gar geben gebt gehen geht gemacht genau genug gerade gern gerne gestern gewesen gib gibt gibts gleich gross gut gute guten habe haben hallo halt hast hat hatte hatten heisst heute hier hinter ich ihm ihn ihnen ihr ihre ihrem ihren ihrer immer ins irgendwas ist ja jede jedem jeden jeder jedes jemand jetzt kann kannst kein keine keinem keinen keiner klein komme kommen kommst kommt können könnt könnte könnten kurz lange lass lassen leider letzte letzten letzter liegt mache machen machst macht mal man manche mehr mein meine meinem meinen meiner meist meisten melden mich mir mit möchte mögen möglich morgen muss müssen musst nach nachher nächste nächsten nächster neben nein neue neuen nicht nichts nie niemand noch nochmal nun nur ob oben oder ohne passiert schon sehen sehr seid sein seine seinem seinen seiner seit selbst sich sie siehts sind sofort soll sollen sollte sonst spät später steht stehen über überall übermorgen uhr unbedingt und uns unser unsere unserem unseren unserer unter viel viele vielen vielleicht vom von vor vorher wäre wann war waren warum was weg wegen weil weiter welche welchem welchen welcher welches wem wen wenig wenige weniger wenn wer werden wessen wie wieder wieso will willst wir wird wirklich wo woche woher wohin wollen wollte worum wurde wurden zeig zeige zeigen zu zum zur zurück zusammen zwei zwischen montag dienstag mittwoch donnerstag freitag samstag sonntag januar februar märz april mai juni juli august september oktober november dezember stunde stunden minuten tag tage tagen monat jahr baustelle leute person personen firma buero chef wily danke verstehe weit mach hats heut`));
const speicherWorte = new Map();
/** Les mots que Wily ne connaît pas dans cette phrase (« Schmeiß », « anhauen ») : il a pu lire à côté sans le savoir. Les noms sont déjà des jetons. */
export function fremdeWorte(text, kontext = null) {
  const drole = (kontext && kontext.drole) || null; let kennt = speicherWorte.get(drole);
  if (!kennt) { kennt = new Set(); for (const x of vorratFuer(kontext).liste) for (const w of teile(x.satz)) if (w.length >= 4) kennt.add(w.slice(0, 5)); speicherWorte.set(drole, kennt); }
  return [...new Set(teile(String(text).replace(/⟦[A-Z]\d+⟧/g, " ")))].filter((w) => w.length >= 4 && !/\d/.test(w) && !KLEIN.has(w) && !kennt.has(w.slice(0, 5)) && !ideen([w]).size);
}
const TAGE = /\b(?:am )?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|übermorgen|heute|gestern)\b/gu, SCHLUESSEL = (s) => String(s).toLowerCase().replace(/⟦([a-z])\d+⟧/g, "⟦$1⟧").replace(TAGE, "§tag").replace(/\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/gu, "§monat").replace(/\d+/g, "#").replace(/\bbitte\b/g, " ").replace(/[?!.,;:„“"]+/g, " ").replace(/\s+/g, " ").trim();
/** Les mêmes mots dans un autre ordre, ou avec « noch », « mal », « eigentlich » : la même question, les règles la lisent (25.12.2026, quota). « nicht », « kein » et les prépositions comptent. */
const FUELL = new Set("noch mal bitte denn eigentlich gerade jetzt eben halt so uns mir der die das den dem des ein eine einen einem einer und es sie wir ich".split(" "));
const WORTE = (s) => { const w = SCHLUESSEL(s).split(" ").filter((x) => x && !FUELL.has(x)); return w.length > 1 ? `=${w.sort().join(" ")}` : ""; };
const speicherBekannt = new Map();
/** La phrase est mot pour mot une phrase du catalogue (autre jour, autre nom, autre nombre) : pas besoin de l'IA. `text` porte déjà ses jetons. */
export function istBekannt(text, kontext = null) {
  const drole = (kontext && kontext.drole) || null; let da = speicherBekannt.get(drole); if (!da) { da = new Set(vorratFuer(kontext).liste.flatMap((x) => [SCHLUESSEL(x.satz), WORTE(x.satz)]).filter(Boolean)); speicherBekannt.set(drole, da); } return da.has(SCHLUESSEL(text)) || da.has(WORTE(text));
}
/** Rien de proche du tout (« Erzähl mir einen Witz ») : trois questions de tous les jours, à la place de la liste des « neun Fragen ». */
export const AUSWEG = Object.freeze(["Was ist heute wichtig?", "Was gibt es Neues?", "Was kannst du?"]);
