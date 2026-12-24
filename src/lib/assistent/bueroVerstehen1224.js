// JOSAN · DAS BÜRO SPRICHT, WIE ES SPRICHT (MA-1, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
// 245 phrases du bureau écrites sans le code (examen de Z0, listes à l'aveugle) : « was ham wir november umgesetzt » ouvrait le Wochenplan, « offene posten liste » donnait les places libres du plan.
//   · les mots deviennent des idées (woerterbuch1224.js#BUERO_WORTE, dialecte, fautes, six langues) ; les noms de la maison restent des noms ;
//   · une règle nomme les idées qu'il lui faut et celles qu'elle admet. Une idée de trop, deux mots inconnus, un verbe d'ordre : rien ici, les lecteurs d'avant répondent ;
//   · le résultat « ⇢id phrase » désigne la question exacte (erkennen.js#ZIEL_MARKE) ; le droit reste celui de la question.
import { BREIT, BUERO_WORTE, KEIN_NAME } from "./woerterbuch1224.js"; import { flachSatz } from "./gesprochenSieben1224.js"; import { fastGleich } from "./grammatik.js";

const GENAU = new Map(), ANFANG = [], ENDUNG = [], MEHR = new Map(); let LANG = 1;
for (const [idee, zeile] of Object.entries(BUERO_WORTE)) for (const w of zeile.split("|")) {
  if (w.includes(" ")) { const k = w.split(" "); LANG = Math.max(LANG, k.length); if (!MEHR.has(k[0])) MEHR.set(k[0], []); MEHR.get(k[0]).push([k, idee]); }
  else if (w.endsWith("*")) ANFANG.push([w.slice(0, -1), idee]); else if (w.startsWith("*")) ENDUNG.push([w.slice(1), idee]); else { if (!GENAU.has(w)) GENAU.set(w, []); if (!GENAU.get(w).includes(idee)) GENAU.get(w).push(idee); }
}
for (const l of MEHR.values()) l.sort((a, b) => b[0].length - a[0].length); ANFANG.sort((a, b) => b[0].length - a[0].length);
const LANGE = [...GENAU].filter(([w, i]) => w.length >= 6 && !i.includes("fuell") && !i.includes("TU")), ZEIT = /^(?:\d[\d.:]*|kw\d*|kw|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|jan|feb|mrz|apr|jun|jul|aug|sept?|okt|nov|dez|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|mo|di|mi|do|fr|sa|so|montags|sonntags|heut\w*|morgen|morgn|ubermorgen|gestern|gestan|vorgestern|woche|wochn|wo|we|wochenende|monat|monats|monate|monatn|jahr|jahres|jahre|heuer|quartal|q[1-4]|fruh|abend|abends|mittag\w*|nachts?|tag|tage|tagen|tags|letzt\w*|nachst\w*|vorig\w*|kommend\w*|vergangen\w*|laufend\w*|anfang|mitte|silvester|neujahr|weihnachten|ostern|pfingsten|today|tomorrow|yesterday|week|weekend|month|year|friday|monday|saturday|sunday|semaine|mois|demain|matin|aujourd|hui|hier|bugun|yarin|dun|hafta\w*|ay|ayin|dzis\w*|jutro|wczoraj|tydzien|tygod\w*|miesiac\w*|azi|maine|ieri|saptaman\w*|luna|anul|naher|na)$/;

