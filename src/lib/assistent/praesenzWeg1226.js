// K7 · 26.12.2026 — der Weg zur Präsenz-Kontrolle (plan-f49, leser/praesenz1226.js) : was der Schirm « Durchführung » zeigt, sagt Wily denen, die ihn haben. Dieselbe Form wie WEGE in alltagWeg1226.js. PUR.
const SCHIRM = ["einsatzleiter", "teamleiter", "lohn", "chefin", "master", "qm"], LEITUNG = ["einsatzleiter", "teamleiter"], MIT_QM = ["chefin", "master", "qm"];
const w = (muster) => new RegExp(` (?:${muster})(?= )`, "u"), alles = (...m) => (s) => m.every((x) => (typeof x === "function" ? x(s) : x.test(s)));
const nach = (marke, rollen = SCHIRM) => (s, o) => (rollen.includes(o.drole) ? `plan-f49 ${marke} ${s.trim()}` : "");
const KONTROLLE = w("(?:qualitäts|baustellen|präsenz)? ?kontrollen?|(?:nach)?kontrolliert"), ANDERE = /führerschein|fahrzeug|(?:^|\s)(?:autos?|bus|zoll|polizei|bahn)(?=\s)|\p{L}*fahrt|tüv|quittung|beleg|ausweis|zugang|alkohol|lohn|stunden|wirksam|unterkunft|zimmer/u;

const PERSON = (s, o) => (o.personen || []).some((n) => { const T = String(n).toLowerCase().split(/\s+/u); return T.some((x) => x.length > 2 && s.includes(` ${x} `) && !(o.orte || []).some((y) => String(y).toLowerCase().startsWith(x))); });
const VORBEI = w("gestern|vorgestern|(?:am )?\\d{1,2}\\.\\d{1,2}(?:\\.\\d{0,4})?|letzte[nr]?|vorige[nr]?|vergangene[nr]?|diese[nr]? (?:woche|monat)|(?:am )?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)"), ABW = w("abweichung\\p{L}*|mängel|mangel|beanstandung\\p{L}*");
const qm = (marke) => (s) => `qm-f23 ${marke} ${s.trim()}`;

