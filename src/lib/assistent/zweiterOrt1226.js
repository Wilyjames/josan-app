// S2 26.12.2026 (Z0 p23) — « bei Testdorf, nein quatsch, Musterstadt, wie viele Schichten kommen da noch » : genannt sind zwei Namen, gemeint ist nur der zweite.
// Beide müssen bekannt sein (Baustelle, Haus, Person) ; sonst bleibt der Satz, wie er ist. Auch getrennt gesprochen : « test dorf », « muster stadt ». PUR.
const NEIN = /(?:^|[\s,.])(?:(?:äh+m?|ach|ne+|nee|nein|quatsch|falsch|halt|sorry|moment|ich mein(?:e|te)?|doch|also)[\s,.]+)*(?:nein|nee|quatsch|falsch|sorry|ich mein(?:e|te)?)[\s,.]+(?:(?:äh+m?|quatsch|ich mein(?:e|te)?|doch|also|sorry)[\s,.]+)*/iu;
const KLEIN = new Set(["bei", "beim", "bei der", "bei dem", "auf", "in", "im", "nach", "von", "vom", "zu", "zum", "zur", "der", "die", "das", "dem", "den", "für", "mit", "an", "am"]);
const eng = (s) => String(s || "").toLowerCase().replace(/ß/gu, "ss").replace(/[^\p{L}\d]/gu, ""), worte = (s) => String(s || "").trim().split(/\s+/u).filter(Boolean);
/** @param namen die bekannten Namen ; @returns der Satz ohne den ersten Namen, oder derselbe Satz. */
export function zweiterOrt(satz, namen = []) {
  const t = String(satz || ""); if (t.length > 240 || t.startsWith("⇢")) return t; const m = NEIN.exec(t); if (!m || !m.index) return t;
  const K = new Map(); for (const n of namen) { const w = worte(n); if (eng(w[0]).length > 3) K.set(eng(w[0]), n); if (w.length > 1) K.set(eng(n), n); }
  const vor = worte(t.slice(0, m.index)), nach = worte(t.slice(m.index + m[0].length)); while (nach.length && KLEIN.has(nach[0].toLowerCase())) nach.shift();
  const treffer = (l) => { for (const n of [3, 2, 1]) { const k = eng(l(n)); if (k && K.has(k)) return { n, name: K.get(k) }; } return null; };
  const a = treffer((n) => vor.slice(-n).join(" ")), b = treffer((n) => nach.slice(0, n).join(" ")); if (!a || !b || a.name === b.name) return t;
  return `${vor.slice(0, vor.length - a.n).concat(nach).join(" ")}`;
}
