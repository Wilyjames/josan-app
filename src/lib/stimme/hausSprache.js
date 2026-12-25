// ============================================================
//  DIE SPRACHE DES HAUSES (FONCTIONS-2, 24.12.2026) — ce que Vosk beim ZWEITEN Hören erwarten darf. PUR, ohne Netz, ohne Speicher.
//
//  Vosk kennt 223 000 Wörter, aber weder « Brachfeld » noch « Testdorf » : er schreibt « brach fällt » und « tester ». Er kann denselben Ton ein zweites Mal
//  hören, mit einer LISTE VON SÄTZEN (das kann der Motor schon) : dann wägt er nur ab, was in einem Büro gesagt wird. Hier entsteht diese Liste :
//   · die Sätze des Hauses (Fragen und Befehle, ohne Namen) ;
//   · die Namen des Hauses, in Stücken, die Vosk kennt (« brach feld », « test dorf »), und der Weg zurück zum Namen ;
//   · der Satz des ersten Hörens selbst : ein Wort, das hier niemand vorausgesehen hat, geht dadurch nicht verloren.
//  Gilt für eine Person, deren Schirm die Namen schon zeigt : die Liste kommt vom Aufrufer.
// ============================================================

import { fehler, klang } from "../assistent/namen1224.js";
import { ohrFuer, saetzeDer } from "./hausSprachen.js";

/** Die Wörter des Modells, aus dem Kopf von Gr.fst (OpenFst : Köpfe klein, dann die Worttafel). `null`, wenn die Datei anders aussieht.
 *  `pause` : alle 12 000 Wörter kurz Luft holen, damit der Schirm eines langsamen Telefons nicht stehen bleibt. */
export async function vokabelnLesen(bytes, pause = null) {
  try {
    const s = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), text = new TextDecoder(); let o = 0;
    const i32 = () => { const x = s.getInt32(o, true); o += 4; return x; }, wort = () => { const n = i32(); if (n < 0 || o + n > bytes.length) throw new Error("zu kurz"); const t = text.decode(bytes.subarray(o, o + n)); o += n; return t; };
    if (i32() !== 2125659606) return null; wort(); wort(); o += 4 + 4 + 8 * 4;
    if (i32() !== 2125658996) return null; wort(); o += 8; const n = Number(s.getBigInt64(o, true)); o += 8; if (!(n > 0 && n < 2e6)) return null;
    const aus = new Set(); for (let i = 0; i < n; i++) { aus.add(wort()); o += 8; if (pause && i % 12000 === 11999) await pause(); } return aus;
  } catch { return null; }
}

// ------------------------------------------------------------ ein Name in Stücken, die Vosk kennt
const klein = (x) => String(x || "").toLowerCase().normalize("NFC");
/** Wie ein fremder Name auf Deutsch klingt, in deutschen Buchstaben. */
const LAUT = [[/ß/g, "ss"], [/ł/g, "l"], [/ı/g, "i"], [/[şšș]/g, "sch"], [/[çč]/g, "tsch"], [/ğ/g, ""], [/[áàâãå]/g, "a"], [/[éèêëęě]/g, "e"], [/[íìîï]/g, "i"], [/[óòôõ]/g, "o"], [/[úùûů]/g, "u"], [/ą/g, "on"], [/ń|ñ/g, "n"], [/ż|ź|ž/g, "s"], [/ś/g, "sch"], [/ć/g, "tsch"], [/ř/g, "r"], [/ý/g, "i"], [/[țţ]/g, "z"], [/ă/g, "a"], [/đ/g, "d"]];
/** Andere Schreibweisen desselben Lauts : eine nach der anderen versucht. */
const GLEICH = [[/^en$/, "ein"], [/mann$/, "man"], [/man$/, "mann"], [/dt$/, "t"], [/th/, "t"], [/ph/, "f"], [/v/, "w"], [/v/, "f"], [/w/, "v"], [/y/, "i"], [/^j/, "y"], [/i(?!e)/, "ie"], [/ie/, "i"], [/ei/, "ai"], [/ai/, "ei"], [/ey/, "ei"], [/ay/, "ei"], [/sz/, "sch"], [/cz/, "tsch"], [/c(?!h|k)/, "k"], [/ck/, "k"], [/k$/, "ck"], [/d$/, "t"], [/t$/, "d"], [/dt/, "tt"], [/oe/, "ö"], [/ae/, "ä"], [/ue/, "ü"], [/ow$/, "o"], [/s$/, "ß"], [/a$/, "ah"], [/o$/, "oh"], [/e$/, "eh"], [/ro$/, "roh"], [/z/, "tz"], [/([bdfgklmnprst])\1/, "$1"], [/([aeiou])([bdfgklmnprst])$/, "$1$2$2"]];
const schreibungen = (w) => { const aus = new Set([w]); for (const [a, b] of GLEICH) { const x = w.replace(a, b); if (x !== w && x) aus.add(x); } return [...aus]; };
const glatt = (w) => LAUT.reduce((t, [a, b]) => t.replace(a, b), klein(w)).replace(/[^a-zäöü]/g, "");
/** Polnisch, rumänisch, türkisch gelesen ; nur, wenn das Wort so aussieht. */
const FREMD = [[/sz|cz|rz|ł|ą|ę|ś|ż|ź|ć|ń|ó|cki$|wicz|ski$|yk$|ow|zb|ie(?=w)|jc/, [[/szcz/g, "schtsch"], [/sz|rz|ż|ś/g, "sch"], [/cz|ć/g, "tsch"], [/ó/g, "u"], [/ę/g, "en"], [/ą/g, "on"], [/ń/g, "n"], [/ź/g, "s"], [/y/g, "i"], [/z(?=i)/g, "s"], [/w(?=[bcdfgklmnprst]|$)/g, "f"]]],
  [/ş|ț|ţ|ș|ă|â|î|escu$|iu$|^ci|^ce|gh/, [[/ș|ş/g, "sch"], [/ț|ţ/g, "tz"], [/ch(?=[ei])/g, "k"], [/gh(?=[ei])/g, "g"], [/c(?=i[aou])i/g, "tsch"], [/c(?=[ei])/g, "tsch"], [/ă/g, "a"], [/[âî]/g, "i"]]],
  [/ı|ğ|ş|ç|y(?=[aeiouıöü])|öz|ü/, [[/c/g, "dsch"], [/ç/g, "tsch"], [/ş/g, "sch"], [/ğ/g, ""], [/yı/g, "ji"], [/ı/g, "i"], [/y(?=[aeiouöü])/g, "j"], [/z$/g, "s"], [/v/g, "w"]]]];
const lautVon = (w) => { const k = klein(w), aus = [glatt(k)]; for (const [sieht, regeln] of FREMD) if (sieht.test(k)) aus.push(glatt(regeln.reduce((t, [a, b]) => t.replace(a, b), k))); return [...new Set(aus)].filter(Boolean); };

/** Bis zu `viele` Weisen, ein Wort aus bekannten Wörtern zu sagen, beste zuerst : ganz, in zwei, in drei Stücken. `gleicheAuch` : auch gleich klingende (« test man »). */
export function stuecke(wort, kennt, viele = 4, gleicheAuch = false) {
  const ganz = klein(wort).replace(/[^\p{L}]/gu, ""), laute = lautVon(wort); if (!laute.length) return [];
  if (kennt(ganz)) return [[ganz]];
  const eins = (t) => { if (t.length < 2) return []; return schreibungen(t).filter(kennt).map((x, i) => ({ x, preis: (i ? 1 : 0) + (t.length < 3 ? 2.5 : t.length < 4 ? 1 : 0) })); };
  const kand = [];
  for (const w of laute) { kand.push(...eins(w).map((k) => ({ l: [k.x], preis: k.preis }))); for (let i = 2; i <= w.length - 2; i++) {
    const a = eins(w.slice(0, i)); if (!a.length) continue;
    for (const x of a) for (const y of eins(w.slice(i))) kand.push({ l: [x.x, y.x], preis: 1.5 + x.preis + y.preis });
    if (w.length > 6) for (let j = i + 2; j <= w.length - 2; j++) { const b = eins(w.slice(i, j)); if (b.length) for (const z of eins(w.slice(j))) for (const x of a) for (const y of b) kand.push({ l: [x.x, y.x, z.x], preis: 4 + x.preis + y.preis + z.preis }); }
  } }
  kand.sort((a, b) => a.preis - b.preis); const da = new Set(), aus = [];   // « test mann » und « test man » klingen gleich : eines genügt, sonst teilen sie sich die Sicherheit
  for (const k of kand) { if (k.preis > kand[0].preis + 2.5) break; const s = gleicheAuch ? k.l.join(" ") : k.l.map(klang).join(" "); if (da.has(s)) continue; da.add(s); aus.push(k.l); if (aus.length >= viele) break; }
  return aus;
}

