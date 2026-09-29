// ============================================================
//  nachweis.js — LE MODELE DOCUMENTAIRE DE LA SCHICHT, EN TROIS NIVEAUX.
//
//  29.09.2026, mission S1 de la phase S (clause 231 du Wortlaut ; la
//  specification est celle des trois manuels Cockpit, clause 230 :
//  docs/handbuch/leistungsnachweis/lnw-fwd-cockpit.html, lnw-fsg-cockpit.html,
//  lnw-infrago-cockpit.html).
//
//  CE QU IL REPARE. Le Leistungsnachweis se fabriquait a partir de ce que la
//  Schicht portait deja — des heures, des noms, des fonctions. Tout le reste
//  du document (le Kunde et son gabarit, les numeros du donneur d'ordre, la
//  commande de materiel de la Baustelle avec sa periode, la Sakra du jour, les
//  quantites qu'elle declare, la lettre du gabarit pour chaque personne)
//  n'avait AUCUNE place dans le modele. On le retapait a la main sur le
//  formulaire, ou on ne le mettait pas. Clause 231 : « le Schicht-Detail est
//  la source de tous les documents ».
//
//  CE QU IL N EST PAS. Ce fichier ne lit aucun magasin, n'ecrit nulle part, et
//  n'importe RIEN — ni `lib/woche.js`, ni `lib/excel.js`, ni `i18n.js`. Il
//  tient la REGLE ; l'ecran la montre ; App.jsx (l'integrateur) ecrit. Meme
//  doctrine que `zusatz.js`, son voisin de la mission B2.
//
//  POURQUOI IL VIT DANS `lib/` ET PAS DANS `modules/einsatzsteuerung/`.
//  Parce qu'il doit etre lu des DEUX cotes. La maison porte deja deux
//  normalisations du Zusatz — `lib/woche.js` et `modules/einsatzsteuerung/
//  zusatz.js` — qui se recopient l'une l'autre, et le commentaire de `woche.js`
//  dit lui-meme pourquoi c'est un risque : « deux copies d'une regle finissent
//  toujours par diverger ». Poser ce modele dans `modules/` aurait oblige
//  `lib/woche.js` a remonter d'un etage, ce qui ne se fait pas ; le poser ici
//  laisse les deux normalisations CITER la meme fonction
//  (`lnwTagNormalisieren`) au lieu de la recopier. Une seule regle, deux
//  appelants.
//
//  ============================================================
//  OU VIT CHAQUE NIVEAU — LA DECISION, ET SON MOTIF.
//  ============================================================
//
//  (1) AU KASTEN — `block.nachweis`, porte au format compact par la CLE `n`
//      de l'objet de bloc (`{a, rn, t, d, p, m, n}`), et seulement quand il
//      reste quelque chose apres normalisation.
//
//      POURQUOI UNE CLE ET PAS UN INDEX. Le bloc compact est un OBJET, pas un
//      tableau : il n'a pas de position a tenir, donc pas de piege de `push`.
//      Une semaine sans Nachweis garde exactement le volume qu'elle avait, et
//      une semaine ancienne se relit sans rien perdre — meme invariant
//      d'aller-retour que `sid`, `boxen` et `z`.
//
//  (2) AU JOUR — `day.z.lnw`, c'est a dire A L INTERIEUR du Zusatz de la
//      cellule, lui meme a l'INDEX 14.
//
//      POURQUOI DANS `z` ET PAS A L INDEX 15. Trois raisons, et la premiere
//      suffirait :
//       · l'index 13 (`sid`) est pose par un `push`, et un `push` ne connait
//         pas son index : il connait la longueur. Le commentaire de `zusatz.js`
//         dit le piege deja mesure une fois — une cellule sans `sid` mais avec
//         `z` verrait `z` atterrir en 13. Un index 15 ajouterait un troisieme
//         etage a ce meme equilibre, pour rien ;
//       · `z` traverse DEJA tous les chemins d'un seul tenant : `packWeek`,
//         `unpackWeek`, la ligne `Z` de l'export Excel (en JSON) et les tables
//         P1 passent tous par `zusatzNormalisieren`. Un champ pose dans `z`
//         herite de ce chemin sans qu'un seul lecteur ait a l'apprendre ;
//       · la doctrine de `woche.js` est « `z` seulement quand il y a quelque
//         chose a dire ». `lnw` obeit a la meme porte : `lnwTagLeer` rend vrai
//         tant que rien n'a ete declare, et la cellule ne gagne pas un octet.
//
//      ATTENTION, ET C EST LE POINT QUI SE CASSE EN SILENCE : la maison a DEUX
//      normalisations de `z`, `lib/woche.js` et `modules/einsatzsteuerung/
//      zusatz.js`. Les deux JETTENT ce qu'elles ne connaissent pas. Un `lnw`
//      ajoute ici et nulle part ailleurs disparaitrait au premier
//      enregistrement, sans une erreur. Les deux ont donc ete completees, et
//      le banc de round-trip mesure les deux chemins.
//
//  (3) A LA PERSONNE — `perDay[7] = lnwBuchstabe`, la surcharge de la lettre
//      du gabarit. Pose seulement quand il existe, les index 4 a 6 etant alors
//      completes a vide pour que la position reste stable : exactement la
//      doctrine de `zweitfunktion` (index 6), qui complete 4-5 avant d'ecrire.
//
//      LA PERSONALNUMMER N EST PAS STOCKEE ICI. Elle vit dans le profil du
//      Mitarbeiter (Stammdaten) et se LIT. L'ecrire dans la semaine en ferait
//      une deuxieme verite, qui divergerait au premier profil corrige. Le
//      manuel FWD, repere 3 : « Bleibt leer, es sei denn, der Auftraggeber hat
//      dem Mitarbeiter eine Nummer gegeben (Profil) ».
//
//  ============================================================
//  AUCUNE VALEUR INVENTEE, A AUCUN NIVEAU.
//  ============================================================
//  Tout champ vide reste vide et se lit « zu ergänzen ». Il n'y a pas de
//  Vorlage par defaut, pas de Kunde par defaut, pas de Sakra par defaut
//  ECRITE — `sakraVorschlag` propose la premiere fonction Sakra/SAS de la
//  cellule, mais c'est une PROPOSITION que l'ecran montre et que personne n'a
//  encore posee ; tant que `lnw.sakra` est absent, le modele dit qu'il est
//  absent. Une valeur hors catalogue s'EFFACE, elle ne retombe pas sur un
//  defaut (lecon du n°450 et de `dokumenttyp-kategorie-defaut`).
//
//  DEUX VALEURS RESTENT OUVERTES CHEZ WILFRID, et elles sont nommees comme
//  telles dans le catalogue et dans les explications de l'ecran :
//   · ce que recouvre « GS/SR » (colonne InfraGO) ;
//   · la forme de l'« interne Nr. / Objektnr. » du gabarit FWD, qui « sera
//     donnée dans le panneau du Wochenplan ».
//  Le champ EXISTE, son explication dit qu'il attend Wilfrid, et il ne
//  s'invente pas.
// ============================================================

