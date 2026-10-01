// ============================================================
//  LOT J · 02.10.2026 — LES PROCÉDURES PAS À PAS DU JOSAN-ASSISTENT.
//  (Concept version 4, §5.2 et §6.5 : « mener la clôture pas à pas » ;
//   lots, lettre J. Ordre de la fenêtre intégratrice, clause 340.)
//
//  CE QUE CE FICHIER EST, ET CE QU'IL N'EST PAS.
//
//  Une procédure est une DONNÉE : une liste d'étapes, chacune avec le FAIT
//  qu'elle attend et la PORTE qui l'accomplit. Ce fichier ne contient donc
//  aucune procédure en code — pas de `if (prozedur === "lohn")`. Ajouter une
//  quatrième procédure, c'est ajouter un objet à `PROZEDUREN`, et rien
//  d'autre. La maison a déjà mesuré ce que coûte une règle écrite deux fois.
//
//  IL NE LIT RIEN LUI-MÊME. Comme `geste.js`, il n'importe aucun magasin,
//  aucun repository. L'hôte lui remet les faits déjà lus, sous les clés que
//  les étapes nomment (`braucht`), et les portes de la maison. Un fichier de
//  logique pure se rejoue au banc ; un fichier qui lit un magasin ne se
//  rejoue pas.
//
//  LES TROIS ÉTATS, ET C'EST LA RÈGLE QUI COMPTE LE PLUS ICI.
//   · `erledigt`       — le fait a été lu, et il est vrai.
//   · `offen`          — le fait a été lu, et il est faux.
//   · `nicht_geprueft` — le fait N'A PAS ÉTÉ LU. L'étape NOMME alors la
//                        source qui manque.
//  Une étape non lue ne se dit JAMAIS « erledigt », et jamais « offen » non
//  plus : dire « il reste à faire » d'une chose qu'on n'a pas regardée est
//  un mensonge de même nature que dire « c'est fait ». La doctrine de la
//  maison vaut ici mot pour mot : une source absente et un zéro disent deux
//  choses différentes.
//
//  ET L'ÉTAPE COURANTE SE CHOISIT AVEC PRUDENCE. `aktuell` est la première
//  étape qui n'est pas `erledigt`. Si cette étape est `nicht_geprueft`,
//  l'assistant ne dit pas « fais ceci » : il dit d'abord ce qu'il n'a pas pu
//  lire. Mener quelqu'un vers une étape dont on ignore l'état, c'est le
//  faire travailler pour rien.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

/** Les trois états d'une étape. Il n'y en a pas de quatrième. */
export const SCHRITT_STAND = Object.freeze({
  ERLEDIGT: "erledigt",
  OFFEN: "offen",
  NICHT_GEPRUEFT: "nicht_geprueft",
});

/**
 *  LES PROCÉDURES DE LA MAISON.
 *
 *  Chaque étape porte :
 *   · `id`      — son nom court, stable, qui sert au banc et à la trace ;
 *   · `titel`   — la phrase allemande que l'écran traduit ;
 *   · `braucht` — la CLÉ du fait que l'hôte doit avoir lu. C'est le contrat
 *                 entre ce fichier et l'écran : la clé ne se devine pas, elle
 *                 se déclare ici et se branche là-bas ;
 *   · `quelle`  — d'où ce fait vient, en clair, pour que « nicht geprüft »
 *                 puisse NOMMER ce qui manque au lieu de se taire ;
 *   · `tuer`    — la porte qui accomplit l'étape, dans le vocabulaire de
 *                 `geste.js` (`navigation` vers un écran). Une étape sans
 *                 porte se constate et ne s'exécute pas.
 */