// ------------------------------------------------------------ was in diesem Büro gesagt wird
//  {P} eine Person · {O} eine Baustelle · {T} ein Tag · {U} von … bis … Uhr. Klein, ohne Satzzeichen, wie Vosk schreibt.
const TAGE = "montag dienstag mittwoch donnerstag freitag samstag sonntag".split(" ");
const MONATE = "januar februar märz april mai juni juli august september oktober november dezember".split(" ");
const ZAHLEN = "eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig einundzwanzig zweiundzwanzig dreiundzwanzig vierundzwanzig fünfundzwanzig sechsundzwanzig siebenundzwanzig achtundzwanzig neunundzwanzig dreißig einunddreißig".split(" ");
const ORDNUNG = "ersten zweiten dritten vierten fünften sechsten siebten achten neunten zehnten elften zwölften dreizehnten vierzehnten fünfzehnten sechzehnten siebzehnten achtzehnten neunzehnten zwanzigsten einundzwanzigsten zweiundzwanzigsten dreiundzwanzigsten vierundzwanzigsten fünfundzwanzigsten sechsundzwanzigsten siebenundzwanzigsten achtundzwanzigsten neunundzwanzigsten dreißigsten einunddreißigsten".split(" ");
const WANN = ["heute", "morgen", "übermorgen", "gestern", "diese woche", "nächste woche", "letzte woche", "am wochenende", "diesen monat", "nächsten monat", "morgen früh", "heute abend", "heute nacht", ...TAGE.map((t) => `am ${t}`), ...MONATE.map((m) => `im ${m}`)];
const ALS = ["sicherungsposten", "sicherungsaufsicht", "sakra", "sipo", "bahnerder", "fahrer", "helfer", "monteur"];
/** Worte vom Fach, die Vosk nicht kennt : in Stücken gehört, ganz geschrieben. */
const FACH = ["Sicherungsposten", "Sicherungsaufsicht", "Sipo", "Bahnerder", "Signalhorn", "Bautagebuch", "Tankbelege", "Tankbeleg", "Bahnübergang", "Güterbahnhof", "Gleissperrung", "Einsatzleiter", "Wochenplan", "Tagesbericht", "Lohnabrechnung", "Warnweste", "Arbeitsschuhe", "Warnjacke", "Führerschein", "Feierabend", "Krankmeldung", "Schutzausrüstung", "Sperrpause", "Bahnübergangsposten", "Tankgeld", "Tankanfrage", "Tankanfragen", "Kilometerstand", "Zeiterfassung", "Mietmaterial", "Nachtzuschlag", "Stundennachweis", "Stundenzettel", "Einsatzleitung", "Entscheidungsliste", "Handlampen", "Schwellenschrauben", "Teamleiter"];
/** Die Sätze ohne Namen. */
const SAETZE = `
wer arbeitet {T}|wer arbeitet {T} nicht|wer ist {T} eingeplant|wer ist {T} frei|wer ist {T} krank|wer ist krank gemeldet|wer ist {T} im urlaub|wer hat {T} urlaub|wer fehlt {T}|wer kann {T} einspringen|wer kann {T} übernehmen|wer kommt {T}
wer fährt {T}|wer ist fahrer|wer fährt welches fahrzeug|wer ist fahrer der fahrgemeinschaft|wer hat den plan noch nicht bestätigt|wer hat den plan noch nicht gelesen|wer hat noch nicht gestempelt|wer hat {T} noch nicht gestempelt|wer hat den bus|wer hat den bus mit dem kennzeichen|wer hat den bus noch nicht zurückgegeben|wer hat das werkzeug noch nicht zurückgegeben|wer hat noch keine unterkunft|wer wohnt in der unterkunft
wo ist der treffpunkt {T}|wo steht der bus {T}|wo arbeite ich {T}|wo muss ich {T} hin|wo ist mein lohn|wo finde ich die leistungsnachweise
wann beginnt meine schicht {T}|wann ist meine nächste schicht|wann habe ich frei|wann endet meine schicht|wann endet der einsatz|wann beginnt der einsatz|wann läuft der führerschein ab|wann kommt mein lohn
was steht {T} an|was steht {T} zuerst an|was ist {T} zu tun|was fehlt noch|was kostet die baustelle|was kostet die unterkunft|was muss ich {T} machen|was muss nachbestellt werden
welche baustellen haben {T} keine sicherungsaufsicht|welche baustellen haben {T} keinen sicherungsposten|welche baustellen laufen {T}|welche schichten sind {T} noch offen|welche schichten sind noch nicht bestätigt|welche schichten haben ein problem|welche aufgaben sind überfällig|welche anträge sind noch offen|welche anträge warten
welche fahrzeuge sind {T} frei|welche fahrzeuge brauchen bald tüv|welche fahrzeuge müssen zum tüv|welche fahrzeuge sind in der werkstatt|welche unterkunft ist gebucht|welche unterkünfte sind frei|welche nachweise laufen {T} ab|welche nachweise fehlen|welche leistungsnachweise fehlen noch|welche leistungsnachweise sind offen
welche rechnungen sind noch offen|welche rechnungen sind überfällig|welche angebote sind offen|welche mitarbeiter haben {T} frei|welche mitarbeiter sind {T} verfügbar|welche mitarbeiter haben diese woche mehr als vierzig stunden|welche führerscheine laufen ab|welche scheine laufen ab|welche lieferungen kommen {T}|welche verträge laufen aus|welche tankbelege fehlen noch
wie viele stunden habe ich {T} gearbeitet|wie viele stunden sind {T} geplant|wie viele mitarbeiter sind {T} verfügbar|wie viele mitarbeiter arbeiten {T}|wie viele betten sind {T} frei|wie viele aufgaben sind offen|wie viele urlaubstage habe ich noch|wie viel kraftstoff wurde {T} getankt|wie viel urlaub habe ich noch|wie viel material ist im lager
wie hoch sind die kosten für die baustelle|wie hoch ist der umsatz {T}|wie hoch sind die kosten {T}|wie sieht der wochenplan aus|wie sieht {T} aus|wie ist das wetter {T}
ist der plan für nächste woche schon gesendet|ist der plan {T} fertig|ist {T} noch jemand frei|ist die rechnung bezahlt
hat jemand {T} urlaub|hat jemand einen gültigen schein|hat jemand einen gültigen sipo schein|hat jemand einen gültigen führerschein|hat der bus tüv|habe ich {T} frei|habe ich neue nachrichten|habe ich noch aufgaben
zeig mir den wochenplan|zeig mir den wochenplan für nächste woche|zeig mir den plan für {T}|zeig mir alle abweichungen von dieser woche|zeig mir meine stunden|zeig mir meine schicht|zeig mir die offenen aufgaben|zeig mir die leistungsnachweise|zeig mir die leistungsnachweise von kalenderwoche|zeig mir den wochenplan für kalenderwoche|zeig mir alle fahrzeuge|zeig mir die offenen rechnungen|zeig mir das bautagebuch|zeig mir die baustelle|zeig mir den lohn
lies mir meine schicht vor|lies mir die nachrichten vor|lies mir den plan vor|lies das vor|öffne den wochenplan|öffne die leistungsnachweise|öffne den lohn|öffne die aufgaben|öffne die fahrzeuge
melde mich für {T} krank|melde mich krank|ich bin {T} krank|ich komme {T} später|ich komme {T} nicht|ich brauche {T} urlaub|ich möchte {T} urlaub|ich brauche einen vorschuss|ich brauche neue schuhe|ich brauche eine warnweste und einen helm|ich brauche ein signalhorn|ich brauche eine warnweste|ich brauche handschuhe|ich brauche werkzeug|ich habe meinen helm verloren
nein am {TAG}|nein {T}|ja|ja bitte|nein|nein danke|ja genau|abbrechen|weiter|zurück|stopp|noch einmal|bitte wiederholen|und {T}|und am {TAG}
sende den wochenplan|sende den wochenplan an alle|sende den plan an alle mitarbeiter|sende die leistungsnachweise|schicke den plan an alle|drucke den wochenplan|bestätige alle schichten|bestätige meine schicht|bestätige den plan|genehmige den urlaub|genehmige alle anträge|genehmige den antrag|lehne den antrag ab|lehne den urlaub ab
lege eine aufgabe an|lege eine neue baustelle an|lege einen neuen mitarbeiter an|erstelle eine rechnung|erstelle ein angebot|erstelle die leistungsnachweise für kalenderwoche|buche eine unterkunft|buche ein hotel|bestelle warnwesten|erinnere mich {T}|erinnere mich {T} um sechs uhr
plane {T} von sechs bis vierzehn uhr|setze {T} von sieben bis fünfzehn uhr|verschiebe die schicht auf {TAG}|verschiebe die schicht auf {T}|streiche die schicht {T}|streiche die nachtschicht {T}|streiche die frühschicht {T}|tausche die schichten {T}|kopiere die woche|reserviere den bus für {T}
um halb sechs|um viertel nach sechs|um viertel vor sieben|um sechs uhr dreißig|um sechs uhr|bis sechs uhr|von zweiundzwanzig bis sechs uhr|am treffpunkt sein soll|dass er {T} um sechs uhr am treffpunkt sein soll|dass sie {T} kommen soll|dass der treffpunkt {T} um sechs uhr ist|bitte melden|an alle
der kunde möchte ein angebot|der kunde hat angerufen|die lieferung kommt {T}|die lieferung ist da|die unterschrift fehlt noch|die arbeit ist fertig|das material fehlt noch|das werkzeug ist kaputt|der bus ist kaputt|wir sind fertig|wir kommen {T} später
wie steht das bautagebuch diese woche|wie vollständig ist mein tagesbericht|welche berichte sind noch nicht bearbeitet|was steht in der entscheidungsliste|welches auto ist wem zugeordnet|welche tankanfragen sind auffällig|wann und wo wird {T} gearbeitet|wer hat für den plan noch keine unterkunft|wie viele benachrichtigungen habe ich`.split(/[|\n]/).map((x) => x.trim()).filter(Boolean);
/** Was ein Mitarbeiter von unterwegs sagt. */
const UNTERWEGS = `
wann fange ich {T} an|wann muss ich {T} da sein|um wie viel uhr fange ich {T} an|wo muss ich {T} hin|wo arbeite ich {T}|mit wem arbeite ich {T}|wer arbeitet {T} mit mir|wer ist {T} in meinem team|wer fährt {T} mit mir|wer holt mich {T} ab|mit wem fahre ich {T}|welches auto fahre ich {T}|welchen bus nehme ich {T}
wann ist {T} feierabend|wann habe ich {T} feierabend|wie lange arbeite ich {T}|wann fahren wir {T} los|wo ist der treffpunkt und wann fahren wir los|wo treffen wir uns {T}|wie komme ich zur baustelle|wie ist die adresse von der baustelle|wie ist die adresse vom hotel|wo schlafe ich {T}|wo ist meine unterkunft|wer schläft in meinem zimmer
habe ich {T} schicht|habe ich {T} nachtschicht|habe ich {T} frühschicht|habe ich {T} frei|muss ich {T} arbeiten|was mache ich {T}|wer ist mein einsatzleiter|wer ist mein chef {T}|wer ist {T} mein sicherungsposten|wie ist die nummer vom büro|ruf das büro an|ruf meinen chef an
wie viele stunden habe ich {T}|wie viele stunden habe ich bis jetzt|meine stunden stimmen nicht|meine stunden von {T} stimmen nicht|ich habe {T} bis achtzehn uhr gearbeitet|ich habe {T} von sechs bis vierzehn uhr gearbeitet|meine pause war nur zwanzig minuten|ich hatte keine pause|ich habe eine halbe stunde pause gemacht|ich habe {T} länger gearbeitet
ist meine lohnabrechnung schon da|wo ist meine lohnabrechnung|zeig mir meine lohnabrechnung|wann kommt mein geld|wann bekomme ich meinen lohn|ich brauche einen vorschuss von zweihundert euro|ich möchte einen vorschuss von fünfhundert euro|ich habe für fünfzig euro getankt|ich brauche geld zum tanken|ich habe noch einen beleg|hier ist der beleg
wie viel urlaub habe ich noch|wie viele urlaubstage habe ich noch|ich möchte {T} urlaub nehmen|ich möchte im februar zwei wochen urlaub|ich brauche {T} einen tag frei|ist mein urlaub genehmigt|wurde mein urlaub genehmigt|ich möchte vom ersten bis zum zehnten urlaub
ich bin krank|ich bin krank und kann {T} nicht kommen|ich kann {T} nicht kommen|ich kann {T} nicht arbeiten|ich bin beim arzt|ich habe eine krankmeldung|ich bin wieder gesund|mein kind ist krank|ich habe mich verletzt|es gab einen unfall|ich hatte einen unfall
ich komme später|ich komme eine halbe stunde später|ich komme {T} eine halbe stunde später|ich komme zehn minuten später|ich verspäte mich|ich stehe im stau|wir stehen im stau|der zug hat verspätung|der zug kommt zu spät|der bus springt nicht an|der bus ist kaputt|das auto ist kaputt|wir haben eine panne|wir warten noch|wir sind da|wir sind auf der baustelle|ich bin auf dem weg|ich bin schon da
ich brauche neue arbeitsschuhe|ich brauche neue arbeitsschuhe größe dreiundvierzig|ich brauche neue schuhe in größe zweiundvierzig|ich brauche eine neue hose|ich brauche eine jacke|ich brauche einen neuen helm|mein helm ist kaputt|meine schuhe sind kaputt|meine jacke ist kaputt|ich habe meine handschuhe verloren|das werkzeug ist weg|es fehlt material|wir brauchen mehr material
welche unterlagen fehlen noch von mir|was fehlt noch von mir|was muss ich noch abgeben|was muss ich noch machen|wann läuft mein führerschein ab|wann läuft mein schein ab|wann ist meine nächste schulung|wann ist die unterweisung|bestätige meine schicht|bestätige meine schicht für {T}|ich bestätige die schicht|ich kann die schicht nicht machen|ich möchte meine schicht tauschen|kann ich meine schicht mit einem kollegen tauschen|wer kann mit mir tauschen
lies mir die letzte nachricht vor|lies mir meine nachrichten vor|habe ich eine neue nachricht|schreib dem büro|schreib dem büro dass ich {T} nicht kommen kann|schreib meinem chef dass ich später komme|sag dem büro bescheid|sag meinem chef dass ich krank bin|sag meinem team dass wir später kommen|frag das büro ob ich {T} frei habe|ich habe eine frage|ich brauche hilfe`.split(/[|\n]/).map((x) => x.trim()).filter(Boolean);
/** Was die Büros am Tag fragen und befehlen, quer durch die Profile. */
const BUERO = `
was ist {T} wichtig|was ist {T} los|was ist {T} schiefgelaufen|was muss ich {T} entscheiden|was hast du {T} gemacht|was hat sich seit gestern geändert|was gibt es neues|was kannst du|was brauchen wir {T}|gibt es {T} probleme|gibt es offene anträge|gibt es offene urlaubsanträge|gibt es konflikte im plan|gibt es {T} lücken im plan|ist {T} alles besetzt|ist die nächste woche voll besetzt|ist mein team vollständig|sind {T} alle da|haben alle bestätigt
wer ist {T} auf der baustelle|wer ist {T} vor ort|wer hat sich {T} vor ort gemeldet|wer kommt {T} zu spät|wer hat nicht bestätigt|wer hat noch nicht bestätigt|wer hat {T} zu viele stunden|wer hat die meisten überstunden|wer darf als sakra arbeiten|wer darf als sicherungsposten arbeiten|wer hat noch keine fahrt für {T}|wer fährt {T} wen|wer fährt mich {T}|wer schläft wo|wer schläft {T} im hotel|wer hat noch keine lohnabrechnung|wer hat keinen führerschein|wer hat keinen führerschein hochgeladen|wer hat seine unterlagen nicht abgegeben|wer hat den leistungsnachweis noch nicht unterschrieben|wer ist mein teamleiter|wer ist mein ansprechpartner|wer ist {T} in meinem team
erinnere alle die nicht bestätigt haben|erinnere alle die noch nicht bestätigt haben|schick den plan an alle|schicke allen den plan für nächste woche|schreib allen dass|schreib allen auf der baustelle|schreib dem team dass|lege eine aufgabe an|leg eine aufgabe an|leg eine aufgabe für {T} an|erinnere mich {T} um neun uhr|erinnere mich {T} daran|notiere bitte|zeig mir den plan|zeig mir den plan für {T}|zeig mir die offenen rechnungen|zeig mir die schichten von {T}|öffne den wochenplan|öffne die rechnungen|mach das rückgängig|nein|ja|ja bitte|nein danke|danke|danke schön|vielen dank|hallo|guten morgen|stopp|abbrechen
wie viele leute sind {T} im einsatz|wie viele mitarbeiter haben wir|wie viele stunden haben wir {T} geleistet|wie viele stunden haben wir {T} geplant|wie viele überstunden haben wir {T}|wie viele fahrzeuge haben wir|wie viele helme sind im lager|wie viele westen haben wir noch|wie viel kraftstoff haben wir {T} verbraucht|wie viel haben wir {T} verdient|wie viel umsatz haben wir {T} gemacht|wie viel kostet uns die woche|was kostet uns die woche|wie hoch sind die offenen rechnungen|wie lange dauert die baustelle noch|können wir noch einen auftrag annehmen|haben wir {T} genug leute
welche schichten sind offen|welche baustelle macht mir sorgen|welche baustelle hat die meisten stunden|welche baustellen laufen gerade|welche baustellen enden {T}|welche berichte fehlen|welche tagesberichte fehlen noch|welche leistungsnachweise soll ich prüfen|welche leistungsnachweise sind noch nicht unterschrieben|welche abweichungen sind offen|welche stunden sind noch nicht geprüft|welche rechnungen sind offen|welche rechnungen können wir schreiben|welche autos müssen zum tüv|welche autos sind frei|welches auto ist kaputt|welches auto habe ich|welches auto ist frei|welche betten sind frei|welche zimmer sind frei|welches material fehlt|welches material ist knapp|welches werkzeug fehlt|welche verträge laufen aus|welche nachweise laufen {T} ab|welche dokumente fehlen mir|welche dokumente fehlen noch|welche unterweisungen fehlen noch
wo ist der bus|wo steht das auto|wo finde ich den plan|bekomme ich zuschläge|wie ändere ich meine adresse|wie ändere ich meine telefonnummer|wie melde ich mich krank|wie beantrage ich urlaub|wie viele überstunden habe ich|läuft ein nachweis von mir ab|ich habe getankt|ich habe mein handy verloren|ich habe den schlüssel verloren|der schlüssel fehlt|der schlüssel für die wohnung fehlt|der kollege ist nicht da|ich finde die baustelle nicht|ich bin fertig|ich will mit dem büro telefonieren|ich brauche neue handschuhe|was habe ich {T} gearbeitet|was ist meine aufgabe {T}|wann habe ich pause|ich verstehe das nicht`.split(/[|\n]/).map((x) => x.trim()).filter(Boolean);
/** Zwei Aufträge in einem Satz : so geht der zweite los, mit « ihm », « ihr » und « dafür » statt eines Namens (gemessen am 24.12. an langen Befehlen). */
const DAZU = `
zeig mir den fuhrpark|öffne den fuhrpark|zeig mir den kraftstoff|öffne den kraftstoff|zeig mir die einsatzleitung|öffne die einsatzleitung|zeig mir die baustellen|öffne die baustellen|zeig mir die mitarbeiter|öffne die mitarbeiter|zeig mir die leistungsnachweise|öffne die leistungsnachweise|zeig mir die projekte|öffne die projekte|zeig mir die fahrgemeinschaft|öffne die fahrgemeinschaft|zeig mir die unterkunft|öffne die unterkunft|zeig mir die materialwirtschaft|öffne die materialwirtschaft|zeig mir die verwaltung|öffne die verwaltung|zeig mir die lohnbuchhaltung|öffne die lohnbuchhaltung|zeig mir die geschäftsführung|öffne die geschäftsführung|zeig mir die vorschläge|öffne die vorschläge|zeig mir die störungen|öffne die störungen|zeig mir die abläufe|öffne die abläufe|zeig mir die signale|öffne die signale|zeig mir das qualitätsmanagement|öffne das qualitätsmanagement|zeig mir das material|öffne das material|zeig mir den projektmanager|öffne den projektmanager|zeig mir den teamleiter|öffne den teamleiter|zeig mir den wochenplan|öffne den wochenplan|zeig mir den zwilling|öffne den zwilling|was brennt gerade|was brennt heute|was ist der engpass|was droht heute|was ist im qualitätsmanagement offen|welche fahrzeuge sind heute unterwegs|welche fahrzeuge sind {T} unterwegs|welche schichten sind diese woche unbesetzt|welche schichten sind diese woche offen|welche bedingungen blockieren stunden|wer hat noch keine unterkunft|wer kann {T} einspringen|wer kann einspringen|was fehlt hier noch|was passiert wenn {T} jemand ausfällt|was passiert wenn|
und schreib ihm|und schreib ihr|und schreib ihnen|und schreib ihm dass er|und schreib ihr dass sie|und schreib ihm dass wir|und schreib ihm eine nachricht|und schreib ihr eine kurze nachricht|und schreib allen die {T} frei haben|und schreib allen die eingeplant sind|und schreib dem büro dass|und schreib meinem chef dass|und schreib es dem team|und sag ihm bescheid|und sag ihr bescheid|und sag allen bescheid|und sag beiden bescheid|und sag dem büro bescheid|und sag dem einsatzleiter bescheid|sag bitte dem büro bescheid|sag das bitte meinem chef|und sag mir|und sag mir wer|und sag mir wo|und sag mir wann|und sag mir wie viele|und sag mir ob|und sag mir wer {T} fehlt|und sag mir wo ich schlafe|und sag mir wo noch jemand fehlt
und schick ihm den plan|und schick ihm den neuen plan|und schick ihr den neuen plan|und schick ihm die adresse|und schick ihr die adresse|und schick es ihm|und schick ihn an alle|und frag ob|und frag ihn ob er {T} arbeiten kann|und frag sie ob sie {T} kann|und such einen ersatz|und such mir einen ersatz|und such mir einen ersatz für ihn|und such mir einen ersatz für sie|und finde einen ersatz für ihn|und nimm ihn {T} raus|und nimm sie aus dem plan|und setz ihn {T} ein|und setz sie {T} ein|und setz dafür|dafür ein|und plane ihn {T} ein|und plan ihn dann {T} ein|und plane sie dann für {T} ein|und trag ihn ein|und trag ihn {T} ein|und trag sie als fahrer ein|und trag ihn in die fahrgemeinschaft ein|trag bitte ein|trag bitte ein dass ich um|dass ich um {Z} uhr feierabend gemacht habe|dass wir um {Z} uhr fertig waren
und erinnere mich {T}|und erinnere ihn {T}|und erinnere sie {T}|und erinnere alle|und leg eine aufgabe an|und leg eine aufgabe für {T} an|leg eine aufgabe für ihn an|dass er das werkzeug zurückbringen soll|und zeig mir den plan|und zeig mir die stunden|und zeig mir wer {T} frei ist|und öffne den plan|und lies sie mir vor|und lies mir vor|und bestätige die schicht|und genehmige den urlaub|und lehne den antrag ab|und verschiebe die schicht|und ändere die schicht|und streiche die schicht|und lösche die aufgabe|und buche ein bett|und buche ein hotel für ihn|und reserviere den bus|und druck ihn aus|und vergleiche sie mit
und wer fährt den bus|und wer fährt|und wer nimmt mich mit|wer nimmt mich im auto mit|und wer ist {T} frei|und wer hat noch luft|und wer hat noch frei|und wer fehlt noch|und wer muss sie unterschreiben|und wer könnte meine schicht übernehmen|und wer ist sicherungsposten|und mit wem arbeite ich|und wo ist der treffpunkt|und wo schlafe ich|und wo finde ich die abrechnung|und wann fahren wir los|und wann kommt|und bis wann muss ich sie abgeben|und welche sind in der werkstatt|und welche müssen bald zum tüv|und wie viele überstunden|und wie viele überstunden sind das|und wie viele tage habe ich noch|und wie viel geld ist das|und wie viel kostet das|wie viel ist das zusammen|und wie komme ich dahin|und wie ist seine nummer|und wie lange bleiben|und was muss ich mitbringen|muss ich etwas mitbringen|und was fehlt noch|und muss ich {T} arbeiten|und kann {T} nicht kommen|oder bin ich eingeplant|oder brauchen wir noch jemanden|und reicht das material|reicht das material noch bis ende der woche
kann ich {T} frei haben|kann ich {T} freihaben|darf ich {T} später kommen|an dem tag frei haben|weil der zug ausgefallen ist|weil der bus kaputt ist|weil ich krank bin|weil ich zum arzt muss|dass der bus eine panne hat|dass die schicht {T} ausfällt|dass {T} erst um {Z} uhr begonnen wird|dass wir erst gegen {Z} uhr ankommen|ich war {Z} stunden da|und nicht {Z}|ich war {Z} stunden da und nicht sechs|im plan steht nur bis {Z} uhr|aber im plan steht|den beleg habe ich hochgeladen|und ich komme heute abend nicht rein|und zwei paar handschuhe|und zwei helme|zwei paar handschuhe|einen gültigen schein hat|ob er einen gültigen schein hat|ob mein urlaub genehmigt ist|ist morgen alles besetzt oder
ich habe die krankmeldung hochgeladen|die krankmeldung schicke ich später|die krankmeldung kommt {T}|ich brauche eine krankmeldung|wer hat noch keine krankmeldung|welche schutzausrüstung brauche ich {T}|meine schutzausrüstung ist kaputt|wer hat keine schutzausrüstung|wann ist die sperrpause|wann beginnt die sperrpause|wie lange dauert die sperrpause|wann endet die sperrpause {T}|plane einen bahnübergangsposten ein|wer ist {T} bahnübergangsposten|als bahnübergangsposten ein|ich brauche tankgeld|ich möchte tankgeld beantragen|ist mein tankgeld genehmigt|zeig mir die tankanfragen|welche tankanfragen sind offen|genehmige die tankanfrage|meine tankanfrage ist noch offen|der kilometerstand ist|wie ist der kilometerstand|trag den kilometerstand ein|öffne die zeiterfassung|zeig mir die zeiterfassung|welches mietmaterial ist {T} fällig|wo ist das mietmaterial|das mietmaterial muss zurück|bekomme ich nachtzuschlag|wie hoch ist der nachtzuschlag|schick mir den stundennachweis|zeig mir den stundenzettel|mein stundenzettel fehlt|frag die einsatzleitung|sag der einsatzleitung bescheid|öffne die entscheidungsliste|wir brauchen handlampen|wir brauchen neue handlampen|wir brauchen schwellenschrauben|es fehlen schwellenschrauben|schreib meinem teamleiter|schreib meinem teamleiter dass ich später komme|sag meinem teamleiter bescheid|wer ist mein teamleiter`.split(/[|\n]/).map((x) => x.trim()).filter(Boolean);
/** Worte rund um einen Namen : davor (…) und danach. */
const UM_PERSON = `wo ist {P} {T} eingeplant|wo arbeitet {P} {T}|wo ist {P} {T}|wer kann {T} für {P} einspringen|wer kann {T} für {P} übernehmen|wer arbeitet mit {P}|wann hat {P} urlaub|wann kommt {P}|hat {P} einen gültigen schein|hat {P} einen gültigen sipo schein|hat {P} {T} urlaub|hat {P} {T} frei|hat {P} den plan gelesen|ist {P} {T} krank|ist {P} {T} frei|wie viele stunden hat {P} {T}|wie viele stunden hat {P} {T} gearbeitet|welche scheine hat {P}
plane {P} {T} ein|plane {P} am {TAG} von sechs bis vierzehn uhr|setze {P} {T} als fahrer ein|setze {P} am {TAG} von sieben bis fünfzehn uhr ein|trage {P} {T} als fahrer ein|trage {P} {T} ein|streiche {P} {T}|streiche die schicht von {P} {T}|verschiebe die schicht von {P} auf {TAG}|verschiebe {P} auf {TAG}|tausche {P} und {P} {T}|tausche {P} mit {P} {T}|ersetze {P} durch {P}
schreibe {P} dass er {T} kommt|schreibe {P} dass sie {T} kommt|schreibe {P} dass der treffpunkt|schreibe an {P}|sag {P} dass|sage {P} dass|frage {P} ob|rufe {P} an|genehmige den urlaub von {P}|genehmige den urlaub von {P} vom vierten|lehne den urlaub von {P} ab|melde {P} {T} krank|melde {P} für {T} krank|zeig mir {P}|zeig mir die stunden von {P}|wann läuft der führerschein von {P} ab|{P} ist krank|{P} ist {T} krank|{P} kommt {T} nicht|{P} fehlt {T}|{P} hat {T} frei|such einen ersatz für {P}|such einen ersatz für {P} {T}|finde einen ersatz für {P}|nimm {P} {T} raus|nimm {P} aus dem plan|setz {P} {T} ein|ruf {P} an|ruf bitte {P} an|schreib {P} dass er {T} um sechs uhr da sein soll|schreib {P} dass|schreib {P} eine nachricht|schick {P} den plan|erinnere {P}|erinnere {P} an die schicht|was passiert wenn {P} {T} ausfällt|wenn {P} {T} ausfällt|wie viel urlaub hat {P} noch|wie viele überstunden hat {P}|was macht {P} {T}|wer vertritt {P} {T}|buch ein bett für {P}|wo schläft {P} {T}|welches auto hat {P} {T}|mit wem arbeitet {P} {T}|ist {P} {T} eingeplant|ist {P} schon da|hat {P} bestätigt|hat {P} die schicht bestätigt|wann hat {P} feierabend|wie ist die nummer von {P}|gib mir die nummer von {P}|wann laufen die scheine von {P} ab|lege eine aufgabe für {P} an|eine nachricht an {P}`.split(/[|\n]/).map((x) => x.trim());
/** Das Häufigste um einen Namen : für JEDEN Namen, nicht reihum (« Enno ist krank » ging sonst unter). */
const IMMER = `{P} ist krank|wo ist {P} {T}|schreib {P} dass|such einen ersatz für {P}|nimm {P} {T} raus|verschiebe {P} auf|hat {P} {T} urlaub|wie viele stunden hat {P} {T}|ruf {P} an|was passiert wenn {P} {T} ausfällt|setz {P} {T}`.split("|");
const UM_ORT = `wer arbeitet {T} in {O}|wer ist {T} in {O} eingeplant|wer ist {T} auf {O}|wer fährt {T} nach {O}|wer wohnt in der unterkunft in {O}|wann endet der einsatz in {O}|wann beginnt {O}|was kostet die baustelle {O} im dezember|die kosten für die baustelle {O}|welche unterkunft ist für {O} gebucht|der fahrgemeinschaft nach {O}|uhr in {O} ein|{T} in {O} ein|als fahrer in {O} ein|die nachtschicht {T} in {O}|die schicht {T} in {O}|zeig mir die baustelle {O}|wo ist {O}|der treffpunkt in {O}|wie weit ist {O}|die leistungsnachweise von {O}|wie weit ist {O}|wann endet {O}|wann ist {O} fertig|wer ist sakra auf {O} {T}|wer ist {T} sakra in {O}|wer ist sicherungsposten auf {O} {T}|setz jemanden {T} in {O} ein|auf {O} fehlt {T} jemand|wie viele leute sind {T} auf {O}|was fehlt auf {O}|was kostet uns {O}|macht {O} verlust|wie viele stunden hat {O} {T}|wo ist der treffpunkt für {O}|wie ist die adresse von {O}|auf {O}|nach {O}`.split("|");