// ------------------------------------------------------------
//  LE VOCABULAIRE DU CONTRAT
// ------------------------------------------------------------

/** Les trois gabarits du Wortlaut (clause 230). `FSG` n'est pas un formulaire
 *  a part : c'est le gabarit FWD dont l'Auftragnehmer vaut « FSG GmbH » au
 *  lieu de « Josan GmbH » (manuel FSG, « Zuordnung der Felder »). Il porte donc
 *  les colonnes et la legende de FWD, et c'est `spaltenVorlage` qui le dit une
 *  fois pour toute la maison. */
export const VORLAGE = Object.freeze({ INFRAGO: "InfraGO", FWD: "FWD", FSG: "FSG" });
export const VORLAGEN = Object.freeze([VORLAGE.INFRAGO, VORLAGE.FWD, VORLAGE.FSG]);

/** L'Auftragnehmer que chaque gabarit imprime. Ce n'est pas un reglage : les
 *  trois manuels l'ecrivent en toutes lettres dans « Zuordnung der Felder ». */
export const AUFTRAGNEHMER = Object.freeze({
  [VORLAGE.INFRAGO]: "Josan GmbH", [VORLAGE.FWD]: "Josan GmbH", [VORLAGE.FSG]: "FSG GmbH",
});
/** L'Auftraggeber imprime d'office par le gabarit InfraGO. Les deux autres le
 *  laissent au Kunde de la Baustelle. */
export const AUFTRAGGEBER_INFRAGO = "DB Infrago AG";

/** Les deux modes d'une commande de materiel (manuels, regle 1). `aufenthalt`
 *  = le materiel reste sur la Baustelle entre le premier et le dernier jour ;
 *  `taeglich` = il est monte et demonte chaque jour. Il n'y a pas de
 *  troisieme mode, et pas de mode par defaut. */
export const MATERIAL_MODUS = Object.freeze({ AUFENTHALT: "aufenthalt", TAEGLICH: "taeglich" });
export const MATERIAL_MODI = Object.freeze([MATERIAL_MODUS.AUFENTHALT, MATERIAL_MODUS.TAEGLICH]);

/** Les quatre statuts qu'un jour peut porter, mot pour mot ceux des manuels.
 *  Ils ne se traduisent PAS : ils sont ecrits tels quels sur un formulaire
 *  allemand remis au donneur d'ordre. L'ecran les montre tels quels, et les
 *  cinq langues traduisent la PHRASE qui les entoure, jamais le jeton. */
export const MATERIAL_STATUS = Object.freeze({
  AUFBAU: "Aufbau", VORHALTUNG: "Vorhaltung", ABBAU: "Abbau",
  AUFBAU_UND_ABBAU: "Aufbau und Abbau",
});

/** Les sept champs du Kopf, dans l'ordre ou les manuels les nomment.
 *  `buendel` est une LISTE : « Alle weiteren vom Auftraggeber gelieferten
 *  Nummern stehen bei "Bündelmaßnahme zu" » (manuel FWD, repere 14). */
export const KOPF_FELDER = Object.freeze([
  "anr", "ort", "sapIh", "interneNr", "aar", "bahnstelle", "rahmenkostenstelle",
]);

/** Les colonnes de materiel, par gabarit, dans l'ordre du formulaire.
 *  `kuerzel` est ce qui s'imprime en tete de colonne ; `einheit` dit comment la
 *  quantite s'ecrit dans la remarque. */
export const SPALTEN = Object.freeze({
  [VORLAGE.FWD]: Object.freeze([
    Object.freeze({ id: "mfw", kopf: "Betriebszeit MFW", einheit: "h" }),
    Object.freeze({ id: "einschaltstellen", kopf: "Einschaltstellen", einheit: "st" }),
    Object.freeze({ id: "handeinschalter", kopf: "Handeinschalter", einheit: "st" }),
    Object.freeze({ id: "baustellenlaenge", kopf: "Baustellenlänge", einheit: "m" }),
    Object.freeze({ id: "sh2", kopf: "Sh2-Scheiben", einheit: "st" }),
    Object.freeze({ id: "warngeber", kopf: "Warngeber", einheit: "st" }),
  ]),
  [VORLAGE.INFRAGO]: Object.freeze([
    Object.freeze({ id: "gsr", kopf: "GS/SR", einheit: "st" }),
    Object.freeze({ id: "wgh", kopf: "WGH", einheit: "st" }),
    Object.freeze({ id: "eg", kopf: "EG", einheit: "st" }),
    Object.freeze({ id: "eb", kopf: "EB", einheit: "st" }),
    Object.freeze({ id: "sh2", kopf: "Sh2", einheit: "st" }),
  ]),
});

/**
 *  LE CATALOGUE DU MATERIEL, ET SA COLONNE PAR GABARIT.
 *
 *  `spalte` vaut `null` quand le gabarit n'a PAS de colonne pour cet article :
 *  il part alors dans la remarque seule, avec sa quantite et le statut du jour
 *  (« Allgemeine Regel für alle Nachweise », les trois manuels).
 *
 *  LE PIEGE QUI SE LIT DANS LE WORTLAUT ET PAS DANS LE FORMULAIRE. Le gabarit
 *  FWD porte une colonne « Warngeber », et le manuel FWD dit pourtant, repere
 *  8 : « Material, für das diese Vorlage keine Spalte hat (Erdungsgarnitur,
 *  Warnsignalgeber), steht nur hier ». Le WGH (Warnsignalgeber) ne va donc PAS
 *  dans la colonne « Warngeber » du FWD : ce sont deux choses, et le Wortlaut
 *  tranche. `wgh.spalte[FWD]` vaut `null`, et `warngeber` est un article a
 *  part, celui de la colonne.
 */
