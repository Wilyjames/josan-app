// JOSAN · LOHN, ZEITEN UND VORSCHUSS FREI GESAGT (A6, 25.12.2026 ; Auftrag des Chefs, WILY-ALLE-AUFTRAEGE-1225). « joris 3 stunden aufs zeitkonto, nachtrag » wird zu dem Satz, den die Karte schon kennt.
// Hier entsteht nur der Satz : Recht, Karte, « Ja » und Rückgängig bleiben beim Auftrag. Fehlt etwas, fragt die Karte danach. Nichts läuft von selbst. PUR.
import { txt, klein, maVon, kwIm } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { grundIm, tagVergangen, zahlText } from "./geldZeitWorte.js"; import { berlinTag, anzeigeTag, isoWeek } from "../../../lib/dates.js";

const MONAT = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], gross = (x) => (x ? x[0].toUpperCase() + x.slice(1) : "");
const W = (w) => new RegExp(`(?:^|[^\\p{L}])(?:${w})(?![\\p{L}])`, "iu"), hat = (s, w) => W(w).test(s);
const NAH = ["lohn", "chefin", "master"], KENNT = [...NAH, "verwaltung"];
const FRAGE = /\?\s*$|^(?:und\s+|sag\s+mal\s+)?(?:wer|wie|was|wann|wo|warum|wieso|weshalb|welche[rnsm]?|wieviel|ist|sind|hat|haben|gibt|darf|muss|soll|stimmt|stimmen|passt|zeig|zeige|öffne\s+die\s+seite)(?![\p{L}]|[-\s]?zeiten)/iu;
const HOEFLICH = /^(?:(?:bitte|mal|wily|kannst\s+du|könntest\s+du|kannste|ich\s+(?:will|möchte)(?:,?\s+dass)?|du\s+kannst)[\s,]+(?:mal\s+|bitte\s+)*)+/iu;
const AUFTRAG_ENDE = "freigeben|gib|zurück|zurücknehmen|abschließen|weg\\s+damit|ändern?|forder\\p{L}*|frag\\p{L}*|sag|schreib|vortragen|auszahlen|nicht\\s+\\d+|aufmachen|gebeten|kannst|bitte|gerne";
/** Der Grund : nach « : », « weil », « wegen » ; sonst das letzte Stück nach dem Komma, wenn es kein Auftrag ist. */
function teilen(s) {
  const m = /(?::\s+|,?\s*(?:^|\s)(?:weil|wegen|grund:?)\s+)(.+)$/iu.exec(s); if (m) return { kopf: txt(s.slice(0, m.index)), grund: grundIm(s) || txt(m[1]) };
  const k = /^(.+?),\s*([^,]+)$/u.exec(s); if (k && !hat(k[2], AUFTRAG_ENDE)) return { kopf: txt(k[1]), grund: txt(k[2]).replace(/^(?:ist|war)\s+/iu, "") };
  return { kopf: s, grund: hat(s, "doppelt(?:\\s+eingetragen)?") ? "doppelt" : hat(s, "versehen") ? "aus Versehen" : hat(s, "falsch") ? "war falsch" : "" };
}
const uhren = (s) => { const m = /(?:^|[^\d.])(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr\s*)?(?:-|–|bis)\s*(\d{1,2})(?:[:.](\d{2}))?(?![\d.])/iu.exec(s); return m && Number(m[1]) < 24 && Number(m[3]) <= 24 ? [`${m[1].padStart(2, "0")}:${m[2] || "00"}`, `${m[3].padStart(2, "0")}:${m[4] || "00"}`] : null; };
const stunden = (s) => { const m = /(?:^|[^\d.,:])([+-]?\s*\d{1,3}(?:[.,]\d{1,2})?)\s*(?:statt\s+\d+\s*)?(?:plus|minus|über)?\s*-?(?:stunden|stunde|std|h)(?![\p{L}])/iu.exec(s); return m ? Math.abs(Number(m[1].replace(/\s/gu, "").replace(",", "."))) : null; };
const geld = (s) => { const l = [...s.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ").replace(/(?:^|\s)20\d\d(?!\d|\s*(?:€|euro))/gu, " ").matchAll(/(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)(?![\d.:]|\s*(?:stunden?|std|h|uhr|%|prozent|kw)(?!\p{L}))/giu)].map((m) => m[1]); return l.length === 1 ? l[0] : null; };
/** Ein Tippfehler in einem Wort des Lohns (« vorschus », « überstundn », « klerung ») : genau ein Buchstabe daneben, sonst bleibt das Wort. */
const WORTE = ["vorschuss", "überstunden", "klärung", "zeitkonto", "stundenkonto", "genehmige", "genehmigen", "freigeben", "abziehen", "auszahlen", "stundenlohn", "stundensatz", "lohnabrechnung", "lohnfreigabe", "personalnummer", "verpflegung", "sonderfall", "wochenstunden", "einbehalten", "ablehnen", "eintragen", "stunden", "januar", "februar", "august", "september", "oktober", "november", "dezember"], RICHTIG = /^(?:genehmig\p{L}*|vorschuss\p{L}*|stunde\p{L}*|\p{L}*stunden|ablehn\p{L}*|einbehalt\p{L}*|eingetragen|auszahl\p{L}*|klärung\p{L}*|abzieh\p{L}*)$/u;
const eins = (a, b) => { if (a === b || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i += 1; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); };
const tippen = (s) => s.replace(/(^|\s)(\d{1,3})\s*(?:euro|€)\s+(\d{2})(?!\d|\s*(?:stunden?|std|h|uhr|%)(?!\p{L})|[.,:])/giu, "$1$2,$3 Euro").replace(/\p{L}{5,}/gu, (w) => { const k = w.toLowerCase(); if (WORTE.includes(k) || RICHTIG.test(k)) return w; const t = WORTE.filter((x) => eins(k, x)); return t.length === 1 ? t[0] : w; }).replace(/(^|\s)(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)?hundert(fünfzig|fuffzig)?(?=\s|$)/giu, (g, v, e, z) => `${v}${HUNDERT[(e || "ein").toLowerCase()] * 100 + (z ? 50 : 0)}`).replace(/(^|\s)(?:jestan|jestern|gestan)(?=\s|$)/giu, "$1gestern").replace(/(\s)(?:ma|mal|bitte)(?=\s)/giu, "");
const imGrund = (g) => { const m = new RegExp(`\\sim\\s+(${MONAT.join("|")})\\s*$`, "iu").exec(g); return m ? ` im ${gross(m[1].toLowerCase())}` : ""; };
const HUNDERT = { ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
const an = (g) => (g ? `: ${g}` : "");

const NICHT_VOR = (wer) => ({ kopf: `Gut, der Vorschuss von ${wer} wird nicht genehmigt.`, mehr: ["Es ist nichts geändert. Der Antrag bleibt offen, bis jemand entscheidet."], frage: "Soll ich ihn ablehnen?", chips: [{ text: "Ablehnen", frage: `Lehn den Vorschuss von ${wer} ab` }] });
/** Jede Regel : { s ganzer Satz, k ohne Grund, g Grund, wer, mo Monat, tag, kw, nah } → der Satz der Karte, sonst null. */
const REGELN = [
  // Klärung im Lohn
  ({ s, k, g, wer, tag }) => {
    if (!wer || (!/klärung/iu.test(s) && !(hat(s, "geklärt") && /(?:plan|ist)\s+gilt/iu.test(s)))) return null;
    if (hat(k, "frag\\p{L}*|schreib\\p{L}*")) { const m = /klärung[^:]*:\s*(.+)$/iu.exec(s), w = m || /frag\p{L}*\s+(?:ihn|sie)\s*[:,]\s*(.+)$/iu.exec(s); return `Frag ${wer} zur Klärung${w ? `: ${gross(w[1])}` : ""}`; }
    if (hat(k, "zurückholen|zurück|wieder\\s+(?:holen|auf|öffnen)")) return `Hol die Klärung von ${wer} zurück`;
    if (hat(s, "verwerf\\p{L}*|verwirf|lösch\\p{L}*|streich\\p{L}*|weg|raus|brauch\\p{L}*\\s+(?:wir|ich)\\s+nicht(?:\\s+mehr)?|nicht\\s+mehr\\s+nötig")) return `Verwirf die Klärung von ${wer}${an(/\bnicht\s+mehr\b/iu.test(g) || (g === "" && /\bnicht\s+mehr\b/iu.test(s)) ? "wird nicht mehr gebraucht" : g)}`;
    const neu = hat(k, "aufmachen|eröffn\\p{L}*|anlegen|leg|mach\\p{L}*|neue|starte?|in\\s+die\\s+klärung") || (tag && !hat(s, "geklärt|erledigt|gilt|abschlie\\p{L}*"));
    if (neu && !hat(s, "geklärt|erledigt|gilt")) { const w = g && !/klärung/iu.test(g) ? g : hat(s, "unklar") ? "Stunden unklar" : hat(s, "stimm\\p{L}*\\s+nicht") ? "Stunden stimmen nicht" : ""; return `Eröffne eine Klärung für ${wer}${tag ? ` am ${tag}` : ""}${an(w)}`; }
    return hat(s, "geklärt|erledigt|abschlie\\p{L}*|abgeschlossen|entscheid\\p{L}*|gilt") ? `Die Klärung von ${wer} ist geklärt${an(g || (/(?:plan|ist)\s+gilt/iu.exec(s) || [])[0] || "")}` : null;
  },
  // Sonderfall im Lohn
  ({ s, k, g, wer, tag }) => (!wer || !hat(s, "sonderfall") ? null : hat(k, "weg|lösch\\p{L}*|raus|aufheben|heb|nimm|streich\\p{L}*|entfern\\p{L}*|kein") ? `Heb den Sonderfall von ${wer}${tag ? ` am ${tag}` : ""} auf` : `Trag für ${wer}${tag ? ` am ${tag}` : ""} einen Sonderfall ein${an(gross(g || (/(?:gestern|heute|vorgestern|\p{L}+tag|mittwoch|\d\.(?:\d{4})?|sonderfall)\s+(?!ein|an|für|sonderfall|weg)(\p{L}{3,}(?:\s+\p{L}+)?)\s*$/iu.exec(k) || [])[1] || ""))}`),
  // Vorschuss : Abzug zurück, abziehen, ablehnen, löschen, eintragen, genehmigen
  ({ s, k, g, wer, mo }) => {
    const abzug = hat(s, "abzug|lohnabzug|abzieh\\p{L}*|abziehn"), v = /vorsch(?:u|ü)(?:ss|ß)/iu.test(s) || (geld(k) && hat(s, "vorab|im\\s+voraus")); if (!wer || !(v || abzug) || /überstunden|plusstunden|zeitkonto|stundenkonto|pfändung/iu.test(s) || hat(s, "erinner\\p{L}*|nachricht")) return null;
    if (abzug && hat(s, "zurück\\p{L}*|doch\\s+nicht|rückgängig|falsch|storn\\p{L}*|gutschreiben|lösch\\p{L}*|streich\\p{L}*")) return `Nimm den Abzug von ${wer} zurück${an(g)}`;
    if (!v) return null; const b = geld(k), im = mo ? ` im ${mo}` : "";
    if (hat(k, "abzieh\\p{L}*|abziehn|einbehalten|einzubehalten|verrechn\\p{L}*|runter") || (hat(k, "behalt\\p{L}*") && hat(k, "ein")) || (hat(k, "zieh\\p{L}*") && hat(k, "ab")) || hat(k, "(?:vom|mit\\s+dem)\\s+lohn\\s+(?:ab|weg|runter)")) return b ? `Zieh ${wer} ${b} Euro Vorschuss vom Lohn ab${an(g)}` : `Zieh den Vorschuss von ${wer}${im} vom Lohn ab${an(g)}`;
    if (hat(k, "lösch\\p{L}*|storn\\p{L}*|streich\\p{L}*|entfern\\p{L}*|raus|weg|doppelt")) return `Lösch den Vorschuss von ${wer}${b ? ` über ${b} Euro` : ""}${an(g)}`;
    if (hat(k, "ablehn\\p{L}*|lehn\\p{L}*|nein|nicht\\s+(?:geben|genehmig\\p{L}*|möglich|drin)|geht\\s+nicht|ging\\s+nicht") || (hat(k, "kein(?:en)?\\s+vorschuss") && !hat(k, "bekommen|gehabt|hatte?|wollte?"))) return `Lehn den Vorschuss von ${wer} ab${an(g && !hat(g, "bitte") ? g : "")}`;
    if (hat(k, "nicht") && hat(k, "zahl\\p{L}*|auszahl\\p{L}*|ausgezahlt|gib|überweis\\p{L}*")) return NICHT_VOR(wer);
    if (hat(k, "genehmig\\p{L}*|bewillig\\p{L}*|erlaub\\p{L}*|freigeben|frei|ok|okay|passt|klar|in\\s+ordnung|ja") || (!b && hat(k, "haben")) || (b && /^(?:zahl|gib)/iu.test(k) && !hat(k, "bar|bekommen"))) return hat(k, "nicht") ? NICHT_VOR(wer) : `Genehmige den Vorschuss von ${wer}${b ? ` über ${b} Euro` : ""}`;
    return b ? `Trag für ${wer} ${b} € Vorschuss ein${hat(s, "bar") ? ", bar" : ""}` : hat(k, "eintragen|trag|erfass\\p{L}*|will|möchte|möcht|braucht|neuer|anlegen") ? `Trag für ${wer} Vorschuss ein` : null;
  },
  // Zeitkonto : Regel, auszahlen, vortragen, ausgleichen, korrigieren
  ({ s, k, g, wer, mo, nur }) => {
    const konto = /(?:^|[^\p{L}])(?:azk|zeitkonto|stundenkonto|arbeitszeitkontos?|überstunden\p{L}*|plusstunden|minusstunden)(?![\p{L}])/iu.test(s), h = stunden(k.replace(/(?:über|plus|minus)stunden/giu, "stunden")), im = mo ? ` im ${mo}` : "";
    const wie = (/(?:^|\s)(monatsende|sofort|nie|von\s+hand|aus)(?![\p{L}])/iu.exec(s) || [])[1];
    if (!wer) return konto && wie && hat(s, "(?:azk-?|überstunden)?abbau\\p{L}*|\\p{L}*abbau") ? `Stell den AZK-Abbau auf ${gross(wie)}` : null;
    if (konto && !hat(s, "nicht") && (hat(k, "auszahl\\p{L}*|ausgezahlt|ausbezahl\\p{L}*|zu\\s+geld|geld\\s+für") || /(?:^|\s)zahl\p{L}*\s.*\saus$/iu.test(k))) return `Zahl ${wer}${h ? ` ${zahlText(h)}` : " die"} Überstunden${im} aus`;
    if (konto && (hat(k, "vortrag\\p{L}*|mitnehm\\p{L}*|stehen\\s+lassen|übertrag\\p{L}*") || /(?:^|\s)(?:nimm|trag)\s.*\s(?:mit|vor)(?![\p{L}])/iu.test(k))) return `Trag die Überstunden von ${wer}${nur.vor ? ` im ${nur.vor}` : ""} vor`;
    if (konto && hat(k, "ausgleich\\p{L}*|gleich\\p{L}*")) return `Gleich die Minusstunden von ${wer}${im} aus`;
    if (!h) return null; const ab = hat(k, "minus|ab|abzieh\\p{L}*|runter|weniger|zu\\s+viel") || /-\s*\d/u.test(k.replace(/\d-\d/gu, "")), auf = hat(k, "plus|gut|gutschreib\\p{L}*|rauf|drauf|dazu|aufs|auf\\s+das|erhöh\\p{L}*|mehr") || /\+\s*\d/u.test(k);
    return ab !== auf && (konto || hat(k, "gut|gutschreib\\p{L}*")) && !hat(s, "woche|pro|monat") ? `Korrigiere das Zeitkonto von ${wer} um ${ab ? "-" : ""}${zahlText(h)} Stunden${im || imGrund(g)}${an(g.replace(/^(?:die|das|es|der|sie|er)\s+(?:war|waren|ist|sind)\s+/iu, "").replace(new RegExp(`\\s+im\\s+(?:${MONAT.join("|")})\\s*$`, "iu"), "") || g)}` : null;
  },
  // Büro-Stunden, Büro-Monat, Büro-Kondition
  ({ s, k, g, wer, mo, tag }) => {
    if (!/(?:^|[^\p{L}])büro/iu.test(s)) return null; const h = stunden(k), u = uhren(k.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " "));
    if (!wer) { if (!mo) return null; if (hat(s, "wieder|nochmal|noch\\s+mal|aufmachen|öffn\\p{L}*|entsperr\\p{L}*")) return `Öffne den Büro-Monat ${mo} wieder${an(g)}`; return hat(s, "abschlie\\p{L}*|zumachen|schlie\\p{L}*|zu|fertig|dicht") && !hat(s, "nicht") ? `Schließ den Büro-Monat ${mo} ab` : null; }
    if (/büro-?\s?kondition/iu.test(s) || (h && hat(k, "(?:im|pro|je)\\s+monat"))) return hat(k, "weg|raus|lösch\\p{L}*|nimm|entfern\\p{L}*") ? `Nimm die Büro-Kondition von ${wer} weg` : h ? `Setz die Büro-Kondition von ${wer} auf ${zahlText(h)} Stunden im Monat` : null;
    if (!tag || /büro\s+(?:sagen|bescheid|melden)|(?:ans|dem)\s+büro/iu.test(s)) return null; const am = ` am ${tag}`;
    if (hat(k, "lösch\\p{L}*|raus|weg|streich\\p{L}*|entfern\\p{L}*")) return `Lösch die Büro-Stunden von ${wer}${am}${an(g)}`; if (hat(k, "korrigier\\p{L}*|änder\\p{L}*|nicht|statt|nur") && h) return `Korrigier die Büro-Stunden von ${wer}${am} auf ${zahlText(h)} Stunden${an(g)}`;
    return u ? `Trag Büro-Stunden für ${wer}${am} ein: ${u[0]} bis ${u[1]} Uhr` : h ? `Trag Büro-Stunden für ${wer}${am} ein: ${zahlText(h)} Stunden` : null;
  },
  // Abgerechnete Stunden, Notiz, Freigabe und Korrektur der Arbeitszeit an einem Tag, der schon war
  ({ s, k, g, wer, tag, nah }) => {
    if (!wer || !tag || !nah || /urlaub|krank|vorschuss|nachricht|unterkunft|abfahrt|treffpunkt|termin|besprechung|euro|€/iu.test(s) || hat(s, "sag\\p{L}*|soll|plane?|einplanen")) return null; const z = k.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " "), h = stunden(z), u = uhren(z), am = ` am ${tag}`;
    if (hat(k, "abgerechnete[nr]?\\s+stunden|normale[nr]?\\s+stunden") && hat(k, "zurück\\p{L}*|weg|rückgängig|wieder|raus")) return `Nimm die abgerechneten Stunden von ${wer}${am} zurück`; if (h && hat(k, "rückgängig")) return `Nimm die abgerechneten Stunden von ${wer}${am} zurück`;
    const no = /(?:notiz|vermerk|notier|schreib|hinweis)/iu.test(k) && hat(k, "(?:arbeits)?zeit|schicht|stunden") && !hat(k, "gut|auf"); if (no) { const w = g || (/(?:gestern|heute|vorgestern|\d{1,2}\.\d{1,2}\.(?:\d{4})?|tag)\s+(?!zur\s)(.+)$/iu.exec(k) || [])[1]; return `Notier zur Arbeitszeit von ${wer}${am}${an(w || "")}`; }
    if (hat(k, "freigeben|frei|passen|passt|ok|okay|richtig|stimmen|korrekt") && /stunden|zeit(?:en)?(?![\p{L}])/iu.test(k) && !hat(s, "nicht|falsch") && !u) return `Gib die Stunden von ${wer}${am} frei`;
    if (h && !u && (hat(k, "abrechn\\p{L}*|rechne[nt]?|rechn|bezahl\\p{L}*|im\\s+lohn") || (hat(k, "kriegt|bekommt") && hat(k, "nur"))) && !hat(k, "überstunden|büro")) { const m = /(\d{1,2}(?:[.,]\d{1,2})?)\s+statt\s/u.exec(z); return `Rechne für ${wer}${am} ${zahlText(m ? Number(m[1].replace(",", ".")) : h)} Stunden ab${an(g)}`; }
    if (u && !hat(k, "pause|plan|geplant|setz\\p{L}*\\s+auf|büro|soll")) return `Korrigiere die Arbeitszeit von ${wer}${am}: von ${u[0]} bis ${u[1]} Uhr`;
    const b = /(?:^|\s)bis\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?/iu.exec(z); return b && hat(s, "gemacht|gearbeitet|da|nicht|geblieben") && !u && Number(b[1]) <= 24 ? `Korrigiere die Arbeitszeit von ${wer}${am}: bis ${b[1].padStart(2, "0")}:${b[2] || "00"} Uhr` : null;
  },
  // Vertrag im Lohn : Wochenstunden, Personalnummer, Stundensatz
  ({ s, k, wer, ab }) => { const m = /(?:wochenstunden|stunden\s+(?:die|pro|je|in\s+der)\s+woche)/iu.test(k) && !hat(k, "(?:diese|letzte|nächste|vorige)\\s+woche") && /(?:^|[^\d.,])(\d{1,2}(?:,\d{1,2})?)(?![\d.])/u.exec(k.replace(/(?:ab|seit)\s+(?:dem\s+)?\d\S*/iu, "")); return wer && m ? `Setz die Wochenstunden von ${wer} auf ${m[1]}${ab}` : null; },
  ({ s, wer }) => { const m = /(?:personal-?\s?(?:nummer|nr\.?)|pnr)[^\d]*(\d{1,10})(?!\d)/iu.exec(s) || (/(?:personal-?\s?(?:nummer|nr)|pnr)/iu.test(s) && /(?:^|\s)(\d{2,10})(?!\d)/u.exec(s)); return wer && m ? `Trag bei ${wer} die Personalnummer ${m[1]} ein` : null; },
  ({ s, k, wer, ab, mo }) => {
    if (!wer || /vorschuss|zulage|prozent|%|zuschlag|miete|bonus|prämie|konto|überstunden/iu.test(s)) return null; const um = hat(k, "um\\s+(?:einen?|\\d+(?:,\\d+)?)\\s*(?:euro|€|cent)"), satz = hat(k, "stunden(?:satz|lohn)|(?:die|pro|je)\\s+stunde"), b = geld(k.replace(/(?:ab|seit)\s+(?:dem\s+)?(?:\d\S*|\p{L}+)(?:\s+20\d\d)?/iu, "")), n = b ? Number(b.replace(",", ".")) : 0;
    if (um && (satz || hat(k, "erhöh\\p{L}*|heb\\p{L}*|mehr|lohn"))) return `Setz den Stundensatz von ${wer}`; return n >= 8 && n <= 100 && (satz || (hat(k, "lohn") && hat(k, "heb|erhöh\\p{L}*|anheben|setz|auf"))) && !hat(k, "abrechnung|frei|freigeben") ? `Setz den Stundensatz von ${wer} auf ${b}${ab || (mo ? ` ab ${mo}` : "")}` : null;
  },
  // Lohn freigeben und die Freigabe zurücknehmen
  ({ s, k, g, wer, mo, tag }) => {
    if (!wer || tag || /urlaub|vorschuss|krank|stundensatz|zeiten|antrag|überstunden|sagt?(?![\p{L}])/iu.test(s)) return null; const L = /lohn|löhne|gehalt|abrechnung/iu.test(k), F = /freigabe|freigeb|freigegeben/iu.test(s), fuer = mo ? ` für ${mo}` : "";
    if ((F && hat(s, "zurück\\p{L}*|rückgängig|weg|doch\\s+nicht|falsch|wieder|storn\\p{L}*")) || (L && hat(k, "sperren|entziehen"))) return `Nimm die Lohnfreigabe von ${wer}${fuer} zurück${an(g && !hat(g, "zurück|wieder") ? g : hat(s, "falsch") ? "war falsch" : "")}`;
    return (F || (L && hat(s, "frei|passt|raus"))) && (L || mo) ? hat(s, "nicht|nein|kein\\p{L}*") ? { kopf: `Gut, der Lohn von ${wer} wird nicht freigegeben.`, mehr: ["Es ist nichts geändert."] } : `Gib den Lohn von ${wer}${fuer} frei` : null;
  },
  ({ s, wer, mo }) => (wer && !hat(s, "nicht") && /lohn(?:abrechnung|zettel|schein|streifen)|abrechnung|gehalts(?:abrechnung|zettel)/iu.test(s) && hat(s, "da|fertig") && hat(s, "sag\\p{L}*|bescheid|schreib\\p{L}*|schick\\p{L}*|informier\\p{L}*|melde?") ? `Schick ${wer} die Lohnabrechnung${mo ? ` für ${mo}` : ""}` : null),
  // Der ganze Monat, ohne Person : wieder öffnen, schließen, DATEV, Nachweise
  ({ s, g, wer, mo, tag, nah }) => {
    if (wer || tag || !nah) return null; const fuer = mo ? ` für ${mo}` : "", erst = hat(s, "erstell\\p{L}*|mach\\p{L}*|gib|brauch\\p{L}*|export\\p{L}*|druck\\p{L}*|bereit\\p{L}*|fertig|bitte|zieh\\p{L}*");
    if (/datev/iu.test(s) ? !/nummer/iu.test(s) && (erst || (mo && s.split(" ").length <= 4)) : hat(s, "export\\p{L}*|datei") && /steuerbe?rater|steuerbüro/iu.test(s)) return `Erstell die DATEV-Datei${fuer}`;
    if (/stundennachweis|stundenzettel/iu.test(s) && mo && !/kunde|rechnung|fehl/iu.test(s)) return `Erstell die Nachweise für ${mo}`;
    if (!mo || /büro|urlaub|rechnung(?!en\s+und)|kunde|plan/iu.test(s)) return null; if (hat(s, "lohn-?\\s?monat|lohn|monat") && hat(s, "wieder\\s+(?:auf|öffnen)|nochmal\\s+(?:auf|öffnen)|entsperr\\p{L}*|wieder\\s+aufmachen")) return `Öffne den ${mo} wieder${an(g)}`;
    if (hat(s, "nicht") && hat(s, "abschlie\\p{L}*|schlie\\p{L}*|zumachen|monatsabschluss")) return { kopf: `Gut, der ${mo} wird nicht abgeschlossen.`, mehr: ["Es ist nichts geändert."] };
    return (hat(s, "monatsabschluss") || (hat(s, "mach\\p{L}*") && hat(s, "dicht|zu|fertig"))) && !hat(s, "nicht|wieder|frei|fehl\\p{L}*") ? `Schließ den ${mo} ab` : null;
  },
  // Die Woche, ohne Person : Zeiten anfordern, Zeiten freigeben
  ({ s, wer, kw, nah }) => {
    if (wer || !kw || !nah || !/(?:^|[^\p{L}])(?:ist-?\s?zeit(?:en)?|zeiten|stunden|stundenzettel)(?![\p{L}])/iu.test(s) || /urlaub|soll|plan/iu.test(s)) return null; if (hat(s, "anfordern|forder\\p{L}*|anfragen|frag\\p{L}*|hol\\p{L}*|erinner\\p{L}*|anmahnen|mahn\\p{L}*")) return `Fordere die Ist-Zeiten der KW ${kw} an`;
    return hat(s, "freigeben|frei|passen|ok|okay|stimmen") && !hat(s, "nicht") ? `Gib die Stunden der KW ${kw} frei` : null;
  },
  // Regeln des Lohns
  ({ s, wer }) => { if (wer || !/verpflegung|(?:^|\s)vma(?![\p{L}])|spesen/iu.test(s) || !/€|euro|\d\s*$/iu.test(s)) return null; const b = geld(s); return b ? `Stell die Verpflegung auf ${b} Euro` : null; },
  ({ s, wer }) => (!wer && /schichten/iu.test(s) && hat(s, "zähl\\p{L}*|zählen|bezahl\\p{L}*|zahl\\p{L}*") && /geplante|bestätigte/iu.test(s) ? (hat(s, "nur") && /bestätigte/iu.test(s) ? "Zähl im Lohn nur bestätigte Schichten" : /geplante/iu.test(s) && hat(s, "alle|auch") ? "Zähl im Lohn alle geplanten Schichten" : null) : null),
];
/** « am 28.12. », gesagt am 24.12. : dieser Tag kommt noch, er ist nicht der vom letzten Jahr. */
const bald = (s, heute) => { const m = /(?:^|[^\d.])(\d{1,2})\.(\d{1,2})\.(?!\d)/u.exec(s); if (!m) return false; const T = (j) => Date.parse(`${j}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T12:00:00Z`), h = Date.parse(`${heute}T12:00:00Z`), J = Number(heute.slice(0, 4)); return [T(J), T(J + 1)].some((x) => x > h && x - h < 120 * 864e5); };
/** @returns der Satz, den die Karte kennt, { kopf, mehr, frage, chips } bei einem Nein, oder null (kein Auftrag des Lohns). */
export function lohnSatz(q, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  const drole = kontext && kontext.drole; if (!KENNT.includes(drole)) return null; const s = tippen(txt(q)).replace(HOEFLICH, "").replace(/[\s.!]+$/u, "").replace(/(\d{1,2}\.\d{1,2})$/u, "$1."); if (!s || s.length > 200 || (FRAGE.test(s) && !/klärung[^:]*:\s/iu.test(s))) return null;
  const g = genannte(s, maVon(welt)); if (g.length > 1 || (g.length === 1 && g[0].length !== 1)) return null; const wer = g.length ? g[0][0] : null, heute = berlinTag(jetzt), t = teilen(s), iso = bald(t.kopf, heute) ? null : tagVergangen(t.kopf, jetzt), J = Number(heute.slice(0, 4)), M = Number(heute.slice(5, 7)) - 1;
  const nenn = (m, j) => `${gross(MONAT[m])}${j && j !== J ? ` ${j}` : ""}`, mm = new RegExp(`(?:^|[^\\p{L}])(${MONAT.join("|")})(?:lohn)?(?:\\s+(20\\d\\d))?(?![\\p{L}])`, "iu").exec(t.kopf), vor = hat(t.kopf, "(?:letzte[nr]?|vorige[nr]?|vergangene[nr]?)\\s+monat|vormonat"), dies = hat(t.kopf, "diese[nr]?\\s+monat"), i = mm ? MONAT.indexOf(mm[1].toLowerCase()) : -1;
  const mo = mm ? `${gross(mm[1].toLowerCase())}${mm[2] ? ` ${mm[2]}` : ""}` : vor ? nenn((M + 11) % 12, M ? J : J - 1) : dies ? nenn(M, J) : null, inDen = hat(t.kopf, `in\\s+den\\s+(?:${MONAT.join("|")})`);
  const kw = kwIm(s) || Number((/(?:^|\s)woche\s+(\d{1,2})(?!\d)/iu.exec(s) || [])[1]) || (hat(s, "diese[rn]?\\s+woche") ? isoWeek(new Date(`${heute}T12:00:00Z`)) : null), a = /(?:^|\s)ab\s+(?:dem\s+)?(sofort|heute|\d{1,2}\.\d{1,2}\.(?:\d{4})?|\d{1,2}\.\s*\p{L}+|\p{L}+)(?:\s+(20\d\d))?/iu.exec(t.kopf);
  const ab = a && (/\d|sofort|heute/iu.test(a[1]) || MONAT.includes(a[1].toLowerCase())) ? ` ab ${gross(a[1])}${a[2] ? ` ${a[2]}` : ""}` : "", d = { s, k: t.kopf, g: gross(t.grund), wer: wer && txt(wer.name || wer), mo, ab, kw, tag: iso ? anzeigeTag(iso) : null, nah: NAH.includes(drole), nur: { vor: mm && inDen ? nenn((i + 11) % 12, (i + 11) % 12 > M ? J - 1 : J) : mo } };
  for (const r of REGELN) { const x = r(d); if (x) return typeof x === "object" ? x : klein(x) === klein(s) ? null : x; } return null;
}
