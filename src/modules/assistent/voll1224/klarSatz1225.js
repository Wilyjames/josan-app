// ============================================================
//  KLARER SATZ (S2, 25.12.2026) : jeder Auftrag des Katalogs, so gesagt, wie man ihn im Büro sagt, kommt bei seiner Karte an.
//  « Buch die Lieferung der Absperrbake », « Lösch … », « Leg … in den Papierkorb », « Trag ein, dass Bruno für den 28. zugesagt hat » : der Satz wird zu dem, den die Karte lesen kann.
//  Nichts wird erfunden : jedes Wort kommt aus dem gesagten Satz. Tür, Recht und « Ja » bleiben die der Karte.
//  Zeile : [ Muster, neuer Satz oder Funktion, Profile oder null ].
// ============================================================
import { mundRessourcen } from "./mundRessourcen1225.js";
const X = (s) => new RegExp(`^(?:bitte\\s+)?${s}$`, "iu"), O = "(?:\\s+ein)?", PSA = "schutzausrüstung|psa|arbeitskleidung|warnweste\\p{L}*|helm\\p{L}*|sicherheitsschuh\\p{L}*";
const WERT = "(auf\\s+dringend|auf\\s+hoch|auf\\s+normal|auf\\s+niedrig)";
const TAFEL = [
  // Plan
  [X("(?:trag|vermerk|notier)\\p{L}*\\s+(?:ein|dazu)?\\s*,?\\s*dass\\s+(.+?)\\s+(für\\s.+|am\\s.+|heute|morgen|übermorgen)\\s+(zugesagt|bestätigt)\\s+hat"), "$1 hat $2 $3"],
  [X("frag\\p{L}*\\s+(?:bitte\\s+)?alle,?\\s+die\\s+(.*?)\\s*frei\\s+(?:sind|haben),?\\s+(?:für|nach|in)\\s+(.+)"), "Frag alle, wer $1 in $2 arbeiten kann"],
  [X("plan\\p{L}*\\s+(.+?)\\s+(am\\s+\\S+|heute|morgen|übermorgen)\\s+(von\\s+\\S+\\s+bis\\s+\\S+\\s+uhr)\\s+mit\\s+eine[rm]\\s+(\\p{L}+)"), "Leg in $1 $2 $3 einen Posten $4 an"],
  [X("(.+?)\\s+kann\\s+(am\\s+\\S+|heute|morgen|übermorgen)\\s+nicht,?\\s+(?:und\\s+|dafür\\s+)?(\\p{Lu}.+?)\\s+springt(?:\\s+(?:für\\s+.+|dafür))?\\s+ein"), "Ersetze $1 $2 durch $3"],
  // Verwaltung
  [X("(?:leg|erstell|erfass)\\p{L}*\\s+(?:den|einen)\\s+(psa-?artikel|artikel)\\s+([^:]+?)\\s+(?:neu\\s+)?an(,\\s+.+)?"), (_, a, n, m) => `Leg den ${a} an: ${n}${m || ""}`, ["verwaltung"]],
  [X("(?:setz|heb)\\p{L}*\\s+den\\s+(?:urlaubsverfall|verfall\\s+vom\\s+urlaub)\\s+(?:von|bei|für)\\s+(.+?)\\s+(?:aus|auf)(:\\s+.+)?"), (_, p, g) => `Heb den Urlaubsverfall von ${p} auf${g || ""}`],
  [X("(?:leg|wirf|werf|pack|schmeiß|tu|verschieb)\\p{L}*\\s+(.+?)\\s+in\\s+den\\s+papierkorb(:\\s+.+)?"), (_, w, g) => `Lösch ${w}${g || ""}`],
  [X("(?:bestell|order)\\p{L}*\\s+(\\d+\\s+(?:warnwest|west|warnjack|jack|helm|handschuh|sicherheitsschuh|schuh|stiefel|brill|hos|regenhos)\\p{L}*)(\\s+für\\s+.+?)?(?:\\s+nach)?"), (_, w, f) => `Bestell Schutzausrüstung${f || ""}: ${w}`, ["verwaltung", "chefin", "master"]],
  // Material
  [X("(?:leg|erstell|erfass)\\p{L}*\\s+(?:den|einen|das)\\s+(?:neuen\\s+)?(?:material)?artikel\\s+([^:,]+?)\\s+(?:neu\\s+)?an(?:,?\\s+(?:mit\\s+)?bestand\\s+(\\d+))?"), (_, n, b) => `Leg einen neuen Artikel an: ${n}${b ? `, ${b} Stück` : ""}`, ["material"]],
  [X(`(?:buch|trag|erfass)\\p{L}*\\s+(?:die\\s+)?lieferung(?::|\\s+(?:der|des|vom|von|mit|für))\\s+(.+?)${O}`), "$1 ist geliefert", ["material", "chefin", "master"]],
  [X(`(?:buch|trag|erfass)\\p{L}*\\s+(.+?)\\s+als\\s+(?:verlust|verloren)${O}`), "$1 verloren"],
  [X("(korrigier|änder)\\p{L}*\\s+die\\s+ausgabe\\s+(.+?):\\s+(.+)"), "$1 die Ausgabe $2 $3"],
  [X("(?:buch|trag|erfass)\\p{L}*\\s+(?:die\\s+)?rückgabe\\s+(?:von|vom)\\s+(.+?)\\s+ein"), "Buch von $1 die Rückgabe"],
  [X(`(?:trag|meld|markier|erfass)\\p{L}*\\s+(\\d.+?|den\\s.+?|die\\s.+?|das\\s.+?)\\s+als\\s+(defekt|kaputt|gestohlen|verschwunden)${O}`), "$1 ist $2", ["material"]],
  [X("(?:erledig|schließ|hak)\\p{L}*\\s+die\\s+meldung(?::|,|\\s+zum)?\\s+(.*material.*?)(?:\\s+ab)?"), "Bearbeite die Meldung $1", ["material", "chefin", "master"]],
  // Fuhrpark, Kraftstoff
  [X("(?:der|die|das)\\s+(.+?)\\s+steht\\s+(?:jetzt\\s+)?(?:bei|auf)\\s+(\\d[\\d.\\s]*)\\s*(?:km|kilometern?)"), "Kilometerstand $1: $2 km"],
  [X("(\\p{Lu}\\S+\\s.+?|\\p{Lu}\\S+)\\s+hat\\s+(.*?)\\s*für\\s+(\\d\\S*)\\s*(?:€|euro)\\s+getankt"), "Neuer Tankbeleg für $1 $2: $3 Euro", ["kraftstoff"]],
  [X("(?:trag|erfass)\\p{L}*\\s+(?:die|eine)\\s+versicherung\\s+(?:für|von|vom)\\s+(.+?)\\s+ein:\\s+(.+)"), "Trag für $1 die Versicherung ein, $2"],
  [X("(?:leg|reich)\\p{L}*\\s+die\\s+reparatur\\s+(?:von|vom|für)\\s+(.+?)\\s+(?:zur\\s+freigabe\\s+)?vor:\\s+(.+)"), "Leg die Reparatur von $1 für $2 zur Freigabe vor"],
  [X("(?:trag|erfass|meld|notier)\\p{L}*\\s+(?:einen|den)\\s+(?:neuen\\s+)?schaden\\s+(?:an|am|bei|beim|von|vom)\\s+(?:dem\\s+)?([^:]+?)(?:\\s+ein)?:\\s+(.+)"), "Panne am $1: $2", ["fuhrpark", "chefin", "master"]],
  [X("(?:trag|erfass|notier)\\p{L}*\\s+(?:bei|beim|für)\\s+(.+?)\\s+(?:einen|eine|die|den)\\s+(ölwechsel|inspektion|neue\\s+batterie|neue\\s+bremsen|winterreifen|sommerreifen)(\\s+(?:am|vom)\\s+\\S+|\\s+heute|\\s+gestern)?\\s+ein"), (_, w, a, d) => `${w}: ${a[0].toUpperCase()}${a.slice(1)}${d || ""} gemacht`, ["fuhrpark", "chefin", "master"]],
  [X("(?:notiz|vermerk)\\s+(?:am|an|zum|beim)\\s+(?:dem\\s+)?([^:]+):\\s+(.+)"), "Schreib bei $1 die Notiz: $2", ["fuhrpark", "chefin", "master"]],
  // Unterkunft, Fahrten
  [X("((?:haus|pension|wohnung|hotel|unterkunft)\\s+.+?)\\s+hat\\s+(?:jetzt|nun|ab\\s+jetzt)\\s+(\\d+)\\s+(?:betten|plätze|schlafplätze)"), "Setz die Bettenzahl von $1 auf $2"],
  [X("klär\\p{L}*\\s+die\\s+(miete|mietzahlung|zahlung)\\s+(.+?):\\s+(.+)"), "Die $1 $2 ist in Klärung: $3"],
  [X("wer\\s+kann\\s+(.+?)\\s+(am\\s+\\S+|heute|morgen)\\s+(nach\\s+.+?)\\s+mitnehmen"), "Such jemanden, der $1 $2 $3 mitnimmt"],
  [X("(schreib|schick|sag)\\p{L}*\\s+den\\s+bewohnern\\s+vom\\s+haus\\s+(.+?):\\s+(.+)"), "$1 den Bewohnern von Haus $2: $3"],
  [X("die\\s+(?:fahrt|abfahrt)\\s+nach\\s+(.+?)\\s+verspätet\\s+sich\\s+(.*?)\\s*um\\s+(\\d+)\\s+minuten"), "Das Auto nach $1 kommt $2 $3 Minuten später"],
  [X("(?:nimm|nehm)\\p{L}*\\s+für\\s+die\\s+fahrt\\s+nach\\s+(.+?)\\s+(am\\s+\\S+|heute|morgen)\\s+(den|das|die)\\s+(.+)"), "Die Fahrt nach $1 $2 bekommt $3 $4", ["fahrgemeinschaft"]],
  [X("teil\\p{L}*\\s+den\\s+(?:mitfahrern|fahrern|leuten)\\s+nach\\s+(.+?)\\s+die\\s+abfahrt\\s*(.*?)\\s+mit"), "Sag allen Mitfahrern nach $1 $2, wann sie abgeholt werden"],
  // Projekte, Baustellen
  [X("die\\s+adresse\\s+(?:der\\s+baustelle|von|vom)\\s+(.+?)\\s+(?:ist|lautet|heißt)\\s+(?:jetzt\\s+)?(.+\\d.*)"), "Ändere die Adresse der Baustelle $1 auf $2"],
  [X("(?:trag|leg|setz)\\p{L}*\\s+(?:bei|beim|zum|im)\\s+projekt\\s+(\\S+)\\s+die\\s+baustelle\\s+(.+?)\\s+(?:ein|dazu|an)"), "Ordne die Baustelle $2 dem Projekt $1 zu"],
  // LN, Aufgaben
  [X("(?:der|die)\\s+(leistungsnachweis\\p{L}*|ln)\\s+(.+?)\\s+(?:kam|kamen|ist|liegt)\\s+(per\\s+\\S+|auf\\s+papier)(?:\\s+(?:gekommen|da|an|rein))?"), "Der $1 $2 ist $3 gekommen"],
  [X(`(?:setz|stell|mach)\\p{L}*\\s+(?:den|die)\\s+(leistungsnachweis\\p{L}*|ln)\\s+(?!.*(?:priorität|prio))(.+?)\\s+${WERT}(,?\\s+(?:weil|da)\\s.+|:\\s.+)?`), "Setz die Priorität vom $1 $2 $3$4"],
  // Plan
  [X("(?:leg|trag|mach|setz|plan)\\p{L}*\\s+(?:für|in|bei|auf)\\s+(.+?)\\s+((?:am|für\\s+den)\\s+\\S+)\\s+(?:noch\\s+)?(einen|zwei|drei|vier)\\s+posten\\s+(?:mehr|dazu|zusätzlich)(?:\\s+(?:an|ein))?:\\s*(.+)"), "Trag in $1 $2 noch $3 $4 ein"],
  [X("setz\\p{L}*\\s+für\\s+die\\s+aufgabe\\s+(.+?)\\s+einen\\s+termin\\s+(.+)"), "Schlag für die Aufgabe $1 einen Termin $2 vor"],
  [X("(leg|erstell|mach)\\p{L}*\\s+zum\\s+befund\\s+(.+?)\\s+eine\\s+aufgabe(?:\\s+an)?"), "$1 eine Aufgabe zum Befund $2 an"],
  // Lohn
  [X("(?:trag|übernimm|übernehm)\\p{L}*\\s+die\\s+(?:stunden|zeiten|arbeitszeit(?:en)?)\\s+von\\s+(.+?)\\s+(?:so\\s+)?wie\\s+(?:im\\s+plan|geplant)(?:\\s+ein)?"), "Übernimm die Planzeit von $1 als Ist"],
  [X("trag\\p{L}*\\s+die\\s+anwesenheit\\s+ein:\\s+(.+?)\\s+war\\s+(.+?)\\s+(nicht\\s+)?da"), "Trag $1 $2 als $3anwesend ein"],
  [X("(?:sag|teil|schreib)\\p{L}*\\s+allen(?:\\s+mit)?,?\\s+dass\\s+die\\s+(?:lohn)?abrechnung(?:en)?\\s+(?:da|fertig)\\s+(?:ist|sind)"), "Schick allen die Lohnabrechnung", ["lohn"]],
  // Bewertung
  [X("gib\\p{L}*\\s+(.+?)\\s+(?:in|bei)\\s+der\\s+bewertung\\s+(.+)"), "Trag bei $1 in die Bewertung ein: $2"],
  // Wily selbst
  [X("merk\\p{L}*\\s+dir\\s+das\\s+wort:?\\s+(\\S+)\\s+(?:heißt|ist|bedeutet|meint)\\s+(.+)"), "Merk dir das Wort $1 für $2"],
];
/** Diese Sätze liest ihre Karte schon genau so : kein anderer Leser baut sie um (sonst wird aus « Fordere die Unterschrift … für den Kombi 4 an » eine Zuweisung). */
const SCHON = [/^(?:bitte\s+)?(?:leg|erstell|mach)\p{L}*\s+(?:eine\s+)?neue\s+(?:fassung|version)\s.*(?:\san|\sdokument)/iu, new RegExp(`^(?:bitte\\s+)?(?:trag|erfass|buch)\\p{L}*\\s+die\\s+ausgabe\\s+von\\s+(?:${PSA})(?!\\p{L})`, "iu"), /^(?:bitte\s+)?forder\p{L}*\s.*(?:unterschrift|protokoll|führerschein|rückzahlung).*\san$/iu, /^(?:bitte\s+)?(?:stell|setz)\p{L}*\s.*azk-?abbau/iu,
  /^(?:bitte\s+)?nimm\s+die\s+entscheidung\s.*\burlaub\b.*\szurück$/iu, /^(?:die\s+)?schulung\s.+\s(?:ist|gilt)\s.*bis\s.*\d/iu];
