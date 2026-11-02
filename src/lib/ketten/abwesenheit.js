// ============================================================
//  S3 · 01.10.2026 — LA CHAÎNE « ERSATZ VORBEREITEN », SES SIX ÉTAPES ET SES
//  QUATRE GARDE-FOUS. PURE : aucun magasin, aucune porte, aucun React.
//  (Concept concret v1, §6 — Wortlaut 268 et 274 ; entreprise vivante v1, §10.)
//
//  LES SIX ÉTAPES SONT CELLES DU TABLEAU DU §6, DANS SON ORDRE ET AVEC SES
//  MOTS. Chacune nomme la porte EXISTANTE par laquelle elle passe : ce fichier
//  ne refait aucun jugement de la maison — ni la planifiabilité
//  (`planungsAssistent.js`), ni le chevauchement d'une absence
//  (`abwesenheitTor`), ni le gel d'un contenu signé (`inhaltGesperrt`), ni le
//  droit d'envoyer (domaine « dokument-senden », Wortlaut 251/252).
//
//  ────────────────────────────────────────────────────────────────────
//  LES QUATRE GARDE-FOUS DU §6, ÉCRITS ICI PARCE QU'ILS SONT DES RÈGLES ET
//  NON DES EFFETS. Chacun a son banc, et chacun a son témoin positif.
//
//   ① « La confirmation de Karim ne passe pas à Adel. »
//      `bestaetigungNachErsatz` : l'état de confirmation du REMPLAÇANT sur
//      cette Schicht est `offen`, quoi que porte celui de l'absent. Le magasin
//      des confirmations est indexé `tag|nom` — la règle est donc déjà vraie
//      par construction, et c'est précisément pour ça qu'elle doit être
//      MESURÉE : une règle vraie par accident cesse de l'être au premier
//      remaniement de clé, en silence.
//
//   ② « Les signatures existantes ne sont pas récupérées sur un document
//      modifié. » `dokumentNachErsatz` ne juge pas lui-même : il DEMANDE à
//      `inhaltGesperrt` (lib/dokument/objekt.js, passé en argument) et rend
//      « nouvelle version » quand le contenu est gelé. Une seconde règle
//      écrite ici serait une seconde vérité.
//
//   ③ « L'absence ne provoque pas une suppression automatique de droits de
//      paie. » `lohnFolgeDerAbwesenheit` rend TOUJOURS `{ aenderung: false }`
//      avec son motif. La chaîne n'a aucun chemin vers un domaine de paie, et
//      le banc le mesure sur les six étapes : aucun `bereich` de paie
//      (`lohn`, `lohn_abzuege`, `lohn_export`, `buero`) n'y figure.
//
//   ④ « Un remplaçant inscrit au plan mais encore non confirmé reste visible
//      comme tel. » `ersatzSichtbarkeit` rend `im_plan_unbestaetigt` tant que
//      la confirmation n'est pas reçue — et `nicht_bewertet` quand la source
//      des confirmations n'a pas été lue, jamais `bestaetigt` par défaut.
//
//  ────────────────────────────────────────────────────────────────────
//  LE PIÈGE DE LA DISPONIBILITÉ (mesuré le 01.10) : AUCUN REMPLAÇANT N'EST
//  ANNONCÉ « DISPONIBLE » SANS QUE LA SOURCE DE CETTE DISPONIBILITÉ SOIT LUE.
//  `kandidatLage` transporte `quelle` — d'où on le sait — et rend
//  `nicht_bewertet` quand `gelesen` est faux. Un écran qui montre autre chose
//  que la vérité du magasin accuse quelqu'un à tort : si l'app dit qu'un homme
//  est indisponible, elle dit d'où elle le sait.
// ============================================================
import { ketteDefinition } from "./kette.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le code de la chaîne. Il entre dans l'identifiant de chaque dossier. */
export const KETTE_ABWESENHEIT = "abwesenheit";

/** Les domaines de PAIE, nommés, pour que le garde-fou ③ puisse être mesuré
 *  au lieu d'être affirmé. Ce sont les clés de `SCHREIB_BEREICHE` (roles.js)
 *  qui touchent l'argent d'une personne. */
export const LOHN_BEREICHE = Object.freeze(["lohn", "lohn_abzuege", "lohn_export", "buero"]);

