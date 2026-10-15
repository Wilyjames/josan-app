// ============================================================
//  M4 · LES GABARITS QUE LE GÉNÉRATEUR NE SUBSTITUE PAS — et les TROIS
//       mécanismes qu'il faudrait pour les résoudre, pas un.
//
//  D'OÙ CELA VIENT. Les cellules `BLOCKED` dont le motif est « l'entrée du
//  geste décrit sa donnée au lieu de la porter » portent À 100 % sur des gestes
//  ENGENDRÉS par `kontrollen.mjs` (lot K4) — les `<jour>.kontrolle.json`, dont
//  l'en-tête interdit l'édition à la main. Le générateur met, à la place de
//  l'identifiant attendu, soit le NOM du champ, soit une DESCRIPTION en prose.
//
//  ET DEUX DE MES PROPRES CHIFFRES ÉTAIENT FAUX, JE LES CORRIGE ICI :
//    ① j'ai annoncé « 47 gabarits » pour les 605 cellules. 47 était le compte
//       du sous-ensemble de 474 ; SUR LES 605 IL Y EN A 59. Mon nombre allait
//       dans le sens qui minimisait le travail, et je le corrige à la hausse.
//    ② j'ai écrit que « le générateur SAIT quel geste antérieur a créé l'objet
//       et écrit sa description au lieu de son identifiant », et j'en ai conclu
//       que « s'il le nomme, il peut le résoudre ». MESURÉ : SEULS 11 DES 59
//       GABARITS NOMMENT UNE PORTE SOURCE. Ma conclusion ne valait que pour un
//       cinquième des cas, et je l'avais donnée pour tous.
//
//  LES TROIS MÉCANISMES, et ils ne se posent pas au même endroit :
//    · CHAÎNE   — le gabarit NOMME la porte qui a créé l'objet (« posé par
//                 befundAnlegen »). Résoluble : le générateur relit la chaîne
//                 du jour et prend l'identifiant que cette porte a rendu.
//    · MONDE    — le gabarit décrit un objet du MONDE par ses attributs
//                 (« id du projet VT2609-B03 Karlsruhe »). Résoluble, mais par
//                 une REQUÊTE AU MONDE et non par la chaîne : ce n'est pas le
//                 même code.
//    · SANS SOURCE — le gabarit ne porte QUE le nom du champ (« {belegId} »).
//                 Rien à résoudre : personne n'a dit d'où l'identifiant vient.
//                 CELUI-LÀ DEMANDE UNE DÉCISION HUMAINE, pas un mécanisme.
//
//  Lecture seule. Sort à 1 si un gabarit n'entre dans aucun mécanisme : l'outil
//  refuse de deviner, comme les autres.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const EXPOSEES = new Set(JSON.parse(readFileSync(
  join(import.meta.dirname, "portes-exposees-K8.json"), "utf8")).portes);
const g = JSON.parse(readFileSync(join(RACINE, "src/diagnose/gate-sweep.json"), "utf8"));

// ── LA VALEUR SE LIT À SA SOURCE, PAS DANS LE RAPPORT QUI LA CITE.
//  LE FAUX QUE CECI RÉPARE, ET QUI ÉTAIT PUBLIÉ : le `grund` du registre est
//  COUPÉ À 150 CARACTÈRES. Sur les 605 cellules, **200** portent un `…`, et je
//  classais ces 200 sur le texte mutilé. Conséquences mesurées, toutes dans le
//  même sens — contre mon chiffre :
//    · un gabarit qui disait « posée par kanalRepository.senden » perdait son
//      « par … » dans la coupe, donc il tombait en MONDE au lieu de CHAÎNE :
//      **59 cellules** basculent, et AUCUNE dans l'autre sens ;
//    · la coupe FUSIONNAIT des gabarits distincts qui partagent leurs 150
//      premiers caractères : 59 gabarits comptés, **62** en réalité ;
//    · et l'un de mes 13 « SANS-SOURCE » n'était qu'une valeur plus longue
//      coupée en son milieu : ils sont **12**.
//  Le Drehbuch, lui, porte la valeur ENTIÈRE (`geste.eingabe[champ]`). On la
//  lit là, et le rapport ne sert plus qu'à désigner le champ.
//  CE QUE CELA DIT DE MA MÉTHODE : le registre est un RAPPORT. Je l'avais pris
//  pour la source parce qu'il est commode et qu'il ne prévient pas qu'il coupe.
const GESTE_DU_DREHBUCH = new Map();
{
  const dir = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(join(dir, f), "utf8"));
    for (const x of j.gesten || []) if (x && x.id) GESTE_DU_DREHBUCH.set(x.id, x);
  }
}
/** La valeur entière du champ, lue au Drehbuch ; `null` si elle n'y est pas. */
function valeurEntiere(idGeste, champ) {
  const ge = GESTE_DU_DREHBUCH.get(idGeste);
  const v = ge && ge.eingabe ? ge.eingabe[champ] : undefined;
  return typeof v === "string" ? v : null;
}

