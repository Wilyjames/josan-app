// ============================================================
//  eingabePorten — LIRE LA SOURCE ET DIRE QUELLE SAISIE CRIE.
//
//  Wortlaut 249 (29.09.2026, le propriétaire) : « quand on veut ecrire un nom au
//  spalte abgerechnet als ca met directement l erreur.. au lieu d attendre
//  que l on finisse d ecrirele nom et que ca propose le dit nom sur sa liste
//  deroulante.. » puis « et il ya bcp derreur de ce genre dans le planning et
//  dans tout l app..ces erreurs doivent etre toutes corriger ».
//
//  LE MÉCANISME DU DÉFAUT, tel qu'il a été mesuré sur le Wochenplan KW 40 :
//  un champ CONTRÔLÉ dont le `onChange` passe par une porte (droit, verrou du
//  mois, catalogue, format) qui refuse et `return` AVANT d'écrire. La valeur
//  affichée revient alors à celle du magasin — la lettre disparaît — et le
//  message de refus part à CHAQUE touche : cinq toasts pour « Fabian ».
//
//  CE FICHIER NE CORRIGE RIEN : il LIT. Il rend, pour un fichier source
//  donné, la liste des saisies et le verdict de chacune. Le banc
//  `wortlaut-249-keine-eingabe-schreit-buchstabenweise` s'en sert pour
//  affirmer que plus aucune saisie ne crie, et pour NOMMER, avec son motif,
//  chaque cas encore ouvert. Une liste muette ne prouve rien (n°450 :
//  l'inconnu ne se montre pas comme un fait).
//
//  POURQUOI UNE LECTURE DE SOURCE ET PAS UN BANC D'ÉCRAN : parce que la règle
//  porte sur TOUTE l'app — huit cents champs. Un banc d'écran mesure un geste ;
//  celui-ci épingle la FORME, et rougit le jour où la forme revient ailleurs.
//  Il reste un banc de source : il ne dit jamais « PASS » pour un écran
//  (« Un banc n'est pas un navigateur »).
// ============================================================

/** Les balises de saisie que la règle regarde. */
export const SAISIE_TAGS = ["input", "textarea", "select", "StabilesFeld", "GeduldigesFeld"];

/** Les types d'`input` qui ne reçoivent PAS un texte lettre par lettre : la
 *  valeur arrive d'un coup, complète, par un clic ou par le sélecteur natif.
 *  Un champ de ce genre ne peut pas refuser « pendant la frappe » : il n'y a
 *  pas de frappe. */
export const TYP_OHNE_TIPPEN = [
  "checkbox", "radio", "date", "time", "datetime-local", "month", "week",
  "color", "file", "range", "submit", "button", "reset", "hidden", "image",
];

/** Les noms d'appel qui ne sont jamais une porte de la maison. */
const NIE_EINE_PFORTE = new Set([
  "e", "ev", "String", "Number", "parseInt", "parseFloat", "Boolean", "Math",
  "Array", "Object", "JSON", "Date", "Set", "Map", "Promise", "RegExp",
  "tt", "t", "if", "for", "while", "switch", "return", "catch", "typeof",
  "map", "filter", "forEach", "find", "some", "every", "reduce", "sort",
  "trim", "replace", "replaceAll", "toLowerCase", "toUpperCase", "split",
  "join", "slice", "splice", "includes", "indexOf", "startsWith", "endsWith",
  "push", "pop", "concat", "keys", "values", "entries", "assign", "freeze",
  "setTimeout", "clearTimeout", "setInterval", "clearInterval", "console",
  "require", "import", "await", "async", "function",
]);

/** Ce qui compte comme une ÉCRITURE dans un corps de porte. Tout ce qui pose
 *  la valeur quelque part : un `setX` de React, un `updateX`, un `mutX`, un
 *  `patch`, un `speichern`. Le journal (`logEreignis`) en fait partie : il
 *  écrit lui aussi, et un `return` placé après lui n'est plus un refus du
 *  texte tapé. */
