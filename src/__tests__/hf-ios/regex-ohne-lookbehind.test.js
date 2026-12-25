// HF-IOS 30.11.2026 — LES REGEX À LOOKBEHIND, RÉÉCRITES SANS LUI, À COMPORTEMENT IDENTIQUE.
// Un lookbehind est une SyntaxError au PARSE sur iOS/Safari < 16.4 : tout le morceau qui le porte ne se charge pas
// (index — le démarrage —, geteilt — l'app, dont kraftstoff/logic.js —, TeamMaB1, Fuhrpark, Projektierung, Tagesbericht).
// Pour chaque motif : l'ANCIEN (avec lookbehind, Node le comprend) et le NOUVEAU (lu dans la source livrée) rendent la même
// chose, sous le même usage (test, exec en boucle, matchAll, replace), sur un corpus nommé et 4 000 chaînes tirées au sort
// (graine fixe). Rouge sur la base : la source livrée porte encore les lookbehinds (premier test de chaque bloc).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { postenAus } from "../../lib/planung/planSatz.js";
import { normalisieren } from "../../lib/assistent/lesehilfe.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";
import { planNummernIn } from "../../modules/projektierung/siplaModell.js";
import { siplaNummern } from "../../modules/projektierung/wochenplan.js";
import { ocrBetragAusText } from "../../modules/kraftstoff/logic.js";
import { hinweisStelle } from "../../modules/maTeamB1/chatsZeilen.js";
import { nurText } from "../../modules/maTeamB1/nachrichtText.js";
import { PAIE_WOERTER } from "../../modules/tagesbericht/josan.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const LB = /\(\?<[!=]/;

/** Le littéral regex de la source livrée : `anker` finit juste avant le `/` qui l'ouvre. */
function literal(rel, anker) {
  const src = lies(rel);
  const i0 = src.indexOf(anker);
  if (i0 < 0) throw new Error(`${rel} : ancre introuvable « ${anker} »`);
  const start = i0 + anker.length;
  if (src[start] !== "/") throw new Error(`${rel} : pas de littéral après « ${anker} »`);
  let i = start + 1, klasse = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === "\\") { i++; continue; }
    if (klasse) { if (c === "]") klasse = false; continue; }
    if (c === "[") { klasse = true; continue; }
    if (c === "/") break;
  }
  const flags = /^[a-z]*/.exec(src.slice(i + 1))[0];
  return new RegExp(src.slice(start + 1, i), flags);
}