/** {T} und {TAG} füllen, der Reihe nach : jede Form kommt vor, die Liste bleibt kurz. */
let dreh = 0;
const fuellen = (satz) => satz.replace(/\{TAG\}/g, () => TAGE[dreh++ % 7]).replace(/\{T\}/g, () => WANN[dreh++ % WANN.length]).replace(/\{Z\}/g, () => ZAHLEN[3 + dreh++ % 16]);
const ZEIT = new Set([...WANN, ...TAGE, ...MONATE]), ZAHL = new Set([...ZAHLEN, ...ORDNUNG]), GROSSE_ZAHL = /^[a-zäöüß]*(zig|dreißig|hundert|tausend)$/;
const KURZ = { hbf: "hauptbahnhof", bf: "bahnhof", bhf: "bahnhof", gbf: "güterbahnhof", rbf: "rangierbahnhof", bü: "bahnübergang" };

/** namen : { personen: [Text], orte: [Text] } ; kennt(wort) : steht es im Modell ?
 *  → { saetze: [Text], zurueck(text) } : was Vosk erwarten darf, und der Weg von den Stücken zurück zum Namen. */
export function hausListe(namen, kennt, { bericht = null } = {}) {
  const FA = bericht ? [...FACH, ...bericht.fach] : FACH;   // `bericht` { saetze, fach, person, ort } : ein Tagesbericht statt Fragen und Befehlen (berichtSprache.js)
  dreh = 0; const saetze = [], wege = new Map(), merk = new Map();
  const teile = (w) => { if (!merk.has(w)) merk.set(w, stuecke(KURZ[klein(w)] || w, kennt)); return merk.get(w); };
  const fach = (s) => s.split(" ").map((w) => { const f = FA.find((x) => klein(x) === w); return f ? (teile(f)[0] || [w]).join(" ") : w; }).join(" ");
  const rein = (s) => { saetze.push(fach(s)); };
  const oft = Math.max(1, Math.ceil(((namen?.personen?.length || 0) + (namen?.orte?.length || 0)) / 25));   // je mehr Namen, desto öfter die Sätze : sonst hört er überall Namen
  for (const s of bericht ? bericht.saetze : [...SAETZE, ...BUERO, ...UNTERWEGS]) { const k = (s.includes("{T}") ? 3 : s.includes("{TAG}") ? 2 : 1) * oft; for (let i = 0; i < k; i++) rein(fuellen(s)); }
  for (const t of WANN) rein(t); for (const t of TAGE) { rein(`am ${t} von`); rein(`auf ${t} um`); }
  for (const z of ZAHLEN) { rein(`um ${z} uhr`); rein(`von ${z} bis`); rein(`bis ${z} uhr`); rein(`kalenderwoche ${z}`); rein(`${z} uhr`); } for (const z of ["zweiunddreißig", "dreiunddreißig", "vierunddreißig", "fünfunddreißig", "sechsunddreißig", "siebenunddreißig", "achtunddreißig", "neununddreißig", "vierzig", "einundvierzig", "zweiundvierzig", "dreiundvierzig", "vierundvierzig", "fünfundvierzig", "sechsundvierzig", "siebenundvierzig", "achtundvierzig", "neunundvierzig", "fünfzig", "einundfünfzig", "zweiundfünfzig", "dreiundfünfzig"]) rein(`kalenderwoche ${z}`);
  for (const [i, z] of ORDNUNG.entries()) { rein(`am ${z} ${MONATE[i % 12]}`); rein(`vom ${z} bis zum ${ORDNUNG[(i + 4) % 31]} ${MONATE[(i + 5) % 12]}`); }
  if (!bericht) for (const a of ALS) { rein(`als ${a} ein`); rein(`als ${a} in`); rein(`als ${a} {T}`.replace("{T}", "morgen")); }
  // Ein Name in jeder Umgebung einmal : reihum, damit die Liste mit dem Haus nur langsam wächst.
  const legen = (liste, um, marke, art) => {
    let u = 0;
    for (const { worte, wert } of liste) {
      let formen = [[]]; for (const w of worte) { const st = teile(w).slice(0, 3); if (!st.length) { formen = []; break; } formen = formen.flatMap((f) => st.map((x) => [...f, ...x])).slice(0, 6); }
      //  Das freie Hören schreibt dasselbe auch anders (« test man ») : es zählt für den Weg zurück, nicht für die Liste.
      let auch = [[]]; for (const w of worte) auch = auch.flatMap((f) => stuecke(KURZ[klein(w)] || w, kennt, 6, true).slice(0, worte.length > 2 ? 2 : 6).map((x) => [...f, ...x])).slice(0, 36);
      for (const f of auch) { const s = f.join(" "); if (s.includes(" ") && !wege.has(s)) wege.set(s, new Set([wert])); }
      for (const f of formen) {
        const s = f.join(" "); if (!s) continue; const da = wege.get(s); if (da) { da.add(wert); } else wege.set(s, new Set([wert]));
        for (let i = 0; i < um.length; i += art) rein(fuellen(um[(u + i) % um.length].replaceAll(marke, s))); u++; if (marke === "{P}" && !bericht) for (const x of IMMER) rein(fuellen(x.replace(marke, s)));
      }
    }
  };
  const worteVon = (t) => String(t).replace(/\([^)]*\)/g, " ").split(/[^\p{L}]+/u).filter((x) => x.length > 1);
  const P = [], O = [];
  for (const p of (namen && namen.personen) || []) { const w = worteVon(p); if (!w.length) continue; const ganz = String(p).replace(/\s*\([^)]*\)/g, "").trim(), nach = ganz.split(/\s+/).at(-1); P.push({ worte: w, wert: ganz });
    if (w.length > 1) { if (nach.includes("-")) P.push({ worte: [w[0], worteVon(nach)[0]], wert: ganz }); P.push({ worte: worteVon(nach), wert: nach }); P.push({ worte: [w[0]], wert: w[0] }); } }
  for (const o of (namen && namen.orte) || []) { const w = worteVon(o); if (!w.length) continue; O.push({ worte: w, wert: String(o).replace(/\s*\([^)]*\)/g, "").trim() }); if (w.length > 1) O.push({ worte: [w[0]], wert: w[0] }); }
  legen(P, bericht ? bericht.person : UM_PERSON, "{P}", bericht ? 1 : 2); legen(O, bericht ? bericht.ort : UM_ORT, "{O}", 1);
  if (!bericht) for (const s of DAZU) rein(fuellen(s));   // einmal reicht : öfter verdrängten sie die Namen
  for (const wert of FA) for (const st of teile(wert)) { const f = st.join(" "); if (!wege.has(f)) wege.set(f, new Set([wert])); }
  const lang = [...wege.keys()].filter((s) => bericht || s.includes(" ") || [...wege.get(s)][0].toLowerCase() !== s).sort((a, b) => b.length - a.length);
  const zurueck = (text) => { let t = ` ${text} `; for (const s of lang) if (t.includes(` ${s} `)) t = t.split(` ${s} `).join(` ${[...wege.get(s)][0].replace(/ /g, "\uE000")} `); return t.replace(/\uE000/g, " ").replace(/\s+/g, " ").trim(); };
  // Namen, die GLEICH klingen (« Meier », « Mayer ») : das Ohr kann sie nicht trennen, also fragt Wily.
  const klaenge = new Map(); for (const [s, w] of wege) { const k = klang(s.replace(/ /g, "")); if (!klaenge.has(k)) klaenge.set(k, new Set()); for (const x of w) klaenge.get(k).add(x); }
  const gleich = (text) => { const t = ` ${text} `; for (const s of [...wege.keys()].sort((a, b) => b.length - a.length)) if (t.includes(` ${s} `)) { const l = [...klaenge.get(klang(s.replace(/ /g, "")))]; if (l.length > 1) return { von: [...wege.get(s)][0], namen: l.sort((a, b) => a.localeCompare(b)).slice(0, 4) }; if (s.includes(" ")) return null; } return null; };
  //  Ein Satz als Folge von Plätzen (hausSatz.js) : Name, Baustelle, Zeit und Zahl sind austauschbar, alles andere steht für sich.
  const rufe = [...P, ...O].flatMap((x, i) => { const st = x.worte.map((w) => (teile(w)[0] || [])); return st.every((y) => y.length) ? [{ art: i < P.length ? "{P}" : "{O}", text: st.flat().join(" "), klang: x.worte.map((w) => KURZ[klein(w)] || w).join(""), wert: x.wert }] : []; });
  const orte = new Set(O.map((x) => x.wert)), FW = new Set(FA), weit = Math.max(1, ...lang.map((s) => s.split(" ").length));
  const stelle = (w) => { const aus = []; for (let i = 0; i < w.length;) { let n = Math.min(weit, w.length - i), art = null, s = ""; for (; n > 0; n--) { s = w.slice(i, i + n).join(" "); if (wege.has(s)) { const x = [...wege.get(s)][0]; art = FW.has(x) ? klein(x) : orte.has(x) ? "{O}" : "{P}"; break; } if (ZEIT.has(s)) { art = "{T}"; break; } if (n === 1 && (ZAHL.has(s) || (bericht && GROSSE_ZAHL.test(s)))) { art = "{Z}"; break; } } if (!art) { n = 1; art = s = w[i]; } aus.push({ art, text: s }); i += n; } return aus; };
  const drin = new Set(saetze.join(" ").split(" ")), alles = ` ${saetze.join(" | ")} `;
  const laute = [...new Set([...P, ...O].flatMap((x) => x.worte).map((x) => klang(x)).filter((x) => x.length >= 5))];
  const klingtWieName = (w) => { const k = klang(w); return k.length >= 5 && laute.some((n) => { const l = Math.max(n.length, k.length); return fehler(k, n, l) / l <= 0.45; }); };
  //  Im Bericht zählen Zahlen, Tage und Namen als Platz (« fünfundzwanzig schienen abgeladen ») : drei Plätze hintereinander, wie in einem Satz des Berichts.
  let folgen = null; const folgeBericht = (f) => { if (!folgen) { folgen = new Set(); for (const s of saetze) { const x = stelle(s.split(" ")).map((y) => y.art); for (let i = 0; i < x.length; i++) for (let n = 1; n <= 3 && i + n <= x.length; n++) folgen.add(x.slice(i, i + n).join(" ")); } } const x = stelle(f.split(" ")).map((y) => y.art); return folgen.has(x.join(" ")); };
  return { saetze, zurueck, stelle, rufe, gleich, klingtWieName, kennt: (w) => drin.has(w), folge: bericht ? folgeBericht : (f) => alles.includes(` ${f} `), name: (t, ganz = false) => (ganz ? wege.has(t) : (bericht && t.split(" ").some((x) => wege.has(x))) || lang.some((s) => ` ${t} `.includes(` ${s} `))) };
}