export const ARTIKEL_KATALOG = Object.freeze([
  Object.freeze({
    id: "sh2", kuerzel: "Sh2", name: "Sh2-Scheiben", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: "sh2", [VORLAGE.INFRAGO]: "sh2" }),
  }),
  Object.freeze({
    id: "fa", kuerzel: "FA", name: "Feste Absperrung", einheit: "m",
    // FWD : la « Baustellenlänge » est en metres de feste Absperrung (manuel
    // FWD, repere 7). InfraGO n'a pas de colonne : « 350 m FA » en remarque.
    spalte: Object.freeze({ [VORLAGE.FWD]: "baustellenlaenge", [VORLAGE.INFRAGO]: null }),
  }),
  Object.freeze({
    id: "eg", kuerzel: "EG", name: "Erdungsgarnitur", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "eg" }),
  }),
  Object.freeze({
    id: "wgh", kuerzel: "WGH", name: "Warnsignalgeber", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "wgh" }),
  }),
  Object.freeze({
    id: "eb", kuerzel: "EB", name: "Erdungsbesteck", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "eb" }),
  }),
  Object.freeze({
    id: "gsr", kuerzel: "GS/SR", name: "GS/SR", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: null, [VORLAGE.INFRAGO]: "gsr" }),
    // OUVERT CHEZ WILFRID (clause 230) : la colonne existe sur le formulaire
    // InfraGO, ce qu'elle recouvre n'est pas dit. Le champ est la, son
    // explication le dit, et RIEN ne se range ici tout seul.
    offen: "GS/SR: was die Abkürzung umfasst, ist noch von Wilfrid zu klären",
  }),
  Object.freeze({
    id: "mfw", kuerzel: "MFW", name: "Betriebszeit MFW", einheit: "h",
    spalte: Object.freeze({ [VORLAGE.FWD]: "mfw", [VORLAGE.INFRAGO]: null }),
  }),
  Object.freeze({
    id: "einschaltstellen", kuerzel: "Einschaltstellen", name: "Einschaltstellen", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: "einschaltstellen", [VORLAGE.INFRAGO]: null }),
  }),
  Object.freeze({
    id: "handeinschalter", kuerzel: "Handeinschalter", name: "Handeinschalter", einheit: "st",
    spalte: Object.freeze({ [VORLAGE.FWD]: "handeinschalter", [VORLAGE.INFRAGO]: null }),
  }),
  Object.freeze({
    id: "warngeber", kuerzel: "Warngeber", name: "Warngeber", einheit: "st",
    // Voir le piege ci-dessus : la colonne « Warngeber » du FWD n'est PAS le
    // Warnsignalgeber. InfraGO n'a pas cette colonne du tout.
    spalte: Object.freeze({ [VORLAGE.FWD]: "warngeber", [VORLAGE.INFRAGO]: null }),
  }),
]);

export const ARTIKEL_IDS = Object.freeze(ARTIKEL_KATALOG.map((a) => a.id));

/** L'article du catalogue, ou `null`. Un article inconnu n'est JAMAIS
 *  rapproche d'un voisin : il reste inconnu et part dans la remarque avec le
 *  texte que quelqu'un a ecrit. */
export function artikelVon(id) {
  const s = String(id == null ? "" : id).trim().toLowerCase();
  if (!s) return null;
  return ARTIKEL_KATALOG.find((a) => a.id === s) || null;
}

/** Les colonnes du gabarit. FSG lit celles de FWD (manuels : meme formulaire,
 *  seul l'Auftragnehmer change). Un gabarit inconnu n'a pas de colonne — et
 *  pas une colonne inventee. */
export function spaltenVorlage(vorlage) {
  const v = vorlageVon(vorlage);
  if (v === VORLAGE.FSG) return SPALTEN[VORLAGE.FWD];
  return SPALTEN[v] || [];
}

// ------------------------------------------------------------
//  OUTILS DE FORME — aucun repli, aucune valeur par defaut
// ------------------------------------------------------------

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
/** Pose `feld` sur `o` seulement si la valeur dit quelque chose. */
const setzen = (o, feld, wert) => { if (wert !== "" && wert != null) o[feld] = wert; };

/**
 *  UN NOMBRE, OU `null`. Jamais zero par defaut — c'est le point 9 des
 *  interdits de DESIGN-PREMIUM : « ni un zero a la place d'un inconnu ».
 *  Accepte la virgule allemande (« 8,00 »), parce que c'est ce qu'on tape.
 *  Un nombre NEGATIF n'est pas une quantite : il est refuse, pas rabote.
 */
