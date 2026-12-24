// ============================================================
//  01.10.2026 · S4 (Wortlaut 268 et Wortlaut 274) — « NICHT ERHALTEN ».
//
//  CE QUE LE CONCEPT DEMANDE, mot pour mot (concept concret v1, §5) :
//  « Elle clique sur le matériel et indique : "Nicht erhalten". Le responsable
//  matériel reçoit une tâche contenant la Schicht, le lieu, l'équipement et la
//  personne concernée. Si l'équipement appartient à une Fremdfirma selon les
//  données du chantier, la tâche indique cette responsabilité ; l'app ne
//  suppose pas que Josan doit le fournir. Lorsque la remise est enregistrée,
//  la Sakra voit la mise à jour. Le même dossier suit le manque et sa
//  résolution dans les deux compas. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER EST PUR, ET IL EST LE SEUL JUGE.
//
//  La porte (`material/repository.js#nichtErhaltenMelden`) et l'écran (la
//  Sakra-Mappe) lisent les MÊMES fonctions : un second juge recopié dans
//  l'écran diverge au premier correctif, et c'est la loi de ce module depuis
//  `verbrauchFehler` (F1, 30.09). Aucune I/O, aucun `Date.now()` implicite :
//  l'instant arrive en argument, et un banc peut donc le fixer.
//
//  ────────────────────────────────────────────────────────────────────
//  LA CLÔTURE EST UN FAIT, PAS UN CLIC (§5 : « lorsque la remise est
//  enregistrée »).
//
//  Un signalement ne porte PAS de champ « erledigt ». Il se ferme quand le
//  magasin du matériel porte une REMISE à cette personne, pour cet
//  équipement, sur ce chantier, APRÈS l'heure du signalement — et pas une
//  seconde avant. C'est la « condition de clôture vérifiable » du §9, et
//  c'est la seule forme qui résiste à un badge qui s'éteint : si le magasin
//  n'a pas été lu, on ne sait rien, et `offeneMeldungen` rend `null` au lieu
//  d'une liste vide qui dirait « plus rien ne manque » (n°450).
//
//  ────────────────────────────────────────────────────────────────────
//  LA PROPRIÉTÉ N'EST PAS DEVINÉE.
//
//  `eigentum` vient du Zusatz de la cellule (`einsatzsteuerung/zusatz.js`,
//  champ `material`), et il vaut « josan », « fremd » ou « unbekannt ».
//  « unbekannt » N'EST PAS « Josan » : l'app ne suppose pas que Josan doit
//  fournir, et elle ne suppose pas non plus le contraire. Les trois états
//  voyagent jusqu'à la file de décision, qui change SA PHRASE selon l'état
//  (`textJeStand`) sans changer l'identifiant du fait.
// ============================================================
import { EIGENTUM_WERT, EIGENTUM_WERTE } from "../einsatzsteuerung/zusatz.js";
import { normName, mengeZahl, materialEngpass } from "./logic.js";
import { berlinTag } from "../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les trois motifs de refus de la porte, en allemand : ils sont RENDUS à
 *  l'écran, qui doit pouvoir les montrer AVANT le clic (règle A1 : l'écran
 *  refuse ce que la porte refuse). */
export const NICHT_ERHALTEN_FEHLER = Object.freeze({
  OHNE_ARTIKEL: "Ohne Ausrüstung kann nichts als nicht erhalten gemeldet werden",
  OHNE_PERSON: "Ohne Person kann nicht gemeldet werden, wer die Ausrüstung erwartet",
  OHNE_SCHICHT: "Ohne Schicht und ohne Baustelle fehlt der Meldung ihr Ort",
  OHNE_GRUND: "Ohne Grund wird eine Meldung nicht zurückgezogen",
  SCHON_DA: "Das Lager hat das Material inzwischen ausgegeben. Die Meldung ist damit erledigt",
});

/** L'état d'un signalement, tel que la LECTURE le calcule. Il n'est écrit
 *  nulle part : `erledigt` est un fait du magasin, pas une case cochée. */
export const NICHT_ERHALTEN_STAND = Object.freeze({
  OFFEN: "offen",
  ERLEDIGT: "erledigt",
  ZURUECKGEZOGEN: "zurueckgezogen",
});

/** La valeur de propriété, ramenée au vocabulaire fermé du Zusatz. Un mot
 *  inconnu devient `unbekannt` : il ne devient PAS « josan ». */