/** Dieselbe Liste für einen Mitarbeiter, der Französisch, Englisch, Türkisch oder Polnisch spricht (hausSprachen.js) : ohne Namen, denn sein Schirm fragt nicht nach Personen.
 *  Ein Wort, das sein Modell nicht kennt, steht so da, wie das Modell es hören kann (« pay slip »), und `zurueck` schreibt es richtig ; geht das nicht, endet der Satz dort. `null` : keine Liste für diese Sprache. */
export function sprachListe(sprache, kennt) {
  const saetze = [], wege = new Map();
  for (const satz of saetzeDer(sprache)) {
    const fremd = satz.split(" ").filter((w) => !kennt(w)), formen = fremd.map((w) => ohrFuer(sprache, w).filter((f) => f.split(" ").every(kennt)));
    for (let i = 0; i < Math.max(1, ...formen.map((f) => f.length)); i++) {
      let n = 0; const l = [[]]; for (const w of satz.split(" ")) { if (kennt(w)) { l.at(-1).push(w); continue; } const f = formen[n++], x = f[i % (f.length || 1)]; if (x) { l.at(-1).push(x); wege.set(x, w); } else l.push([]); }
      for (const s of l) if (s.length) saetze.push(s.join(" "));
    }
  }
  if (!saetze.length) return null; const drin = new Set(saetze.join(" ").split(" ")), lang = [...wege.keys()].sort((x, y) => y.length - x.length);
  const zurueck = (text) => { let t = ` ${text} `; for (const s of lang) t = t.split(` ${s} `).join(` ${wege.get(s)} `); return t.trim(); };
  return { saetze, zurueck, gleich: () => null, klingtWieName: () => false, kennt: (w) => drin.has(w), name: () => false, fremd: true };
}

