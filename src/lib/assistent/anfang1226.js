// Z2 26.12.2026 (Tempo) — WOMIT KANN EIN SATZ BEGINNEN, DAMIT DIESE REGEL PASST ?
// Fast tausend Regeln fragen bei jedem Satz : « ist er so gesagt? ». Jede beginnt mit festen Worten (« wer … », « wie viele … »). Beginnt der Satz anders, passt sie sicher nicht : dann wird sie weder übersetzt noch geprüft.
// Dasselbe gilt für die Tausenden Regeln, die ein Wort irgendwo suchen : steht keiner ihrer Wortanfänge im Satz, finden sie nichts.
// Gelesen wird nur der Anfang der Regel, höchstens TIEF Zeichen. Was hier nicht eindeutig ist, gilt als « kann passen » : die Regel entscheidet dann selbst, wie bisher. PUR.
export const TIEF = 4;
const VIELE = 400, ENDE = "\u0000";   // ein Anfang mit ENDE : ab hier ist alles möglich
const zu = (a) => a.length >= TIEF || a.endsWith(ENDE);
const dann = (A, B) => { const r = new Set(); for (const a of A) { if (zu(a)) r.add(a); else for (const b of B) { const t = a + b; r.add(t.length > TIEF && t.indexOf(ENDE) !== t.length - 1 ? t.slice(0, TIEF) : t.length > TIEF + 1 ? t.slice(0, TIEF) : t); } if (r.size > VIELE) return null; } return r; };
/** Nur Zeichen, deren Groß- und Kleinform eins zu eins gehören ; jedes andere, in der Regel oder am Anfang des Satzes : die Regel entscheidet selbst. */
const EINFACH = /^[ -~äöüßÄÖÜ]*$/;   // ein Leerraum ist hier immer das Leerzeichen
const ALLES = () => new Set([ENDE]), klein = (c) => (EINFACH.test(c) ? c.toLowerCase() : null);
class Unklar extends Error {}

