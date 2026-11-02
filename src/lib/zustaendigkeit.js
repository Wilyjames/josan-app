// ============================================================
//  G3 · LA MATRICE DES RESPONSABILITÉS (01.10.2026).
//  (Réforme R15 du concept DB, point M9 de la déclaration du 13.10.)
//
//  CE QUE LA MAISON SAIT DÉJÀ DIRE, ET CE QU'ELLE NE SAIT PAS.
//  `SCHREIB_BEREICHE` (roles.js, quarante-trois domaines) dit quel PROFIL
//  peut écrire quoi, se règle par la Geschäftsführung, garde l'Administrator
//  non retirable, et retombe sur la règle standard plutôt que sur « personne
//  ne peut écrire » quand une surcharge est illisible. Les portes refusent
//  hors matrice et écrivent la Verweigerung avec son motif. C'est la moitié
//  de la réponse à M9, et c'est la moitié mécanique.
//
//  Ce qu'elle ne sait pas : quelle PERSONNE décide, qui exécute, qui
//  contrôle et qui est informée, pour chaque processus du système qualité. Un
//  auditeur qui demande « qui répond du processus Abrechnung » n'obtient
//  aujourd'hui aucun nom. C'est l'autre moitié, et elle est humaine.
//
//  CE FICHIER NE RÉÉCRIT PAS LA MATRICE DES DROITS, IL LA LIT. Un second
//  tableau de droits aurait divergé du premier au premier correctif : c'est
//  ce que `KOORD_ROLLEN` a coûté à cette maison, et c'est la raison écrite
//  dans `entscheidungen.js`. Les domaines se citent donc par leur clé, et le
//  droit réel se demande à `schreibRollen`, jamais à une copie.
//
//  ET LA DIVERGENCE EST LE VRAI LIVRABLE. Une personne nommée responsable
//  d'un processus dont son profil n'a pas le droit d'écriture est le défaut
//  que cette matrice sert à voir : la responsabilité est écrite quelque part
//  et le pouvoir est ailleurs. L'app ne corrige rien d'elle-même, elle le
//  montre, et la Geschäftsführung tranche. Une case vide se LIT comme vide
//  et ne se devine pas ; un profil qu'on n'a pas pu résoudre rend
//  « nicht bewertet » et jamais « pas de divergence ».
// ============================================================
import { SCHREIB_BEREICHE, schreibRollen, istProfil } from "./roles.js";
import { ZUGRIFF_VERWEIGERT } from "./verlauf.js";
import { berlinTag } from "./dates.js";

/** Les neuf processus du système qualité, dans l'ordre de la réforme R11.
 *  La liste est FERMÉE : un processus inconnu n'aurait ni domaine ni preuve,
 *  et une matrice qui accepterait n'importe quel nom ne prouverait rien. */
export const PROZESSE = Object.freeze([
  "planung", "einweisung", "nachweis", "kontrolle", "freigabe",
  "abrechnung", "nichtkonformitaet", "audit", "managementbewertung",
]);

/** Le nom d'écran de chaque processus, en allemand, traduit à la lecture. */
export const PROZESS_TEXT = Object.freeze({
  planung: "Planung",
  einweisung: "Einweisung",
  nachweis: "Leistungsnachweis",
  kontrolle: "Baustellenkontrolle",
  freigabe: "Freigabe",
  abrechnung: "Abrechnung",
  nichtkonformitaet: "Nichtkonformität",
  audit: "Audit",
  managementbewertung: "Managementbewertung",
});

/** Les quatre rôles d'un processus. Décider, exécuter, contrôler et être
 *  informé ne sont PAS le même engagement : c'est pourquoi la matrice en
 *  tient quatre et non un seul « responsable ». */
export const ROLLEN = Object.freeze(["entscheidet", "fuehrtAus", "kontrolliert", "informiert"]);

export const ROLLEN_TEXT = Object.freeze({
  entscheidet: "Entscheidet",
  fuehrtAus: "Führt aus",
  kontrolliert: "Kontrolliert",
  informiert: "Wird informiert",
});