export function eigentumWertVon(v) {
  const s = txt(v).toLowerCase();
  return EIGENTUM_WERTE.includes(s) ? s : EIGENTUM_WERT.UNBEKANNT;
}

/** La propriété du MATÉRIEL de cette Schicht, lue dans le Zusatz de la
 *  cellule. `null` quand le Zusatz n'a pas été lu — et `null` n'est pas
 *  « unbekannt » : l'un dit « je n'ai pas regardé », l'autre « j'ai regardé
 *  et la Disposition ne l'a pas renseigné ». */
export function materialEigentum(zusatz) {
  if (!zusatz || typeof zusatz !== "object") return null;
  const eg = zusatz.eigentum;
  if (!eg || typeof eg !== "object") return null;
  return {
    wert: eigentumWertVon(eg.material),
    firma: txt(eg.firma) || null,
  };
}

/** LA CLÉ STABLE D'UN SIGNALEMENT : la Schicht et l'équipement.
 *
 *  Deux équipements manquants pour la même vacation sont DEUX manques, pas un
 *  seul : la clé porte donc les deux. Deux clics sur le même équipement de la
 *  même vacation rendent la même clé, et c'est ce qui fait qu'il n'y a jamais
 *  deux tâches (D1 du Gate Sweep).
 *
 *  Sans `sid`, la Schicht se nomme par sa cellule (`weekTag|block|tag`) ; sans
 *  cellule non plus, par le chantier et le jour. Jamais par la position seule
 *  (F1 : l'identité ne se dérive plus de la position). */
export function nichtErhaltenSchluessel(m) {
  if (!m || typeof m !== "object") return "";
  const artikel = txt(m.artikelId) || normName(m.artikel);
  if (!artikel) return "";
  const sid = txt(m.sid);
  if (sid) return `${sid}#${artikel}`;
  const zelle = [txt(m.weekTag), txt(m.block), txt(m.tag)].filter((x) => x !== "").join("|");
  if (zelle) return `${zelle}#${artikel}`;
  const ort = [normName(m.baustelle), txt(m.datum)].filter(Boolean).join("|");
  return ort ? `${ort}#${artikel}` : "";
}

/** LE JUGE DE LA PORTE. Rend le motif de refus, ou `null`. */
export function nichtErhaltenFehler(a) {
  const x = a && typeof a === "object" ? a : {};
  if (!txt(x.artikel) && !txt(x.artikelId)) return NICHT_ERHALTEN_FEHLER.OHNE_ARTIKEL;
  if (!txt(x.person)) return NICHT_ERHALTEN_FEHLER.OHNE_PERSON;
  if (!nichtErhaltenSchluessel(x)) return NICHT_ERHALTEN_FEHLER.OHNE_SCHICHT;
  return null;
}

/** La forme normalisée d'un signalement lu dans le magasin. */
export function meldungLesen(m) {
  if (!m || typeof m !== "object") return null;
  const schluessel = txt(m.schluessel) || nichtErhaltenSchluessel(m);
  if (!schluessel) return null;
  return {
    id: txt(m.id) || schluessel,
    schluessel,
    sid: txt(m.sid) || null,
    weekTag: txt(m.weekTag) || null,
    block: m.block == null ? null : txt(m.block),
    tag: m.tag == null ? null : txt(m.tag),
    datum: txt(m.datum) || null,
    beginn: txt(m.beginn) || null,
    baustelle: txt(m.baustelle) || null,
    artikel: txt(m.artikel) || null,
    artikelId: txt(m.artikelId) || null,
    menge: m.menge == null ? null : mengeZahl(m.menge),
    person: txt(m.person) || null,
    // Trois états, jamais deux : la propriété non lue reste `null`.
    eigentum: m.eigentum == null ? null : eigentumWertVon(m.eigentum),
    firma: txt(m.firma) || null,
    gemeldetAm: txt(m.gemeldetAm) || null,
    gemeldetVon: txt(m.gemeldetVon) || null,
    zurueckgezogen: m.zurueckgezogen === true,
    zurueckGrund: txt(m.zurueckGrund) || null,
    zurueckAm: txt(m.zurueckAm) || null,
    zurueckVon: txt(m.zurueckVon) || null,
  };
}

