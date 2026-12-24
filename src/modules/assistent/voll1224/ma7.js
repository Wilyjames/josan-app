// ============================================================
//  MA-3 (24.12.2026) — L'ALLEMAND COURT DU CHANTIER : « heute 7 bis 16 uhr testdorf schreib bitte », « schuh kaputt, loch, größe 44 ». Une phrase
//  sans sujet ni verbe devient la phrase entière que les gestes lisent déjà ; les mots de la personne restent. Pur : rien n'est lu, rien ne s'écrit.
//  Une phrase pas reconnue rend `null` : le chemin d'hier. Phrases tirées de l'examen (WILY-EXAMEN-1224.md).
// ============================================================
import { txt, datumZahlen, EIN_TAG, TAGWORT, tagLesen } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTagPlus } from "../../../lib/dates.js"; import { kahl } from "./ma4.js"; import { ausNebensatz } from "../unterwegs.js"; import { uhrWorte } from "../../../lib/assistent/uhrWorte1224.js";

const FRAGE = /\?\s*$|^(?:wann|wo|wer|wen|wem|wie|was|warum|wieso|welche\S*|wie\s*viel\S*|ob|ist|sind|darf|kann)\b/iu;
const gross = (s) => { const t = txt(s).replace(/[\s,.!]+$/u, ""); return t ? `${t[0].toUpperCase()}${t.slice(1)}` : ""; };
const MONAT = "jan(?:uar)?|feb(?:ruar)?|märz|maerz|apr(?:il)?|mai|juni|juli|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?";
/** « 30 dezember », « bis 30.12 » : le jour comme les lecteurs l'attendent. Une heure (« bis 15.30 Uhr ») et un montant restent. */
export const tageGerade = (s) => datumZahlen(txt(s).replace(new RegExp(`\\b(\\d{1,2})\\s+(?=(?:${MONAT})(?![\\p{L}]))`, "giu"), "$1. "))
  .replace(/\b((?:bis|vom|am|ab|zum|seit)\s+(?:zum\s+)?)(\d{1,2})\.(0?[1-9]|1[0-2])(?![\d.:,]|\s*(?:uhr|€|euro|std|stunden))/giu, "$1$2.$3.");