export const PROZEDUREN = Object.freeze([
  Object.freeze({
    id: "lohn_monatsabschluss",
    titel: "Monatsabschluss der Lohnbuchhaltung",
    fuer: "lohnbuchhaltung",
    schritte: Object.freeze([
      Object.freeze({
        id: "ist_vollstaendig", titel: "Ist-Stunden für den Monat vollständig",
        braucht: "lohn.ist_stunden_vollstaendig", quelle: "Zeiterfassung",
        tuer: Object.freeze({ art: "navigation", ziel: "zeitbefund" }),
      }),
      Object.freeze({
        id: "abweichungen_geklaert", titel: "Abweichungen geklärt",
        braucht: "lohn.abweichungen_offen_null", quelle: "Zeiterfassung, Filter „Abweichung“",
        tuer: Object.freeze({ art: "navigation", ziel: "zeitbefund" }),
      }),
      Object.freeze({
        id: "nachweise_bereit", titel: "Nachweise des Monats vorbereitet",
        braucht: "lohn.nachweise_vorbereitet", quelle: "Lohn-Monat",
        tuer: Object.freeze({ art: "navigation", ziel: "lohn" }),
      }),
      Object.freeze({
        id: "monat_geschlossen", titel: "Monat geschlossen",
        braucht: "lohn.monat_geschlossen", quelle: "Lohn-Monat",
        tuer: Object.freeze({ art: "navigation", ziel: "lohn" }),
      }),
    ]),
  }),
  Object.freeze({
    id: "lnw_vorbereiten",
    titel: "Leistungsnachweis vorbereiten bis zur Unterschrift",
    fuer: "ln_management",
    schritte: Object.freeze([
      Object.freeze({
        id: "baustelle_gewaehlt", titel: "Baustelle gewählt",
        braucht: "lnw.baustelle_gewaehlt", quelle: "LNW-Vorbereitung",
        tuer: Object.freeze({ art: "navigation", ziel: "ln" }),
      }),
      Object.freeze({
        id: "vorbereitung_angelegt", titel: "Vorbereitung angelegt",
        braucht: "lnw.vorbereitung_angelegt", quelle: "LNW-Vorbereitung",
        tuer: Object.freeze({ art: "navigation", ziel: "ln" }),
      }),
      Object.freeze({
        id: "nichts_zu_ergaenzen", titel: "Nichts mehr zu ergänzen",
        braucht: "lnw.offene_punkte_null", quelle: "LNW-Vorbereitung, Abschnitt „Zu ergänzen“",
        tuer: Object.freeze({ art: "navigation", ziel: "ln" }),
      }),
      Object.freeze({
        id: "unterschrieben", titel: "Unterschrieben (Nr. 12, Auftraggeber)",
        braucht: "lnw.unterschrieben", quelle: "LN-Postfach",
        tuer: Object.freeze({ art: "navigation", ziel: "ln" }),
      }),
      Object.freeze({
        id: "zurueck_im_postfach", titel: "Zurück im Postfach und zugeordnet",
        braucht: "lnw.zugeordnet", quelle: "LN-Postfach",
        tuer: Object.freeze({ art: "navigation", ziel: "ln" }),
      }),
    ]),
  }),
  Object.freeze({
    id: "mitarbeiter_aufnehmen",
    titel: "Einen neuen Mitarbeiter aufnehmen",
    fuer: "verwaltung",
    schritte: Object.freeze([
      Object.freeze({
        id: "stammdaten", titel: "Stammdaten angelegt",
        braucht: "ma.stammdaten_angelegt", quelle: "Stammdaten",
        tuer: Object.freeze({ art: "navigation", ziel: "verwaltung" }),
      }),
      Object.freeze({
        id: "pflichtdokumente", titel: "Pflichtdokumente vollständig",
        braucht: "ma.pflichtdokumente_vollstaendig", quelle: "Dokumente & Scheine",
        tuer: Object.freeze({ art: "navigation", ziel: "dateien" }),
      }),
      Object.freeze({
        id: "unterweisungen", titel: "Unterweisungen zugewiesen",
        braucht: "ma.unterweisungen_zugewiesen", quelle: "Schulungen",
        tuer: Object.freeze({ art: "navigation", ziel: "pflichten" }),
      }),
      Object.freeze({
        id: "planbar", titel: "Planbar",
        braucht: "ma.planbar", quelle: "Stammdaten",
        tuer: Object.freeze({ art: "navigation", ziel: "verwaltung" }),
      }),
    ]),
  }),
]);

/** Une procédure par son nom, ou `null`. Jamais une procédure approchante. */
export function prozedurVon(id) {
  const k = txt(id);
  if (!k) return null;
  return PROZEDUREN.find((p) => p.id === k) || null;
}

/** Les procédures qu'un profil peut mener. Sans profil, aucune : le droit se
 *  juge avant la lecture, et une liste « toutes » serait un droit donné. */
export function prozedurenFuer(drole) {
  const d = txt(drole);
  if (!d) return [];
  return PROZEDUREN.filter((p) => p.fuer === d);
}

/**
 *  L'ÉTAT D'UNE ÉTAPE, à partir des faits que l'hôte a lus.
 *
 *  `fakten` est un objet simple : la clé est celle que l'étape déclare dans
 *  `braucht`, la valeur est `true`, `false`, ou ABSENTE. Absente veut dire
 *  « pas lu », et c'est la seule façon de le dire : `null` et `undefined`
 *  comptent tous deux comme non lus, parce qu'un magasin qui n'a pas répondu
 *  rend l'un ou l'autre selon le chemin.
 */
function standVon(schritt, fakten) {
  const f = fakten && typeof fakten === "object" ? fakten : null;
  if (!f || !(schritt.braucht in f)) return SCHRITT_STAND.NICHT_GEPRUEFT;
  const v = f[schritt.braucht];
  if (v === null || v === undefined) return SCHRITT_STAND.NICHT_GEPRUEFT;
  return v ? SCHRITT_STAND.ERLEDIGT : SCHRITT_STAND.OFFEN;
}