const SCHREIBT = /\b(set[A-Z]\w*|update[A-Z]?\w*|mut[A-Z]?\w*|patch|speichern|schreib\w*|konfigSetzen|logEreignis|aendern)\s*\(/;

// ------------------------------------------------------------
//  LIRE LA SOURCE SANS SE FAIRE PIÉGER
// ------------------------------------------------------------

/** Remplace tout commentaire par des espaces, SANS bouger un seul indice.
 *
 *  Pourquoi : un commentaire de la maison contient des apostrophes françaises
 *  (« l'Urlaub », « n'a pas ») ; un lecteur qui prend `'` pour une chaîne perd
 *  l'alignement et rend un verdict sur le mauvais champ. Mesuré : la case à
 *  cocher des Absenzregeln (LohnBereich) était lue comme un champ texte
 *  contrôlé à cause d'un commentaire placé dans son `onChange`. */
export function kommentareTilgen(quelle) {
  const src = String(quelle || "");
  const out = src.split("");
  let i = 0;
  const leeren = (von, bis) => { for (let k = von; k < bis && k < out.length; k++) if (out[k] !== "\n") out[k] = " "; };
  // ============================================================
  //  S060-6 — UNE APOSTROPHE DE TEXTE JSX AVALAIT LE RESTE DU FICHIER.
  //
  //  MESURE DU RAPPORT : sur « <p>l'Urlaub</p>\n// secret\nx », la sortie
  //  revenait INCHANGEE. L'apostrophe de « l'Urlaub » ouvrait une chaine qui
  //  ne se fermait jamais, la boucle filait jusqu'au bout du texte, et le vrai
  //  commentaire `//` restait — donc les verdicts de champ d'apres pouvaient
  //  se tromper, exactement le defaut que cette fonction existe pour eviter.
  //
  //  DEUX REGLES DE LA LANGUE, pas deux devinettes :
  //
  //   ① une chaine entre ' ou " NE TRAVERSE PAS UNE FIN DE LIGNE (seul
  //     l'accent grave le peut). Si la recherche de la quote fermante atteint
  //     un saut de ligne ou la fin du texte, ce n'etait PAS une chaine : on
  //     reprend juste apres le caractere ouvrant. Une apostrophe de texte JSX
  //     ne masque donc plus, au pire, que la fin de SA ligne.
  //
  //   ② un `/` ouvre un LITTERAL REGULIER quand ce qui le precede attend une
  //     valeur (operateur, ouvrante, virgule, `return`…), et divise sinon.
  //     Sans cette distinction, un `'` ou un `//` ecrit DANS une expression
  //     reguliere ouvrait une fausse chaine ou un faux commentaire.
  //
  //  CE QUI RESTE HORS DE PORTEE, ET SE DIT : ces deux regles ne font pas un
  //  analyseur lexical. Un vrai (acorn-jsx) demanderait une dependance de
  //  plus, et cet outil rend un RAPPORT, pas un verdict de porte.
  // ============================================================
  /** Devant un `/`, la langue attend-elle une valeur ? Alors c'est un regex. */
  const regexErlaubt = (bis) => {
    let k = bis - 1;
    while (k >= 0 && /\s/.test(src[k])) k--;
    if (k < 0) return true;
    const c = src[k];
    if ("([{,;:=!&|?+-*%~^<>".includes(c)) return true;
    if (/[A-Za-z_$]/.test(c)) {
      let j = k;
      while (j >= 0 && /[A-Za-z0-9_$]/.test(src[j])) j--;
      const wort = src.slice(j + 1, k + 1);
      return ["return", "typeof", "instanceof", "in", "of", "new", "delete", "void",
        "case", "do", "else", "yield", "await", "throw"].includes(wort);
    }
    return false;
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const q = c; let j = i + 1;
      while (j < src.length && src[j] !== q) {
        if (src[j] === "\\") { j++; j++; continue; }
        if (q !== "`" && src[j] === "\n") break;   // ① ce n'etait pas une chaine
        j++;
      }
      if (j < src.length && src[j] === q) { i = j + 1; continue; }
      i++; continue;                                // on reprend juste apres l'ouvrant
    }
    if (c === "/" && src[i + 1] !== "/" && src[i + 1] !== "*" && regexErlaubt(i)) {
      // ② le corps du litteral regulier se saute, classes `[...]` comprises.
      let j = i + 1, klasse = false, zu = false;
      while (j < src.length && src[j] !== "\n") {
        const x = src[j];
        if (x === "\\") { j += 2; continue; }
        if (klasse) { if (x === "]") klasse = false; j++; continue; }
        if (x === "[") { klasse = true; j++; continue; }
        if (x === "/") { zu = true; break; }
        j++;
      }
      if (zu) { i = j + 1; continue; }
      i++; continue;                                // pas ferme sur sa ligne : pas un regex
    }
    if (c === "/" && src[i + 1] === "/") {
      const fin = src.indexOf("\n", i); const bis = fin === -1 ? src.length : fin;
      leeren(i, bis); i = bis; continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const fin = src.indexOf("*/", i + 2); const bis = fin === -1 ? src.length : fin + 2;
      leeren(i, bis); i = bis; continue;
    }
    i++;
  }
  return out.join("");
}

