// WAS DAS QUALITÄTSMANAGEMENT SAGT, WIE ES SPRICHT (Z3, 25.12.2026 ; ratés du passage 3 de Z0). PUR. Clé `josan:zwilling_eins_1223`, appelé par unterwegs.js avant les autres lecteurs.
// La phrase parlée, dialecte compris, devient la phrase que le geste lit ; la carte, le droit, ce qui manque et le « Ja » restent ceux du geste. Deux ordres dans une phrase : deux boutons, aucun n'est perdu en silence.
import { txt, klein, maVon, orteIm, datumZahlen, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const MN = "ma(?:ß|ss)nahme", M = "(?:mangel|abweichung)", gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), weg = (s) => gross(txt(s).replace(/^[\s,:;.-]+|[\s,:;.!-]+$/gu, ""));
const FRAGT = /\?\s*$|^(?:wer|wen|wem|was|wie|wo|wann|warum|wieso|weshalb|welche\p{L}*|gibt|ist|sind|hat|haben|zeig\p{L}*|kann|darf)(?!\p{L})/iu;
/** Süddeutsch und österreichisch → das Wort, das die Leser kennen. Eine Zahl oder ein Name ändert sich nie. */
const REDE = [[/j[äa]nner/giu, "Januar"], [/feber/giu, "Februar"], [/m(?:ia|a)\s+uns/giu, "wir uns"], [/(?:ned|net)/giu, "nicht"], [/gs(?:ehn|egn|ehen)/giu, "gesehen"], [/hab\s+i/giu, "habe ich"], [/hint\s+und\s+vorn/giu, "hinten und vorn"], [/z(?=\s+(?:früh|spät|viel|wenig|hoch|nah))/giu, "zu"], [/san/giu, "sind"], [/is/giu, "ist"], [/heit|heut/giu, "heute"], [/drum/giu, "darum"], [/uhr\s+neun|neun\s+uhr/giu, "09:00 Uhr"], [/acht\s+uhr/giu, "08:00 Uhr"], [/zehn\s+uhr/giu, "10:00 Uhr"], [/im\s+tunnel/giu, "im Tunnel"]].map(([re, w]) => [new RegExp(`\\b(?:${re.source})(?!\\p{L})`, "giu"), w]);
const TAGNAME = /\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?!\p{L})/gu;
/** Auch hinter dem Doppelpunkt werden Monate zu Zahlen ; Wochentage groß. */
const zahlen = (s) => datumZahlen(s.replace(/:(?=\s)/gu, "\u2236")).replace(/\u2236/gu, ":").replace(TAGNAME, (x) => gross(x));
const klar = (s) => zahlen(REDE.reduce((x, [re, w]) => x.replace(re, w), s).replace(/\bmitte\s+(?=(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?!\p{L}))/giu, "15. "));
const ALLGEMEIN = new Set(["bahnhof", "gleis", "baustelle", "strecke", "halle"]), W = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** Die eine Baustelle des Satzes, ganz oder mit einem Wort, das nur ihr gehört ; mit dem Wort, das gesagt wurde. */
function ortIm(s, welt) {
  const alle = orteIm(welt), k = klein(s), ganz = alle.find((x) => k.includes(klein(x))); if (ganz) return { ort: ganz, wort: ganz };
  const w = W(s), t = alle.flatMap((x) => W(x).filter((y) => y.length >= 5 && !ALLGEMEIN.has(y) && w.includes(y)).slice(0, 1).map((wort) => ({ ort: x, wort }))); return t.length === 1 ? t[0] : null;
}
const ohneOrt = (s, o) => (o ? s.replace(new RegExp(`(?:^|[^\\p{L}])(?:(?:in|im|auf|bei|von|vom|der|dem|die|baustelle)\\s+)*${o.wort.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?!\\p{L})\\s*[,:]?`, "iu"), " ") : s);
const eine = (s, welt) => { const { personen } = personenImSatz(s.replace(/:/gu, " "), maVon(welt)); return personen.length === 1 ? personen[0].name : null; };
const ZWEI = "Das sind zwei Sachen. Womit fangen wir an?", wahl = (kopf, chips, frage = ZWEI, mehr = []) => ({ kopf, mehr, frage, chips: chips.map(([text, satz]) => ({ text, frage: satz })) });
const TAGE = new RegExp(`\\b(${TAGWORT})(?=$|[\\s,.!:])`, "giu"), tageIm = (s) => [...s.matchAll(TAGE)].map((m) => m[1]);

