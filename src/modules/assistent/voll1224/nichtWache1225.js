// ============================================================
//  JOSAN · « NICHT » ARRÊTE TOUTES LES CARTES (A1, 25.12.2026, lot de COORD) : clé `josan:zwilling_eins_1223`.
//  Dans le Plan, « Nimm Alba nicht raus » préparait le retrait. La même faute guettait chaque famille (Urlaub, Krank, Fahrzeug, Unterkunft …) :
//  un lecteur reconnaît le verbe et la personne et ne voit pas le « nicht ». Ici une seule garde, devant toutes les cartes (kartenWache.js#gewacht).
//  PUR. Le « nicht » d'un message, d'une raison ou d'une subordonnée ne compte pas ; « nicht genehmigen » reste un refus.
// ============================================================
const txt = (x) => String(x == null ? "" : x).trim();
const W = "(?![\\p{L}])", NICHT = `(?:nicht|nich|net|ned|nedd|nit|niet|niemals|nie|auf\\s+keinen\\s+fall)${W}`, KEIN = `(?:kein(?:e|en|em|er|s)?|koa|koin\\p{L}*)${W}`;
const VOR = "(?:(?:bitte|nein|nee|halt|stopp?|also|ach|oh|doch|lieber|bloß|bloss|ja|jetzt|dann|und),?\\s+)*";
const TUN = "nimm|nemm|nehm|hol|setz|plan|trag|teil|streich|stornier|cancel|lösch|entfern|verschieb|verleg|versetz|schieb|tausch|ersetz|kopier|mach|leg|schick|send|versend|verschick|pack|änder|gib|gebt|füll|besetz|verlänger|verkürz|sag|schreib|meld|buch|reservier|bestell|genehmig|bestätig|lehn|zahl|überweis|kündig|sperr|entsperr|erinner|informier|benachrichtig|frag|ruf|weis|ordne|erstell|erfass|schließ|schliess|öffne|beantrag|reich|zieh|rechne|korrigier|markier|lad|druck|exportier|übernimm|akzeptier|vergib|vermerk|notier|bring|fordere?|mahn|starte?|beend|stell|kürz|erhöh|archivier|veröffentlich|teil|quartier|weck|speicher|gutschreib|schreibt|ernenn";
const BEFEHL = new RegExp(`^${VOR}(?:${TUN})\\p{L}{0,4}\\s`, "iu"), HAT_NICHT = new RegExp(`(?:^|\\s)${NICHT}`, "iu"), HAT_KEIN = new RegExp(`(?:^|\\s)${KEIN}`, "iu");
const GRUNDFORM = new RegExp(`(?:^|\\s)(?:${NICHT}|${KEIN})\\s+(?:\\p{L}+\\s+){0,4}?\\p{L}*(?:tragen|nehmen|planen|buchen|melden|sagen|schicken|senden|löschen|streichen|stornieren|genehmigen|bestätigen|ablehnen|zahlen|überweisen|kündigen|sperren|anlegen|erstellen|ändern|bestellen|reservieren|verschieben|verlegen|versetzen|tauschen|ersetzen|freigeben|abschließen|schließen|informieren|erinnern|schreiben|machen|geben|weisen|beantragen|korrigieren|abziehen|erfassen|ziehen|bringen|holen)$`, "iu");
const NACHSATZ = new RegExp(`,\\s*(?:nein\\s+)?(?:doch|lieber|besser|bloß|bloss|ach)\\s+(?:lieber\\s+)?${NICHT}(?:\\s+mehr)?$|\\s(?:doch|lieber|besser|bloß|bloss)\\s+${NICHT}$`, "iu");
const ICH_NICHT = new RegExp(`^(?:ich|wir)\\s+(?:will|wollen|möchten?|brauch\\p{L}*|nehm\\p{L}*|beantrag\\p{L}*)\\s(?:.*\\s)?${KEIN}\\s+(?:urlaub|vorschuss|zimmer|unterkunft|auto|bus|fahrzeug|ersatz|material|bescheinigung|termin)`, "iu");
/** Was nach « nicht » keine Absage ist : eine Eigenschaft (« als nicht bezahlt », « die nicht bestätigten Schichten »), eine Grenze (« nicht vor 7 Uhr », « nicht nur »). */
const EIGENSCHAFT = new RegExp(`(?:als|auf|unter)\\s+${NICHT}|${NICHT}\\s+(?:nur|vergessen|(?:mehr|später|früher|länger|weniger)\\s+als|(?:vor|nach|über|unter)\\s+(?:\\d|\\p{L}+\\s+uhr))|(?:noch|gar)\\s+${NICHT}\\s+\\p{L}+t(?:\\s+(?:hat|haben|ist|sind))?$|(?:^|\\s)vergiss|${KEIN}\\s+(?:pause|mittag\\p{L}*|zuschl\\p{L}*|verletz\\p{L}*|schaden|antwort|problem\\p{L}*)`, "iu"), BEIWORT = /\snicht\s+\p{Ll}+(?:te|ene|bare|ige)[nrms]?\s+\p{Lu}/u;
/** « Sag Alba sie soll nicht kommen », « Notier der Bus springt nicht an », « Erfasse eine Abweichung Schranke schließt nicht » : das « nicht » gehört zur Sache. */
const FINIT = new RegExp(`\\s(?:kommt|kommen|ist|sind|war|hat|haben|geht|gehen|funktionier\\p{L}*|läuft|springt|soll\\p{L}*|muss|müssen|kann|können|will|darf|dürfen|brauch\\p{L}*|stimmt|passt|fällt|arbeitet|schließt|fehlt)\\s(?:.*\\s)?(?:${NICHT}|${KEIN})`, "iu"), MANGEL = /^\p{L}+\s+(?:bitte\s+)?(?:eine?[nrms]?|neue[nrms]?)\s+(?:\p{L}+\s+)?(?:mangel|abweichung|problem|schaden|vorfall|notiz|befund)(?!\p{L})/iu;
const SAGT = /^(?:sag|schreib|teil|richt)\p{L}*\s/iu, SAGT_NICHTS = new RegExp(`${NICHT}(?:\\s+(?:mehr|bescheid|an|ab|mit|zurück))*$|${KEIN}\\s+(?:\\p{L}+\\s+)?(?:bescheid|nachricht|mail|sms|info|mahnung|rechnung)`, "iu");
/** Der Teil, der befiehlt : ohne Text einer Nachricht, ohne Nebensatz, ohne Grund. */
const kopf = (s) => s.replace(/[\s.!]+$/u, "").split(/:\s|;\s|\s(?:dass|weil|denn|wenn|falls|damit|obwohl|ob|wegen)\s|\sda\s(?=(?:steht|stehen|ist|sind|war|waren|fehlt|fehlen)\s)|,\s+/iu)[0].trim();
const ENDET = /ablehn|abgelehnt|lösch|beend|aufheb|absag|storn|entfern|abschalt|austrag|sperr|kündig|zurückzieh|zurücknehm|aus dem plan|nicht/iu, SAGT_ENDE = /\b(?:lösch|streich|storn|cancel|entfern|beend|kündig|sperr|lehn)|\babsag|\bsag\S*\s.*\bab\b|\b(?:nimm|nemm|hol|nehm)\S*\s.*\b(?:raus|weg|zurück|heraus|aus)\b|ablehn|rausnehm|aufheb|austrag/iu;
const inhalt = (s) => (s.toLowerCase().match(/[\p{L}\d.]{4,}/gu) || []).filter((w) => !/^(?:nicht|sondern|bitte|einen?|eine|heute|dann|auch|nach|vom)$/u.test(w));

