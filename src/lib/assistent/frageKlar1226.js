// JOSAN · Fragen zu Geld und Nachweisen, wie man sie im Büro stellt (Z2, 26.12.2026 ; 30 blind geschriebene Fragen, zuerst gemessen). Der Leser war immer da, nur das Fachwort fehlte.
// Rend die Frage in der Form, die ihr Leser kennt, sonst den Satz unverändert. Nie aus einem Auftrag, nie eine Zahl. PUR.
const W = (s) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, "iu"), MON = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const NICHT = "nicht|nich|net|ned|nit|noch\\s+nie|kein\\p{L}*", BLATT = W("(?:leistungs)?nachweis\\p{L}*|lns?|zettel"), gross = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const FIRMEN = (s) => [...new Set([...s.matchAll(/(?:^|[\s,])((?:\p{Lu}[\p{L}&-]*\s+){1,3}(?:GmbH|AG|KG|SE|mbH))(?!\p{L})/gu)].map((m) => m[1].replace(/^(?:Der|Die|Das|Welcher|Kunde|Zahlt|Braucht)\s+/u, "").trim()))];
const zeit = (s0) => { const s = s0.replace(/(^|\s)de\s+woch(?!\p{L})/iu, "$1diese Woche").replace(/(^|\s)den\s+(?=(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?!\p{L}))/iu, "$1im "); return zeit0(s); };
const zeit0 = (s) => { const m = new RegExp(`(?:^|\\s)((?:heute|gestern|diese[nr]?\\s+(?:woche|monat)|letzte[nr]?\\s+(?:woche|monat)|(?:im|vom)\\s+(?:${MON})|in\\s+(?:der\\s+)?kw\\s*\\d{1,2}|dieses\\s+jahr))(?!\\p{L})`, "iu").exec(s); return m ? ` ${m[1].replace(/^vom\s/iu, "im ")}` : ""; };
const BEFEHL = /^(?:bitte\s+)?(?:trag|buch|setz|leg|gib(?!\s+mir\s+(?:mal\s+)?(?:die|den|das)\s+(?:kosten|umsatz|gewinn))|lösch|schick|schreib|sperr|nimm|änder|stell|mahn|erinner|bereite|erstell)\p{L}*\s/iu;
/** « … noch keinen Zettel abgegeben, hau den mal an » : hinter dem Komma steht der Auftrag, also ist es keine Frage. */
const AUFTRAG_DANACH = /[,.;]\s*(?:(?:und|bitte|dann|also)\s+)*(?:hau|mahn|erinner|schreib|schick|sag|ruf|trag|setz|sperr|hak|mach|gib|leg)\p{L}*\s+(?:den|die|das|ihn|sie|ihm|ihr|ihnen|denen|dem|der)(?!\p{L})/iu;
const REGELN = [
  // was unterm Strich bleibt : eine Woche, ein Monat, eine Baustelle
  [(s) => W("(?:nach\\s+abzug|unterm\\s+strich|übrig\\s?(?:ge)?blieben?|übrig|hängen(?:\\s?geblieben)?|hängenbleib\\p{L}*)").test(s) && W("bleibt|geblieben|blieb|übrig|kosten|strich|übriggeblieben").test(s) && !!zeit(s) && !W("urlaub\\p{L}*|material|stunden|tage|zimmer|betten|nachweis\\p{L}*").test(s) && !/(?:^|\s)(?:bei|baustelle|von)\s/iu.test(s), (s) => `Gewinn${zeit(s)}`],
  [(s) => /lohnt\s+sich|zahlen\s+wir\s.*\sdrauf|legen\s+wir\s.*\sdrauf|^(?:welche|wie\s+hoch\s+ist\s+(?:die|unsere))\s+marge/iu.test(s) && W("baustelle|bei|projekt").test(s) && !zeit(s), (s) => `⇢wi-f1 ${s}`],
  // der Umsatz einer Zeit, nach Kunden
  [(s) => /umsatz/iu.test(s) && /(?:aufgeteilt|aufgeschlüsselt|getrennt)\s+nach\s+(?:den\s+)?kunden|nach\s+kunden\s+(?:aufgeteilt|aufgeschlüsselt|getrennt)/iu.test(s), (s) => `⇢wi-f35 Umsatz je Kunde${zeit(s) || " dieses Jahr"}`],
  // wer noch Nachweise schuldet ; ist einer da ; reicht es für die Rechnung
  [(s) => /^wer\s/iu.test(s) && BLATT.test(s) && W("schulde[tn]?|schuldig").test(s) && !W("geld|kunde\\p{L}*|tank\\p{L}*").test(s), () => "Wer hat seinen Leistungsnachweis noch nicht abgegeben?"],
  [(s) => /^(?:ist|isch|is)\s/iu.test(s) && BLATT.test(s) && /\s(?:da|do|dou)$/iu.test(s) && !W("unterschr\\p{L}*").test(s), (s) => s.replace(/^(?:isch|is)\s/iu, "Ist ").replace(/\s(?:do|dou)$/iu, " da").replace(/\s(?:dr|dor|da)\s+(?=(?:leistungs)?nachweis)/iu, " der ").replace(/\snachweis(?!\p{L})/iu, " Leistungsnachweis") + "?"],
  [(s) => BLATT.test(s) && W("berechnen|abrechnen|in\\s+rechnung\\s+stellen").test(s) && W("fehl\\p{L}*").test(s) && !!zeit(s) && /^(?:können|kann|dürfen|darf)\s/iu.test(s), (s) => `⇢ln-f1 wochen${zeit(s)} ${s}`, ["lnb", "chefin", "master"]],
  // der Anteil am Umsatz ; ein Betrag, der noch nicht berechnet ist
  [(s) => W("(?:gesamt)?umsatz\\p{L}*").test(s) && W("anteil\\p{L}*|(?:wie\\s*viel\\s+)?prozent").test(s) && !W("marge|gewinn|lohn\\p{L}*|personal\\p{L}*|material\\p{L}*|mehr|weniger|gestiegen|gesunken|kosten").test(s), (s) => (W("kunden?|auftraggeber").test(s) ? `Umsatz je Kunde${zeit(s) || " dieses Jahr"}` : zeit(s) ? `⇢wi-f35 Umsatz je Baustelle${zeit(s)}` : `⇢wi-f8 anteil ${s}`)],
  [(s) => W("geld|summe|betrag|euro").test(s) && W(NICHT).test(s) && W("in\\s+rechnung\\s+gestellt|abgerechnet|berechnet").test(s) && !W("lohn\\p{L}*|löhne|stunden").test(s), (s) => `⇢wi-f11 betrag${zeit(s)}`],
  // was gearbeitet und noch nicht berechnet ist
  [(s) => W("gemacht|gearbeitet|geleistet|erledigt|fertig").test(s) && W(NICHT).test(s) && W("berechnet|abgerechnet|verrechnet|in\\s+rechnung\\s+gestellt|geschrieben").test(s) && !BLATT.test(s) && !W("lohn\\p{L}*|löhne|stunden").test(s), () => "Was haben wir gearbeitet und noch nicht in Rechnung gestellt?"],
  // « Umsatz je Baustelle im November » nannte die Summe der Firma statt der Liste
  [(s) => /(?:umsatz|gewinn|ergebnis)\s+(?:je|pro|nach)\s+(?:baustelle|projekt)n?(?!\p{L})/iu.test(s) && zeit(s) && !/jahr/iu.test(zeit(s)) && !W("gegen|vergl\\p{L}*|statt|vorjahr").test(s), (s) => `⇢wi-f35 ${/gewinn|ergebnis/iu.test(s) ? "Gewinn" : "Umsatz"} je Baustelle${zeit(s)}`],
  // ein Monat gegen den anderen
  [(s) => new RegExp(`(?:^|\\s)(?:${MON})\\s.*(?:besser|schlechter|stärker|schwächer)(?!\\p{L}).*(?:als|wie)\\s.*(?:${MON})`, "iu").test(s) && !W("wetter|stimmung|urlaub|krank\\p{L}*|auslastung").test(s), (s) => { const m = [...s.matchAll(new RegExp(MON, "giu"))].map((x) => gross(x[0])); return `Gewinn im ${m[0]} gegen ${m[1]}`; }],
  // Geld, das hereinkam
  [(s) => W("(?:an\\s+)?(?:geld|kohle|zahlungen|konto)").test(s) && W("reingekomma|reinkommen|reikemma|rei\\s?komma|rein|reingekommen|einjejangen|einjegangen|rein\\s?gekommen|eingegangen|angekommen").test(s) && /^(?:was|wie\s?viel|welche\p{L}*|kam|kamen|ist|is|isch)\s/iu.test(s) && !W("wann|muss|kommt|noch").test(s), (s) => `⇢wi-f30 Welche Zahlungen sind${zeit(s)} eingegangen?`],
  // wie lange es dauert, bis die Kunden zahlen
  [(s) => W("wie\\s+(?:lang\\p{L}*|schnell)|(?:nach\\s+)?wie\\s*viele?n?\\s+tage\\p{L}*").test(s) && W("kunden?|auftraggeber|gmbh|ag|kg").test(s) && W("geld|zahl\\p{L}*|bezahl\\p{L}*|überweis\\p{L}*").test(s), (s) => { const f = FIRMEN(s); return f.length ? `⇢wi-f30 Zahlt ${f.join(" schneller als ")}${f.length === 1 ? " schneller" : ""}` : "Wie lange brauchen die Kunden im Schnitt, bis sie zahlen?"; }],
  [(s) => FIRMEN(s).length === 2 && W("zahl\\p{L}*|überweis\\p{L}*").test(s) && W("schneller|langsamer|pünktlicher").test(s), (s) => `⇢wi-f30 Zahlt ${FIRMEN(s).join(" schneller als ")}`],
  // die Rangliste ist schon geordnet
  [(s) => /je\s+(?:baustelle|kunden?|projekt|monat)/iu.test(s) && /,?\s*(?:die|der|das|den)\s+(?:beste|größte|höchste|stärkste|teuerste)[nrs]?\s+(?:zuerst|zuoberst|ganz\s+oben|vorn\p{L}*)(?:\s+bitte)?\s*[.?!]*$/iu.test(s), (s) => s.replace(/,?\s*(?:und\s+)?(?:die|der|das|den)\s+(?:beste|größte|höchste|stärkste|teuerste)[nrs]?\s+(?:zuerst|zuoberst|ganz\s+oben|vorn\p{L}*)(?:\s+bitte)?\s*[.?!]*$/iu, "")],
  [(s) => /je\s+(?:baustelle|kunden?|projekt|monat)/iu.test(s) && /[,\s]+(?:bitte\s+)?(?:absteigend|der\s+größe\s+nach|nach\s+(?:der\s+)?höhe)(?:\s+(?:sortiert|geordnet))?\s*$/iu.test(s), (s) => s.replace(/[,\s]+(?:bitte\s+)?(?:absteigend|der\s+größe\s+nach|nach\s+(?:der\s+)?höhe)(?:\s+(?:sortiert|geordnet))?\s*$/iu, "")],
  // zwei Baustellen gegeneinander
  [(s) => /^(?:der\s+)?(?:gewinn|umsatz|kosten)\s+(?:von\s+)?\S.*\s(?:gegen|versus|vs\.?)\s+\S/iu.test(s) && !new RegExp(`${MON}|kw|woche|monat|jahr|quartal|\\d{4}`, "iu").test(s), (s) => { const m = /^(?:der\s+)?(gewinn|umsatz|kosten)\s+(?:von\s+)?(.+?)\s(?:gegen|versus|vs\.?)\s+(.+?)(?:\s*,.*)?$/iu.exec(s); return `Vergleich ${gross(m[1])} ${m[2]} und ${m[3]}`; }],
  // die Kosten eines Monats nach ihrer Art
  [(s) => W("kosten").test(s) && zeit(s) && W("aufgeteilt|aufgeschlüsselt|getrennt|einzeln").test(s) && W("nach|in").test(s) && [W("unterk\\p{L}*"), W("sprit|kraftstoff"), W("material"), W("lohn|löhne"), W("art\\p{L}*")].filter((r) => r.test(s)).length > 0 && !W("je|baustellen?").test(s), (s) => `Kosten je Kostenart${zeit(s)}`],
  // die Häuser : gemeint ist, was sie im Monat kosten, nicht der Anteil je Bett
  [(s) => W("unterkünfte|hotels?|pensionen|häuser|wohnungen").test(s) && zeit(s) && /^(?:was|wie\s?viel)\s/iu.test(s) && W("raus|drauf|kosten|zahlen|ausgegeben").test(s) && !W("je|pro|baustelle|bett|frei|nacht").test(s), (s) => `Was kosten uns die Unterkünfte${zeit(s)}?`, ["chefin", "master", "unterkunft", "einsatzleiter"]],
  // die Nachweise : wer unterschreibt noch nicht, welche Woche ist offen
  [(s) => W("(?:am\\s+)?längsten|schon\\s+(?:so\\s+)?lang\\p{L}*").test(s) && W("sakra|bauleit\\p{L}*|kunden?|auftraggeber|unterschrift").test(s) && (BLATT.test(s) || W("liegt|rum|ohne\\s+antwort|unterschr\\p{L}*").test(s)) && !W("dabei|schicht|im\\s+dienst|rechnung\\p{L}*|arbeitet|zahl\\p{L}*").test(s), () => "Welche Leistungsnachweise warten auf die Unterschrift des Kunden?"],
  [(s) => /^(?:kann|könnte|können|könnten|darf|dürfte|soll)\s+(?:ich|wir)\s+(?:schon\s+|jetzt\s+)*(?:die\s+|den\s+)?(?:kw\s*|woche\s+)?(\d{1,2})\s+(?:schon\s+|jetzt\s+)*(?:zumachen|schließen|abschließen|dichtmachen)(?!\p{L})/iu.test(s), (s) => `Welche Leistungsnachweise fehlen in KW ${/\d{1,2}/u.exec(s)[0]}?`, ["lnb", "chefin", "master"]],
  [(s) => /^(?:von|bei|auf|an|in)?\s*welcher\s+baustelle/iu.test(s) && BLATT.test(s) && W("fehl\\p{L}*").test(s) && W("meisten").test(s), (s) => `⇢ln-f1 orte${zeit(s)}`],
  [(s) => /^(?:in\s+)?welchen?\s+wochen?\s/iu.test(s) && BLATT.test(s) && W("offen|fehl\\p{L}*|auf|nicht\\s+(?:abgeschlossen|fertig|zu|komplett)").test(s), (s) => `⇢ln-f1 wochen${zeit(s)}`],
  [(s) => /^welche\s/iu.test(s) && BLATT.test(s) && W("fehl\\p{L}*|offen|ausstehend\\p{L}*").test(s) && !W("unterschr\\p{L}*|von|für|bei|in\\s+(?!den)\\p{L}+|schulung\\p{L}*|person\\p{L}*|ablauf\\p{L}*").test(s.replace(new RegExp(`im\\s+(?:${MON})`, "iu"), "")) && (new RegExp(`im\\s+(?:${MON})(?!\\p{L})`, "iu").test(s) || W("insgesamt|überhaupt|(?:letzten|vergangenen)\\s+(?:\\p{L}+\\s+)?wochen").test(s)), (s) => `⇢ln-f1 wochen${zeit(s)}`],
  [(s, o) => !!eine(s, o) && (BLATT.test(s) || (o.drole === "lnb" && !W("schlüssel|material|antrag|auto|urlaub").test(s))) && W("abgegeben|eingereicht|geschickt|abgeliefert").test(s) && W("alles|alle|hälfte|schon|noch").test(s) && /^(?:der|die|hat|ist|und)\s/iu.test(s), (s, o) => `Welche Leistungsnachweise fehlen von ${eine(s, o)}?`],
];
/** Genau eine Person steht im Satz, mit vollem Namen oder mit einem Vornamen, den es nur einmal gibt. */
function eine(s, { namen = [] }) { const k = ` ${s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ")} `, l = namen.filter((n) => { const t = String(n || "").toLowerCase().split(/[^\p{L}\d]+/u).filter((x) => x.length > 2); return t.length && (k.includes(` ${t.join(" ")} `) || t.some((x) => k.includes(` ${x} `) && namen.filter((m) => String(m || "").toLowerCase().split(/[^\p{L}\d]+/u).includes(x)).length === 1)); }); return l.length === 1 ? l[0] : ""; }
/** o : { drole, namen }. */
export function frageKlar(satz, o = {}) {
  const s = String(satz || "").replace(/\s+/gu, " ").trim(); if (!s || s.length > 200 || s.startsWith("⇢") || BEFEHL.test(s) || AUFTRAG_DANACH.test(s) || !o.drole || o.drole === "mitarbeiter") return satz;
  const kern = s.replace(/^(?:(?:sag\s+mal|sagt\s+mal|hey|du|wily|also|und|na|mal)[\s,]+)+/iu, "").replace(/[\s.?!]+$/u, ""); for (const [wenn, neu, wer] of REGELN) if ((!wer || wer.includes(o.drole)) && wenn(kern, o)) return neu(kern, o); return satz;
}
