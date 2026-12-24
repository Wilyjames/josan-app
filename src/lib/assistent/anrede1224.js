// ============================================================
//  WILY · SEIN NAME, GESAGT ODER GESCHRIEBEN (S5, 24.12.2026, ordre du Chef : l'assistant s'appelle Wily). PUR.
//  « Hey Wily, wer arbeitet morgen? » est la question « Wer arbeitet morgen? ». La dictée écrit souvent « Willy » ; « Josan », le nom d'hier, reste compris.
//  Une personne du plan qui porte un nom semblable garde le sien : « Willy Muster ist krank » n'est pas un appel.
// ============================================================
/** Son nom et les façons dont la dictée l'écrit. Pour les listes « hallo|hey|… » des autres lecteurs. */
export const WILY_WORT = "(?:josan|w[iy]l+(?:[iy]e?|ey)|vil+[iy])";
const NUR_NAME = "Was kannst du?";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim(), klein = (v) => txt(v).toLowerCase();
const GRUSS = "(?:(?:hey|hei|he|hej|hallo|hi|ok|okay|hello|salut|merhaba|cze[śs][ćc]|guten (?:morgen|tag|abend))[ ,!]+)?";
const VORN = new RegExp(`^${GRUSS}(${WILY_WORT})(?![\\p{L}\\p{N}-])[\\s,.!?:–-]*`, "iu"), HINTEN = new RegExp(`\\s*,\\s*(${WILY_WORT})(\\s*[?!.]*)$`, "iu");

/** Heißt eine Person der App so, und ist sie hier gemeint? Ihr ganzer Name steht da, oder ihr Vorname ohne Komma vor einem Tätigkeitswort (« Willy ist krank »). */
function person(rest, wort, trenner, namen) {
  const w = klein(wort), gleich = (Array.isArray(namen) ? namen : []).map(klein).filter((n) => n.split(/[\s-]+/).includes(w)); if (!gleich.length) return false;
  return gleich.some((n) => klein(`${wort} ${rest}`).startsWith(n)) || !/[,!:]/.test(trenner);
}
/** La phrase sans l'appel ; rien d'autre ne bouge. Le nom seul (« Hey Wily ») : ce que Wily sait faire. `namen` : les personnes déjà lues. */
export function ohneAnrede(text, namen = []) {
  const t = txt(text); let m = VORN.exec(t), s = t;
  if (m) { const rest = t.slice(m[0].length), trenner = m[0].slice(m[0].toLowerCase().lastIndexOf(m[1].toLowerCase()) + m[1].length); if (!rest) return person("", m[1], ",", namen) ? t : NUR_NAME; if (!person(rest, m[1], trenner, namen)) s = rest[0].toUpperCase() + rest.slice(1); }
  m = HINTEN.exec(s); if (m && m.index > 0 && !(namen || []).some((n) => klein(n).split(/[\s-]+/).includes(klein(m[1])))) s = s.slice(0, m.index) + m[2].trim();
  return s === t ? String(text == null ? "" : text) : s;
}
/** Die Personen, die der Schirm schon gelesen hat ; nichts wird dafür geladen. */
export const rufNamen = (welt) => { const l = welt && welt.data && welt.data.stammdaten && welt.data.stammdaten.mitarbeiter; return Array.isArray(l) ? l.map((m) => txt(m && m.name)).filter(Boolean) : []; };
