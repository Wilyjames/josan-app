#!/usr/bin/env node
// ============================================================
//  DÉFAUT n°340 — LE REGISTRE DES QUESTIONS N'AVAIT AUCUN GARDE
//
//  La règle d'unicité des numéros existait, elle était juste, et elle
//  était armée d'un déclencheur — mais SUR UN SEUL REGISTRE. Le n°298
//  l'a posée pour `docs/ANFORDERUNGEN-WORTLAUT.md` ; personne ne l'a
//  jamais appelée sur `docs/TEST-ULTIME/FRAGEN-LE PROPRIÉTAIRE.md`, qui numérote
//  pourtant lui aussi, et dont les numéros sont ce que le propriétaire CITE quand
//  il tranche. Famille (iii) : la règle est écrite, elle est correcte,
//  rien ne l'appelle quand le fait arrive.
//
//  CE QUE LE DOUBLON COÛTE ICI, et c'est pire qu'au Wortlaut : une réponse
//  de le propriétaire citée « Q12 » devient inapplicable sans deviner de quel
//  sujet il parle, et appliquée au mauvais sujet elle DÉGÈLE une question
//  qu'il n'a pas tranchée.
//
//  Ce fichier est L'UNIQUE implémentation de la règle. Trois appelants la
//  partagent — le crochet `scripts/githooks/pre-commit` (au moment du
//  fait), le banc `n340` et la recette § 1.5 (au bout de la suite) — pour
//  qu'ils ne puissent jamais diverger.
//
//  IL MESURE, IL NE DÉCIDE RIEN. Il constate un doublon, cite les lignes
//  et la forme d'écriture de chaque occurrence. Il ne renumérote pas, il
//  ne touche à aucun contenu de question, il ne dégèle rien.
// ============================================================

import { readFileSync } from "node:fs";

/** Les TROIS formes d'écriture d'une question coexistent dans le fichier,
 *  et c'est précisément parce qu'un lecteur n'en voyait qu'une que la
 *  collision a pu s'installer : `Q10` vivait en puce ET en titre, `Q12`
 *  en puce ET en titre, sans que rien ne les rapproche.
 *
 *  Chaque motif est ancré en DÉBUT DE LIGNE : une question CITÉE au fil
 *  d'une phrase (« selon Q8, encore ouverte ») n'est pas une déclaration
 *  et ne doit jamais compter pour un doublon. */
export const FORMEN = [
  { form: "tableau", motif: /^\|\s*\*{0,2}Q(\d+)\*{0,2}\s*\|/ },
  { form: "titre", motif: /^#{1,6}\s+\*{0,2}Q(\d+)\b/ },
  { form: "puce", motif: /^\s*[-*+]\s+\*{0,2}Q(\d+)\b/ },
];

/**
 * Lit le registre des questions et dit s'il porte un doublon.
 * @param {string} text contenu de docs/TEST-ULTIME/FRAGEN-LE PROPRIÉTAIRE.md
 * @returns {{gesamt:number, nummern:number[], vorkommen:Array<{nummer:number, zeile:number, form:string}>,
 *            doublons:Array<{nummer:number, vorkommen:Array<{zeile:number, form:string}>}>,
 *            hoechste:number, luecken:number[], ok:boolean}}
 */
export function pruefeFragen(text) {
  const zeilen = String(text ?? "").split("\n");
  const vorkommen = [];
  zeilen.forEach((zeile, i) => {
    for (const { form, motif } of FORMEN) {
      const m = motif.exec(zeile);
      if (m) {
        vorkommen.push({ nummer: +m[1], zeile: i + 1, form });
        break; // une ligne déclare une question au plus, par sa forme la plus forte
      }
    }
  });

  const proNummer = new Map();
  for (const v of vorkommen) {
    if (!proNummer.has(v.nummer)) proNummer.set(v.nummer, []);
    proNummer.get(v.nummer).push({ zeile: v.zeile, form: v.form });
  }

  const doublons = [...proNummer.entries()]
    .filter(([, liste]) => liste.length > 1)
    .map(([nummer, liste]) => ({ nummer, vorkommen: liste }))
    .sort((a, b) => a.nummer - b.nummer);

  const nummern = vorkommen.map((v) => v.nummer);
  const hoechste = nummern.length ? Math.max(...nummern) : 0;
  const luecken = [];
  for (let n = 1; n <= hoechste; n++) if (!proNummer.has(n)) luecken.push(n);

  return {
    gesamt: vorkommen.length,
    nummern,
    vorkommen,
    doublons,
    hoechste,
    luecken,
    ok: doublons.length === 0,
  };
}

/** Le message rendu à l'humain. Il cite ce qui est MESURÉ — le numéro, ses
 *  lignes, la forme de chaque occurrence, le plus haut numéro et les trous.
 *  Il ne dit jamais quel numéro poser : renuméroter est un geste de tenue
 *  de registre, pas une conclusion de garde. */
export function formatiereFragenBefund(befund) {
  const queue = `  le plus haut numero est Q${befund.hoechste}${
    befund.luecken.length ? ` — numeros libres en dessous : ${befund.luecken.map((n) => "Q" + n).join(", ")}` : " — aucun trou en dessous"
  }.`;
  if (befund.ok) {
    return [
      `registre des questions : ${befund.gesamt} declaration(s), aucun doublon.`,
      queue,
    ].join("\n");
  }
  const lignes = befund.doublons.map((d) => {
    const ou = d.vorkommen.map((v) => `ligne ${v.zeile} (${v.form})`).join(" et ");
    return `  Q${d.nummer} apparait ${d.vorkommen.length} fois — ${ou}`;
  });
  return [
    `registre des questions : ${befund.doublons.length} numero(s) en double.`,
    ...lignes,
    queue,
  ].join("\n");
}

// ------------------------------------------------------------
//  CLI — `node scripts/fragen-register.mjs [chemin|-]`
//  Sortie : une ligne FRAGEN_REGISTRE=OK|DOUBLON|ILLISIBLE
//  Code de sortie : 1 SEULEMENT sur un doublon avéré. Illisible = 0 :
//  un garde qui bloque pour une raison d'outillage vaut moins que pas
//  de garde du tout, parce qu'il apprend à passer outre. (n°298)
// ------------------------------------------------------------
function lisEntree(chemin) {
  if (chemin === "-") return readFileSync(0, "utf8");
  return readFileSync(chemin, "utf8");
}

export function main(argv) {
  const chemin = argv[2] || "docs/TEST-ULTIME/FRAGEN-LE PROPRIÉTAIRE.md";
  let text;
  try {
    text = lisEntree(chemin);
  } catch (e) {
    process.stdout.write("FRAGEN_REGISTRE=ILLISIBLE\n");
    process.stderr.write(`fragen-register : ${chemin} illisible (${e.code || e.message}).\n`);
    return 0;
  }
  const befund = pruefeFragen(text);
  process.stdout.write(`FRAGEN_REGISTRE=${befund.ok ? "OK" : "DOUBLON"}\n`);
  process.stderr.write(formatiereFragenBefund(befund) + "\n");
  return befund.ok ? 0 : 1;
}

// Exécuté directement, et non importé par la recette ou par le banc.
// Le test porte sur argv[1] (le fichier que node a lancé) et non sur
// import.meta.url : sous Windows les deux formes d'URL divergent d'un
// slash, et un garde qui ne se déclenche pas est le défaut qu'on corrige.
if (process.argv[1] && /fragen-register\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  process.exit(main(process.argv));
}