/** Ist dieser Satz ein Auftrag, etwas NICHT zu tun ? */
export function sagtNicht(satz) {
  const s = txt(satz); if (!s || /\?\s*$/u.test(s) || /^\s*⇢/u.test(s)) return false; if (NACHSATZ.test(s.replace(/[\s.!]+$/u, ""))) return !/^(?:ich|wir|er|sie|es|der|die|das)\s/iu.test(s) || /,/u.test(s);
  const k = kopf(s.replace(/((?:befund|mangel)\s+)\p{Lu}\p{L}*\s+nicht\s+(?:ge\p{L}+(?:t|en)|\p{L}+iert)(?!\p{L})/giu, "$1").replace(new RegExp(`^${VOR}(?=${TUN})`, "iu"), "")); if (EIGENSCHAFT.test(k) || BEIWORT.test(k) || FINIT.test(k) && !ICH_NICHT.test(k) || (MANGEL.test(k) && !HAT_KEIN.test(k))) return false; const nein = HAT_NICHT.test(k) || HAT_KEIN.test(k);
  return nein && (BEFEHL.test(`${k} `) ? !SAGT.test(k) || SAGT_NICHTS.test(k) : GRUNDFORM.test(k) || ICH_NICHT.test(k));
}
/** Passt die Karte zu einem « nicht » ? → `null` (ja, oder kein « nicht ») oder `{ kopf, mehr }`. `text` : was die Karte sagt (kartenText). */
/** In der App der Mitarbeiter ist « Gib mir keine Nachtschicht mehr » ein Wunsch ans Büro : die Nachricht bleibt. */
const WEITER = /Soll ich (?:es weitergeben|\p{L}+ [^?]*fragen)\?/u;   // « Das macht die Geschäftsführung. Soll ich es weitergeben? » : auch das wäre der Auftrag ohne sein « nicht »
const WUNSCH = /nachricht|anliegen|wunsch|problem|frage|büro|meld/iu;
export function nichtLuecke(saetze, b, text, { kontext = null } = {}) {
  if (!b || (b.antwort && !WEITER.test(JSON.stringify(b.antwort.saetze || []))) || (!(kontext && kontext.drole) && WUNSCH.test(`${txt(b.titel)} ${txt(b.auftrag && b.auftrag.id)}`))) return null; const s = [saetze].flat().map(txt).filter(Boolean).find(sagtNicht); if (!s) return null; const da = new Set(txt(text).toLowerCase().match(/[\p{L}\d.]{4,}/gu) || []), titel = txt(b.titel);
  const so = /\bsondern\b/iu.exec(s); if (so) { const an = new RegExp(NICHT, "iu").exec(s), weg = inhalt(s.slice(an ? an.index : 0, so.index)), hin = inhalt(s.slice(so.index + 7)); if (hin.length && hin.some((w) => da.has(w)) && !weg.some((w) => !hin.includes(w) && da.has(w))) return null; return { kopf: "Das „nicht … sondern“ habe ich nicht sicher verstanden. Es ist nichts passiert", mehr: ["Sag mir bitte nur, was gelten soll."] }; }
  if (!SAGT_ENDE.test(s) && (ENDET.test(`${titel} ${txt(b.auftrag && b.auftrag.titel)}`) || [saetze].flat().map(txt).some((x) => x && !sagtNicht(x) && SAGT_ENDE.test(x)))) return null;   // « Genehmige den Urlaub nicht » : ablehnen ; « erinnere mich nicht mehr » : die Erinnerung löschen
  if (b.zusammen) return { kopf: "In deinem Satz steht ein „nicht“, darum mache ich noch nichts", mehr: ["Sag mir bitte jeden Auftrag einzeln."] };
  return { kopf: "Gut, das mache ich nicht", mehr: [titel ? `„${titel}“ habe ich nicht ausgeführt. Es ist nichts passiert.` : "Es ist nichts passiert."] };
}