const KENNZEICHEN = /(?:^|\s)[A-ZÄÖÜa-zäöü]{1,3}-[a-z]{1,2}[ -]?\d{1,4}\b/iu;
/** Was im Satz auseinander steht : « läuft … aus », « kam … rein ». */
const TRENNEN = [[/\b(?:geht|gehts)\b(.{0,30}?)\slos(?=\s*(?:$|[?!.,]))/iu, "losgeht$1"], [/\bf(?:a|ä|ae)ng(?:t|en)\b(.{0,40}?)\san(?=\s*(?:$|[?!.,]))/iu, "anfangen$1"], [/\bl(?:ä|ae|a)uf(?:t|en)\b(.{0,50}?)\s(?:aus|ab)(?=\s*(?:$|[?!.,]))/iu, "auslaufen$1"], [/\b(?:kam|kamen)\b(.{0,40}?)\s(?:rein|herein)(?=\s*(?:$|[?!.,]))/iu, "reinkam$1"], [/\b(?:zieht|ziehen)\b(.{0,40}?)\saus(?=\s*(?:$|[?!.,]))/iu, "auszug$1"], [/\bflatterband\b/giu, "Absperrband"], [/\bflex\b/giu, "Winkelschleifer"]];
const zusammen = (s) => TRENNEN.reduce((t, [re, neu]) => t.replace(re, neu), String(s));
/** Die Ideen eines Satzes. `fremd` : Wörter, die niemand kennt. */
export function ideen(text, woerter = null) {
  const w = flachSatz(zusammen(text)).split(" ").filter(Boolean), da = new Map(), fremd = [], namen = []; let zeit = false; const nimm = (l, i) => { for (const x of l) if (x !== "fuell") { if (!da.has(x)) da.set(x, []); da.get(x).push(i); } };
  const teil = (namen) => new Set((namen || []).flatMap((n) => flachSatz(n).split(" ")).filter((x) => x.length > 2 && !/^\d+$/.test(x) && !/^(?:bahnhof|strecke|tunnel|gmbh|station)$/.test(x)));
  const leute = teil(woerter && woerter.personen), orte = teil(woerter && woerter.baustellen), kunden = teil(woerter && woerter.kunden), kfz = KENNZEICHEN.test(String(text));
  const ort = (x) => orte.has(x) || (x.length > 5 && [...orte].some((o) => fastGleich(x, o))), mensch = (x) => leute.has(x) || (x.length > 4 && x.endsWith("s") && leute.has(x.slice(0, -1)));
  const ganze = [...((woerter && woerter.baustellen) || []).map((n) => [flachSatz(n).split(" "), "ORT"]), ...((woerter && woerter.personen) || []).flatMap((n) => { const k = flachSatz(n).split(" "); return [[k, "PERSON"], [[...k].reverse(), "PERSON"]]; })].filter(([k]) => k.length > 1);   // « Gleis Beispiel » ist die Baustelle, nicht Ben Beispiel
  for (let i = 0; i < w.length;) {
    const voll = ganze.find(([k]) => k.every((t, j) => w[i + j] === t)); if (voll) { nimm([voll[1]], i); i += voll[0].length; continue; }
    const x = w[i], m = (MEHR.get(x) || []).find(([k]) => k.every((t, j) => w[i + j] === t)); if (m) { nimm([m[1]], i); i += m[0].length; continue; }
    if (mensch(x)) nimm(["PERSON"], i); else if (ort(x)) nimm(["ORT"], i); else if (kunden.has(x)) nimm(["KUNDNAME"], i); else if (GENAU.has(x)) { nimm(GENAU.get(x), i); if (ZEIT.test(x)) zeit = true; } else if (ZEIT.test(x)) zeit = true;
    else { const a = ANFANG.find(([s]) => x.startsWith(s) && (s.length > 3 || x.length <= s.length + 3)) || ENDUNG.find(([s]) => x.endsWith(s)) || (x.length >= 6 ? LANGE.find(([s]) => s[0] === x[0] && fastGleich(x, s)) || ANFANG.find(([s]) => s.length >= 7 && s[0] === x[0] && fastGleich(x.slice(0, s.length), s)) : null);
      if (a) nimm(Array.isArray(a[1]) ? a[1] : [a[1]], i); else if (!(kfz && x.length <= 3) && !(i && /^(?:haus|pension|hotel|projekt|unterkunft)$/.test(w[i - 1]))) { fremd.push(x); if (/^(?:vom|von|bei|beim|fur|mit)$/.test(w[i - 1] || "")) namen.push(x); } }
    i += 1;
  }
  for (const i of da.get("PERSON") || []) for (const k of [i - 1, i + 1]) if (w[k] && fremd.includes(w[k])) namen.push(w[k]);   // « Muster Karl » : ein anderer, nicht Max Muster
  if (kfz) nimm(["AUTO"], 0); return { da, fremd, namen, zeit, w };
}

