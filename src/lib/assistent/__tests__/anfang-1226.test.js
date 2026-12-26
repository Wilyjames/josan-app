// Z2 26.12.2026 — DER ANFANG EINER REGEL : sagt er « passt nicht », dann passt sie wirklich nicht. An jeder Regel von Wily und an vielen Sätzen geprüft.
import { describe, expect, it } from "vitest"; import { anfaenge, ersetzeAlle, kannPassen, satzAnfang, stellen } from "../anfang1226.js"; import { regeln } from "../anlauf1226.js"; import "../gesprochen.js"; import "../../../modules/assistent/handelnBuero.js"; import "../../../modules/assistent/unterwegs.js";
const A = (re) => { const a = anfaenge(re); return a && [...a].sort(); };

describe("anfaenge", () => {
  it("feste Worte, Zweige, Wahlfreies, Klassen", () => {
    expect(A(/^(?:wer|wo) ist$/i)).toEqual(["wer ", "wo i"]); expect(A(/^Was(?: noch)? fehlt/i)).toEqual(["was "]); expect(A(/^(?:der )?bus/)).toEqual(["bus", "der "]); expect(A(/^[ab]c?d/u)).toEqual(["acd", "ad", "bcd", "bd"]);
    expect(A(/^(?:bitte\s+)?frage?\b/iu)).toEqual(["bitt", "frag"]); expect(A(/^a+b/)).toEqual(["a"]); expect(A(/^(?!wer)w\d/)).toEqual(["w0", "w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9"]); expect(A(/^a{0,2}bcde/)).toEqual(["a", "bcde"]); expect(A(/^(a|b)?(?<x>cd)$/)).toEqual(["acd", "bcd", "cd"]);
  });
  it("wo nichts sicher ist : null, die Regel entscheidet selbst", () => { for (const re of [/^\p{L}+/u, /^.*x/, /^(?:x)?/, /^[^a]b/, /^\s*(?:x|\S)/, /^(?:^a|)b?/, /^éa/, /[^a]b/, /(?<=x)y/, /a*/, /\p{Lu}x/u]) { expect(anfaenge(re), String(re)).toBe(null); expect(stellen(re), String(re)).toBe(null); } });
  it("ein Wort irgendwo im Satz", () => {
    const S = (re) => { const a = stellen(re); return a && [...a].sort(); }; expect(S(/(?:^|[^\p{L}])(?:kombi|bus)(?!\p{L})/iu)).toEqual(["bus", "komb"]); expect(S(/(?<v>^|[\s,(])am \d/)).toHaveLength(10); expect(S(/^a|b/)).toEqual(["a", "b"]); expect(S(/^wer/m)).toEqual(["wer"]); expect(S(/\b(?:nicht|kein\w*)\b/i)).toEqual(["kein", "nich"]);
    const g = satzAnfang("Der Bus, am  Bahnhof"); expect(kannPassen(/(?:^|[^\p{L}])bus/iu, g)).toBe(true); expect(kannPassen(/(?:^|[^\p{L}])kombi/iu, g)).toBe(false); expect(kannPassen(/(?:^|\s)bus/iu, satzAnfang("nimm den Buſ"))).toBe(true); expect(kannPassen(/ am/u, satzAnfang("x\tam"))).toBe(true); expect(kannPassen({ test: () => true }, g)).toBe(true);
  });
  it("ersetzeAlle : eine Regel sieht, was die davor schrieb", () => { expect(ersetzeAlle([[/(^|\s)bmw/giu, "$1auto"], , [/(^|\s)auto/giu, (g, v) => `${v}Wagen`], [/x/u, "y"]], "Der BMW und das Auto")).toBe("Der Wagen und das Wagen"); });   // eslint-disable-line no-sparse-arrays
  it("der Satz : groß oder klein, kurz oder leer ; ein fremdes Zeichen vorn : alles prüfen", () => {
    expect(kannPassen(/^wer ist/i, satzAnfang("WER ist"))).toBe(true); expect(kannPassen(/^wer ist/i, satzAnfang("wo ist"))).toBe(false); expect(kannPassen(/^wo$/i, satzAnfang("wo"))).toBe(true); expect(kannPassen(/^wo/i, satzAnfang(""))).toBe(false); expect(satzAnfang("ſag mir")).toBe(null); expect(kannPassen(/^sag/iu, satzAnfang("ſag mir"))).toBe(true); expect(kannPassen(/^über/i, satzAnfang("Überall"))).toBe(true);
  });
});

describe("an allen Regeln", () => {
  const l = regeln().map((r) => (/[gy]/.test(r.flags) ? new RegExp(r.source, r.flags.replace(/[gy]/g, "")) : r));
  const VORN = "Wer ist|Wer hat|Wie viele|Wie viel|Wie hoch|Was ist|Was kostet|Wo ist|Wo steht|Welche|Welcher Bus|Wann|Warum|Ist|Sind|Hat|Haben wir|Gibt es|Zeig mir|Zeige|Trag|Schreib|Schick|Mach|Leg|Lösch|Öffne|Übergib|Sag|Bitte|Bitte trag|Kannst du|Ich will|Ich brauche|Plan|Verschieb|Storniere|Genehmige|Lehne|Buche|Setz|Stell|Erinnere|Mahne|Fordere|Frag|Gib|Nimm|Hol|Und|Da|Der Bus|Die Rechnung|Das Haus|Den Urlaub|Am Montag|Im November|Heute|Morgen|Nächste Woche|KW 51|12 Stunden|Ab Januar|Bis Freitag|Von|Für|Mit|Bei|Auf|Aus|Zu|Kein|Alle|Urlaub|Lohn|Neue|Rechnung|Fahrt|Unterkunft|wer", HINTEN = " morgen frei| offen| Max Muster am Freitag krank| die Aufgabe Reifen bestellen an| Bahnhof Muster an KW 51|";
  const saetze = VORN.split("|").flatMap((v, i) => HINTEN.split("|").filter((_, k) => (i + k) % 3 === 0).map((h) => v + h));
  it("die meisten Regeln sagen, womit sie beginnen", () => { expect(l.length).toBeGreaterThan(5000); expect(l.filter((r) => anfaenge(r) || stellen(r)).length / l.length).toBeGreaterThan(0.7); });
  it("nie « passt nicht » bei einer Regel, die passt", () => { const falsch = []; let gespart = 0; for (const s of saetze) { const a = satzAnfang(s); for (const re of l) if (!kannPassen(re, a)) { gespart += 1; if (re.test(s)) falsch.push(`${s} · ${re.source.slice(0, 80)}`); } } expect(falsch).toEqual([]); expect(gespart / (saetze.length * l.length)).toBeGreaterThan(0.6); }, 60000);
});
