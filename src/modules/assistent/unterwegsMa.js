// ============================================================
//  JOSAN IN DER APP DES MITARBEITERS (MA-1, 24.12.2026) — CE QUI SE DIT SUR LE CHANTIER, au téléphone, par le Mitarbeiter et le Sakra.
//  Clé `josan:zwilling_eins_1223`, comme unterwegs.js, qui appelle ce fichier quand la personne n'a pas de profil de bureau.
//
//  Trente phrases posées dans l'app : « Bin fertig, Feierabend », « Ich komm heute nicht », « Das Auto ist kaputt » recevaient « Diese Frage
//  kenne ich nicht » ; « Es hat einen Unfall gegeben » citait des manuels ; « Meld den Müller krank » ouvrait SA PROPRE Krankmeldung.
//
//  RIEN N'EST ÉCRIT ICI. Une phrase devient une réponse courte avec le bouton vers l'écran qui fait le travail, ou une phrase que Josan sait
//  déjà lire (`satz`). Rien sur l'absence d'un collègue : elle ne se montre pas ici. Une question reste une question : null, le chemin d'hier.
// ============================================================
import { APP_REGELN } from "../lohn/stundenzettelRegel.js";
import { unfallErzaehlt } from "./voll1224/unfallErzaehlt1226.js"; import { tagGesagt } from "./voll1224/maFrage1225.js";
import { notfallJetzt, beinaheUnfall, beinaheKopf } from "./unterwegsUnfall.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../lib/dates.js";
import { LN_AKZEPTIERT_ST } from "../ln/logic.js";
import { txt, klein } from "./handelnBueroHilfe.js";
import { keinMaterialSatz } from "./voll1224/maNichtMaterial1226.js"; import { warumDa } from "./maWarumDa1224.js";

const F = (kopf, { mehr = [], frage = "", chips = [], gesten = [] } = {}) => ({ sprache: "de", art: frage ? "praezisierung" : "antwort", kurz: true,
  saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((t) => ({ text: t })), ...(frage ? [{ text: frage }] : [])], gesten: gesten.filter(Boolean), ...(chips.length ? { vorschlaege: chips } : {}) });
const zu = (tab, text) => ({ id: tab, art: "navigation", ziel: { tab }, text });
const TEAM = zu("chat", "Team öffnen"), PROFIL_TUER = zu("profil", "Profil öffnen");

/** Sa Schicht de ce jour, pour l'ouvrir dans le Plan ; rien si la semaine n'est pas là. */
function meineSchicht(welt, person, iso) {
  const wochen = (welt && ((welt.data && welt.data.weeks) || welt.maWochen)) || [];
  for (const w of Array.isArray(wochen) ? wochen : []) {
    const e = w && w.monday ? weekEinsaetze(w).find((x) => x && isoDay(dayDate(w.monday, x.tag)) === iso && (person.maId && txt(x.maId) ? txt(x.maId) === txt(person.maId) : klein(x.name) === klein(person.name))) : null;
    if (e) return { iso, ort: txt(e.baustelle), ziel: { tab: "plan", weekTag: w.tag, block: e.block, tag: e.tag } };
  }
  return null;
}
const schichtTaste = (s) => (s ? { id: "schicht", art: "navigation", ziel: s.ziel, text: "Schicht öffnen" } : null);

/** S5 25.12 : « Wo sind meine Leistungsnachweise? » fragt nach allen (ma-f25), nicht nach dem von heute. */
const LN_ALLE = /^(?!.*\bheute\b).*\bmeine\s+(?:leistungsnachweise|lns?)(?!\p{L})/iu;
/** Le Leistungsnachweis de SA journée, tel que sa Mappe le tient ; la mappe pas lue se dit. */
function lnHeute(welt) {
  const m = welt && welt.mappe; if (!m || m.gemessen === false || !Array.isArray(m.schichten)) return F("Der Leistungsnachweis von heute lädt gerade nicht.", { mehr: ["Das heißt nicht, dass er fehlt."] });
  if (!m.schichten.length) return F("Heute hast du keine Schicht, also auch keinen Leistungsnachweis.", { gesten: [zu("plan", "Plan öffnen")] });
  if (!m.istSakra) return F("Den Leistungsnachweis macht der Sakra.", { mehr: ["Du musst nichts abgeben."] });
  const teile = m.schichten.map((x) => { const e = x.einsatz || {}, n = x.nachweis || {}, d = ((x.dokumente && x.dokumente.liste) || []).find((y) => y && y.wort === "Leistungsnachweis"), ort = txt(e.baustelle) || "deine Schicht";
    const da = n.zustand && LN_AKZEPTIERT_ST.includes(n.zustand), offen = n.gemessen && n.pflichtig && !da;
    return { text: !n.gemessen ? `${ort}: lädt gerade nicht.` : da ? `${ort}: angenommen.` : offen ? `${ort}: noch abzugeben.` : `${ort}: keiner nötig.`, offen,
      geste: d ? { id: `ln-${d.id}`, art: "navigation", ziel: { dokument: d.id }, text: "Leistungsnachweis öffnen" } : offen ? { id: "ln", art: "navigation", ziel: { tab: "antr", bereich: "ln" }, text: "Zum Leistungsnachweis" } : null }; });
  return F(teile.some((t) => t.offen) ? "Der Leistungsnachweis von heute ist noch offen." : "Beim Leistungsnachweis ist heute nichts offen.", { mehr: teile.map((t) => t.text), gesten: teile.map((t) => t.geste) });
}