const alle = null;
/** « ! » : diese Regel geht vor den Lesern von gestern, die am selben Wort hängen blieben (« Geld » beim Tanken, « Woche » beim Plan). Alle anderen lesen nur, was sonst niemand versteht.
 *  [Frage, nötig (« A/B » : eins davon), erlaubt, nur für, dazu]. Was fast jede Frage begleitet (WER, VIEL, WANN …), ist immer erlaubt ; PERSON, ORT, KUNDNAME nur, wo die Antwort sie liest. */
const REGELN = [
  ["!wi-f13", "KUNDE GELDW MEIST", "", ["chefin"]], ["!lohn-f17", "STDSATZ PERSON", "GELDW LOHN", alle, "stundensatz"], ["!koo-f7", "KRANK VIEL PERSON", "STD", alle, "krankheit"], ["!koo-f7", "LN STD PLAN", "BAUST AENDER ARBEIT", alle, "lnstunden"], ["!koo-f7", "BAUST AUDIT LANGST/FEHL", "", ["qm", "chefin", "master"], "kontrolle"], ["!qm-f13", "AUDIT ABWEICH", "OFFEN LETZT"], ["!nb-f7", "SPRIT FEHL SCHICHT", "TANKBEL", ["kraftstoff", "chefin", "master"]],
  ["nb-f2", "ANFANG WANN", "SCHICHT ORT ARBEIT BAUST"], ["sys-f3", "RECHTE PERSON", ""], ["plan-f2", "SIPO/FUNKT FREIW", "LEUTE NACHT"], ["pers-f3", "PERSON SAKRA/SIPO/FUNKT", "ARBEIT NACHWEIS"], ["plan-f1", "ORT WER", "ARBEIT NACHT SCHICHT"], ["mat-f9", "ART", "VIEL FEHL BESTAND LAGER", ["material"]], ["pro-f6", "BAUST ENDE", "BALD"], ["pers-f9", "LEUTE ANGESTELLT VIEL", ""],
  // Geld
  ["!wi-f10", "UNBEZAHLT", "RECHN KUNDE KUNDNAME GELDW SCHULD FAELLIG OFFEN BEZAHLT"], ["!wi-f10", "RECHN OFFEN/FAELLIG/BEZAHLT", "KUNDE KUNDNAME GELDW POSTEN"], ["!wi-f10", "KUNDNAME BEZAHLT", "RECHN GELDW KUNDE"], ["wi-f10", "KUNDE GELDW FAELLIG/OFFEN", "SCHULD"], ["wi-f10", "FAELLIG", "", ["lnb"]],
  ["wi-f14", "RECHN LANGST", "OFFEN KUNDE"], ["wi-f11", "BAUST RECHN FEHL", "KUNDE"], ["wi-f13", "KUNDE UMSATZ/GELDW MEIST", ""], ["!wi-f3", "VERGL SPRIT", "KOST"], ["wi-f12", "KOST VERGL", "AUTO"], ["koo-f7", "PRUEFT MAT/ART", "FAELLIG NAECHST", alle, "geraetepruefung"],
  ["!wi-f8", "UMSATZ", "GELDW VIEL KUNDNAME ORT BAUST PROJ RECHN"], ["wi-f2", "MARGE SCHLECHT/WARUM", "PROJ BAUST ORT"], ["wi-f1", "MARGE", "PROJ BAUST ORT GELDW"], ["wi-f2", "PROJ/BAUST SCHLECHT", "GELDW MARGE"],
  ["wi-f4", "KOST ZUORDN", "BAUST"], ["wi-f5", "KOST AUFFAELL", ""], ["wi-f15", "KOST ORT", "BAUST GELDW"], ["!wi-f15", "BAUST GELDW/KOST MEIST", "KOST GELDW", alle, "teuerste"], ["wi-f9", "KOST", "GELDW MEIST", ["chefin", "master", "statistiker"]], ["wi-f16", "KOST FEHL", ""], ["wi-f6", "STD KUNDE/KUNDNAME", "BAUST"],
  // Lohn
  ["lohn-f17", "STDSATZ FEHL", "LEUTE"], ["lohn-f14", "LOHN PERSON", "GELDW KOST"], ["lohn-f20", "LOHN AUSGEB/RAUS/FEHL", "LEUTE"], ["lohn-f16", "LOHN FREIGEB", "OFFEN LEUTE"], ["lohn-f13", "WARUM LOHN", "PERSON GELDW AENDER"],
  ["lohn-f10", "DATEV", "RAUS FERTIG LOHN DOK NEU"], ["lohn-f15", "VORSCHUSS", "PERSON OFFEN GELDW FEHL LEUTE"], ["lohn-f19", "SPESEN", "KOST GELDW PERSON"], ["lohn-f8", "UEBER", "LEUTE MEIST PERSON STD"], ["lohn-f5", "ZUSCHLAG", "PERSON NACHT FERTIG AUFFAELL"], ["lohn-f21", "ZUSCHLAG WER", "LEUTE NACHT FEIERTAG AUSGEB"], ["!lohn-f22", "FEIERTAG ARBEIT", "WER LEUTE"],
  ["lohn-f4", "ISTZEIT", "FEHL OFFEN LEUTE STD"], ["lohn-f4", "STD FEHL WER", "LEUTE ISTZEIT"], ["lohn-f18", "STD REKLA", "OFFEN LEUTE"], ["lohn-f11", "LN FEHL LEUTE", ""], ["lohn-f12", "LOHN OFFEN", "FEHL", ["lohn"]], ["lohn-f2", "LOHN FERTIG", "OFFEN"], ["lohn-f1", "LOHN AUFFAELL", ""],
  // Leute
  ["!pers-f20", "UNBEZFREI", "LEUTE WER URLAUB"], ["!pers-f19", "KRANK VIEL", "LEUTE PERSON STD MEIST"], ["!pers-f19", "KRANK MEIST/VERGL", "LEUTE STD"], ["!pers-f22", "AU FEHL", "LEUTE KRANK"], ["pers-f5", "RESTURL", "PERSON LEUTE URLAUB UEBRIG"], ["pers-f5", "URLAUB UEBRIG", "PERSON LEUTE"],
  ["pers-f6", "ANTRAG OFFEN/NEU/FREIGEB", "URLAUB LEUTE OFFEN PERSON"], ["pers-f6", "URLAUB FREIGEB/OFFEN", "ANTRAG LEUTE PERSON AUSGEB"], ["plan-f8", "URLAUB", "LEUTE WEG FREIW GENEHM KRANK PERSON"], ["plan-f8", "KRANK", "LEUTE WEG URLAUB PERSON FEHL"], ["plan-f8", "WEG", "LEUTE FEHL ZUVIEL"],
  ["pers-f16", "GEBURT", "LEUTE PERSON BALD NAECHST"], ["pers-f11", "TELNR PERSON", ""], ["pers-f15", "SEIT PERSON", "ARBEIT"], ["pers-f21", "AUSTRITT", "LEUTE"], ["pers-f10", "NEU LEUTE", "ANGESTELLT"], ["pers-f9", "ANGESTELLT", "LEUTE VERTRAG"], ["pers-f18", "VERTRAG FEHL/UNTERS", "LEUTE"], ["pers-f23", "FOTO FEHL", "LEUTE"],
  ["pers-f12", "EH", "NACHWEIS LEUTE ABLAUF"], ["pers-f2", "PLANBAR", "LEUTE"], ["pers-f3", "PLANBAR PERSON", "FEHL"], ["pers-f3", "PERSON NACHWEIS FEHL/ABLAUF", "ARBEIT FEHL SAKRA SIPO"], ["pers-f1", "NACHWEIS ABLAUF/BALD/FAELLIG/NAECHST", "LEUTE SAKRA SIPO ABLAUF BALD ENDE"], ["pers-f8", "UNTERW ENDE/ABLAUF/NAECHST", "LEUTE"], ["pers-f4", "UNTERW", "FEHL LEUTE ORT BAUST OFFEN WEG"],
  ["pers-f14", "SAKRA/SIPO/FUNKT VIEL", "LEUTE"], ["!pers-f14", "SAKRA/SIPO/FUNKT ARBEIT WER", "LEUTE"], ["!pers-f17", "PSA", "AUSGEB FEHL LEUTE PERSON"], ["pers-f7", "PSA KOST", "GELDW"],
  // Plan
  ["plan-f23", "SAKRA FREIW", "LEUTE"], ["plan-f20", "SAKRA FEHL", "SCHICHT BAUST"], ["plan-f2", "FREIW WER", "LEUTE ARBEIT"], ["plan-f2", "FREIW LEUTE", "ARBEIT"], ["plan-f17", "FREIW PERSON", ""], ["plan-f29", "GENUG LEUTE/SAKRA/SIPO", "PLAN ARBEIT"], ["plan-f5", "RUHE", "LEUTE FEHL PERSON"], ["plan-f30", "ZUVIEL ARBEIT", "LEUTE STD"],
  ["plan-f21", "DOPPELT SCHICHT/ARBEIT", "LEUTE"], ["plan-f4", "BEST", "SCHICHT PLAN LEUTE FEHL"], ["plan-f24", "PLAN RAUS", "FERTIG LEUTE"], ["plan-f10", "PLAN AENDER", ""], ["plan-f28", "PLAN FERTIG", "WOCHE"], ["plan-f6", "POSTEN OFFEN/FEHL/FREIW", "BAUST SCHICHT PLAN FEHL ARBEIT ORT"], ["!plan-f6", "WO FEHL LEUTE/WER", "BAUST"], ["plan-f26", "PROZENT POSTEN", "ARBEIT"],
  ["plan-f1", "WER ARBEIT", "LEUTE BAUST ORT SCHICHT NACHT"], ["plan-f1", "PERSON ARBEIT", "WO BAUST ORT"], ["plan-f1", "PERSON WO", "ARBEIT BAUST"], ["plan-f1", "LEUTE ORT", "ARBEIT VIEL BAUST"], ["plan-f1", "LEUTE ARBEIT", "VIEL BAUST"], ["plan-f1", "ORT NACHT/SCHICHT WER", "ARBEIT"], ["plan-f16", "MITWEM PERSON", "ARBEIT"], ["plan-f12", "STD PERSON", "ARBEIT PLAN"], ["plan-f25", "BAUST LEUTE MEIST", ""], ["plan-f18", "STD MEIST", "LEUTE ARBEIT"],
  ["plan-f11", "BAUST VIEL", "ARBEIT"], ["plan-f13", "SCHICHT VIEL", ""], ["plan-f14", "ADRESSE ORT/BAUST", "ORT BAUST"], ["plan-f9", "NACHT PERSON", "VIEL ARBEIT SCHICHT"], ["plan-f27", "WEG VIEL", "SCHICHT"],
  // LN
  ["!ln-f9", "LN UNTERS", "KUNDE FEHL OFFEN WARTEN"], ["ln-f9", "KUNDE UNTERS", "FEHL OFFEN LANGST"], ["ln-f1", "LN FEHL", "BAUST LEUTE ORT AUSGEB OFFEN"], ["ln-f2", "LN ABGEL", "WARUM KUNDE"], ["ln-f6", "KUNDE ABGEL MEIST", "LN"], ["ln-f8", "LN RAUS", "KUNDE"], ["ln-f7", "LN MEIN", "OFFEN", ["lnb"]], ["ln-f4", "LN ORT", "STAND FERTIG WO BAUST"], ["ln-f11", "LN VIEL", ""], ["ln-f12", "LN FERTIG RECHN", ""], ["ln-f13", "ANR FEHL", "BAUST LN"], ["ln-f3", "SCAN ZUORDN", "BAUST LN"], ["ln-f1", "LN OFFEN/FAELLIG", "BAUST"],
  // Fuhrpark
  ["!fz-f3", "TUEV FEHL", "AUTO"], ["fz-f3", "TUEV", "AUTO ABLAUF BALD FAELLIG FEHL NAECHST"], ["fz-f12", "VERSICH", "AUTO FEHL"], ["fz-f14", "BUSSG", "AUTO OFFEN NEU"], ["!fz-f4", "FUEHRER", "ABLAUF BALD LEUTE OFFEN FAELLIG FEHL"], ["fz-f9", "KM AUTO", "MEIST VIEL"], ["fz-f13", "WERKST KOST", "AUTO GELDW"], ["fz-f10", "WERKST WANN", "AUTO NAECHST"], ["fz-f8", "WERKST AUTO", "WO"], ["!fz-f7", "SCHADEN", "AUTO OFFEN NEU"], ["fz-f15", "SITZE", "AUTO VIEL LEUTE"],
  ["fz-f6", "AUTO WER", "FAEHRT WO AUSGEB"], ["fz-f6", "AUTO PERSON", "FAEHRT WO"], ["fz-f1", "AUTO FREIW", "ORT"], ["fz-f5", "AUTO KOST", "GELDW MEIST"], ["fg-f1", "FAEHRT WANN/WER/WO", "LANGST AUTO", ["fahrgemeinschaft"]], ["fg-f1", "MITFAHR", "WER FAEHRT AUTO LEUTE"], ["fg-f9", "GENUG AUTO LEUTE", "SITZE"],
  // Sprit
  ["fuel-f2", "TANKBEL FEHL", "LEUTE BELEG"], ["fuel-f7", "TANKBEL OFFEN/NEU", "BELEG"], ["fuel-f3", "SCHULD BELEG/TANKBEL", "LEUTE"], ["fuel-f1", "TANKANF", "OFFEN NEU FREIGEB"], ["fuel-f9", "TANKANF ABGEL", ""], ["fuel-f6", "SPRIT MEIST", "LEUTE LITER"], ["fuel-f8", "LITER", "SPRIT VIEL"], ["fuel-f5", "SPRIT AUFFAELL", ""], ["fuel-f4", "SPRIT KOST/GELDW", "AUTO ORT BAUST VERGL"], ["fuel-f2", "BELEG FEHL", "SPRIT LEUTE", ["kraftstoff"]],
  // Unterkunft
  ["unt-f2", "BETT/HAUS FREIW", "ORT BETT HAUS"], ["unt-f1", "BETT/HAUS BRAUCH/FEHL", "LEUTE BETT HAUS"], ["!unt-f12", "WOHNT", "WER WO LEUTE HAUS BETT"], ["unt-f12", "HAUS WER", "WOHNT"], ["unt-f12", "HAUS LEUTE", "WOHNT VIEL"], ["unt-f3", "PERSON WOHNT/HAUS", "WO HAUS"], ["unt-f11", "ADRESSE HAUS", ""], ["unt-f13", "VERMIET", "HAUS TELNR"], ["unt-f14", "KAUTION", "HAUS GELDW OFFEN BEZAHLT ZURUECK"], ["unt-f9", "MIETE OFFEN/UNBEZAHLT/FAELLIG", "HAUS VERMIET RECHN BEZAHLT"], ["unt-f9", "VERMIET RECHN", "OFFEN FAELLIG"], ["unt-f8", "AUSZUG", "WER HAUS LEUTE"], ["unt-f15", "KUENDIG HAUS", ""], ["unt-f7", "HAUS ENDE/ABLAUF", "BALD VERTRAG MIETE NAECHST"], ["unt-f17", "HAUS NACHT KOST", "GELDW"], ["unt-f10", "HAUS KOST", "MIETE GELDW MEIST"], ["unt-f10", "MIETE", "HAUS VIEL KOST GELDW"],
  // Material
  ["mat-f7", "WENIG MAT/LAGER", "MAT LAGER BESTAND ART"], ["mat-f8", "DEFEKT MAT/LAGER", "MAT LAGER WERKZEUG"], ["mat-f2", "ZURUECK FAELLIG", "MAT ART LEUTE"], ["mat-f13", "ZURUECK MAT", "LAGER"], ["mat-f11", "RAUSGEHT MAT", "LAGER"], ["mat-f10", "MAT LAGER VIEL", ""], ["mat-f15", "BAUST MAT MEIST", ""], ["mat-f3", "SCHICHT MAT FEHL", ""], ["mat-f9", "ART BESTAND/VIEL/GENUG/LAGER", "FEHL BRAUCH ORT BESTAND"], ["mat-f4", "ART WER", "ZURUECK RAUSGEHT AUSGEB"], ["mat-f12", "ART WO", "ORT"], ["mat-f8", "ART DEFEKT", "WERKST"], ["mat-f11", "MAT ORT", "RAUSGEHT WO"],
  // Qualität
  ["qm-f2", "MASSN FAELLIG", "OFFEN VIEL"], ["qm-f12", "MASSN WER", "OFFEN"], ["qm-f11", "MASSN WIRK", ""], ["qm-f4", "WIRK", "OFFEN MASSN"], ["qm-f2", "MASSN", "OFFEN VIEL FERTIG"], ["qm-f8", "REKLA", "KUNDE OFFEN NEU VIEL"], ["qm-f9", "AUDIT WANN/NAECHST", ""], ["qm-f13", "AUDIT", "OFFEN LETZT"], ["qm-f10", "UNFALL", "VIEL LEUTE NEU"], ["qm-f14", "ABWEICH NEU", ""], ["qm-f3", "ABWEICH ORT", "OFFEN BAUST"], ["qm-f1", "ABWEICH", "OFFEN VIEL BAUST"], ["qm-f6", "LEHRE", "ABWEICH BAUST"],
  // Projekte
  ["pro-f8", "ANGEBOT", "OFFEN KUNDE NEU"], ["pro-f16", "NACHTR FREIGEB", "KUNDE"], ["pro-f4", "NACHTR", "OFFEN FAELLIG VIEL UNTERS KUNDE"], ["pro-f9", "PROJANF", "NEU KUNDE"], ["pro-f9", "ANFRAGE NEU", "KUNDE", ["projektmanager"]], ["pro-f13", "BETRA", "WANN BAUST"], ["pro-f14", "BUDGET", "PROJ BAUST BALD WENIG FAELLIG STD"], ["pro-f6", "PROJ ENDE/ABLAUF", "BALD NAECHST"], ["pro-f7", "KUNDE MEIST PROJ", ""], ["pro-f15", "PROJ KUNDNAME", "VIEL"], ["pro-f3", "ORT STAND", "PROJ BAUST"], ["pro-f11", "PROJ STAND/ARBEIT/ABLAUF", ""],
  // Betrieb
  ["koo-f1", "AUFG MEIN", "OFFEN FAELLIG WICHTIG"], ["koo-f3", "AUFG FAELLIG", "OFFEN"], ["koo-f3", "FAELLIG", ""], ["koo-f3", "WICHTIG", "LAGE"], ["koo-f4", "ENTSCH", "OFFEN MEIN"], ["koo-f6", "ZIEL", "STAND"], ["koo-f5", "AUFG MEIST/ZUVIEL WER", "LEUTE"], ["sys-f4", "ONLINE", "WER LEUTE SYSTEM"], ["sys-f2", "AENDER", "LAGE"], ["dok-f7", "HOCHGEL", "DOK NEU"], ["dok-f6", "DOK ZUORDN", ""],
].map(([id, noetig, darf, nur = alle, dazu = ""]) => { const n = noetig.split(" ").map((x) => x.split("/")); return { id: id.replace("!", ""), stark: id[0] === "!", n, darf: new Set([...n.flat(), ...darf.split(" "), "WER", "VIEL", "WANN", "BRAUCH", "MEIN", "LAGE", "STAND", "SEIT"]), nur, dazu }; });
/** Diese Ideen darf nie jemand übergehen : fehlt die Regel dafür, liest hier niemand. */
const LEICHT = new Set(["WO", "GELDW", "LEUTE", "NEU", "FERTIG", "AUSGEB", "NAECHST", "FAEHRT", "ARBEIT", "SYSTEM", "UEBRIG", "ABLAUF"]);
/** « der linus », « dem kombi 4 » : der Artikel gehört nicht zum Namen. Und die Wörter aus dem Dialekt stehen danach so da, wie sie die Leser kennen. */
export const ohneArtikel = (text, woerter = null) => { const l = new Set(((woerter && woerter.personen) || []).flatMap((n) => flachSatz(n).split(" ")).filter((x) => x.length > 2)); return String(text).replace(/(^|\s)(?:der|die|dem|den|da|dr|vom|beim)\s+([\p{L}-]{3,})/giu, (alles, vor, wort) => (l.has(flachSatz(wort)) || l.has(flachSatz(wort).replace(/s$/, "")) ? `${vor}${/^vom$/i.test(alles.trim().split(/\s/)[0]) ? "von " : ""}${wort}` : alles)); };

