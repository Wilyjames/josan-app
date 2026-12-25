// S2, 25.12.2026 (Prüfung von Z0, 282 Sätze) — FUHRPARK, MATERIAL, KRAFTSTOFF, WIE MAN ES DORT SAGT : jeder dieser Sätze wird zu dem, den die Frage oder die Karte schon lesen kann.
// Nichts wird erfunden : Name, Wagen, Tag und Zahl kommen aus dem gesagten Satz. Tür, Recht und « Ja » bleiben die der Karte. Zeile : [ Muster, neuer Satz, Profile ].
import { schriftdeutsch, zahlwort } from "./klartextWorte.js";

const F = ["fuhrpark", "chefin", "master", "einsatzleiter"], M = ["material", "chefin", "master"], K = ["kraftstoff", "chefin", "master", "lohn"], X = (s) => new RegExp(s, "iu"), NAME = "(\\p{Lu}\\p{L}+(?:[ -]\\p{Lu}\\p{L}+)*)", N = (s) => new RegExp(s, "u");
const TAG = "(heute|morgen|übermorgen|(?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:diese|nächste)\\s+woche)", WAGEN = "((?:kombi|bus|kastenwagen|kleinwagen|transporter)\\s+\\d{1,2})";
const wann = (s, sonst = "") => { const m = X(`(?:^|\\s)${TAG}(?!\\p{L})`).exec(s); return m ? m[1].toLowerCase().replace(/^(?:am\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/u, (_, t) => `am ${t[0].toUpperCase()}${t.slice(1)}`) : sonst; };
const monat = (s) => (X("(?:^|\\s)(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?!\\p{L})").exec(s) || [])[1], gross = (s) => s[0].toUpperCase() + s.slice(1);
/** « einund neunzig tausend zweihundert » : die Diktierhilfe trennt Zahlen, wo sie will. */
const kmGesagt = (s) => { const z = /(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})/u.exec(s); if (z) return Number(z[1].replace(/\D/gu, "")); const w = /((?:\p{L}*(?:zig|zehn|hundert|tausend|und|ein|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|elf|zwölf)\s*){2,})$/iu.exec(s); if (!w) return null; const t = w[1].replace(/\s+/gu, "").toLowerCase(), i = t.indexOf("tausend"); if (i < 1) return null;
  const klein = (x) => { if (!x) return 0; const h = x.indexOf("hundert"); if (h < 0) return zahlwort(x); const a = h ? zahlwort(x.slice(0, h)) : 1, r = x.slice(h + 7).replace(/^und/u, ""), b = r ? zahlwort(r) : 0; return a == null || b == null ? null : a * 100 + b; }, a = klein(t.slice(0, i)), b = klein(t.slice(i + 7).replace(/^und/u, "")); return a == null || b == null ? null : a * 1000 + b; };

