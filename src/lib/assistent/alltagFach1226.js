// ============================================================
//  S2 · 26.12.2026 (101 neue Fragen, jede in dem Profil, das sie stellen würde : « auf welcher Baustelle haben wir am meisten Stunden » nannte Personen, « welche Aufgaben sind diese Woche fällig » gab dem Projektmanager den Gewinn) —
//  DER GERADE WEG DER FRAGEN AUS DEN FÄCHERN : Lohn, Verwaltung, Fuhrpark, Kraftstoff, Material, Qualität, Statistik, Projekte, Leistungsnachweise. Zeilen wie in alltagWeg1226.js ; Rechte prüft der Katalog selbst. PUR.
// ============================================================
const MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const EINER = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 }, ZEHNER = { zwanzig: 20, dreißig: 30, dreissig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
/** « zweihundert », « hundertfünfzig », « neunzig », « 180 » : die Zahl, oder 0. */
export function zahlAusWort(wort) {
  const t = String(wort || "").toLowerCase().replace(/\s/gu, ""); if (/^\d+$/u.test(t)) return +t;
  const klein = (s) => { if (!s) return 0; if (EINER[s]) return EINER[s]; if (ZEHNER[s]) return ZEHNER[s]; const m = /^(\p{L}+?)und(\p{L}+)$/u.exec(s); return m && EINER[m[1]] && ZEHNER[m[2]] ? EINER[m[1]] + ZEHNER[m[2]] : NaN; };
  const h = /^(\p{L}*?)hundert(?:und)?(\p{L}*)$/u.exec(t), n = h ? (h[1] ? klein(h[1]) : 1) * 100 + klein(h[2]) : klein(t); return n > 0 ? n : 0;
}
/** Die Zeit des Satzes, wie er sie sagt ; leer, wenn er keine nennt. */
const ZEIT = new RegExp(` ((?:im |vom |für )?(?:${MONAT})(?: \\d{4})?|(?:am )?\\d{1,2}\\.\\d{1,2}\\.?(?:\\d{4})?|(?:am )?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:in )?(?:diese[nmrs]?|letzte[nmrs]?|vorige[nmrs]?|nächste[nmrs]?|dies|vergangene[nmrs]?) (?:monat|woche|jahr)|heuer|heute|gestern|morgen)(?= )`, "u");
const zeit = (s) => (ZEIT.exec(s) || ["", ""])[1];

const PROJEKT = /(?: projekt (?:p-?\s?\d+|\p{L}+(?: \p{L}+| \d+)?)| übung (?:eins|zwei|drei|vier|fünf|\d+)| p-?\d+)(?= )/u;
const mitProjekt = (s) => (/ projekt /u.test(s) ? s : s.replace(/ (?=übung )/u, " projekt ")).trim();
export const fachWege = ({ w, alles, PERSON, ORT }) => {
  const STD = "(?:\\d+|\\p{L}*hundert\\p{L}*|(?:\\p{L}+und)?(?:zwanzig|dreißig|dreissig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig)|zehn)", MEHR = new RegExp(` (mehr|weniger) (?:wie|als) (${STD}) stunden(?= )`, "u");
  return [
    // Stunden und Kosten
    [(s, o) => (["chefin", "master", "statistiker"].includes(o.drole) ? "wi-f35" : `frei-f1 Welche Baustelle hat ${zeit(s)} die meisten Stunden?`.replace(/ {2}/gu, " ")), alles(w("auf welche[rn]? baustellen?"), w("am meisten|die meisten"), w("stunden")), /(?:^|\s)(?:wer|person|personen|mitarbeiter|leute|überstunden)(?=\s)/u],
    [(s) => { const m = MEHR.exec(s), n = m ? zahlAusWort(m[2]) : 0; return n ? `plan-f40 Wer hat ${zeit(s) || "diesen Monat"} ${m[1]} als ${n} Stunden?` : ""; }, (s) => MEHR.test(s) && w("wer|wem|welche[rs]?").test(s) && (!/ \d+ stunden/u.test(s) || !!zeit(s) || +MEHR.exec(s)[2] >= 60), /woche|tag |täglich|überstunden|plusstunden|ruhe|fahr|bus|auto|baustelle/u],
    [(s) => `wi-f34 Wie hoch sind die Arbeitskosten ${zeit(s)}?`, (s, o) => ["statistiker", "projektmanager", "qm"].includes(o.drole) && !PERSON(s, o) && !ORT(s, o) && w("lohnkosten|personalkosten|löhne").test(s) && w("wie viel|wie hoch|was|wieviel").test(s) && !!zeit(s), /prozent|anteil|umsatz|kunde|je |pro |schnitt|vergleich|gegen|mehr|weniger/u],
    [(s, o) => (["lohn", "chefin", "master"].includes(o.drole) && PERSON(s, o) ? `lohn-f14 Was verdient ${PERSON(s, o)} ${zeit(s) || "diesen Monat"}?` : ""), alles(w("was|wie viel|wieviel"), w("kriegt|bekommt|kommt .*raus|raus"), new RegExp(` (?:monat|ausgezahlt|raus|${MONAT})(?= )`, "u")), /schicht|urlaub|verpfleg|spesen|vorschuss|zuschl|stunde|beleg|auto|wagen|material|sprit|tank|jacke|helm|zettel|nachricht|überstund|abzug|abgezogen|prozent|fahr/u],
    [(s) => `wi-f35 Kosten für Kraftstoff im Schnitt im Monat ${/jahr/u.test(zeit(s)) ? zeit(s) : ""}`.trim(), (s, o) => o.drole === "statistiker" && w("sprit|kraftstoff|diesel|benzin|tanken").test(s) && w("(?:im|pro|je|jeden) monat").test(s), /liter|kilometer|baustell|wer /u],
    [(s, o) => (o.drole === "statistiker" && !ORT(s, o) ? `wi-f35 Umsatz im ${{ erst: 1, zweit: 2, dritt: 3, viert: 4 }[(/ (erst|zweit|dritt|viert)\p{L}* quartal/u.exec(s) || [])[1]] || (/ ([1-4])\.? quartal/u.exec(s) || [])[1]}. Quartal${/letzte[sn]? jahr|vorjahr/u.test(s) ? ` ${(o.jetzt || new Date()).getFullYear() - 1}` : ""}` : ""), alles(w("(?:erste[sn]?|zweite[sn]?|dritte[sn]?|vierte[sn]?|[1-4]\\.?) quartal"), w("wie|was")), /kosten|gewinn|marge|stunden|schicht|krank|baustelle|urlaub/u],
    // S2 26.12 (die Wahrheit der Zahlen, jede Antwort neben ihrem Schirm) : « hatte er im November » fragt nach genommenen Tagen, nicht nach dem Rest ; « ausgezahlt » nicht nach dem Offenen ; « eingegangen » nicht nach der Prüfung
    [(s, o) => (PERSON(s, o) ? "pers-f34" : ""), alles(w("wie viele?|wieviele?"), w("urlaubstage|tage urlaub|urlaub"), w("hatte|hat|nahm|war"), (s) => !!zeit(s)), /rest|übrig|noch|offen|anspruch|antr[aä]g|zusteh|steht .*zu/u],
    ["lohn-f26", alles(w("vorschuss|vorschuß|vorschüsse"), w("wie viele?|wieviele?|was|wie hoch|summe"), w("ausgezahlt|ausbezahlt|gezahlt|ausgegeben|genehmigt")), /offen|noch|abz[iu]|abgezogen|zurück|antrag|anträge/u],
    ["fuel-f10", alles(w("tankbelege?|spritbelege?"), w("wie viele?|wieviele?"), w("eingegangen|eingereicht|gekommen|reingekommen|rein|abgegeben|hochgeladen|da")), /fehl|nicht|kein|wart|offen|prüf|wer /u],
    [(s) => (/ (?:fahrzeug|auto) ?unf[aä]ll/u.test(s) ? "" : `wi-f36 Wie viele Unfälle gab es ${zeit(s) || "dieses Jahr"}?`), (s, o) => ["chefin", "master"].includes(o.drole) && !PERSON(s, o) && !ORT(s, o) && w("unfälle|unfall").test(s) && w("wie viele?|wieviele?|gabs?|hatten").test(s), /arbeits|beinah|letzte[rn]? unfall|unfallfrei|gegen|vergleich|vorjahr|auto|wagen|bus|kombi|fahrzeug|gerade|jetzt|krankenhaus|verletzt|melde/u],
    [(s, o) => (ORT(s, o) ? "wi-f35" : ""), (s, o) => ["chefin", "master", "statistiker"].includes(o.drole) && w("was|wie viel|wieviel|wie hoch").test(s) && w("gekostet|kostet|kosten").test(s) && new RegExp(` (?:${MONAT}|diesen monat|letzten monat|vorigen monat)(?= )`, "u").test(s), /unterkunft|miete|haus|pension|sprit|kraftstoff|diesel|tank|material|fahrt|auto|wagen|bus|stunde|person|kopf|lohn|löhne|personal|gerät|gegen|vergleich|zuordn|zugeordnet|tag /u],
    [(s) => (/ (?:wie viele?|wieviele?) projekte (?:laufen|sind|haben) /u.test(s) ? "pro-f11" : ""), (s, o) => w("projekte").test(s) && !PERSON(s, o) && !ORT(s, o), /kunde|fertig|ende|bald|über|verlust|budget|nachtrag|rechnung|abrechn|neu|januar|februar|nächst/u],
    [() => "koo-f7 #lnstunden", alles(w("stunden"), w("leistungsnachweise?n?|lns?"), w("wie viele?|wieviele?"), w("auf|stehen|in")), /fehl|offen|wer |unterschr/u],
    ["koo-f7 #umsatzperson", alles(w("umsatz|erlös"), w("(?:pro|je) (?:mitarbeiter|person|kopf|mann|nase)")), null],
    [(s, o) => (ORT(s, o) ? "" : ["chefin", "master", "statistiker"].includes(o.drole) ? `wi-f1 Welche Baustelle hat die ${/ best|top/u.test(s) ? "beste" : "schlechteste"} Marge?` : o.drole === "projektmanager" ? "plan-f31" : ""), alles(w("welche[rs]?|wo"), w("baustellen?"), w("(?:läuft|laufen|steht|lief) (?:\\p{L}+ )?(?:am )?(?:schlechtesten|besten|schlecht|top)")), /plan|bericht|nachweis/u],
    ["wi-f35 Umsatz je Monat, welcher Monat war der beste?", (s, o) => o.drole === "statistiker" && w("stärkste[rn]?|beste[rn]?|schwächste[rn]?|schlechteste[rn]?").test(s) && w("monat").test(s) && !ORT(s, o), /stunden|kosten|gewinn|schicht|krank|kunde/u],
    [(s) => { const m = [...s.matchAll(new RegExp(` (${MONAT})(?= )`, "gu"))].map((x) => x[1]); return m.length === 2 ? `wi-f35 Umsatz ${m[0]} und ${m[1]}` : ""; }, (s, o) => o.drole === "statistiker" && w("vergleich\\p{L}*").test(s) && !ORT(s, o), /stunden|kosten|gewinn|schicht|krank|kunde|sprit|material/u],
    [(s, o) => (PERSON(s, o) ? "" : "pers-f32 Wer war dieses Jahr am meisten krank?"), alles(w("wer|bei wem"), w("krankenstand|krankheitstage"), w("höchste[nr]?|meiste[n]?|größte[nr]?")), /monat|baustelle/u],
    ["koo-f7 #notruf", (s, o) => !PERSON(s, o) && ((w("wen|wer|welche nummer").test(s) && w("an ?rufen|ruf\\p{L}* .*an|anrufe").test(s) && w("was passiert|etwas passiert|im notfall|bei einem unfall|beim unfall|sich (?:jemand|einer) verletzt").test(s)) || (w("notruf\\s?nummer|notfall\\s?nummer|notruf").test(s) && w("welche|wie|was|wo|hab|habt|gibts?").test(s))), null],
    // Aufgaben
    ["koo-f20", alles(w("aufgaben?|alles|was"), w("fällig"), w("diese woche|nächste woche|heute|morgen|diesen monat|übermorgen")), /rechnung|miete|tüv|zahl|nachweis|nachtrag|schein|prüfung|inspektion|überfällig|nachträge|vorschuss|frist/u],
    [(s, o) => ({ lnb: "ln-f7 Welche Leistungsnachweise muss ich prüfen?", kraftstoff: "fuel-f7 Welche Tankbelege muss ich prüfen?" })[o.drole] || "", alles(w("was|wie viel|welche[ns]?"), w("ich"), w("prüfen|kontrollieren"), w("muss|noch|soll")), /auto|führerschein|schein/u],
    // Verwaltung
    ["pers-f11 ohne", alles(w("wer|wem|bei wem|welche[rmn]?|wie viele"), w("(?:telefon|handy|mobil|tel)\\s?nummer\\p{L}*|nummer"), w("kein\\p{L}*|fehlt|fehlen|ohne|nicht")), /projekt|auftrag|rechnung|steuer|kunde|notfall|bauleiter|ansprech|baustell|erreich/u],
    [(s, o) => (["verwaltung", "chefin", "master"].includes(o.drole) ? "pers-f6" : ""), alles(w("welche|was für|wie viele|gibts?"), w("anträge|anfragen"), w("reingekommen|gekommen|eingegangen|neu\\p{L}*|liegen|offen\\p{L}*")), /tank|sprit|urlaub|projekt|kunde|auto|fahrzeug|material|schicht|angebot|neue\p{L}* anfrage/u],
    ["pers-f18", alles(w("vollzeit|teilzeit|mini ?jobs?|minijobber\\p{L}*|werkstudent\\p{L}*"), w("wie viele?|wieviele?|wer|welche")), /stunden|kost|ändern|macht|setz/u],
    [(s, o) => (PERSON(s, o) ? "pers-f18" : ""), alles(w("arbeitsvertrag|vertrag"), w("unterschrieben|unterzeichnet"), w("hat|ist|schon")), /kunde|miet/u],
    // Einsatzplan
    [(s) => `plan-f50 Welche Posten sind ${zeit(s) || "diese Woche"} unbesetzt?`, alles(w("ist|sind"), w("woche|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|heute|plan"), w("voll|komplett|ganz|fertig"), w("geplant|besetzt|verplant")), /auto|bett|bus|unterkunft|wer |lkw/u],
    [(s, o) => (PERSON(s, o) || ORT(s, o) ? "" : `plan-f2 Wer ist ${zeit(s)} nicht eingeteilt?`), alles(w("wen|wer"), w("vergessen|übersehen"), (s) => !!zeit(s)), /stempel|abmeld|beleg|nachweis|melden/u],
    // Fuhrpark
    ["fz-f21", alles(w("schäden|schaden|unfallschaden"), w("autos?|fahrzeuge?n?|wagen|bus(?:sen)?|kombis?"), w("gab|gabs|hatten|hatte|passiert|gemeldet"), w("heute|gestern|diese woche|letzte woche|diesen monat|letzten monat|dieses jahr")), /kost|euro|wer |bezahl/u],
    [(s, o) => (PERSON(s, o) && ["fuhrpark", "chefin", "master", "einsatzleiter"].includes(o.drole) ? "fz-f4" : ""), alles(/^ (?:und )?(?:hat|darf|ist|gilt|wie lange|bis wann|wann|was ist mit) /u, w("führerschein|lappen|fahrerlaubnis"), w("hat|darf|ist|gilt|gültig\\p{L}*")), /klasse|foto|hochlad|abgeben|kontroll/u],
    ["fz-f7", alles(w("autos?|fahrzeuge?|wagen"), w("angefragt|anfragen?|beantragt|angefordert")), /tank|sprit|beleg|kunde/u],
    ["fz-f25", alles(w("autos?|fahrzeuge?|wagen"), w("welche[snr]?"), w("keiner|niemand|keinen fahrer|ohne fahrer|keinen fahrer"), w("hat|haben|fährt|nutzt|braucht|sind")), /schein|tüv|versicher|schaden/u],
    ["fz-f4 ohne", alles(w("wer"), w("darf|dürfen"), w("keinen?|nicht|nie"), w("fahren"), w("bus|busse|auto|autos|wagen|fahrzeuge?|transporter|überhaupt"), (s) => !zeit(s)), /klasse|warum|privat/u],
    [(s) => `fg-f5 In welchem Auto ist ${zeit(s)} noch ein Platz frei?`, alles(w("wie viele?|wieviele?|wieviel"), w("plätze?|plätz|platz|sitze?"), w("autos?|wagen|bus|kombi"), (s) => !!zeit(s)), /geplant|besetzt|baustelle|kostet/u],
    [(s, o) => (PERSON(s, o) ? "fg-f1" : ""), (s) => /^ (?:und )?(?:wer|mit wem|bei wem) (?:\p{L}+ )*?(?:nimmt|holt|fährt|kann|könnte|bringt) .*(?:mit|mitnehmen|ab|abholen|abholt|mitnimmt|mitfahren)(?: |$)/u.test(s), /(?:^|\s)(?:fährt|fahrt) mit wem|schein|beleg|material|werkzeug|aufgabe|einspring|vertret|arbeite|zusammen|urlaub|krank/u],   // eine Frage nach der Fahrt, kein Auftrag für den Plan
    ["koo-f7 #oel", alles(w("ölwechsel|öl ?wechsel|(?:neues|frisches) öl|öl")), /gekostet|kostet|bezahlt|letzte/u],
    ["sys-f3 Welche Rollen gibt es?", (s, o) => o.drole === "master" && w("profile|rollen").test(s) && w("welche|was für|wie viele").test(s) && w("gibt es|gibts|haben wir").test(s), /foto|bild/u],
    // Kraftstoff
    [(s, o) => (o.drole === "kraftstoff" ? "fuel-f20 Welches Geld ist noch nicht erstattet?" : ""), alles(w("geld|tankgeld|beträge|betrag|summe"), w("ausgezahlt|auszahlen|aus ?gezahlt|auszuzahlen|überwiesen|überweisen"), w("nicht|noch|offen|muss|müssen")), /schuldet|zurück|beleg/u],
    [(s, o) => (PERSON(s, o) && ["kraftstoff", "chefin", "master"].includes(o.drole) ? "fuel-f20" : ""), alles(w("vertankt|getankt"), w("wie viel|wieviel|was|für wie viel")), /liter|baustell|projekt|kostenstelle| (?:soll|sollen|muss|müssen|gehört|gehören|buch\p{L}*|verbuch\p{L}*|zuordne\p{L}*|eintragen) /u],
    ["fuel-f5", (s) => w("wer|hat jemand|jemand|hat einer").test(s) && / (?:mehr|zu viel) (?:\p{L}+ )?(?:ge)?tank\p{L}* (?:wie|als) (?:\p{L}+ )*(?:durfte|darf|genehmigt|erlaubt)/u.test(s), null],
    [(s, o) => (o.drole === "kraftstoff" || w("tankbelege?|tankquittung\\p{L}*").test(s) ? "fuel-f2" : ""), alles(w("belege?|quittung\\p{L}*|tankbelege?|tankquittung\\p{L}*"), w("wer|wem|bei wem|welche[rmn]?"), w("offen|fehlt|fehlen|schuldet|ausstehend|abgegeben|gebracht")), /prüf|bezahl|doppelt|erstatt|genehmig|betrag|geld/u],
    ["fuel-f20", alles(w("sprit|tanken|kraftstoff|benzin|diesel"), w("schnitt|durchschnitt\\p{L}*"), w("woche|monat|tag")), /baustell|liter|kilometer|verbrauch/u],
    // Material
    [(s, o) => (["material", "einsatzleiter", "teamleiter", "chefin", "master", "qm"].includes(o.drole) ? "mat-f1" : ""), alles(w("was"), w("raus ?gegangen|raus ?gegeben|hinaus ?gegangen|ausgegeben worden"), w("heute|gestern")), /geld|euro|nachricht|mail|ln|nachweis/u],
    [(s, o) => (ORT(s, o) ? "mat-f24" : ""), alles(w("schon|bereits"), w("ausgegeben|raus ?gegangen|draußen"), w("ist|sind|wurde|wurden")), /geld|euro|nachweis|rechnung|budget/u],
    [(s, o) => (ORT(s, o) ? "mat-f3" : ""), alles(/^ (?:und )?(?:was|welches material|wieviel material|fehlt) /u, w("braucht|brauchen|fehlt"), w("material|zeug|geräte\\p{L}*")), /wer |person|leute|zettel|nachweis|papier/u],
    ["koo-f7 #einkauf", alles(w("was|wie viel|welche[rs]?"), w("eingekauft|ein ?gekauft|gekauft|angeschafft|neu gekauft"), (s) => !/auto|wagen|bus|kombi|fahrzeug|sprit/u.test(s)), /haus|wohnung|kunde|adblue|öl|benzin|diesel|(?:^|\s)da(?=\s)/u],
    // Qualität
    [(s, o) => (["qm", "chefin", "master", "verwaltung"].includes(o.drole) ? "koo-f7 #psazustand" : ""), alles(w("schutzwesten?|warnwesten?|helme?|schutzhelme?|schutzausrüstung|psa|sicherheitsschuhe"), w("in ordnung|ok|okay|noch gut|abgelaufen|zu alt|kaputt|geprüft")), /wer hat|lager/u],
    [(s, o) => (ORT(s, o) ? "" : "qm-f12"), alles(w("maßnahmen?"), w("im plan|in der zeit|im zeitplan|pünktlich|wie weit|wie steht\\p{L}*")), /wirk/u],
    ["qm-f1", alles(w("mängel|abweichungen|fehler"), w("schlimmsten?|schwersten?|dringendsten?|wichtigsten?|kritisch\\p{L}*"), w("welche[rs]?|was")), null],
    [(s, o) => (ORT(s, o) ? "" : "qm-f14"), alles(w("mängel|abweichungen"), w("wie viele?|wieviele?|wieviel"), w("hatten|gab|gabs|kamen|erfasst|gemeldet|neu\\p{L}*"), (s) => !!zeit(s)), /offen|geschlossen|erledigt|baustelle|kunde|überfällig|behoben/u],
    // Unterkunft
    ["unt-f2 steht leer", alles(w("steht|stehen|ist|sind|welche[rs]?|gibts?"), w("wohnung|wohnungen|haus|häuser|unterkunft|unterkünfte|pension|pensionen|bude"), w("leer|leere[rs]?|ungenutzt")), /beende|kündig|kost|wann|bett|meisten|längsten|stand |war |standen/u],
    ["qm-f2", alles(w("maßnahmen?|mängel|mangel"), w("über der (?:zeit|frei)|über die zeit|zu spät|zu lange|hinterher|im verzug|verspätet")), /baustelle|wer /u],
    ["frei-f4 Welche Abweichungen sind abgeschlossen?", alles(w("mängel|abweichungen"), w("wie viele?|welche"), w("(?:schon|bereits) (?:zu|weg|erledigt|geschlossen|behoben)")), /nicht/u],
    // Projekte und Leistungsnachweise
    [(s) => `frei-f5 ${s.trim()}`, (s) => PROJEKT.test(s) && (w("wem gehört|für wen|wie weit|wie stehts?|wie steht es|wo stehen wir").test(s) || (w("kunde|auftraggeber").test(s) && w("wer|welcher|wie").test(s))), /bezahlt|rechnung|geld|budget|abgelehnt|unterschr|nachweis|verdien|kost|prozent/u],
    [(s) => `pro-f2 ${mitProjekt(s)}`, (s) => PROJEKT.test(s) && w("unterlagen|papiere|vollständig|komplett|dokumente").test(s) && w("alle|alles|fehlt|fehlen|schon|noch|vollständig|komplett").test(s), /rechnung|mitarbeiter/u],
    [(s) => `pro-f12 ${mitProjekt(s)}`, (s) => PROJEKT.test(s) && w("wie viele?|wieviele?").test(s) && w("leute|personen|mitarbeiter|mann").test(s), /stunden|kost/u],
    [(s) => `ln-f11 Wie viele Leistungsnachweise gibt es ${zeit(s) || "diesen Monat"}?`, (s, o) => (o.drole === "lnb" || w("leistungsnachweise|lns?").test(s)) && w("nachweise|leistungsnachweise|lns?").test(s) && w("wie viele?|wieviele?").test(s) && new RegExp(` (?:monat|${MONAT})(?= )`, "u").test(s), /fehl|offen|abgelehnt|geprüft|verschickt|unterschr|person|schon da(?!\p{L})|eingegangen|angekommen|zurückgekommen|reingekommen/u],
    [(s) => `fg-f1 allein ${zeit(s)}`.trim(), alles(w("jemand|wer|einer"), w("fährt|fahren"), w("allein|alleine|ohne mitfahrer")), /schicht|arbeit/u],
    ["pro-f11 +#ohneauftrag", alles(w("projekte?n?"), w("auftrags?|auftragsnummer|auftragsnr|nummer"), w("kein\\p{L}*|fehlt|fehlen|ohne|nicht"), w("welche[ms]?|wo|bei welchen|gibt es")), /rechnung|nachtrag|stunden/u],
    [(s, o) => (["lnb", "chefin", "master"].includes(o.drole) ? "ln-f5" : ""), alles(w("(?:leistungs)?nachweise?|lns?"), w("(?:ver|raus|ab|hinaus)?(?:schicken|senden)|verschickt werden"), w("kann|können|könnten|darf|bereit|fertig")), /rechnung|noch einmal|nochmal|mail/u],
    [(s, o) => (o.drole === "lnb" || w("(?:leistungs)?nachweise?|lns?").test(s) ? "ln-f10" : ""), alles(w("teamleiter|wer|welche[rn]?"), w("abgegeben|eingereicht|abgeliefert|hochgeladen"), w("nicht|kein\\p{L}*")), /beleg|zettel|stunden|krank|urlaub|dokument|nachweis von|sipo|schein|führerschein/u],
  ];
};