export const klarSchon = (s, drole = "") => SCHON.some((r) => r.test(s)) || (drole === "einsatzleiter" && /^(?:bitte\s+)?gib\s.+\sfür\s+den\s+urlaub\s+frei$/iu.test(s));   // die Einsatzleitung gibt frei, sie genehmigt nicht
export function klarSatz(roh, drole) {
  const m = mundRessourcen(roh, drole); if (m) return m;   // S2 25.12 : Fuhrpark, Material, Kraftstoff im Mund (mundRessourcen1225.js)
  const fr = drole && drole !== "mitarbeiter" ? /^(?:bitte\s+)?[Ff]rage?\s+(\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)+):\s+(\S.{4,})$/u.exec(String(roh || "").trim()) : null; if (fr) return `Schick ${fr[1]} eine Nachricht: ${fr[2]}`;   // « Frag Arvid Brachfeld: Wer hat abgesperrt? » : die Frage geht an die Person
  const s = String(roh || "").trim().replace(/^(wer\s+kann\s.+mitnehmen)\?$/iu, "$1").replace(/[.!]+$/u, "").replace(/\s+/gu, " "); if (!s || !drole || drole === "mitarbeiter" || s.length > 260 || /\?$/u.test(s)) return null;
  for (const [re, neu, profile] of TAFEL) if ((!profile || profile.includes(drole)) && re.test(s)) { const n = s.replace(re, neu).replace(/\s+/gu, " ").replace(/\s+,/gu, ",").trim(), g = n[0].toUpperCase() + n.slice(1); return g.toLowerCase() === s.toLowerCase() ? null : g; }
  return null;
}