/** Le texte complet d'une balise JSX ouverte à l'indice `i`, accolades et
 *  chaînes comprises. */
export function tagLesen(src, i) {
  let d = 0, j = i;
  while (j < src.length) {
    const c = src[j];
    if (c === "{") d++;
    else if (c === "}") d--;
    else if (c === '"' || c === "'" || c === "`") {
      const q = c; j++;
      while (j < src.length && src[j] !== q) { if (src[j] === "\\") j++; j++; }
    } else if (c === ">" && d === 0) return src.slice(i, j + 1);
    j++;
  }
  return src.slice(i, Math.min(src.length, i + 2000));
}

/** Toutes les définitions de `name` dans le fichier, triées par position.
 *  Un même nom (`upd`, `mut`, `add`) sert dans plusieurs composants d'un même
 *  fichier : c'est la définition la PLUS PROCHE AU-DESSUS du champ qui vaut,
 *  jamais toutes à la fois — autrement le verdict d'un champ est rendu sur le
 *  corps d'une fonction homonyme qu'il n'appelle jamais. */
export function definitionen(src, name) {
  if (!/^[A-Za-z_$][\w$]*$/.test(String(name || ""))) return [];
  const res = [];
  const muster = [
    new RegExp("(?:const|let|var)\\s+" + name + "\\s*=\\s*(?:useCallback\\s*\\(\\s*)?(?:async\\s*)?\\(", "g"),
    new RegExp("(?:const|let|var)\\s+" + name + "\\s*=\\s*(?:async\\s*)?[A-Za-z_$][\\w$]*\\s*=>", "g"),
    new RegExp("function\\s+" + name + "\\s*\\(", "g"),
  ];
  for (const re of muster) {
    let m;
    while ((m = re.exec(src))) {
      let j = m.index + m[0].length - 1;
      if (src[j] === "(") {
        let d = 0;
        while (j < src.length) { if (src[j] === "(") d++; else if (src[j] === ")") { d--; if (d === 0) { j++; break; } } j++; }
      } else { const p = src.indexOf("=>", m.index); if (p === -1) continue; j = p + 2; }
      while (j < src.length && /[\s=>]/.test(src[j])) j++;
      if (src[j] === "{") {
        let k = j, d = 0, ende = -1;
        while (k < src.length) {
          const c = src[k];
          if (c === "{") d++;
          else if (c === "}") { d--; if (d === 0) { ende = k; break; } }
          else if (c === '"' || c === "'" || c === "`") { const q = c; k++; while (k < src.length && src[k] !== q) { if (src[k] === "\\") k++; k++; } }
          k++;
        }
        if (ende !== -1) res.push({ name, start: m.index, korpus: src.slice(j, ende + 1) });
      } else {
        const fin = src.indexOf("\n", j);
        res.push({ name, start: m.index, korpus: src.slice(j, fin === -1 ? src.length : fin) });
      }
    }
  }
  return res.sort((a, b) => a.start - b.start);
}

/** Les noms de fonction appelés dans un morceau de code. */
export function aufrufe(text) {
  return [...new Set([...String(text || "").matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]))]
    .filter((n) => !NIE_EINE_PFORTE.has(n));
}

/** Un corps de porte REFUSE-t-il avant d'écrire ? Un `return` nu placé avant
 *  la première écriture rend la main sans rien poser : la lettre tapée est
 *  perdue et le champ contrôlé revient à la valeur du magasin. Un `return`
 *  placé APRÈS l'écriture ne refuse rien — il sort, le texte est posé. */
export function refusiertVorDemSchreiben(korpus) {
  const kb = String(korpus || "");
  const m = kb.match(SCHREIBT);
  const erstesSchreiben = m ? m.index : kb.length;
  for (const r of kb.matchAll(/\breturn\s*(;|\}|$)/gm)) if (r.index < erstesSchreiben) return true;
  return false;
}

/** Une porte qui parle à chaque touche : un `toast(` quelque part dans son
 *  corps. Peu importe qu'il annonce un refus ou un succès — c'est une bulle
 *  par lettre tapée, et c'est ce que la clause 249 interdit. */