/** Les domaines de la matrice des droits qui PORTENT chaque processus. Ils
 *  sont cités par leur clé et jamais recopiés : si un domaine disparaît de
 *  `SCHREIB_BEREICHE`, le banc de ce fichier le dit au lieu de le taire.
 *
 *  Un processus sans domaine n'est pas une erreur : l'audit et la revue de
 *  direction n'ont aujourd'hui aucune porte dans l'app (point M8 de la
 *  déclaration, qui n'a pas de titulaire). Leur liste est donc vide, et c'est
 *  un fait de la maison, pas un oubli de cette table. */
export const PROZESS_BEREICHE = Object.freeze({
  planung: Object.freeze(["plan", "zeitbefund", "durchfuehrung"]),
  einweisung: Object.freeze(["plan"]),
  nachweis: Object.freeze(["ln", "ln_anforderung", "zeitbefund"]),
  kontrolle: Object.freeze(["akte", "dokumentation"]),
  freigabe: Object.freeze(["qm_freigabe", "einsatz_freigabe"]),
  abrechnung: Object.freeze(["abschluss", "lohn", "lohn_export", "nachtrag_entscheiden"]),
  nichtkonformitaet: Object.freeze(["notation", "verlauf"]),
  audit: Object.freeze([]),
  managementbewertung: Object.freeze([]),
});

/** Les refus de l'écriture de la matrice. Chacun dit ce qui manque. */
export const ZUST_REFUS = Object.freeze({
  unbekannter_prozess: "Diesen Prozess kennt die Matrix nicht.",
  unbekannte_rolle: "Diese Rolle kennt die Matrix nicht.",
  ohne_person: "Ohne Person: eine Zuständigkeit ohne Namen hält niemanden.",
  ohne_grund: "Ohne Grund: warum wird diese Zuständigkeit geändert?",
});

/** Ce qu'un écran écrit quand il ne sait pas, au lieu de conclure. */
export const ZUST_NICHT_BEWERTET = Object.freeze({
  ohne_profil: "Nicht bewertet: das Profil dieser Person wurde nicht gelesen.",
  ohne_verlauf: "Nicht bewertet: der Verlauf wurde nicht gelesen.",
});

const txt = (v) => String(v == null ? "" : v).trim();
const hat = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

export const istProzess = (p) => PROZESSE.includes(txt(p));
export const istRolle = (r) => ROLLEN.includes(txt(r));

/**
 *  LA MATRICE TELLE QU'ELLE EST, avec ses trous VISIBLES.
 *
 *  Rend les neuf processus, chacun avec ses quatre rôles, chaque rôle portant
 *  soit `{ personId, name }` soit `null`. `null` veut dire « personne n'est
 *  nommé », et ce n'est pas la même chose qu'une liste vide : l'écran écrit
 *  alors un manque, et non un tiret décoratif.
 */
export function zustaendigkeitLesen(roh) {
  const quelle = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  const out = {};
  for (const p of PROZESSE) {
    const eintrag = hat(quelle, p) && quelle[p] && typeof quelle[p] === "object" ? quelle[p] : {};
    const rollen = {};
    for (const r of ROLLEN) {
      const v = hat(eintrag, r) ? eintrag[r] : null;
      const id = txt(v && v.personId);
      const name = txt(v && v.name);
      rollen[r] = id || name ? Object.freeze({ personId: id, name }) : null;
    }
    out[p] = Object.freeze({ prozess: p, text: PROZESS_TEXT[p], rollen: Object.freeze(rollen),
      bereiche: PROZESS_BEREICHE[p] });
  }
  return Object.freeze(out);
}

/** Les trous de la matrice, nommés. Vide est une bonne nouvelle. */
export function zustaendigkeitLuecken(matrix) {
  const m = matrix && typeof matrix === "object" ? matrix : {};
  const out = [];
  for (const p of PROZESSE) {
    const e = hat(m, p) ? m[p] : null;
    for (const r of ROLLEN) {
      if (!e || !e.rollen || !e.rollen[r]) out.push(Object.freeze({ prozess: p, rolle: r }));
    }
  }
  return Object.freeze(out);
}

