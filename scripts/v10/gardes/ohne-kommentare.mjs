// ============================================================
//  LE CODE SANS SES COMMENTAIRES, À LA MÊME PLACE (11.11.2026, M2.balayage).
//
//  FAUTE …553w / …feca (A.l-revue-b, routée par A.chef-lib) : le départage
//  du balayage des droits (`lauf4/profile.test.js#rechtVon` et ses trois
//  copies) cherchait `torWache(` dans le TEXTE BRUT du fichier, puis gardait
//  l'occurrence la plus proche du numéro enregistré. Un correctif qui fait
//  glisser l'appel réel derrière le nom de la garde CITÉ EN PROSE fait élire
//  le commentaire : `bereich: undefined`, et quinze motifs deviennent faux
//  d'un coup sur une app que personne n'a touchée dans ses droits.
//
//  La règle du fichier (15.10.2026) disait déjà : UNE CITATION SE VÉRIFIE PAR
//  SON TEXTE. Elle se vérifie désormais par son CODE : les commentaires
//  (`//…`, `/* … */`, et donc `{/* … */}` en JSX) sont blanchis AVANT toute
//  recherche, et les chaînes ne comptent pas comme des appels.
//
//  Le blanchiment GARDE LES POSITIONS : chaque caractère de commentaire
//  devient une espace, les fins de ligne restent. Un index, un numéro de
//  ligne, une colonne lus dans le résultat valent dans le texte d'origine.
//
//  Lecture, pas analyse : un lexer à états (code, chaînes ' " `, gabarits
//  `${…}` imbriqués, expressions régulières, commentaires). Une chaîne ' ou "
//  s'arrête au plus tard en fin de ligne : une apostrophe de texte JSX
//  (« l'outil ») ne mange jamais plus que sa ligne.
// ============================================================

const AVANT_REGEX = new Set([
  "return", "typeof", "instanceof", "in", "of", "new", "delete", "void",
  "throw", "case", "do", "else", "yield", "await",
]);

/**
 * @param {string} text
 * @param {{ chaines?: boolean }} [opt]  chaines: true blanchit AUSSI le
 *   contenu des chaînes et gabarits (les guillemets restent) — pour chercher
 *   un appel ou compter des parenthèses sans qu'un texte ne les fournisse.
 * @returns {string} même longueur, mêmes fins de ligne.
 */