export const PRAESENZ_WEGE = [
  // 26.12., 60 Sätze : was der Schirm Abweichungen in seinen Spalten zeigt
  [qm("#ohnemassnahme"), alles(ABW, w("ohne (?:\\p{L}+ )?maßnahmen?|keine maßnahmen?")), null],
  [qm("#ohnefrist"), alles(w("abweichung\\p{L}*|mängel|mangel|maßnahmen?"), w("keine frist|ohne frist|ohne termin")), null],
  [qm("#faellig"), alles(w("maßnahmen?"), w("fällig\\p{L}*")), /überfällig|über fällig/u],
  [qm("#ursache"), alles(w("ursachen?"), w("häufig\\p{L}*|meisten|öftesten|oft")), /krank|kosten|unfall|ausfall|schaden|schäden/u],
  [qm("#massnahme"), alles(w("was"), w("gegen|wegen"), w("getan|unternommen|gemacht|veranlasst"), w("abweichung\\p{L}*|mangel|mängel|fehlende\\p{L}*|unvollständige\\p{L}*|absperrung\\p{L}*|verstoß")), /krank|rechnung|lohn|auto|wagen/u],
  ["qm-f12", alles(w("wer"), ABW, w("kümmert|zuständig|verantwortlich|bearbeitet|erledigt")), /(?:^|\s)(?:hat|wurde)(?=\s)/u],
  [qm("#neu"), alles(ABW, w("aufgenommen|erfasst|eingetragen"), VORBEI), /wie viele|wieviele|(?:^|\s)wer(?=\s)|plan|leistungsnach/u],
  [(s, o) => (LEITUNG.includes(o.drole) ? `pers-f40 ${s.trim()}` : ""), alles(w("wer|ist|sind|welche"), w("schulung(?:en)?|lehrgang|fortbildung")), /brauch|fehl|ohne|nicht|kein|gültig|läuft|laufen|kost|abgelaufen|war(?=\s)|waren|soll\p{L}* (?:mir|uns)|sag\p{L}*|frag\p{L}* |schreib/u],
  [(s) => { const m = / gültige[nrs]? (.+?)(?= schulung| schein| nachweis| lehrgang| kurs| $)/u.exec(s); return m ? `pers-f12 ${m[1]}` : ""; }, alles(w("wie viele?|wieviele?"), w("leute|personen|mitarbeiter|haben"), w("gültige[nrs]?")), /vertrag|untersuch|fahrzeug|auto|ausweis|führerschein/u],
  ["plan-f8", alles(w("wie viele?|wieviele?"), w("leute|personen|mitarbeiter|mann|kollegen"), w("gefehlt|fehlten"), VORBEI), /schein|nachweis|unterlagen/u],
  // und was die Präsenz-Kontrolle in ihren Zeilen zeigt
  [nach("#nichtdurch"), alles(w("schicht\\p{L}*|einsätze|einsatz"), w("nicht (?:durchgeführt|stattgefunden|gelaufen)")), /fest|warum/u],
  [nach("#konstat"), alles(w("schicht\\p{L}*|einsätze|einsatz"), w("gelaufen|stattgefunden|durchgeführt"), w("nicht fest|unklar|offen|noch nicht")), /projekt|rechnung/u],
  [nach("#abweichung"), alles(w("sakra|aufsicht\\p{L}*"), w("abweichung\\p{L}*"), w("gemeldet|meldet")), null],
  [nach("#stand"), alles(w("was|welche schichten"), w("sakra"), w("gemeldet")), /nicht|abweich|(?:^|\s)wer(?=\s)/u],
  [nach("#ersatz"), alles(w("wer|wen"), w("ersatz|eingesprungen|vertreten"), w("war|waren|ist|sind|hat|wurde"), VORBEI), /kann|könnte|fahr|material|auto|(?:^|\s)bus(?=\s)|brauch|frei/u],
  [nach("#anders"), alles(w("ist zeit(?:en)?|arbeitszeit(?:en)?|zeiten"), w("plan|geplant\\p{L}*"), w("stimm\\p{L}*|abweich\\p{L}*|weich\\p{L}*|passt|passen|überein")), /ruhe|lohn|rechnung|bevor|warum|erklär|entscheid/u],
  [nach("#kuerzer"), alles(w("wer|jemand"), w("früher|eher"), w("aufgehört"), w("geplant|(?:im|laut) plan")), null],
  [(s, o) => (PERSON(s, o) ? nach("#person")(s, o) : ""), alles(w("wie lange?"), w("war|gearbeitet|geblieben"), VORBEI), /krank|urlaub|schon|firma|bei uns|unterkunft|zimmer|unterwegs/u],
  [(s, o) => (PERSON(s, o) ? nach("#person")(s, o) : ""), alles((s) => /^ (?:war|waren|ist|hat) /u.test(s), w("(?:auf|bei|in) (?:der|seiner|ihrer) (?:baustelle|schicht)|anwesend|erschienen|da|dort"), VORBEI), /krank|urlaub|wann|letzte|unterkunft|haus|spät|schulung|büro/u],
  [nach("#kontrolle"), alles(w("präsenz\\p{L}*|anwesenheiten"), w("prüfen|bestätigen|abschließen|kontrollieren")), /wer |wie viele|gestern abgeschlossen/u],
  [nach("#nichtda"), alles(w("wer"), w("nicht (?:auf|bei|in|zur|auf der|zu) ?(?:der |seiner )?(?:schicht|arbeit)"), VORBEI), /krank|urlaub|büro/u],
  [(s, o) => (LEITUNG.includes(o.drole) || w("schicht\\p{L}*|präsenz\\p{L}*|durchführung").test(s) ? nach("#klaerung")(s, o) : ""), alles(w("klärung(?:en)?")), /lohn|abrechn|leistungsnach|rechnung|(?:^|\s)ln(?=\s)/u],
  [nach("#kuerzer", LEITUNG), alles(w("kürzer|weniger (?:stunden|zeit)"), w("geplant\\p{L}*|(?:im|laut|nach) plan"), w("gearbeitet|geschafft|gemacht|geblieben|da")), /kunde|budget/u],
  [nach("#laenger", LEITUNG), alles(w("länger|mehr (?:stunden|zeit)"), w("geplant\\p{L}*|(?:im|laut|nach) plan"), w("gearbeitet|geschafft|gemacht|geblieben|da")), /kunde|budget/u],
  [nach("#nichtda"), alles(w("wer|welche leute|alle"), w("(?:nicht|nich|ned|net) (?:\\p{L}+ )?(?:erschienen|aufgetaucht|angetreten|gekommen)")), /(?:^|\s)wer (?:kann|könnt\p{L}*|springt) |ersatz|krank|urlaub|büro|fahr|schulung|gruppe|(?:^|\s)morgen(?=\s)/u],
  [nach("#da"), alles(w("wer|wie viele?|welche leute"), w("anwesend|erschienen")), /nicht|kein|spät|schulung|audit|unterweis|büro|(?:^|\s)morgen(?=\s)/u],
  [nach("#ungemeldet"), alles(w("schicht\\p{L}*|baustellen?"), w("(?:nicht|nich|ned|net) gemeldet|ungemeldet")), /krank|vor ort|(?:^|\s)wer(?=\s)/u],
  [nach("#abweichung"), alles(w("abweichung\\p{L}*|unterschied\\p{L}*|weicht|weichen"), w("plan|planung|geplant\\p{L}*"), w("durchführung|durchgeführt\\p{L}*|wirklich\\p{L}*|tatsächlich\\p{L}*|realität|schicht\\p{L}*|präsenz")), /rechnung|kosten|budget|umsatz/u],
  [nach("#kontrolle"), alles(w("schicht\\p{L}*"), w("(?:nicht|nich|ned|net) abgeschlossen")), null],
  [nach("#abgeschlossen"), alles(w("schicht\\p{L}*|präsenz ?kontrollen?"), w("abgeschlossen\\p{L}*")), /nicht|kein|monat|projekt|auftrag/u],
  [nach("#konstat"), alles(w("durchführung\\p{L}*"), w("fehl\\p{L}*|offen\\p{L}*|nicht|festgestellt|mit|steht|stand|welche|fertig|komplett|vollständig")), /abweich|kontroll|lohn|audit/u],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? `qm-f15 #gemacht ${s.trim()}` : nach("#kontrolle #letzte")(s, o)), alles(KONTROLLE, w("wann|letzte\\p{L}*|zuletzt"), w("letzte\\p{L}*|zuletzt")), ANDERE],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? "" : nach("#kontrolle #gemacht")(s, o)), alles(KONTROLLE, w("wie viele?|wieviele?|anzahl|wie oft|welche|wo"), w("gemacht|durch ?geführt|gelaufen|hatten|gab|gabs|erledigt|geschafft|gearbeitet|bestätigt|fertig")), /(?:^|\s)(?:nicht|nie|kein\p{L}*|ohne|schlecht\p{L}*)(?=\s)|fehl|führerschein|fahrzeug|(?:^|\s)(?:autos?|bus|zoll|polizei|bahn)(?=\s)|tüv|beleg|ausweis|alkohol|lohn|stunden|wirksam/u],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? "" : nach("#kontrolle")(s, o)), alles(KONTROLLE, w("fehl\\p{L}*|nicht|nie|kein\\p{L}*|ohne|offen\\p{L}*")), ANDERE],
  [nach("#stand"), alles(w("präsenz ?(?:kontrolle)?"), w("wie|was|steht|stand|zeig\\p{L}*")), ANDERE],
];
