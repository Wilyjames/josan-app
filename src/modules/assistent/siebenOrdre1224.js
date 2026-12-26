// ============================================================
//  JOSAN · DIE KURZEN AUFTRÄGE VON SIEBEN PROFILEN (MA-2, 24.12.2026) — clé `josan:zwilling_eins_1223` (appelé par unterwegs.js, qui la lit).
//
//  « caddy an anna ab montag », « ben ablehnen zu teuer », « 4 warnbaken für bahnhof muster am montag » : chaque geste existe déjà, mais il ne lit que
//  l'impératif écrit en entier. Ici la phrase courte DEVIENT cette phrase ; le geste garde sa carte, son droit, ce qui lui manque et son « Ja ».
//  RIEN N'EST ÉCRIT ICI. Une question n'est jamais un ordre ; un nom, une date ou une quantité qui n'est pas dit n'est jamais ajouté.
// ============================================================
import { hausFrage } from "./voll1224/hausFrei1226.js"; import { allesGesagt } from "./voll1224/nichtsVerloren1226.js"; import { hausFahrtOrdre } from "./hausFahrtOrdre1224.js";
import { istA5HausOrdre } from "./voll1224/haus-a5b.js";
import { flachSatz, woerterKlar, istSieben, siebenFrage } from "../../lib/assistent/gesprochenSieben1224.js";
import { fahrzeugeImSatz, fahrzeugRufname } from "../../lib/assistent/fahrzeugImSatz.js";
import { txt, maVon } from "./handelnBueroHilfe.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const FRAGT = /^(?:und )?(?:wer|wen|wem|wessen|was|welche[rsnm]?|wie|wo|wohin|woher|wann|warum|wieso|weshalb|gibt|gab|ist|sind|war|hat|haben|hatte|habe ich|kann|konnen|darf|durfen|muss|mussen|soll ich|sollen|braucht|fehlt|lauft|passt|reicht|kommt|bei wem|mit wem|mit was|von wem|in welche[mrns]?|auf welche[mrns]?|bis wann|seit wann|ab wann|zeig|sag mir)\b/;
const TAG = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", DATUM = "\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\d{2,4})?";
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** Le temps tel qu'il est dit, écrit comme les gestes le lisent. */
export function zeitWorte(satz) {
  let m = new RegExp(`(?:von |vom )?(${DATUM})\\s*(?:bis(?: zum)?|-|–)\\s*(${DATUM})`, "iu").exec(satz); if (m) return `von ${m[1]} bis ${m[2]}`;
  m = new RegExp(`(?:von |vom )?(${TAG})\\s+bis\\s+(${TAG})`, "iu").exec(satz); if (m) return `von ${gross(m[1])} bis ${gross(m[2])}`;
  m = new RegExp(`\\b(ab|bis|seit)\\s+(heute|morgen|übermorgen|${TAG}|${DATUM}|nächster woche|nächste woche)(?=$|[\\s,.!])`, "iu").exec(satz); if (m) return `${m[1].toLowerCase()} ${new RegExp(TAG, "iu").test(m[2]) ? gross(m[2]) : m[2]}`;
  m = new RegExp(`(?:^|\\s)(?:am\\s+)?((?:nächsten |kommenden )?${TAG}|${DATUM})(?=$|[\\s,.!])`, "iu").exec(satz); if (m) return `am ${m[1].replace(new RegExp(TAG, "iu"), gross)}`;
  m = /(?:^|\s)(heute|morgen|übermorgen|diese woche|nächste woche|kw ?\d{1,2})(?=$|[\s,.!])/iu.exec(satz); return m ? m[1] : "";
}
const ALLGEMEIN = new Set(["bahnhof", "gleis", "baustelle", "haus", "halle", "strecke", "nord", "sud", "west", "ost"]);
/** Un seul nom de la liste, dit en entier ou par un mot qui n'est qu'à lui ; sinon null. */
function einer(t, namen, frei = []) {
  const w = t.split(" "), l = [...new Set(namen.map(txt).filter(Boolean))].map((n) => ({ n, k: flachSatz(n.replace(/\([^)]*\)/g, " ")).split(" ").filter(Boolean) })).filter((x) => x.k.length);
  const da = (k) => w.some((x) => x === k || (k.length >= 5 && (x === `${k}s` || x === `${k}n` || x === `${k}en`)));
  const ganz = l.filter((x) => x.k.every(da)).sort((a, b) => b.k.join("").length - a.k.join("").length); if (ganz.length) return ganz[0].n;
  const teil = l.filter((x) => x.k.some((k) => k.length >= 3 && !ALLGEMEIN.has(k) && !frei.includes(k) && da(k))); return teil.length === 1 ? teil[0].n : null;
}
const alle = (t, namen) => { const w = t.split(" "), l = [...new Set(namen.map(txt).filter(Boolean))]; return l.filter((n) => { const k = flachSatz(n).split(" "); return k.every((x) => w.includes(x)) || k.some((x) => x.length >= 3 && w.includes(x) && l.filter((m) => flachSatz(m).split(" ").includes(x)).length === 1); }); };
const orteVon = (welt) => { const s = new Set(); for (const w of liste(welt && welt.data && welt.data.weeks)) for (const b of liste(w && w.blocks)) for (const x of liste(b && b.titles)) if (txt(x)) s.add(txt(x)); return [...s]; };
/** Ce que l'app a lu à l'ouverture, sinon ce qu'une question vient de lire. */
const wissen = (welt, q) => (welt && welt.wissen ? welt.wissen[q] : null) || ((e) => (e && e.wert) || null)(welt && welt.fragen && welt.fragen[q.slice(2)]);
/** Les véhicules ne sont pas encore lus : le nom dit reste tel quel, le geste les lit et demande s'il ne le trouve pas. */
const WAGEN = /(?:^|\s)((?:caddy|vito|combo|sprinter|crafter|ducato|transit|bulli|vivaro|trafic|berlingo|kangoo|bus|kleinwagen|kombi|transporter)(?:\s+\d{1,3})?)(?=$|[\s,.!])/iu;
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwolf: 12, zwanzig: 20 };
/** La quantité juste avant l'article (« 3 Rollen Absperrband »), ou rien. */
function menge(t, artikel) { const a = flachSatz(artikel).split(" ")[0], i = t.split(" ").findIndex((x) => x.startsWith(a)); if (i < 1) return ""; for (const x of t.split(" ").slice(Math.max(0, i - 2), i).reverse()) if (/^\d{1,4}$/.test(x)) return x; else if (ZAHL[x]) return String(ZAHL[x]); return ""; }
const fuge = (...x) => x.filter(Boolean).join(" ").replace(/\s+/g, " ").replace(/\s+([,:.])/g, "$1").trim();
/** Ce qui est dit après le verbe et le nom de la chose : le texte d'une Abweichung ou d'une Maßnahme, dans les mots de la personne. */
const inhalt = (klar, ...weg) => { let s = klar; for (const re of weg) s = s.replace(re, " "); return gross(s.replace(/\s+/g, " ").replace(/^[\s,:;.-]+|[\s,:;.!-]+$/g, "").replace(/\s+([,.])/g, "$1").replace(/^(?:für|am|auf|in|bei|im|an|mit|und|dass|weil|wegen)\s+(?=$)/iu, "")); };
const nameWeg = (n) => new RegExp(`(?:\\b(?:am|auf|in|bei|für|von|an|im|der|dem|die|das)\\s+)*(?:${n.split(/\s+/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+")})(?=$|[^\\p{L}])`, "giu");
const ZEIT_WEG = new RegExp(`(?:^|\\s)(?:(?:am|ab|bis|zum|von|seit)\\s+)?(?:heute|morgen|übermorgen|${TAG}|${DATUM}|nächste woche|diese woche)(?=$|[\\s,.!])`, "giu");