const TAFEL = [
  // Fuhrpark
  [(s) => X("^(?:welche[srn]?|was\\s+für\\s+ein)\\s+(?:auto|wagen|fahrzeug)\\s.*(?:schick|geben|hinstell|na\\s)").test(s) || X("^was\\s+kann\\s+ich\\s.*\\sfür\\s+ein\\s+(?:auto|wagen|fahrzeug)\\s+geben").test(s), (s) => `Welche Autos sind ${wann(s, "heute")} frei`, F],
  [X("^(?:(?:der|dem|den)\\s+)?(\\d{3})(?:er)?,?\\s+(?:wem\\s+(?:gehört|ghört)|wer\\s+(?:hat|fährt))\\s.*$"), "Wer fährt gerade den $1er", F],
  [X(`^${WAGEN}\\s+sperr\\p{L}*\\s+(?:bis\\s+auf\\s+weiteres)?,?\\s*(?:und|ond)\\s+wer\\s.*(?:kriegt|bekommt)\\s+(?:den\\s+|da\\s+)?${WAGEN}$`), (_, m) => `Sperr ${gross(m[1])} bis auf Weiteres. Dann tausch ${gross(m[1])} gegen ${gross(m[2])}`, F],
  [N(`^(?:dr|der|die|dem|gib)\\s+${NAME}\\s+(?:da|den|dr|des)\\s+(kleinwagen|kleinwaga|kombi|bus|kastenwagen)\\s+(\\d{1,2}|\\p{L}{3,7}),?\\s*(?:aber\\s+)?(?:bloß|bloss|nur)\\s+(?:am\\s+)?(\\p{L}+)(\\s+nächste\\s+woche)?$`), (_, m) => `Gib ${m[1]} den ${gross(m[2]).replace(/waga$/u, "wagen")} ${zahlwort(m[3].replace(/be$/u, "ben")) || m[3]} nur am ${gross(m[4])}${m[5] || ""}`, F],
  [X("^wer\\s+(?:hat|hot)\\s.*\\b(?:kratzer|delle|beule|schaden)\\s.*?(\\d{3})(?:er)?\\s+(?:gemacht|gmacht|gefahren|reingefahren)$"), "Wer hat den Schaden am $1er gemeldet", F],
  [N(`^(?:hat|hot)\\s+(?:die\\s+|der\\s+|d\\s+|dr\\s+)?(\\p{L}+(?: \\p{Lu}\\p{L}+)?)\\s+(heute|heut|morgen)\\s.*(?:auto|wagen).*\\bmit$`), (_, m) => `Mit welchem Auto fährt ${m[1]} ${m[2] === "heut" ? "heute" : m[2]}`, F],
  [X("^(?:leg|trag|mach)\\p{L}*\\s+(?:ein|a|e)\\p{L}*\\s+(?:neue?s|neus)\\s+(?:auto|fahrzeug|wagen)\\s+(?:o|an|ein),?\\s+(?:(.+?),?\\s+)?(?:mit\\s+)?(?:kennzeichen|kennzeicha)\\s+(\\p{L}{1,3})[\\s-]+(\\p{L}{1,2})[\\s-]*(\\d{1,4})$"), (_, m) => `Leg ein neues Fahrzeug an: ${m[1] ? `${gross(m[1])}, ` : ""}Kennzeichen ${m[2].toUpperCase()}-${m[3].toUpperCase()} ${m[4]}`, F],
  [N(`^[Ff]ührerscheinkontrolle\\s+(?:bei\\s+|von\\s+)?${NAME}\\s+(heute\\s+)?(?:ist\\s+)?(?:gemacht|erledigt|fertig)$`), "Die Führerscheinkontrolle von $1 ist heute gemacht", F],
  [X("^welche[srn]?\\s+(?:auto|wagen|fahrzeug)\\s+(?:braucht|nutzt|benutzt|nimmt)\\s.*(?:keiner|niemand|kein\\s+mensch).*$"), "Welches Auto wird kaum gefahren", F],
  [(s) => X("(?:leasing|versicherung).*\\balles\\s+zusammen").test(s) && X("fuhrpark|autos|fahrzeuge").test(s), (s) => `Was kostet uns der Fuhrpark im ${gross(monat(s) || "Monat")}`, F],
  [X(`^${WAGEN}\\s+und\\s+(?:den\\s+)?(kasten|kombi|bus|kleinwagen|kastenwagen)\\s+(\\d{1,2})\\s+(?:unter\\s?einander\\s+)?tausch\\p{L}*\\s+(?:die\\s+)?fahrer(\\s+ab\\s+\\p{L}+)?$`), (_, m) => `Tausch ${gross(m[1])} gegen ${gross(m[2].toLowerCase() === "kasten" ? "Kastenwagen" : m[2])} ${m[3]}${m[4] || ""}`, F],
  // Material
  [(s) => X("wer\\s+(?:ist|is|hat).*(?:am\\s+nächsten|in\\s+der\\s+nähe)").test(s) && X("(?:ohne|keine)\\s+\\p{L}{4,}").test(s), (s) => `Wer hat gerade ${gross(/(?:ohne|keine)\s+(\p{L}{4,})/iu.exec(s)[1].replace(/^baken$/iu, "Absperrbaken"))}`, M],
  [X("^wer\\s+hat\\s+(?:n\\s+|denn\\s+)?(heute|morgen|morjen|übermorgen)\\s+frei$"), (_, m) => `Wer hat ${/^morj/iu.test(m[1]) ? "morgen" : m[1]} frei`, null],
  [(s) => X("wer\\s+hat\\s.*(?:raus\\s?(?:ge|je)nommen|geholt|mitgenommen)").test(s) && X("(?:leuchten|baken|gitter|lampen)").test(s), (s) => `Wer hat ${wann(s, "heute")} ${gross((/(\p{L}*(?:leuchten|baken|gitter|lampen))(?!\p{L})/iu.exec(s) || [])[1].replace(/^leuchten$/iu, "Warnleuchten").replace(/^baken$/iu, "Absperrbaken").replace(/^gitter$/iu, "Absperrgitter"))} geholt`, M],
  [(s) => X("^material\\s+für\\s").test(s) && X("hänger|packen|auflad|einlad|drauf").test(s), (s) => `Was muss ich ${wann(s, "morgen")} packen`, M],
  [(s) => X("^was\\s+(?:ist|haben\\s+wir|wurde)\\s.*bestellt.*(?:noch\\s+nicht|noch\\s+nich)\\s").test(s), "Welche Bestellungen laufen", M],
  [X("^was\\s+(?:haben\\s+wir|ist)\\s+(?:denn\\s+)?(?:alles\\s+)?gemietet$"), "Welche Geräte sind gemietet", M],
  [X("^wie\\s*viele\\s+(?:verschiedene\\s+)?(?:sachen|dinge|teile|artikel)\\s+(?:liegen|haben|sind)\\s.*lager.*$"), "Wie viele Artikel haben wir im Lager", M],
  [X("^was\\s+nehmen\\s+(?:die\\s+)?(?:jungs|leute|männer|kolonnen)\\s+(heute|morgen|übermorgen)(?:\\s+früh)?\\s+mit$"), "Was geht $1 aus dem Lager raus", M],
  // Kraftstoff
  [(s) => X("beleg|quittung").test(s) && X("liegen\\s+(?:geblieben|blieben)|noch\\s+offen|was\\s+eilt").test(s) && X("^(?:so|feierabend|was|na|also)").test(s), "Welche Tankbelege sind noch offen", K],
  [N(`^(?:komma\\s+)?(?:und\\s+)?(?:bei|beim|bei\\s+der)\\s+${NAME},?\\s+was\\s+hat\\s+(?:der|die|er|sie)\\s+(?:im\\s+)?(\\p{L}+)\\s.*(?:vertankt|getankt|verfahren)$`), (_, m) => `Wie viel hat ${m[1]} im ${gross(m[2])} getankt`, K],
  [(s) => X("^kilometer\\s?stand\\s").test(s) && X("trag\\s+nach|nachtrag|vergessen").test(s) && X(WAGEN).test(s) && kmGesagt(s.replace(X(WAGEN), " ")) != null, (s) => `Kilometerstand ${gross(X(WAGEN).exec(s)[1])}: ${kmGesagt(s.replace(X(WAGEN), " "))} km`, K],
  [N(`^[Hh]at\\s+(?:die|der)?\\s*${NAME}\\s+(?:ihre|ihren|seine|seinen)\\s+(?:quittung|tankzettel|beleg|tankbeleg)\\s.*(?:hoch\\s?geladen|abgegeben|geschickt).*$`), "Fehlt von $1 noch ein Tankbeleg", K],
  [X("^(?:fehlt|fehlen)\\s+(?:von|bei)\\s+mir\\s+(?:noch\\s+)?(?:ein|irgendein|was|belege?).*$"), "Meine Tankbelege", K],
  [(s) => X("^(?:schick|send|mach|gib)\\p{L}*\\s+(?:an\\s+)?allen\\s.*erinnerung").test(s) && X("tankzettel|tankbeleg|tankquittung|quittung").test(s), "Fordere die fehlenden Tankbelege an", K],
  [(s) => X("(?:quittung|beleg|tankzettel)").test(s) && X("(?:zweimal|zwei\\s+mal|doppelt)\\s+(?:hoch\\s?geladen|eingereicht|abgegeben|drin)").test(s) && !X("^(?:lehn|lösch)").test(s), "Gibt es Belege, die doppelt eingereicht wurden", K],
  [(s) => X("^tankungen?\\s+an\\s+freien\\s+tagen?|getankt\\s+(?:und|obwohl)\\s.*(?:nicht|kein\\p{L}*)\\s.*(?:plan|schicht|eingeteilt)").test(s), "Welche Tankungen sind ohne Schicht", K],
  [X(`^(?:ich\\s+)?hab\\p{L}*\\s+(?:grad|gerade|eben|heute)?\\s*(\\d{1,3}(?:,\\d+)?)\\s+liter\\s+(?:diesel\\s+|benzin\\s+)?in\\s+(?:den|die|das)\\s+${WAGEN}\\s+getankt$`), (_, m) => `Neuer Tankbeleg heute: ${gross(m[2])}, ${m[1]} Liter`, K],
  [N(`^(\\p{L}+(?: \\p{Lu}\\p{L}+)?)\\s+(?:kann|darf|soll)\\s+(?:tanken|tanka)(?:\\s+(?:fahren|gehen))?\\s.*\\btrag\\s.*\\bein$`), (_, m) => `Genehmige die Tankanfrage von ${gross(m[1])}`, K],
];
/** Der gesagte Satz → der Satz, den die App liest ; `null` : keiner von diesen. */
export function mundRessourcen(roh, drole, jetzt = new Date()) {
  const s0 = String(roh || "").trim().replace(/[?.!]+$/u, "").replace(/^(?:na|also|ja|ähm?)[\s,]+/iu, "").replace(/\s+/gu, " "); if (!s0 || s0.length > 200 || !drole || drole === "mitarbeiter") return null;
  for (const s of [s0, schriftdeutsch(s0, jetzt)]) for (const [wann1, neu, profile] of TAFEL) { if (profile && !profile.includes(drole)) continue; const m = typeof wann1 === "function" ? (wann1(s) ? [s] : null) : wann1.exec(s); if (!m) continue;
    const n = typeof neu === "function" ? (typeof wann1 === "function" ? neu(s) : neu(s, m)) : neu.replace(/\$(\d)/gu, (_, i) => m[Number(i)] || ""); const g = n.replace(/\s+/gu, " ").trim(); return g.toLowerCase() === String(roh).trim().replace(/[?.!]+$/u, "").toLowerCase() ? null : g; }
  return null;
}