/** Le même article ? Par son identifiant quand les deux en portent un, par son
 *  nom normalisé sinon. On ne compare JAMAIS un identifiant à un nom : ce
 *  serait apparier deux populations.
 *
 *  BUGS-947 · S176-5 — ET LE NOM D'UN MOUVEMENT SE DEMANDE AU CATALOGUE.
 *  Un `ausgabe` deja en base ne porte QUE son `artikelId` : ni `name`, ni
 *  `artikel`. Quand le signalement, lui, n'a pas d'`artikelId` — le cas d'une
 *  saisie faite depuis l'ecran de la Schicht —, la comparaison retombait sur
 *  les noms et comparait un nom a du VIDE : elle ne pouvait jamais etre vraie.
 *  Aucune remise ne fermait plus ces signalements : ils restaient OFFEN pour
 *  toujours, et la cloche de la Materialverwaltung avec eux.
 *
 *  `nameVonId` est la fiche du catalogue, passee par l'appelant. Sans elle, le
 *  juge se comporte exactement comme avant — on ne DEVINE pas un nom. */
function gleicherArtikel(m, b, nameVonId = null) {
  const mi = txt(m.artikelId), bi = txt(b.artikelId);
  if (mi && bi) return mi === bi;
  const mn = normName(m.artikel);
  const bRoh = txt(b.name || b.artikel)
    || (bi && nameVonId ? txt(nameVonId.get(bi)) : "");
  return !!mn && mn === normName(bRoh);
}

/** La table `artikelId → nom` du catalogue, ou `null` quand il n'a pas ete lu. */
function katalogNamen(inventar) {
  if (!Array.isArray(inventar)) return null;
  const m = new Map();
  for (const a of inventar) {
    if (!a || a.id == null) continue;
    const n = txt(a.name);
    if (n) m.set(txt(a.id), n);
  }
  return m.size ? m : null;
}

/**
 * LA REMISE QUI FERME LE MANQUE (§5 : « Lorsque la remise est enregistrée »).
 *
 * Une sortie (`ausgabe`) du magasin, pour CET équipement, vers CETTE personne,
 * sur CE chantier quand le signalement en nomme un, et datée APRÈS le
 * signalement. Un mouvement antérieur ne ferme rien : c'est justement celui
 * que la personne dit n'avoir pas reçu.
 *
 * @returns le mouvement, ou `null` si aucun ne répond ; `undefined` JAMAIS.
 */
export function uebergabeFuer(meldung, bewegungen, { inventar = null, now = null } = {}) {
  const liste = uebergabenFuer(meldung, bewegungen, { inventar, now });
  if (!liste) return null;
  const soll = mengeZahl(meldungLesen(meldung).menge);
  // ------------------------------------------------------------
  //  11.11.2026 · REVUE DU MODULE — UNE REMISE PARTIELLE NE FERME PAS UN
  //  MANQUE ENTIER.
  //
  //  Le juge vérifiait l'équipement, la personne, le chantier et l'heure, et
  //  ne regardait JAMAIS la quantité. Mesuré : « 6 Warnwesten nicht
  //  erhalten » + une `ausgabe` de 1 une heure plus tard → `erledigt`, la
  //  tâche de la Materialverwaltung disparue et la pastille du menu éteinte,
  //  avec cinq vestes toujours manquantes.
  //
  //  Le SENS du correctif est écrit par la maison, pas par moi : décision 38
  //  (« le défaut penche du côté qui garde la trace ») et n°450 (jamais « une
  //  liste vide qui dirait plus rien ne manque »). La remise qui ferme est
  //  donc celle où le CUMUL atteint la quantité signalée.
  //
  //  DEUX GARDES SYMÉTRIQUES, pour qu'aucun manque ne reste ouvert pour
  //  toujours : un signalement sans quantité se ferme à la PREMIÈRE remise
  //  (on ne devine pas un manque de six quand personne n'a dit combien), et
  //  une remise sans quantité lisible couvre le reste (inconnu ne devient pas
  //  zéro — c'est la règle S169-4 de la maison).
  // ------------------------------------------------------------
  if (soll == null || !(soll > 0)) return liste[0] || null;
  let kumuliert = 0;
  for (const b of liste) {
    const m = mengeZahl(b.menge);
    if (m == null) return b;              // inconnu ≠ zéro : elle couvre le reste
    kumuliert = Math.round((kumuliert + m) * 100) / 100;
    if (kumuliert >= soll) return b;      // CELLE-LÀ ferme le manque
  }
  return null;
}

/** Les remises qui COMPTENT pour ce signalement, de la plus ancienne à la
 *  plus récente — `null` si le magasin n'a pas été lu. Même juge pour tous
 *  les lecteurs : l'équipement, la personne, le chantier quand le
 *  signalement en nomme un, et l'heure APRÈS le signalement. */