/** Les six conditions OBSERVABLES que le dossier attend. Elles ne sont pas
 *  des gestes : « Accepter une proposition, envoyer une demande et résoudre
 *  un manque sont trois événements différents » (§10). */
export const BEDINGUNG = Object.freeze({
  bestaetigung_erhalten: "bestaetigung_erhalten",
  unterkunft_geprueft: "unterkunft_geprueft",
  // S066-5 (BUGS-947), releve et REFUSE : `fahrt_geprueft` n est le
  //  `bedingungCode` d AUCUNE etape, et c est juste. L etape 5 pose DEUX taches
  //  (`unterkunft_fahrt` : le lit chez l Unterkunft, la place en voiture chez la
  //  Fahrgemeinschaft) et `fertig("unterkunft_fahrt")` n est vrai que quand
  //  TOUTES les taches de l etape le sont — la reponse du co-responsable est
  //  donc bien attendue, sous ce code-ci. Lui donner une condition propre, sans
  //  rien qui l observe dans `beobachtet`, ferait rendre « ungelesen » pour
  //  toujours a `dossierAbschluss` : le dossier ne se fermerait JAMAIS.
  //  Le nom reste parce qu il nomme un fait du concept (SMART v1 §5/§6).
  fahrt_geprueft: "fahrt_geprueft",
  kunde_entschieden: "kunde_entschieden",
});

// ------------------------------------------------------------
//  LA DÉFINITION — six étapes, dans l'ordre du tableau du §6.
// ------------------------------------------------------------
export const ABWESENHEIT_KETTE = ketteDefinition({
  code: KETTE_ABWESENHEIT,
  label: "kette.abwesenheit.titel",
  schritte: [
    {
      nr: 1, code: "plan_ersetzen",
      label: "kette.schritt.plan_ersetzen",
      wirkung: "kette.wirkung.plan_ersetzen",
      // La porte du plan : elle FUSIONNE avant d'écrire (W2, clause 241 ②) et
      // elle refuse une page périmée (n°428). La chaîne ne réécrit pas le
      // plan elle-même — elle lui passe la semaine et attend son compte rendu.
      tor: "planungRepository.writeWeekZusammengefuehrt",
      bereich: "plan",
      // Le plan se réécrit : c'est la seule étape des six qui s'annule par le
      // même geste qui l'a posée.
      umkehrbar: true,
      // C'est l'étape que le bouton unique nomme — et, tant que le §16 n'est
      // pas tranché, la SEULE qu'il autorise.
      kern: true,
      vorbedingungen: ["abwesenheit_belegt", "ersatz_planbar", "plan_basis_frisch"],
      bedingungCode: null,
    },
    {
      nr: 2, code: "bestaetigung_anfordern",
      label: "kette.schritt.bestaetigung_anfordern",
      wirkung: "kette.wirkung.bestaetigung_anfordern",
      // On DEMANDE la confirmation ; on ne la donne pas. La réponse passe par
      // `bestaetigungRepository.antwort`, chez l'homme, et c'est elle qui
      // satisfait la condition annoncée.
      tor: "notificationsRepository.sende",
      bereich: "meldungen",
      // La DEMANDE se retire (la cloche a son `zurueckziehen`). La RÉPONSE,
      // elle, n'est pas effaçable — mais la réponse n'est pas cette étape.
      umkehrbar: true,
      vorbedingungen: ["plan_geschrieben"],
      // Le dossier attend un FAIT observé : la confirmation reçue.
      bedingungCode: BEDINGUNG.bestaetigung_erhalten,
    },
    {
      nr: 3, code: "informationen",
      label: "kette.schritt.informationen",
      wirkung: "kette.wirkung.informationen",
      tor: "notificationsRepository.sendeAlle",
      bereich: "meldungen",
      umkehrbar: false,
      grundOhneUmkehr: "kette.unumkehrbar.nachricht",
      vorbedingungen: ["plan_geschrieben"],
      bedingungCode: null,
    },
    {
      nr: 4, code: "dokumente_pruefen",
      label: "kette.schritt.dokumente_pruefen",
      wirkung: "kette.wirkung.dokumente_pruefen",
      // `nachfuehren` fait une VERSION NEUVE quand le contenu est gelé — et
      // c'est exactement le garde-fou ② : les signatures existantes ne sont
      // pas récupérées sur un document modifié.
      tor: "dokumentAblage.nachfuehren",
      bereich: "dateien",
      umkehrbar: false,
      grundOhneUmkehr: "kette.unumkehrbar.version",
      vorbedingungen: ["plan_geschrieben"],
      bedingungCode: null,
    },
    {
      nr: 5, code: "unterkunft_fahrt",
      label: "kette.schritt.unterkunft_fahrt",
      wirkung: "kette.wirkung.unterkunft_fahrt",
      // §6 : « Traitement par les responsables compétents ». La chaîne ne
      // touche ni un logement ni une place de voiture : elle pose la question
      // chez qui en répond, avec son contexte.
      tor: "todoRepository.todoSpeichern",
      // La porte que les responsables pousseront avec LEUR droit : la chaîne
      // n'attribue aucun lit et ne déplace aucune place de voiture.
      zielTor: "unterkunftRepository.zuordnen / fahrgemeinschaft",
      bereich: "koordination",
      // Une tâche posée se retire (`todoLoeschen` avec son motif) : l'étape
      // est réversible, et son effet n'engage personne d'autre.
      umkehrbar: true,
      zugewiesen: true,
      traeger: "unterkunft",
      // 02.10.2026 · SMART v1 §5 et §6 : la place en voiture a SON responsable.
      mitTraeger: ["fahrgemeinschaft"],
      vorbedingungen: ["plan_geschrieben"],
      bedingungCode: BEDINGUNG.unterkunft_geprueft,
    },
    {
      nr: 6, code: "kundeninformation",
      label: "kette.schritt.kundeninformation",
      wirkung: "kette.wirkung.kundeninformation",
      // §6 : « Validation du profil habilité ». LA CHAÎNE N'ENVOIE RIEN AU
      // CLIENT. Elle pose la question chez le profil habilité, qui franchira
      // `dokumentAblage.versenden` avec SON droit — le domaine de l'envoi
      // (Wortlaut 251/252), pas celui des fichiers. Confondre les deux ferait
      // partir une information client parce qu'un Einsatzleiter a cliqué sur
      // un bouton de planification.
      tor: "todoRepository.todoSpeichern",
      zielTor: "dokumentAblage.versenden",
      zielUnumkehrbar: "kette.unumkehrbar.kunde",
      bereich: "dokument-senden",
      // La TÂCHE se retire ; l'ENVOI, non. L'étape que la chaîne exécute est
      // la tâche, donc elle est réversible — et son `zielTor` porte le geste
      // qui ne l'est pas, pour que la prévisualisation le dise quand même.
      umkehrbar: true,
      zugewiesen: true,
      traeger: "teamleiter",
      vorbedingungen: ["kundenregel_geprueft", "plan_geschrieben"],
      bedingungCode: BEDINGUNG.kunde_entschieden,
    },
  ],
});