// ---- comme on parle : « hab net », « is hin », « 200, ne 250 » -------------------------------------------------
const NE = "(?:ne+|nee|nein|quatsch|halt|stopp|äh+m?|sorry|moment|ich\\s+mein[e]?|korrektur|vielmehr|besser)";
const TAGN = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)";
/** « vorschuss 200 ne 250 euro », « 7 bis 15, ne, 16 uhr », « montag, nein dienstag » : la dernière valeur dite compte, jamais la première. */
const KORR = [new RegExp(`(^|[\\s,])\\d[\\d.:,]*\\s*(?:uhr|euro|€)?[\\s,]+${NE}[\\s,]+(?:doch\\s+)?(?=\\d)`, "giu"), new RegExp(`(^|[\\s,])${TAGN}[\\s,]+${NE}[\\s,]+(?:doch\\s+)?(?=${TAGN})`, "giu")];
const MUND = [[/\b(?:nich|net|nit|ned)(?![\p{L}])/giu, "nicht"], [/\bis(?![\p{L}'])/giu, "ist"], [/\bheut(?![\p{L}])/giu, "heute"], [/\b(?:nen|nem)(?![\p{L}])/giu, "einen"], [/(\s)ne(?=\s+\p{L})/giu, "$1eine"], [/\bkomm(?![\p{L}])/giu, "komme"], [/^schaff(?:e)?'?s(?![\p{L}])/iu, "ich schaffe es"], [/\bschaff(?:e)?'?s(?![\p{L}])/giu, "schaffe es"], [/\b(?:gschafft|gearbeit)(?![\p{L}])/giu, "gearbeitet"], [/\bvorm(?![\p{L}])/giu, "vor dem"], [/\bma(?=\s)/giu, "mal"], [/\bheute\s+nicht\s+komme$/iu, "heute nicht kommen"]];
/** Un verbe sans « ich » : la personne parle d'elle. */
const OHNE_ICH = /^(?!(?:kann|will|möchte|muss)\s+(?:der|die|das)\b)(?:hab(?:e)?|bin|brauch(?:e)?|komme?|kann|war|fahr(?:e)?|steh(?:e)?|schaffe|möchte|will|muss|hätt(?:e)?|geh(?:e)?|finde?|heiße|such(?:e)?|nehm(?:e)?|mach(?:e)?(?=\s+(?:heute\s+)?(?:feierabend|schluss|pause)))(?![\p{L}])(?!\s+(?:ich|man|wir|du|es|er|sie|ihr|mir|jemand|wer|einer|mal)\b)/iu;
const VOLL = { hab: "habe", brauch: "brauche", fahr: "fahre", steh: "stehe", hätt: "hätte", komm: "komme", mach: "mache", geh: "gehe", find: "finde", such: "suche", nehm: "nehme" };
/** La phrase dite, en mots que les gestes lisent. Le texte dicté après « : » reste tel quel. */
export function gesprochenGerade(roh) {
  let s = txt(roh).replace(/\s+/gu, " "); for (const re of KORR) for (let i = 0; i < 3 && s.search(re) >= 0; i += 1) { s = s.replace(re, "$1"); re.lastIndex = 0; }
  const i = s.search(/:\s/u), kopf0 = i > 0 ? s.slice(0, i) : s, rest = i > 0 ? s.slice(i) : ""; const kopf = kopf0.replace(/^(?:(?:nee|ne|naja|also|hey|du|servus|jo|gut|sorry|entschuldigung|leider|hallo|hi|moin)[\s,.!]+)+(?=\p{L})/iu, "").split(/(,\s*)/u).map((t) => { let x = MUND.reduce((y, [re, z]) => y.replace(re, z), t); const m = OHNE_ICH.exec(x); if (m) x = `ich ${VOLL[m[0].toLowerCase()] || m[0].toLowerCase()}${x.slice(m[0].length)}`; return x.replace(/\bich\s+(hab|brauch|fahr|steh|komm)(?![\p{L}])/giu, (_, v) => `ich ${VOLL[v.toLowerCase()]}`); }).join("");
  return kopf + rest;
}
const MENGEN = { ein: 60, eine: 60, zwei: 120, drei: 180, vier: 240, halbe: 30, halb: 30, anderthalb: 90, eineinhalb: 90 };
/** « eine Stunde länger », « zwei Überstunden » → minutes ; sinon null. */
export function laengerMinuten(s) { const m = /\b(\d{1,3}|ein(?:e|einhalb)?|zwei|drei|vier|(?:eine\s+)?halbe|anderthalb)\s+(stunden?|überstunden?|std|h|minuten?|min)(?![\p{L}])/iu.exec(s); if (!m || !/(?:\s|^)(?:länger|mehr|überstunden?|drangehängt)(?![\p{L}])/iu.test(s)) return null; const w = m[1].toLowerCase().replace(/^eine\s+/u, ""), minuten = /^min/iu.test(m[2]); const n = /^\d/u.test(w) ? Number(w) * (minuten ? 1 : 60) : minuten ? null : MENGEN[w]; return n > 0 && n <= 480 ? n : null; }

const ZEIT = /\b\d{1,2}(?:[:.][0-5]\d)?\s*(?:uhr\s*)?(?:bis|-|–)\s*\d{1,2}(?:[:.][0-5]\d)?/iu, KEINE_ZEIT = /\b(?:urlaub|frei|krank\S*|kann|will|möchte|tausch\S*|nicht|unterkunft|plan|termin|falsch|fehlt|wecker)\b/iu;
const WANN = new RegExp(`^(?:am\\s+)?(?:vorgestern|gestern|${TAGWORT})(?![\\p{L}])`, "iu");
const SACHE = "handschuh\\S*|\\S*hose\\S*|arbeitshose\\S*|jacke\\S*|warnweste\\S*|weste\\S*|schuhe?|sicherheitsschuh\\S*|arbeitsschuh\\S*|stiefel|helm\\S*|brille|schutzbrille|gehörschutz|arbeitskleidung|kleidung|regenjacke|mütze|ausweis|lampe\\S*|taschenlampe\\S*|handlampe\\S*|stirnlampe\\S*|batterie\\S*|akku\\S*|funkgerät\\S*|signalhorn|horn|\\S*schoner|regenzeug|\\S*stiefel|maske\\S*|ohrstöpsel|\\S*band|schilder?|spaten|schaufel|hammer|zange|kabel\\S*";
const KAPUTT = "kaputt\\S*|durch|hin|geht\\s+nicht|gehen\\s+nicht|leuchtet\\s+nicht|funktioniert\\s+nicht|nass|abgelaufen|leer|defekt\\S*|zerrissen\\S*|loch|gerissen|verschlissen|zu\\s+(?:klein|groß)", ORT = /\b(?:in|bei|nach|zu|auf|baustelle)\s+(?:der\s+)?(?:baustelle\s+)?(\p{L}[\p{L}-]{2,}(?:\s+(?:bf|hbf|gbf|bü|strecke))?)/iu;
const POST = /\b(?:lohn\S*|gehalt\S*|geld|plan|nachricht\S*|antwort|schein|vorschuss|beleg|unterlagen|vertrag|urlaub|erstattung|anruf|mail|abrechnung|einladung|passwort|zugang|schicht)\b/iu;
const BUERO = "(?:(?:dem|der|die|das|den|an|im)\\s+)*(?:büro|dispo(?:sition)?|einsatzleit\\S*|verwaltung|chef\\S*)";

/** Chaque ligne : ce qui reconnaît, puis la phrase entière. La première qui répond gagne. */
const ORT_DING = "zaun|absperrung|gitter|strom|licht|wasser|tor|schranke|container|toilette|aufzug|kran|bagger|gleis|weiche|oberleitung|ampel|beleuchtung|baustrom|schloss|parkplatz|weg|zufahrt|funk|netz|internet|generator|aggregat|maschine|gerüst|leiter|bauzaun|dixi|klo";
const PRO = /\b(?:umgefallen|weg|zu|aus|ausgefallen|gesperrt|beschädigt|abgebrochen|kaputt|defekt|offen|umgekippt|geklaut|gestohlen|überflutet|voll|leer|alle|nicht\s+da|geht\s+nicht|fehlt|fehlen)(?![\p{L}])/iu;
const REGELN = [
  // dehors : le temps, une chose ou quelqu'un sur la voie
  (s) => (/\b(?:auf|im|am|neben)\s+(?:dem\s+|den\s+)?(?:gleis\S*|schienen)\b/iu.test(s) && /\b(?:hund|tier\S*|kind\S*|person\S*|leute|jemand|baum|ast|äste|fahrrad|auto|stein\S*|müll|gegenstand|schrott)\b/iu.test(s) || /\b(?:glatteis|gewitter|sturm|blitz\S*|nebel)\b|\bglatt\b.*\bdraußen(?![\p{L}])|^(?:es\s+ist\s+)?(?:zu\s+|sehr\s+|total\s+)?glatt(?![\p{L}])/iu.test(s) && s.split(/\s+/u).length < 12 ? `Problem auf der Baustelle: ${gross(s)}` : null),
  (s) => { const m = new RegExp(`^(?:ich\\s+(?:möchte|will|brauche|hätte)\\s+)?urlaub\\s+(?:für\\s+)?(\\d{1,2}|eine?n?|zwei|drei|vier)\\s+(tage?|wochen?)\\s+(?:ab|vom|von)\\s+(?:dem\\s+)?(${TAGWORT})$`, "iu").exec(s); if (!m) return null; const n = Number(m[1]) || { zwei: 2, drei: 3, vier: 4 }[m[1].toLowerCase()] || 1, von = tagLesen(m[3], new Date()); return von ? `Ich möchte Urlaub vom ${anzeigeTag(von)} bis ${anzeigeTag(berlinTagPlus(von, (/^woche/iu.test(m[2]) ? n * 7 : n) - 1))}` : null; },
  (s) => (/\bunbezahlt\S*\s+urlaub\b|\bsonderurlaub\b/iu.test(s) || /\b(?:gestorben|beerdigung|todesfall)\b/iu.test(s) || /^(?:meine\s+)?(?:steuerklasse|krankenkasse|familienstand|staatsangehörigkeit)\b/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => (/^(?:(?:der|die|das|mein\S*)\s+)?(?:\S*zuschl(?:ag|äge)\S*|spesen|verpflegungsgeld|weihnachtsgeld|urlaubsgeld|prämie|auslöse)\s+(?:fehlt|fehlen|falsch|ist\s+falsch|stimmt\s+nicht|nicht\s+(?:da|drin|gekommen))$/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => (/^(?:(?:der|die|das|unser|mein)\s+)?(?:bus|auto|fahrer|mitfahrer|fahrgemeinschaft)\b.*(?:\bvoll\b|\bkein\s+platz\b|\bweggefahren\b|\bverpasst\b|\bohne\s+mich\b)/iu.test(s) || /^ich\s+habe\b.*\b(?:bus|fahrer|abfahrt|treffpunkt)\b.*\bverpasst\b/iu.test(s) ? `Problem mit der Fahrt: ${gross(s)}` : null),
  (s) => { const m = new RegExp(`^(?:kann|will|möchte)\\s+(?:wer|jemand|einer)\\s+meine\\s+schicht\\s+((?:am\\s+)?(?:${TAGWORT}|\\d{1,2}\\.?))\\s+(?:nehmen|übernehmen|haben|machen)$`, "iu").exec(s); return m ? `Schreib der Disposition: Wer kann meine Schicht ${m[1]} übernehmen` : null; },
  (s) => { const m = new RegExp(`^ich\\s+kann\\s+((?:am\\s+)?${TAGWORT})\\s+(?:doch\\s+|leider\\s+)*nicht$`, "iu").exec(s); return m ? `Ich kann ${m[1]} nicht kommen` : null; },
  // une sécurité qui manque passe avant tout : jamais « zu spät » lu comme un retard
  (s) => (/\b(?:warnsignal|warnung|warnton|vorwarnung|sicherungsposten|sipo|rotte)\b.*\b(?:zu\s+spät|nicht|kein\S*|ausgefallen|gefehlt|fehlte?)(?![\p{L}])/iu.test(s) && !/^(?:ich|wir)\s+(?:brauche|benötig)/iu.test(s) ? `Problem auf der Baustelle: ${gross(s)}` : null),
  (s) => (/^ich\s+bin\b.*\bwieder\s+(?:gesund|fit|arbeitsfähig|einsatzbereit)(?![\p{L}])/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  // un collègue blessé : jamais ma propre Unfallmeldung ; le bureau l'apprend, 112 d'abord
  (s) => (/^(?!ich\b|mein|wir\b|es\b|unfall\b|arbeitsunfall\b|heute\b|gestern\b|hatte\b|melde\b)(?:(?:der|die|ein|unser)\s+)?\p{L}+(?:\s+\p{L}+)?\s+(?:ist|hat|wurde|blutet|liegt)(?![\p{L}]).*\b(?:gestürzt|verletzt|umgekippt|geschnitten|bewusstlos|gefallen|eingeklemmt|gequetscht|verbrannt|unfall|blutet)(?![\p{L}])/iu.test(s) && !new RegExp(`\\b(?:${ORT_DING})(?![\\p{L}])`, "iu").test(s) ? `Problem auf der Baustelle: ${gross(s)}` : null),
  // ses heures : la fin seule, une heure de plus
  (s) => (/^ich\s+war\b.*\b(?:bis|ab|von)\s+\d/iu.test(s) && !/\b(?:falsch|krank|urlaub)\b/iu.test(s) ? `Melde meine Ist-Zeiten ${s.replace(/^ich\s+war\s+/iu, "")}` : null),
  (s) => { const n = laengerMinuten(s); return n && /\b(?:gemacht|gearbeitet|da|gebraucht|geblieben|länger)\b/iu.test(s) && !/\b(?:plan|brauchen|dauert|pause)\b/iu.test(s) ? `Melde meine Ist-Zeiten ${/\bgestern\b/iu.test(s) ? "gestern" : "heute"}, ${n} Minuten länger` : null; },
  (s) => (new RegExp(`^${WANN.source.slice(1)}\\s+`, "iu").test(s) && ZEIT.test(uhrWorte(s)) && !KEINE_ZEIT.test(s) && s.split(/\s+/u).length <= 7 ? `Melde meine Ist-Zeiten ${s}` : null),
  (s) => (/^(?:meine\s+)?(?:stunden|arbeitszeit|zeiten?)\b.*\bwie\s+(?:im\s+)?(?:plan|geplant)\b/iu.test(s) ? `Melde meine Ist-Zeiten ${(EIN_TAG.exec(s) || ["heute"])[0]} wie im Plan` : null),
  (s) => (/^(?:meine\s+)?(?:stunden\s+(?:für\s+)?(?:heute|gestern)\s+\d{1,2}|\d{1,2}\s*(?:stunden|std|h)\s+(?:heute|gestern))(?![\d.:])/iu.test(s) ? `Melde meine Ist-Zeiten ${/gestern/iu.test(s) ? "gestern" : "heute"}` : null),
  (s) => (/^(?:meine\s+)?(?:zeit|zeiten|stunden)\b.*\b(?:löschen|weg)$/iu.test(s) || /^ich\s+(?:gehe|muss|komme|kann)\b.*\b(?:früher|eher|weg|los|erst\s+(?:um|ab|gegen))(?![\p{L}])/iu.test(s) || /(?:\s|^)(?:nacht|früh|spät|tag)schicht\S*\s.*\b(?:nicht|nur|lieber|mag|kein\S*)\b|^ich\s+(?:kann|will|möchte|mache)\b.*\b(?:nur|kein\S*|lieber)\s+\S*schicht/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  // pas venir : le jour, puis le motif
  (s) => { const m = new RegExp(`^(?:ich\\s+kann\\s+)?(?:am\\s+)?(${TAGWORT})\\s+(?:geht\\s+(?:es\\s+)?(?:bei\\s+mir\\s+)?nicht(?:\\s+bei\\s+mir)?|nicht(?:\\s+(?:kommen|komme|arbeiten))?)(?:(?:\\s*[,.:;]\\s*|\\s+(?=(?:weil|wegen|ich|mein\\S*|kind|da|muss)\\s))(.{3,}))?$`, "iu").exec(s); if (!m || !m[2]) return null; const tag = /^(?:heute|morgen|übermorgen|\d)/iu.test(m[1]) ? m[1] : `am ${m[1]}`; return /\bich\s+(?:bin\s+)?krank\b/iu.test(m[2]) ? null : `Ich kann ${tag} nicht kommen: ${gross(m[2])}`; },
  (s) => (/\burlaub\b.*\b(?:verschieb\S*|verleg\S*|änder\S*|tausch\S*)|^(?:verschieb|verleg)\S*\s+(?:meinen\s+)?urlaub\b/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => (/\b(?:krankenschein|krankschein|attest|au|schein)\b.*\b(?:verloren|erst|später|vergessen)\b/iu.test(s) && !/\b(?:beleg|tank|führerschein|bis)\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  // les trajets
  (s) => (/^ich\s+fahre\b.*\b(?:allein|alleine|selbst|selber)\b/iu.test(s) ? s.replace(/\b(?:allein|alleine|selber)\b/iu, "selbst") : null),
  (s) => (/^ich\s+(?:brauche|suche)\b.*\b(?:mitfahrt|mitfahrgelegenheit|bett|unterkunft|schlafplatz|zimmer|hotel)(?![\p{L}])/iu.test(s) || /^ich\s+kann\b.*\bfahren\b.*\bplatz\b/iu.test(s) || /^wer\s+kann\s+mich\b.*\bmit(?:nehmen)?\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  (s) => (/\bschlüssel\b.*\b(?:verloren|weg|vergessen|steckt)\b/iu.test(s) && !/^(?:sag|schreib|frag)\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  // le matériel et le ticket, sans verbe
  (s) => { const m = /^ich\s+habe\s+((?:den|die|das|mein\S*)\s+\S+(?:\s+\S+)?)\s+nicht\s+mehr$/iu.exec(s); return m && !POST.test(m[1]) ? `Ich habe ${m[1]} verloren` : null; },
  (s) => { const m = /^(?:gib|bring|geb)\S*\s+((?:den|die|das|mein\S*)\s+\S+(?:\s+\S+)?)\s+zurück\b/iu.exec(s); return m && !POST.test(m[1]) ? `Ich gebe ${m[1]} zurück` : null; },
  (s) => { const m = /^(?:(?:das|die|der)\s+)?(material|werkzeug|\S+)\s+(?:ist|sind)\s+(?:noch\s+)?nicht\s+(?:angekommen|gekommen|geliefert\S*)$/iu.exec(s) || /^(?:es|uns|hier|mir)\s+(?:fehlt|fehlen)\s+(?:noch\s+)?(\d+\s+\p{L}{4,}|(?:der|die|das)\s+\p{L}{4,})$/iu.exec(s); return m && !POST.test(m[1]) && !/\b(?:leute|mann|helfer|kolleg\S*|stunden?|tage?|euro|sipos?|sakra|geld|bus|zug|bahn|fahrer|kunde)\b/iu.test(m[1]) ? `Melde Material als nicht erhalten: ${gross(m[1])}` : null; },
  (s) => { const m = /^ich\s+habe\b.*\bgetankt\b\D*(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)?$/iu.exec(s); return m && !/\b(?:nicht|liter|notfall|km)\b/iu.test(s) ? `Lade meinen Tankbeleg hoch: ${m[1]} Euro` : null; },
  (s) => { if (!/\bgetankt\b/iu.test(s) || !/\bohne\s+(?:antrag|anfrage|geld)\b/iu.test(s)) return null; const m = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)/iu.exec(s); return `Notfall-Tankung${m ? ` ${m[1]} Euro` : ""}: ${gross(s)}`; },
  (s) => (/^(?:ich\s+habe\s+)?(?:heute\s+|gestern\s+)?(?:getankt\s+)?\d+\s*liter\b(?:\s+getankt)?$/iu.test(s) && /getankt/iu.test(s) ? "Lade meinen Tankbeleg hoch" : null),
  (s) => { const m = /^ich\s+brauche\s+(?:geld|kohle|bares|bargeld|asche)[\s,]+(\d{2,5})\s*(?:€|euro)?$/iu.exec(s); return m ? `Ich brauche einen Vorschuss von ${m[1]} Euro` : null; },
  (s) => (new RegExp(`^(?:${SACHE})(?:\\s+(?:größe\\s+)?(?!alle|leer|weg|hin|da)[\\p{L}\\d]{1,4})?$`, "iu").test(s) ? `Mein Anliegen: Ich brauche ${gross(s)}` : null),
  (s) => (/^(?:meine\s+)?neue\s+(?:e-?\s?)?mail\S*\b/iu.test(s) || /^ich\s+heiße\s+jetzt\b|\b(?:geheiratet|geschieden|kind\s+bekommen|nachname\S*)\b/iu.test(s) || /^ich\s+(?:will|möchte|werde)\s+kündigen\b/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => (/^(?:(?:das|unser|die|der)\s+)?(?:absperrband|\S*material|werkzeug\S*|batterien|sprit|diesel|wasser)\s+(?:ist\s+|sind\s+|wurde\s+)?(?:alle|leer|geklaut|gestohlen|knapp|reicht\s+nicht)(?![\p{L}])/iu.test(s) ? `Problem auf der Baustelle: ${gross(s)}` : null),
  (s) => { const m = /^ich\s+brauche\s+(?:(?:noch|mehr|dringend|bitte|unbedingt)\s+)*((?:\d+\s+|ein(?:e|en)?\s+)?(?:neue\S*|andere\S*|frische\S*|mehr)?\s*\p{L}{4,}(?:\s+(?:größe|in)\s+\S+)?)$/iu.exec(s); return m && !POST.test(m[1]) && !EIN_TAG.test(m[1]) && !/\b(?:leute|mann|helfer|kolleg\S*|sipos?|sakra|verstärkung|hilfe|urlaub|frei|pause|auto|bus|wagen|fahrzeug|transporter|tankgeld|euro|arzt|nummer|adresse|telefon\S*|vertrag|info\S*|antwort|nichts|keine\S*)\b/iu.test(m[1]) ? `Mein Anliegen: ${gross(s)}` : null; },
  (s) => (/^(?:tankkarte|ladekarte|zugangskarte|ausweiskarte|chipkarte)\b/iu.test(s) || /^ich\s+(?:will|möchte|muss)\s+(?:mal\s+)?mit\s+.*\b(?:reden|sprechen)\b/iu.test(s) || /\b(?:auto|bus|wagen|kombi\S*|transporter)\b.*\b(?:wieder\s+(?:ganz|heil|da|gut)|steht\s+(?:am|in|im|vor|bei|auf))\b/iu.test(s) || /^(?:keiner|niemand)\s+(?:ist\s+)?da\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  (s) => (/\b(?:glocke|benachrichtigungen)\b.*\b(?:leer\S*|weg|löschen)\b/iu.test(s) ? "Alle Benachrichtigungen als gelesen markieren" : /\b(?:nicht|nix|nichts|kein\S*)\b.*\b(?:klingel\S*|bimmel\S*|stör\S*)\b/iu.test(s) ? "Benachrichtigungen stumm" : null),
  (s) => (/^ich\s+habe\s+(?:(?:einen|den|jetzt)\s+)*(?:neue\S*\s+)(?:führerschein|ausweis|zertifikat|nachweis)\b/iu.test(s) ? "Ich möchte einen Nachweis hochladen" : null),
  (s) => (/^(?:(?:der|mein\S*)\s+)?(?:tank)?(?:beleg|quittung)\s+(?:ist\s+)?(?:weg|verloren|futsch)$/iu.test(s) ? "Ich habe den Tankbeleg verloren" : null),
  (s) => (/^ich\s+brauche\s+(?:geld|kohle|bargeld)\s+(?:zum\s+tanken|für(?:s|\s+das)?\s+(?:tanken|benzin|diesel|sprit))/iu.test(s) ? `Ich brauche Tankgeld${(EIN_TAG.exec(s) || [""])[0] ? ` ${EIN_TAG.exec(s)[0]}` : ""}` : null),
  (s) => { const m = /^(?:ich\s+brauche\s+)?(?:eine?n?\s+)?vorschuss\s+(?:von\s+)?(\d{2,5}(?:,\d{1,2})?)\s*(?:€|euro)?(.*)$/iu.exec(s); return m ? `Ich brauche einen Vorschuss von ${m[1]} Euro${m[2] || ""}` : null; },
  (s) => (/\b(?:neue\S*|andere\S*|geänderte\S*)\s+(?:iban|bankverbindung|konto\S*|bank)\b/iu.test(s) && !/\b(?:sag|schreib)\S*\b/iu.test(s) ? "Mein Anliegen: Ich habe eine neue Bankverbindung. Bitte meldet euch bei mir" : null),   // jamais le numéro dans une demande
  // le chantier : une chose et son état
  (s) => (new RegExp(`^(?:(?:der|die|das|hier|ein|kein)\\s+)*(?:${ORT_DING})(?![\\p{L}])`, "iu").test(s) && (PRO.test(s) || /^kein\b/iu.test(s)) && !/\b(?:wohnung|zimmer|unterkunft|haus|küche)\b/iu.test(s) || /^(?:der\s+)?(?:kunde|bauleiter|nachbar|anwohner)\S*\s+(?:ist\s+)?(?:meckert|beschwert|schimpft|sauer|will|sagt)/iu.test(s) || /^ich\s+stehe\b.*\b(?:tor|tür|eingang|baustelle)\b.*\b(?:zu|keiner|niemand|auf)\b/iu.test(s) ? `Problem auf der Baustelle: ${gross(s)}` : null),
  (s) => (/^wir\s+sind\s+(?:nur\s+|bloß\s+)*zu\s+(?:zweit|dritt|viert)\b/iu.test(s) || /^(?:ich\s+habe\s+)?(?:die\s+)?pause\b.*\bvergessen\b|^ich\s+habe\b.*\bpause\b.*\bvergessen\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  // le téléphone, le chef
  (s) => (/^(?:ruf|ruft)\s+mich\b.*\ban\b|^(?:(?:das|der|die)\s+)?(?:büro|dispo\S*|chef\S*|einsatzleit\S*)\s+soll\S*\s+mich\b.*\b(?:anrufen|zurückrufen)\b/iu.test(s) ? "Schreib der Disposition: Bitte ruft mich an" : null),
  (s) => { const m = /^(?:sag|schreib|gib)\S*\s+(?:mal\s+|bitte\s+)*(?:dem|der|meinem|meiner)\s+chef\S*\s+(?:bescheid[\s,]*)?(.{4,})$/iu.exec(s); return m ? `Schreib der Disposition: ${gross(ausNebensatz(txt(m[1]).replace(/^,\s*/u, "")))}` : null; },
  // l'échange, la réponse courte à la Schicht, le Bautagebuch
  (s) => { const m = new RegExp(`^(?:ich\\s+)?tausch\\S*\\s+mit\\s+(\\p{L}+(?:\\s+\\p{Lu}\\p{L}+)?)\\s+((?:am\\s+)?${TAGWORT})(?:[\\s,.:]+(.+))?$`, "iu").exec(s) || null; if (m) return `Tausch meine Schicht ${m[2]} mit ${m[1]}${m[3] ? `: ${gross(m[3])}` : ""}`; const u = new RegExp(`^(\\p{L}+(?:\\s+\\p{L}+)?)\\s+(?:übernimmt|macht)\\s+meine\\s+schicht\\s+((?:am\\s+)?${TAGWORT})(?:[\\s,.:]+(.+))?$`, "iu").exec(s); return u ? `Tausch meine Schicht ${u[2]} mit ${u[1]}${u[3] ? `: ${gross(u[3])}` : ""}` : null; },
  (s) => (/^(?:(?:passt|geht\s+klar|klar|einverstanden)[\s,]+)*ich\s+bin\s+dabei$/iu.test(s) ? "Ich bestätige meine Schicht" : null),
  (s) => { const m = new RegExp(`^(?:(?:(?:ok|okay|passt|geht\\s+klar|einverstanden|jo|ja)[\\s,]+)+(?:für\\s+)?|für\\s+)((?:am\\s+)?${TAGWORT})$`, "iu").exec(s); return m ? `Ich bestätige meine Schicht ${/^(?:am|heute|morgen|übermorgen)\b/iu.test(m[1]) ? m[1] : `am ${m[1]}`}` : null; },
  (s) => { const m = /^(?:(?:schreib|mach)\S*\s+)?(?:den\s+|einen\s+)?(?:tages)?bericht(?:\s+schreiben)?:\s+(.{4,})$/iu.exec(s); return m ? `Schreib ins Bautagebuch: ${gross(m[1])}` : null; },
  (s) => (/^(?:kann|könnte|darf|dürfte)\s+ich\b.*\b(?:frei|urlaub)\s+(?:haben|bekommen|kriegen|nehmen|machen)$/iu.test(s) && EIN_TAG.test(s) ? `Ich möchte Urlaub ${s.replace(/^\S+\s+ich\s+/iu, "").replace(/\s*\b(?:frei|urlaub)\s+\S+$/iu, "")}` : null),
  // « ja ich komme montag, sag büro ok » : la Schicht se confirme, le bureau le voit là
  (s) => { const m = new RegExp(`^(?:ich\\s+)?(?:komme|bin\\s+da)\\s+((?:am\\s+)?${TAGWORT})[\\s,.]+(?:und\\s+)?sag\\S*\\s+${BUERO}(?:\\s+(?:ok|okay|bescheid|ja|passt))?$`, "iu").exec(s); return m && !/\bnicht\b/iu.test(s) ? `Ich bestätige meine Schicht ${/^am\b/iu.test(m[1]) || /^(?:heute|morgen|übermorgen)$/iu.test(m[1]) ? m[1] : `am ${m[1]}`}` : null; },
  // « Ich habe eine neue Bankverbindung, bitte sag dem Büro, dass sie mich anrufen sollen »
  (s) => { const m = new RegExp(`^(.{8,}?)[,.;]\\s*(?:und\\s+)?(?:bitte\\s+)?(?:sag|schreib|gib)\\S*\\s+(?:bitte\\s+)?${BUERO}\\b[\\s,:]*(.*)$`, "iu").exec(s); if (!m) return null; const r = txt(m[2]).replace(/^bescheid\b[\s,]*/iu, ""), ruf = /\b(?:mich|mir)\b.*\b(?:anruf\S*|zurückruf\S*|meld\S*)\b/iu.test(r) ? "Bitte ruft mich an" : gross(ausNebensatz(r)); return `Schreib der Disposition: ${gross(m[1])}${ruf ? `. ${ruf}` : ""}`; },
  // ses heures, sans « ich habe gearbeitet »
  (s) => (ZEIT.test(uhrWorte(s)) && WANN.test(s) && !KEINE_ZEIT.test(s) && /\buhr\b|\bschreib\S*\b|\beintrag\S*\b|\btrag\b|\bpause\b|\bgearbeitet\b|\barbeit\b/iu.test(s) ? `Melde meine Ist-Zeiten ${s}` : null),
  (s) => { const m = /^ich\s+hab\S*\s+(?:(?:den|die|das|meine?n?|unsere?n?|heute|noch|immer|keine?n?)\s+)*(\p{L}[\p{L}\s-]*?)\s+(?:noch\s+|immer\s+)*(?:nicht\s+)?(?:erhalten|bekommen)$/iu.exec(s); return m && /\b(?:nicht|keine?n?)\b/iu.test(s) && !POST.test(m[1]) ? `Melde Material als nicht erhalten: ${txt(m[1]).replace(/\s*\bnicht$/iu, "")}` : null; },
  // la photo d'une chose cassée sur un chantier : un écart, avec son chantier
  (s) => { if (!/\b(?:foto|bild)\b/iu.test(s) || !new RegExp(`\\b(?:${KAPUTT}|umgefallen|beschädigt\\S*|fehlt)(?![\\p{L}])`, "iu").test(s) || /\b(?:auto|bus|wagen|kombi|transporter|beleg|krank\S*)\b/iu.test(s)) return null; const o = ORT.exec(s.replace(/^.*?,/u, "")) || null, was = gross(s.split(",")[0].replace(/\b(?:ich\s+)?(?:schicke?|sende?)\b(?:\s+ich)?/iu, " ").replace(/\s+/gu, " ")); return `Melde eine Abweichung${o ? ` in ${gross(o[1])}` : ""}: ${was}`; },
  (s) => (/^ich\s+melde\b.*\babweichung\b/iu.test(s) ? s.replace(/^ich\s+/iu, "") : null),
  // le ticket de carburant
  (s) => (/\bgetankt\b/iu.test(s) && /\b(?:foto|beleg|quittung)\b/iu.test(s) && !/\b(?:nicht|verloren|notfall|kein\S*)\b/iu.test(s) || /^(?:(?:mein\S*|der|die|hier|ist)\s+)*tank(?:beleg|quittung)\b(?!.*\b(?:nicht|verloren|weg|wann|wo|fehlt|angekommen|da|genehmigt|geprüft|offen|bezahlt)\b)/iu.test(s) ? `Lade meinen Tankbeleg hoch, ${s}` : null),
  // l'équipement et le petit matériel : le bureau l'envoie
  (s) => (new RegExp(`^(?:(?:mein\\S*|die|der|das|\\d+)\\s+)*(?:${SACHE})(?![\\p{L}])(?:\\s+(?:ist|sind))?[\\s,]+(?:.*\\b)?(?:${KAPUTT}|neue?)(?![\\p{L}])`, "iu").test(s) || new RegExp(`^(?:brauche?n?|benötige)\\b.*\\b(?:${SACHE})(?![\\p{L}])`, "iu").test(s) || new RegExp(`^ich\\s+brauche?\\b.*\\b(?:lampe|taschenlampe|batterie|akku|funkgerät)\\S*`, "iu").test(s)) ? `Mein Anliegen: ${gross(s)}` : null,
  (s) => (/^(?:(?:mein\S*|die|der)\s+)?(?:lohn\S*|gehalt\S*|abrechnung)\b.*\b(?:stimm\S*\s+nicht|falsch|fehlt|nicht\s+(?:da|richtig|gekommen|angekommen))\b/iu.test(s) || /^(?:schick|send|gib|besorg|brauch)\S*\s+(?:mir\s+)?(?:bitte\s+)?.*\b(?:lohnzettel|lohnabrechnung|gehaltsabrechnung|\S*bescheinigung|arbeitsvertrag)\b/iu.test(s) || /^ich\s+brauche\b.*\b(?:lohnzettel|lohnabrechnung|\S*bescheinigung|arbeitsvertrag)\b/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => { const m = /^(?:antworte?|antwort)\b(?:\s+(?:auf|zu|zur)\s+(?:die|der|meine)?\s*rückfrage)?\s*(?:zum\s+\S+)?[\s,:]+(.{3,})$/iu.exec(s); return m && /\brückfrage\b/iu.test(s) ? `Schreib der Disposition: Antwort auf die Rückfrage: ${gross(m[1])}` : null; },
  (s) => (/^ich\s+bin\b.*\bnicht\s+erreichbar\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  (s) => { const m = /^ich\s+(?:will|möchte|muss)\s+(?:(?:die|meine)\s+schicht\s+)?tauschen\b(.*)$/iu.exec(s); return m && EIN_TAG.test(m[1]) ? `Tausch meine Schicht${m[1]}` : null; },
  // libre pour un collègue : le bureau décide, la phrase lui arrive
  (s) => (/^(?:mach|gib|geb|trag)\S*\s+(?:dem\s+|der\s+|den\s+)?(?!mich\b|mir\b|bitte\b|meine?\b)\p{L}+\b.*\bfrei\b/iu.test(s) && EIN_TAG.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
];
/** Une demande dite comme une question. */
const BITTE = /^(?:kann|könnte|darf|dürfte)\s+ich\b.*\b(?:frei|urlaub)\s+(?:haben|bekommen|kriegen|nehmen|machen)$|^wer\s+kann\s+mich\b|^(?:kann|will|möchte)\s+(?:wer|jemand|einer)\s+meine\s+schicht\b/iu;
/** La phrase entière, ou `null` : rien à changer. */
/** `kahl` ôte le point final : « bis 12.02 » redevient un jour. */
const rein = (roh) => kahl(txt(roh).replace(/[\s,]+bitte(?:\s+(?:schnell|dringend))?[\s.!]*$/iu, (m) => (/schnell|dringend/iu.test(m) ? m : ""))).replace(/\s+/gu, " ").replace(/(\s(?:3[01]|[12]\d|0?[1-9])\.(?:1[0-2]|0?[1-9]))$/u, "$1.");
export function kurzdeutsch(roh) { const s = rein(roh); if (!s || (FRAGE.test(s) && !BITTE.test(s))) return null; for (const r of REGELN) { const n = r(s); if (n) return n; } return null; }

const GRUSS = /^(?:hallo|hi|hey|moin|servus|danke\S*|dankeschön|ok|okay|ja|nein|nee|gut|super|tschüss|ciao|bis\s+\S+|guten\s+\S+|alles\s+klar|egal|nichts|nix|test\S*|ich\s+brauch\S*\s+(?:nix|nichts))[\s.!]*$/iu;
/** Le filet : une déclaration (jamais une question, jamais un salut) que rien ne reconnaît devient un mot à la Disposition. La carte montre le texte ; rien ne part sans « Ja ». */
export function alsMeldung(roh) {
  const s = rein(tageGerade(gesprochenGerade(roh))), n = s.split(/\s+/u).length; if (!s || n < 3 || n > 40 || FRAGE.test(s) || GRUSS.test(s) || /^(?:zeig|öffne|such|find|sag\s+mir|erklär|lies|wie|wann|erinner)\S*\b/iu.test(s)) return null;
  return /^ich\s+(?!will\s+wissen|möchte\s+wissen|frage|weiß|verstehe|wüsste)\p{L}+/iu.test(s) || /\b(?:ist|sind|hat|haben|hatte|war|waren|muss|soll|fehlt|geht|gibt|steht|liegt|kommt|kam|funktioniert|macht|wurde|kein\S*|nicht)(?![\p{L}])/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null;
}
