// ════════════════════════════════════════════════════════════════════
//  LAUF 4 · liens-format.mjs — l'écriture COMPACTE du registre des liens
//  (docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json) et sa LECTURE.
//
//  Pourquoi (dette « LIENS-LAUF-4.json > 50 Mo », UEBERGABE-A-1111 §5) :
//  le registre répétait, sous chaque lien, la liste entière des lecteurs
//  de son fait. 5 100 liens × ~29 lecteurs = 147 835 objets écrits, pour
//  2 904 lecteurs distincts : 47,9 Mo sur 59,8. La taille croissait comme
//  portes × lecteurs. GitHub avertit à 50 Mo et REFUSE à 100 Mo.
//
//  Ce que fait le format 2 — les MÊMES informations, écrites une fois :
//    tables.lecteur    chaque lecteur distinct, une fois (une ligne)
//    tables.lecteurs   chaque liste de lecteurs distincte, en numéros de
//                      tables.lecteur (une ligne)
//    liens[].lecteurs  le numéro de sa liste dans tables.lecteurs
//    liensSansEcran[].lecteurs   de même (25.12 : une seule fonction de lecture sans
//                      écran a recopié sa liste sous 1 650 liens, 6 Mo de plus)
//    fonctions.*.amont / .aval, portes.*.liens
//                      les ids de liens, en numéros de rang dans `liens`
//  Tout le reste est écrit comme avant. La taille croît désormais comme
//  liens + lecteurs distincts (une somme, plus un produit).
//
//  Le contrat des lecteurs ne change pas : `registreLesen(chemin)` et
//  `registreAusText(texte)` rendent l'objet de TOUJOURS (forme 1, celle
//  de `liensBerechnen`), que le fichier soit écrit en forme 1 ou 2.
//  Aucun lecteur ne lit le fichier par JSON.parse nu : il passerait à
//  côté des tables. Le banc liens-format.test.js le garde.
//
//  L'équivalence est exigée À L'ÉCRITURE : `alsTextKompakt` relit ce
//  qu'il vient d'écrire et refuse (throw) si le décodé n'est pas, octet
//  pour octet, le JSON de l'objet reçu. Un registre faux ne se pose pas.
// ════════════════════════════════════════════════════════════════════

import fsRoh from "node:fs"; import { gardeFs } from "../../paie-garde.mjs"; const fsG = gardeFs(fsRoh); const { readFileSync } = fsG;   // GARDE DE PAIE (C 19.12) : aucun chemin de paie listé ni lu

export const FORMAT = "liens-lauf-4/2";
/** Les deux clefs que le format 2 ajoute à l'enveloppe ; `dekodieren` les retire. */
const CLEFS_FORMAT = ["format", "tables"];
const J = JSON.stringify;

/** Une liste d'ids de liens -> leurs rangs dans `liens` ; rendue telle quelle si un id est inconnu. */
function idsEnRangs(liste, rang) {
  if (!Array.isArray(liste) || !liste.length) return liste;
  const out = [];
  for (const id of liste) {
    if (typeof id !== "string" || !rang.has(id)) return liste;
    out.push(rang.get(id));
  }
  return out;
}
/** L'inverse : seule une liste NON VIDE faite uniquement d'entiers est une liste de rangs. */
function rangsEnIds(liste, liens) {
  if (!Array.isArray(liste) || !liste.length || !liste.every((x) => Number.isInteger(x))) return liste;
  return liste.map((i) => {
    if (i < 0 || i >= liens.length) throw new Error(`liens-format : rang de lien ${i} hors du registre (${liens.length} liens)`);
    return liens[i].id;
  });
}

/** Où le registre cite des ids de liens : sous chaque fonction (amont, aval) et sous chaque porte (liens). */
const CHAMPS_IDS = [["fonctions", ["amont", "aval"]], ["portes", ["liens"]]];

/** À côté de `liens`, les listes dont chaque entrée porte aussi ses `lecteurs`. */
const LISTEN = ["liensSansEcran"];

/** Forme 1 (celle de liensBerechnen) -> forme 2. Ne modifie pas `r`. */
export function kodieren(r) {
  if (!r || !Array.isArray(r.liens)) throw new Error("liens-format : registre sans tableau `liens`");
  for (const k of CLEFS_FORMAT) if (k in r) throw new Error(`liens-format : la clef « ${k} » est réservée au format`);
  const rang = new Map();
  r.liens.forEach((l, i) => { if (typeof l.id === "string" && !rang.has(l.id)) rang.set(l.id, i); });
  // Un id porté par deux liens ne se numérote pas : on garde alors les ids en clair.
  const idsUniques = rang.size === r.liens.length;

  const lecteurNr = new Map(), lecteur = [];
  const listeNr = new Map(), lecteurs = [];
  const inTafel = (l) => {
    if (!l || !Array.isArray(l.lecteurs)) return l;
    const nrs = l.lecteurs.map((x) => {
      const s = J(x);
      if (!lecteurNr.has(s)) { lecteurNr.set(s, lecteur.length); lecteur.push(x); }
      return lecteurNr.get(s);
    });
    const s = nrs.join(",");
    if (!listeNr.has(s)) { listeNr.set(s, lecteurs.length); lecteurs.push(nrs); }
    return { ...l, lecteurs: listeNr.get(s) };
  };
  const liens = r.liens.map(inTafel);

  const out = { format: FORMAT };
  for (const [k, v] of Object.entries(r)) out[k] = v;
  out.liens = liens;
  for (const k of LISTEN) if (Array.isArray(r[k])) out[k] = r[k].map(inTafel);
  if (idsUniques) {
    for (const [nom, champs] of CHAMPS_IDS) {
      if (!r[nom] || typeof r[nom] !== "object") continue;
      out[nom] = Object.fromEntries(Object.entries(r[nom]).map(([a, b]) => {
        if (!b || typeof b !== "object" || Array.isArray(b)) return [a, b];
        const c = { ...b };
        for (const ch of champs) if (ch in c) c[ch] = idsEnRangs(c[ch], rang);
        return [a, c];
      }));
    }
  }
  out.tables = { lecteur, lecteurs };
  return out;
}