// ------------------------------------------------------------
//  GARDE-FOU ① — LA CONFIRMATION DE L'ABSENT NE PASSE PAS AU REMPLAÇANT.
// ------------------------------------------------------------
/**
 * L'état de confirmation du remplaçant sur cette Schicht, APRÈS le
 * remplacement.
 *
 * `confStand(name)` vient de l'appelant : il lit le magasin des confirmations
 * (`bestaetigungRepository.list`), dont la clé est `tag|nom`. Rend
 * `"bestaetigt" | "abgelehnt" | "pendeln" | "offen"`, ou `null` pour « non lu ».
 *
 * → { ersatz, stand, uebernommen: false, quelle }
 *   `stand` vaut `nicht_bewertet` quand la source n'a pas répondu : jamais
 *   `offen` par défaut, et jamais `bestaetigt`.
 */
export function bestaetigungNachErsatz({ abwesender = "", ersatz = "", confStand = null } = {}) {
  const lies = (n) => (typeof confStand === "function" ? confStand(n) : null);
  const beim = lies(ersatz);
  const vorher = lies(abwesender);
  return {
    ersatz: txt(ersatz),
    abwesender: txt(abwesender),
    // LA RÈGLE : ce que l'absent avait confirmé N'ENTRE PAS dans le compte du
    // remplaçant, quelle qu'en soit la valeur. On la rend explicitement, pour
    // qu'un banc puisse l'affirmer au lieu de la supposer.
    uebernommen: false,
    standDesAbwesenden: vorher == null ? "nicht_bewertet" : txt(vorher),
    stand: beim == null ? "nicht_bewertet" : (txt(beim) || "offen"),
    quelle: "bestaetigung",
  };
}