function zufall(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function korpus(stuecke, n = 4000, seed = 4711, maxLen = 14) {
  const r = zufall(seed); const aus = [];
  for (let k = 0; k < n; k++) { let s = ""; const len = Math.floor(r() * maxLen); for (let j = 0; j < len; j++) s += stuecke[Math.floor(r() * stuecke.length)]; aus.push(s); }
  return aus;
}
const neu = (re) => new RegExp(re.source, re.flags);   // lastIndex propre à chaque usage

describe("kraftstoff/logic.js · BETRAG_RE (OCR des Tankbelege, chemin Tank)", () => {
  const ALT = /(?<![\d.,])(\d{1,3}(?:\.\d{3})*|\d{1,4})[.,](\d{2})(?!\d)/g;
  const NEU = literal("modules/kraftstoff/logic.js", "const BETRAG_RE = ");
  const alle = (re, s) => { const r = neu(re); const out = []; let m; while ((m = r.exec(s))) out.push([m[1], m[2]]); return out; };
  it("la source livrée n'a plus de lookbehind", () => { expect(LB.test(NEU.source)).toBe(false); });
  it("mêmes montants, mêmes groupes, sur corpus et tirage", () => {
    const nommes = ["Summe 61,23 EUR", "1.234,56", "12,34,56", "0,99.12", "Betrag:45.00", ".5,00", "a7,50b", "1.234.567,89", "12345,67", "9,999", "BAR 12,30 / 3,10", ""];
    for (const s of [...nommes, ...korpus(["0", "1", "2", "9", ".", ",", " ", "a", "€", "-", "12", "1.234"])]) expect(alle(NEU, s), s).toEqual(alle(ALT, s));
  });
  it("ocrBetragAusText lit toujours le total d'un ticket", () => {
    expect(ocrBetragAusText("ARAL\nDiesel 40,01 l\nSumme EUR 61,23\n")).toBe(61.23);
  });
});

describe("projektierung · PLAN_NUMMER / NUMMER (SiPla)", () => {
  const ALT = /(?<![A-Za-z0-9])([A-Za-z]{2}\d)-(\d{2})-(\d{5})(?!\d)/g;
  const N1 = literal("modules/projektierung/siplaModell.js", "const PLAN_NUMMER = ");
  // APP-1223 : le numéro du Wochenplan se lit dans siplaNummer.js, plus large (tirets, barres, espaces) ;
  // il reconnaît au moins tout ce que l'ancien motif reconnaissait.
  const N2 = lies("modules/projektierung/siplaNummer.js");
  const grp = (re, s) => [...s.matchAll(neu(re))].map((m) => [m[1], m[2], m[3]]);
  it("plus de lookbehind", () => { expect(LB.test(N1.source) || LB.test(N2)).toBe(false); });
  it("mêmes numéros, sur corpus et tirage ; planNummernIn inchangé, siplaNummern ne perd rien", () => {
    const ref = (s) => [...new Set(grp(ALT, s).map((m) => `${m[0].toUpperCase()}-${m[1]}-${m[2]}`))];
    const nommes = ["AB1-26-00001", "xAB1-26-00001", "AB1-26-00001AB2-26-00002", "AB1-26-00001 ab2-26-000033", "1AB1-26-00001", "-AB1-26-00001", "AB1-26-000012"];
    for (const s of [...nommes, ...korpus(["AB1-26-00001", "a", "B", "1", "-", " ", "x", "0", "Z9-", "ab1-26-1234"], 4000, 99, 6)]) {
      expect(grp(N1, s), s).toEqual(grp(ALT, s));
      expect(planNummernIn(s), s).toEqual(ref(s));
      expect(siplaNummern(s), s).toEqual(expect.arrayContaining(ref(s)));
    }
  });
});

describe("fuhrpark · kommaZahl", () => {
  const ALT = /(?<![\d.])(\d+)\.(\d{1,2})(?![\d.])/g;
  const NEU = literal("modules/fuhrpark/components/FuhrparkBereich.jsx", "const kommaZahl = (s) => String(s).replace(");
  it("plus de lookbehind", () => { expect(LB.test(NEU.source)).toBe(false); });
  it("même texte rendu", () => {
    const nommes = ["7.5 l/100 km", "1.250 km", "04.09.2026", "3.14.15", "a1.23", "1.2.3", ".5.25", "12.34 und 5.6"];
    for (const s of [...nommes, ...korpus(["1", "23", ".", " ", "a", "-", "0"])]) expect(s.replace(neu(NEU), "$1$2,$3"), s).toBe(s.replace(neu(ALT), "$1,$2"));
  });
});

describe("maTeamB1 · nachrichtText (marques * _ ~ `) et chatsZeilen (LN)", () => {
  const ALT = /(?:\*|_|~|`)(?=\S)([^*_~`\n]+)(?<=\S)(?:\*|_|~|`)/g;
  const NEU = literal("modules/maTeamB1/nachrichtText.js", "(u) => linkWort(u).wort)\n  .replace(");
  it("plus de lookbehind", () => { expect(LB.test(NEU.source)).toBe(false); });
  it("même texte sans marques", () => {
    const nommes = ["*fett*", "* nicht*", "*nicht *", "_a_ und ~b~", "`x`", "**", "*a\nb*", "*a b c*", "*ä*"];
    for (const s of [...nommes, ...korpus(["*", "_", "~", "`", " ", "\t", "\n", "a", "b c", "ä"])]) expect(s.replace(neu(NEU), "$1"), s).toBe(s.replace(neu(ALT), "$1"));
    expect(nurText("Bitte *heute* noch")).toBe("Bitte heute noch");
  });
  const ALT_LN = /leistungsnachweis|(?<!\p{L})LN(?!\p{L})/iu;
  const src = lies("modules/maTeamB1/chatsZeilen.js");
  const NEU_LN = literal("modules/maTeamB1/chatsZeilen.js", '"brett"], [');
  it("LN : plus de lookbehind, même verdict", () => {
    expect(src.includes("(?<!")).toBe(false);
    const nommes = ["LN fehlt", "Köln", "kln", "ln-Abgabe", "1LN", "ÄLN", "Leistungsnachweis", "LNx", " ln "];
    for (const s of [...nommes, ...korpus(["L", "N", "l", "n", "ö", " ", "1", "-", "x"])]) expect(NEU_LN.test(s), s).toBe(ALT_LN.test(s));
    expect(hinweisStelle({ titel: "LN fehlt" })).toBe("ln");
    expect(hinweisStelle({ titel: "Köln Hbf" })).not.toBe("ln");
  });
});

