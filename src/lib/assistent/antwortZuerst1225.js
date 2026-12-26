// ============================================================
//  WILY ANTWORTET ZUERST (S2, 25.12.2026 ; Chef, 17:02 : « quand je lui demande … il ouvre le plan au lieu de me répondre »).
//  Ein Schirm öffnet sich nur, wenn die Person es sagt : « Öffne den Plan », « Zeig mir den Wochenplan », « Geh zum Lohn-Monat ». Auf eine Frage nie : dort kommt die Antwort, der Schirm steht als Knopf darunter.
//  Diese eine Regel gilt an jeder Tür, die von selbst öffnet : AssistentFrage.jsx (schirmAuf, unterwegsTun, folgeTun) und die Stadt (josanStadt/antworten.js). PUR.
// ============================================================
import { fragtMitten } from "./fragtMitten1226.js";
const E = "(?![\\p{L}])", V = "(?:^|[^\\p{L}])";
/** Worte, die einen Schirm verlangen. « geh » nur mit einem Ziel (« geh zum … ») : « wie geht es der Firma » verlangt nichts. */
const AUF = new RegExp(`${V}(?:(?:öffn|oeffn)\\p{L}*|aufmachen|aufrufen|anzeigen|einblenden|hinspringen|(?:mach|ruf)e?\\s+(?:(?!${V}wer${E}).)*\\sauf${E}|(?:geh|spring|wechs(?:e?le?)|navigier)e?\\s+(?:bitte\\s+|mal\\s+|jetzt\\s+)*(?:zu|zum|zur|in|ins|auf|nach|weiter|zurück)${E}|bring\\s+mich|führ\\s+mich|starte?${E}|ouvre\\p{L}*|open${E}|show\\s+me|montre\\p{L}*|otw[oó]rz\\p{L}*|deschide\\p{L}*|aç${E})`, "iu");
const ZEIG = new RegExp(`${V}(?:zeige?|zeigst|zeigt)${E}`, "iu"), HIN = /^(?:bitte\s+)?(?:da|dort)?\s*hin[.!]*$/iu;
const W = "wer|wen|wem|wessen|was|wann|wo|wohin|woher|womit|wie|wieviele?|welche[rsnm]?|warum|wieso|weshalb|ob";
/** « Zeig mir, wer morgen arbeitet », « Zeig mal, was am Montag los ist » : gefragt ist die Antwort. */
const ZEIG_FRAGE = new RegExp(`${V}(?:zeige?|zeigst|zeigt)(?:\\s+(?:mir|uns|mal|bitte|doch|kurz|jetzt|du))*[\\s,:]+(?:${W})${E}`, "iu");
const ANREDE = "(?:(?:hallo|hey|hi|ok|okay|so|du|na|also|und|aber|bitte|sag\\s+mal|w[iy]l+(?:[iy]e?|ey)|josan)[\\s,!.:]+)*";
const FRAGE = new RegExp(`^${ANREDE}(?:(?:(?:auf|bis|seit|ab|in|an|bei|für|mit|von|zu|nach|um|aus)\\s+)?(?:${W})${E}|(?:gibt|gab|gibt's|gibts|ist|sind|war|waren|wird|werden|hat|haben|habe|hatte|hatten|kommt|kommen|fehlt|fehlen|läuft|laufen|steht|stehen|fährt|fahren|arbeitet|arbeiten|muss|müssen|darf|dürfen|braucht|brauchen|reicht|reichen|stimmt|passt|klappt)${E}|(?:sag|sage|erzähl|erzähle|erklär|erkläre|verrat|gib|gebe?)\\s+(?:mir|uns)${E}|(?:kannst|könntest)\\s+du\\s+(?:mir\\s+|uns\\s+)?(?:mal\\s+|bitte\\s+)?sagen|weißt\\s+du|ich\\s+(?:will|möchte|würde\\s+gern)\\s+wissen)`, "iu");

/** Fragt der Satz etwas ? (Er kann trotzdem einen Schirm verlangen : « Kannst du den Plan öffnen? ») */
export const istFrage = (satz) => { const s = String(satz == null ? "" : satz).trim(); return FRAGE.test(s) || ZEIG_FRAGE.test(s) || /\?\s*$/u.test(s); };
/** « Kannst du zu Nummer 1 ein Dossier anlegen? » : die höfliche Bitte öffnet das Dossier wie « Leg … an » (Z1 26.12). */
const DOSSIER_BITTE = /^(?:(?:hallo|wily|bitte)[\s,]+)*(?:kannste|(?:kannst|könntest|würdest|magst)\s+du|(?:können|könnten|würden)\s+sie)\s.*\bdossier\s+(?:\S+\s+){0,4}?(?:an|er|auf)?(?:legen|öffnen|machen|stellen)\s*[?.!]*$/iu;
/** Verlangt die Person einen Schirm ? */
export const willSchirm = (satz) => { const s = String(satz == null ? "" : satz).trim(); return !!s && (DOSSIER_BITTE.test(s) || AUF.test(s) || HIN.test(s) || (ZEIG.test(s) && !ZEIG_FRAGE.test(s))); };
/** Darf sich nach diesen Worten ein Schirm von selbst öffnen ? `gesagt` : die Sätze der Person, der eigene zuerst (der umgeschriebene Satz der App zählt nicht mit). */
export const schirmVonSelbst = (...gesagt) => { const l = gesagt.map((s) => String(s == null ? "" : s).trim()).filter(Boolean), eigen = l[0]; return !!eigen && !eigen.startsWith("⇢") && (willSchirm(eigen) || !istFrage(eigen)); };
/** « Hat Enno seinen Urlaub schon genehmigt bekommen » bekam die Karte « Antrag entscheiden ». Ein Satz, der so anfängt, fragt ; mit einem zweiten Teil (« …, dann … », « … : … ») liest ihn wie bisher der Auftrag. */
export const FRAGT_VORN = new RegExp(`^${ANREDE}(?!ist[\\s-]+zeit|haben\\s+(?:die|den|das)\\s+\\p{L}+\\s+(?:um|er|ab|ge)\\p{L}*t$)(?:hat|haben|hatte|hatten|ist|sind|war|waren|gibt\\s+es|gab\\s+es|wird|wurde|wurden)\\s+(?!(?:repariert|erledigt|fertig|krank|da)(?![\\p{L}])|-?zeit(?:en)?(?![\\p{L}])|(?:die|den)\\s+(?:maßnahme|mangel|abweichung|absperrung|schaden)\\s+\\S+[.!]?$)\\S+\\s+\\S+`, "iu"), ZWEI = /[:;]|,|\s(?:dann|sonst|und\s+(?:trag|setz|schick|mach|schreib|sag|erinner|frag|buch|nimm))(?![\p{L}])/iu;
export const fragtNur = (satz) => { const s = String(satz == null ? "" : satz).trim(); return (FRAGT_VORN.test(s) || fragtMitten(s)) && !ZWEI.test(s) && !willSchirm(s); };
