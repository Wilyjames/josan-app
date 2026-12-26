// 26.12.2026 — FONCTIONS-2 (josan:ohr_server_1225 und josan:stimme_akzent_1225) : die häufigsten kurzen Sätze der Mitarbeiter, auch mit starkem Klang.
//  « Ich bin krank » hörte das Gerät als « Ewig gern » : in der großen Liste (7000 Sätze) geht ein kurzer Satz unter. Hier hört derselbe Motor denselben Ton noch einmal, NUR mit diesen Sätzen.
//  Er legt fremde Sätze in Wortsalat (« wir haben komme eine »), nicht in einen Satz der Liste : ein ganzer Satz der Liste ist darum ein starkes Zeichen. Ist es nicht sicher, stehen zwei Sätze zum Antippen ; nie eine falsche Karte.
//  Rein, ohne Netz, ohne Speicher.
import { klangAbstand } from "./hausSatz.js";

const KERN = `ich bin krank|ich bin heute krank|ich bin krank und kann nicht kommen|ich bin krank und komme heute nicht|ich melde mich krank|ich habe fieber|ich habe eine krankmeldung
ich kann nicht kommen|ich kann heute nicht kommen|ich kann morgen nicht kommen|ich kann heute nicht arbeiten|ich kann morgen nicht arbeiten|ich komme heute nicht|ich komme morgen nicht
ich habe getankt|ich habe heute getankt|ich habe für {Z} euro getankt|ich habe das auto getankt|ich muss tanken
ich habe einen tankbeleg|ich habe den tankbeleg|ich will den tankbeleg hochladen|tankbeleg hochladen|ich habe den beleg verloren|der tankbeleg ist weg
das auto ist kaputt|der bus ist kaputt|ich will einen schaden melden|ich habe einen schaden am auto|schaden melden|das auto hat einen schaden|der reifen ist kaputt|das auto springt nicht an
ich komme zu spät|ich komme später|ich komme heute später|ich komme {M} minuten später|ich komme eine stunde später|ich stehe im stau
ich bestätige meine schicht|schicht bestätigen|schicht ist okay ich komme|die schicht ist okay|ich komme zur schicht|ich habe meine schicht bestätigt|ich nehme die schicht an
ich möchte urlaub|ich brauche urlaub|ich möchte nächste woche urlaub|ich brauche nächste woche urlaub|ich will urlaub beantragen|ich brauche morgen frei|wie viel urlaub habe ich noch
es fehlt material|material fehlt|wir haben kein material mehr|wir brauchen material|wir brauchen mehr material|das material ist nicht da
ich hatte einen unfall|es gab einen unfall|ich habe mich verletzt|ein kollege hat sich verletzt|wir hatten einen unfall
ich brauche neue handschuhe|meine handschuhe sind kaputt|ich brauche neue schuhe|ich brauche eine neue warnweste|ich brauche einen helm|meine schuhe sind kaputt
ich brauche einen vorschuss|ich brauche bitte einen vorschuss|ich möchte einen vorschuss|ich brauche geld`;
/** Nur in der App der Mitarbeiter dazu : was sie sonst jeden Tag sagen und fragen. Im Büro klänge « wo arbeite ich heute » wie « wo arbeitet Enno heute ». */
const MEHR = `kann ich einen vorschuss bekommen|bekomme ich einen vorschuss
mir geht es nicht gut|mir ist schlecht|ich habe kopfschmerzen|ich habe rückenschmerzen|ich bin erkältet|ich muss zum arzt|ich bin beim arzt|ich bin im krankenhaus|mein kind ist krank|ich bin morgen krank|ich bin wieder gesund|ich komme morgen wieder
ich muss noch tanken|ich habe voll getankt|die tankkarte geht nicht|ich habe die tankkarte verloren|wo ist die tankkarte|hier ist der tankbeleg|ich habe diesel getankt
das auto hat eine panne|wir haben eine panne|der motor geht nicht|die batterie ist leer|das licht am auto ist kaputt|die bremse ist kaputt|das auto muss in die werkstatt|der schlüssel ist weg|ich habe den schlüssel verloren|welches auto habe ich|wo steht das auto|wer fährt morgen|wer fährt mit mir
ich verspäte mich|ich habe verschlafen|der zug hat verspätung|ich bin gleich da|ich bin unterwegs|ich bin da|ich bin auf der baustelle|wir sind auf der baustelle|wir stehen im stau|wir kommen später
wann muss ich morgen anfangen|wann fange ich morgen an|wann beginnt meine schicht|wo arbeite ich morgen|wo arbeite ich heute|wo muss ich morgen hin|mit wem arbeite ich heute|wer arbeitet morgen mit mir|arbeite ich am samstag|habe ich morgen frei|habe ich morgen schicht|was mache ich morgen|wie ist die adresse|wo ist der treffpunkt|wann ist treffpunkt|wer ist mein chef heute
ich kann die schicht nicht machen|ich kann die schicht nicht annehmen|ich möchte die schicht tauschen|ich will die schicht tauschen|ich kann am samstag arbeiten|ich kann am sonntag nicht arbeiten|ich kann nächste woche nicht arbeiten|ich will mehr arbeiten
ich möchte morgen frei haben|ich brauche am freitag frei|ich brauche eine woche urlaub|ich möchte zwei wochen urlaub|wann habe ich urlaub|ist mein urlaub genehmigt|habe ich noch urlaub
wir brauchen neue schrauben|wir brauchen kabel|wir brauchen eine leiter|wir brauchen werkzeug|das werkzeug ist kaputt|die maschine ist kaputt|das gerät ist kaputt|das funkgerät geht nicht|der akku ist leer|die lampe ist kaputt|wir haben kein wasser|wir haben keinen strom|es fehlt werkzeug
ich bin gefallen|ich habe mir wehgetan|ich blute|ein kollege ist gefallen|wir brauchen hilfe|es ist etwas passiert
ich brauche eine neue hose|ich brauche eine neue jacke|ich brauche einen neuen helm|ich brauche arbeitskleidung|ich brauche sicherheitsschuhe|ich brauche eine schutzbrille|ich brauche gehörschutz|mein helm ist kaputt|meine warnweste ist kaputt|meine hose ist kaputt|meine jacke ist kaputt
wann kommt mein geld|wann bekomme ich mein geld|mein lohn ist falsch|mein lohn ist nicht da|wo ist meine lohnabrechnung|zeig mir meine lohnabrechnung|wie viele stunden habe ich|wie viele stunden habe ich diese woche|wie viele überstunden habe ich|meine stunden sind falsch
ich fange jetzt an|ich mache jetzt pause|die pause ist zu ende|ich habe feierabend|wir sind fertig|die arbeit ist fertig|ich habe vergessen mich anzumelden|ich habe vergessen mich abzumelden|ich habe keine pause gemacht
wo schlafe ich|wo ist das hotel|wie ist die adresse vom hotel|die heizung ist kaputt|die heizung geht nicht|es gibt kein warmes wasser|die dusche ist kaputt|das zimmer ist schmutzig|der zimmerschlüssel ist weg
ich brauche den arbeitsvertrag|ich brauche eine bescheinigung|mein ausweis ist abgelaufen|mein führerschein ist abgelaufen|ich habe eine neue adresse|ich habe eine neue telefonnummer|ich habe ein neues konto|ich möchte mit dem chef sprechen|ich möchte mit dem büro sprechen|schreib dem büro|ich verstehe das nicht|ich brauche hilfe`;
const ZAHL = { Z: "zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig hundert".split(" "), M: "fünf zehn fünfzehn zwanzig dreißig".split(" ") }, HAT_ZAHL = /[a-zäöüß]*(?:zehn|zig|ßig|hundert|fünf) (?:euro|minuten)/;
const alle = (l) => l.split(/[|\n]/).flatMap((s) => { const m = s.match(/\{([ZM])\}/); return m ? ZAHL[m[1]].map((z) => s.replace(m[0], z)) : [s]; });
//  Zusammengesetzte Wörter kennt der Motor nur in Stücken.
const STUECK = [["tankbeleg", "tank beleg"], ["krankmeldung", "krank meldung"], ["tankkarte", "tank karte"]], teilen = (s) => STUECK.reduce((x, [a, b]) => x.replaceAll(a, b), s), ganz = (s) => STUECK.reduce((x, [a, b]) => x.replaceAll(b, a), s);
const FRAGT = /^(?:wer|wo|was|wann|welche[rsnm]?|hat|ist|sind|gibt|zeig|warum|wie|mit wem|habe ich|kann ich|bekomme ich|arbeite ich) /, ohneZahl = (s) => s.replace(/ für \S+ euro/, "").replace(/ \S+ minuten/, ""), glattmachen = (t) => String(t || "").toLowerCase().replace(/[^a-zäöüß0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
export const GRENZE = Object.freeze({ fest: 0.2, sicher: 0.36, nah: 0.3, zeig: 0.5 });
const FEST = /\b(?:heute|morgen|nächste|kein|nicht|\S*(?:zehn|zig|ßig|hundert|fünf)|\d+)\b/g, fest = (s) => (s.match(FEST) || []).join(" ");
/** Die Zahl kommt aus dem Text des Servers, nie aus der Liste (« für 40 Euro » → « für 50 Euro »). */
export function mitZahl(satz, t) { const z = String(t || "").match(/\d+/g) || []; return z.length === 1 ? satz.replace(/\S+(?= (?:euro|minuten)\b)/i, z[0]) : satz; }
const GROSS = /(^|[^\p{L}])(adresse|akku|arbeitskleidung|arbeitsvertrag|arzt|ausweis|auto|batterie|baustelle|beleg|bescheinigung|bremse|büro|bus|chef|diesel|dusche|euro|feierabend|fieber|freitag|führerschein|funkgerät|gehörschutz|geld|gerät|handschuhe|heizung|helm|hilfe|hose|hotel|jacke|kabel|kind|kollege|konto|kopfschmerzen|krankenhaus|krankmeldung|lampe|leiter|licht|lohn|lohnabrechnung|maschine|material|minuten|motor|panne|reifen|rückenschmerzen|samstag|schaden|schicht|schlüssel|schrauben|schuhe|schutzbrille|sicherheitsschuhe|sonntag|stau|strom|stunden?|tankbeleg|tankkarte|telefonnummer|treffpunkt|überstunden|unfall|urlaub|verspätung|vorschuss|warnweste|wasser|werkstatt|werkzeug|woche|wochen|zimmer|zimmerschlüssel|zug)(?![\p{L}])/gu;
/** Die Hauptwörter dieser Sätze groß, wie sie auf dem Knopf und auf der Karte stehen sollen. */
export const kernSchreiben = (t) => String(t || "").replace(GROSS, (_g, vor, w) => vor + w[0].toUpperCase() + w.slice(1)).replace(/(^|\s)((?:die|meine) )(arbeit|pause)(?!\p{L})/giu, (_g, a, b, w) => a + b + w[0].toUpperCase() + w.slice(1)).replace(/(keine|jetzt) pause(?!\p{L})/gu, "$1 Pause");
/** `ma` : die App der Mitarbeiter (mit MEHR). */
function kernBauen(ma) {
  const LISTE = Object.freeze(alle(ma ? `${KERN}\n${MEHR}` : KERN)), DA = new Set(LISTE);
  /** Fast wörtlich einer dieser Sätze (« Ich will einen Schaden milden ») ? → der Satz oder null. Zahlen und Tage müssen gleich sein. */
  function kernNah(t) {
    const x = glattmachen(t); if (DA.has(x)) return x; if (x.split(" ").length < 3) return null;
    const l = LISTE.map((s) => ({ s, d: klangAbstand(s, x) })).sort((a, b) => a.d - b.d); return l[0].d <= 0.1 && l[1].d - l[0].d >= 0.04 && fest(l[0].s) === fest(x) ? l[0].s : null;
  }
  /** Ein halb verhörter Text (« Ich brauche, meine Korsche ») : der Satz, der am nächsten klingt, zum Antippen ; null, wenn keiner nah genug ist oder die Person fragt. Gemessen : bis 0.35 kein fremder Satz. */
  function kernFern(t, grenze = 0.35) {
    const x = glattmachen(t), n = x.split(" ").length, fragt = FRAGT.test(x); if (n < 2 || n > 9 || (fragt && !ma)) return null;
    const zahl = (x.match(/\d+/g) || []).length, glatt = ohneZahl(x.replace(/ (?:um|mit) (?=\d+ minuten)/, " ").replace(/ vor (?=\d+ euro)/, " für ")); if (zahl > 1) return null;
    const l = LISTE.filter((s) => HAT_ZAHL.test(s) === (zahl === 1) && (!fragt || FRAGT.test(s))).map((s) => ({ s, d: klangAbstand(ohneZahl(s), glatt) })).sort((a, b) => a.d - b.d); return l.length && l[0].d < grenze ? mitZahl(l[0].s, x) : null;
  }
  /** `kern` : was der Motor nur mit KERN_SAETZE hörte ; `frei` : was er frei hörte (Texte, klein). → { text } sicher, { text, anderer } recht sicher (der Server darf noch mitreden), { meinst: [a, b] } zum Antippen, oder null : kein Satz dieser Liste. */
  function kernUrteil(kern, frei, G = GRENZE) {
    const k = ganz(String(kern || "").trim()), f = String(frei || "").trim(); if (!k || k.split(" ").length > 9) return null;
    const fragt = !/^wie viel urlaub habe/.test(f) && /^(?:wer|wo|was|wann|welche[rsnm]?|hat|ist|sind|gibt|mit|zeig|warum|wie) /.test(f);
    const nach = (a, w = 0.5) => LISTE.filter((s) => s !== a && !(fragt && ma && !FRAGT.test(s))).map((s) => ({ s, d: w * klangAbstand(s, k) + (1 - w) * klangAbstand(s, f || k) })).sort((x, y) => x.d - y.d);
    if (DA.has(k)) { const d = klangAbstand(k, f); if (d > G.zeig + 0.2) return null; if (HAT_ZAHL.test(k) && !f.includes(k.match(HAT_ZAHL)[0])) { const kurz = ohneZahl(k); return { meinst: [k, DA.has(kurz) ? kurz : nach(k)[0].s] }; }
      return d <= G.fest ? { text: k } : d <= G.sicher ? { text: k, anderer: nach(k)[0].s } : { meinst: [k, nach(k)[0].s] }; }
    if (fragt && !ma) return null;   // eine Frage : keiner dieser Sätze
    const l = nach(null, 0.7), [a] = l, b = l.find((x) => x !== a && ohneZahl(x.s) !== ohneZahl(a.s)); return a.d <= G.nah ? { meinst: [a.s, b.s] } : null;
  }
  return { ganz: LISTE, saetze: Object.freeze(LISTE.map(teilen)), istKern: (s) => DA.has(s), kernNah, kernFern, kernUrteil };
}
const gebaut = {};
export const kernFuer = (ma) => (gebaut[ma ? "ma" : "buero"] ||= kernBauen(!!ma));
export const { ganz: KERN_GANZ, saetze: KERN_SAETZE, istKern, kernNah, kernFern, kernUrteil } = kernFuer(false);
