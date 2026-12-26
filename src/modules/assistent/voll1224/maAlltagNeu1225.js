// ============================================================
//  APP DES MITARBEITERS, NEUE LISTE (MA-3, 25.12.2026, 72 Sätze ohne Vorlage). PUR. Erster Blick von maReichB1225.js.
//  → null · Text des klaren Satzes
// ============================================================
import { euroGesagt } from "../../../lib/format.js"; const R = (x) => new RegExp(x, "iu"), WT = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag", STD = { sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 };
const gross = (t) => { const x = String(t).trim(); return x ? x[0].toUpperCase() + x.slice(1) : ""; };
export function maAlltag(s) {
  let m; const nimm = (x) => (m = R(x).exec(s)); if (/:\s/u.test(s)) return null;
  //  Später anfangen : eine Bitte geht als Bitte ans Büro, eine Uhrzeit bleibt auf der Karte
  if (nimm(`^(?:kann|könnte|darf|dürfte)\\s+ich\\s+(heute|morgen|übermorgen|am\\s+(?:${WT}))\\s+(?:vielleicht\\s+|bitte\\s+|mal\\s+)*((?:ein|zwei|eine|ne|halbe|eine\\s+halbe|ne\\s+halbe|\\d{1,2})\\s+(?:stunden?|minuten))\\s+(später|früher)\\s+(anfangen|kommen|gehen|aufhören|starten)$`)) return `Schreib der Disposition: Kann ich ${m[1]} ${m[2].replace(/^ne(?=\s)/iu, "eine").replace(/stunde/iu, "Stunde").replace(/minuten/iu, "Minuten")} ${m[3].toLowerCase()} ${m[4].toLowerCase()}?`;
  if (nimm(`^(?:ich\\s+)?(?:schaff\\p{L}*|pack\\p{L}*)(?:\\s+es)?\\s+(heute|morgen|übermorgen|am\\s+(?:${WT}))\\s+erst\\s+(?:auf|um|gegen|bis)\\s+(\\d{1,2}|sechs|sieben|acht|neun|zehn|elf|zwölf)(?:[:.](\\d\\d))?(?:\\s*uhr)?$`)) return `Ich komme ${m[1].toLowerCase()} später, um ${STD[m[2].toLowerCase()] || Number(m[2])}${m[3] ? `:${m[3]}` : ""} Uhr`;
  if (nimm("^(?:ich\\s+)?(?:fang\\p{L}*|leg\\p{L}*|start\\p{L}*)\\s+(?:ich\\s+)?(?:jetzt|grad|gerade|nun)\\s+(?:an|los)(?:\\s+zu\\s+arbeiten|\\s+mit\\s+der\\s+arbeit)?$")) return "Ich bin vor Ort";
  //  Frei mit Grund : der Grund steht auf dem Antrag
  if (nimm(`^(?:ich\\s+)?(?:brauch\\p{L}*|bräucht\\p{L}*|möcht\\p{L}*|will|hätt\\p{L}*)\\s+(?:gern\\p{L}*\\s+|bitte\\s+)*(?:frei|urlaub)\\s+(heute|morgen|übermorgen|am\\s+(?:${WT}|\\d{1,2}\\.\\s*(?:\\d{1,2}\\.?)?))\\s*,?\\s+(?:wegen|für|weil)\\s+(\\S.{2,60})$`) || nimm(`^(?:ich\\s+)?(?:brauch\\p{L}*|bräucht\\p{L}*|möcht\\p{L}*|will|hätt\\p{L}*)\\s+(heute|morgen|übermorgen|am\\s+(?:${WT}|\\d{1,2}\\.\\s*(?:\\d{1,2}\\.?)?))\\s+(?:gern\\p{L}*\\s+|bitte\\s+)*(?:frei|urlaub)\\s*,?\\s+(?:wegen|für|weil)\\s+(\\S.{2,60})$`)) return `Ich möchte Urlaub ${m[1]}: ${gross(m[2].replace(/^(?:meine[mnrs]?|dem|der|des|eine[mnrs]?|einem)\s+/iu, ""))}`;
  if (nimm("^wann\\s+(?:krieg|bekomm|hör|erfahr)\\p{L}*\\s+ich\\s+(?:endlich\\s+|mal\\s+)*(?:bescheid|antwort|was|etwas)\\s+(?:wegen|zu|von)\\s+(?:de[mr]\\s+|meine[mnrs]?\\s+)?urlaub\\p{L}*$")) return "Ist mein Urlaub genehmigt?";
  //  Geld : vor dem Fest, und was einer ausgelegt hat
  if (nimm("^(?:kann|könnt\\p{L}*|darf)\\s+ich\\s+(?:bitte\\s+|schon\\s+|mal\\s+|vielleicht\\s+)*(\\d{2,4})\\s*(?:euro|€)\\s+(?:haben|bekommen|kriegen|vorab|im\\s+voraus)\\b.*$")) return `Ich brauche einen Vorschuss von ${euroGesagt(m[1])}`;
  if (!R("\\b(?:tank|diesel|benzin|super)\\p{L}*|\\bliter\\b").test(s) && nimm("^(?:ich\\s+)?(?:hab|habe)\\s+(?:heute\\s+|gestern\\s+)?(?:(?:ein|das|den|die|eine|nen|ne)\\s+)?((?:park|maut|bahn|zug|bus|park-?haus)[\\p{L}-]*(?:ticket|schein|gebühr|karte)?|werkzeug|material|schrauben|hotel)\\s+(?:selbst\\s+|selber\\s+)?(?:bezahlt|ausgelegt|gekauft)\\s*,?\\s*(?:für\\s+)?(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*(?:euro|€)$")) return `Mein Anliegen: Ich habe ${gross(m[1])} selbst bezahlt, ${euroGesagt(m[2])}`;
  //  Auf der Baustelle fehlt jemand ; ein Kurs ist geschafft
  if (nimm("^(?:es\\s+|uns\\s+|hier\\s+)?fehl(?:t|en)\\s+(?:uns\\s+|hier\\s+|noch\\s+)*((?:ein|eine|der|die|zwei|\\d)\\s+(?:sicherungsposten|sipo|sakra|sicherungsaufsicht|bediener|posten|büp))$")) return `Problem auf der Baustelle: Es ${/^(?:zwei|\d)/iu.test(m[1]) ? "fehlen" : "fehlt"} ${m[1]}`;
  if (nimm("^(?:ich\\s+)?(?:hab|habe)\\s+(?:heute\\s+|gestern\\s+|endlich\\s+)?((?:den|die|das|meinen|meine)\\s+[\\p{L}\\s-]{2,40}?(?:kurs|prüfung|lehrgang|schulung|schein|führerschein))\\s+(?:bestanden|geschafft|gemacht|fertig)$") && !/krank/iu.test(m[1])) return `Mein Anliegen: Ich habe ${m[1]} bestanden`;
  return null;
}