// ------------------------------------------------------------ zwei Hörer, ein Satz
const NAH = 0.07;   // Sekunden : so genau müssen zwei Wortgrenzen aufeinander fallen
/** Beide Sätze an ihren gemeinsamen Wortgrenzen geschnitten : [{ a, b }], so klein wie möglich ; ein Name wird nie zerschnitten. */
function schneiden(e, z, name) {
  const fest = z.map(() => false); for (let n = Math.min(6, z.length); n >= 2; n--) for (let i = 0; i + n <= z.length; i++) if (name(z.slice(i, i + n).map((x) => x.word).join(" "), true)) for (let k = i + 1; k < i + n; k++) fest[k] = true;
  const aus = []; let i0 = 0, j0 = 0;
  for (let i = 1, j = 1; i <= e.length; i++) {
    if (i === e.length) { aus.push({ a: e.slice(i0), b: z.slice(j0) }); break; }
    while (j < z.length && z[j].start < e[i].start - NAH) j++;
    if (j < z.length && j > j0 && !fest[j] && Math.abs(z[j].start - e[i].start) <= NAH) { aus.push({ a: e.slice(i0, i), b: z.slice(j0, j) }); i0 = i; j0 = j; }
  }
  return aus;
}
/** Das Fragewort am Anfang ist kurz und geht am leichtesten unter : « der ist heute krank » → « wer ist … », « die hoch sind … » → « wie hoch … ». */
const TUT = /^(ist|hat|arbeitet|fährt|kann|fehlt|kommt|wohnt|war)$/;
function fragewort(l, e, z) {
  const w = l.slice(); if (z.length && e.length && l[0] === z[0].word && TUT.test(l[0]) && /^(der|er|wer|mehr)$/.test(e[0].word) && z[0].start - e[0].start > 0.05) w.unshift("wer");
  if (/^(der|er|mehr)$/.test(w[0]) && TUT.test(w[1] || "")) w[0] = "wer";
  if (/^(die|der|vier)$/.test(w[0]) && /^(hoch|viele?|lange|oft|weit)$/.test(w[1] || "")) w[0] = "wie";
  if (/^(die|der)$/.test(w[0]) && w[1] === "vier" && /^(urlaub|stunden|überstunden|geld|material|kraftstoff|zeit|leute|mitarbeiter|tage|urlaubstage)$/.test(w[2] || "")) w.splice(0, 2, "wie", /^(urlaub|geld|material|kraftstoff|zeit)$/.test(w[2]) ? "viel" : "viele");   // « die vier urlaub habe ich noch »
  if (w[0] === "die" && w[2] === "ich" && /^(änder|meld|bekomm|komm|mach|beantrag|find|schick)e$/.test(w[1])) w[0] = "wie"; if (/^(du|wo)$/.test(w[0]) && /^(muss|arbeite|schlafe)$/.test(w[1] || "") && w[2] === "ich") w[0] = "wo";
  if (w.join(" ") === "das kannst du") w[0] = "was"; if (w[0] === "ist" && w[1] === "die" && w[2] === "adresse") w.unshift("wie");
  if (/^viele?$/.test(w[0]) && w.length > 3 && !/^grüße$/.test(w[1])) w.unshift("wie");   // « viel kraftstoff wurde … getankt »
  return w;
}
/** Was beim ersten Hören schon SICHER war, in ununterbrochenen Stücken : es kommt mit in die Liste, damit das zweite Hören ein richtiges Wort nicht verlernt
 *  (« mein Helm » wurde sonst « mann helm », gemessen am 24.12. an 30 Sätzen von Mitarbeitern).
 *  Ein fremdes Wort, das wie ein Name des Hauses klingt (« demoskopie » für Demowski), kommt NICHT mit : dort soll der Name gewinnen können. */
