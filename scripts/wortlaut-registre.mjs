#!/usr/bin/env node
// ============================================================
//  DÉFAUT n°298 — LE GARDE D'UNICITÉ DU REGISTRE N'AVAIT PAS DE DÉCLENCHEUR
//
//  La règle existait, elle était juste, elle était lue :
//  `src/__tests__/szenario.28-rezeptur.test.js` § 1.4. Mais rien ne
//  l'appelait AU MOMENT OÙ LE FAIT ARRIVE — quand une entrée `[→ (n)`
//  est écrite dans docs/ANFORDERUNGEN-WORTLAUT.md. Mesuré, daté par git :
//  entre l'écriture fautive (11611c0d, 20.08 03:23:04) et sa détection,
//  DEUX ticks se sont fermés sans jamais lancer la suite — et cinq
//  correctifs prouvés sont restés immobilisés ~5 h. Famille (iii).
//
//  Ce fichier est L'UNIQUE implémentation de la règle. Deux appelants la
//  partagent — le crochet `scripts/githooks/pre-commit` (au moment du
//  fait) et la recette § 1.4 (au bout de la suite) — pour qu'ils ne
//  puissent jamais diverger.
//
//  IL MESURE, IL NE DÉCIDE RIEN. Le Wortlaut est le document de le propriétaire :
//  ce script ne l'écrit pas, ne le corrige pas, ne propose aucun numéro à
//  sa place. Il constate un doublon et cite les lignes.
// ============================================================

import { readFileSync } from "node:fs";

/** En dessous de 10, ce sont les SOUS-points (1)(2)(3) des vieux blocs
 *  d'interprétation — jamais des numéros de registre. Seuil repris tel
 *  quel de la règle § 1.4, jamais réinventé ici. */
export const REGISTRE_AB = 10;

