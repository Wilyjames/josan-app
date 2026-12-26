// ============================================================
//  JOSAN: EIN UNFALL (MA-1, 24.12.2026). Clé `josan:zwilling_eins_1223`, appelé par unterwegs.js pour les profils de bureau.
//  « Es hat einen Unfall gegeben » était lu comme une question sur la liste des Arbeitsunfälle : « gehört nicht zu deinem Bereich ».
//  D'abord les secours, puis qui l'enregistre. Rien n'est écrit : la Verwaltung n'est prévenue qu'après le « Ja » de la personne.
//  Ni nom ni blessure dans la tâche proposée : c'est de la santé, la déclaration se fait par la personne elle-même dans son app.
// ============================================================
import { berlinTag, anzeigeTag } from "../../lib/dates.js";
import { txt } from "./handelnBueroHilfe.js"; import { notfallStufe, notfallLesen, dingVerloren, notfallVerdacht } from "./notfall1225.js"; import { inSprache } from "./notfallSprachen1225.js";

const UNFALL = /\b(?:arbeitsunfall|unfall|verunglückt|verletzt|schwerverletzt|verletzung|blutet|gestürzt|ohnmächtig|bewusstlos|stromschlag|notruf|notarzt|krankenwagen|rettungswagen)\b/iu;
const SACHE = /\b(?:\p{L}*(?:regeln?|vorschrift(?:en)?|pflicht(?:en)?|gesetz\p{L}*|zeit(?:en)?|frist(?:en)?|pausen?))\b/iu;   // « Die Ruhezeit ist verletzt » n'est pas un blessé
const KEINER = /\bkein(?:e[nr]?)?\s+(?:\p{L}+\s+)?(?:arbeits)?unfall\b|\b(?:niemand|keiner|nicht|nie)\b.*\bverletzt\b/iu;
const LISTE = /\bwurden?\s+(?:da\s+|hier\s+|schon\s+)*(?:was|etwas|welche[rsnm]?|einer|einen)\b.*\bgemeldet\b|\b(?:meldungen|bericht)\b|^(?:bitte\s+)?(?:zeig\S*|öffn\S*|such\S*|find\S*|list\S*|gab|gibt|hat|hatte\S*|haben|ist|sind|war\S*|wer|wie|wieviel\S*|wann|wo|warum|welche\S*)\b|\?\s*$|\b(?:statistik|verbandbuch|unfallanzeige|unfallversicherung|berufs\s?genossenschaft|unfallverhütung|schulung|unterweisung)\b|\bschon\s+(?:ein)?mal\b.*\bunfall\b.*\bdabei\s+gewesen\b|\b(?:der|den)\s+letzten?\s+(?:arbeits)?unfall\s+(?:ist|war|wurde|gemeldet)\b/iu;
const RAT = /^was\b.*\b(?:mach\S*|tun|tue|muss|soll\S*)\b|^wie\s+melde\S*\b/iu;
const WAGEN = /\b(?:auto|wagen|fahrzeug|bus|transporter|sprinter|lkw|kombi|verkehrsunfall|autounfall)\b/iu;