export function sichereStuecke(erst, { kennt = () => true, klingtWieName = () => false } = {}, ab = 0.9) {
  const aus = []; let l = []; const zu = () => { if (l.length) aus.push(l.join(" ")); l = []; };
  for (const x of erst || []) if (Number(x.conf) >= ab && (kennt(x.word) || !klingtWieName(x.word))) l.push(x.word); else zu();
  zu(); return aus;
}
/** erst, zweit : [{ word, conf, start, end }] : das freie Hören und das Hören mit der Liste ; kennt(wort) : steht es in der Liste ? name(stücke, ganz) : ist (oder enthält) das ein Name ?
 *  → { worte, vertraut } : die Wörter des Satzes ; `vertraut` : es war ein Satz des Hauses. Ist der Satz des Hauses durchweg sicher und klingt er wie das Gehörte, gilt er. Sonst Stück für Stück : ein Name, der so klang, wird eingesetzt ;
 *  ein Wort, das die Liste gar nicht kennt (« Bagger », « Stellwerk »), bleibt, wie es frei gehört wurde. */
export function zusammen(erst, zweit, { kennt = () => true, name = () => false, folge = () => true, fremd: andereSprache = false, streit = false } = {}) {
  const e = erst || [], z = zweit || [], fertig = (l, vertraut, frag = []) => ({ worte: andereSprache ? l : fragewort(l, e, z), vertraut, ...(streit ? { strittig: frag } : {}) }); if (!z.length || !e.length) return { worte: e.map((x) => x.word), vertraut: false };
  const gut = (x) => (x.word === "[unk]" ? 0 : Number(x.conf) || 0), mittel = (l) => (l.length ? l.reduce((s, x) => s + gut(x), 0) / l.length : 0), worte = (l) => l.map((x) => x.word).join(" ");
  const laut = (l) => klang(l.map((x) => (x.word === "[unk]" ? "" : x.word)).join("")), abstand = (a, b) => { const x = laut(a), y = laut(b), n = Math.max(x.length, y.length, 1); return fehler(x, y, n) / n; };
  const weit = abstand(e, z);
  const teile = schneiden(e, z, name), fremd = (t) => t.a.some((x) => !kennt(x.word) && x.word.length > 3);
  const verdraengt = teile.filter((t) => fremd(t) && !name(worte(t.b)) && mittel(t.a) >= 0.8 && abstand(t.a, t.b) > 0.35).length;
  //  Sicher gehört : bleibt, außer ein Name des Hauses klang so. Gilt für JEDES Wort des Stücks (« wieviele Überstunden » wurde « wie viele stunden », gemessen am 24.12.) ; nur das allererste Wort darf sich ändern.
  const eng = (l) => l.map((x) => x.word).join(""), gehoertSicher = (t, i) => t.b.length > 0 && !name(worte(t.b)) && t.a.some((x, k) => (i > 0 || k > 0) && gut(x) >= 0.9 && !t.b.some((y) => y.word === x.word) && !eng(t.b).includes(x.word) && !(t.a.length > 1 && eng(t.a) === eng(t.b)));
  //  Drei Wörter hintereinander, wie sie in einem Satz des Hauses stehen, müssen das neue Wort tragen : sonst ist es geraten (« irgendwem » wurde « abend wenn », gemessen am 24.12. an 120 fremden Sätzen).
  const zw = z.map((x) => x.word), belegt = (t) => { const von = z.indexOf(t.b[0]), bis = von + t.b.length; if (z.length < 3) return folge(zw.join(" ")); for (let k = Math.max(0, von - 2); k < bis && k + 3 <= z.length; k++) if (folge(zw.slice(k, k + 3).join(" "))) return true; return false; };
  //  Was frei gehört wurde und selbst in einem Satz des Hauses steht, bleibt (« frei haben » wurde « feierabend », gemessen am 24.12. an langen Befehlen).
  const ew = e.map((x) => x.word), steht = (t) => { const von = e.indexOf(t.a[0]), bis = von + t.a.length; if (t.a.length < 2 || mittel(t.a) < 0.8 || name(worte(t.b))) return false; for (let k = Math.max(0, von - 1); k <= von && k + 3 <= e.length; k++) if (k + 3 >= bis && folge(ew.slice(k, k + 3).join(" "))) return true; return false; };
  const geraten = (t) => worte(t.a) !== worte(t.b) && t.b.length > 0 && !name(worte(t.b)) && !belegt(t);
  const erfunden = (t) => streit && t.b.length === 1 && worte(t.a) !== worte(t.b) && name(worte(t.b)) && abstand(t.a, t.b) > 0.34;   // im Diktat nie ein Vorname, wo er nicht klang (« Ladekabel » wurde « Alba die Kabel », gemessen am 25.12.)
  if (z.length <= 16 && weit <= 0.4 && !teile.some(erfunden) && !teile.some(gehoertSicher) && !teile.some(geraten) && !teile.some((t) => worte(t.a) !== worte(t.b) && steht(t)) && z.every((x) => gut(x) >= 0.75) && !teile.some((t) => fremd(t) && mittel(t.a) >= 0.95 && abstand(t.a, t.b) > 0.35 && !name(worte(t.b), true))) return fertig(z.map((x) => x.word), true);
  const vertraut = z.filter((x) => gut(x) >= 0.75).length / z.length >= 0.65 && weit <= 0.5 && verdraengt < 2;
  const strittig = []; const l = teile.flatMap((t, nr) => { const r = waehlen(t, nr); if (r === t.a && worte(t.a) !== worte(t.b)) strittig.push(...t.a.filter((x) => (gut(x) < 0.9 || mittel(t.b) >= 0.9) && !t.b.some((y) => y.word === x.word))); else strittig.push(...r.filter((x) => gut(x) < 0.65 || (r === t.b && worte(t.a) !== worte(t.b) && name(x.word) && abstand(t.a, t.b) > 0.25))); return r; });   // `strittig` : hier waren sich die beiden Hörer nicht einig, oder keiner war sicher
  return fertig(l.map((x) => x.word), vertraut, strittig.map((x) => x.word));
  function waehlen(t, nr) {
    const { a, b } = t; if (worte(a) === worte(b)) return b; if (!b.length || b.some((x) => x.word === "[unk]")) return a;
    const d = abstand(a, b), cb = mittel(b);
    if (erfunden(t)) return a;
    if (name(worte(b))) return cb >= 0.6 && (vertraut ? d <= 0.62 : d <= 0.4 && name(worte(b), true)) ? b : a;
    if (!vertraut || gehoertSicher(t, nr) || geraten(t) || steht(t)) return a;
    if (nr === 0 && b.length <= 2 && a.length <= 3 && cb >= 0.55 && d <= 0.8 && teile.length > 2) return b;   // das erste Wort trägt den Befehl (« Plane », « Zeig ») und geht am leichtesten unter ; der Rest ist hier schon sicher
    return fremd(t) ? (cb >= 0.6 && d <= 0.35 ? b : a) : (cb >= 0.45 && d <= 0.7 ? b : a);
  }
}