export function ohneKommentare(text, opt = {}) {
  const chaines = !!opt.chaines;
  const s = String(text);
  const n = s.length;
  const out = new Array(n);
  const blanc = (k) => { out[k] = s[k] === "\n" || s[k] === "\r" ? s[k] : " "; };
  const garde = (k) => { out[k] = s[k]; };
  const inhalt = chaines ? blanc : garde;
  // Pile des gabarits ouverts : profondeur d'accolades de leur `${`.
  const gabarits = [];
  let tiefe = 0;
  let letzter = ""; // dernier jeton significatif (pour / = division ou regex)
  let i = 0;
  const regexErlaubt = () => {
    if (!letzter) return true;
    if (/^[A-Za-z_$][\w$]*$/.test(letzter)) return AVANT_REGEX.has(letzter);
    if (/^[\d.]/.test(letzter)) return false;
    return !/^[)\]}]$/.test(letzter) && letzter !== "++" && letzter !== "--";
  };
  const chaine = (q) => {
    garde(i); i++;
    while (i < n) {
      const c = s[i];
      if (c === "\\" && i + 1 < n && s[i + 1] !== "\n") { inhalt(i); inhalt(i + 1); i += 2; continue; }
      if (c === q) { garde(i); i++; return; }
      if (c === "\n") return; // chaîne non fermée : la ligne la borne
      inhalt(i); i++;
    }
  };
  // Corps d'un gabarit depuis i (après ` ou après la } d'un ${…}).
  const gabarit = () => {
    while (i < n) {
      const c = s[i];
      if (c === "\\" && i + 1 < n) { inhalt(i); inhalt(i + 1); i += 2; continue; }
      if (c === "`") { garde(i); i++; return false; }
      if (c === "$" && s[i + 1] === "{") { garde(i); garde(i + 1); i += 2; gabarits.push(tiefe); tiefe++; return true; }
      inhalt(i); i++;
    }
    return false;
  };
  while (i < n) {
    const c = s[i];
    const d = s[i + 1];
    if (c === "/" && d === "/") {
      while (i < n && s[i] !== "\n") { blanc(i); i++; }
      continue;
    }
    if (c === "/" && d === "*") {
      const e = s.indexOf("*/", i + 2);
      const fin = e < 0 ? n : e + 2;
      for (; i < fin; i++) blanc(i);
      continue;
    }
    if (c === "'" || c === '"') { chaine(c); letzter = "chaine"; continue; }
    if (c === "`") { garde(i); i++; letzter = gabarit() ? "{" : "chaine"; continue; }
    // JSX : `</tag>` et `<tag />` ne sont pas des expressions régulières.
    if (c === "/" && (letzter === "<" || d === ">")) { garde(i); i++; letzter = "/"; continue; }
    if (c === "/" && regexErlaubt()) {
      garde(i); i++;
      let klasse = false;
      while (i < n && s[i] !== "\n") {
        const r = s[i];
        if (r === "\\" && i + 1 < n && s[i + 1] !== "\n") { garde(i); garde(i + 1); i += 2; continue; }
        garde(i); i++;
        if (r === "[") klasse = true;
        else if (r === "]") klasse = false;
        else if (r === "/" && !klasse) break;
      }
      while (i < n && /[a-z]/i.test(s[i])) { garde(i); i++; }
      letzter = "regex";
      continue;
    }
    if (c === "{") { tiefe++; garde(i); i++; letzter = "{"; continue; }
    if (c === "}") {
      tiefe--;
      garde(i); i++;
      if (gabarits.length && gabarits[gabarits.length - 1] === tiefe) {
        gabarits.pop();
        letzter = gabarit() ? "{" : "chaine";
      } else letzter = "}";
      continue;
    }
    if (/\s/.test(c)) { garde(i); i++; continue; }
    if (/[A-Za-z_$\d]/.test(c)) {
      let j = i;
      while (j < n && /[\w$.]/.test(s[j]) && !(s[j] === "." && !/^\d/.test(s[i]))) j++;
      if (j === i) j = i + 1;
      for (let k = i; k < j; k++) garde(k);
      letzter = s.slice(i, j);
      i = j;
      continue;
    }
    if ((c === "+" || c === "-") && d === c) { garde(i); garde(i + 1); i += 2; letzter = c + c; continue; }
    garde(i); i++;
    letzter = c;
  }
  return out.join("");
}

/**
 * Le domaine qu'écrit la garde `torWache(…)` d'une porte, lu dans le CODE du
 * fichier (jamais dans un commentaire, jamais dans une chaîne). Parmi les
 * appels du fichier, le numéro enregistré (`zeile`) ne sert que de
 * départage — la règle du 15.10.
 *
 * @returns {string|null|undefined}
 *   string : le domaine (`je: { methode: "…" }` d'abord, sinon le premier
 *            argument littéral) ;
 *   null   : la porte est dans `ohneWache` (aucun domaine attendu) ;
 *   undefined : aucun appel dans le code, ou un appel sans domaine lisible.
 */
export function torWacheBereich(text, zeile, methode) {
  const code = ohneKommentare(text);
  const nackt = ohneKommentare(text, { chaines: true });
  const toutes = [...nackt.matchAll(/torWache\(/g)].map((m) => m.index);
  if (!toutes.length) return undefined;
  const depart = String(text).split("\n").slice(0, Math.max(0, zeile - 1)).join("\n").length;
  const i = toutes.reduce((a, b) => (Math.abs(b - depart) < Math.abs(a - depart) ? b : a));
  let p = 0, j = i + 8;
  for (; j < nackt.length; j++) { if (nackt[j] === "(") p += 1; else if (nackt[j] === ")" && --p === 0) break; }
  const call = code.slice(i, j + 1);
  const ohne = (call.match(/ohneWache:\s*\[([^\]]*)\]/) || [null, ""])[1];
  if ([...ohne.matchAll(/"([A-Za-z0-9_]+)"/g)].some((x) => x[1] === methode)) return null;
  const je = Object.fromEntries([...((call.match(/je:\s*\{([^}]*)\}/) || [null, ""])[1])
    .matchAll(/"?([A-Za-z0-9_]+)"?\s*:\s*"([a-z_]+)"/g)].map((x) => [x[1], x[2]]));
  return je[methode] || (call.match(/torWache\(\s*"([a-z_]+)"/) || [])[1];
}
