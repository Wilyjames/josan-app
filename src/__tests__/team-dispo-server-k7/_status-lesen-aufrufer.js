// ============================================================
//  08.11.2026 · B.k7-s — y6dp g, règle ⑤ (décision B, a6ww 7) : QUI peut appeler
//  dispo_status_lesen côté client.
//   · le texte « dispo_status_lesen » n'apparaît que dans l'enveloppe
//     src/modules/dispoteam/kommServer.js (la propriété statusLesen) ;
//   · « kommServer.statusLesen » n'est appelé que dans ProfilPanel
//     (src/modules/dispoteam/komm/KommRubriken.jsx), et l'effet qui l'appelle
//     commence par `if (nurLesen) return` (sous viewAs, aucune lecture) ;
//   · tout autre appelant est une violation.
//  Pur : prend { chemin: texte } et rend la liste des violations (vide = vert).
// ============================================================
export const HUELLE = "src/modules/dispoteam/kommServer.js";
export const AUFRUFER = "src/modules/dispoteam/komm/KommRubriken.jsx";

/** Le corps de la fonction (ou du composant) `name` : du `function name(` à l'accolade qui le ferme. */
function koerper(text, name) {
  const i = text.search(new RegExp(`function\\s+${name}\\s*\\(`));
  if (i < 0) return null;
  const a = text.indexOf("{", text.indexOf(")", i));
  let tiefe = 0;
  for (let j = a; j < text.length; j++) {
    if (text[j] === "{") tiefe++;
    else if (text[j] === "}" && --tiefe === 0) return { start: a, ende: j, text: text.slice(a, j + 1) };
  }
  return null;
}

/** Chaque appel de kommServer.statusLesen dans `text` doit être précédé, dans le même useEffect, de `if (nurLesen) return`. */
function ungeschuetzteAufrufe(text) {
  const aus = [];
  const re = /kommServer\.statusLesen\s*\(/g;
  let m;
  while ((m = re.exec(text))) {
    const effekt = text.lastIndexOf("useEffect(", m.index);
    const davor = effekt < 0 ? "" : text.slice(effekt, m.index);
    if (effekt < 0 || !/if\s*\(\s*nurLesen\s*\)\s*return\b/.test(davor)) aus.push(m.index);
  }
  return aus;
}

/** Le code sans ses commentaires (un commentaire qui NOMME la RPC n'est pas un appel). Les chaînes restent. */
export function ohneKommentare(text) {
  let aus = "", i = 0, q = null;
  while (i < text.length) {
    const c = text[i], n = text[i + 1];
    if (q) { aus += c; if (c === "\\") { aus += n || ""; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === "\"" || c === "'" || c === "`") { q = c; aus += c; i++; continue; }
    if (c === "/" && n === "/") { while (i < text.length && text[i] !== "\n") i++; continue; }
    if (c === "/" && n === "*") { const e = text.indexOf("*/", i + 2); i = e < 0 ? text.length : e + 2; continue; }
    aus += c; i++;
  }
  return aus;
}

/** Une liste de NOMS fabriquée (les fonctions du serveur qui ne peuvent rien écrire) : elle nomme la lecture, elle ne la fait pas. Admise seulement si elle n'est que cela. */
export const NAMENSLISTE = "src/modules/planspielFassung/direkt/arbeiter/leseRufe.gen.js";
const nurNamen = (text) => /^\s*export const LESE_RUFE = Object\.freeze\(\[(?:"[a-z0-9_]+",?\s*)+\]\);?\s*$/.test(text);

export function statusLesenVerstoesse(dateien) {
  const v = [];
  for (const [pfad, roh] of Object.entries(dateien)) {
    const text = ohneKommentare(roh);
    if (text.includes("dispo_status_lesen") && pfad !== HUELLE && !(pfad === NAMENSLISTE && nurNamen(text))) v.push(`${pfad} : dispo_status_lesen hors de l'enveloppe ${HUELLE}`);
    if (!/kommServer\.statusLesen\s*\(/.test(text)) continue;
    if (pfad !== AUFRUFER) { v.push(`${pfad} : kommServer.statusLesen appelé hors de ProfilPanel`); continue; }
    const k = koerper(text, "ProfilPanel");
    const alle = [...text.matchAll(/kommServer\.statusLesen\s*\(/g)].map((x) => x.index);
    for (const i of alle) if (!k || i < k.start || i > k.ende) v.push(`${pfad} : kommServer.statusLesen appelé hors de ProfilPanel`);
    if (k) for (const i of ungeschuetzteAufrufe(k.text)) v.push(`${pfad} : ProfilPanel appelle kommServer.statusLesen sans « if (nurLesen) return » (pos ${k.start + i})`);
  }
  return v;
}
