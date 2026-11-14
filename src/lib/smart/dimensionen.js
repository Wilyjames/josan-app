// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LES SEPT DIMENSIONS, NOMMÉES UNE FOIS.
//  (Concept version 2, §2.5 et §3 ; clauses 381, 384 réponse 8, 385.)
//
//  LES ORDRES QUI PORTENT CETTE COUCHE, un par ligne pour la loi des preuves
//  (scripts/v10/loi/wortlaut-abdeckung.mjs cite « Wortlaut n ») :
//   · Wortlaut 380 : le Josan-Assistent et le concept SMART dans une nouvelle
//     dimension, Planungsassistent et Prüfassistent compris, l'assistant agit ;
//   · Wortlaut 381 : toutes les fonctions, tous les profils, le SMART visible,
//     les sept dimensions visibles, tout interconnecté ;
//   · Wortlaut 382 : le Planungsassistent et le Prüfassistent ont leur section ;
//   · Wortlaut 383 : un assistant adapté à chaque profil (un seul Josan) ;
//   · Wortlaut 384 : les onze réponses (Lage écran d'arrivée, groupe SMART,
//     sept mots traduits, aucun modèle, un seul Josan à seize postes) ;
//   · Wortlaut 385 : le concept s'exécute en entier, sans s'arrêter ;
//   · Wortlaut 386 : à la fin, commit et déploiement sur les deux mondes ;
//   · Wortlaut 387 : cette fenêtre coordonne toutes les autres ;
//   · Wortlaut 388 : Proprietaire dort, le travail continue jusqu'à la fin.
//
//  Proprietaire, clause 381 : « on ne ressent pas le smart dans l app..il est
//  tres tres cacher … meme les 7 dimensions je ne les vois pas dans l app
//  actuelle ». Les sept dimensions existaient dans `src/lib` sans qu'aucun
//  écran ne les NOMME. Ce fichier est la table des sept mots : chaque phrase
//  de Josan, chaque ligne du Kompass, chaque compte de la Lage porte le nom
//  de la dimension qui l'a produite, et c'est par ce nom que l'usager
//  apprend qu'une couche pense avec lui.
//
//  LES MOTS SE TRADUISENT (réponse 8 du §15 : « ca doit etre traduit dans
//  toutes les langues »). Les clés ci-dessous sont allemandes ; `tt()` les
//  rend dans la langue de la personne, et le banc des six langues les tient.
//
//  UNE RÈGLE DE LA FILE A UNE DIMENSION, ET UNE SEULE. La file unique
//  (`lib/entscheidungen.js`) porte vingt-neuf règles ; toutes nourrissent le
//  Kompass (dimension 5) par construction. Celles qui regardent une DATE
//  FUTURE (une pièce qui expire avant une Schicht, une Pflicht non couverte
//  avant un Einsatz) sont la Vorschau ; celles qui portent la conformité
//  (non-conformités, documents, rapport critique) sont le Radar ; celle que
//  la chaîne de remplacement produit est la Kette. Le reste est le Kompass.
//  Une règle inconnue tombe sur le Kompass et le DIT (`bekannt: false`) :
//  un mot inventé pour une règle neuve serait pire qu'un mot générique.
// ============================================================

export const DIMENSION = Object.freeze({
  ZWILLING: "zwilling",
  VORSCHAU: "vorschau",
  ASSISTENT: "assistent",
  ERFAHRUNG: "erfahrung",
  KOMPASS: "kompass",
  KETTE: "kette",
  RADAR: "radar",
});

/** Les sept, dans l'ordre du concept (§3). `wort` et `satz` sont des clés
 *  de traduction ; `ic` est le signe que la bande et la Lage posent. */
export const DIMENSIONEN = Object.freeze([
  { id: DIMENSION.ZWILLING, wort: "Zwilling", ic: "🪞",
    satz: "Das lebende Modell des Betriebs: was wäre, wenn — bevor etwas geschrieben wird." },
  { id: DIMENSION.VORSCHAU, wort: "Vorschau", ic: "🔭",
    satz: "Was in den nächsten Tagen fehlen wird, bevor es fehlt." },
  { id: DIMENSION.ASSISTENT, wort: "Assistent", ic: "💬",
    satz: "Josan versteht deine Frage, antwortet aus den Fakten und führt Aufträge aus — nach deinem Ja." },
  { id: DIMENSION.ERFAHRUNG, wort: "Erfahrung", ic: "📚",
    satz: "Was beim letzten Mal schiefging, kommt bei der Planung wieder hoch." },
  { id: DIMENSION.KOMPASS, wort: "Kompass", ic: "🧭",
    satz: "Der Teil der Arbeit, den dein Profil lösen kann — mit Verantwortlichem, Frist und Abschlussbedingung." },
  { id: DIMENSION.KETTE, wort: "Kette", ic: "⛓️",
    satz: "Ein Ja löst die ganze Folge aus: Ersatz, Information, Dokumente, Unterkunft, Fahrt." },
  { id: DIMENSION.RADAR, wort: "Radar", ic: "🛡️",
    satz: "Was ein Prüfer morgen finden würde — und ob eine Maßnahme wirklich gewirkt hat." },
]);