const MOTIF = /\[→ \((\d+)\)/g;

// ============================================================
//  V10 (27.08) — LES PRIMITIVES DE LECTURE, ICI ET NULLE PART AILLEURS.
//  Le banc n298 ⑭ compte les porteurs du motif : trois organes de la
//  phase C/D (abdeckung, richter, frage) l'avaient RECOPIE — la faute
//  exacte que ce fichier existe pour empecher. Ils importent desormais
//  ces primitives ; le motif ne vit qu'ici.
// ============================================================

/** Toutes les marques d'un texte : numero, position, tete de ligne. */
export function eintragMarken(text) {
  const aus = [];
  for (const m of String(text ?? "").matchAll(MOTIF))
    aus.push({
      nummer: +m[1], index: m.index,
      kopf: String(text).slice(m.index, m.index + 120).split("\n")[0],
    });
  return aus;
}

/** 08.10.2026 (chaine 7b, n298 ⑭) : les entrees AVEC leur suffixe
 *  (« 189 bis », « 207 ter ») et leur titre, jusqu'a « Reçu le » ou a la
 *  fin du crochet. L'outil du lauf 3 (scripts/v10/kampagne/app-struktur.mjs)
 *  avait recopie ce motif chez lui ; il l'importe d'ici, le motif reste ici. */
export function eintragTitel(text) {
  const aus = [];
  const t = String(text ?? "").replace(/\r\n/g, "\n");
  for (const m of t.matchAll(/\[→ \((\d+)( bis| ter)?\)\s+([\s\S]*?)(?=Reçu le|\]\n)/g))
    aus.push({ nummer: +m[1], zusatz: m[2] || "", titel: m[3] });
  return aus;
}

/** La tranche VERBATIM d'une entree : de sa marque a la marque suivante
 *  (ou 6000 caracteres pour la derniere). Les numeros dupliques d'avant
 *  la numerotation continue rendent la PREMIERE occurrence — l'appelant
 *  qui traite l'ambigu (abdeckung) le sait et les ecarte lui-meme. */
export function eintragVerbatim(text, nummer) {
  const marken = eintragMarken(text);
  const i = marken.findIndex((m) => m.nummer === +nummer);
  if (i < 0) return null;
  const von = marken[i].index;
  const bis = i + 1 < marken.length ? marken[i + 1].index : Math.min(String(text).length, von + 6000);
  return String(text).slice(von, bis).trimEnd();
}

/**
 * Lit le registre d'un Wortlaut et dit s'il porte un doublon.
 * @param {string} text contenu de docs/ANFORDERUNGEN-WORTLAUT.md
 * @returns {{gesamt:number, registre:number[], max:number, doublons:Array<{nummer:number, zeilen:number[]}>, hoechste:number, ok:boolean}}
 */
export function pruefeRegister(text) {
  const zeilen = String(text ?? "").split("\n");
  const treffer = [];
  zeilen.forEach((zeile, i) => {
    for (const m of zeile.matchAll(MOTIF)) treffer.push({ nummer: +m[1], zeile: i + 1 });
  });

  const registre = treffer.filter((t) => t.nummer >= REGISTRE_AB);
  const proNummer = new Map();
  for (const t of registre) {
    if (!proNummer.has(t.nummer)) proNummer.set(t.nummer, []);
    proNummer.get(t.nummer).push(t.zeile);
  }
  const doublons = [...proNummer.entries()]
    .filter(([, z]) => z.length > 1)
    .map(([nummer, zeilen2]) => ({ nummer, zeilen: zeilen2 }))
    .sort((a, b) => a.nummer - b.nummer);

  const nummern = registre.map((t) => t.nummer);
  return {
    gesamt: treffer.length,
    registre: nummern,
    max: treffer.length ? Math.max(...treffer.map((t) => t.nummer)) : 0,
    hoechste: nummern.length ? Math.max(...nummern) : 0,
    doublons,
    ok: doublons.length === 0,
  };
}

/** Le message rendu à l'humain. Il cite ce qui est mesuré — le numéro,
 *  ses lignes, le plus haut numéro du registre — et RIEN de plus : quel
 *  numéro poser à la place est une décision de le propriétaire. */
export function formatiereBefund(befund) {
  if (befund.ok) return `registre du Wortlaut : ${befund.registre.length} numeros, aucun doublon (le plus haut : ${befund.hoechste}).`;
  const lignes = befund.doublons.map(
    (d) => `  (${d.nummer}) apparait ${d.zeilen.length} fois — lignes ${d.zeilen.join(", ")}`,
  );
  return [
    `registre du Wortlaut : ${befund.doublons.length} numero(s) en double.`,
    ...lignes,
    `  le plus haut numero du registre est ${befund.hoechste}.`,
  ].join("\n");
}

// ------------------------------------------------------------
//  CLI — `node scripts/wortlaut-registre.mjs [chemin|-]`
//  Sortie : une ligne WORTLAUT_REGISTRE=OK|DOUBLON|ILLISIBLE
//  Code de sortie : 1 SEULEMENT sur un doublon avéré. Illisible = 0 :
//  un garde qui bloque pour une raison d'outillage vaut moins que pas
//  de garde du tout, parce qu'il apprend à passer outre.
// ------------------------------------------------------------
function lisEntree(chemin) {
  if (chemin === "-") return readFileSync(0, "utf8");
  return readFileSync(chemin, "utf8");
}

export function main(argv) {
  const chemin = argv[2] || "docs/ANFORDERUNGEN-WORTLAUT.md";
  let text;
  try {
    text = lisEntree(chemin);
  } catch (e) {
    process.stdout.write("WORTLAUT_REGISTRE=ILLISIBLE\n");
    process.stderr.write(`wortlaut-registre : ${chemin} illisible (${e.code || e.message}).\n`);
    return 0;
  }
  const befund = pruefeRegister(text);
  process.stdout.write(`WORTLAUT_REGISTRE=${befund.ok ? "OK" : "DOUBLON"}\n`);
  process.stderr.write(formatiereBefund(befund) + "\n");
  return befund.ok ? 0 : 1;
}

// Exécuté directement, et non importé par la recette ou par le banc.
// Le test porte sur argv[1] (le fichier que node a lancé) et non sur
// import.meta.url : sous Windows les deux formes d'URL divergent d'un
// slash, et un garde qui ne se déclenche pas est le défaut qu'on corrige.
if (process.argv[1] && /wortlaut-registre\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  process.exit(main(process.argv));
}
