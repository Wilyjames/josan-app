// ============================================================
//  LE JOUR ET LES POSTES D'UNE PHRASE (ZWILLING-SMART-4, 25.12.2026) — sortis de planSatz.js tels quels ; planSatz.js les rend toujours.
//  Pourquoi : planSatz.js tire lib/woche.js (la forme d'un Kasten), donc la paie. « Vergleich », les trois plans et leur Worker n'ont besoin que de lire la phrase
//  (lib/erfahrung/lehreWirkt1224.js) : la garde c2-vergleich-ng-1219 « aucune paie chargée » était rouge depuis le train 41.
// ============================================================
import { normalisieren } from "../assistent/lesehilfe.js";
import { FUNKTIONS_KATALOG } from "../funktionen.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const WOCHENTAG = [
  ["montag", "lundi", "monday"], ["dienstag", "mardi", "tuesday"], ["mittwoch", "mercredi", "wednesday"],
  ["donnerstag", "jeudi", "thursday"], ["freitag", "vendredi", "friday"], ["samstag", "sonnabend", "samedi", "saturday"],
  ["sonntag", "dimanche", "sunday"],
];
/** Le jour de la semaine nommé dans la phrase : 0 (lundi) à 6, ou `null`. */
export function wochentagAus(text) {
  const n = normalisieren(text);
  for (let d = 0; d < 7; d += 1) {
    if (WOCHENTAG[d].some((w) => new RegExp(`\\b${w}\\b`).test(n))) return d;
  }
  return null;
}

const ZAHLWORT = { ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, funf: 5, sechs: 6, sieben: 7, acht: 8 };
/** HF-IOS 30.11 : le caractère (point de code, paire de substitution comprise) juste avant `i` — ce que lisait le lookbehind en mode u ; "" au début. */
const zeichenDavor = (s, i) => {
  if (i <= 0) return "";
  const lo = s.charCodeAt(i - 1);
  if (i >= 2 && lo >= 0xdc00 && lo <= 0xdfff) { const hi = s.charCodeAt(i - 2); if (hi >= 0xd800 && hi <= 0xdbff) return s.slice(i - 2, i); }
  return s.slice(i - 1, i);
};

/**
 *  Les postes : « eine SA und zwei SI », « 2 x SI ». Chaque fonction est lue AU
 *  CATALOGUE par son sigle, écrit comme la maison l'écrit ; le sigle le plus
 *  long gagne. Un code à trois chiffres seul n'est pas lu ici. Rend
 *  `[{ funktion, anzahl, anzahlAngenommen }]` dans l'ordre de la phrase.
 */
export function postenAus(text) {
  const t = txt(text);
  const sigel = FUNKTIONS_KATALOG.map((f) => ({ code: String(f.code), k: txt(f.kuerzel) })).filter((f) => f.k)
    .sort((a, b) => b.k.length - a.k.length);
  const treffer = [];
  const belegt = [];
  const frei = (a, b) => belegt.every(([x, y]) => b <= x || a >= y);
  for (const f of sigel) {
    const k = f.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    // HF-IOS 30.11 : le lookbehind « pas de [\p{L}\d] » devant le sigle (SyntaxError sur iOS < 16.4) est tenu À LA MAIN, au même endroit :
    // sans nombre devant (m[1] absent), un sigle collé à une lettre ou un chiffre n'est pas un départ — on repart à la position
    // suivante, exactement comme le moteur l'aurait fait. Avec un nombre devant, le sigle suit un blanc : la condition tient déjà.
    const re = new RegExp(`(?:(\\d{1,2}|[A-Za-zäöüÄÖÜ]+)\\s*(?:x|×)?\\s+)?(${k})(?![\\p{L}\\d])`, "gu");
    const naechster = () => {
      for (let m = re.exec(t); m; m = re.exec(t)) {
        if (m[1] !== undefined || !/[\p{L}\d]/u.test(zeichenDavor(t, m.index))) return m;
        re.lastIndex = m.index + ((t.codePointAt(m.index) || 0) > 0xffff ? 2 : 1);
      }
      return null;
    };
    for (let m = naechster(); m; m = naechster()) {
      const ab = m.index + m[0].lastIndexOf(m[2]);
      const bis = ab + m[2].length;
      if (!frei(ab, bis)) continue;
      belegt.push([ab, bis]);
      const vor = normalisieren(m[1] || "");
      // revue 11.11 (l-revue-d PS1) : le chiffre qui FINIT une heure (« von 22 bis 6 SA », « 22-6 SA », « 7:30 SA ») ou un
      // nombre à virgule (« 1,5 SA ») n'est pas un nombre de postes — le compte est alors SUPPOSÉ (1), et le brouillon le dit.
      const istUhr = /^\d+$/.test(vor) && /(?:\bbis|\d\s*[-–]|\d[:.,])\s*$/iu.test(t.slice(0, m.index).replace(/\s+$/, " ").replace(/([:.,])\s+$/, "$1 "));
      const zahl = istUhr ? 0 : /^\d+$/.test(vor) ? Number(vor) : ZAHLWORT[vor];
      treffer.push({ ab, funktion: `${f.code} ${f.k}`, anzahl: zahl > 0 ? zahl : 1, anzahlAngenommen: !(zahl > 0) });
    }
  }
  return treffer.sort((a, b) => a.ab - b.ab).map(({ funktion, anzahl, anzahlAngenommen }) => ({ funktion, anzahl, anzahlAngenommen }));
}