const abweichung = (was, ort) => `Erfasse eine Abweichung${ort ? ` zu ${ort}` : ""}${was ? `: ${was}` : ""}`;

const LESER = {
  fuhrpark({ t, klar, p, welt }) {
    const l = fahrzeugeImSatz(klar, liste((wissen(welt, "r_fuhrpark") || {}).fahrzeuge)), f = l.length === 1 ? l[0] : null, rohName = !l.length && !wissen(welt, "r_fuhrpark") ? gross((WAGEN.exec(klar) || [])[1] || "") : "", v = f ? txt(f.kennzeichen) || fahrzeugRufname(f) : rohName || null, wie = f ? fahrzeugRufname(f) || v : v, z = zeitWorte(klar), fahrer = f && txt((maVon(welt).find((m) => txt(m.id) === txt(f.mitarbeiterId)) || {}).name);   // le Protokoll d'un véhicule se demande à celui qui l'a
    if (p && /\bgibt\b.*\bab\b|\baustragen\b|\bbraucht\b.*\bnicht mehr\b/.test(t)) return fuge("Nimm", p, wie ? `den ${wie}` : "das Auto", "weg");
    if (/\b(?:nimm|entzieh\w*)\b/.test(t) || /\bmelde\w*\b.*\bversicherung\b/.test(t)) return null;
    if (/protokoll/.test(t)) return /\b(?:anfordern|fordere?|mahne?n?|hol\w*|besorg\w*|erinnere?|brauche?n?|nachreichen|einfordern|einholen)\b|\bhol\b.*\bein\b/.test(t) ? fuge("Fordere das fehlende Protokoll an", p || fahrer ? `von ${p || fahrer}` : v ? `für den ${wie}` : "") : null;
    if (wie && /\bwieder (?:ganz|heile?|da|fit|fertig|ok|okay|in ordnung|fahrbereit|zuruck)\b|\blauft wieder\b|\bfahrt wieder\b|\brepariert\b|\baus der werkstatt\b/.test(t)) return `Der ${wie} ist wieder ganz`;
    if (/\b(?:absag\w*|abgesagt|streich\w*|storn\w*|verschieb\w*|verleg\w*|durchgefallen|drauf|montiert|gemacht|erledigt|gewechselt)\b|^(?:bitte )?sag\b.* ab$/.test(t) && !/\b(?:kaputt|defekt)\b/.test(t)) return null;   // S2 25.12 : ein Termin, der nicht stattfindet, und eine Arbeit, die getan ist, werden kein neuer Termin
    if (/\b(?:olwechsel|inspektion|wartung|reifenwechsel|reifen wechseln|service|werkstatt ?termin|tuv|zur werkstatt|in die werkstatt|bremsen machen)\b/.test(t) && (v || /\btermin\b/.test(t)) && (z || t.split(" ").length > 3 || /\b(?:termin|zum|zur|machen)\b/.test(t))) return /^(?:bitte )?(?:leg|trag|mach|plan|bring)/.test(t) && v && !/^mach/.test(t) ? null : fuge("Leg einen Werkstatt-Termin an", v ? `für ${v}` : "", z, /\btuv\b/.test(t) ? "TÜV" : "");
    if (wie && /\b(?:springt nicht an|kaputt|defekt|platten|panne|qualmt|raucht|streikt|liegen ?geblieben|lampe leuchtet|gerausch\w*|verliert ol)\b/.test(t)) return /springt nicht an/.test(t) ? `Der ${wie} springt nicht an` : /platten/.test(t) ? `Der ${wie} hat einen Platten` : `Der ${wie} ist kaputt`;
    if (v && p && !/\b(?:hat|hot|hatte|kaputt|kein|nicht|spiegel|kratz\w*|beule|delle|schaden|unfall|scheibe|strafzettel|notier\w*|schreib auf)\b/.test(t)) return fuge(`Weise ${p} das Fahrzeug ${v} zu,`, z).replace(/,$/, "");
    return null;
  },
  material({ t, klar, p, ort, welt }) {
    if (/\bcheck ?-?in\b/.test(t)) return null;
    const inv = liste((wissen(welt, "r_material") || {}).inventar).filter((a) => a && !a.deletedAt).map((a) => txt(a.name)), a = einer(t, inv), n = a ? menge(t, a) : "", z = zeitWorte(klar);
    if (/\bruckgaben?\b|\bzuruck\w*/.test(t) && p && /\b(?:erinnere?|erinnern|mahne?n?|sag|schreib)\b/.test(t)) return `Erinnere ${p} an die Rückgabe`;
    if (/\b(?:zuruckgebracht|zuruckgegeben|abgegeben|zuruckgeliefert|wieder abgegeben|ruckgabe\b.*\b(?:ver)?buchen)\b|\bzuruck$/.test(t) && !/\bnicht\b/.test(t) && (p || a)) return /^hol|^nimm/.test(t) ? null : fuge("Hol", n, a || "das Material", p ? `von ${p}` : ort ? `von ${ort}` : "", "zurück");
    const schaden = t.replace(/(?: das| bitte| mal)*(?: (?:gegangen )?(?:melden|meld|melde|eintragen|trag ein|buchen|aufnehmen|eintrag|vermerken|notieren|gegangen))(?: das| bitte)*$/, "").replace(/^(?:meld|melde|trag) /, "").replace(/ gegangen$/, "");   // MA-3 24.12 : « … verloren gegangen, bitte vermerken »
    if (/\b(?:kaputt|defekt|beschadigt|zerbrochen|geklaut|gestohlen|verschwunden|verloren|weg|futsch|hin)$/.test(schaden)) {
      const wort = a || txt(klar.replace(/[.!\s]*$/u, "").replace(/,?\s+(?:das\s+)?bitte\s+(?:melden|eintragen|vermerken|notieren|buchen|aufnehmen)$/iu, "").replace(/\s+(?:ist|sind|wurden?|worden|gerade|jetzt|leider|haben wir|hab ich|habe ich|kaputt|defekt|beschädigt|zerbrochen|gegangen|geklaut|gestohlen|verschwunden|verloren|weg|futsch|hin)(?=\s|$)/giu, "").replace(/^(?:das|die|der|ein|eine|einen|unser|unsere)\s+/iu, "")); if (!wort || wort.split(" ").length > 4) return null;
      const vor = (/(?:^|\s)(ein|eine|der|die|das|unser|unsere)\s/iu.exec(klar) || [])[1]; return `${vor ? `${gross(vor.toLowerCase())} ` : ""}${gross(wort)} ist ${/geklaut|gestohlen|verschwunden|verloren|weg$/.test(schaden) ? "weg" : "kaputt"}`;
    }
    if (/\b(?:losch\w*|stornier\w*|storno|stopp\w*|streich\w*|abbestell\w*|gestoppt)\b/.test(t)) return null;   // SMART-1 26.12 : « lösch die Aufgabe … nachbestellen » bestellte sonst
    if (/\b(?:bestell\w*|nachbestell\w*|kauf\w*|order\w*|nachkaufen)\b/.test(t) || (/\bbrauche?n?\b/.test(t) && /\b(?:wir|ich)\b/.test(t) && /\b(?:neue\w*|mehr|nachschub)\b/.test(t))) return a ? fuge("Bestell", n, a, "nach") : null;
    if (a && (p || ort) && !/\b(?:hat|hatte|bestand|nicht|bedarf)\b|\bvon .* nach |\b(?:umlager\w*|geklaut|gestohlen|verbraucht|geliefert|lieferung|repariert)\b/.test(t) && (n || /\b(?:gib|gebt|schick\w*|bring\w*|liefer\w*|bekommt|kriegt|braucht|pack\w*|rausgeben|ausgeben|geben)\b/.test(t))) return p ? fuge("Gib", p, n, a, ort ? `für ${ort}` : "", z) : fuge("Gib", n, a, "aus für", ort, z);
    return null;
  },
  unterkunft({ t, klar, p, ort, leute }) {
    const z = zeitWorte(klar), h = /\b((?:Haus|Pension|Hotel|Wohnung|Ferienwohnung|Unterkunft)\s+(?!für|fuer|ab|am|von|bis|in|kündigen|beenden)[\p{L}\d-]+)/iu.exec(klar), haus = h ? h[1].split(" ").map(gross).join(" ") : null;
    if (/\blohnt\b|\boder\b/.test(t)) return null;
    if (/\bkundige?n?\b|\bbeende\w*\b/.test(t)) return haus || p ? `Beende die Unterkunft ${p ? `von ${p}` : haus}` : null;
    if (p && /\b(?:nimm|hol)\b.*\braus\b|\bmelde?\b.*\bab$/.test(t)) return fuge(`Beende die Unterkunft von ${p}`, z);
    if ((p || leute.length) && haus && /\b(?:ins|im|in|fur|steck|bring|pack|setz|leg)\b/.test(t) && !/\b(?:ist|wohnt|hat|schlaft)\b/.test(t)) return fuge("Buche eine Unterkunft für", leute.join(" und "), `in ${haus}`, z);
    if (p && /\b(?:zieht|reist|geht|muss)\b.*\b(?:aus|raus|ab)\b|\bauszug\b|\babmelden\b|\bausgezogen\b/.test(t)) return fuge(`Beende die Unterkunft von ${p}`, z);
    if (/\b(?:buch\w*|reservier\w*|such\w*|besorg\w*|organisier\w*|finde?|einquartieren|unterbringen)\b/.test(t) && (p || ort || /\b(?:zimmer|hotel|unterkunft|bett|pension)\b/.test(t))) return fuge("Buche eine Unterkunft", p ? `für ${p}` : "", haus ? `in ${haus}` : "", z);
    if (p && z && /\b(?:hotel|zimmer|unterkunft|bett|schlafplatz|pension)\b/.test(t) && !/\b(?:hat|hatte|wohnt|schlaft|ist)\b/.test(t)) return fuge("Buche eine Unterkunft für", p, haus ? `in ${haus}` : "", z);
    return null;
  },
  fahrgemeinschaft({ t, klar, roh, p, ort, leute }) {
    const z = zeitWorte(klar), ersatz = p || z ? fuge("Prüfe die Fahrten", p ? `von ${p}` : "", z, "nach einem Ersatz") : "Prüfe die Fahrten nach einem Ersatz.";
    if (/\bkrank\b|\bfallt aus\b|\bersatzfahrer\w*|\babsagen\b|^sag\b.*\bab$|\babgesagt\b/.test(t) && (p || /\b(?:fahrer|fahrt|ersatz\w*)\b/.test(t)) && !/\bersatz fur die schicht\b/.test(t)) return /\b(?:fahrt|fahrer|fahrt\w*|ersatzfahrer\w*)\b/.test(t) ? ersatz : null;
    if (/\b(?:wen|jemand|einen) anders\b|\banders der fahrt\b/.test(t) || /\bfahrer\b/.test(t) && /\b(?:einspringen|statt|anderen|ersatz)\b/.test(t)) return ersatz;
    if (/\b(?:prufen|pruf|prufe|anschauen|geandert|plananderung)\b/.test(t)) return null;
    if (/\b(?:bestatig\w*|zusagen|fix machen|festmachen)\b/.test(t) && !/\b(?:nicht|unbestatigt\w*|bestatigt)\b/.test(t)) return fuge("Bestätige die Fahrt", p ? `von ${p}` : "", z);
    if (/\b(?:sag|sagt|schreib\w*|gib|schick\w*|informier\w*|meld\w*|benachrichtig\w*)\b/.test(t) && /\b(?:besatzung|allen|alle|fahrern?|mitfahrern?|leuten|truppe|jedem)\b/.test(t) && !/:\s/u.test(klar) && !/\b(?:adresse|anschrift)\b/.test(t)) { const eigen = /\b(dass\s.+?)[.!\s]*$/iu.exec(roh || ""); return `${fuge("Informiere die Besatzung", p ? `von ${p}` : "", z)}${eigen ? `: Bitte beachten, ${eigen[1].replace(/^D/u, "d")}` : ""}`; }   // MA-3 24.12 : les mots dictés partent, pas seulement la Fahrt du plan
    if ((/\b(?:mach\w*|stell\w*|plan\w*|teil\w*|organisier\w*|bau\w*|zusammenstellen)\b/.test(t) && /\b(?:autos?|fahrt|fahrten|fahrgemeinschaft\w*|wagen|mitfahrer)\b/.test(t)) || (leute.length >= 2 && /\b(?:nimmt|mitfahren|fahrt|fahren|pack\w*|setz\w*|mit|soll)\b/.test(t) && !/\b(?:nicht|abgeholt)\b/.test(t)) || (p && /^(?:pack|setz)\w* .*\b(?:auto|wagen)\b/.test(t))) return fuge("Stell die Fahrgemeinschaft", leute.length ? `für ${leute.join(" und ")}` : ort ? `für ${ort}` : "", z, "zusammen");   // les noms dits restent : le geste ne range que des autos entiers, et il le dit
    return null;
  },
  kraftstoff({ t, klar, p }) {
    if (/\b(?:ruckzahlung\w*|zuruckgezahlt|aufrechnung\w*|verrechnung\w*|tankkarten?)\b/.test(t)) return null;   // A4 24.12 : ces mots ont leur propre décision (voll1224/rsKraftGeld.js)
    if (/\b(?:lohn|gehalt)\b/.test(t)) return /^(?:zieh|behalt)/.test(t) ? (p && /\b(?:ab|ein)$/.test(t) ? null : p ? `Zieh ${p} das Tankgeld vom Lohn ab` : null) : p && /\b(?:abziehen|einbehalten|verrechne\w*)\b/.test(t) ? `Zieh ${p} das Tankgeld vom Lohn ab` : null;
    if (/\blex(?:office|ware)?\b/.test(t)) return /^(?:schick|send|lad|ubertrag|buch|gib)/.test(t) ? null : "Schick die Belege an Lexoffice";
    if (p && /\b(?:verrechnen|verrechne)\b/.test(t)) return `Zieh ${p} das Tankgeld vom Lohn ab`;
    const beleg = /\b(?:tank)?(?:belege?n?|bons?|quittung\w*|zettel|tankzettel)\b/.test(t);
    if (beleg && /\b(?:ordne|zuordnen)\b|\bzur\b.*\bfahrt\b/.test(t)) return p ? `Ordne den Beleg von ${p} seiner Fahrt zu` : "Ordne einen Beleg seiner Fahrt zu.";
    if (beleg && /\b(?:frag\w*|mahn\w*|anmahnen|erinnere?n?|anfordern|fordere?|brauche|schreib\w*|sag)\b/.test(t)) return p ? `Fordere den Tankbeleg von ${p} an` : "Fordere die fehlenden Belege an.";
    if (!p || beleg) return null; const grund = (/\b(?:weil|wegen|grund:?|ist)\s+(.+)$/iu.exec(klar) || /\b((?:viel )?zu (?:teuer|viel|hoch|weit|oft)|falsch\w*|doppelt|kein \p{L}+ dabei)\b/iu.exec(klar) || [])[1]; const warum = grund ? `, ${(/\b(weil|wegen)\s/iu.exec(klar) || [""])[0].toLowerCase()}${txt(grund).replace(/[.!]+$/, "")}` : "";
    if (/\b(?:ablehnen|ablehn\w*|abgelehnt|lehn\w*|nein|stopp\w*)\b|\b(?:kriegt|bekommt) (?:kein|nichts|keinen)\b/.test(t)) return `Lehn die Tankanfrage von ${p} ab${warum}`;
    if (/\b(?:genehmig\w*|freigeben|frei|ok|okay|bewillig\w*|passt|zahl\w*|auszahlen|ja|geht klar|in ordnung)\b/.test(t) && !/\bnicht\b/.test(t)) return `Gib die Tankanfrage von ${p} frei${warum}`;
    return null;
  },
  qm({ t, klar, p, ort }) {
    const z = zeitWorte(klar), ORT = ort ? [nameWeg(ort)] : [];
    if (/\bbeinahe? ?unfall\b/.test(t) && !/\bwurden? .*\bgemeldet\b/.test(t) && !/^(?:(?:bitte|und) )*(?:zeig|offne|such|find|list|wie|wer|was|wo|wann|welche[rsnm]?|gab|gibt|hat|ist|sind|war)/.test(t)) {   // Z0 24.12 : au QM, un Beinahe-Unfall dicté est une Abweichung à enregistrer, pas un blessé
      const was = inhalt(klar, /^(?:bitte\s+)?(?:nimm(?: mal)?|leg\p{L}*|trag\p{L}*|erfass\p{L}*|meld\p{L}*|schreib\p{L}*|notier\p{L}*)\b/iu, /\b(?:(?:einen|ein|den|neuen)\s+)*beinahe?\s*-?\s*unfall\b/iu, /,?\s*\b(?:nimm|schreib|trag)\p{L}*\s+(?:das|des|es)\s+(?:bitte\s+)?(?:auf|ein|rein)\b/iu, /\b(?:rein|eintragen|erfassen|anlegen|aufnehmen|melden)\b/iu, ...ORT).replace(/(?:\s*,)+\s*/g, ", ");
      return abweichung(was ? `Beinahe-Unfall, ${was}` : "Beinahe-Unfall", ort);
    }
    if (/\b(?:probe ?audit|audit ?probe|testaudit)\b|\b(?:ub|ube|uben)\b.*\baudit\b|\baudit\b.*\b(?:uben|durchspielen|proben|simulieren)\b/.test(t) && !/^(?:bitte )?(?:zeig|offne|offene|geh zu|wo|wie|was|welche[rsnm]?|wann|wer)/.test(t)) return ort ? `Starte die Audit-Probe für ${ort}` : "Starte die Audit-Probe für einen Auftrag.";
    if (/\bnachweis ?paket\b|\b(?:nachweise|unterlagen|mappe)\b.*\b(?:zusammenstellen|vorbereiten|packen|zusammen|sammeln)\b|\b(?:stell|bereite|pack|sammel)\w*\b.*\b(?:nachweise|unterlagen)\b.*\baudit/.test(t)) return ort ? fuge("Bereite das Nachweis-Paket für", `${ort}${z ? "," : ""}`, z, "vor") : "Bereite das Nachweis-Paket vor.";
    if (/\b(?:qualitatsbericht|bericht|meldung)\b/.test(t) && /\b(?:kunden?|auftraggeber|ag|gmbh)\b/.test(t)) return ort ? `Bereite die Meldung an den Auftraggeber für ${ort} vor` : "Bereite die Meldung an den Auftraggeber vor.";
    if (/\blektion\b|\bschreib\w*\b.*\blehre\b|\blehre\b.*\b(?:daraus|aufschreiben|schreiben|festhalten)\b|\bdaraus lernen\b/.test(t)) return ort ? `Schreib eine Lektion für ${ort}` : "Schreib eine Lektion für eine Baustelle.";
    if (/\b(?:schreib\w*|meld\w*|sag|informier\w*|meldung)\b.*\b(?:kunden?|auftraggeber)\b/.test(t)) return ort ? `Bereite die Meldung an den Auftraggeber für ${ort} vor` : "Bereite die Meldung an den Auftraggeber vor.";
    if (/\bmassnahmen?\b/.test(t) && /^(?:(?:bitte|neue|eine) )*(?:mach|leg|trag|erstell|massnahme|setz|neu)/.test(t) && !/\b(?:uberfallig|offen|nicht)\b/.test(t)) {
      const was = inhalt(klar, /^(?:bitte\s+)?(?:mach\p{L}*|leg\p{L}*|trag\p{L}*|erstell\p{L}*|setz\p{L}*)\b/iu, /\b(?:da |daraus |eine |neue )*ma(?:ß|ss)nahmen?\b(?:\s+draus)?/iu, /\s(?:an|ein|anlegen|erstellen|eintragen)(?=\s*$|:)/iu, /^[\s,]*soll\b/iu, ...ORT, p ? nameWeg(p) : /$^/, p ? nameWeg(p.split(" ")[0]) : /$^/, p ? nameWeg(p.split(" ").at(-1)) : /$^/, ZEIT_WEG);
      return fuge("Lege eine Maßnahme", ort ? `zu ${ort}` : "", "an", was ? `: ${was}` : "", p ? `, ${p}` : "", z ? `, ${z}` : "").replace(/^(Lege eine Maßnahme(?: zu .+?)? an)\s*,/, "$1:");
    }
    if (p && z && /\bsoll\b/.test(t) && /\b(?:reparieren|nachrusten|erneuern|beheben|austauschen|aufbauen|absichern|kontrollieren)$/.test(t)) return fuge(`Lege eine Maßnahme${ort ? ` zu ${ort}` : ""} an: ${inhalt(klar, ...ORT, /\bsoll\b/iu, nameWeg(p), nameWeg(p.split(" ")[0]), nameWeg(p.split(" ").at(-1)), ZEIT_WEG)}, ${p}, ${z}`);
    if (/^(?:mach|leg|trag|erfass|meld|schreib|nimm .*\bauf\b|notier|neue abweichung|neuer mangel|abweichung melden|mangel melden|ich habe? .*\b(?:gesehen|gefunden|entdeckt)\b)/.test(t) && /\b(?:abweichung|mangel|schreib auf|notier\w*|problem|fehler)\b/.test(t)) {
      const was = inhalt(klar, /^(?:bitte\s+)?(?:nimm(?: mal)?|mach\p{L}*|leg\p{L}*|trag\p{L}*|erfass\p{L}*|meld\p{L}*|schreib\p{L}*(?:\s+auf)?|notier\p{L}*|ich habe?)\b/iu, /\b(?:(?:eine|einen|ein|neue|neuer|neuen)\s+)*(?:abweichung|mangel|problem)\b(?:\s+(?:melden|auf|an|ein|gesehen|gefunden|entdeckt))?/iu, /\s(?:gesehen|gefunden|entdeckt)\b/iu, ...ORT);
      return abweichung(was, ort);
    }
    const auf = /^(?:nimm|nehme?)(?: mal| bitte)* auf:?\s*(.+)$/iu.exec(klar); if (auf) return abweichung(inhalt(auf[1], ...ORT), ort);
    return null;
  },
  projektmanager({ t, klar, ort, welt }) {
    const pr = /([\p{L}\d]+-Projekt)\b/iu.exec(klar), kunden = liste(welt && welt.data && welt.data.stammdaten && welt.data.stammdaten.kunden).map((k) => txt(k && k.name ? k.name : k)), kunde = kunden.find((k) => flachSatz(k) && ` ${t} `.includes(` ${flachSatz(k)} `)) || (/([\p{L}\d&.-]+\s+(?:GmbH|AG|KG))\b/iu.exec(klar) || [])[1];
    const was = pr ? pr[1].split("-").map(gross).join("-") : ort || (kunde ? kunde : ""), z = zeitWorte(klar), uhr = (/\bum\s+(\d{1,2}(?:[:.]\d{2})?)/iu.exec(klar) || [])[1];
    const mehr = inhalt(klar, /^(?:bitte\s+)?(?:mach|leg|schreib|erstell|stell|trag)\p{L}*\b(?:\s+mir)?/iu, /\b(?:(?:einen|ein|den|neuen)\s+)*nachtrag\b(?:\s+(?:an|schreiben|anlegen|erfassen))?/iu, ...(was ? [new RegExp(`(?:\\b(?:fürs?|für das|von|vom|beim|bei|zum)\\s+)*${was.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}])`, "giu")] : []), /,?\s*(?:bitte\s+)?(?:erfassen|anlegen|eintragen|bitte)\s*$/iu);
    if (/\bnachtrag\b/.test(t) && (/\b(?:mach\w*|leg\w*|schreib\w*|erstell\w*|anlegen|erfass\w*|erfasen|eintragen|stell\w*)\b/.test(t) || /^(?:neuer |ein )?nachtrag (?:fur|von|uber)\b.*\b(?:mehr|zusatzlich\w*|stunden|euro)\b/.test(t))) return fuge("Lege einen Nachtrag an", was ? `für ${was}` : "", mehr && was ? `: ${mehr}` : "");
    if (/\bbaustelle\b/.test(t) && /\b(?:leg\w*|anlegen|erstell\w*|mach\w*|neue?)\b/.test(t) && /\b(?:neue?|an|anlegen|auf)\b/.test(t) && !/\bfertig\b/.test(t)) { const neu = ort || (/\bbaustelle\s+((?!an\b|auf\b|anlegen\b|ein\b|aus\b|für\b|bitte\b)\p{L}[\p{L}\d .-]*?)(?=\s+(?:an|anlegen|auf|ein|bitte)\b|$)/iu.exec(klar) || [])[1]; return neu ? `Lege die Baustelle ${neu} aus dem Auftrag an` : "Lege die Baustelle aus dem Auftrag an."; }
    if (/\b(?:abschliessen|abgeschlossen|zumachen|schliessen)\b|^schliess\b.*\bab$|\bmach\w*\b.*\bzu$|\bfertig\b.*\b(?:zu|abhaken|abschliessen)\b/.test(t) && /\b(?:projekt|baustelle|auftrag)\b/.test(t)) { const nr = /(?:^|\s)a[\s-]?(\d{3,6})(?=\s|$)/u.exec(t); return was ? `Schließ ${pr ? "das Projekt" : "die Baustelle"} ${was} ab` : nr ? `Schließ den Auftrag A-${nr[1]} ab` : "Schließ eine Baustelle ab."; }   /* A5 25.12 : die gesagte Nummer bleibt */
    if (/\b(?:kunden)?(?:termin|besprechung|meeting|treffen|gesprach)\b/.test(t)) return was || z ? fuge("Bereite den Kundentermin", was ? `für ${was}` : "", z, uhr ? `um ${uhr} Uhr` : "", "vor") : "Bereite den Kundentermin vor.";
    if (/^(?:pruf\w*|schau|check\w*|guck|rechne?)\b/.test(t) && /\b(?:schaffen|machbar\w*|annehmen|machen konnen|stemmen)\b/.test(t)) return was ? `Prüfe die Machbarkeit für ${was}` : "Prüfe die Machbarkeit eines Auftrags.";
    return null;
  },
};