// Z0 24.12 (examen, passage 2) : au téléphone « Kollege gefallen hier, Bein tut weh, sag schnell dem Chef » était pris pour un ordre inconnu. Un blessé passe avant tout ordre ; « Mir gefallen die Pläne » et « Ich bin krank » n'en sont pas.
const WER = /\b(?:kolleg\p{L}*|jemand|einer|eine|mann|frau|person|mitarbeiter\p{L}*|arbeiter\p{L}*|teamleiter\p{L}*|chef|er|sie|ich|bin)\b/iu;
const STURZ = /(?:\b|\B(?=[äöüÄÖÜ]))(?:(?:hin|runter|herunter|rein|ab|um)gefallen|gefallen|gestürzt|abgestürzt|umgekippt|zusammengebrochen|zusammengeklappt|ohnmächtig|bewusstlos|angefahren|überfahren|eingeklemmt|verletzt|schwerverletzt|verunglückt)\b/iu;
const KOERPER = /\b(?:arm|bein|fuß|fuss|hand|finger|kopf|knie|rücken|schulter|rippe\p{L}*|nase|auge)\b.*\b(?:gebrochen|blutet|eingeklemmt|gequetscht|abgetrennt)\b|\b(?:blutet|verblutet)\b|\bstrom\s*schlag\b|\b(?:kriegt|bekommt)\s+(?:keine|kaum)\s+luft\b/iu;
const KEIN_NOTFALL = /\b(?:mir|uns|dir|euch|ihm|ihr)\b.*\bgefallen\b|\bgefallen\s+(?:tun|mir|uns|dir)\b|\b(?:einen|den|nen)\s+gefallen\b|\b(?:krank\p{L}*|gestern|letzte\p{L}*|vorgestern|arzt|preis\p{L}*|ausgefallen)\b/iu;
/** « Der Kollege ist verletzt » : auch ohne Sturz und ohne Körperteil (A5, 25.12. : in der App der Mitarbeiter wurde daraus nur « Problem auf der Baustelle »). */
const VERLETZT = /\b(?:verletzt|schwerverletzt|verunglückt|blutet)\b/iu;
/** Mit dem Namen gesagt : « Max ist von der Leiter gefallen », « Eva hat sich verletzt ». Vorher kam « Wo ist Max heute? ». */
const STURZ_VON = /\b(?:von\s+der|von\s+einer|vom|ins?|unter\s+(?:den|die|das|einen))\s+(?:leiter|gerüst|dach|bagger|wagen|bus|lkw|zug|gleis|graben|loch|mast|treppe|kran|böschung)\s+(?:runter\s*|herunter\s*|hin\s*|rein\s*)?(?:gefallen|gestürzt|geraten|gekommen)\b/iu;
const NAME_STURZ = /^(?!(?:das|die|der|den|die|app|handy|telefon|tablet|laptop|computer|rechner|programm|system|server|internet|plan|preis\S*|kurs|regel\S*|es|nichts|niemand|keiner|mir|uns)(?![\p{L}]))\p{L}+(?:\s+\p{L}+)?\s+(?:ist\s+(?:\p{L}+\s+){0,3}(?:gestürzt|hingefallen|umgekippt|zusammengebrochen|ohnmächtig|bewusstlos|angefahren|überfahren|eingeklemmt|verunglückt)|hat\s+sich\s+(?:\p{L}+\s+){0,4}(?:verletzt|gebrochen|geschnitten|verbrannt))(?![\p{L}])/iu;
/** « Melde eine Abweichung: Die Absperrung ist umgefallen » : ein Ding liegt da, kein Mensch (MA-3, 25.12.). */
const DING_LIEGT = /\b(?:absperrung|absperrgitter|gitter|zaun|bauzaun|schild|leiter|gerüst|lichtmast|mast|warnbake|bake|signal|baum|kabel|kiste|palette)\b[^,.]*\b(?:um|hin|runter|herunter|ab)?(?:gefallen|gekippt|gestürzt)\b/iu, MENSCH = /\b(?:kolleg\p{L}*|jemand|mann|frau|person|mitarbeiter\p{L}*|arbeiter\p{L}*|teamleiter\p{L}*|chef|er|ich|bin|auf\s+(?:mich|ihn|sie|uns|den\s+(?:kopf|fuß)|die\s+hand)|verletzt|blutet|liegt|drunter|darunter|von\s+der\s+leiter|vom\s+gerüst)\b/iu;
const nameGestuerzt = (q) => (STURZ_VON.test(q) || NAME_STURZ.test(q)) && !KEINER.test(q) && !SACHE.test(q) && !/\b(?:handy|telefon|tablet|schlüssel|werkzeug|lampe|kiste|karte|app|uhr|helm)\b/iu.test(q);
export const notfallJetzt = (roh) => { const q = txt(roh); return notfallStufe(q) === 2 || !!q && !(DING_LIEGT.test(q) && !MENSCH.test(q)) && !dingVerloren(q) && !KEIN_NOTFALL.test(q) && !/\b(?:nicht|niemand|keiner|falls|wenn|regel\p{L}*|vorschrift\p{L}*|ruhezeit\p{L}*|datenschutz|gesetz\p{L}*|pflicht\p{L}*)(?![\p{L}]).*\bverletzt\b/iu.test(q) && !LISTE.test(q) && ((WER.test(q) && STURZ.test(q) && !KEINER.test(q) && !SACHE.test(q)) || nameGestuerzt(q) || KOERPER.test(q) || (WER.test(q) && VERLETZT.test(q) && !SACHE.test(q) && !KEINER.test(q))); };
/** « Zug ist gefahren, keine Warnung gekommen » : personne n'est blessé, mais c'est l'évènement le plus grave d'une Sicherung. Rien n'est écrit. */
const WARNUNG = /\b(?:kein\p{L}*|ohne|nicht|nie)\b.*\b(?:gewarnt|warnung|warnsignal|vorwarnung|warnton|gehupt)\b|\b(?:gewarnt|warnung|warnsignal|warnton)\b.*\b(?:nicht|kein\p{L}*|ausgeblieben|gefehlt)\b/iu;
const ZUG = /\b(?:zug|züge|bahn|ice|güterzug|lok|gleis)\b/iu, BEINAHE = /\b(?:beinahe?\s*-?\s*unfall|beinaheunfall|fast\s+(?:überfahren|erwischt|angefahren|ein\s+unfall|einen\s+unfall)|(?:beinahe?|fast|um\s+ein\s+haar)\s+(?:wär\p{L}*|hätt\p{L}*)\s.*(?:\b|\B(?=[äöüÄÖÜ]))(?:ge?fall\p{L}*|(?:ab|um)?gestürzt|umgefallen|umgekippt|getroffen|erwischt|überfahren|überrollt|eingeklemmt)|(?:wär\p{L}*|hätt\p{L}*)\s+(?:\p{L}+\s+){0,4}(?:beinahe?|fast)\s+.*(?:\b|\B(?=[äöüÄÖÜ]))(?:ge?fall\p{L}*|(?:ab|um)?gestürzt|umgefallen|umgekippt|getroffen|erwischt|überfahren|überrollt|eingeklemmt))\b/iu;
export const beinaheUnfall = (roh) => { const q = txt(roh); return !!q && !LISTE.test(q) && (BEINAHE.test(q) || (ZUG.test(q) && WARNUNG.test(q))); };
export const BEINAHE_KOPF = "Geht sofort aus dem Gleis und sagt es dem Teamleiter vor Ort. Ist jemand verletzt: 112.";
/** Ein Gitter, das fast auf den Fuß fiel, ist kein Zug : dann geht es um Abstand, nicht um das Gleis (MA-3 25.12, Z0). */
export const beinaheKopf = (roh) => (/\b(?:beinahe|beinah|fast|haar)\b/iu.test(txt(roh)) && !ZUG.test(txt(roh)) && /\b(?:ge?fallen|gestürzt|umgefallen|umgekippt|abgestürzt)\b/iu.test(txt(roh)) ? "Haltet Abstand, sichert die Stelle und sagt es dem Teamleiter vor Ort. Ist jemand verletzt: 112." : BEINAHE_KOPF);