describe("tagesbericht/josan.js · VOR (WORT_RE, AU_RE : .test seulement)", () => {
  const VOR_ALT = "(?<![\\p{L}\\p{N}])", NACH = "(?![\\p{L}\\p{N}])";
  const zeile = lies("modules/tagesbericht/josan.js").split("\n").find((l) => l.startsWith("const VOR = "));
  const VOR_NEU = JSON.parse(/^const VOR = ("(?:[^"\\]|\\.)*")/.exec(zeile)[1]);
  it("plus de lookbehind", () => { expect(LB.test(VOR_NEU)).toBe(false); });
  it("même verdict pour WORT_RE et AU_RE", () => {
    const wort = (v) => new RegExp(v + "(?:" + PAIE_WOERTER.join("|") + ")" + NACH, "iu");
    const au = (v) => new RegExp(v + "(?:AU" + NACH + "|[Aa][Uu]-|[Aa][Uu]\\s+[Ss]chein)", "u");
    const nommes = ["Netto prüfen", "Bauabschnitt", "AU-Bescheinigung", "Bau-Abschnitt", "AU", "xAU", "Au Schein", "2AU", "brutto", "Abrutto"];
    for (const s of [...nommes, ...korpus(["AU", "au", "-", " ", "B", "netto", "x", "1", "ä", "Schein"])]) {
      expect(wort(VOR_NEU).test(s), s).toBe(wort(VOR_ALT).test(s));
      expect(au(VOR_NEU).test(s), s).toBe(au(VOR_ALT).test(s));
    }
  });
});

describe("lib/fehlerKlartext.js · FRANZ_WORT, FRANZ_ABSAGE, SCHLUESSEL (le message d'erreur de toute écriture, démarrage)", () => {
  const rel = "lib/fehlerKlartext.js";
  const W_ALT = /(?<![\p{L}\p{N}_])(?:les?|une?|ne|pas|que|qui|pour|sans|avec|dans|hors|trop|aucune?|encore|doit|peut|ici|ainsi|rien|sur|ce|cette|il|elle|est|sont|par|et|ou|à|où|aux?|vide|absente?s?|illisible|obligatoire|moi|comme|valeur|préfixe|clefs?|jeton|bornes|bouge|conteneur|manquante?|attendue?|[ndlsc]['’](?=\p{L})|qu['’](?=\p{L}))(?![\p{L}\p{N}_])/giu;
  const A_ALT = /refus|interdit|non autoris|n['’ ]est (?:pas|plus) à|(?<![\p{L}])ne (?:se |s['’ ]|reçoit|change|disparaît)|cesserait|hors des valeurs/iu;
  const S_ALT = /(?<![\p{L}\p{N}_/.:])(?:state|app|plan):[a-z0-9_]+(?![\p{L}\p{N}_:/])/giu;
  const W_NEU = literal(rel, "const FRANZ_WORT = "), A_NEU = literal(rel, "const FRANZ_ABSAGE = "), S_NEU = literal(rel, "const SCHLUESSEL = ");
  it("plus de lookbehind", () => { expect(LB.test(lies(rel))).toBe(false); });
  it("mêmes mots, même verdict, même remplacement", () => {
    const nommes = ["la valeur est vide et ne change pas", "elle ne se fait pas", "state:fuelreq refusé", "x/state:material", "app:a_b:c", "plan:kw48 et state:mat",
      "Kollision (veraltet): state:fuelreq", "c'est", "l'état", "les_ et", "ÉtAt ou", "1state:x", ".app:y"];
    const stuecke = ["les", "une", "ne", "pas", " ", "_", "1", "é", "state:", "app:", "plan:", "ab_1", "/", ".", ":", "x", "à", "c'", "l’", "et"];
    const cb = (k) => "<" + k.toUpperCase() + ">";
    for (const s of [...nommes, ...korpus(stuecke, 4000, 2026, 10)]) {
      expect([...s.matchAll(neu(W_NEU))].map((m) => m[1].toLowerCase()), s).toEqual((s.match(neu(W_ALT)) || []).map((w) => w.toLowerCase()));
      expect(A_NEU.test(s), s).toBe(A_ALT.test(s));
      expect(s.replace(neu(S_NEU), (_g, vor, key) => vor + cb(key)), s).toBe(s.replace(neu(S_ALT), cb));
    }
  });
});