export function uebergabenFuer(meldung, bewegungen, { inventar = null, now = null } = {}) {
  const m = meldungLesen(meldung);
  if (!m || !Array.isArray(bewegungen)) return null;
  // BUGS-947 · S176-5 — le catalogue, quand l'appelant l'a lu : il donne au
  // mouvement le nom que la base ne stocke pas.
  const nameVonId = katalogNamen(inventar);
  const person = normName(m.person);
  const ort = normName(m.baustelle);
  const seit = m.gemeldetAm || "";
  const treffer = [];
  const heute = now instanceof Date && !Number.isNaN(now.getTime()) ? berlinTag(now) : ""; // BA-05 · A6
  for (const b of bewegungen) {
    if (!b || typeof b !== "object") continue;
    if (txt(b.typ) !== "ausgabe") continue;
    // BA-05 · A6 : une sortie annulée, fehlgeschlagen, ou seulement planifiée (`geplantFuer` après le jour de Berlin de `now`) n'a rien remis — elle ne ferme pas le manque.
    // Sans `now` (fichier pur, pas d'horloge implicite), une sortie planifiée ne compte pas : le manque reste ouvert plutôt que fermé à tort.
    if (b.storniert || b.fehlgeschlagen) continue;
    if (txt(b.geplantFuer) && !(heute && txt(b.geplantFuer).slice(0, 10) <= heute)) continue;
    if (person && normName(b.empfaenger) !== person) continue;
    if (ort && normName(b.baustelle) !== ort) continue;
    if (!gleicherArtikel(m, b, nameVonId)) continue;
    const ts = txt(b.ts);
    if (seit && ts && ts <= seit) continue;
    // Sans horodatage, la remise n'est pas DATÉE : on ne peut pas dire qu'elle
    // a suivi le signalement, et une remise d'hier fermerait le manque
    // d'aujourd'hui. Elle ne compte donc pas.
    if (seit && !ts) continue;
    treffer.push(b);
  }
  // L'ordre de l'ancien juge, conservé : il rendait la remise de `ts` le plus
  // petit, et une remise sans `ts` (cas d'un signalement sans heure) passait
  // donc devant.
  treffer.sort((a, b) => txt(a.ts).localeCompare(txt(b.ts)));
  return treffer;
}

/** CE QUI EST ARRIVÉ, ET CE QUI MANQUE ENCORE — pour que la file et la
 *  Sakra-Mappe puissent dire « noch 5 von 6 » au lieu de faire disparaître le
 *  manque ou de le montrer entier. `offen`/`gemeldet` valent `null` quand le
 *  signalement n'a pas dit combien. `null` quand le magasin n'a pas été lu. */
export function erhalteneMenge(meldung, bewegungen, { inventar = null, now = null } = {}) {
  const liste = uebergabenFuer(meldung, bewegungen, { inventar, now });
  if (!liste) return null;
  const soll = mengeZahl(meldungLesen(meldung).menge);
  const erhalten = Math.round(liste.reduce((s, b) => s + (mengeZahl(b.menge) || 0), 0) * 100) / 100;
  return { erhalten,
    offen: soll == null || !(soll > 0) ? null : Math.max(0, Math.round((soll - erhalten) * 100) / 100),
    gemeldet: soll == null || !(soll > 0) ? null : soll };
}

/** L'état d'un signalement, face au magasin d'aujourd'hui. */
export function meldungStand(meldung, bewegungen, { inventar = null, now = null } = {}) {
  const m = meldungLesen(meldung);
  if (!m) return null;
  if (m.zurueckgezogen) return NICHT_ERHALTEN_STAND.ZURUECKGEZOGEN;
  return uebergabeFuer(m, bewegungen, { inventar, now })
    ? NICHT_ERHALTEN_STAND.ERLEDIGT : NICHT_ERHALTEN_STAND.OFFEN;
}

/**
 * LES SIGNALEMENTS ENCORE OUVERTS.
 *
 * `null` quand le magasin n'a pas été lu — ni la liste des signalements, ni
 * celle des mouvements. « Pas encore lu », « lu et vide » et « lu » sont trois
 * états distincts : rendre `[]` ici ferait disparaître la règle de la file
 * sans un mot, et l'écran dirait « plus rien ne manque ».
 */