/** Der Befehl an Wily : « sagt mir », « zeigen mir », « legt eine » klingt wie « sag mir », « zeig mir », « leg eine », gemeint ist immer der Befehl. Nur am Anfang und nach « und », nur vor einem Wort, das keine Frage daraus macht ;
 *  was hinter « dass » oder « ob » steht, ist schon Nachricht und bleibt (gemessen am 24.12. an 60 langen Befehlen). */
const RUFT = "(sag|schick|zeig|schreib|leg|such|frag)(?:t|en)", AN_WEN = "(?=(?:mir|bitte|ihm|ihnen|allen|dem|den|eine|einen|meinem|meiner)(?: |$))";
const BEFIEHLT = /^(sag|schick|zeig|schreib|leg|mach|plan|setz|trag|nimm|streich|verschieb|genehmig|lehn|meld|buch|erinner|such|ruf|öffne|lösch|erstell|bestell|prüf|tausch|ersetz|notier|lies|find|druck|send|reservier|bestätig|frag|änder|ich |wir )/;
export function befehl(text) {
  const t = String(text || ""), i = t.search(/ (?:dass|ob) /), kopf = i < 0 ? t : t.slice(0, i), rest = i < 0 ? "" : t.slice(i);
  let k = kopf.replace(new RegExp(`^${RUFT} ${AN_WEN}`), "$1 ").replace(new RegExp(`( und )${RUFT} (?=bitte )`, "g"), "$1$2 ");
  if (BEFIEHLT.test(k)) k = k.replace(new RegExp(`( und )${RUFT} ${AN_WEN}`, "g"), "$1$2 ").replace(/( und )suchen wir (?=einen ersatz)/g, "$1such mir ").replace(/( und )gibt (?=(?:ihr|ihm|mir|ihnen) )/g, "$1gib ").replace(/( und )(sag|schick|schreib)(?:t|en) (?=ihr )/g, "$1$2 ");
  return k.replace(/^macht (?=.* rückgängig)/, "mach ") + rest;
}
/** Wie es ein Mensch schriebe : das Komma vor « dass » und « ob » nach einem Auftrag an jemanden. Ohne es liest Wily keine Nachricht (« Schreibe Joris Fernbach dass er … »). */
export const mitKomma = (text) => (/^(schreibe?|sage?|frage?|schicke?|erinnere|teile?|bitte)\s/i.test(text) ? String(text).replace(/([^,\s])\s+(dass|ob)\s/i, "$1, $2 ") : String(text));