describe("lib/planung/planSatz.js · postenAus (lookbehind dans un motif construit)", () => {
  // L'algorithme d'AVANT, mot pour mot (lookbehind compris), pour comparaison.
  const ZAHLWORT = { ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, funf: 5, sechs: 6, sieben: 7, acht: 8 };
  const txt = (v) => String(v == null ? "" : v).trim();
  function postenAlt(text) {
    const t = txt(text);
    const sigel = FUNKTIONS_KATALOG.map((f) => ({ code: String(f.code), k: txt(f.kuerzel) })).filter((f) => f.k).sort((a, b) => b.k.length - a.k.length);
    const treffer = []; const belegt = [];
    const frei = (a, b) => belegt.every(([x, y]) => b <= x || a >= y);
    for (const f of sigel) {
      const k = f.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      const re = new RegExp(`(?:(\\d{1,2}|[A-Za-zäöüÄÖÜ]+)\\s*(?:x|×)?\\s+)?(?<![\\p{L}\\d])(${k})(?![\\p{L}\\d])`, "gu");
      for (let m = re.exec(t); m; m = re.exec(t)) {
        const ab = m.index + m[0].lastIndexOf(m[2]); const bis = ab + m[2].length;
        if (!frei(ab, bis)) continue;
        belegt.push([ab, bis]);
        const vor = normalisieren(m[1] || "");
        const istUhr = /^\d+$/.test(vor) && /(?:\bbis|\d\s*[-–]|\d[:.,])\s*$/iu.test(t.slice(0, m.index).replace(/\s+$/, " ").replace(/([:.,])\s+$/, "$1 "));
        const zahl = istUhr ? 0 : /^\d+$/.test(vor) ? Number(vor) : ZAHLWORT[vor];
        treffer.push({ ab, funktion: `${f.code} ${f.k}`, anzahl: zahl > 0 ? zahl : 1, anzahlAngenommen: !(zahl > 0) });
      }
    }
    return treffer.sort((a, b) => a.ab - b.ab).map(({ funktion, anzahl, anzahlAngenommen }) => ({ funktion, anzahl, anzahlAngenommen }));
  }
  it("plus de lookbehind dans la source", () => { expect(LB.test(lies("lib/planung/planSatz.js"))).toBe(false); expect(LB.test(lies("lib/planung/planSatzLesen.js"))).toBe(false); });
  it("mêmes postes, sur corpus et tirage", () => {
    const sig = [...new Set(FUNKTIONS_KATALOG.map((f) => txt(f.kuerzel)).filter(Boolean))];
    expect(sig.length).toBeGreaterThan(3);
    const nommes = ["Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI", "2 x SI und 3SA", "xSA SAx 2SA", "von 22 bis 6 SA", "1,5 SA", "zwei  SI", "😀SA", "a😀 SA"];
    const stuecke = [...sig, " ", "2", "x", "×", "zwei", "eine", "a", "ä", "-", ",", "😀", "bis", "22"];
    for (const s of [...nommes, ...korpus(stuecke, 4000, 7, 9)]) expect(postenAus(s), s).toEqual(postenAlt(s));
  });
});