/**
 *  OÙ EN EST-ON, ET QU'EST-CE QUI MANQUE POUR PASSER À LA SUITE.
 *
 *  @param id      le nom de la procédure.
 *  @param fakten  les faits lus par l'hôte, par clé `braucht`.
 *  @returns `null` quand la procédure n'existe pas — jamais une procédure
 *           inventée. Sinon :
 *           `{ id, titel, schritte, aktuell, fertig, nichtGeprueft }`
 *            · `schritte`      — chaque étape avec son `stand`, sa `quelle`
 *                                et sa `tuer` ;
 *            · `aktuell`       — la première étape qui n'est pas `erledigt`,
 *                                ou `null` si tout l'est ;
 *            · `fertig`        — vrai SEULEMENT si toutes les étapes sont
 *                                `erledigt`. Une seule étape non lue suffit à
 *                                le rendre faux : on ne déclare pas finie une
 *                                procédure qu'on n'a pas entièrement lue ;
 *            · `nichtGeprueft` — les étapes non lues, avec leur source. Ce
 *                                sont elles que l'assistant nomme d'abord.
 */
export function prozedurStand(id, fakten) {
  const p = prozedurVon(id);
  if (!p) return null;
  const schritte = p.schritte.map((s) => ({
    id: s.id, titel: s.titel, quelle: s.quelle, braucht: s.braucht,
    tuer: s.tuer || null, stand: standVon(s, fakten),
  }));
  const aktuell = schritte.find((s) => s.stand !== SCHRITT_STAND.ERLEDIGT) || null;
  const nichtGeprueft = schritte.filter((s) => s.stand === SCHRITT_STAND.NICHT_GEPRUEFT);
  return {
    id: p.id, titel: p.titel, fuer: p.fuer, schritte, aktuell,
    fertig: schritte.every((s) => s.stand === SCHRITT_STAND.ERLEDIGT),
    nichtGeprueft,
  };
}

/**
 *  CE QUE L'ASSISTANT DIT DE LA PROCÉDURE — des phrases allemandes, que
 *  l'écran traduit. Rien n'est mis en forme ici : ce sont des phrases, et
 *  `lesart.js` les range.
 *
 *  L'ORDRE DES PHRASES N'EST PAS DÉCORATIF. Ce qui n'a pas été lu se dit
 *  AVANT ce qu'il reste à faire : sans cela, l'assistant enverrait quelqu'un
 *  vers une étape dont il ignore l'état.
 */
export function prozedurSaetze(stand) {
  if (!stand) return [];
  const s = [];
  const n = stand.schritte.length;
  const fertig = stand.schritte.filter((x) => x.stand === SCHRITT_STAND.ERLEDIGT).length;

  if (stand.fertig) {
    s.push({ text: `${stand.titel}: alle ${n} Schritte erledigt.` });
    return s;
  }
  s.push({ text: `${stand.titel}: ${fertig} von ${n} Schritten erledigt.` });

  if (stand.nichtGeprueft.length) {
    // La réserve se dit comme une réserve (`grenze`), pour que `lesart.js`
    // la range dans « Hinweise » et non parmi les faits.
    const noms = stand.nichtGeprueft.map((x) => `${x.titel} (${x.quelle})`).join(", ");
    s.push({
      grenze: true,
      text: stand.nichtGeprueft.length === 1
        ? `Nicht geprüft: ${noms}. Dieser Schritt wird weder als erledigt noch als offen gezählt.`
        : `Nicht geprüft: ${noms}. Diese Schritte werden weder als erledigt noch als offen gezählt.`,
    });
  }

  const a = stand.aktuell;
  if (a && a.stand === SCHRITT_STAND.OFFEN) {
    s.push({ text: `Als Nächstes: ${a.titel}.`, quelle: a.quelle });
  } else if (a && a.stand === SCHRITT_STAND.NICHT_GEPRUEFT) {
    s.push({
      grenze: true,
      text: `Der nächste Schritt ist „${a.titel}“, und sein Stand wurde nicht gelesen (${a.quelle}). Ich sage nicht, was zu tun ist, bevor ich ihn gelesen habe.`,
    });
  }
  return s;
}

/**
 *  LA PORTE DE L'ÉTAPE COURANTE, au format de `geste.js`.
 *
 *  Elle n'est rendue que pour une étape `offen` : on n'envoie personne vers
 *  un écran pour une étape dont on ignore l'état, et on n'y envoie personne
 *  non plus pour une étape déjà faite.
 */
export function prozedurGeste(stand) {
  const a = stand && stand.aktuell;
  if (!a || a.stand !== SCHRITT_STAND.OFFEN || !a.tuer) return null;
  return { ...a.tuer, schritt: a.id };
}