/** Der Rest eines Zweiges ändert den Anfang nicht mehr : bis zum nächsten « | » oder « ) » derselben Klammer. */
const rest = (s, i) => { let t = 0; for (; i < s.length; i++) { const c = s[i]; if (c === "\\") i += 1; else if (c === "[") { i += 1; while (i < s.length && s[i] !== "]") i += s[i] === "\\" ? 2 : 1; } else if (c === "(") t += 1; else if (c === ")") { if (!t) return i; t -= 1; } else if (c === "|" && !t) return i; } return i; };
/** Liest `s` ab `i` : Zweige, bis « ) » oder zum Ende. → [Anfänge, Stelle danach] */
function zweige(s, i) {
  const aus = new Set(); let A = new Set([""]);
  while (i < s.length) {
    const c = s[i]; if (c === ")") break; if (c === "|") { for (const a of A) aus.add(a); A = new Set([""]); i += 1; continue; }
    const [B0, n, nur] = teil(s, i); let B = B0; i = n;
    let mal = ""; if (/[?*+{]/.test(s[i] || "")) { if (s[i] === "{") { const m = /^\{(\d+)(,?)(\d*)\}/.exec(s.slice(i, i + 12)); if (!m) throw new Unklar(); mal = +m[1] === 0 ? "?" : m[1] === "1" && !m[2] ? "" : "+"; if (mal === "?" && (m[2] ? m[3] !== "1" : true)) mal = "*"; i += m[0].length; } else { mal = s[i]; i += 1; } if (s[i] === "?") i += 1; }
    if (nur) continue;   // ein Blick voraus, ein Wortrand : schränkt nur ein
    if (mal === "+" || mal === "*") { const wieder = new Set(); for (const b of B) wieder.add(zu(b) ? b : b + ENDE); B = wieder; } if (mal === "?" || mal === "*") { B = new Set(B); B.add(""); }
    A = dann(A, B) || ALLES(); if ([...A].every(zu)) i = rest(s, i);
  }
  for (const a of A) aus.add(a); return [aus.size > VIELE ? ALLES() : aus, i];
}
function klasse(s, i) {   // hinter « [ »
  if (s[i] === "^") { while (s[i] !== "]") i += s[i] === "\\" ? 2 : 1; return [ALLES(), i + 1]; }
  const r = new Set(); let alles = false;
  while (s[i] !== "]") { if (i >= s.length) throw new Unklar(); let c = s[i];
    if (c === "\\") { const d = s[i + 1]; if (d === "d") { for (let n = 0; n < 10; n++) r.add(String(n)); i += 2; continue; } if (/[a-zA-Z0-9]/.test(d)) { alles = true; i += 2; if ((d === "p" || d === "P" || d === "u") && s[i] === "{") i = s.indexOf("}", i) + 1; continue; } c = d; i += 1; }
    if (s[i + 1] === "-" && s[i + 2] !== "]") { const a = c.codePointAt(0), b = s.codePointAt(i + 2); if (s[i + 2] === "\\" || b - a > 60 || b < a) alles = true; else for (let n = a; n <= b; n++) r.add(klein(String.fromCodePoint(n)) || ENDE); i += s[i + 2] === "\\" ? 4 : 3; continue; }
    r.add(klein(c) || ENDE); i += 1; }
  return [alles ? ALLES() : r, i + 1];
}
/** → [Anfänge, Stelle danach, nur ein Blick] */
function teil(s, i) {
  const c = s[i];
  if (c === "^" || c === "$") return [null, i + 1, true];
  if (c === ".") return [ALLES(), i + 1, false];
  if (c === "[") { const [r, n] = klasse(s, i + 1); return [r, n, false]; }
  if (c === "(") {
    let blick = false, n = i + 1; if (s[n] === "?") { if (s[n + 1] === ":") n += 2; else if (s[n + 1] === "=" || s[n + 1] === "!") { blick = true; n += 2; } else if (s[n + 1] === "<" && s[n + 2] !== "=" && s[n + 2] !== "!") n = s.indexOf(">", n) + 1; else throw new Unklar(); }
    const [r, e] = zweige(s, n); if (s[e] !== ")") throw new Unklar(); return [r, e + 1, blick];
  }
  if (c === "\\") { const d = s[i + 1]; if (d === "b") return [null, i + 2, true]; if (d === "s") return [new Set([" "]), i + 2, false]; if (d === "d") return [new Set("0123456789"), i + 2, false]; if (/[a-zA-Z0-9]/.test(d || "a")) { let n = i + 2; if ((d === "p" || d === "P" || d === "u") && s[n] === "{") n = s.indexOf("}", n) + 1; else if (d === "u" || d === "x" || d === "c" || d === "k") throw new Unklar(); return [ALLES(), n, false]; } return [new Set([klein(d) || ENDE]), i + 2, false]; }
  if (c === "*" || c === "+" || c === "?" || c === "{" || c === "]" || c === "}") throw new Unklar();
  return [new Set([klein(c) || ENDE]), i + 1, false];
}
/** « Anfang oder kein Buchstabe davor » : so beginnen die Regeln, die ein Wort irgendwo im Satz suchen. */
const DAVOR = /^\((?:\?:|\?<\w+>)?\^\|(?:\[(?:\\.|[^\]\\])*\]|\\s)\)/;
const lesen = (re) => {
  const s = re.source; if (/[vy]/.test(re.flags)) return null;
  let tiefe = 0, zweig = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "\\") i += 1; else if (c === "[") { while (i < s.length && s[i] !== "]") i += s[i] === "\\" ? 2 : 1; } else if (c === "(") tiefe += 1; else if (c === ")") tiefe -= 1; else if (c === "|" && !tiefe) zweig = true; }
  const fest = s[0] === "^" && !zweig && !re.flags.includes("m"), vor = fest ? null : DAVOR.exec(s);   // « ^a|b » : der zweite Zweig ist nicht vorn, er darf überall stehen
  try { const [A, n] = zweige(s, vor && !/^[?*+{]/.test(s.slice(vor[0].length)) ? vor[0].length : 0); if (n !== s.length) return null; const l = new Set(); for (const a of A) { const t = a.endsWith(ENDE) ? a.slice(0, -1) : a; if (!t) return null; l.add(t); } return { fest, l: [...l] }; } catch (e) { if (e instanceof Unklar) return null; throw e; }
};
const GELESEN = new WeakMap(), von = (re) => { let A = GELESEN.get(re); if (A === undefined) GELESEN.set(re, A = re instanceof RegExp ? lesen(re) : null); return A; };
/** Womit die Stelle beginnt, die eine Regel trifft. `fest` : sie steht ganz vorn im Satz. null : jeder Satz kann passen. */
export const anfaenge = (re) => { const A = von(re); return A && A.fest ? A.l : null; };
export const stellen = (re) => { const A = von(re); return A && !A.fest ? A.l : null; };
/** Diese Zeichen gehören groß oder klein zu einem einfachen Buchstaben : dann alles prüfen. */
const FALTET = /[\u017F\u212A\u1E9E\u0130\u0131]/;
/** Der Satz für `kannPassen` : seine Anfänge und alle Stücke bis TIEF Zeichen, einmal je Satz. null : alles prüfen. */
export function satzAnfang(satz) {
  const s = String(satz); if (FALTET.test(s)) return null; const k = s.toLowerCase(), l = []; for (let n = 1; n <= TIEF && n <= k.length; n++) l.push(k.slice(0, n));
  let alle = null; return { vorn: EINFACH.test(s.slice(0, TIEF)) ? l : null, hat: (a) => { if (!alle) { alle = new Set(); for (let i = 0; i < k.length; i++) for (let n = 1; n <= TIEF && i + n <= k.length; n++) alle.add(k.slice(i, i + n)); if (/\s/.test(k.replace(/ /g, ""))) alle.add(null); } return alle.has(a) || (alle.has(null) && a.includes(" ")); } };
}
/** false : diese Regel passt sicher nicht zu dem Satz. `re` darf auch ein Bündel mit eigenem `test` sein : dann true. */
export function kannPassen(re, satz) { if (!satz) return true; const A = von(re); if (!A) return true; if (A.fest) return !satz.vorn || satz.vorn.some((a) => A.l.includes(a)); return A.l.some(satz.hat); }
/** Dasselbe wie `liste.reduce((s, [re, zu]) => s.replace(re, zu), satz)`, nur ohne die Regeln, die sicher nichts finden. */
export function ersetzeAlle(liste, satz) { let s = satz, g = satzAnfang(s); for (const z of liste) { if (!z || !kannPassen(z[0], g)) continue; const n = s.replace(z[0], z[1]); if (n !== s) { s = n; g = satzAnfang(s); } } return s; }
