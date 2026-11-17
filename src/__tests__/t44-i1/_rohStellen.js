// ============================================================
//  T44 · I1 (16.11.2026, DIAG) — LE RELEVÉ DES MESSAGES D'ERREUR BRUTS.
//  Un « site » = un appel setXxx(…) dont l'argument porte un `.message`
//  (e.message, err.message, x.message …) qui ne passe ni par fehlerKlartext
//  ni par klartextBreit (ni par anmeldeFehlerText, son traducteur propre).
//  Ignorés : les commentaires, et ce qui est dans toast(…) (déjà traduit par
//  toastText, App.jsx) ou console.*(…) (la console n'est pas l'écran).
//  Au gel 8b2c35a640 : 79 sites dans 53 fichiers ; 6 sont des exceptions
//  déclarées (AUSNAHMEN ci-dessous) ; restent 73 sites dans 49 fichiers.
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// La Diagnose montre le texte brut par principe (DiagnoseView et ses tafeln) ;
// MaChatSchichten ne montre le texte brut que dans l'attribut title (k1, 3648f916fb).
export const AUSNAHMEN = Object.freeze([
  { muster: /^src\/modules\/diagnose\//, grund: "Diagnose : texte brut voulu" },
  { muster: /^src\/modules\/chat\/components\/MaChatSchichten\.jsx$/, grund: "texte brut seulement dans title" },
  // Le garde ⑥ de ma-chat-sprache-ui gèle l'audio de Team (dispoteam/audio) : 1 site laissé tel quel (signalé au RENDU).
  { muster: /^src\/modules\/dispoteam\/audio\/AudioAufnahme\.jsx$/, grund: "audio Team gelé (ma-chat-sprache-ui ⑥)" },
]);
export function ohneKommentare(src) {
  let o = "", q = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (q) { o += c; if (c === "\\") { o += n ?? ""; i++; } else if (c === q) q = null; continue; }
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") { o += " "; i++; } o += src[i] ?? ""; continue; }
    if (c === "/" && n === "*") { const e = src.indexOf("*/", i + 2); const end = e < 0 ? src.length : e + 2; o += src.slice(i, end).replace(/[^\n]/g, " "); i = end - 1; continue; }
    if (c === '"' || c === "'" || c === "`") q = c;
    o += c;
  }
  return o;
}
// Spannen eines Aufrufs (Klammern ausgeglichen) herausnehmen : toast() geht schon über toastText, console nur in die Konsole.
function ohneAufrufe(t) {
  const re = /\b(?:toast|console\.[a-z]+|fehlerKlartext|klartextBreit)\(/g; let m, o = "", von = 0;
  while ((m = re.exec(t))) {
    let i = m.index + m[0].length, tiefe = 1, q = null;
    for (; i < t.length && tiefe > 0; i++) { const c = t[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") q = c; else if (c === "(") tiefe++; else if (c === ")") tiefe--; }
    o += t.slice(von, m.index); von = i; re.lastIndex = i;
  }
  return o + t.slice(von);
}
export function rohStellen(src) {
  const s = ohneKommentare(src), out = [];
  const re = /\bset[A-Z][A-Za-z0-9]*\(/g; let m;
  while ((m = re.exec(s))) {
    let i = m.index + m[0].length, tiefe = 1, q = null;
    for (; i < s.length && tiefe > 0; i++) { const c = s[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") q = c; else if (c === "(") tiefe++; else if (c === ")") tiefe--; }
    const arg = s.slice(m.index + m[0].length, i - 1);
    if (!/\b[A-Za-z_$][\w$]*\??\.message\b/.test(ohneAufrufe(arg))) continue;
    if (/^\s*(anmeldeFehlerText)\(/.test(arg)) continue;
    if (/^\s*\(\s*\)\s*=>\s*import\(/.test(arg)) continue;
    out.push({ von: m.index + m[0].length, bis: i - 1, zeile: s.slice(0, m.index).split("\n").length, text: (m[0] + arg + ")").replace(/\s+/g, " ").slice(0, 160) });
  }
  return out;
}

export function relevé(root) {
  const files = [];
  (function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (n === "__tests__" || n === "node_modules") continue; const st = statSync(p); if (st.isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(n)) files.push(p); } })(join(root, "src"));
  const alle = [];
  for (const f of files.sort()) for (const r of rohStellen(readFileSync(f, "utf8"))) alle.push({ datei: relative(root, f).split("\\").join("/"), ...r });
  return alle;
}
export const ausnahme = (datei) => AUSNAHMEN.some((a) => a.muster.test(datei));