/**
 *  LE DROIT RÉEL D'UN PROCESSUS, demandé à la matrice des droits.
 *
 *  Rend `[{ bereich, label, profile }]`. `profile` vient de `schreibRollen`,
 *  donc la surcharge des Stammdaten est honorée et l'Administrator reste
 *  présent. Un domaine que la matrice ne connaît plus est rendu avec
 *  `label: null` au lieu d'être tu : une table qui perd un domaine en
 *  silence laisserait un processus sans porte sans que personne le voie.
 */
export function prozessRechte(prozess, overrides) {
  if (!istProzess(prozess)) return null;
  const bereiche = PROZESS_BEREICHE[txt(prozess)] || [];
  return Object.freeze(bereiche.map((b) => {
    const def = hat(SCHREIB_BEREICHE, b) ? SCHREIB_BEREICHE[b] : null;
    return Object.freeze({
      bereich: b,
      label: def ? def.label : null,
      profile: def ? Object.freeze(schreibRollen(b, overrides)) : Object.freeze([]),
    });
  }));
}

/**
 *  LA DIVERGENCE : LA RESPONSABILITÉ NOMMÉE CONTRE LE DROIT RÉEL.
 *
 *  `droleVon(personId)` rend le profil d'une personne, ou rien. Sans ce
 *  résolveur, ou quand il ne sait pas répondre, la ligne sort en
 *  « nicht bewertet » : un profil qu'on n'a pas lu ne prouve pas l'absence de
 *  divergence. C'est la même clause que partout ailleurs ce jour-là.
 *
 *  SEULS « entscheidet » ET « fuehrtAus » SONT JUGÉS, et c'est voulu. Contrôler
 *  demande de LIRE, pas d'écrire, et être informé n'en demande même pas tant :
 *  exiger un droit d'écriture de ces deux rôles inventerait une règle que ni
 *  la lettre ni le concept ne portent, et refuserait un contrôleur
 *  indépendant, qui est exactement ce qu'un système qualité veut.
 *
 *  UNE QUATRIÈME DISTINCTION RESTE À POSER, nommée ici plutôt que devinée plus
 *  tard (décision du 01.10 avec la fenêtre 1) : un contrôleur doit au moins
 *  pouvoir LIRE l'écran de ce qu'il contrôle, sinon il n'est pas indépendant,
 *  il est aveugle. Elle n'est pas écrite aujourd'hui, et pour une raison qui
 *  tient : il faudrait une table des vues par processus, donc une TROISIÈME
 *  table à côté de la matrice des droits et de la liste des vues par profil,
 *  exactement ce que ce fichier évite. Le jour où cette table existe, la règle
 *  est d'une ligne : le profil du contrôleur porte les vues du processus, et
 *  une vue manquante se dit au lieu de se taire.
 */
export function zustaendigkeitDivergenzen(matrix, { droleVon = null, overrides = null } = {}) {
  const m = matrix && typeof matrix === "object" ? matrix : {};
  const out = [];
  const geprueft = ["entscheidet", "fuehrtAus"];
  for (const p of PROZESSE) {
    const e = hat(m, p) ? m[p] : null;
    const rechte = prozessRechte(p, overrides) || [];
    // Un processus sans domaine n'a pas de droit à comparer : il n'y a pas de
    // divergence possible, et ce n'est pas une conformité non plus.
    if (!rechte.length) continue;
    for (const r of geprueft) {
      const slot = e && e.rollen ? e.rollen[r] : null;
      if (!slot) continue;                       // un trou est un trou, pas une divergence
      if (typeof droleVon !== "function") {
        out.push(Object.freeze({ prozess: p, rolle: r, personId: slot.personId, name: slot.name,
          stand: "nicht_bewertet", grund: ZUST_NICHT_BEWERTET.ohne_profil, bereiche: null }));
        continue;
      }
      const drole = txt(droleVon(slot.personId));
      if (!drole || !istProfil(drole)) {
        out.push(Object.freeze({ prozess: p, rolle: r, personId: slot.personId, name: slot.name,
          stand: "nicht_bewertet", grund: ZUST_NICHT_BEWERTET.ohne_profil, bereiche: null }));
        continue;
      }
      const ohne = rechte.filter((x) => !x.profile.includes(drole)).map((x) => x.bereich);
      if (ohne.length) {
        out.push(Object.freeze({ prozess: p, rolle: r, personId: slot.personId, name: slot.name,
          drole, stand: "divergenz", grund: null, bereiche: Object.freeze(ohne) }));
      }
    }
  }
  return Object.freeze(out);
}