/**
 *  Vor jedem anderen Leser, in beiden Apps und jedem Profil (MA-3, 25.12.2026, Ordre von COORD) : Verletzter → 112 und melden ; Zweifel → 112 und die Frage.
 *  @returns null · { kopf, mehr, frage, chips }
 */
export function notfallZuerst(roh, o = {}) { const n = notfallLesen(txt(roh), o); return !n.stufe ? null : n.sprache === "de" ? hilfe(roh, n.stufe, o) : { ...inSprache(hilfe(roh, n.stufe, o), n.sprache, n.stufe, o.drole), sprache: n.sprache }; }
/** Niemand verstand den Satz, aber er nennt einen Körperteil oder Schmerzen : 112 und die Frage, statt « nicht verstanden » (25.12.2026). */
export function verdachtZeigen(roh, o = {}) { const s = notfallVerdacht(txt(roh)); return !s ? null : s === "de" ? hilfe(roh, 1, o) : inSprache(hilfe(roh, 1, o), s, 1, o.drole); }
/** « mach Unfall auf und such mir Ersatz für morgen » : das Zweite geht nicht verloren (A5 25.12). Name und Verletzung bleiben draußen, wie bisher. */
function ersatzDazu(r, q) {
  if (!r || !/ersatz|vertret|einspringen/iu.test(q)) return r; const tag = /übermorgen/iu.test(q) ? "übermorgen" : /(?:^|\s)(?:morgen|morjen|morje|moin)(?!\p{L})/iu.test(q) ? "morgen" : "heute"; return { ...r, chips: [...(r.chips || []), { text: "Dann Ersatz suchen", frage: `Wer ist ${tag} frei?` }] };
}
function hilfe(roh, st, { drole = null, jetzt = new Date() } = {}) {
  const q = txt(roh); const heute = anzeigeTag(berlinTag(jetzt)), satz = q.replace(/[\s.!?]+$/u, "").replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  if (st === 2) return drole ? ersatzDazu(unfallGemeldet(WAGEN.test(q) ? "Es gab einen Unfall mit dem Auto" : "Es gab einen Unfall", { jetzt }), q) : { kopf: "Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.", mehr: ["Danach melden: im Bereich Team oben auf „Unfall“."], chips: [{ text: "Unfall melden", frage: /\b(?:mich|mir|mi|ich|i|ick|mein\p{L}*)\b|^(?:bin|hab\p{L}*)\b/iu.test(q) && !/\b(?:kolleg\p{L}*|jemand|einer|mann|frau)\b/iu.test(q) ? `Unfall: ${satz}` : "Arbeitsunfall melden" }], team: true };
  return { kopf: "Ist jemand verletzt oder in Gefahr? Dann zuerst helfen und 112 anrufen.", mehr: ["Eingetragen ist noch nichts."], frage: "Ist jemand verletzt?",
    chips: [{ text: "Ja, verletzt", frage: "Es gab einen Unfall" }, drole ? { text: "Nein, an die Einsatzleitung", frage: `Weise der Einsatzleitung eine Aufgabe zu: ${satz}, bis ${heute}` } : { text: "Nein, nur ein Problem", frage: `Problem auf der Baustelle: ${satz}` }] };
}