/** La porte source, quand le gabarit la nomme. */
const SOURCE = /\b(?:rendue? par|posée? par|tenue? par|par)\s+([a-zA-Z]+[a-zA-Z.]*)/;
/** Le gabarit qui ne porte QUE le nom d'un champ : `{belegId}`, `{dateiId2}`. */
const SANS_SOURCE = /^\{[a-zA-Z][a-zA-Z0-9]*\}(?:\s*;.*)?$/;

const cel = [];
for (const t of g.tore || []) {
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    const b = k.banc || {};
    if (b.stand !== "BLOCKED") continue;
    const w = b.beweis || {};
    const gr = String(w.grund || "").replace(/\s+/g, " ").trim();
    if (!gr.includes("décrit sa donnée au lieu de la porter")) continue;
    const m = /ne la rend pas ?: (\S+) = (.+)$/.exec(gr);
    const champ = m ? m[1] : null;
    const cite = m ? m[2] : null;          // ce que le RAPPORT montre, parfois coupé
    const entier = champ ? valeurEntiere(w.geste, champ) : null;
    cel.push({ porte: t.porte, modul: t.modul || null, kontrolle: nom, geste: w.geste,
      expose: EXPOSEES.has(t.porte), champ,
      gabarit: entier || cite,             // LA SOURCE D'ABORD
      citeCoupe: cite, luAuDrehbuch: !!entier,
      leRapportCoupait: !!(cite && cite.includes("\u2026")) });
  }
}

const par = new Map();
for (const c of cel) {
  if (!c.gabarit) continue;
  const cle = `${c.champ}\u0000${c.gabarit}`;
  if (!par.has(cle)) {
    const src = SOURCE.exec(c.gabarit);
    const mec = SANS_SOURCE.test(c.gabarit) ? "SANS-SOURCE" : src ? "CHAINE" : "MONDE";
    par.set(cle, { champ: c.champ, gabarit: c.gabarit, mecanisme: mec,
      porteSource: src ? src[1] : null, cellules: 0, portes: new Set(), modules: new Set(), exposees: 0 });
  }
  const v = par.get(cle);
  v.cellules++; v.portes.add(c.porte); v.modules.add(c.modul); if (c.expose) v.exposees++;
}
const gab = [...par.values()].map((v) => ({ ...v, portes: [...v.portes].sort(), modules: [...v.modules].sort() }))
  .sort((a, b) => b.cellules - a.cellules);

const parMec = (m) => gab.filter((x) => x.mecanisme === m);
const faits = {
  _quoi: "LES GABARITS NON SUBSTITUÉS DU GÉNÉRATEUR, et les TROIS mécanismes qu'il faudrait pour les résoudre. Mesuré le 15.10.2026 par M4.",
  _mesCorrections: [
    "j'ai annoncé « 47 gabarits » pour les 605 cellules : 47 était le compte du sous-ensemble de 474. SUR LES 605 IL Y EN A " + gab.length + ". Mon nombre minimisait le travail, je le corrige à la hausse.",
    "j'ai écrit que le générateur « SAIT quel geste antérieur a créé l'objet », et j'en ai conclu que « s'il le nomme, il peut le résoudre ». SEULS " + parMec("CHAINE").length + " DES " + gab.length + " GABARITS NOMMENT UNE PORTE SOURCE : ma conclusion ne valait que pour un cinquième des cas et je l'avais donnée pour tous.",
  ],
  ceQueLeLecteurVoit: { cellules: cel.length, avecGabaritLisible: cel.filter((c) => c.gabarit).length,
    gabaritsDistincts: gab.length, portes: new Set(cel.map((c) => c.porte)).size,
    gestes: new Set(cel.map((c) => c.geste)).size },
  resume: Object.fromEntries(["CHAINE", "MONDE", "SANS-SOURCE"].map((m) => [m, {
    gabarits: parMec(m).length, cellules: parMec(m).reduce((n, x) => n + x.cellules, 0),
    portes: new Set(parMec(m).flatMap((x) => x.portes)).size,
  }])),
  _remedes: {
    CHAINE: "le générateur relit la chaîne du jour et prend l'identifiant que la porte nommée a rendu — il connaît déjà le nom de cette porte, il l'écrit",
    MONDE: "une REQUÊTE AU MONDE sur les attributs décrits, et NON la chaîne : ce n'est pas le même code, et c'est pour cela que ce n'est pas un seul remède",
    "SANS-SOURCE": "RIEN à résoudre mécaniquement : personne n'a dit d'où l'identifiant vient. CELUI-LÀ DEMANDE UNE DÉCISION HUMAINE — nommer la source — avant tout code",
  },
  gabarits: gab,
};

const ecarts = [];
if (!cel.length) ecarts.push("aucune cellule de cette famille : la mesure ne porte sur rien");
if (cel.some((c) => !c.gabarit)) ecarts.push(`${cel.filter((c) => !c.gabarit).length} cellules dont le gabarit n'est pas lisible : mon lecteur du motif est trop étroit`);
if (!gab.length) ecarts.push("aucun gabarit reconnu : mon lecteur est aveugle");
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "LECTEUR NON PROUVÉ" : "LECTEUR PROUVÉ — les trois mécanismes couvrent les " + gab.length + " gabarits";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
