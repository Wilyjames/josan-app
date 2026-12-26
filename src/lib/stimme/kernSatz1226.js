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
const ZAHL = { Z: "zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig hundert".split(" "), M: "fünf zehn fünfzehn zwanzig dreißig".split(" ") };
const LISTE = KERN.split(/[|\n]/).flatMap((s) => { const m = s.match(/\{([ZM])\}/); return m ? ZAHL[m[1]].map((z) => s.replace(m[0], z)) : [s]; }), DA = new Set(LISTE), HAT_ZAHL = /[a-zäöüß]*(?:zehn|zig|ßig|hundert|fünf) (?:euro|minuten)/;
//  Zusammengesetzte Wörter kennt der Motor nur in Stücken.
const STUECK = [["tankbeleg", "tank beleg"], ["krankmeldung", "krank meldung"]], teilen = (s) => STUECK.reduce((x, [a, b]) => x.replaceAll(a, b), s), ganz = (s) => STUECK.reduce((x, [a, b]) => x.replaceAll(b, a), s);
export const KERN_GANZ = Object.freeze(LISTE);
export const istKern = (s) => DA.has(s);
export const KERN_SAETZE = Object.freeze(LISTE.map(teilen));
const FRAGT = /^(?:wer|wo|was|wann|welche[rsnm]?|hat|ist|sind|gibt|zeig|warum|wie) /, ohneZahl = (s) => s.replace(/ für \S+ euro/, "").replace(/ \S+ minuten/, "");
export const GRENZE = Object.freeze({ sicher: 0.36, nah: 0.3, zeig: 0.5 });

/** Fast wörtlich einer dieser Sätze (« Ich will einen Schaden milden ») ? → der Satz oder null. Zahlen und Tage müssen gleich sein. */
const FEST = /\b(?:heute|morgen|nächste|kein|nicht|\S*(?:zehn|zig|ßig|hundert|fünf)|\d+)\b/g, fest = (s) => (s.match(FEST) || []).join(" ");
export function kernNah(t) {
  const x = String(t || "").toLowerCase().replace(/[^a-zäöüß0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); if (DA.has(x)) return x; if (x.split(" ").length < 3) return null;
  const l = LISTE.map((s) => ({ s, d: klangAbstand(s, x) })).sort((a, b) => a.d - b.d); return l[0].d <= 0.1 && l[1].d - l[0].d >= 0.04 && fest(l[0].s) === fest(x) ? l[0].s : null;
}
/** Die Zahl kommt aus dem Text des Servers, nie aus der Liste (« für 40 Euro » → « für 50 Euro »). */
export function mitZahl(satz, t) { const z = String(t || "").match(/\d+/g) || []; return z.length === 1 ? satz.replace(/\S+(?= (?:euro|minuten)\b)/i, z[0]) : satz; }
/** Ein halb verhörter Text (« Ich brauche, meine Korsche ») : der Satz, der am nächsten klingt, zum Antippen ; null, wenn keiner nah genug ist oder die Person fragt. Gemessen : bis 0.35 kein fremder Satz. */
export function kernFern(t, grenze = 0.35) {
  const x = String(t || "").toLowerCase().replace(/[^a-zäöüß0-9 ]+/g, " ").replace(/\s+/g, " ").trim(), n = x.split(" ").length; if (n < 2 || n > 9 || FRAGT.test(x)) return null;
  const zahl = (x.match(/\d+/g) || []).length, glatt = ohneZahl(x.replace(/ (?:um|mit) (?=\d+ minuten)/, " ").replace(/ vor (?=\d+ euro)/, " für ")); if (zahl > 1) return null;
  const l = LISTE.filter((s) => HAT_ZAHL.test(s) === (zahl === 1)).map((s) => ({ s, d: klangAbstand(ohneZahl(s), glatt) })).sort((a, b) => a.d - b.d); return l.length && l[0].d < grenze ? mitZahl(l[0].s, x) : null;
}
/** `kern` : was der Motor nur mit KERN_SAETZE hörte ; `frei` : was er frei hörte (Texte, klein). → { text } sicher, { meinst: [a, b] } zum Antippen, oder null : kein Satz dieser Liste. */
export function kernUrteil(kern, frei, G = GRENZE) {
  const k = ganz(String(kern || "").trim()), f = String(frei || "").trim(); if (!k || k.split(" ").length > 9) return null;
  const nach = (a, w = 0.5) => LISTE.filter((s) => s !== a).map((s) => ({ s, d: w * klangAbstand(s, k) + (1 - w) * klangAbstand(s, f || k) })).sort((x, y) => x.d - y.d);
  if (DA.has(k)) { const d = klangAbstand(k, f); if (d > G.zeig + 0.2) return null; if (HAT_ZAHL.test(k) && !f.includes(k.match(HAT_ZAHL)[0])) { const kurz = ohneZahl(k); return { meinst: [k, DA.has(kurz) ? kurz : nach(k)[0].s] }; }
    return d <= G.sicher ? { text: k } : { meinst: [k, nach(k)[0].s] }; }
  if (!/^wie viel urlaub habe/.test(f) && /^(?:wer|wo|was|wann|welche[rsnm]?|hat|ist|sind|gibt|mit|zeig|warum|wie) /.test(f)) return null;   // eine Frage : keiner dieser Sätze
  const l = nach(null, 0.7), [a] = l, b = l.find((x) => x !== a && ohneZahl(x.s) !== ohneZahl(a.s)); return a.d <= G.nah ? { meinst: [a.s, b.s] } : null;
}