/** → « ⇢id Satz » oder null. Reicht der ganze Satz nicht (« …, steh hier im Dunkeln »), zählt der eine Teil, der eine Frage ist ; steht ein Auftrag darin, keiner. */
export function bueroZiel(text, woerter = null, drole = null, nurStark = false) {
  const roh = String(text == null ? "" : text).trim(); if (!drole || roh.length < 4 || roh.length > 160 || roh.startsWith("⇢")) return null;
  const x = ideen(roh, woerter); if (x.da.has("TU")) return null; const g = ziel(roh, x, drole, woerter, nurStark); if (g || nurStark) return g;
  const teile = roh.split(/\s*[,;?!]\s+/u).filter((s) => s.trim().split(/\s+/u).length > 2); if (teile.length < 2 || teile.length > 3) return null;
  const l = [...new Set(teile.map((s) => ziel(s, ideen(s, woerter), drole, woerter)).filter(Boolean))]; return l.length === 1 ? l[0] : null;
}
function ziel(roh, x, drole, woerter, nurStark = false) {
  const da = [...x.da.keys()]; if (!da.length || x.namen.length) return null;
  const doppelt = (k) => x.da.get(k).every((i) => da.some((o) => o !== k && x.da.get(o).includes(i)));   // dasselbe Wort, zwei Ideen : es reicht, wenn eine passt
  let best = null;
  for (const r of REGELN) {
    if (r.nur && !r.nur.includes(drole)) continue; if (!r.n.every((g) => g.some((k) => x.da.has(k)))) continue;
    const extra = da.filter((k) => !r.darf.has(k) && !doppelt(k)); if (extra.some((k) => !LEICHT.has(k))) continue; const kosten = extra.length + x.fremd.length * 1.5;
    if (kosten > (da.length > 2 ? 1.5 : da.length > 1 ? 1 : 0)) continue; const wert = r.n.length * 2 - kosten; if (!best || wert > best.wert) best = { id: r.id, wert, dazu: r.dazu, stark: r.stark };
  }
  if (best && best.id === "koo-f7" && (best.stark || !nurStark)) return `⇢koo-f7 ${best.dazu}`;   // was die App nicht führt : der Name ändert nichts daran
  return best && (best.stark || !nurStark) ? `⇢${best.id} ${best.dazu ? `${best.dazu} ` : ""}${ohneArtikel(zusammen(roh), woerter)}` : null;
}

const ALLTAG = new Set([...KEIN_NAME, ...Object.values(BREIT.de).flatMap((x) => x.split("|")).filter((x) => !x.includes(" "))]), WORTENDE = /.{3}(?:ung|ungen|heit|keit|schaft|tion|tionen|ieren|iert|lich|liche|lichen|ig|ige|igen|isch|ische|ischen|bar|los|zettel|schein|nummer|stunde|stunden|woche|platz|geld|kosten|liste)$/u;
/** Was vom vermuteten Namen übrig bleibt, wenn die Alltagswörter weg sind : « elif rumgemacht » → « elif », « gern » → "". Groß geschrieben mitten im Satz zählt nur die Liste, nicht die Endung (« Hartig » kann jemand heißen). */
export function nurName(name) {
  return String(name || "").split(/\s+/u).filter((w) => { const f = flachSatz(w); if (!f || /^\d/.test(f)) return false; if (ALLTAG.has(f) || (GENAU.has(f) && !/^\p{Lu}/u.test(w)) || (GENAU.get(f) || []).includes("fuell")) return false; return /^\p{Lu}/u.test(w) || !(WORTENDE.test(f) || ANFANG.some(([s]) => s.length > 4 && f.startsWith(s))); }).join(" ");
}
