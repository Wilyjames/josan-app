// ============================================================
//  SMART · LOT J — L'ERFAHRUNG DANS LA BANDE.
//  (Concept version 2, §3 ligne Erfahrung, §5 et §9.1.)
//
//  « La bande sur la planification d'un chantier semblable […] : ce qui a mal
//  tourné la dernière fois remonte AU MOMENT DE LA PLANIFICATION. »
//
//  CE FICHIER NE LIT AUCUNE LEÇON. Il reçoit la liste déjà relue par
//  `lehrenFuer` (via le crochet de l'Erfahrung) et en tire AU PLUS DEUX
//  phrases pour l'écran affiché. Toute la règle « cette leçon s'applique-t-elle
//  ici ? » appartient à `lehrenFuer`, qui la tient avec ses trois sorties ;
//  la refaire ici donnerait un second avis sur la même question.
//
//  ============================================================
//  POURQUOI DEUX PHRASES AU PLUS, ET POURQUOI LES « UNKLAR » ENTRENT.
//
//  La bande porte au plus trois phrases en tout (`BEIFAHRER_MAX`). Une leçon
//  n'a pas à écraser le Kompass : elle rappelle, elle n'alerte pas. Deux est
//  donc un plafond, pas un objectif, et une leçon de plus se lit dans
//  « Verbunden » ou sur la carte de l'Erfahrung.
//
//  Les leçons `unklar` ENTRENT, après les `treffen`. La règle de `lehrenFuer`
//  est écrite chez elle et vaut ici : « la cacher serait le garde-fou qui
//  cache le manque ; la montrer comme valable serait un inconnu montré comme
//  un fait ». On la montre donc, mais DERRIÈRE celles qui s'appliquent
//  certainement, et son incertitude voyage dans `namen`.
//
//  ============================================================
//  LE TEXTE DE LA LEÇON EST ÉCRIT PAR UN HUMAIN : CE N'EST PAS UNE CLÉ.
//
//  `text` de la phrase est une clé allemande, nue et traduisible, comme toutes
//  celles de la bande. La leçon elle-même, elle, a été écrite par le Teamleiter
//  ou le QM dans leur langue : elle ne se traduit pas, et elle voyage dans
//  `namen`, à côté. Mettre la phrase de l'homme dans `text` la donnerait à
//  traduire — et aucune clé ne lui répondrait.
// ============================================================
import { clean } from "../format.js";
import { DIMENSION } from "./dimensionen.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Au plus deux phrases : une leçon rappelle, elle n'alerte pas. */
export const ERFAHRUNG_MAX = 2;

/** Le début du texte d'une leçon, pour la bande. Le texte entier se lit sur
 *  la carte de l'Erfahrung ; ici il doit tenir à côté d'une phrase. Coupé sur
 *  un ESPACE, jamais au milieu d'un mot, et l'ellipse dit qu'il continue. */
export function lektionKurz(s, max = 60) {
  const t = txt(s);
  if (t.length <= max) return t;
  const schnitt = t.slice(0, max);
  const leer = schnitt.lastIndexOf(" ");
  return `${(leer > max * 0.6 ? schnitt.slice(0, leer) : schnitt).trimEnd()}…`;
}

/** Les vues où une leçon a sa place : là où l'on PLANIFIE ou l'on prépare.
 *  Ailleurs, elle arriverait hors de son moment — « au moment de la
 *  planification » est la moitié de la promesse du §3. */
/** Les chantiers d'une leçon, en un mot : deux noms, puis le nombre des autres. */
export const lehreOrte = (l) => { const o = (Array.isArray(l.orte) ? l.orte : []).map(txt).filter(Boolean); return o.length ? `${o.slice(0, 2).join(", ")}${o.length > 2 ? ` und ${o.length - 2} weitere` : ""}` : txt(l.baustelle); };
export const ERFAHRUNG_VIEWS = Object.freeze(["plan", "projekte", "ln", "unterkunft", "material"]);

/**
 *  LES PHRASES D'ERFAHRUNG POUR UN ÉCRAN.
 *
 *  @param lektionen la liste rendue par le crochet : `undefined` tant que rien
 *                   n'est lu, `null` si le magasin s'est tu, un tableau sinon.
 *  @param view      la vue affichée.
 *  @param baustellen les chantiers de l'écran (ceux de la semaine affichée, ou
 *                   celui de l'Akte). Vide ou absent : on ne filtre pas sur le
 *                   chantier, et seules les leçons sans chantier entrent.
 *  @returns `{ gelesen, grund, saetze }` — trois états, comme partout.
 */