export function zahlVon(v) {
  if (v === true || v === false) return null;
  const s = txt(v).replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Une date ISO courte `AAAA-MM-JJ`, ou « ». Une date illisible ne devient
 *  pas aujourd'hui : elle disparait, et le champ se relit « zu ergänzen ». */
export function tagVon(v) {
  const s = txt(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Un objet Date se laisse lire, parce que les magasins en rendent.
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    const p = (n) => String(n).padStart(2, "0");
    return `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
  }
  return "";
}

/** Le gabarit, ou « ». Une valeur hors des trois s'efface. */
export function vorlageVon(v) {
  const s = txt(v);
  return VORLAGEN.includes(s) ? s : "";
}

/** Le mode d'une commande, ou « ». Il n'y a PAS de mode par defaut : une
 *  commande sans mode ne sait pas si son materiel reste ou repart chaque
 *  soir, et l'apercu le dit au lieu de choisir. */
export function modusVon(v) {
  const s = txt(v).toLowerCase();
  return MATERIAL_MODI.includes(s) ? s : "";
}

// ------------------------------------------------------------
//  NIVEAU 1 — LE KASTEN : `block.nachweis`
// ------------------------------------------------------------

/** Le Kopf normalise, ou `null`. `buendel` garde l'ordre de saisie et perd
 *  ses doublons et ses vides — une liste de numeros du donneur d'ordre. */
export function kopfNormalisieren(k) {
  if (!k || typeof k !== "object") return null;
  const o = {};
  for (const f of KOPF_FELDER) setzen(o, f, txt(k[f]));
  const b = [];
  for (const x of liste(k.buendel)) { const s = txt(x); if (s && !b.includes(s)) b.push(s); }
  if (b.length) o.buendel = b;
  return Object.keys(o).length ? o : null;
}

/**
 *  Une ligne de commande de materiel, normalisee, ou `null`.
 *
 *  ELLE SURVIT SANS SA PERIODE. C'est voulu : on connait souvent l'article et
 *  la quantite avant de connaitre les dates. Une ligne sans `von`/`bis` reste,
 *  et c'est l'APERCU qui dit qu'il manque la periode — au lieu de jeter en
 *  silence ce que quelqu'un vient de taper. Elle disparait seulement quand il
 *  ne reste ni article ni quantite.
 *
 *  `von` et `bis` a l'envers sont REMIS DANS L ORDRE, pas refuses : une
 *  periode « du 20 au 15 » est une faute de frappe dont le sens ne fait aucun
 *  doute, et la refuser perdrait la saisie.
 */
export function materialZeileNormalisieren(m) {
  if (!m || typeof m !== "object") return null;
  const o = {};
  const art = artikelVon(m.artikel);
  // Un article HORS catalogue garde son texte : il partira dans la remarque,
  // jamais dans une colonne. L'effacer ferait disparaitre une commande reelle.
  setzen(o, "artikel", art ? art.id : txt(m.artikel));
  const menge = zahlVon(m.menge);
  if (menge != null) o.menge = menge;
  // L'unite suit le catalogue quand il connait l'article, sinon ce qui a ete
  // tape. Elle ne s'invente pas quand les deux manquent.
  setzen(o, "einheit", txt(m.einheit) || (art ? art.einheit : ""));
  let von = tagVon(m.von), bis = tagVon(m.bis);
  if (von && bis && von > bis) { const t = von; von = bis; bis = t; }
  setzen(o, "von", von); setzen(o, "bis", bis);
  setzen(o, "modus", modusVon(m.modus));
  return (o.artikel || o.menge != null) ? o : null;
}

/**
 *  Le Nachweis d'un Kasten, normalise, ou `null` quand il ne reste rien.
 *
 *  C'est LA PORTE UNIQUE du niveau Kasten : `packWeek`, `unpackWeek`, l'export
 *  Excel et les tables P1 y passent tous. Deux normalisations separees
 *  auraient diverge au premier champ ajoute — c'est le motif exact de
 *  `zusatzNormalisieren` et de `matNormalisieren`.
 *  Fonction PURE : elle rend un objet neuf, l'entree n'est jamais touchee.
 */
export function nachweisNormalisieren(n) {
  if (!n || typeof n !== "object") return null;
  const o = {};
  setzen(o, "kunde", txt(n.kunde));
  setzen(o, "vorlage", vorlageVon(n.vorlage));
  const kopf = kopfNormalisieren(n.kopf); if (kopf) o.kopf = kopf;
  const mat = liste(n.material).map(materialZeileNormalisieren).filter(Boolean);
  if (mat.length) o.material = mat;
  return Object.keys(o).length ? o : null;
}

/** VRAI quand rien ne merite d'etre stocke au niveau du Kasten. C'est la porte
 *  de la cle `n` : tant qu'elle rend vrai, le bloc compact ne gagne pas une
 *  cle, et une semaine ancienne se relit sans changer d'octet. */
export const nachweisLeer = (n) => nachweisNormalisieren(n) == null;

// ------------------------------------------------------------
//  NIVEAU 2 — LE JOUR : `day.z.lnw`
// ------------------------------------------------------------

/** Une quantite declaree par la Sakra. `menge` peut valoir 0 : c'est une
 *  DECLARATION (« rien n'a ete utilise »), pas une absence, et elle se
 *  distingue d'un champ jamais rempli. */
export function gemeldetZeileNormalisieren(g) {
  if (!g || typeof g !== "object") return null;
  const o = {};
  const art = artikelVon(g.artikel);
  setzen(o, "artikel", art ? art.id : txt(g.artikel));
  const menge = zahlVon(g.menge);
  if (menge != null) o.menge = menge;
  // Sans article, une quantite ne sait pas de quoi elle parle.
  return o.artikel ? o : null;
}

/**
 *  Le volet documentaire d'un JOUR, normalise, ou `null`.
 *
 *  `sakra` est l'identifiant (ou le nom) de la personne responsable du jour —
 *  celle dont la ligne portera le materiel et la remarque sur le formulaire.
 *  Il n'a PAS de defaut stocke : `sakraVorschlag` propose, personne ne pose a
 *  la place de l'humain.
 */
export function lnwTagNormalisieren(l) {
  if (!l || typeof l !== "object") return null;
  const o = {};
  setzen(o, "sakra", txt(l.sakra));
  const g = liste(l.gemeldet).map(gemeldetZeileNormalisieren).filter(Boolean);
  if (g.length) o.gemeldet = g;
  // Le nom du champ est `bemerkung` DANS `lnw` : « lnw.bemerkung » se lit deja
  // « la remarque du Leistungsnachweis », et `bemerkungLnw` y aurait repete son
  // propre conteneur. Les `bemerkungen` du Zusatz (les notes de la Schicht)
  // restent a cote, et ne partent PAS sur le formulaire : deux roles, deux
  // champs, aucun melange.
  setzen(o, "bemerkung", txt(l.bemerkung));
  return Object.keys(o).length ? o : null;
}

export const lnwTagLeer = (l) => lnwTagNormalisieren(l) == null;

// ------------------------------------------------------------
//  NIVEAU 3 — LA PERSONNE
// ------------------------------------------------------------

/** L'INDEX DU CONTRAT, NOMME UNE SEULE FOIS. `perDay[7]` porte la surcharge de
 *  la lettre du gabarit. Expose ici pour que `lib/woche.js` cite un nom plutot
 *  qu'un chiffre, et pour que le banc puisse epingler le contrat. */
export const LNW_BUCHSTABE_INDEX = 7;
export const ZWEITFUNKTION_INDEX = 6;

/** Une lettre de gabarit : UNE majuscule de A a Z, ou « ». Les deux legendes
 *  (FWD : douze lettres, InfraGO : quatorze) n'en emploient pas d'autre, et
 *  une saisie a deux caracteres serait une faute qu'on imprimerait. */
export function buchstabeVon(v) {
  const s = txt(v).toUpperCase();
  return /^[A-Z]$/.test(s) ? s : "";
}

/**
 *  La lettre a imprimer pour une personne, et D OU elle vient.
 *
 *  L'ordre est celui du Wortlaut : la surcharge de la cellule d'abord (un
 *  humain a tranche pour CE jour), puis ce que le mapping du Kunde rend (C4,
 *  `rollenCodeFuer`). Sans ni l'un ni l'autre, la lettre est ABSENTE et le
 *  motif est nomme — jamais une lettre approchante.
 *
 *  `vomKunden` est ce que l'appelant a obtenu de `rollenCodeFuer` : soit une
 *  lettre, soit un refus. Ce fichier n'importe pas `kunden.js` — il reste pur,
 *  et l'ecran fait la jointure.
 */
export function buchstabeFuer({ ueberschrieben, vomKunden, grund } = {}) {
  const eigen = buchstabeVon(ueberschrieben);
  if (eigen) return { buchstabe: eigen, quelle: "schicht", grund: "" };
  const k = buchstabeVon(vomKunden);
  if (k) return { buchstabe: k, quelle: "kunde", grund: "" };
  return {
    buchstabe: "", quelle: "",
    grund: txt(grund) || "Für diese Funktion kennt die Vorlage keinen Buchstaben",
  };
}

/**
 *  LA SAKRA PROPOSEE POUR UN JOUR — une PROPOSITION, jamais une ecriture.
 *
 *  Les manuels disent « die Sakra der Schicht zuerst » ; la mission dit « par
 *  defaut la premiere fonction Sakra/SAS de la cellule ». `personen` est la
 *  liste que l'ecran a deja sous la main : `{ id, name, funktion }`. La
 *  fonction est lue par son CODE JOSAN (150 = Sakra, 300 = SAS), parce que le
 *  libelle change de langue et pas le code.
 *
 *  Rend `null` quand aucune personne du jour ne porte l'une des deux
 *  fonctions : l'ecran dit alors qu'il n'a personne a proposer, au lieu de
 *  designer le premier venu.
 */
export const SAKRA_CODES = Object.freeze(["150", "300"]);
export function sakraVorschlag(personen) {
  for (const code of SAKRA_CODES) {
    const t = liste(personen).find((p) => {
      const f = txt(p && p.funktion);
      return f.startsWith(code) || f === code;
    });
    if (t) return t;
  }
  return null;
}

// ------------------------------------------------------------
//  LES GESTES — purs, ils rendent la forme NEUVE, jamais en place
// ------------------------------------------------------------

const kopie = (o) => JSON.parse(JSON.stringify(o == null ? {} : o));

/** Le Kunde et le gabarit du Kasten. Une valeur vide EFFACE — c'est un geste,
 *  pas une absence : celui qui vide un champ le vide vraiment. */
export function vorlageSetzen(nachweis, { kunde, vorlage } = {}) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  if (kunde !== undefined) { const s = txt(kunde); if (s) n.kunde = s; else delete n.kunde; }
  if (vorlage !== undefined) { const v = vorlageVon(vorlage); if (v) n.vorlage = v; else delete n.vorlage; }
  return nachweisNormalisieren(n);
}

/** Un champ du Kopf. `buendel` passe par `buendelSetzen` : c'est une liste. */
export function kopfSetzen(nachweis, feld, wert) {
  if (!KOPF_FELDER.includes(feld)) {
    // LE MESSAGE EST TRADUISIBLE, LE NOM DU CHAMP VOYAGE A COTE. Concatener
    // le nom dans le texte aurait fabrique une phrase differente a chaque
    // appel : `tt()` n'aurait jamais trouve de clef, et l'ecran aurait montre
    // de l'allemand a un lecteur turc. Le nom sert au developpeur, pas au
    // lecteur — il est donc sur l'erreur, pas dans sa phrase.
    const e = new Error("Dieses Feld gehört nicht zum Kopf des Nachweises");
    e.feld = String(feld);
    throw e;
  }
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const k = kopie(n.kopf || {});
  const s = txt(wert);
  if (s) k[feld] = s; else delete k[feld];
  const kn = kopfNormalisieren(k);
  if (kn) n.kopf = kn; else delete n.kopf;
  return nachweisNormalisieren(n);
}

/** La liste des numeros « Bündelmaßnahme zu ». */
export function buendelSetzen(nachweis, liste_) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const k = kopie(n.kopf || {});
  k.buendel = liste(liste_);
  const kn = kopfNormalisieren(k);
  if (kn) n.kopf = kn; else delete n.kopf;
  return nachweisNormalisieren(n);
}

/**
 *  Pose ou remplace la ligne de commande `index`. Un `index` hors liste AJOUTE
 *  a la fin — c'est le geste « nouvelle ligne » de l'ecran, et il n'a pas
 *  besoin d'une deuxieme porte.
 *  Une ligne qui ne dit plus rien (ni article ni quantite) est RETIREE : vider
 *  une ligne est la facon dont on la supprime a l'ecran.
 */
export function materialSetzen(nachweis, index, zeile) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const m = liste(n.material).slice();
  const z = materialZeileNormalisieren(zeile);
  const i = Number(index);
  if (Number.isInteger(i) && i >= 0 && i < m.length) {
    if (z) m[i] = z; else m.splice(i, 1);
  } else if (z) m.push(z);
  if (m.length) n.material = m; else delete n.material;
  return nachweisNormalisieren(n);
}

export function materialEntfernen(nachweis, index) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const m = liste(n.material).slice();
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= m.length) {
    throw new Error("Diese Materialzeile gibt es nicht");
  }
  m.splice(i, 1);
  if (m.length) n.material = m; else delete n.material;
  return nachweisNormalisieren(n);
}

/** La Sakra du jour. Rend le `z` ENTIER, pas le seul `lnw` : c'est `z` que
 *  l'appelant enregistre, et rendre un morceau obligerait chaque appelant a
 *  refaire la couture (et l'un d'eux l'oublierait). */
export function sakraSetzen(z, sakra) {
  return lnwSetzen(z, (l) => { const s = txt(sakra); if (s) l.sakra = s; else delete l.sakra; });
}

/** Une quantite declaree par la Sakra. `menge` vide RETIRE la declaration —
 *  « je n'ai rien declare » n'est pas « j'ai declare zero ». */
export function gemeldetSetzen(z, artikel, menge) {
  const a = txt(artikel);
  if (!a) throw new Error("Ohne Artikel lässt sich keine Menge melden");
  return lnwSetzen(z, (l) => {
    const g = liste(l.gemeldet).slice();
    const i = g.findIndex((x) => txt(x.artikel) === a);
    const m = zahlVon(menge);
    if (m == null) { if (i >= 0) g.splice(i, 1); }
    else if (i >= 0) g[i] = { artikel: a, menge: m };
    else g.push({ artikel: a, menge: m });
    if (g.length) l.gemeldet = g; else delete l.gemeldet;
  });
}

/** La remarque libre du jour, celle qui s'ajoute AVANT le statut. */
export function bemerkungLnwSetzen(z, text) {
  return lnwSetzen(z, (l) => { const s = txt(text); if (s) l.bemerkung = s; else delete l.bemerkung; });
}

/** La couture commune : elle prend `z`, travaille sur `z.lnw`, et rend un `z`
 *  NEUF ou `null`. Un `lnw` vide est RETIRE de `z`, pour que la cellule ne
 *  garde jamais une coquille — meme porte que `z` lui-meme a l'index 14. */
function lnwSetzen(z, fn) {
  const zed = kopie(z && typeof z === "object" ? z : {});
  const l = kopie(lnwTagNormalisieren(zed.lnw) || {});
  fn(l);
  const ln = lnwTagNormalisieren(l);
  if (ln) zed.lnw = ln; else delete zed.lnw;
  return Object.keys(zed).length ? zed : null;
}

/** La lettre de gabarit d'une personne pour un jour. Rend la cellule
 *  `perDay[d]` NEUVE. Une lettre vide efface la surcharge : la personne
 *  retombe alors sur le mapping du Kunde, ce qui est le comportement normal. */
export function lnwBuchstabeSetzen(zelle, buchstabe) {
  const c = kopie(zelle && typeof zelle === "object" ? zelle : {});
  const b = buchstabeVon(buchstabe);
  if (b) c.lnwBuchstabe = b; else delete c.lnwBuchstabe;
  return c;
}

// ============================================================
//  L APERCU — « SO STEHT ES AUF DEM NACHWEIS »
//
//  CE QUE C EST, ET CE QUE CE N EST PAS. Ces cinq fonctions sont PURES et
//  n'ecrivent aucun document : elles montrent, dans le Schicht-Detail, la
//  ligne que le MOTEUR (mission L1, `src/lib/lnwMaterial.js`) ecrira sur le
//  formulaire. Elles portent le prefixe `vorschau` pour qu'aucune ne se prenne
//  pour le moteur.
//
//  QUAND L1 AURA LIVRE : `vorschauStatusAmTag`, `vorschauMengeAmTag`,
//  `vorschauBemerkung` et `vorschauSpalten` deleguent a `materialStatusAmTag`,
//  `mengeAmTag`, `bemerkungLnw` et `spaltenFuer` de `lib/lnwMaterial.js`, et
//  leur corps disparait. Le banc de cet apercu devient alors le banc de
//  concordance des deux — il porte deja, pour cela, les cas exacts des
//  manuels. Tant que `lnwMaterial.js` n'existe pas dans cette base, ces corps
//  SONT la regle, et ils sont ecrits contre les manuels, pas contre une idee.
// ============================================================

/**
 *  LE STATUT DU MATERIEL A UN JOUR (manuels, regle 1).
 *
 *  « Der Status hängt am Tag, nicht an der Person: am ersten Tag der
 *  Bestellung "Aufbau", dazwischen "Vorhaltung", am letzten Tag "Abbau"; bei
 *  täglichem Auf- und Abbau jeden Tag "Aufbau und Abbau". »
 *
 *  Rend `null` quand le jour est hors periode, ou quand la periode ou le mode
 *  manquent : un statut suppose serait imprime sur un document facture.
 *
 *  LE JOUR UNIQUE EN MODE SEJOUR. `von === bis` veut dire que le materiel est
 *  pose et repris le meme jour, ce qui est mot pour mot la definition de
 *  « Aufbau und Abbau » des manuels (« Material wird am gleichen Tag montiert
 *  und demontiert »). Il ne rend donc ni « Aufbau » seul ni « Abbau » seul :
 *  aucun des deux ne serait vrai.
 */
export function vorschauStatusAmTag(bestellung, tag) {
  const b = materialZeileNormalisieren(bestellung);
  const t = tagVon(tag);
  if (!b || !t) return null;
  const von = txt(b.von), bis = txt(b.bis), modus = txt(b.modus);
  if (!von || !bis || !modus) return null;
  if (t < von || t > bis) return null;
  if (modus === MATERIAL_MODUS.TAEGLICH) return MATERIAL_STATUS.AUFBAU_UND_ABBAU;
  if (von === bis) return MATERIAL_STATUS.AUFBAU_UND_ABBAU;
  if (t === von) return MATERIAL_STATUS.AUFBAU;
  if (t === bis) return MATERIAL_STATUS.ABBAU;
  return MATERIAL_STATUS.VORHALTUNG;
}

/**
 *  LA QUANTITE D UN JOUR (manuels, regle 3).
 *
 *  « Meldet die Sakra eine höhere genutzte Menge, ersetzt diese die bestellte
 *  (6 bestellt, 8 genutzt: 8) … Wird weniger genutzt als bestellt (4 bestellt,
 *  3 genutzt), bleibt die bestellte Menge stehen. »
 *
 *  Rend `{ menge, bestellt, gemeldet, zusatz }`. `zusatz` est la difference
 *  A EXPLIQUER dans la remarque, et vaut 0 quand il n'y a rien a expliquer.
 *  Rend `null` quand aucune des deux valeurs n'existe : « keine Menge wird
 *  gerundet oder ergänzt, die nicht aus Bestellung oder Meldung der Sakra
 *  kommt » — une quantite inconnue reste inconnue.
 */
export function vorschauMengeAmTag(bestellt, gemeldet) {
  const b = zahlVon(bestellt), g = zahlVon(gemeldet);
  if (b == null && g == null) return null;
  if (b == null) return { menge: g, bestellt: null, gemeldet: g, zusatz: 0 };
  if (g == null || g <= b) return { menge: b, bestellt: b, gemeldet: g, zusatz: 0 };
  return { menge: g, bestellt: b, gemeldet: g, zusatz: g - b };
}

/** Le nombre tel qu'il s'ecrit sur le formulaire : allemand, sans zero
 *  decimal inutile. « 350 », « 8,5 », jamais « 350.0 ». */
export function zahlSchreiben(n) {
  const v = zahlVon(n);
  if (v == null) return "";
  const s = Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
  return s.replace(".", ",");
}

/**
 *  UN POSTE DE LA REMARQUE : « 2 x Sh2 », « 350 m FA », « 8 x Sh2 (6 bestellt,
 *  2 zusätzlich) ».
 *
 *  L unite decide du separateur : `m` et `h` s'ecrivent avec leur symbole
 *  (« 350 m FA »), tout le reste avec le « x » du formulaire (« 2 x Sh2 »).
 *  C'est exactement ce que montrent les deux exemples des manuels.
 */
export function vorschauPosten(zeile, gemeldet) {
  const z = materialZeileNormalisieren(zeile);
  if (!z) return "";
  const art = artikelVon(z.artikel);
  const kuerzel = art ? art.kuerzel : txt(z.artikel);
  if (!kuerzel) return "";
  const m = vorschauMengeAmTag(z.menge, gemeldet);
  if (!m) return kuerzel;
  const einheit = txt(z.einheit) || (art ? art.einheit : "");
  const zahl = zahlSchreiben(m.menge);
  const kern = (einheit === "m" || einheit === "h")
    ? `${zahl} ${einheit} ${kuerzel}`
    : `${zahl} x ${kuerzel}`;
  if (!m.zusatz) return kern;
  // « 8 x Sh2 (6 bestellt, 2 zusätzlich) » — la difference se NOMME, elle ne
  // se devine pas : le Nachweis est facture tel quel.
  return `${kern} (${zahlSchreiben(m.bestellt)} bestellt, ${zahlSchreiben(m.zusatz)} zusätzlich)`;
}

/**
 *  LA REMARQUE DE LA LIGNE DE LA SAKRA, POUR UN JOUR.
 *
 *  « 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Vorhaltung » — tous les materiels
 *  PRESENTS ce jour-la, puis le texte libre de la Sakra s'il existe, puis le
 *  statut du jour, en dernier.
 *
 *  L ORDRE EST CELUI DE LA COMMANDE, et c'est une decision qui se dit : les
 *  deux manuels montrent deux ordres DIFFERENTS pour le meme materiel (FWD :
 *  « 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH » ; InfraGO : « 1 x GS/SR, 1 x WGH,
 *  2 x EG, 1 x EB, 2 x Sh2, 350 m FA »). Aucun des deux ne suit l'ordre des
 *  colonnes de son propre formulaire. Faute d'une regle ecrite, l'apercu garde
 *  l'ordre dans lequel la commande a ete saisie : c'est le seul ordre que
 *  quelqu'un a reellement voulu, et il ne reorganise donc rien.
 *
 *  Rend « » quand aucun materiel n'est present : une ligne de Sakra sans
 *  materiel ce jour-la porte une remarque VIDE, pas le mot « Vorhaltung » tout
 *  seul.
 */
export function vorschauBemerkung({ material, tag, gemeldet, freitext } = {}) {
  const t = tagVon(tag);
  const gem = new Map();
  for (const g of liste(gemeldet).map(gemeldetZeileNormalisieren).filter(Boolean)) {
    if (g.menge != null) gem.set(g.artikel, g.menge);
  }
  const posten = []; const statusse = [];
  for (const roh of liste(material)) {
    const z = materialZeileNormalisieren(roh);
    if (!z) continue;
    const st = vorschauStatusAmTag(z, t);
    // Hors periode (ou periode inconnue) : ce materiel n'est PAS la ce jour-la,
    // et il ne s'ecrit pas. Une ligne sans periode ne se glisse pas non plus
    // dans le document « au cas ou ».
    if (!st) continue;
    const p = vorschauPosten(z, gem.has(z.artikel) ? gem.get(z.artikel) : null);
    if (p) posten.push(p);
    if (!statusse.includes(st)) statusse.push(st);
  }
  if (!posten.length) return "";
  const ft = txt(freitext);
  // Le statut vient EN DERNIER (manuels : « dann der Status des Tages »), et le
  // texte libre s'insere juste avant lui. Deux statuts differents le meme jour
  // (une commande en sejour et une autre en quotidien) s'ecrivent tous les
  // deux : en taire un mentirait sur l'un des deux materiels.
  return [...posten, ...(ft ? [ft] : []), ...statusse].join(", ");
}

/**
 *  LES COLONNES DU GABARIT, REMPLIES POUR UN JOUR.
 *
 *  Rend `{ spalten: [{ id, kopf, einheit, wert, artikel }], nurBemerkung: [...] }` :
 *  ce qui va dans une colonne, et ce qui n'a pas de colonne et part donc dans
 *  la seule remarque. `wert` vaut `null` quand la colonne reste vide — jamais
 *  zero : une colonne vide et une colonne a zero ne disent pas la meme chose
 *  au donneur d'ordre.
 *
 *  Un article HORS catalogue ne recoit jamais de colonne, meme si son texte
 *  ressemble a une en-tete : il part en remarque, ou un humain le lira.
 */
export function vorschauSpalten({ vorlage, material, tag, gemeldet } = {}) {
  const v = vorlageVon(vorlage);
  const t = tagVon(tag);
  const spalten = spaltenVorlage(v).map((s) => ({ ...s, wert: null, artikel: "" }));
  const nurBemerkung = [];
  const gem = new Map();
  for (const g of liste(gemeldet).map(gemeldetZeileNormalisieren).filter(Boolean)) {
    if (g.menge != null) gem.set(g.artikel, g.menge);
  }
  for (const roh of liste(material)) {
    const z = materialZeileNormalisieren(roh);
    if (!z) continue;
    if (!vorschauStatusAmTag(z, t)) continue;
    const art = artikelVon(z.artikel);
    const m = vorschauMengeAmTag(z.menge, gem.has(z.artikel) ? gem.get(z.artikel) : null);
    const spalteId = art && v ? (art.spalte[v === VORLAGE.FSG ? VORLAGE.FWD : v] || null) : null;
    const ziel = spalteId ? spalten.find((s) => s.id === spalteId) : null;
    if (ziel && m) { ziel.wert = m.menge; ziel.artikel = art.id; }
    else nurBemerkung.push({ artikel: z.artikel, text: vorschauPosten(z, gem.get(z.artikel)) });
  }
  return { spalten, nurBemerkung };
}

/**
 *  LA PAUSE D UN JOUR, EN MINUTES (manuels : « Arbeitszeit bis 10 Std.:
 *  30 Min. Arbeitszeit über 10 Std.: 60 Min. »).
 *
 *  CE N EST PAS LA PAUSENREGEL DE LA PAIE, et c'est pour cela qu'elle est
 *  ecrite ici et pas empruntee : le Nachweis est un document remis au donneur
 *  d'ordre, la paie est un calcul interne, et les deux peuvent differer sans
 *  qu'aucun des deux ait tort. Rend `null` quand la duree est inconnue — une
 *  pause supposee serait une heure de travail supposee.
 *
 *  Les heures s'ecrivent « HH:MM ». Une fin AVANT le debut est une nuit
 *  (22:00 → 06:30), et elle se compte comme telle : c'est le cas courant du
 *  metier, pas une exception.
 */
export function vorschauPause(von, bis) {
  const lire = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s)); if (!m) return null;
    const h = Number(m[1]), mi = Number(m[2]);
    return (h >= 0 && h <= 23 && mi >= 0 && mi <= 59) ? h * 60 + mi : null; };
  const a = lire(von), b = lire(bis);
  if (a == null || b == null) return null;
  let dauer = b - a;
  if (dauer <= 0) dauer += 24 * 60;
  return dauer > 10 * 60 ? 60 : 30;
}

/**
 *  LA LIGNE DE LA SAKRA TELLE QU ELLE S IMPRIMERA — l'apercu que l'ecran
 *  montre sous « So steht es auf dem Nachweis ».
 *
 *  Rend `{ vorlage, auftragnehmer, auftraggeber, name, tag, datum, buchstabe,
 *  von, bis, pause, spalten, nurBemerkung, bemerkung, offen }`.
 *
 *  `offen` est la LISTE NOMMEE de ce qui manque encore. Ce n'est pas du
 *  decor : un apercu qui montrerait une belle ligne sans dire qu'il n'a ni
 *  gabarit ni periode serait un faux vert. Chaque entree porte `feld` et
 *  `grund`, et l'ecran les traduit.
 */
export function vorschauSakraZeile({
  nachweis, lnwTag, tag, sakraName, buchstabe, von, bis, wochentag,
} = {}) {
  const n = nachweisNormalisieren(nachweis) || {};
  const l = lnwTagNormalisieren(lnwTag) || {};
  const v = vorlageVon(n.vorlage);
  const t = tagVon(tag);
  const offen = [];
  if (!v) offen.push({ feld: "vorlage", grund: "Ohne Vorlage steht nicht fest, welche Spalten der Nachweis hat" });
  if (!txt(n.kunde)) offen.push({ feld: "kunde", grund: "Der Kunde der Baustelle ist noch einzutragen" });
  if (!txt(sakraName)) offen.push({ feld: "sakra", grund: "Für diesen Tag ist keine Sakra benannt" });
  if (!t) offen.push({ feld: "tag", grund: "Ohne Datum lässt sich der Materialstatus nicht bestimmen" });
  for (const roh of liste(n.material)) {
    const z = materialZeileNormalisieren(roh);
    if (!z) continue;
    if (!z.von || !z.bis) offen.push({ feld: "material.zeitraum", artikel: z.artikel, grund: "Für diese Bestellung fehlt der Zeitraum" });
    else if (!z.modus) offen.push({ feld: "material.modus", artikel: z.artikel, grund: "Für diese Bestellung fehlt die Art: Aufenthalt oder täglich" });
  }
  const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: v, material: n.material, tag: t, gemeldet: l.gemeldet });
  return {
    vorlage: v,
    auftragnehmer: v ? AUFTRAGNEHMER[v] : "",
    // InfraGO imprime son Auftraggeber d'office ; les deux autres le tiennent
    // du Kunde de la Baustelle, et ne l'inventent pas quand il manque.
    auftraggeber: v === VORLAGE.INFRAGO ? AUFTRAGGEBER_INFRAGO : txt(n.kunde),
    name: txt(sakraName),
    tag: txt(wochentag),
    // Le formulaire ne porte que le QUANTIEME : « 15. » (InfraGO) ou « MO 15 »
    // (FWD). Le mois et l'annee sont dans le Kopf (manuels, repere 2).
    datum: t ? String(Number(t.slice(8, 10))) : "",
    buchstabe: buchstabeVon(buchstabe),
    von: txt(von), bis: txt(bis),
    pause: vorschauPause(von, bis),
    spalten, nurBemerkung,
    bemerkung: vorschauBemerkung({ material: n.material, tag: t, gemeldet: l.gemeldet, freitext: l.bemerkung }),
    offen,
  };
}

// ============================================================
//  LES EXPLICATIONS DE CHAQUE CHAMP — « Wozu · Landet auf »
//
//  Clause 231 : « CHAQUE champ porte une explication courte dans les cinq
//  langues ». Le dictionnaire vit ici, en ALLEMAND, et l'ecran le passe par
//  `tt()` : `lib/` et les modeles ne tirent jamais `i18n.js` (le demarrage est
//  mesure, banc « les 841 Ko ne partent plus au demarrage »).
//
//  `wozu` dit a quoi sert le champ. `landet` dit OU il atterrit sur le
//  document — c'est ce qui manquait le plus : personne ne savait, en tapant
//  une case, ce qu'elle allait imprimer.
// ============================================================
export const FELD_ERKLAERUNG = Object.freeze({
  kunde: Object.freeze({
    wozu: "Der Auftraggeber der Baustelle. Er entscheidet die Vorlage und die Buchstaben der Funktionen.",
    landet: "LNW Kopf · Auftraggeber",
  }),
  vorlage: Object.freeze({
    wozu: "Das Formular, das erzeugt wird. FSG ist das FWD-Formular mit „FSG GmbH“ als Auftragnehmer.",
    landet: "LNW Kopf · Spalten · Legende",
  }),
  anr: Object.freeze({
    wozu: "Die A-Nummer der Baumaßnahme, aus den Stammdaten der Baustelle.",
    landet: "LNW Kopf · Baumaßnahme (FWD) / Projekt (InfraGO)",
  }),
  ort: Object.freeze({
    wozu: "Ort oder Strecke der Baustelle, so wie der Auftraggeber sie nennt.",
    landet: "LNW Kopf · Ort / Strecke (FWD) / Einsatzort (InfraGO)",
  }),
  sapIh: Object.freeze({
    wozu: "Die SAP- oder IH-Nummer des Auftraggebers.",
    landet: "LNW Kopf · zur SAP / IH-Nummer",
  }),
  interneNr: Object.freeze({
    wozu: "Die interne Nr. / Objektnr. des Auftraggebers. Ihre Form ist noch von Wilfrid zu klären: sie wird im Panel des Wochenplans angegeben.",
    landet: "LNW Kopf · interne Nr. / Objektnr.",
  }),
  buendel: Object.freeze({
    wozu: "Alle weiteren vom Auftraggeber gelieferten Nummern. Jede Nummer eine Zeile.",
    landet: "LNW Kopf · Bündelmaßnahme zu",
  }),
  aar: Object.freeze({
    wozu: "Die AAR-Nummer, nur wenn sie bekannt ist. Sie wird nie geraten.",
    landet: "LNW Kopf · zur AAR Nummer",
  }),
  bahnstelle: Object.freeze({
    wozu: "Die Bahnstelle, nur wenn sie bekannt ist.",
    landet: "LNW Kopf · Bahnstelle",
  }),
  rahmenkostenstelle: Object.freeze({
    wozu: "Die Rahmenkostenstelle, nur wenn sie bekannt ist.",
    landet: "LNW Kopf · Rahmenkostenstelle",
  }),
  artikel: Object.freeze({
    wozu: "Das bestellte Material. Was die Vorlage als Spalte kennt, bekommt eine Spalte; alles andere steht in der Bemerkung.",
    landet: "LNW Materialspalte oder Bemerkung · nur Sakra-Zeile",
  }),
  menge: Object.freeze({
    wozu: "Die bestellte Menge der Baustelle. Meldet die Sakra mehr, ersetzt die gemeldete Menge sie und die Differenz wird benannt.",
    landet: "LNW Materialspalte · jeden Tag, an dem das Material da ist",
  }),
  zeitraum: Object.freeze({
    wozu: "Von wann bis wann das Material bestellt ist. Daraus kommt der Status jedes Tages.",
    landet: "LNW Bemerkung · Aufbau / Vorhaltung / Abbau",
  }),
  modus: Object.freeze({
    wozu: "Bleibt das Material auf der Baustelle (Aufenthalt) oder wird es jeden Tag auf- und abgebaut (täglich)?",
    landet: "LNW Bemerkung · Status des Tages",
  }),
  sakra: Object.freeze({
    wozu: "Die verantwortliche Person des Tages. Nur ihre Zeile trägt Material und Bemerkung.",
    landet: "LNW · erste Zeile des Tages",
  }),
  lnwBuchstabe: Object.freeze({
    wozu: "Der Buchstabe der Funktion nach der Legende dieser Vorlage. Leer lassen heißt: der Buchstabe des Kunden gilt.",
    landet: "LNW · beschäftigt als (FWD) / Tätigkeit (InfraGO)",
  }),
  personalnummer: Object.freeze({
    wozu: "Nur wenn der Auftraggeber dieser Person eine Nummer gegeben hat. Sie steht im Profil und wird hier nur gelesen.",
    landet: "LNW · Personalnummer (FWD/FSG)",
  }),
  gemeldet: Object.freeze({
    wozu: "Was die Sakra an diesem Tag wirklich genutzt hat. Mehr als bestellt ersetzt die Bestellung, weniger ändert nichts.",
    landet: "LNW Materialspalte · Bemerkung erklärt die Differenz",
  }),
  bemerkung: Object.freeze({
    wozu: "Freier Text der Sakra für diesen Tag. Er steht vor dem Status, nie an seiner Stelle.",
    landet: "LNW Bemerkung · Sakra-Zeile",
  }),
});

/** L'explication d'un champ, ou `null`. Un champ sans explication ne recoit
 *  pas une phrase generique : l'ecran n'affiche alors rien, et cela se voit. */
export function feldErklaerung(feld) {
  return FELD_ERKLAERUNG[txt(feld)] || null;
}