export function redetJedeTaste(korpus) {
  return /\btoast\s*[(&?.]/.test(String(korpus || ""));
}

// ------------------------------------------------------------
//  LE RELEVÉ
// ------------------------------------------------------------

/** Lit un fichier source et rend une ligne par saisie.
 *
 *  Chaque ligne porte : le fichier, la ligne, la balise, le nom lisible du
 *  champ, les portes traversées, et le VERDICT — « crie lettre par lettre »
 *  ou « attend ». Rien n'est deviné : un champ dont aucune porte n'a été
 *  trouvée est rendu avec `porten: []`, pas avec un verdict inventé.
 *
 *  @param {string} quelle  le texte du fichier
 *  @param {string} datei   son chemin, pour le rapport
 *  @param {{tiefe?:number}} [opt] profondeur de suivi des appels (2 par défaut)
 */
export function felderLesen(quelle, datei, opt) {
  // S060-4 — UNE PROFONDEUR DE ZERO DEVENAIT DEUX. `|| 2` ne distingue pas
  // « non demande » de « demande a zero » : qui veut lire SANS suivre les
  // appels recevait le suivi par defaut.
  const tiefeMax = opt && opt.tiefe != null ? Number(opt.tiefe) : 2;
  const roh = String(quelle == null ? "" : quelle);
  const src = kommentareTilgen(roh);

  const zeilenAnfang = [0];
  { let p = 0; while ((p = src.indexOf("\n", p)) !== -1) { zeilenAnfang.push(p + 1); p++; } }
  const zeileVon = (i) => {
    let lo = 0, hi = zeilenAnfang.length - 1;
    while (lo < hi) { const mi = (lo + hi + 1) >> 1; if (zeilenAnfang[mi] <= i) lo = mi; else hi = mi - 1; }
    return lo + 1;
  };

  const speicher = new Map();
  const defsVon = (n) => { if (!speicher.has(n)) speicher.set(n, definitionen(src, n)); return speicher.get(n); };
  const naechsteDefinition = (n, ort) => {
    const d = defsVon(n);
    if (!d.length) return null;
    let beste = null;
    for (const x of d) if (x.start < ort) beste = x;
    return beste || d[0];
  };

  const felder = [];
  const re = new RegExp("<(" + SAISIE_TAGS.join("|") + ")\\b", "g");
  let m;
  while ((m = re.exec(src))) {
    const ort = m.index;
    const komponente = m[1];
    const tag = tagLesen(src, ort);

    const typ = (tag.match(/type\s*=\s*\{?\s*["']([\w-]+)["']/) || [])[1] || "";
    const kontrolliert = /\bvalue\s*=/.test(tag);
    const mehrzeilig = komponente === "textarea" || /\bmehrzeilig\b/.test(tag);
    const getippt = komponente !== "select" && (mehrzeilig || !TYP_OHNE_TIPPEN.includes(typ));
    const feld = (
      tag.match(/data-anker\s*=\s*["']([^"']+)/)
      || tag.match(/placeholder\s*=\s*\{?\s*(?:tt\()?["'`]([^"'`]{1,48})/)
      || tag.match(/aria-label\s*=\s*\{?\s*(?:tt\()?["'`]([^"'`]{1,48})/)
      || tag.match(/data-testid\s*=\s*["']([^"']+)/)
      || tag.match(/className\s*=\s*\{?["'`]([^"'`]{1,32})/)
      || [null, ""]
    )[1];

    const zeile = { datei, zeile: zeileVon(ort), komponente, typ, feld, kontrolliert, getippt, porten: [], redet: false, verliertText: false };

    const oc = tag.match(/onChange\s*=\s*\{/);
    if (!oc || !getippt) {
      // Une valeur qui arrive complète (select, case, date native) ne peut pas
      // être refusée « pendant la frappe » : il n'y a pas de frappe.
      //
      // Et LA FORME SAINE de la clause 249 : un champ sans `onChange` du tout,
      // qui porte `onCommit` (et le plus souvent `pruefen`), ne fait RIEN
      // pendant la frappe — il garde le texte et remet le jugement au commit.
      // C'est le `GeduldigesFeld`. Le reconnaître ici est ce qui rend le banc
      // capable de dire « corrigé » au lieu de « pas lu ».
      if (getippt && /\bonCommit\s*=/.test(tag)) zeile.urteil = "attend (jugement au commit)";
      else zeile.urteil = getippt ? "ohne onChange" : "attend (valeur complète)";
      felder.push(zeile);
      continue;
    }

    let s = tag.indexOf(oc[0]) + oc[0].length, d = 1, k = s;
    while (k < tag.length && d > 0) { if (tag[k] === "{") d++; else if (tag[k] === "}") d--; k++; }
    const ausdruck = tag.slice(s, k - 1);

    // Le `onChange` écrit-il LUI-MÊME avant d'appeler la porte ? Alors le
    // texte tapé est posé : la porte qui suit ne peut plus le faire
    // disparaître. C'est la forme saine des adresses du Kraftstoff :
    // `patch({…})` d'abord, la proposition ensuite.
    const schreibtSelbst = (() => {
      const w = ausdruck.match(SCHREIBT);
      if (!w) return false;
      for (const n of aufrufe(ausdruck)) {
        const p = ausdruck.indexOf(n + "(");
        if (p !== -1 && p < w.index && naechsteDefinition(n, ort)) return false;
      }
      return true;
    })();

    if (redetJedeTaste(ausdruck)) { zeile.porten.push({ name: "(onChange)", redet: true, refusiert: false, tiefe: 0 }); zeile.redet = true; }

    const gesehen = new Set();
    let welle = aufrufe(ausdruck);
    for (let tiefe = 0; tiefe < tiefeMax && welle.length; tiefe++) {
      const naechste = [];
      for (const n of welle) {
        if (gesehen.has(n)) continue;
        gesehen.add(n);
        const def = naechsteDefinition(n, ort);
        if (!def || def.korpus.length > 40000) continue;
        const redet = redetJedeTaste(def.korpus);
        const refusiert = refusiertVorDemSchreiben(def.korpus);
        if (redet || refusiert) zeile.porten.push({ name: n, redet, refusiert, tiefe });
        if (redet) zeile.redet = true;
        if (refusiert && !schreibtSelbst) zeile.verliertText = true;
        if (tiefe + 1 < tiefeMax) for (const x of aufrufe(def.korpus)) if (!gesehen.has(x)) naechste.push(x);
      }
      welle = [...new Set(naechste)];
    }

    // Un StabilesFeld (et le GeduldigesFeld qui en descend) garde le texte
    // tapé : la lettre ne disparaît plus, même quand la porte refuse (n°423,
    // S01). Il reste le message — une bulle par touche crie tout autant.
    const gedulddigesFeld = komponente === "StabilesFeld" || komponente === "GeduldigesFeld";
    const verliertText = zeile.verliertText && kontrolliert && !gedulddigesFeld;
    zeile.verliertText = verliertText;
    zeile.urteil = (zeile.redet || verliertText) ? "crie lettre par lettre" : "attend";
    felder.push(zeile);
  }
  return felder;
}

/** Le relevé de plusieurs fichiers, à plat. */
export function releveLesen(dateien) {
  const alle = [];
  for (const { datei, quelle } of dateien || []) alle.push(...felderLesen(quelle, datei));
  return alle;
}

/** Les saisies qui crient.
 *  16.10.2026, question du lot L08 — LE PARAMETRE S'ECRIVAIT `relevé`, AVEC
 *  SON ACCENT. L08 a trouve chez lui `prüfen`, « le seul du depot sur 312 000
 *  lignes » ; il y en avait un SECOND, ici, et je l'ai trouve en rejouant sa
 *  question sur mon perimetre. Un identifiant non-ASCII est invisible aux
 *  linters et dangereux pour les bancs qui lisent le TEXTE des sources — et
 *  plus encore pour les cartes derivees de L15, qui construisent des regex A
 *  PARTIR de noms trouves dans le code, ou un accent entrerait tel quel dans
 *  une classe de caracteres. Ce n'etait meme pas un choix : la fonction
 *  VOISINE de dix lignes s'appelle `releveLesen`, sans accent. On s'aligne
 *  sur la voisine. Aucun appelant dans le depot, aucun banc ne lit ce nom :
 *  mesure faite avant de renommer. */
export function schreiendeFelder(releve) {
  return (releve || []).filter((f) => f.urteil === "crie lettre par lettre");
}

/** Une ligne lisible, pour le rapport et pour le message d'un banc rouge. */
export function zeileText(f) {
  const porten = (f.porten || []).map((p) => p.name + (p.redet ? " (toast)" : "") + (p.refusiert ? " (refus avant écriture)" : "")).join(", ");
  return `${f.datei}:${f.zeile} [${f.komponente}${f.typ ? "/" + f.typ : ""}${f.kontrolliert ? "/contrôlé" : ""}] «${f.feld || "?"}» ← ${porten || "aucune porte"}`;
}