export function offeneMeldungen(meldungen, bewegungen, { inventar = null, now = null } = {}) {
  if (!Array.isArray(meldungen)) return null;
  if (!Array.isArray(bewegungen)) return null;
  const out = [];
  for (const roh of meldungen) {
    const m = meldungLesen(roh);
    if (!m) continue;
    if (meldungStand(m, bewegungen, { inventar, now }) !== NICHT_ERHALTEN_STAND.OFFEN) continue;
    out.push(m);
  }
  // Un ordre STABLE, pour que deux lectures du même magasin rendent la même
  // file : l'heure du signalement, puis sa clé.
  out.sort((a, b) => txt(a.gemeldetAm).localeCompare(txt(b.gemeldetAm))
    || a.schluessel.localeCompare(b.schluessel));
  return out;
}

// ------------------------------------------------------------
//  LA SOURCE DE LA FILE UNIQUE.
//
//  ELLE N'OUVRE PAS UNE SEIZIÈME RÈGLE. `material_nicht_bereit` dit déjà le
//  fait — « le matériel prévu pour la Schicht n'est pas mis à disposition » —
//  et elle appartient à la Materialverwaltung, sur l'écran `material`, avec
//  son ancre au registre de campagne. Ce que la maison lui a toujours
//  manqué, c'est un PRODUCTEUR : sa source `materialNichtBereit` n'était
//  écrite par personne, et la règle était donc juste sans que rien ne
//  l'appelle (doctrine « le déclencheur manquant »). Le voici.
//
//  La forme NOMMÉE passe devant le simple compte, comme `ln_fehlt` le fait
//  depuis Wortlaut 266 : une règle, deux sources, un seul fait.
//
//  L'IDENTITÉ DU FAIT. `objektSchluessel` lit `sid`, puis `id`, puis le nom.
//  Poser le `sid` de la Schicht ici fondrait DEUX équipements manquants d'une
//  même vacation en un seul fait, et la Materialverwaltung ne recevrait
//  qu'une tâche pour deux manques. La source nomme donc son objet par `id`
//  (la clé stable Schicht + équipement) et laisse `sid` vide ; la Schicht
//  reste lisible par `baustelle`, `tag` et `beginn`, que l'entrée porte déjà.
//  Changer l'ordre de `objektSchluessel` aurait déplacé l'identité de
//  `pflicht_vor_einsatz`, qui pose les deux champs : on ne touche pas à une
//  identité qu'un autre fait porte déjà.
// ------------------------------------------------------------

/** La propriété de l'équipement, traduite en `stand` de la file. Trois états
 *  nommés, et un quatrième qui n'en est pas un : « josan » n'a pas de
 *  variante, parce que la phrase de base de la règle le dit déjà. */
export const STAND_JE_EIGENTUM = Object.freeze({
  [EIGENTUM_WERT.JOSAN]: "",
  [EIGENTUM_WERT.FREMD]: "fremd",
  [EIGENTUM_WERT.UNBEKANNT]: "unbekannt",
  ungemessen: "eigentum_ungemessen",
});

/**
 * Les objets de la source `nichtErhaltenGemeldet`.
 *
 * @returns {Array|null} `null` quand le magasin n'a pas été lu.
 */
export function materialNichtErhaltenQuelle(meldungen, bewegungen, { inventar = null, now = null } = {}) {
  // NUIT 21.11 · le catalogue et l'instant voyagent jusqu'au juge (S176-5, BA-05 · A6) : sans eux, la remise
  // enregistrée ne fermait le manque ni dans la Mappe ni dans la file de la Materialverwaltung.
  const offen = offeneMeldungen(meldungen, bewegungen, { inventar, now });
  if (offen === null) return null;
  return offen.map((m) => ({
    // LE NOM QUE L'ÉCRAN MONTRE EST L'ÉQUIPEMENT, ET IL VA DANS `title`.
    // MESURÉ : `objektLesen` (entscheidungen.js) lit les noms dans un ordre
    // FIXE — `title`, `baustelle`, `name`, `titel` — et s'arrête au premier
    // rempli. Posé dans `name` à côté d'un `baustelle` rempli, l'équipement
    // n'aurait JAMAIS été affiché : la tâche de la Materialverwaltung aurait
    // porté le nom du chantier à la place du matériel manquant. Le banc l'a
    // attrapé au premier tour, et S2 avait écrit l'avertissement.
    title: m.artikel || m.artikelId || "",
    id: m.schluessel,
    baustelle: m.baustelle || "",
    tag: m.datum || "",
    beginn: m.beginn || "",
    person: m.person || "",
    autor: m.gemeldetVon || "",
    zeit: m.gemeldetAm || "",
    // L'ÉTAT QUE LA SOURCE RAPPORTE : la propriété de l'équipement. La règle
    // en tire SA phrase (`textJeStand`) sans changer l'identifiant du fait.
    // `josan` ne porte pas de variante : c'est le cas que la phrase de base
    // décrit déjà. Et « pas lu » n'est PAS « lu et pas renseigné » : le Zusatz
    // absent (`null`) dit l'un, `unbekannt` dit l'autre, et la file les
    // distingue parce que le geste à faire n'est pas le même — ouvrir la
    // cellule, ou appeler la Disposition.
    stand: STAND_JE_EIGENTUM[m.eigentum === null ? "ungemessen" : m.eigentum] || "",
    grund: m.eigentum === EIGENTUM_WERT.FREMD && m.firma
      ? `Fremdfirma: ${m.firma}` : "",
  }));
}