/** Forme 2 -> forme 1. Un objet déjà en forme 1 (sans `format`) est rendu tel quel. */
export function dekodieren(d) {
  if (!d || typeof d !== "object" || !("format" in d)) return d;
  if (d.format !== FORMAT) throw new Error(`liens-format : format « ${d.format} » inconnu de ce lecteur (attendu ${FORMAT})`);
  const t = d.tables || {};
  if (!Array.isArray(t.lecteur) || !Array.isArray(t.lecteurs)) throw new Error("liens-format : tables.lecteur / tables.lecteurs absentes");
  // Chaque lecteur rendu est un objet NEUF (comme après un JSON.parse) : un lecteur
  // qui modifierait le sien ne touche pas celui d'un autre lien.
  const texte = t.lecteur.map((x) => J(x));
  const r = {};
  for (const [k, v] of Object.entries(d)) if (!CLEFS_FORMAT.includes(k)) r[k] = v;
  const ausTafel = (l) => {
    if (!l || !Number.isInteger(l.lecteurs)) return l;
    const nrs = t.lecteurs[l.lecteurs];
    if (!nrs) throw new Error(`liens-format : lien ${l.id} : liste de lecteurs ${l.lecteurs} absente des tables`);
    return {
      ...l,
      lecteurs: nrs.map((n) => {
        if (texte[n] === undefined) throw new Error(`liens-format : lien ${l.id} : lecteur ${n} absent des tables`);
        return JSON.parse(texte[n]);
      }),
    };
  };
  r.liens = d.liens.map(ausTafel);
  for (const k of LISTEN) if (Array.isArray(r[k])) r[k] = r[k].map(ausTafel);
  // Les rangs redeviennent des ids, sur des copies : l'objet reçu n'est pas modifié.
  for (const [nom, champs] of CHAMPS_IDS) {
    if (!r[nom] || typeof r[nom] !== "object") continue;
    r[nom] = Object.fromEntries(Object.entries(r[nom]).map(([a, b]) => {
      if (!b || typeof b !== "object" || Array.isArray(b)) return [a, b];
      const c = { ...b };
      for (const ch of champs) if (ch in c) c[ch] = rangsEnIds(c[ch], r.liens);
      return [a, c];
    }));
  }
  return r;
}

/** Le texte d'un registre (forme 1 ou 2) -> l'objet de toujours. */
export function registreAusText(text) {
  return dekodieren(JSON.parse(text));
}

/** Le registre posé à `chemin` -> l'objet de toujours. Lève si le fichier manque ou est illisible. */
export function registreLesen(chemin) {
  return registreAusText(readFileSync(chemin, "utf8"));
}

/**
 * Le premier endroit où le registre relu diffère du calculé, ou null.
 * Morceau par morceau : le registre entier en une chaîne dépasse la plus longue chaîne de Node (512 Mo). Rien n'est sauté.
 */
export function abweichung(a, b) {
  const clefs = (o) => Object.keys(o).filter((k) => o[k] !== undefined);
  if (J(clefs(a)) !== J(clefs(b))) return "clefs";
  for (const k of clefs(b)) {
    const x = a[k], y = b[k];
    if (!y || typeof y !== "object") { if (x !== y) return k; continue; }
    if (!x || typeof x !== "object" || Array.isArray(x) !== Array.isArray(y)) return `${k} : forme`;
    const kx = clefs(x), ky = clefs(y);
    if (kx.length !== ky.length) return `${k} : longueur`;
    for (let i = 0; i < ky.length; i++) if (kx[i] !== ky[i] || J(x[kx[i]]) !== J(y[ky[i]])) return `${k} · ${ky[i]}`;
  }
  return null;
}

const lignes = (liste, retrait) => liste.map((x) => retrait + J(x)).join(",\n");

/** L'écriture du registre en forme 2 : un lien, un lecteur, une liste par ligne, pour que le diff se lise. */
export function alsTextKompakt(r) {
  const d = kodieren(r);
  const teile = [];
  for (const [k, v] of Object.entries(d)) {
    if (k === "liens" || LISTEN.includes(k)) teile.push(`  ${J(k)}: [\n${lignes(v, "    ")}\n  ]`);
    else if (k === "tables") teile.push(`  "tables": {\n   "lecteur": [\n${lignes(v.lecteur, "    ")}\n   ],\n   "lecteurs": [\n${lignes(v.lecteurs, "    ")}\n   ]\n  }`);
    else if (["portes", "fonctions"].includes(k)) teile.push(`  ${J(k)}: {\n${Object.entries(v).map(([a, b]) => "    " + J(a) + ": " + J(b)).join(",\n")}\n  }`);
    else teile.push(`  ${J(k)}: ${J(v, null, 1).split("\n").join("\n  ")}`);
  }
  const text = "{\n" + teile.join(",\n") + "\n}\n";
  // L'équivalence, exigée avant de rendre le texte : ce qui se relit EST ce qui a été donné.
  const wo = abweichung(registreAusText(text), r);
  if (wo) throw new Error(`liens-format : le registre relu diffère du registre calculé (${wo}) ; rien n'est écrit`);
  return text;
}