/**
 *  LA SURVEILLANCE, qui est la seconde moitié de M9.
 *
 *  Compte les refus d'accès du Verlauf, par domaine et par profil, sur une
 *  période. `verlauf` non lu rend `gemessen: false` : zéro refus sur un
 *  journal qu'on n'a pas lu serait le plus rassurant et le plus faux des
 *  chiffres, et c'est précisément le chiffre qu'une revue de direction
 *  citerait.
 *
 *  Ce fichier ne construit PAS la revue de direction : il rend la lecture
 *  dont elle aura besoin.
 */
export function verweigerungenZaehlen(verlauf, { von = null, bis = null } = {}) {
  if (!Array.isArray(verlauf)) {
    return Object.freeze({ gemessen: false, grund: ZUST_NICHT_BEWERTET.ohne_verlauf,
      gesamt: null, jeBereich: null, jeProfil: null });
  }
  const a = txt(von);
  const b = txt(bis);
  const jeBereich = new Map();
  const jeProfil = new Map();
  let gesamt = 0;
  for (const e of verlauf) {
    if (!e || e.aktion !== ZUGRIFF_VERWEIGERT) continue;
    // DEFAUT S088-4 — DIX CARACTERES D UN HORODATAGE UTC NE SONT PAS UN JOUR
    // DE BERLIN. `txt(e.ts).slice(0, 10)` prenait la date UTC : un refus
    // d acces survenu entre 22:00 et 24:00 UTC le dernier jour d une periode
    // porte en realite le jour SUIVANT a Berlin, et se comptait donc dans la
    // mauvaise periode — un chiffre cite en revue de direction. Le jour de
    // Berlin se demande a `berlinTag` (Intl, jamais un decalage ecrit).
    const ts = berlinTag(txt(e.ts));
    // Et une entree SANS horodatage ne passe plus toutes les bornes : elle
    // n appartient a aucune periode, donc elle sort des qu une borne est
    // posee. La compter partout gonflait chaque periode du meme bruit.
    if ((a || b) && !ts) continue;
    if (a && ts < a) continue;
    if (b && ts > b) continue;
    gesamt += 1;
    const bereich = txt((e.details && e.details.porte) || e.ref) || "unbekannt";
    const profil = txt((e.details && e.details.rolle) || e.rolle) || "unbekannt";
    jeBereich.set(bereich, (jeBereich.get(bereich) || 0) + 1);
    jeProfil.set(profil, (jeProfil.get(profil) || 0) + 1);
  }
  const sortiert = (map) => Object.freeze([...map.entries()]
    .map(([schluessel, anzahl]) => Object.freeze({ schluessel, anzahl }))
    .sort((x, y) => y.anzahl - x.anzahl || x.schluessel.localeCompare(y.schluessel)));
  return Object.freeze({
    gemessen: true, grund: null, gesamt,
    jeBereich: sortiert(jeBereich), jeProfil: sortiert(jeProfil),
  });
}

/** Ce que cette matrice démontre, et ce qu'elle ne permet pas de conclure. */
export const ZUST_AUSSAGE = Object.freeze({
  belegt: Object.freeze([
    "Welche Person für jeden Prozess entscheidet, ausführt, kontrolliert und informiert wird, soweit sie benannt ist.",
    "Welche Türen des Systems jeden Prozess tragen, und welche Profile heute dort schreiben dürfen.",
    "Wo eine benannte Zuständigkeit und das tatsächliche Schreibrecht auseinanderfallen.",
    "Wie viele Zugriffe in einem Zeitraum verweigert wurden, je Tür und je Profil.",
  ]),
  nichtBelegt: Object.freeze([
    "Dass eine nicht benannte Zuständigkeit niemanden hat: sie ist nur nicht eingetragen.",
    "Dass ohne gelesenes Profil keine Divergenz besteht.",
    "Dass ein Prozess ohne Tür im System deswegen nicht stattfindet.",
  ]),
});