// ------------------------------------------------------------
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LA SOURCE `materialNichtBereit`.
//
//  « Les menus c'est incomplet, les notifications sont manquantes. » La règle
//  `material_nicht_bereit` lit deux sources, la forme nommée d'abord
//  (`nichtErhaltenGemeldet`), le repli ensuite (`materialNichtBereit`). Le
//  repli n'avait aucun écrivain, et la coque du menu ne posait ni l'une ni
//  l'autre : la pastille « material » ne pouvait rien compter.
//
//  CE QUE « PAS PRÊT » VEUT DIRE, ET D'OÙ C'EST LU. Deux populations, et
//  aucune n'est inventée ici :
//   · le PLAN demande un matériel que le Lager ne couvre pas, pour un
//     chantier qui n'est pas fini. C'est `logic.js#materialEngpass`, l'alerte
//     que l'écran Material montre déjà à l'Einsatzplaner (elle croise le plan
//     avec `artikelStand`, et elle saute les jours où personne n'est sur le
//     chantier) : l'ancre du registre de cette règle s'appelle d'ailleurs
//     `material-engpass-avant-einsatz` ;
//   · la VOIE signale « nicht erhalten » : c'est `materialNichtErhaltenQuelle`,
//     au-dessus, objet pour objet, avec la même clé.
//
//  POURQUOI LES DEUX DANS UNE SEULE SOURCE. La file prend la PREMIÈRE source
//  qui a répondu (`entscheidungen.js#roheFile`). Les deux tiroirs arrivent de
//  la même lecture du magasin (`materialRepository.uebersicht`) : si l'hôte
//  posait `nichtErhaltenGemeldet` à côté, une liste vide de signalements
//  ferait taire toute pénurie du plan. Le menu pose donc CETTE source seule,
//  qui porte les deux ; l'identifiant d'un signalement y est celui que la
//  Sakra-Mappe et l'écran Material lui donnent déjà.
//
//  `null` QUAND QUELQUE CHOSE N'EST PAS LU : le magasin (`inventar`,
//  `bewegungen`, `nichtErhalten`), le plan (`weeks`), ou l'instant (`now`,
//  qui arrive de l'appelant : ce fichier n'a pas d'horloge). Jamais une
//  liste vide pour une lecture qui n'a pas eu lieu.
// ------------------------------------------------------------
/**
 * @returns {Array|null}
 */
export function materialNichtBereitQuelle({ inventar, bewegungen, nichtErhalten, weeks, now } = {}) {
  if (!Array.isArray(inventar) || !Array.isArray(bewegungen) || !Array.isArray(weeks)) return null;
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) return null;
  const gemeldet = materialNichtErhaltenQuelle(nichtErhalten, bewegungen, { inventar, now });
  if (gemeldet === null) return null;
  const engpass = materialEngpass(inventar, bewegungen, weeks, { now }).map((e) => ({
    // L'équipement est le nom que l'écran montre (`title` d'abord, voir
    // `materialNichtErhaltenQuelle`) ; le chantier reste son champ.
    title: e.name || "",
    id: `engpass|${normName(e.name)}|${normName(e.baustelle)}`,
    baustelle: e.baustelle || "",
    // Le premier jour planifié du besoin : la file en tire le départ proche.
    tag: e.dateIso || "",
    beginn: "", person: "", autor: "", zeit: "", grund: "", stand: "",
  }));
  return [...engpass, ...gemeldet];
}