export const DIMENSION_IDS = Object.freeze(DIMENSIONEN.map((d) => d.id));

const INDEX = new Map(DIMENSIONEN.map((d) => [d.id, d]));

/** La fiche d'une dimension, ou `null` pour un identifiant inconnu. */
export const dimension = (id) => INDEX.get(String(id == null ? "" : id)) || null;

/** Le mot (clé de traduction) d'une dimension ; le Kompass pour l'inconnu. */
export function dimensionWort(id) {
  const d = dimension(id) || INDEX.get(DIMENSION.KOMPASS);
  return d.wort;
}

/**
 *  LA DIMENSION DE CHAQUE RÈGLE DE LA FILE UNIQUE.
 *  Une règle absente d'ici est du Kompass : c'est la lecture par défaut et
 *  elle est vraie (toute règle de la file est une tâche du Kompass). Les
 *  entrées ci-dessous sont les règles dont la dimension est PLUS précise.
 */
export const REGEL_DIMENSION = Object.freeze({
  // Une date future : la pièce expire AVANT une Schicht planifiée, la
  // Pflicht n'est pas couverte AVANT l'Einsatz (`lib/vorschauAblauf.js`).
  nachweis_laeuft_ab: DIMENSION.VORSCHAU,
  pflicht_vor_einsatz: DIMENSION.VORSCHAU,
  // 07.10.2026 · lot J, partie 1 (fenêtre Reprise, origin/smart-vorschau) : la
  // Vorschau étendue au Fuhrpark, au Material et au Lohn (`lib/vorschau/*`).
  fahrzeug_tuev_laeuft_ab: DIMENSION.VORSCHAU,
  fuehrerschein_laeuft_ab: DIMENSION.VORSCHAU,
  material_rueckgabe_ueberfaellig: DIMENSION.VORSCHAU,
  monat_nicht_abschliessbar: DIMENSION.VORSCHAU,
  // La conformité : non-conformités, documents, rapport critique
  // (`lib/audit/*`, le Compliance-Radar du concept v1 §7).
  nk_wirksamkeit_offen: DIMENSION.RADAR,
  nk_frist_ueberschritten: DIMENSION.RADAR,
  dokument_auffaelligkeit: DIMENSION.RADAR,
  bericht_kritisch: DIMENSION.RADAR,
  // Produite par la chaîne de remplacement (concept v1 §6, SMART v1 §5).
  fahrt_nach_planaenderung: DIMENSION.KETTE,
});

/** La dimension d'une règle : `{ id, bekannt }`. `bekannt: false` quand la
 *  règle n'est pas nommée ici et tombe sur le Kompass par défaut. */
export function dimensionVonRegel(regel) {
  const r = String(regel == null ? "" : regel).trim(); if (Object.prototype.hasOwnProperty.call(SCHALTER_REGEL_DIMENSION, r)) return { id: SCHALTER_REGEL_DIMENSION[r], bekannt: true };   // SMART CH7
  if (Object.prototype.hasOwnProperty.call(REGEL_DIMENSION, r)) {
    return { id: REGEL_DIMENSION[r], bekannt: true };
  }
  return { id: DIMENSION.KOMPASS, bekannt: r !== "" };
}

/**
 *  L'ÉCRAN QUI PORTE UNE DIMENSION, pour un profil : le premier écran de la
 *  liste que son menu contient. `null` quand aucun : la Lage l'écrit alors
 *  sans lien, et ne l'invente pas.
 *  @param {string[]} erlaubt  les vues du profil (`ansichtenVon`)
 */
export const DIMENSION_ZIELE = Object.freeze({
  [DIMENSION.ZWILLING]: ["projekte", "plan"],
  [DIMENSION.VORSCHAU]: ["dokumente", "plan"],
  [DIMENSION.ASSISTENT]: ["assistent"],
  [DIMENSION.ERFAHRUNG]: ["projekte", "postfach"],
  [DIMENSION.KOMPASS]: ["lage", "entscheidungen", "koord"],
  [DIMENSION.KETTE]: ["abwesenheiten", "projekte", "plan"],
  [DIMENSION.RADAR]: ["qmcockpit", "abweichungen", "entscheidungen"],
});

export function dimensionZiel(id, erlaubt) {
  const liste = DIMENSION_ZIELE[String(id == null ? "" : id)] || [];
  const ok = new Set(Array.isArray(erlaubt) ? erlaubt : []);
  for (const v of liste) if (ok.has(v)) return v;
  return null;
}

/** SMART CH7 · 12.11.2026 — la dimension des règles portées par un
 *  interrupteur (`SCHALTER_REGELN`, entscheidungen.js), hors de la table
 *  REGEL_DIMENSION qui ne nomme que les règles de la maison. */
export const SCHALTER_REGEL_DIMENSION = Object.freeze({
  kette_schritt_wartet: DIMENSION.KETTE, nk_bewertung_offen: DIMENSION.RADAR,   // P84 (T41) · QCM E4 : règle à interrupteur qm:nk_bewertung_offen
});