// Une question garde son chemin : un mot en W, ou le verbe suivi de qui (« Hab ich … », « Ist mein … »). « Hab verschlafen », « Bin fertig » sont des Meldungen.
const FRAGE = /^(?:und\s+)?(?:(?:wer|wen|wem|wie|wieviel\S*|was|wann|wo|wohin|woher|warum|wieso|welche\S*)\b|(?:gibt|hat|hab(?:e|en)?|ist|sind|bin|muss|kann|können|darf|soll|bekomm\S*|krieg\S*|steht|läuft|arbeite|fahre?)\s+(?:ich|wir|du|ihr|er|sie|es|man|jemand|der|die|das|mein\S*|unser\S*)\b)/iu;
const ICH = /\b(?:ich|wir|mich|uns)\b/iu;
const KRANK = /\bkrank\S*\b/iu;
const ANDERER_KRANK = /^(?!.*(?:^|\s)(?:mich|mir|mi|bin|ich\s+hab\S*|uns)(?=[\s,.!]|$))(?:bitte\s+)?(?:ich\s+)?(?:meld\S*|trag\S*|mach\S*|schreib\S*)\s+(?:bitte\s+|mal\s+)*(?!(?:bitte|mal|ab|heute|morgen|übermorgen|krank\S*|dass|dem|der|ins?|das|die|eine|am)(?!\p{L}))\S+.*(?:^|\s)krank/iu;   // MA-3 25.12 : der trainierte Leser machte daraus « Ich bin krank », für den, der spricht
const NICHT_KRANK = /\bnicht\s+krank\b/iu;
const FERTIG = /\b(?:feierabend|schichtende|arbeitsende)\b|\b(?:wir|ich|bin|sind)\b.*\bfertig\b|^fertig\b|\b(?:schicht|arbeit)\s+(?:ist\s+)?(?:vorbei|zu\s+ende|aus|fertig)\b|\bschluss\s+für\s+heute\b/iu;
const NICHT_FERTIG = /\b(?:nicht|noch\s+nicht|nie)\s+(?:ganz\s+)?fertig\b|\bfertig\s+(?:gemacht|machen|werden)\b|\bfix\s+und\s+fertig\b/iu;
const KOMMT_NICHT = /\b(?:komm\S*|schaff\S*|kann|könn\S*|erschein\S*)\b(?:(?!\bfind\S*|öffn\S*|\bmeld\S*|\bsend\S*).)*\bnicht(?:\s+(?:zur\s+arbeit|arbeiten|kommen|da\s+sein|dabei\s+sein|zur\s+schicht|auf\s+die\s+baustelle))?\s*[.!]*$|\bbin\b.*\bnicht\s+(?:da|dabei)\b|\bfalle?\b.*\baus\b/iu;
const TAGWORT = /(?:^|\s)(?:heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|zur\s+arbeit|arbeiten|kommen|komm|komme|dabei|da)\b/iu;
const SPAETER = /\b(?:später|zu\s+spät|verspät\S*|verschlafen|(?:im|in)\s+(?:einem\s+)?stau|nicht\s+pünktlich|unpünktlich)\b/iu;
const WAGEN = /\b(?:auto|wagen|fahrzeug|bus|transporter|sprinter|lkw|kombi|reifen|motor|batterie)\b/iu;
const DEFEKT = /\b(?:springt\s+nicht\s+an|kaputt|defekt|panne|liegen\s*geblieben|platten|platt|plattfuß|streikt|qualmt|leuchtet|leer|schaden|beschädigt|beule|kratzer|delle)\b/iu;
const TANKEN = /\b(?:tanken|getankt|volltanken|diesel|benzin|sprit|kraftstoff)\b|\btank\s+(?:ist\s+)?(?:fast\s+)?leer\b/iu;
const UNFALL = /\b(?:arbeitsunfall|autounfall|verkehrsunfall|wegeunfall|fahrradunfall|unfall|verletzt|verletzung|blutet|gestürzt|ohnmächtig|bewusstlos)\b/iu;
const UNFALL_WAGEN = /\b(?:auto|autounfall|verkehrsunfall|\p{L}*wagen|fahrzeug|\p{L}*bus|\p{L}*transporter|sprinter|lkw|kombi|anhänger|bagger)\b/iu;   // danach bleibt « Fahrzeug melden » mit dem ganzen Satz
const LEUTE = /\b(?:brauch\S*|fehl\S*|zu\s+wenig\S*)\b.*\b(?:leute|mann|kollegen?|verstärkung|personal|helfer|sipos?|sicherungsposten|jemand\S*)\b|\b(?:leute|kollegen?|personal|sipos?|helfer|einer)\b.*\bfehl(?:t|en)\b|\bzu\s+wenig(?:e)?\s+leute\b/iu;
const URLAUB = /\bich\b.*\b(?:will|möchte|brauch\S*|hätte|nehm\S*|wünsche)\b.*\b(?:urlaub|frei)\b/iu;
const WUNSCH_URLAUB = /^(?:ich\s+)?(?:will|möchte|brauche?|hätte|nehme?)\b.*\b(?:urlaub|frei)\b/iu;
const STUNDEN = /^(?:bitte\s+)?(?:trag\S*|schreib\S*|erfass\S*|gib\S*|notier\S*)\b.*\b(?:stunden|zeit(?:en)?|std)\b|\b(?:stunden|zeiten)\s+(?:eintragen|aufschreiben|erfassen|nachtragen)\b/iu;
const PAUSE = /\b(?:pause\s+(?:gemacht|gehabt|war|ist)|(?:machen|mache|hatten|haben|hatte)\b.*\bpause)\b/iu;
const LN = /\b(?:leistungsnachweis\S*|ln)\b/iu;
const KUNDE_SIGN = /\b(?:kunde|bauleiter|auftraggeber|bahn)\b.*\b(?:unterschr\S*|signier\S*)\b/iu;
// « Die Schienenzange fehlt » : l'objet est dit. Ce qui n'est pas du Material garde son chemin.
const FUELLWORT = /^(?:und|hier|uns|mir|bei|da|es|jetzt|noch|auch|leider|schon|heute|morgen|die|der|das|den|dem|ein\S*|mein\S*|unser\S*|kein\S*|zwei|drei|vier|ein paar|paar|\d+|fehlt|fehlen|ist|sind|ich|wir|habe?n?|find\S*|brauch\S*|neue\S*|alte\S*|große\S*|kleine\S*)$/iu;
const dingIm = (q) => txt(q).replace(/[.,!?]/g, " ").split(/\s+/).find((w) => w.length > 2 && !FUELLWORT.test(w)) || "";
const DING_FEHLT = /\b(?:fehlt|fehlen|(?:ist|sind)\s+(?:weg|kaputt|defekt|leer|verschwunden|verloren|nicht\s+da)|verloren|finde\S*\b.*\bnicht)\b/iu;
const WIE_TUN = /^(?:wie\s+(?:melde|bekomm\S*|krieg\S*|beantrag\S*|mach\S*|geht)|was\s+(?:mach\S*|muss|soll|tu\S*)|wo\s+(?:melde|beantrag\S*|bekomm\S*|krieg\S*))\b/iu;
const POST = /^(?:hab\S*\s+ich\s+(?:eine\s+|neue\s+|noch\s+)*(?:nachricht(?:en)?|post)|gibt\s+es\s+(?:neue\s+)?nachrichten(?:\s+für\s+mich)?|was\s+hat\s+(?:mir\s+)?(?:das\s+büro|die\s+\S+)\s+(?:mir\s+)?geschrieben|wo\s+(?:sind|finde\s+ich)\s+(?:meine\s+|die\s+)?nachrichten)\b/iu;
const DATEN = /\b(?:adresse|anschrift|startpunkt|telefonnummer|handynummer|nummer|bankverbindung|iban|name\S*)\b/iu, AENDERN = /(?:^|[^\p{L}])(?:änder|aender|umgezogen|neue|wechsel)/iu, DOKUMENTE = /^wo\s+(?:sind|find\S*\s+ich|seh\S*\s+ich|steh\S*)\s+(?:meine\s+|die\s+)?(?:dokumente|papiere|unterlagen|nachweise)\b/iu, SPRACHE = /\bsprache\b/iu;   // « Meine Daten », « Meine Nachweise » : là où son Profil les porte
const VERTRAG = /\b(?:arbeits)?vertrag\S*\b/iu, KOMME = /^(?:ich\s+)?(?:komme?|bin)\s+(?:am\s+|)((?:über)?morgen|heute|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\d{1,2}\.\d{1,2}\.(?:\d{2,4})?)(?:\s+(?:dabei|da|zur\s+(?:arbeit|schicht)))?$/iu;
const LOHN_WIEVIEL = /^(?:wie\s*viel\s+(?:geld|lohn|gehalt|verdien\S*)\b.*|was\s+verdien\S*\s+ich\b.*|wie\s+hoch\s+ist\s+mein\S*\s+(?:stundenlohn|lohn|gehalt)\b.*|was\s+ist\s+mein\s+(?:stundenlohn|lohn|gehalt)\b.*)/iu;
/** « Ich brauche morgen frei » : der Tag geht mit in den Antrag (S5 24.12 ; vorher fragte Wily noch einmal danach). */
const TAG_FREI = /(?:^|\s)((?:über)?morgen(?!s)|(?:am\s+)?(?:nächsten?\s+|kommenden?\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))(?=\s|$)/iu, ZIFFERN = /\d{1,2}\.\d{1,2}\./u;
/** « Meine Stunden stimmen nicht » : wo man es richtig stellt, nicht noch einmal die Summe. « Wo trage ich meine Stunden ein? » */
/** « Ich möchte meine Stunden am 15.12.2026 eintragen » : nur mit genanntem Tag, ohne Uhrzeit. */
const STUNDEN_TAG = /^(?:bitte\s+)?(?:(?:ich\s+)?(?:möchte|will|muss|würde\s+gern\p{L}*)\s+)?(?:noch\s+)?(?:meine\s+|die\s+)?(?:arbeits)?(?:stunden|zeiten|zeit)\s+(?:für\s+(?:den\s+)?|vom\s+|am\s+|von\s+)?(heute|gestern|vorgestern|\d{1,2}\.\d{1,2}\.(?:\d{4})?|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+(?:eintragen|nachtragen|erfassen|melden|aufschreiben)[.!]*$/iu;
const STUNDEN_FALSCH = /\b(?:stunden\S*|zeit(?:en)?)\b.*\b(?:stimm\S*\s+(?:\S+\s+)?nicht|falsch|fehlerhaft|nicht\s+richtig)\b|^(?:mir|bei\s+mir)\s+fehlen\s+(?:\S+\s+)?stunden\b/iu, STUNDEN_WO = /^(?:wo|wie)\b.*\b(?:trag\S*|schreib\S*|erfass\S*|meld\S*)\s+(?:ich\s+)?.*\b(?:stunden|arbeitszeit(?:en)?|zeiten)\b/iu;
const RATLOS = /^(?:ich\s+)?(?:versteh\S*\s+(?:das|es|dich|die\s+app)?\s*(?:nicht|nichts)|weiß\s+nicht(?:\s+weiter)?|komme?\s+nicht\s+weiter|brauche?\s+hilfe)[.!]*$|^hilf\s+mir[.!]*$/iu;
const ANRUFEN = /\b(?:büro|dispo\S*|chef\S*|einsatzleit\S*|jemand\S*|verwaltung)\b.*\b(?:telefonier\S*|anrufen|sprechen|erreichen)\b/iu;
const AUFGABE = /^was\s+(?:ist|sind)\s+(?:(?:heute|morgen|übermorgen)\s+)?meine\s+(?:aufgaben?|arbeit)(?:\s+(?:heute|morgen|übermorgen))?[?.!\s]*$/iu;
const FINDE_NICHT = /\b(?:find\S*|seh\S*)\b.*\b(?:baustelle|treffpunkt|adresse|ort|weg)\b.*\bnicht\b/iu;
const KOLLEGE_WEG = /^(?:(?:der|mein|ein|die|meine)\s+)?(?:kolleg\S*|fahrer\S*|sakra|mann|sipo)\b.*\b(?:nicht\s+(?:da|gekommen|hier|erschienen|aufgetaucht)|fehlt|kommt\s+nicht)\b/iu, ZUSCHLAG = /\b(?:\S*zuschl[aä]g\S*|zulagen?)\b/iu;
const HAUS_SACHE = /\bschlüssel\b.*\b(?:wohnung|unterkunft|zimmer|haus|pension|hotel)\b.*\b(?:fehlt|weg|verloren|passt\s+nicht|kaputt)\b|\b(?:heizung|warmwasser|strom|licht|dusche|toilette|internet|wlan)\b.*\b(?:fehlt|weg|kaputt|defekt|geht\s+nicht|funktioniert\s+nicht|kalt)\b|\b(?:wohnung|unterkunft|zimmer|bett|matratze)\b.*\b(?:schmutzig|dreckig|kaputt|defekt|kalt|nass|schimmel)\b/iu;
const UNTERLAGEN = /^(?:welche\s+(?:dokumente|unterlagen)\s+(?:(?:fehl|brauch)\S*)|(?:fehlt|fehlen)\s+(?:noch\s+)?(?:eine?\s+|meine\s+)?(?:dokumente?|unterlagen?|papiere?|nachweise?)\b)/iu;
export const MA_WORTE = Object.freeze({ FERTIG, NICHT_FERTIG, LEUTE, TANKEN, DING_FEHLT, URLAUB, WUNSCH_URLAUB });   // les mêmes mots au bureau (unterwegsBaustelle.js)
const KEIN_DING = /^(?:Kolleg\S*|Mann|Leute|Person\S*|Sakra|Sipo\S*|Unterschrift\S*|Plan|Schicht\S*|Geld|Lohn\S*|Gehalt|Vorschuss|Pause|Kunde\S*|Unterkunft|Zimmer|Bett|Heizung|Wohnung|Schlüssel|Adresse|Treffpunkt|Nachweis\S*|Papiere?|Dokument\S*|Tankbeleg\S*|Beleg\S*|Leistungsnachweis\S*|Stunden?|Zeit\S*|Urlaub\S*|Internet|Netz|App|Handy|Nachricht\S*|Führerschein|Bescheinigung|Krankmeldung|Personalausweis|weg|kaputt|leer|nicht|was|etwas|alles|nichts)$/iu;
const TOILETTE = /^(?:wo|gibt\s+es|ist)\b.*\b(?:toiletten?|klo|wc|dixi\S*)\b/iu, UNTERWEGS = /^(?:(?:ich|wir)\s+)?(?:bin|sind)(?:\s+(?:schon|jetzt|gerade|noch))*\s+(?:unterwegs|auf\s+dem\s+weg)[.!]*$/iu;
const TEAMFRAGE = /^(?:und\s+)?wer\s+(?:ist|kommt|kommen|arbeitet|sind)\b.*\b(?:dabei|heute|morgen|da|mit)\b/iu;
const FEHLTFRAGE = /^(?:und\s+)?wer\s+(?:fehlt|ist\s+(?:heute\s+|morgen\s+)?(?:krank|nicht\s+da|abwesend)|hat\s+urlaub)\b/iu;
const CHEF = /^wer\s+ist\b.*\b(?:teamleiter\S*|chef\S*|vorarbeiter\S*|einsatzleit\S*|polier)\b|\bnummer\b.*\b(?:teamleiter\S*|vorarbeiter\S*|polier)\b/iu;
const FREIFRAGE = /^(?:hab\S*|bin)\s+ich\b(.*?)\b(?:frei)\b(.*)$/iu;
const GELDFRAGE = /^wann\s+(?:krieg\S*|bekomm\S*|kommt|gibt)\b.*\b(?:geld|lohn|gehalt)\b/iu;

/** La phrase d'une personne sans profil de bureau. `null` : le chemin d'hier. */
/** MA-3 : die Sprache der App lässt sich nicht umstellen (die Spalte ist seit 26.10. weg) ; Wily versteht sechs. */
const UMSTELLEN = /\b(?:app|sprache|plan|stell|mach|schreib\S*)\b.*\b(?:auf|in)\s+(türkisch|polnisch|rumänisch|englisch|französisch|bulgarisch|russisch|ukrainisch|arabisch|kroatisch|serbisch|spanisch|italienisch|portugiesisch|albanisch|kurdisch)(?![\p{L}])|\bsprache\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:ändern|umstellen|wechseln|einstellen)\b/iu, SPRICHT = /^(?:türkisch|polnisch|rumänisch|englisch|französisch)$/iu;
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export function unterwegsMa(q, { welt = null, kontext, jetzt = new Date(), folge = false } = {}) {
  const person = (kontext && kontext.person) || null; if (!person || !txt(person.name)) return null;
  const heute = berlinTag(jetzt), tage = /übermorgen/iu.test(q) ? 2 : /\bmorgen\b/iu.test(q) && !/\bheute\b/iu.test(q) ? 1 : 0, iso = tage ? berlinTagPlus(heute, tage) : heute, s = meineSchicht(welt, person, iso);
  const problem = s ? "Öffne deine Schicht und tippe auf „Problem auf dieser Baustelle melden“." : "Geh auf Team, „Anträge & Belege“, „Problem melden“."; const melden = [schichtTaste(s), TEAM];

  if (/^(?:bis\s+wann|wie\s+lang(?:e)?)\b.*\b(?:bin|war|binn?)\s+(?:ich|i|ick)\b.*\bkrank(?:geschrieben|gemeldet|geschriem)?\b/iu.test(q)) return { satz: `⇢ma-f42 ${txt(q)}`, zeigt: q };   // Z0 26.12 : « Bis wann bin ich laut App krankgeschrieben? » bekam die Anleitung zum Krankmelden
  if (/\b(?:stimmt\s+(?:das|des|dat)|ist\s+das\s+wahr|weißt\s+du\s+(?:was|davon))\s*\??\s*$/iu.test(q) && UNFALL.test(q) && !/\b(?:ich|mich|mir|jetzt|gerade|blutet)\b/iu.test(q)) return { f: F("Ob ein Kollege einen Unfall hatte, sagt dir deine Teamleitung oder das Büro.", { mehr: ["Ich zeige hier nur deine eigenen Angaben."], frage: "Willst du selbst einen Unfall melden?", chips: [{ text: "Ja, Unfall melden", frage: "Arbeitsunfall melden" }, { text: "Wen anrufen?", frage: "Wen kann ich anrufen?" }] }) };   // Z0 26.12 : « Falk hatte Unfall gestern, stimmt das? » ist eine Frage
  if (/^(?:ab|bis|von)\s+(?:wann|wie\s?viel\s+uhr|wieviel\s+uhr|welcher\s+uhrzeit)\b.*\b(?:zählt|gilt|geht|gibt\S*|beginnt)\b.*\bnacht(?:arbeit|zuschlag|stunden|schicht|zeit)?\b/iu.test(q)) return { f: F(`Als Nacht zählt die Zeit von ${hm(APP_REGELN.nachtVon)} bis ${hm(APP_REGELN.nachtBis)} Uhr.`, { mehr: ["So rechnet die App deine Stunden ab."], chips: [{ text: "Mein Nachtzuschlag", frage: "Wie viel Nachtzuschlag bekomme ich?" }] }) };   // Z0 26.12
  if (/^Problem auf der Baustelle: Beinahe-Unfall\./u.test(q)) return null;
  if (beinaheUnfall(q)) return { f: F(beinaheKopf(q), { mehr: ["Eingetragen ist noch nichts."], frage: "Soll ich es der Einsatzleitung melden?", chips: [{ text: "Ja, melden", frage: `Problem auf der Baustelle: Beinahe-Unfall. ${txt(q).replace(/[\s,]*\bschreib\S*\s+(?:das|es|des|dat)\s+auf\b.*$/iu, "").replace(/^(?:Problem auf der Baustelle: )?Beinahe-Unfall\. /iu, "")}` }], gesten: melden }) };
  if ((UNFALL.test(q) || notfallJetzt(q)) && !FRAGE.test(q)) return { f: F("Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.", { mehr: ["Danach melden: im Bereich Team oben auf „Unfall“."], chips: [{ text: "Unfall melden", frage: "Arbeitsunfall melden" }, ...(UNFALL_WAGEN.test(q) && unfallErzaehlt(q) ? [{ text: "Fahrzeug melden", frage: `⇢g:ma_panne ${txt(q)}` }] : [])], gesten: [TEAM] }) };   /* Z0 24.12 : die Karte « Arbeitsunfall melden » (ma6.js) steht gleich darunter */
  if (/^(?:schreib|sag)\p{L}*\s+[^:,]{2,40}:\s/iu.test(q)) return null;   // MA-3b 26.12 : « Schreib Enno: Ich bin fertig » ist eine Nachricht, nicht mein Feierabend
  const da = warumDa(q, { maId: person.maId, F, heute: zu("heute", "Heute öffnen") }); if (da) return { f: da };
  const kommt = KOMME.exec(q.replace(/[.!]+$/u, "")); if (kommt) return { satz: `Bestätige meine Schicht ${/morgen|heute/iu.test(kommt[1]) ? kommt[1].toLowerCase() : `am ${kommt[1]}`}` };
  const spr = UMSTELLEN.exec(q); if (spr && !/:\s/u.test(q)) { const w = spr[1] ? `${spr[1][0].toUpperCase()}${spr[1].slice(1).toLowerCase()}` : ""; return { f: F("Die App gibt es nur auf Deutsch, auch deinen Plan.", { mehr: ["Umstellen kann man das nicht.", ...(!w || SPRICHT.test(w) ? [`Mit mir kannst du aber ${w ? `auf ${w}` : "in deiner Sprache"} reden. Ich antworte auf Deutsch.`] : [])] }) }; }
  if (q === "Es ist nichts zu melden") return { f: F("Gut. Dann melde ich nichts.") };
  if (/^arbeiten wir bei regen weiter\?$/iu.test(q)) return { f: F("Ob es bei dem Wetter weitergeht, sagt der Sakra auf der Baustelle.") };
  if (RATLOS.test(q)) return { f: F("Kein Problem. Sag mir in einem kurzen Satz, was du brauchst.", { frage: "Zum Beispiel:", chips: [{ text: "Wo arbeite ich morgen?", frage: "Wo arbeite ich morgen?" }, { text: "Wen kann ich anrufen?", frage: "Wen kann ich anrufen?" }, { text: "Was kannst du?", frage: "Was kannst du?" }] }) };
  if (ANRUFEN.test(q) && !/^schreib\b/iu.test(q)) return { satz: "Wen kann ich anrufen?" };
  if (AUFGABE.test(q)) return { satz: tage === 1 ? "Was ist morgen meine Schicht?" : tage ? "Was ist übermorgen meine Schicht?" : "Was ist heute meine Schicht?" };
  if (FINDE_NICHT.test(q)) return { satz: "Wie ist die Adresse der Baustelle?" };
  if (KOLLEGE_WEG.test(q)) return { f: F("Sag es gleich der Einsatzleitung.", { mehr: [`Sie sucht Ersatz. ${problem}`], gesten: melden }) };
  if (ZUSCHLAG.test(q) && !/^Wie viel Feiertagszuschlag bekomme ich\b/u.test(q)) return { f: F("Ob und welche Zuschläge du bekommst, steht in deiner Lohnabrechnung.", { mehr: ["Du findest sie im Profil. Fragen dazu beantwortet die Lohnbuchhaltung."], gesten: [PROFIL_TUER], chips: [{ text: "Ist meine Lohnabrechnung da?", frage: "Ist meine Lohnabrechnung da?" }] }) };
  if (HAUS_SACHE.test(q)) return { f: F("Das klärt das Büro.", { frage: "Soll ich es melden?", chips: [{ text: "Ja, melden", frage: `Schreib dem Büro: ${q}`, sofort: true }], gesten: [TEAM] }) };
  if (UNTERLAGEN.test(q) && !/\b(?:schicht|morgen|heute)\b/iu.test(q)) return { satz: "Welche Nachweise fehlen mir?" };
  if (STUNDEN_FALSCH.test(q)) return { f: F("Das kannst du selbst richtigstellen, Tag für Tag.", { mehr: ["Öffne „Stunden“, tippe auf den Tag und trag Beginn und Ende ein. Das Büro prüft es.", "Ist der Monat schon abgeschlossen? Dann frag auf der Schichtkarte bei der Lohnabteilung an."], gesten: [zu("stunden", "Stunden öffnen")], chips: [{ text: "Wie viele Stunden habe ich diesen Monat?", frage: "Wie viele Stunden habe ich diesen Monat?" }] }) };
  { const m = STUNDEN_TAG.exec(q); if (m) return { satz: `Melde meine Ist-Zeiten ${/^(?:heute|gestern|vorgestern)$/iu.test(m[1]) ? `für ${m[1].toLowerCase()}` : `am ${m[1].replace(/^am\s+/iu, "")}`}` }; }   // MA-3 25.12 (S5) : der Tag ist genannt, die Karte fragt nur noch nach Beginn und Ende ; vorher ging eine Nachricht an die Disposition
  if (STUNDEN_WO.test(q)) return { f: F("Deine Zeiten trägst du selbst ein.", { mehr: ["Öffne „Stunden“, tippe auf den Tag und dann auf „Zeiten erfassen“."], gesten: [zu("stunden", "Stunden öffnen")] }) };
  if (folge && /^danke[.!]*$/iu.test(q)) return { f: F("Gern.") };
  if (TOILETTE.test(q)) return { f: F("Wo die Toilette ist, steht nicht in der App.", { mehr: ["Frag auf der Baustelle einen Kollegen."] }) };
  if (UNTERWEGS.test(q)) return { f: F("Gut. Wenn du da bist, sag: Ich bin vor Ort.", { chips: [{ text: "Ich bin vor Ort", frage: "Ich bin vor Ort" }, { text: "Ich komme später", frage: "Ich komme später" }] }) };
  if (FRAGE.test(q)) {
    if (VERTRAG.test(q) && /^(?:wo|was|wie|wann|welche\S*|hab\S*|ist|kann)\b/iu.test(q)) return { f: F("Deinen Vertrag hat die Verwaltung. In der App steht er nicht.", { frage: "Soll ich das Büro fragen?", chips: [{ text: "Ja, Büro fragen", frage: "Frag das Büro nach meinem Vertrag", sofort: true }] }) };
    if (WIE_TUN.test(q) && UNFALL.test(q)) return { f: F("Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.", { mehr: ["Danach melden: im Bereich Team oben auf „Unfall“, oder sag es mir."], frage: "Was ist passiert? Zum Beispiel: Ich habe mir in die Hand geschnitten.", gesten: [TEAM] }) };
    if (WIE_TUN.test(q) && /\b(?:panne|schaden|unfallschaden|kratzer|beule)\b/iu.test(q)) return { f: F("Das meldest du dem Fuhrpark.", { mehr: ["Tippe im Bereich Team oben auf „Panne“."], gesten: [TEAM] }) };
    if (WIE_TUN.test(q) && /\bvorschuss\b/iu.test(q)) return { f: F("Einen Vorschuss beantragst du im Bereich Team.", { mehr: ["Tippe dort oben auf „Vorschuss“."], gesten: [TEAM] }) };
    if (DOKUMENTE.test(q)) return { f: F("Deine Dokumente stehen im Profil.", { mehr: ["Dort unter „Meine Nachweise“, auch die von der Verwaltung."], gesten: [PROFIL_TUER], chips: [{ text: "Läuft ein Nachweis von mir ab?", frage: "Läuft ein Nachweis von mir ab?" }] }) };
    if (SPRACHE.test(q) && (AENDERN.test(q) || /\b(?:um)?stell\S*/iu.test(q))) return { f: F("Die App gibt es nur auf Deutsch.", {}) };
    if (/^(?:wie|wo)\b/iu.test(q) && DATEN.test(q) && AENDERN.test(q)) return { f: F("Das änderst du im Profil, unter „Meine Daten“.", { mehr: [/\b(?:bank\S*|iban|name\S*)\b/iu.test(q) ? "Tippe dort auf „Änderung melden“, die Verwaltung trägt es ein." : "Adresse und Telefon änderst du selbst, dann auf „Speichern“."], gesten: [PROFIL_TUER] }) };
    if (POST.test(q)) return { f: F("Deine Nachrichten stehen im Bereich Team.", { mehr: ["Dort siehst du auch die Antworten der Abteilungen."], gesten: [TEAM] }) };
    if (LOHN_WIEVIEL.test(q)) return { f: F("Deinen Lohn rechne ich hier nicht aus.", { mehr: ["Er steht in deiner Lohnabrechnung, im Profil. Fragen dazu beantwortet die Lohnbuchhaltung."], gesten: [PROFIL_TUER], chips: [{ text: "Ist meine Lohnabrechnung da?", frage: "Ist meine Lohnabrechnung da?" }] }) };
    if (FEHLTFRAGE.test(q)) return { f: F("Wer fehlt, sieht nur das Büro.", { mehr: ["Wer mit dir eingeteilt ist, kann ich dir sagen."], chips: [{ text: "Wer ist mit mir eingeteilt?", frage: iso === heute ? "Mit wem arbeite ich heute?" : "Mit wem arbeite ich morgen?" }] }) };
    if (TEAMFRAGE.test(q) && !CHEF.test(q) && !/\bansprechpartner\b/iu.test(q)) return { satz: iso === heute ? "Mit wem arbeite ich heute?" : "Mit wem arbeite ich morgen?" };
    if (CHEF.test(q)) return { satz: "Wen kann ich anrufen?" };
    if (GELDFRAGE.test(q) && !/^wann kommt mein geld/iu.test(q)) return { satz: "Wann kommt mein Geld?" };
    if (LN.test(q) && !LN_ALLE.test(q) && /^(?:wo|was|ist|muss)\b/iu.test(q) && !/\b(?:bedeutet|heißt|gestern|woche|monat)\b/iu.test(q)) return { f: lnHeute(welt) };
    const frei = FREIFRAGE.exec(q); if (frei && /\S/.test(frei[1] + frei[2])) return { satz: `Muss ich ${txt(`${frei[1]} ${frei[2]}`.replace(/[?!]|(^|[^\d])\./g, "$1")).replace(/\s+/g, " ")} arbeiten?` };
    return null;
  }
  if (ANDERER_KRANK.test(q)) return { klar: true, f: F("Krank melden kann sich jeder nur selbst, in seiner App.", { mehr: [`Kommt jemand nicht zur Schicht? ${problem}`], gesten: melden }) };
  if (CHEF.test(q)) return { satz: "Wen kann ich anrufen?" };
  if (NICHT_KRANK.test(q)) return { f: F("Dann sag es gleich der Einsatzleitung.", { mehr: [problem], gesten: melden }) };
  if (KRANK.test(q)) return null;   // « Bin krank » : Josan öffnet die Krankmeldung, wie bisher
  if (URLAUB.test(q) || WUNSCH_URLAUB.test(q)) { const t = ZIFFERN.test(q) ? null : TAG_FREI.exec(q); return { satz: t ? `Beantrage Urlaub für ${t[1].replace(/^am\s+/iu, "")}` : "Urlaub beantragen" }; }
  if (STUNDEN.test(q)) return { f: F("Deine Zeiten trägst du selbst ein.", { mehr: [s && iso === heute ? "Öffne deine Schicht und trag Beginn und Ende ein." : "Öffne „Stunden“, tippe auf den Tag und dann auf „Zeiten erfassen“."], gesten: [s && iso === heute ? schichtTaste(s) : null, zu("stunden", "Stunden öffnen")], ...(s && iso === heute ? { chips: [{ text: "Hier melden", frage: "Melde meine Ist-Zeiten für heute" }] } : {}) }) };
  if (SPAETER.test(q) && (ICH.test(q) || /^(?:bin|sind|komme?|kommen|steh\S*|hab\S*|verschlafen|stau)\b/iu.test(q))) return { f: F("Verstanden, du kommst später.", { mehr: [`Sag es der Einsatzleitung. ${problem}`], gesten: melden }) };
  if (FERTIG.test(q) && !NICHT_FERTIG.test(q) && s && iso === heute && !/^ich mache feierabend\b|\bum\b|\d|\b(?:wann|bald|gleich|später|erst|aber)\b/iu.test(q)) return { satz: "Ich mache Feierabend" };   // MA-3 24.12 : die Karte macht es, der Knopf bleibt
  if (FERTIG.test(q) && !NICHT_FERTIG.test(q)) return { f: F("Feierabend meldest du oben auf dieser Seite mit dem Knopf „Feierabend“.", { mehr: ["Der Knopf ist da, wenn du dich vor Ort gemeldet hast.", /\bum\b|\d/iu.test(q) ? "War die Zeit anders als im Plan? Trag sie in deiner Schicht ein." : ""], gesten: [schichtTaste(s)] }) };
  if (WAGEN.test(q) && DEFEKT.test(q) && !/\bleer\b|\bnicht\s+(?:mehr\s+)?(?:kaputt|defekt)|\brepariert\b|\b(?:vorschuss|vorstreck\S*|vorschie\S*|leih\S*|euro)\b/iu.test(q)) return { f: F("Das meldest du dem Fuhrpark.", { mehr: ["Tippe im Bereich Team oben auf „Panne“.", s ? "Kommst du deshalb nicht zur Schicht? Dann sag es auch der Einsatzleitung." : ""], gesten: [TEAM, zu("profil", "Profil öffnen")] }) };
  if (TANKEN.test(q) && !/\b(?:beleg\S*|quittung|bon|karte|tankkarte)\b/iu.test(q)) return /\bgetankt\b/iu.test(q) ? { f: F("Den Beleg reichst du im Bereich Tank ein, mit Foto.", { mehr: ["Das geht auch, wenn du vorher kein Geld beantragt hast."], gesten: [zu("tank", "Tank öffnen")] }) } : { f: F("Geld zum Tanken beantragst du im Bereich Tank.", { mehr: ["Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom Beleg."], gesten: [zu("tank", "Tank öffnen")] }) };
  if (LEUTE.test(q)) return { f: F("Leute teilt die Einsatzleitung ein.", { mehr: [`Sag ihr, wie viele fehlen. ${problem}`], gesten: melden }) };
  if (ICH.test(q) || /^(?:bin|kann|komme?|schaffe?|falle?)\b/iu.test(q)) if (KOMMT_NICHT.test(q) && TAGWORT.test(q)) { const w = /\b(?:am\s+)?((?:nächste[nr]?\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))\b/iu.exec(q), wt = w ? `am ${w[1].replace(/\p{L}+$/u, (x) => `${x[0].toUpperCase()}${x.slice(1).toLowerCase()}`)}` : !tage && tagGesagt(q) ? tagGesagt(q) : iso === heute ? "heute" : tage === 2 ? "übermorgen" : "morgen"; return { f: F(iso === heute || w ? `Verstanden, du kommst ${wt} nicht.` : "Verstanden, du kommst nicht.", { frage: "Bist du krank?", chips: [{ text: "Ja, krank melden", frage: wt === "heute" ? "Ich bin krank" : `Ich bin ab ${wt.replace(/^am /u, "")} krank` }, { text: "Nein, nicht krank", frage: wt === "heute" ? "Ich bin nicht krank und komme nicht" : `Ich bin nicht krank und komme ${wt} nicht` }], gesten: melden }) }; }   /* MA-3 24.12 : der gesagte Tag bleibt, auch in den zwei Knöpfen ; vorher galt immer heute */
  if (PAUSE.test(q)) return { f: F("Die Pause musst du nicht melden.", { mehr: ["Sie wird nach der Pausenregel abgezogen. Welche gilt, steht bei „Stunden“."], gesten: [zu("stunden", "Stunden öffnen")] }) };
  if (KUNDE_SIGN.test(q) || (LN.test(q) && !LN_ALLE.test(q) && !/\bfehlt\s+mir\b|\b(?:gestern|vorgestern|woche|monat)\b|\bam\s+\p{L}*(?:\d|tag\b|mittwoch)/iu.test(q))) return { f: lnHeute(welt) };
  if (DING_FEHLT.test(q) && !keinMaterialSatz(q) && !/^Problem auf der Baustelle:|(?:^|\s)(?:sakra|sipo|posten|sicherungsaufsicht|aufsicht|polier|kollege|teamleiter)(?!\p{L})/iu.test(q)) {   /* ein Mensch ist kein Material */ const n = dingIm(q); if (n && !KEIN_DING.test(n)) return { f: F("Das meldest du der Materialwirtschaft.", { mehr: ["Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“.", "Hattest du es selbst ausgeliehen? Dann melde den Verlust im Bereich Material."], gesten: [TEAM, zu("material", "Material öffnen")] }) }; }
  return null;
}