export function erfahrungSaetze(lektionen, { view = "", baustellen = null } = {}) {
  if (lektionen === undefined) return { gelesen: false, grund: "keine_quelle", saetze: [] };
  if (lektionen === null) return { gelesen: false, grund: "speicher_stumm", saetze: [] };
  if (!Array.isArray(lektionen)) return { gelesen: false, grund: "keine_quelle", saetze: [] };

  // Hors des écrans de planification, la bande ne porte pas de leçon. Ce n'est
  // PAS « il n'y en a pas » : la source est lue, et il n'y a simplement rien à
  // dire ICI.
  if (!ERFAHRUNG_VIEWS.includes(txt(view))) return { gelesen: true, grund: null, saetze: [] };

  const ziele = new Set((Array.isArray(baustellen) ? baustellen : [])
    .map((b) => txt(b).toLowerCase()).filter(Boolean));

  // Tous les chantiers de la leçon comptent (26.12) : hier le premier seul, et la bande du second se taisait.
  const orteVon = (l) => (Array.isArray(l.orte) && l.orte.length ? l.orte : [l.baustelle]).map(txt).filter(Boolean);
  const hierOrte = (l) => orteVon(l).filter((b) => ziele.has(b.toLowerCase()));
  // Une leçon qu'aucun chantier n'a fait apparaître n'est rattachée à rien : elle passe. Les autres : seulement avec un des leurs à l'écran.
  const passt = (l) => !orteVon(l).length || hierOrte(l).length > 0;
  // AU BON ENDROIT (26.12) : LN, Unterkunft et Material ne rappellent que leur propre domaine ; le Wochenplan dit d'abord les siennes. Hier l'ordre du catalogue passait devant : deux leçons LN cachaient celle du plan, au plan même.
  const v = txt(view), eigen = (l) => txt(l.bereich) === v || (Array.isArray(l.bereiche) && l.bereiche.includes(v)), NUR = ["ln", "unterkunft", "material"].includes(v);
  const dabei = (stand) => { const a = lektionen.filter((l) => l && l.stand === stand && passt(l) && (!NUR || !txt(l.bereich) || eigen(l))); return [...a.filter(eigen), ...a.filter((l) => !eigen(l))]; };

  // Les certaines d'abord, les incertaines ensuite : l'ordre EST l'information.
  const treffen = dabei("treffen"), unklar = dabei("unklar");
  const ortWort = (l) => lehreOrte({ ...l, orte: hierOrte(l) });

  const satz = (l) => ({
    id: txt(l.id),
    regel: null,                       // une leçon ne vient d'aucune règle de la file
    dimension: DIMENSION.ERFAHRUNG,
    dimensionBekannt: true,
    ic: "📚",
    schwere: "info",                   // une leçon rappelle, elle n'alerte pas
    // LES DEUX MÊMES CLÉS QUE LE VOLET « VERBUNDEN » (lot E), et pas deux
    // nouvelles : le même fait dit dans deux mots différents se lirait comme
    // deux faits. Elles sont déjà traduites dans les cinq langues.
    text: l.stand === "unklar" ? "Lektion vielleicht einschlägig" : "Lektion gilt hier",
    ursache: null,
    // La phrase de l'homme voyage ICI, jamais dans `text` : elle est écrite
    // dans sa langue et aucune clé ne lui répondrait.
    namen: [ortWort(l), txt(l.kunde), lektionKurz(l.text)].filter(Boolean),
    wochentag: null,
    anzahl: null,
    aktion: l.ziel && typeof l.ziel === "object"
      ? { view: txt(l.ziel.view) || null, anker: txt(l.ziel.anker) || null }
      : { view: null, anker: null },
    verantwortlichLabel: null,
    frist: null,
    abschluss: null,
    // CE QUI VIENT DE LA LEÇON ET DE NULLE PART AILLEURS, dans son propre
    // compartiment : `stand` de la bande appartient aux tâches du Kompass, et
    // un rapport qui lirait « treffen » à la place de « rot » se tromperait.
    // `fehlt` dit ce qui manque pour trancher, quand la leçon est incertaine.
    lektion: {
      stand: l.stand,
      fehlt: Array.isArray(l.fehlt) ? [...l.fehlt] : [],
      // Combien de pièces portent cette leçon. Zéro ne peut pas arriver : une
      // leçon sans source est refusée à l'écriture (`lehrePruefen`).
      belege: l.quelle && typeof l.quelle === "object"
        ? (l.quelle.verlaufIds || []).length + (l.quelle.dokumente || []).length
        : 0,
    },
  });

  return {
    gelesen: true, grund: null,
    saetze: [...treffen, ...unklar].slice(0, ERFAHRUNG_MAX).map(satz),
  };
}