// ------------------------------------------------------------
//  GARDE-FOU ② — LES SIGNATURES NE SUIVENT PAS UN CONTENU MODIFIÉ.
// ------------------------------------------------------------
/**
 * Ce qu'il faut faire des documents de la Schicht quand la personne change.
 *
 * `gesperrt(dok)` vient de l'appelant, et c'est `inhaltGesperrt`
 * (lib/dokument/objekt.js) : la maison a UNE règle pour le gel d'un contenu
 * signé, et ce fichier ne lui en ajoute pas une seconde.
 *
 * → { neueVersion: [ids], unberuehrt: [ids], unterschriftenUebernommen: false,
 *     nichtGelesen } — `nichtGelesen` vrai quand la liste des documents est
 *   `null` : une source non lue ne produit pas « aucun document » (n°450).
 */
export function dokumentNachErsatz({ dokumente = null, gesperrt = null } = {}) {
  if (dokumente == null) {
    return { neueVersion: [], unberuehrt: [], unterschriftenUebernommen: false, nichtGelesen: true };
  }
  const liste = Array.isArray(dokumente) ? dokumente.filter(Boolean) : [];
  const neueVersion = [], unberuehrt = [];
  for (const d of liste) {
    const id = txt(d && d.id);
    if (!id) continue;
    const gs = typeof gesperrt === "function" ? !!gesperrt(d) : false;
    (gs ? neueVersion : unberuehrt).push(id);
  }
  return {
    neueVersion, unberuehrt,
    // La phrase du §6, rendue comme un FAIT mesurable : jamais vrai.
    unterschriftenUebernommen: false,
    nichtGelesen: false,
  };
}

// ------------------------------------------------------------
//  GARDE-FOU ③ — L'ABSENCE NE TOUCHE AUCUN DROIT DE PAIE.
// ------------------------------------------------------------
/**
 * La conséquence de l'absence sur la paie, selon cette chaîne : AUCUNE, et
 * elle dit pourquoi. Le motif n'est pas décoratif — « un refus exige son
 * motif » (règle de la maison du 09.08), et un écran qui montre « rien ne
 * change » sans dire pourquoi laisse croire à un oubli.
 */
export function lohnFolgeDerAbwesenheit() {
  return Object.freeze({
    aenderung: false,
    bereiche: [],
    grund: "kette.lohn.unberuehrt",
  });
}

/** Les domaines de paie que cette chaîne touche — la liste est VIDE, et le
 *  banc la croise contre les six étapes au lieu de croire ce commentaire. */
export function ketteBeruehrtLohn(def = ABWESENHEIT_KETTE) {
  const tr = new Set(LOHN_BEREICHE);
  return (def && def.schritte ? def.schritte : []).filter((s) => tr.has(s.bereich)).map((s) => s.code);
}

// ------------------------------------------------------------
//  GARDE-FOU ④ — LE REMPLAÇANT NON CONFIRMÉ RESTE VISIBLE COMME TEL.
// ------------------------------------------------------------
/**
 * Comment l'écran doit montrer le remplaçant.
 *
 * → { code, quelle } où `code` vaut :
 *   · `nicht_bewertet`  — la source des confirmations n'a pas été lue ;
 *   · `nicht_im_plan`   — le plan ne le porte pas (donc rien à montrer) ;
 *   · `im_plan_unbestaetigt` — inscrit, pas encore confirmé (le cas du §6) ;
 *   · `im_plan_abgelehnt`    — inscrit, et il a refusé ;
 *   · `bestaetigt`      — inscrit et confirmé.
 *
 * Aucune phrase : un code et sa source (piège ① et piège ③).
 */