/** Jeder Leser : (Satz, { ort, welt, jetzt }) → neuer Satz, { kopf, mehr, frage, chips } oder null. */
const LESER = [
  // Die Beschwerde eines Kunden aufnehmen ist Arbeit des QM : eine Abweichung, mit dem, was gesagt wurde (Z0 26.12)
  (s, d) => { if (!d.ort || /(?:antwort|schreib)\p{L}*\s/iu.test(s)) return null; const m = /(?:^|\s)(?:beschwerde|reklamation)\s+(?:von|vom)\s+(.+?)\s+(?:aufnehmen|eintragen|erfassen|anlegen|notieren)(?!\p{L})(.*)$/iu.exec(s); if (!m) return null; const was = weg(ohneOrt(m[2], d.ort)); /* was ein Kunde beanstandet, ist geschehen : der letzte Dienstag, nie der nächste */ const w = /(?:^|[\s,])(?:am\s+|vom\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?=nacht|abend|früh|[\s,]|$)/iu.exec(s), h = berlinTag(d.jetzt || new Date()), i = w ? ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"].indexOf(w[1].toLowerCase()) : -1, war = i < 0 ? "" : ` am ${anzeigeTag(berlinTagPlus(h, -((new Date(`${h}T12:00:00Z`).getUTCDay() - i + 7) % 7)))}`; return was.length > 4 ? `Erfasse eine Abweichung in ${d.ort.ort}${war}: Beschwerde von ${gross(txt(m[1])).replace(/\s\p{L}/gu, (x) => x.toUpperCase())}, ${was}` : null; },
  // Beinahe-Unfall : eine Abweichung, mit dem, was gesagt wurde
  (s, d) => { const m = /\bbeinahe?\s*-?\s*unfall(?!\p{L})/iu.exec(s); if (!m || !d.ort) return null; const was = weg(ohneOrt(s.replace(m[0], " ").replace(/^\s*(?:rein|eintragen|erfassen|aufnehmen|melden)(?!\p{L})/iu, " ").replace(/[,\s]*(?:und\s+)?\b(?:nimm|schreib|trag|halt)\p{L}*\s+(?:das|des|es)\s+(?:bitte\s+)?(?:auf|ein|rein|fest)(?!\p{L})/iu, " "), d.ort)).replace(/\s+([,.])/gu, "$1"); return was.length > 5 ? `Erfasse eine Abweichung zu ${d.ort.ort}: Beinahe-Unfall, ${was[0].toLowerCase()}${was.slice(1)}` : null; },
  // Eine Planfreigabe lehnt die App nicht ab : die Einsatzleitung bekommt, was fehlt
  (s, d) => { const m = /^lehn\p{L}*\s+(?:die\s+)?freigabe\s+(?:vom|von|für|des|der)\s+(?:(?:den|dem|die)\s+)?(\p{L}*plan)s?(?!\p{L})(.*)$/iu.exec(s); if (!m) return null; const g = /(?:dass|weil|:)\s+(.+)$/iu.exec(m[2]); return `Frag die Einsatzleitung: ${gross(m[1])}${d.ort ? ` ${d.ort.ort}` : ""} so nicht freigeben${g ? `, ${weg(g[1]).replace(/^./u, (x) => x.toLowerCase())}` : ""}. Reicht ihr ihn neu ein?`; },
  // Mangel anlegen, mit dem, der ihn beheben soll
  (s, d) => {
    const m = new RegExp(`^(?:leg|trag|erfass|nimm|schreib|mach)\\p{L}*\\s+(?:bitte\\s+)?(?:mal\\s+)?(?:(?:einen|ein|an|a|den|nen)\\s+)?(?:neuen\\s+)?${M}\\s*(?:an|ein|auf)?\\s*[,:]\\s*(.+)$`, "iu").exec(s); if (!m || !d.ort) return null;
    const g = /[,.]?\s+(?:und\s+)?(?:gib|geb)\p{L}*\s+(?:ihn|den|das|es)\s+(?:an\s+)?(?:(?:dem|der|den|die)\s+)?(.+)$/iu.exec(m[1]), wer = g && eine(g[1], d.welt); if (g && !wer) return null;
    const was = weg(ohneOrt(g ? m[1].slice(0, g.index) : m[1], d.ort)); return was ? `Erfasse eine Abweichung zu ${d.ort.ort}: ${was}${wer ? `. Beheben soll es ${wer}` : ""}` : null;
  },
  // Mangel schließen
  (s, d) => { const m = new RegExp(`^(?:mach|schlie(?:ß|ss)|tu)\\p{L}*\\s+(?:den|die)\\s+${M}\\s+(.+?)\\s+(?:zu|ab)(?=$|[\\s,.:])\\s*[,:]?\\s*(.*)$`, "iu").exec(s); if (!m || /\bwieder\b/iu.test(s)) return null; const was = weg(m[2].replace(/foto\s+habe\s+ich\s+gesehen/iu, "Foto gesehen")); return `Schließ die Abweichung ${d.ort ? `in ${d.ort.ort}` : weg(m[1])}${was ? `: ${was}` : ""}`; },
  // Schwere
  (s, d) => { const m = /\b(hoch|mittel|gering|niedrig)(?!\p{L})/iu.exec(s); return m && new RegExp(M, "iu").test(s) && /\b(?:priorität|prio|schwere|dringlichkeit)(?!\p{L})/iu.test(s) && !/^bewert/iu.test(s) ? `Bewerte die Abweichung${d.ort ? ` in ${d.ort.ort}` : ""} als ${klein(m[1])}` : null; },
  // « Den Mangel mit der Beleuchtung in X bitte auf dringend hochstufen » (A5 25.12, A-COTE-187)
  (s, d) => { const m = new RegExp(M, "iu").test(s) && /\b(?:hochstuf\p{L}*|hochsetz\p{L}*|herabstuf\p{L}*|runterstuf\p{L}*|einstuf\p{L}*|stuf\p{L}*\s.*\b(?:herab|herunter|runter|hoch|rauf)[\s.!]*$|(?:stuf|setz|mach)\p{L}*\s.*\b(?:auf|als)\s+(?:sehr\s+)?(?:dringend|kritisch|eilig|unwichtig)(?:\s+(?:hoch|ein|runter))?[\s.!]*$)/iu.test(s), w = m && /\b(?:mit|bei|an|wegen)\s+(?:der|dem|den)\s+(\p{L}{5,})/iu.exec(s); return m ? `Bewerte die Abweichung${w && !(d.ort && klein(d.ort.ort).includes(klein(w[1]))) ? ` ${gross(w[1])}` : ""}${d.ort ? ` in ${d.ort.ort}` : ""} als ${/\b(?:herab|herunter|runter|unwichtig)/iu.test(s) ? "gering" : "hoch"}` : null; },
  // Frist, das Tun-Wort am Ende
  (s) => { const m = new RegExp(`^(?:(?:setz|leg|verschieb|änder|mach|stell)\\p{L}*\\s+)?(?:(?:die|den)\\s+)?frist\\s+(?:für|von|bei|der)\\s+(?:(?:die|der)\\s+)?${MN}\\s+(.+?)\\s+(?:auf|bis)\\s+(?:zum\\s+|den\\s+)?(${TAGWORT})\\s*(.*)$`, "iu").exec(s); if (!m) return null; const grund = /:\s*(.+)$/u.exec(m[3]) || /(?:wegen|weil)\s+(.+)$/iu.exec(m[3]); return `Verlängere die Frist der Maßnahme ${m[1]} bis ${m[2]}${grund ? `: ${weg(grund[1])}` : ""}`; },
  // Maßnahme für eine Person, mit Kopie an eine zweite
  (s, d) => {
    const m = new RegExp(`^gib\\s+(?:(?:der|dem|die|den|da)\\s+)?(.+?)\\s+(?:eine|a|ne|die)\\s+${MN}\\s*[,:]\\s*(.+)$`, "iu").exec(s), wer = m && eine(m[1], d.welt); if (!wer) return null; const k = /,?\s+und\s+(?:dem|der)\s+(.+?)\s+(?:eine|a|ne)\s+kopie\b.*$/iu.exec(m[2]), zwei = k && eine(k[1], d.welt), rest = k ? m[2].slice(0, k.index) : m[2], b = new RegExp(`[,\\s]+(?:bis|am)\\s+(?:zum\\s+)?(${TAGWORT})`, "iu").exec(rest), was = weg(ohneOrt(b ? rest.replace(b[0], " ") : rest, d.ort));
    const satz = `Lege eine Maßnahme${d.ort ? ` zu ${d.ort.ort}` : ""} an: ${was}, ${wer}${b ? `, bis ${b[1]}` : ""}`; if (!k) return satz; return wahl(`Eine Maßnahme für ${wer}, eine Nachricht für ${zwei || weg(k[1])}.`, [["Maßnahme anlegen", satz], [`${zwei || weg(k[1])} Bescheid geben`, `Schick ${zwei || weg(k[1])} eine Nachricht: ${wer} hat eine Maßnahme: ${was}${b ? `, bis ${b[1]}` : ""}`]]);
  },
  // Kontrolle : der Bogen liegt an der Schicht ; das Ergebnis steht im Bogen
  (s, d) => {
    if (!d.ort || !/\b(?:kontrolle|qualitätskontrolle)(?!\p{L})/iu.test(s) || !/\b(?:eintragen|eintrag\p{L}*|trag|schreib|verschieb|verschieben|verleg\p{L}*|mach|leg|plan|anlegen)(?!\p{L})/iu.test(s) || new RegExp(MN, "iu").test(s)) return null;
    const tag = tageIm(s).at(-1), bogen = `Bereite den Kontrollbogen für ${d.ort.ort}${tag ? ` ${/^(?:heute|morgen|übermorgen)$/iu.test(tag) ? tag : `am ${gross(tag)}`}` : ""} vor`, wer = /\bbescheid(?!\p{L})/iu.test(s) ? eine(s, d.welt) : null;
    if (wer) return wahl(`Kontrolle in ${d.ort.ort}, und ${wer} bekommt Bescheid.`, [["Kontrolle vorbereiten", bogen], [`${wer} Bescheid geben`, `Schick ${wer} eine Nachricht: ${tag ? `${/^(?:heute|morgen|übermorgen)$/iu.test(tag) ? gross(tag) : `Am ${gross(tag)}`} ist` : "Es gibt"} eine Kontrolle in ${d.ort.ort}`]]);
    const nur = /\bnur\s+([^,.]+)/iu.exec(s); if (/:\s/u.test(s) || nur) return wahl("Das Ergebnis trägst du im Kontrollbogen ein.", [["Kontrollbogen öffnen", bogen], ...(nur ? [["Als Mangel festhalten", `Erfasse eine Abweichung zu ${d.ort.ort}: ${weg(nur[1])}`]] : [])], "Was soll ich öffnen?"); return bogen;
  },
  // Audittermin mit Erinnerung
  (s, d) => {
    if (!/\baudit-?\s?termin(?!\p{L})/iu.test(s) || !/^(?:leg|trag|setz|mach|plan|notier)/iu.test(s)) return null; const t = tageIm(s)[0], iso = t && tagLesen(t, d.jetzt); if (!iso) return null; const u = /(\d{1,2}):(\d{2})\s*uhr|um\s+(\d{1,2})(?!\d)/iu.exec(s), uhr = u ? `${(u[1] || u[3]).padStart(2, "0")}:${u[2] || "00"}` : "", am = `am ${anzeigeTag(iso)}${uhr ? ` um ${uhr} Uhr` : ""}`;
    const v = /(?:eine|a|1|zwei|2)\s+woch(?:e|en)?\s+(?:vorher|davor)/iu.exec(s), frueh = v && berlinTagPlus(iso, /zwei|2/iu.test(v[0]) ? -14 : -7), aufgabe = `Leg mir eine Aufgabe an: Audit ${am}, bis ${anzeigeTag(iso)}`;
    return frueh && frueh > berlinTag(d.jetzt) ? wahl(`Audit ${am}, Erinnerung am ${anzeigeTag(frueh)}.`, [["Termin in meine Aufgaben", aufgabe], ["Mich erinnern", `Erinnere mich am ${anzeigeTag(frueh)} um ${uhr || "08:00"} Uhr: Audit ${am}`]]) : aufgabe;
  },
  // Eine Aufgabe für mich
  (s) => { const m = new RegExp(`^(?:tu|leg|mach|schreib|trag|setz)\\p{L}*\\s+(?:(?:mir|ma|mal|bitte)\\s+)*(?:eine|a|ne)?\\s*aufgabe\\s+(?:rein|an|ein|auf)?\\s*(?:für|bis)\\s+(${TAGWORT})(?:\\s+(?:in\\s+(?:der|da)\\s+)?(?:früh|vormittag))?\\s*[,:]\\s*(.+?)(?:,?\\s*(?:dank|danke)(?:\\s+(?:dir|schön))?)?[.!]*$`, "iu").exec(s); return m ? `Leg mir eine Aufgabe an: ${weg(m[2])}, bis ${m[1]}` : null; },
  // Was eine andere Abteilung macht : eine Frage an sie, mit allem, was gesagt wurde
  (s, d) => {
    const p = eine(s, d.welt), an = (wer, text) => `Frag ${wer}: ${gross(text)}`, tag = tageIm(s).at(-1);
    if (p && /\b(?:gesperrt|gsperrt|sperr|sperre|sperren)(?!\p{L})/iu.test(s)) { const b = /\bbis\s+(.+?)(?:\s+und\s+(?:sag|gib|schreib)\p{L}*\s.*)?$/iu.exec(s); return an("die Einsatzleitung", `Bitte ${p} nicht einplanen${b ? `, bis ${weg(b[1]).replace(/^./u, (x) => x.toLowerCase())}` : ""}`); }
    const m = /^(?:der\s+|das\s+|die\s+)?(\p{L}[\p{L}-]{4,})\s+muss\s+zur\s+prüfung(?!\p{L})/iu.exec(s); if (m) return an("die Materialwirtschaft", `${gross(m[1])} muss zur Prüfung${tag ? ` am ${tag}` : ""}${/sperr/iu.test(s) ? ", bis dahin bitte sperren" : ""}`);
    const k = /^((?:\p{L}+|\d+)\s+\p{L}{4,})\s+(?:sind|ist)\s+(?:hin|kaputt|defekt)(?!\p{L})/iu.exec(s); if (k && /\b(?:bestand|reklamation|reklamier\p{L}*)(?!\p{L})/iu.test(s)) return an("die Materialwirtschaft", `${k[1]} defekt, bitte${/bestand/iu.test(s) ? " aus dem Bestand nehmen" : ""}${/bestand.*reklam|reklam.*bestand/iu.test(s) ? " und" : ""}${/reklam/iu.test(s) ? " beim Lieferanten reklamieren" : ""}`);
    const a = p && /\b(sipo[- ]?ausweis|\p{L}*ausweis|g25|führerschein|schein|zertifikat)(?!\p{L})/iu.exec(s); if (a && tag && /\b(?:trag|eintragen|neuer?)(?!\p{L})/iu.test(s)) return an("die Verwaltung", `${gross(a[1])} von ${p} ist neu, gültig bis ${tag}. Bitte eintragen${/\b(?:lösch|weg|alten)/iu.test(s) ? " und den alten herausnehmen" : ""}`);
    const u = /\b(?:unterweisung|schulung)\s+(?:zum\s+thema\s+|zu\s+|über\s+)?(.+?)(?:\s+(?:am|für\s+den)\s+.*|,.*|$)/iu.exec(s); if (u && !/^(?:bitte\s+)?lade?\s+(?:bitte\s+|mal\s+)*(?:alle|die\s+leute|de\s+leute|alle\s+leute|das\s+team|die\s+mannschaft)\s.*\b(?:um|uhr)\b/iu.test(s) && /\b(?:gern|brauche?|lad\p{L}*|einladen)(?!\p{L})/iu.test(s)) { const l = /\blad\p{L}*\s+(?:bitte\s+)?(.+?)\s+ein(?!\p{L})/iu.exec(s); return an("die Verwaltung", `Bitte Unterweisung ${weg(u[1])}${tag ? ` am ${tag}` : ""} anlegen${l ? ` und ${l[1]} einladen` : ""}`); }
    return null;
  },
  // Ein Mangel wechselt die Person : das steht an der Maßnahme
  (s, d) => { const m = new RegExp(`^nimm\\s+(?:dem|der)\\s+(.+?)\\s+(?:den|die)\\s+${M}\\s+(?:weg|ab)\\s+und\\s+gib\\s+(?:ihn|sie|den)\\s+(?:dem|der|an)?\\s*([^,]+)`, "iu").exec(s), a = m && eine(m[1], d.welt), b = m && eine(m[2], d.welt); return a && b ? wahl(`${b} soll den Mangel von ${a} übernehmen.`, [[`${b} Bescheid geben`, `Schick ${b} eine Nachricht: Bitte übernimm den Mangel von ${a}`], [`Maßnahme von ${a} zurückziehen`, `Zieh die Maßnahme von ${a} zurück: ${b} übernimmt`]], "Womit fangen wir an?", ["Danach legst du die Maßnahme neu an, mit Frist."]) : null; },
  // Dem Kunden auf eine Beschwerde antworten : ein Entwurf, gesendet wird nichts
  (s, d) => {
    const m = /^(?:antwort|schreib)\p{L}*\s+(?:(?:dem|der|an)\s+)?(kunden?\s+\S+|auftraggeber|\S+)\s+(?:auf|zu|wegen)\s+(?:(?:die|der|seine|ihre)\s+)?(?:beschwerde|reklamation)\s*[,:]?\s*(?:dass\s+)?(.+)$/iu.exec(s); if (!m) return null; const k = klein(m[1]), orte = [...new Set(((d.welt && d.welt.data && d.welt.data.weeks) || []).flatMap((w) => (w.blocks || []).flatMap((b) => (b.days || []).map((x, i) => (klein(x && x.kunde) === k ? txt((b.titles || [])[i]) : "")))).filter(Boolean))];
    const ort = d.ort ? d.ort.ort : orte.length === 1 ? orte[0] : "", text = weg(m[2]), satz = (o) => `Bereite die Meldung an den Auftraggeber für ${o} vor: ${/^wir\s+uns\s/iu.test(text) ? `Zu Ihrer Beschwerde teilen wir mit, dass ${text[0].toLowerCase()}${text.slice(1)}` : text}`; if (ort) return satz(ort);
    return orte.length ? wahl(`${gross(m[1]).replace(/\s\p{L}/gu, (x) => x.toUpperCase())} hat mehrere Baustellen.`, orte.slice(0, 5).map((o) => [o, satz(o)]), "Um welche geht es?") : null;
  },
  // Quartalsbericht Qualität : die Mängel als Blatt ; die Unfälle liegen im Verbandbuch, das die Qualität nicht liest
  (s, d) => {
    if (!/\bquartals-?\s?(?:bericht|zahlen|übersicht)\p{L}*/iu.test(s) || !/\b(?:qualität|qm|mängel|mangel|abweichung\p{L}*|audit)(?!\p{L})/iu.test(s)) return null;
    const [jahr, monat] = berlinTag(d.jetzt).split("-").map(Number), m = /\b([1-4])\.\s*quartal|\bq([1-4])(?!\d)/iu.exec(s), j = /\b(20\d{2})\b/u.exec(s), jetztQ = Math.ceil(monat / 3), fertig = monat % 3 === 0, letztes = /\b(?:letzte|vorige|vergangene)\p{L}*\s/iu.test(s) || !fertig;
    let q = m ? Number(m[1] || m[2]) : letztes ? jetztQ - 1 : jetztQ, y = j ? Number(j[1]) : m && q > jetztQ ? jahr - 1 : jahr; if (q < 1) { q = 4; y -= 1; }
    const zeit = `im ${q}. Quartal ${y}`, liste = `Welche Abweichungen gab es ${zeit}, als PDF?`; if (!/\bunf[aä]ll\p{L}*/iu.test(s)) return liste;
    return wahl(`Qualität ${zeit}: Mängel und Unfälle getrennt.`, [["Mängel als PDF", liste], ["Unfälle erfragen", `Frag die Lohnbuchhaltung: Wie viele Arbeitsunfälle gab es ${zeit}? Nur die Zahl, ohne Namen.`]], "Womit fangen wir an?", ["Die Unfälle stehen im Verbandbuch. Das liest die Lohnbuchhaltung."]);
  },
  // Einen Bericht hochladen : « Bericht an die Leitung » (Meine Aufgaben) nimmt die Datei, die Geschäftsführung liest ihn dort
  (s) => {
    const m = /\b(\p{L}*bericht)(?:\s+(?:vom|von|für|aus)\s+(?:dem\s+|den\s+)?([^,]+?))?\s+(?:bitte\s+)?(?:hochladen|hochlad\p{L}*|raufladen|ablegen|einstellen)(?!\p{L})/iu.exec(s); if (!m) return null; const was = `${gross(m[1])}${m[2] ? ` ${gross(txt(m[2]))}` : ""}`;
    return { kopf: `Den ${was} schickst du unter „Meine Aufgaben“ als Bericht an die Leitung.`, mehr: ["Dort „Bericht“ tippen, die Datei anhängen, senden. Die Geschäftsführung bekommt ihn damit."], gesten: [{ id: "todos", art: "navigation", ziel: { view: "todos" }, text: "Meine Aufgaben öffnen" }] };
  },
  // Ein neuer Punkt im Kontrollbogen : die Vorlage steht fest, der Wunsch geht nicht verloren
  (s) => {
    if (!/\b(?:checkliste|kontrollbogen|kontrollblatt|prüfliste)(?!\p{L})/iu.test(s) || !/\b(?:erweiter\p{L}*|ergänz\p{L}*|hinzufüg\p{L}*|dazu|aufnehmen)(?!\p{L})/iu.test(s)) return null; const m = /\b(?:prüfpunkt|punkt|zeile)\s*:?\s+(.+?)(?:\s+(?:und\s+(?:dann\s+)?(?:gib\s+)?frei\p{L}*|(?:hinzufüg|ergänz|erweiter|aufnehm|dazu)\p{L}*).*)?$/iu.exec(s), was = m ? weg(m[1]) : "";
    return { kopf: "Die Prüfpunkte im Kontrollbogen stehen fest: Sie kommen aus der Vorlage.", mehr: [`Bis die Vorlage geändert ist, schreibst du ${was ? `„${was}“` : "den Punkt"} im Bogen unter „Bemerkung“.`], frage: "Soll ich es festhalten?", chips: [{ text: "Als Aufgabe für mich", frage: `Leg mir eine Aufgabe an: Vorlage Kontrollbogen um Prüfpunkt ${was || "erweitern"}${was ? " erweitern" : ""}` }] };
  },
  // Fotos an einen gemeldeten Unfall : das geht nur beim Melden
  (s, d) => {
    if (!/\b(?:foto|bild)\p{L}*/iu.test(s) || !/\bunfall\p{L}*/iu.test(s) || !/\b(?:häng|hänge|anhäng\p{L}*|leg|pack|füg|tu|hochladen)(?!\p{L})/iu.test(s)) return null; const v = /\bunfall\p{L}*\s+(?:vom|von|des|der|mit)\s+(.+?)(?=\s+und\s|[,.]|$)/iu.exec(s), p = v && eine(v[1], d.welt), offen = /\b(?:nicht|no\s+ned|noch\s+nicht)\s+(?:ab|schließen|abschließen|zu)(?!\p{L})/iu.test(s) || /\bschlie(?:ß|ss)\p{L}*\s+.*\bnicht\b/iu.test(s);
    return { kopf: "An einen gemeldeten Unfall nimmt die App keine Fotos mehr an.", mehr: ["Das Verbandbuch führt die Lohnbuchhaltung. Es ist noch nichts geändert."], frage: "Soll ich dort Bescheid geben?", chips: [{ text: "Lohnbuchhaltung Bescheid geben", frage: `Frag die Lohnbuchhaltung: Zum Unfall${p ? ` von ${p}` : ""} habe ich Fotos. Wohin soll ich sie geben?${offen ? " Bitte den Fall noch offen lassen." : ""}` }] };
  },
];
/** Schon der Satz einer Geste, auch von einem Knopf : er wird nicht noch einmal gelesen. */
const FERTIG = /^(?:leg mir eine aufgabe an|frag (?:die|den|das) \p{L}+|schick .{2,60} eine nachricht|erinnere mich .{2,40}):\s/iu;
/** @returns null · { satz } · { f: { kopf, mehr, frage, chips } } */
export function qmOrdre(roh, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  if (!kontext || kontext.drole !== "qm") return null; const q = txt(roh); if (!q || q.length > 300 || FRAGT.test(q) || FERTIG.test(q)) return null; const s = klar(q).replace(/^(?:(?:bitte|also|so|jetzt|grüß\s+dich|servus|hallo)[,\s]+)+/iu, ""), d = { ort: ortIm(s, welt), welt, jetzt };
  for (const l of LESER) { const r = l(s, d); if (r) return typeof r === "string" ? (klein(r) === klein(q) ? null : { satz: r }) : { f: r }; } return null;
}
const STOPP = /\b(?:sofort|gleich|jetzt)(?!\p{L}).*\b(?:stopp\p{L}*|anhalten|einstellen|unterbrechen)(?!\p{L})|\bstopp\p{L}*(?!\p{L}).*\b(?:sofort|baustelle|arbeit\p{L}*)(?!\p{L})/iu, GEFAHR = /\b(?:sicherung|absperrung|sperrung|gefahr|gefährlich|sipo|gleis|warnsignal|unsicher|lebensgefahr)(?!\p{L})/iu;
/** « Baustelle … sofort stoppen, Sicherung passt nicht » : zuerst die Menschen. Wily hält nichts an und schreibt nichts ohne Ja. Für jedes Profil im Büro. */
export function arbeitStopp(roh, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  const q = txt(roh); if (!kontext || !kontext.drole || !q || FRAGT.test(q) || !STOPP.test(q) || !GEFAHR.test(q)) return null; const s = klar(q), o = ortIm(s, welt), heute = anzeigeTag(berlinTag(jetzt)), g = s.split(/[,.;]\s*/u).find((x) => GEFAHR.test(x)), was = weg(ohneOrt(g || "", o)) || "Sicherung nicht in Ordnung", wo = o ? o.ort : "";
  return { kopf: "Ruf jetzt vor Ort an: Arbeit anhalten, alle aus dem Gleis. In Gefahr: 112.", mehr: ["Wily kann eine Baustelle nicht anhalten. Eingetragen ist noch nichts."], frage: "Was soll ich dazu festhalten?",
    chips: [...(kontext.drole === "qm" && wo ? [{ text: "Als Mangel eintragen", frage: `Erfasse eine Abweichung zu ${wo}: ${was}, Arbeit gestoppt` }] : []), { text: "Einsatzleitung fragen", frage: `Frag die Einsatzleitung: Arbeit${wo ? ` in ${wo}` : ""} sofort stoppen, ${was}. Wer ist vor Ort und hält an? Bitte heute, ${heute}, sofort melden.` }] };
}