/** L'ordre court d'un des sept profils, écrit comme son geste le lit ; `null` : ce n'en est pas un, ou il est déjà écrit ainsi. */
/** « Besprechung mit InfraGo am 12.01., trag mir das in den Kalender » : eine Erinnerung für mich, keine Vorbereitung (A4 26.12). */
const eigenerTermin = (q, o) => { const s = /besprechung|meeting|termin|treffen|gespräch|telefonat|begehung/iu.test(q || "") ? hausFrage(q, { welt: o.welt, jetzt: o.jetzt || new Date(), drole: o.kontext && o.kontext.drole }) : null; return s && s.startsWith("Erinner mich") ? s : null; };
export const siebenOrdre = (q, o = {}) => eigenerTermin(q, o) || (/^erinner mich am \d\d\.\d\d\.\d{4}.*\san:\s/iu.test(q || "") ? null : allesGesagt(siebenRoh(q, o), q, o));   // A4 26.12 : der Satz nennt alles, was gesagt wurde (nichtsVerloren1226.js)
function siebenRoh(q, { welt = null, kontext = null } = {}) {
  const drole = kontext && kontext.drole, roh = txt(q); if (!istSieben(drole) || !roh || roh.length > 200 || /\?\s*$/u.test(roh)) return null;
  if (drole === "unterkunft" || drole === "fahrgemeinschaft") { const h = hausFahrtOrdre(roh, { welt, kontext }); if (h) return h === roh ? null : h; }
  if (istA5HausOrdre(roh) || (drole === "fahrgemeinschaft" && /^(?:bitte\s+)?(?:pass|prüf|kontrollier|korrigier|aktualisier|gleich)\S*\s.*\bplan\b/iu.test(roh))) return null;   // « Setz Max morgen in das Auto von Erika » hat seinen eigenen Auftrag (voll1224/haus-a5.js, haus-a5b.js) : der Satz bleibt, wie er gesagt ist (A5, 24.12.)
  const leute0 = maVon(welt).map((m) => txt(m && m.name)), orte = orteVon(welt), klar = woerterKlar(roh, [...leute0, ...orte]).replace(/\s+/g, " "), t = flachSatz(klar).replace(/^(?:lass uns|mal|bitte|so|jo|ok) /, "");
  if (!t || FRAGT.test(t) || /^fährt\b/iu.test(klar) || (/\bdass\b/.test(t) && !(drole === "material" && /\berinner\w*\b.*\bzuruck/.test(t)) && !(drole === "fahrgemeinschaft" && /\b(?:besatzung|mitfahrern?|allen|fahrern)\b/.test(t))) || /^(?:schick|schreib|sag)\w*\b(?! auf:).*:\s/iu.test(klar)) return null;
  const sagMal = /^sag mal,?\s+(.+)$/iu.exec(roh); if (sagMal && FRAGT.test(flachSatz(woerterKlar(sagMal[1])))) return `${gross(sagMal[1])}?`;
  const ort = einer(t, orte, leute0.flatMap((n) => flachSatz(n).split(" "))), ohneOrt = txt(` ${ort ? ` ${t} `.replace(` ${flachSatz(ort)} `, " ") : t} `.replace(/ (?:haus|pension|hotel|wohnung) (?!fur |ab |am )\w+ /, " ")), leute = alle(ohneOrt, leute0), p = leute.length === 1 ? leute[0] : null;
  const neu = LESER[drole]({ t, klar, roh, p, ort, leute, welt }); return neu && flachSatz(neu) !== flachSatz(roh) ? neu : null;
}

const UNFALL_LISTE = /^(?:arbeits)?unf(?:a|ae|ä)lle?\s+(?:(?:im|in)\s+)?(?:dies\S*|letzt\S*|vorig\S*|vergangen\S*)\s+(?:monat|jahr|quartal|wochen?)[?.!]*$/iu;   // « unfall diesen monat » demande la liste ; « unfall am gleis » appelle les secours
/** Une question de ces profils (« wo muss ich noch prüfen, ob die Maßnahme … ») n'est pas une Meldung de la route. */
export function siebenFragt(q, { welt = null, kontext = null } = {}) {
  const drole = kontext && kontext.drole; if (!istSieben(drole)) return false;
  const f = flachSatz(woerterKlar(q)); return (FRAGT.test(f) || UNFALL_LISTE.test(f)) && siebenFrage(q, { personen: maVon(welt).map((m) => txt(m && m.name)), baustellen: orteVon(welt) }, drole).startsWith("⇢");
}