export function ersatzSichtbarkeit({ imPlan = null, bestaetigungsStand = null } = {}) {
  if (imPlan === null) return { code: "nicht_bewertet", quelle: "plan" };
  if (imPlan === false) return { code: "nicht_im_plan", quelle: "plan" };
  const st = bestaetigungsStand == null ? null : txt(bestaetigungsStand);
  if (st === null || st === "nicht_bewertet") return { code: "nicht_bewertet", quelle: "bestaetigung" };
  if (st === "bestaetigt") return { code: "bestaetigt", quelle: "bestaetigung" };
  if (st === "abgelehnt") return { code: "im_plan_abgelehnt", quelle: "bestaetigung" };
  return { code: "im_plan_unbestaetigt", quelle: "bestaetigung" };
}

// ------------------------------------------------------------
//  LA DISPONIBILITÉ D'UN CANDIDAT — ET D'OÙ ON LE SAIT.
// ------------------------------------------------------------
/** Les quatre états de disponibilité. `nicht_bewertet` est le DÉFAUT : il
 *  n'existe aucun chemin qui rende `frei` sans lecture. */
export const VERFUEGBARKEIT = Object.freeze(["frei", "nicht_verfuegbar", "will_arbeiten", "nicht_bewertet"]);

/**
 * La lage d'UN candidat, telle que l'écran peut l'afficher sans accuser
 * personne à tort.
 *
 * `gelesen` : la source des déclarations de disponibilité a-t-elle répondu ?
 *   `false` ⇒ `verfuegbarkeit: "nicht_bewertet"` et `quelle: null`. Jamais
 *   « libre », jamais « non disponible ».
 * `erklaerung` : le « Warum » que le Planungsassistent a déjà calculé
 *   (`kandidatenBefund` : `gesperrt.personen[].gruende`, `nachgereiht`) — il
 *   est TRANSPORTÉ, jamais recalculé ici.
 *
 * → { name, maId, verfuegbarkeit, quelle, nachgereiht, gruende, rang }
 */
export function kandidatLage({
  name = "", maId = "", erklaerung = null, gelesen = false,
  meldung = null, nachgereiht = false, rang = null,
} = {}) {
  const nm = txt(name);
  if (!gelesen) {
    return {
      name: nm, maId: txt(maId),
      verfuegbarkeit: "nicht_bewertet", quelle: null,
      nachgereiht: !!nachgereiht,
      gruende: Array.isArray(erklaerung) ? erklaerung : [],
      rang: Number.isFinite(Number(rang)) ? Number(rang) : null,
    };
  }
  const m = txt(meldung);
  const v = m === "plus" ? "will_arbeiten" : m === "nein" ? "nicht_verfuegbar" : "frei";
  return {
    name: nm, maId: txt(maId),
    verfuegbarkeit: v,
    // D'OÙ ON LE SAIT. Le magasin des déclarations du Mitarbeiter, nommé.
    quelle: "verfuegbarkeit",
    nachgereiht: !!nachgereiht,
    gruende: Array.isArray(erklaerung) ? erklaerung : [],
    rang: Number.isFinite(Number(rang)) ? Number(rang) : null,
  };
}

/**
 * La liste des candidats, à partir de ce que `kandidatenBefund` a déjà
 * calculé. Ce fichier ne juge AUCUNE planifiabilité : il met en forme.
 *
 * `befund` à `null` ⇒ `{ kandidaten: null, gelesen: false }` — et `null`
 * n'est pas `[]` : l'écran doit pouvoir écrire « non évalué » au lieu de
 * « personne ».
 */
export function kandidatenLage(befund, { verfuegbarGelesen = false, meldung = null } = {}) {
  if (befund == null) return { kandidaten: null, gelesen: false, gesperrt: null, nachgereiht: null };
  const nach = new Set(((befund.nachgereiht && befund.nachgereiht.namen) || []).map(txt));
  const lies = (n) => (typeof meldung === "function" ? meldung(n) : null);
  const kandidaten = (Array.isArray(befund.kandidaten) ? befund.kandidaten : []).map((n, i) => kandidatLage({
    name: n, gelesen: !!verfuegbarGelesen, meldung: lies(n),
    nachgereiht: nach.has(txt(n)), rang: i + 1,
  }));
  return {
    kandidaten, gelesen: true,
    // Ce que la porte a écarté, TRANSPORTÉ avec ses motifs : « niemand frei »
    // ne doit jamais être indiscernable de « il n'y a personne » (n°325).
    gesperrt: befund.gesperrt || null,
    nachgereiht: befund.nachgereiht || null,
  };
}