/** @returns null (la phrase d'hier) · { kopf, mehr, frage, chips } */
export function unfallGemeldet(roh, { jetzt = new Date() } = {}) {
  const q = txt(roh).replace(/^(?:sag|sach|sog|sa)\s*(?:mir\s+)?(?:mal|ma|mol|amol)?\s*,?\s+(?=(?:wer|wann|wo|wie|warum|was)\s)/iu, "");   /* « sach ma wer war Aufsicht beim Unfall » fragt */ if (beinaheUnfall(q)) return { kopf: beinaheKopf(q), mehr: ["Eingetragen ist noch nichts."], frage: "Soll ich dem Qualitätsmanagement Bescheid geben?",
    chips: [{ text: "Ja, QM", frage: `Weise dem Qualitätsmanagement eine Aufgabe zu: Es gab einen Beinahe-Unfall, bitte sofort bei mir melden und den Fall aufnehmen, bis ${anzeigeTag(berlinTag(jetzt))}` }] };
  if (/\bunfall\p{L}*\b/iu.test(q) && /\b(?:abschlie(?:ß|ss)\p{L}*|(?:an|bei)\s+(?:die|der|de)\s+(?:bg|berufsgenossenschaft)|unfallanzeige|(?:unfall)?bericht|(?:kfz-?\s*)?versicherung\p{L}*)(?!\p{L})/iu.test(q) && !notfallJetzt(q)) return null;   // A5 25.12 : « ist der Unfall schon an die BG gemeldet » fragt nach den Papieren
  if (/sonderfall/iu.test(q) && /stau\p{L}*\s+(?:\p{L}+\s+){0,2}?wegen\s/iu.test(q) && !notfallJetzt(q)) return null;   // A6 25.12 : im Stau hinter einem Unfall, der Tag wird ein Sonderfall
  if (/^(?:\p{L}+\s+){1,4}?(?:die|seine|ihre|deine|eine)\s+(?:pausen?|ruhezeit|pausenzeit|arbeitszeit|regeln?|vorschrift|pflicht|frist)\s+verletzt$/iu.test(q)) return null;   // MA-3 26.12 : « Max hat die Pause verletzt » : die Regel, nicht Max
  if (/\b(?:regel|vorschrift|ruhezeit|pausenzeit|arbeitszeit|gesetz|pflicht|frist)\p{L}*\s+(?:ist\s+|wurde\s+|sind\s+)?verletzt\b/iu.test(q) && !/\b(?:blut\p{L}*|bewusstlos|unfall|gestürzt|ohnmächtig|kolleg\p{L}*|jemand|einer|mann|frau)\b/iu.test(q)) return null;   // 25.12 : verletzt ist eine Regel, kein Mensch ; steht ein Mensch im Satz, gilt die Hilfe
  if (!notfallJetzt(q) && (!(UNFALL.test(q) || /\b(?:verkehrs|auto)unfall\b/iu.test(q)) || KEINER.test(q) || (/\bverletzt\b/iu.test(q) && SACHE.test(q)) || (LISTE.test(q) && !RAT.test(q)))) return null;
  const heute = anzeigeTag(berlinTag(jetzt)), wagen = WAGEN.test(q);
  return { kopf: "Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.",
    mehr: ["Die verletzte Person meldet den Unfall in ihrer App: im Bereich Team oben auf „Unfall“."],
    frage: "Soll ich der Verwaltung Bescheid geben?",
    chips: [{ text: "Ja, Verwaltung", frage: `Weise der Verwaltung eine Aufgabe zu: Es gab einen Unfall, bitte sofort bei mir melden und den Unfall aufnehmen, bis ${heute}` },
      ...(wagen ? [{ text: "Lieber Fuhrpark", frage: `Weise dem Fuhrpark eine Aufgabe zu: Es gab einen Unfall mit einem Fahrzeug, bitte sofort bei mir melden, bis ${heute}` }] : [])] };
}
