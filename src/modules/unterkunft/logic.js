// ============================================================
//  UNTERKUNFT — cahier §9 (Bloc 3.1), logique PURE.
//
//  « Adresse, Baustelle, distance, occupants, périodes, fin de contrat,
//    coût, capacité, taux d'occupation. Une colonne 🏠 à côté de chaque
//    Mitarbeiter dans le plan. Et le repérage de ce qui coûte pour rien :
//    logements vides, sous-occupés, devenus inutiles après un changement
//    de planning, contrats qui expirent. »
//
//  Forme d'une Unterkunft :
//    { id, name, adresse, baustelle, entfernungKm, plaetze, kostenMonat,
//      vertragsEnde,                    — "YYYY-MM-DD" ou "" (sans terme)
//      belegungen: [{ maId, name, von, bis }] }   — périodes d'occupation
// ============================================================
import { clean, euro, gleicherName, zahlAusDe } from "../../lib/format.js"; /** Z3 (25.12) : une Unterkunft sans nom se dit, jamais « undefined ». */ export const ukName = (u) => (u && u.name) || "Unterkunft ohne Namen";
// 05.09.2026 · S98 — `bettKonfliktSatz` est la phrase de l'ÉCRAN : elle se dit
// dans la langue du lecteur. Les autres logic.js du dépôt (abschluss,
// kraftstoff, notifications) importent déjà `tt` pour la même raison.
import { tt } from "../../i18n.js";
// 24.09.2026 · n°453 — `berlinDatum` : le titre d'une cloche dit la DATE,
// jamais un compte à rebours. Voir le pavé devant `vertragGlockeTitel`.
import { isoDay, heuteIso, berlinDatum } from "../../lib/dates.js";
import { naehe } from "../../lib/geoNaehe.js";
import { schalterAn } from "../../lib/schalterKarte.js";   // UK-05 : unterkunft:miete_anteilig (AUS)   // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, posé par backendFlag.js (readFromKarte) — mêmes valeurs, même contrat (carte[clé] === "an"), plus aucun chemin statique vers le magasin depuis le graphe de la règle. Comme P76. Ligne REMPLACÉE : le compte de lignes ne bouge pas.

/* ------------------------------------------------------------
 *  BUGS-947 · S196 — UN NOMBRE ALLEMAND SE LIT AVEC UN ANALYSEUR,
 *  PAS AVEC `+x`. LA LECTURE A DEMENAGE.
 *
 *  `+"1.150,50"` vaut NaN, `NaN || 0` vaut 0, et ce zero s enregistrait
 *  comme une MESURE. La regle n a pas bouge — une absence et un zero ne
 *  disent pas la meme chose, donc ce qui n est pas un nombre rend `null`,
 *  jamais 0 — mais la FONCTION, elle, a bouge : trois lots l avaient
 *  recopiee le meme jour, faute d avoir le droit de toucher `src/lib/**`.
 *  Elle vit maintenant dans `src/lib/format.js`, avec son histoire et le
 *  pourquoi de son nom (un `zahlDe` prive de `kraftstoff` fait l INVERSE).
 *  Une seule lecture pour les 57 points d appel.
 * ---------------------------------------------------------- */

const tag = (d) => (d instanceof Date ? isoDay(d) : String(d || "").slice(0, 10));

/** Une période couvre-t-elle ce jour ? Bornes incluses ; sans `bis` : ouvert. */
export const deckt = (b, datum) => {
  const t = tag(datum);
  return !!(b && b.von && t >= b.von && (!b.bis || t <= b.bis));
};

/** Les occupants d'une Unterkunft à une date. */
export function belegungAm(u, datum) {
  return ((u && u.belegungen) || []).filter((b) => deckt(b, datum));
}

// ------------------------------------------------------------
//  04.09.2026, ronde ABC — DÉCISION C1 DE PROPRIETAIRE : LES LITS SE NOMMENT,
//  ET L'OCCUPATION SE COMPTE PAR LIT ET PAR NUIT — MAIS ELLE N'INTERDIT
//  JAMAIS RIEN.
//
//  Le module comptait des PLACES (`plaetze`, un nombre) : « six places »
//  ne dit pas QUI dort où, et deux hommes se retrouvaient au même lit sans
//  que personne ne puisse le lire. La maison nomme donc ses lits — B1…Bn
//  par défaut, ou les noms que la maison porte elle-même (`betten`, pour
//  « Zimmer 2 links » ou « Container A ») — et une Belegung peut dire sur
//  lequel elle dort.
//
//  LA RÈGLE 15 TIENT (« alerte, jamais blocage »), et Proprietaire l'a
//  confirmée : un lit déjà pris n'est PAS un refus. Le chantier tourne la
//  nuit, un homme arrive à 23 h, et une porte qui dit « non » à 23 h
//  n'aide personne — elle fait saisir le séjour ailleurs, ou pas du tout.
//  Ce qui manquait n'était pas un verrou : c'était la PHRASE, écrite au
//  Verlauf et sonnée au profil Unterkunft, « B3 belegt 14.–18.09 ».
// ------------------------------------------------------------

/** Les lits d'une maison, nommés. Sans champ `betten`, ce sont B1…B{plaetze}
 *  — la lecture rétrocompatible de tout le parc déjà saisi. */
export function bettenListe(u) {
  const roh = (u && u.betten) || null;
  if (Array.isArray(roh) && roh.length)
    return roh.map((b, i) => clean(typeof b === "string" ? b : (b && b.name)) || `B${i + 1}`);
  const n = Math.max(0, +((u && u.plaetze) || 0));
  return Array.from({ length: n }, (_, i) => `B${i + 1}`);
}

// ============================================================
//  12.10.2026 · n°480 (constat VT2609 n°25) — LE SÉLECTEUR NE PROPOSAIT JAMAIS
//  LES LITS QUE LA MAISON PORTE DÉJÀ.
//
//  `bettenListe` est le CATALOGUE : les noms que la maison s'est donnés
//  (`u.betten`), sinon B1…B{plaetze}. Mais le parc réel, semé par l'import,
//  porte des Belegungen dont le lit s'appelle « M06 », « M09 », « M10 » —
//  nommés d'après l'homme qui y dort — et aucun écran ne remplit `u.betten`.
//  Le sélecteur de « + einquartieren » ne proposait donc QUE B1…B8 : impossible
//  de viser le lit « M06 », donc impossible de voir l'avertissement de la
//  règle 15 (« B3 belegt 14.–18.09 »), qui est pourtant toute la raison du
//  champ. Un avertissement qu'aucun geste ne peut déclencher n'existe pas.
//
//  LE CATALOGUE NE CHANGE PAS, et c'est important : `bettenListe` reste la
//  réponse à « quels lits cette maison a-t-elle ? ». Ce qui s'ajoute est la
//  réponse à « quels noms de lit cette maison connaît-elle ? », catalogue PLUS
//  ce que les séjours écrivent. Le second usage est celui d'un sélecteur, le
//  premier celui d'un compte de places.
// ============================================================
/** Les noms de lit qu'une maison CONNAÎT : son catalogue d'abord, dans son
 *  ordre, puis les noms que portent ses Belegungen et que le catalogue ignore.
 *  Les séjours viennent de `u.belegungen` quand on ne passe rien. */
export function bettenNamen(u, belegungen = null) {
  const katalog = bettenListe(u);
  const gesehen = new Set(katalog.map((b) => clean(b).toLowerCase()));
  const dazu = [];
  for (const b of (Array.isArray(belegungen) ? belegungen : ((u && u.belegungen) || []))) {
    const name = clean(b && b.bett);
    if (!name || gesehen.has(name.toLowerCase())) continue;
    gesehen.add(name.toLowerCase());
    dazu.push(name);
  }
  return [...katalog, ...dazu.sort((a, b) => a.localeCompare(b))];
}

/** Deux SÉJOURS se chevauchent-ils ? Une seule autorité du chevauchement dans
 *  ce module : `zeitraumUeberlappt` (plus bas, elle prend quatre bornes) — on
 *  ne réécrit pas la comparaison, on lui donne les bornes de deux objets. */
export const belegungenUeberlappen = (a, b) =>
  zeitraumUeberlappt(a && a.von, a && a.bis, b && b.von, b && b.bis);

/** Les nuits communes de deux périodes, en texte lisible « 14.09.–18.09. » —
 *  la phrase que l'AVERTISSEMENT porte. Rendue en ISO : la mise en forme
 *  appartient à l'écran, la trace garde la date brute. */
export function ueberlappungZeitraum(a, b) {
  if (!belegungenUeberlappen(a, b)) return null;
  const von = [tag(a && a.von), tag(b && b.von)].sort().pop();
  const enden = [tag(a && a.bis) || null, tag(b && b.bis) || null].filter(Boolean).sort();
  return { von, bis: enden.length ? enden[0] : "" };
}

/** LES OCCUPATIONS QUI PARTAGENT LE MÊME LIT SUR LES MÊMES NUITS.
 *  Rend une liste (jamais une exception) : c'est un AVERTISSEMENT, pas un
 *  refus. Une Belegung sans lit nommé ne heurte personne — on ne devine pas
 *  où dort quelqu'un qui ne l'a pas dit. */
export function bettKonflikte(u, kandidat, { ausser = null } = {}) {
  const bett = clean(kandidat && kandidat.bett);
  if (!bett) return [];
  // BUGS-947 · S198-2 — « B3 » ET « b3 » NE SE HEURTAIENT JAMAIS. La
  // comparaison était sensible à la casse, alors que `bettenNamen` met les
  // noms en minuscules : deux hommes pouvaient dormir dans le même lit les
  // mêmes nuits sans qu'une phrase le dise, pour une majuscule. Un lit est
  // un lit quelle que soit la main qui l'a tapé.
  const gleich = (x) => clean(x).toLowerCase() === bett.toLowerCase();
  return ((u && u.belegungen) || [])
    .filter((b) => b && b.id !== ausser && gleich(b.bett) && belegungenUeberlappen(b, kandidat))
    .map((b) => ({ belegungId: b.id, wer: b.name || b.maId || "—",
      ...(ueberlappungZeitraum(b, kandidat) || { von: b.von, bis: b.bis || "" }) }));
}

// ============================================================
//  05.09.2026 · S53 — LE MÊME HOMME DANS DEUX MAISONS, ET PAS UN MOT.
//
//  Mesuré à l'écran (S53, « Das Bett folgt dem Plan ») : deux têtes logées
//  au Lindenweg 14→30.09 sont einquartiert à la Rosenstraße 14→18.09. Les
//  DEUX cartes les listent, les mêmes nuits, et l'application ne dit RIEN —
//  ni au geste, ni sur la ligne, ni au Verlauf, ni à la cloche. Deux loyers
//  pour un seul corps, cinq nuits durant. Le mesureur a dû se demander si le
//  défaut venait de son geste : rien à l'écran ne tranchait.
//
//  La maison connaît pourtant la règle : `tagSetzen` (repository.js) la
//  porte noir sur blanc — « choisir un logement ferme proprement la période
//  couvrante d'un AUTRE logement (l'homme a déménagé) ». La porte
//  jour-par-jour de l'Einsatztabelle déménage ; le formulaire
//  « einquartieren » de la carte, lui, empilait en silence.
//
//  RÈGLE 15 TENUE (Proprietaire, 04.09) : ALERTE, JAMAIS BLOCAGE. On n'invente
//  pas un refus — l'homme dort quelque part ce soir, et une porte qui dit
//  non à 23 h fait saisir le séjour nulle part. On écrit le séjour, et on
//  DIT le fait, exactement comme `bettKonflikte` le fait pour un lit.
//
//  Différence avec `bettKonflikte` : celui-ci ne regarde qu'UNE maison et
//  exige un lit nommé. Ici, la PERSONNE est la clé (`maId` d'abord, sinon le
//  nom normalisé — `gleicherName`, comme partout dans le module depuis le
//  n°319), et on regarde TOUTES les autres maisons.
// ============================================================

/** Est-ce la même tête ? `maId` quand les deux l'ont, sinon le nom normalisé
 *  — la même autorité que `belegen` (n°319) et `tagSetzen`. */
export function selbeKopf(a, b) {
  if (!a || !b) return false;
  if (a.maId && b.maId) return a.maId === b.maId;
  return !!clean(a.name) && gleicherName(a.name, b.name);
}

/** LES SÉJOURS DE LA MÊME TÊTE DANS UNE AUTRE MAISON, LES MÊMES NUITS.
 *  Rend une liste (jamais une exception) : c'est un AVERTISSEMENT, pas un
 *  refus — règle 15. `ausserHaus` est la maison où l'on écrit ; `ausser`
 *  l'occupation qu'on modifie (elle ne se heurte pas elle-même). */
export function hausKonflikte(unterkuenfte = [], kandidat = null,
  { ausserHaus = null, ausser = null } = {}) {
  if (!kandidat || !kandidat.von) return [];
  const treffer = [];
  for (const u of unterkuenfte || []) {
    if (!u || u.id === ausserHaus) continue;
    for (const b of u.belegungen || []) {
      if (!b || b.id === ausser) continue;
      if (!selbeKopf(b, kandidat)) continue;
      if (!belegungenUeberlappen(b, kandidat)) continue;
      treffer.push({ unterkunftId: u.id, haus: u.name || "—", belegungId: b.id,
        wer: b.name || b.maId || "—", bett: clean(b.bett) || "",
        ...(ueberlappungZeitraum(b, kandidat) || { von: b.von, bis: b.bis || "" }) });
    }
  }
  return treffer;
}

/** La phrase de la MAISON (Verlauf, cloche) : « Lindenweg 7 belegt
 *  2026-09-14–2026-09-18 · P-KETTE-S54-1 ». En allemand, comme toute trace :
 *  deux lecteurs doivent lire le même fait. */
export function hausWarnungText(konflikte = []) {
  const k = (konflikte || []).filter(Boolean);
  if (!k.length) return "";
  return k.map((x) => `${x.haus} belegt ${x.von}${x.bis ? "–" + x.bis : "–offen"} · ${x.wer}`)
    .join(" · ");
}

/** La MÊME phrase pour l'écran, dans la langue du lecteur (leçon S98 : un
 *  motif allemand sur un écran français est une signature d'échec). Elle
 *  nomme les trois choses sans lesquelles l'avertissement ne sert à rien :
 *  l'autre maison, les nuits communes, et ce que ça coûte. */
export function hausKonfliktSatz(konflikte = []) {
  const k = (konflikte || []).filter(Boolean);
  if (!k.length) return "";
  return "⚠ " + tt("schläft dieselben Nächte auch hier") + " · "
    + k.map((x) => `${x.haus} · ${datumDe(x.von) || "?"}–${datumDe(x.bis) || tt("offen")}`).join(" · ")
    + " — " + tt("zweimal Miete für denselben Kopf");
}

/** La phrase de l'avertissement, une seule fois écrite : « B3 belegt
 *  2026-09-14–2026-09-18 · Max Mustermann ». Elle NOMME le lit, les nuits et
 *  la personne déjà là — un avertissement qui ne nomme rien ne sert à rien. */
// ============================================================
//  PR-dispo-c-09 (r28, 11.11.2026) — LA MAISON PLEINE SE DIT AU GESTE.
//  `belegen` ne pesait que le lit NOMMÉ et les AUTRES maisons : trois
//  séjours sur une maison d'une place passaient « Belegt ✓ ». Règle 15 :
//  ALERTE, JAMAIS BLOCAGE — le séjour s'écrit, la phrase part avec lui.
//  `platzBelegung` : le plus grand nombre de séjours DÉJÀ là une même nuit
//  de la période du candidat (sans `bis` : 62 nuits, horizon de la phrase).
// ============================================================
export function platzBelegung(u, kandidat, { ausser = null } = {}) {
  const von = tag(kandidat && kandidat.von);
  if (!u || !von) return 0;
  const bis = tag(kandidat.bis) || null;
  const andere = ((u && u.belegungen) || []).filter((b) => b && b.id !== ausser && b.id !== (kandidat && kandidat.id)
    && zeitraumUeberlappt(b.von, b.bis, von, bis || ""));
  let max = 0;
  const d = new Date(von + "T12:00:00Z");
  for (let i = 0; i < 400; i++) {
    const t = d.toISOString().slice(0, 10);
    if (bis ? t > bis : i >= 62) break;
    const n = andere.filter((b) => deckt(b, t)).length;
    if (n > max) max = n;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return max;
}
export function platzWarnungText(u, schonDa = 0) {
  const p = +(u && u.plaetze) || 0;
  return p > 0 && schonDa >= p ? `Haus voll: ${schonDa + 1}/${p} Plätze in diesem Zeitraum` : "";
}

export function bettWarnungText(bett, konflikte = []) {
  if (!konflikte.length) return "";
  return konflikte
    .map((k) => `${bett} belegt ${k.von}${k.bis ? "–" + k.bis : "–offen"} · ${k.wer}`)
    .join(" · ");
}

// ============================================================
//  05.09.2026 · S98 — LA MÊME PHRASE, POUR L'ÉCRAN CETTE FOIS.
//
//  `bettWarnungText` est la phrase de la MAISON : elle part au Verlauf et
//  dans la cloche, en allemand, et elle y reste — une trace ne se traduit
//  pas, sinon deux lecteurs ne lisent plus le même fait.
//
//  Mais Marlène lit son téléphone en français, et S98 le dit noir sur
//  blanc : « le motif affiché en allemand sur un écran français » est une
//  signature d'échec. L'écran recompose donc la même phrase à partir des
//  MÊMES données brutes — un seul mot y est de la langue, et il passe par
//  `tt()`. Le reste (le lit, les dates, le nom) est de la donnée : elle ne
//  se traduit pas non plus.
//
//  Elle nomme les trois choses sans lesquelles un avertissement ne sert à
//  rien : le lit, les nuits, et qui dort déjà là.
// ============================================================
//  ------------------------------------------------------------
//  06.09.2026 · S98, CONFIRMATION À L'ÉCRAN — LA PHRASE PARLAIT ENCORE
//  ALLEMAND, ET POUR UNE RAISON MESURABLE.
//
//  La recomposition ci-dessus était juste dans son principe et sans effet
//  dans les faits : `tt("schon belegt")` — la clef n'est à AUCUN catalogue
//  (0 occurrence dans `i18n.auto.js`, 0 dans `i18n.js`), et `tt()` rend la
//  chaîne INCHANGÉE quand elle manque (i18n.js l.2718). Un lecteur français
//  lisait donc « ⚠ B2 schon belegt · … » : mot pour mot la signature
//  d'échec que S98 nomme. `tt("offen")`, lui, EXISTE — mais au sens « en
//  attente » (une demande), pas « fin ouverte » (un séjour) : traduit, et
//  faux.
//
//  La phrase ne s'appuie donc plus que sur ce qui tient SANS le générateur :
//  `Bett`, réellement traduit dans les six langues (Lit · Bed · Yatak ·
//  Łóżko · Pat), et des marques qui n'appartiennent à aucune langue — ⚠,
//  ×N (combien de têtes dans ce lit ces nuits-là), « … » pour une fin
//  ouverte. Le reste est de la donnée : un lit, des dates, un nom, qui ne
//  se traduisent pas. Le mot manquant part en `i18n_manquant`, pas ici :
//  `i18n.auto.js` est écrit par `scripts/complete-i18n.cjs`, jamais à la
//  main.
//  ------------------------------------------------------------
export function bettKonfliktSatz(bett, konflikte = []) {
  const k = (konflikte || []).filter(Boolean);
  if (!k.length) return "";
  return "⚠ " + tt("Bett") + " " + (clean(bett) || "—") + " ×" + (k.length + 1) + " · "
    + k.map((x) => `${datumDe(x.von) || "?"}–${datumDe(x.bis) || "…"} · ${x.wer || "—"}`).join(" · ");
}

// ============================================================
//  05.09.2026 · S98 — LA RELANCE 168 h : UN LIT OCCUPÉ SE REDEMANDE, UN LIT
//  VIDE SE TAIT.
//
//  Cellule mesurée du tableau d'impact de S98 (« Dasselbe Bett, derselbe
//  Antrag », 14.09 à 10:00) :
//      « Unterkunft (cloche) | relance 168 h armée pour B3/B4 seulement
//        | UnterkunftUebersicht | 2 armées, B1/B2 muets »
//  et la signature d'échec nommée par le même scénario : « la cloche 168 h
//  armée pour un lit vide ». Le mesureur a rendu la cellule NON LUE — pour
//  une raison simple, trouvée en la cherchant : LE MÉCANISME N'EXISTAIT
//  NULLE PART. Ni ici, ni au dépôt, ni à l'écran. Rien à lire.
//
//  CE QUE LA RELANCE EST. Une occupation n'a pas de fin dans la moitié des
//  cas (`bis` vide : « offen » — Wortlaut 45, on saisit ce qu'on sait). Un
//  lit ainsi pris se paie tous les mois et personne ne repasse devant : le
//  §13 chiffre déjà ce Leerstand-là en euros. La relance est le regard qui
//  manquait — 168 h (une semaine pleine) après le dernier regard porté sur
//  ce séjour, on redemande : « encore d'actualité ? ». Ce n'est PAS une
//  fin de séjour automatique (règle 15 : on alerte, on ne décide pas) ;
//  c'est une question, et `nachfassBestaetigen` (dépôt) est sa réponse.
//
//  DEUX RÈGLES, ET RIEN D'AUTRE :
//   ① ARMÉE = le lit est OCCUPÉ ce jour-là (`deckt`). Un lit vide n'a pas
//      de séjour, donc pas d'échéance, donc pas un mot : c'est exactement
//      « B1/B2 muets ». On ne se rattrape pas sur `plaetze` — la capacité
//      dit combien de lits existent, jamais lequel est pris.
//   ② L'ÉCHÉANCE se compte depuis le DERNIER REGARD : `nachgefasstAm` s'il
//      existe, sinon `von`. Sans cela une relance confirmée le lundi
//      resonnerait le lundi suivant à l'identique, puis toutes les
//      lectures d'écran, et on aurait construit une cloche qu'on apprend à
//      ne plus lire.
//
//  168 h EN JOURS, JAMAIS EN MILLISECONDES. `dates.js` (l.235) porte la
//  leçon apprise en S49 : « une semaine ne dure pas toujours 168 h — au
//  changement d'heure d'octobre elle en dure 169 ». Sur des ISO de jour,
//  `setDate(+7)` traverse le 25.10 sans reculer d'une heure ; l'arithmétique
//  en `86400000 × 7` proposerait un dimanche pour un lundi.
// ============================================================
/** La fenêtre de la relance, en heures — le nom que le scénario lui donne. */
export const NACHFASS_STUNDEN = NACHFASS_TAGE * 24;
/** La même fenêtre en jours : c'est l'unité dans laquelle on la CALCULE. */
export { NACHFASS_TAGE };

/** Le jour où la relance échoit pour UNE occupation. Rend "" quand il n'y a
 *  rien à compter — un séjour sans début n'est pas un séjour. */
export function nachfassFaelligAm(b) {
  const basis = tag((b && b.nachgefasstAm) || (b && b.von));
  if (!basis) return "";
  const d = new Date(basis + "T00:00:00");
  d.setDate(d.getDate() + NACHFASS_TAGE);
  return isoDay(d);
}

/** L'ÉTAT DE LA RELANCE POUR UNE MAISON, à une date.
 *  `scharf` : une ligne par occupation VIVANTE ce jour-là (lit nommé ou non).
 *  `stumm`  : les lits de la maison que personne n'occupe — nommés, parce que
 *             « B1/B2 muets » est une lecture, pas une absence de lecture. */
export function nachfassLage(u, datum = new Date()) {
  const heute = tag(datum) || heuteIso();
  const scharf = [];
  const belegteBetten = new Set();
  for (const b of (u && u.belegungen) || []) {
    if (!b || !deckt(b, heute)) continue;
    const bett = clean(b.bett) || "";
    if (bett) belegteBetten.add(bett.toLowerCase());
    const faelligAm = nachfassFaelligAm(b);
    scharf.push({ belegungId: b.id, bett, wer: b.name || b.maId || "—",
      von: b.von, bis: b.bis || "", faelligAm,
      // « fällig » = les 168 h sont écoulées ; jusque-là l'échéance est
      // ARMÉE et compte, sans sonner. Deux états, deux mots.
      faellig: !!faelligAm && heute >= faelligAm,
      tageBisFaellig: faelligAm
        ? Math.round((new Date(faelligAm + "T00:00:00") - new Date(heute + "T00:00:00")) / 86400000)
        : null });
  }
  scharf.sort((a, b) => String(a.faelligAm).localeCompare(String(b.faelligAm))
    || String(a.bett).localeCompare(String(b.bett)));
  const stumm = bettenListe(u).filter((n) => !belegteBetten.has(clean(n).toLowerCase()));
  return { scharf, stumm };
}

// ------------------------------------------------------------
//  AUDIT G05 — COMBIEN DE TÊTES DORMENT ICI CE SOIR : UNE SEULE RÉPONSE.
//
//  Deux modèles cohabitent : l'ancien (`u.belegungen`, une ligne par
//  personne) et celui du concept du 07.08 (`zuordnungen`, des NOMBRES et
//  des périodes — règle 20, « pas un système hôtelier »). Les écrans
//  récents lisent les Zuordnungen ; `unterkunftImpakt`, `verschwendung`
//  et `auslastungAm` ne lisaient que les Belegungen. Sur UN MÊME écran on
//  lisait donc « 11/30 belegt » en haut et « Pension Nord : leer —
//  3 000 €/Monat für niemanden » en dessous. Un chiffre qui se contredit
//  à dix lignes d'intervalle ne se corrige pas : il se déracine.
//
//  Cette fonction est désormais la SEULE réponse à la question. Les
//  Zuordnungen priment quand il y en a ; sinon les Belegungen — aucune
//  donnée ancienne n'est perdue.
// ------------------------------------------------------------
/** R33 — für das GELD eines Monats heisst « beendet » « endet am `bis` ».
 *  `beenden` setzt `beendet` UND `bis` ; `aufteilungJeBaustelle` fragte nur
 *  `!z.beendet` und strich damit auch die VERGANGENEN Monate : der Mietanteil
 *  fiel rückwirkend in den Leerstand, die Baustelle verlor ihn in der
 *  Statistik. Mit Terme zählt sie bis zu ihm ; ohne Terme (Altbestand) bleibt
 *  sie aus. Die Tagesleser (Kapazität HEUTE, n°315) behalten `!z.beendet` :
 *  « heute beendet » räumt die Überbelegung von heute, das ist gewollt. */
export function zuordnungZaehlt(z) {
  return !!z && (!z.beendet || !!tag(z.bis));
}

// ============================================================
//  04.11.2026 · AUD-D12-002 — LA MÊME AFFECTATION, DEUX FOIS.
//  Staging, maison 49409da8… : deux Zuordnungen « (FSG) Mannheim Bf,
//  01.11–15.11, 5 geplant » posées par deux envois avant la clef d'envoi.
//  La capacité comptait 10 têtes sur 4 places, et la clé de répartition
//  aussi : le Leerstand de la maison valait 0,00 € au lieu de 168,75 €
//  (450 € × (1 − 5×15 ÷ (4×30))) — 168,75 € déplacés sur un chantier.
//  Une affectation est (maison, Baustelle, von, bis) ; la seconde copie
//  identique ne compte NULLE PART (capacité, têtes, répartition) — elle
//  reste au magasin, se signale (`zuordnungDoppel`) et se termine à la main.
// ============================================================
const zuordnungSchluessel = (z) => [clean(z && z.unterkunftId), clean(z && z.baustelle).toLowerCase(),
  tag(z && z.von), tag(z && z.bis)].join("|");

/** Les copies identiques (la PREMIÈRE posée fait foi) : [{ original, doppel }]. */
export function zuordnungDoppel(zuordnungen = []) {
  const erste = new Map(), out = [];
  for (const z of zuordnungen || []) {
    if (!zuordnungZaehlt(z)) continue;
    const k = zuordnungSchluessel(z);
    if (erste.has(k)) out.push({ original: erste.get(k), doppel: z });
    else erste.set(k, z);
  }
  return out;
}

/** La liste sans ses copies identiques — l'ordre et les objets sont gardés. */
export function zuordnungenOhneDoppel(zuordnungen = []) {
  if (!Array.isArray(zuordnungen)) return zuordnungen;
  const doppelt = new Set(zuordnungDoppel(zuordnungen).map((d) => d.doppel));
  return doppelt.size ? zuordnungen.filter((z) => !doppelt.has(z)) : zuordnungen;
}

export function koepfeAm(u, datum, zuordnungen = null) {
  const heute = tag(datum);
  if (Array.isArray(zuordnungen) && zuordnungen.length) {
    const eigene = zuordnungenOhneDoppel(zuordnungen.filter((z) => z && !z.beendet)).filter((z) => z.unterkunftId === (u && u.id)
      && zeitraumUeberlappt(z.von, z.bis, heute, heute));   // AUD-D12-002 ; MOD-1111 : l'originale terminée ne cache pas sa copie vivante
    if (eigene.length) {
      const geplant = eigene.reduce((s, z) => s + (+z.geplant || 0), 0);
      const echt = eigene.reduce((s, z) => s + (+z.tatsaechlich || 0), 0);
      return Math.max(geplant, echt, belegungAm(u, heute).length);   // MOD-1111 : comme kapazitaetsBilanz (R33)
    }
  }
  return belegungAm(u, heute).length;
}

/** n°97 — le nombre rendu par `koepfeAm` vient-il des places RÉSERVÉES plutôt
 *  que des personnes réellement là ? Les deux se disent différemment : on ne
 *  laisse pas « belegt » nommer une réservation. */
export function belegtIstGeplant(u, datum, zuordnungen = null) {
  if (!Array.isArray(zuordnungen) || !zuordnungen.length) return false;
  const heute = tag(datum);
  const eigene = zuordnungenOhneDoppel(zuordnungen.filter((z) => z && !z.beendet)).filter((z) => z.unterkunftId === (u && u.id)
    && zeitraumUeberlappt(z.von, z.bis, heute, heute));
  if (!eigene.length) return false;
  const geplant = eigene.reduce((s, z) => s + (+z.geplant || 0), 0);
  const echt = Math.max(eigene.reduce((s, z) => s + (+z.tatsaechlich || 0), 0), belegungAm(u, heute).length);
  return geplant > echt;
}

/** Taux d'occupation (0–1) à une date — null sans capacité renseignée. */
export function auslastungAm(u, datum, zuordnungen = null) {
  const plaetze = +(u && u.plaetze) || 0;
  if (!plaetze) return null;
  return Math.min(1, koepfeAm(u, datum, zuordnungen) / plaetze);
}

/** La 🏠 d'un Mitarbeiter à une date — pour la colonne du plan. */
export function maUnterkunftAm(unterkuenfte, maIdOderName, datum) {
  for (const u of clean(maIdOderName) ? unterkuenfte || [] : []) {   // MOD-1111 : un identifiant vide ne trouve personne
    const b = ((u.belegungen) || []).find((x) =>
      (x.maId === maIdOderName || gleicherName(x.name, maIdOderName)) && deckt(x, datum));
    if (b) return { unterkunft: u, belegung: b };
  }
  return null;
}

// ============================================================
//  12.08 · DÉFAUT n°100 — LE PANNEAU QUI ARGUMENTE EN EUROS DISAIT ZÉRO.
//
//  Mesuré à l'écran : un contrat ACTIF de 3 000 €/Monat sur FINALTEST-UK-01.
//  Le KPI le voyait (`MIETE GESAMT / MONAT : 3000,00 €`, Leerstand 2 491,94 €)
//  parce qu'il passe par `sollKostenMonat`, qui consulte les contrats. Dix
//  lignes plus bas, sur le MÊME écran :
//
//      KOSTET FÜR NICHTS → « FINALTEST-UK-01: 3/12 geplant — 0,00 € je Kopf »
//
//  `kostenJeKopf` et `verschwendung` lisaient `u.kostenMonat` en direct — un
//  champ que PLUS AUCUN écran ne peut renseigner une fois la maison créée (la
//  carte n'offre que statut, km, einquartieren, Zahlung, Löschen). Le loyer se
//  saisit donc par un Vertrag, et le panneau dont l'argument EST l'argent
//  annonçait zéro.
//
//  Une alerte qui chiffre à 0 € ne se lit pas comme une alerte : elle se lit
//  comme « ça ne coûte rien ». C'est l'inverse de ce qu'elle veut dire.
//
//  Le loyer d'une maison à une date a donc UN SEUL point de lecture.
// ============================================================
// ============================================================
//  18.08 · DÉFAUT n°253 — LE CONTRAT D'UNE UNTERKUNFT AVAIT DEUX AUTORITÉS.
//
//  Le n°100 a tranché le MONTANT : « der Vertrag macht den Preis ». Il a
//  laissé le TERME derrière lui. Depuis, le même fait — « jusqu'à quand
//  cette maison est-elle engagée ? » — se lisait à deux endroits :
//
//    · la collection `vertraege` (v.bis)   → le KPI « Verträge: Frist im
//      Blick », les rappels de la cloche, la deadline de résiliation ;
//    · le champ de la FICHE (u.vertragsEnde) → `monatsKostenAm`, `monateVon`
//      (donc le Soll de chaque mois), `unterkunftImpakt`, `verschwendung`.
//
//  Mesuré à l'écran le 18.08 sans rien écrire : le KPI annonçait `0` pendant
//  que le panneau, quinze centimètres plus bas, écrivait « P-TEST51-FRIST-NAH:
//  Vertrag endet in 28 Tagen (2026-09-15) », et que les QUATRE fiches
//  portaient chacune son « 📄 Vertrag <von> → <bis> ». Puis, contrat réel
//  créé par l'écran sur P-TEST49 (2026-08-18 → 2026-09-30) : la MÊME carte
//  affichait « 1,00 €/MONAT » (venu du contrat) au-dessus de « 📄 Vertrag
//  2027-02-01 → 2027-03-31 » (venu de la fiche). Un loyer et une période
//  qui ne parlent pas du même engagement, sur la même carte.
//
//  DÉCISION (ordre 2 — la convention que l'application s'est déjà donnée) :
//  UN fait, UNE autorité. Le Vertrag fait foi ; `u.vertragsEnde` devient le
//  repli legacy, exactement comme `u.kostenMonat` depuis le n°100. Motifs
//  déjà inscrits dans le produit : l'onglet 📄 déclare lui-même que le
//  contrat « macht das Soll des Monats » et que sa Kündigungsfrist calcule
//  la deadline ; et `repository.planErzeugen` fabriquait DÉJÀ un proxy
//  `{ vertragsEnde: v.bis }` pour faire lire le contrat à `monateVon`.
//
//  `bis` vide = « offen » : un contrat sans terme n'en invente pas un.
// ============================================================
/** L'autorité UNIQUE du terme : d'où sort la fin d'engagement, et laquelle.
 *  `quelle: "vertrag"` quand la collection répond, `"fiche"` pour le repli. */
export function vertragsZeitraum(u, vertraege = null, datum = new Date()) {
  const eigene = (vertraege || []).filter((v) => v && v.unterkunftId === (u && u.id)
    && clean(v.status) !== "Beendet" && !vertragStorniert(v));
  if (eigene.length) {
    // ============================================================
    //  BUGS-947 · S198-4 — LE REPLI PRÉFÉRAIT L'AVENIR AU PASSÉ.
    //
    //  Aucun contrat ne couvre le jour ? Le repli triait par `von`
    //  DÉCROISSANT et prenait le premier : donc le contrat qui commence LE
    //  PLUS TARD, même s'il n'a pas encore commencé. Une maison dont le bail
    //  A s'est terminé en août et dont le bail B commence en novembre
    //  annonçait, le 15 septembre, « Vertrag endet 2026-12-31 » —
    //  `vertragsHinweis` lisait ce terme futur, `tage` restait positif, et
    //  « abgelaufen » ne se disait JAMAIS. L'écran rassurait sur un
    //  engagement expiré.
    //
    //  Le repli prend donc le dernier engagement COMMENCÉ (`von <= datum`) :
    //  c'est lui qui vient de finir, c'est lui qu'il faut nommer. Un contrat
    //  à venir ne sert de repli que s'il n'y a rien derrière — une maison
    //  neuve, dont le premier bail n'a pas encore pris effet.
    // ============================================================
    const heute = tag(datum);
    const nachVon = (x, y) => String(y.von || "").localeCompare(String(x.von || ""));
    const begonnen = eigene
      .filter((v) => !v.von || tag(v.von) <= heute).sort(nachVon);
    const v = vertragAktivAm(eigene, u && u.id, datum)
      || begonnen[0]
      || [...eigene].sort(nachVon)[0];
    return { von: tag(v && v.von) || null, bis: tag(v && v.bis) || null, quelle: "vertrag" };
  }
  return { von: tag(u && u.vertragsBeginn) || null,
    bis: tag(u && u.vertragsEnde) || null, quelle: "fiche" };
}

/** Le TERME seul — même règle de choix, une seule fois écrite. */
export function vertragsEndeAm(u, vertraege = null, datum = new Date()) {
  const z = vertragsZeitraum(u, vertraege, datum);
  return { ende: z.bis, quelle: z.quelle };
}

/** n°254 — LE TERME ET SON PROBLEME, dits une seule fois.
 *  Wortlaut 06.08.2026 : « on doit savoir l impact des unterkunft pris, SI
 *  C EST ABGELAUFEN ». Plusieurs ecrans doivent le savoir — le module, et la
 *  colonne 🏠 de l Einsatztabelle (45bis). Chacun le recalculait chez lui a
 *  partir du champ de la FICHE : c est exactement la double autorite que le
 *  n°253 a tranchee pour le montant et pour la periode. Ici l arithmetique
 *  elle-meme devient commune, pour qu un consommateur ne puisse plus repondre
 *  autre chose que les autres sur le meme jour.
 *  `art` : null (rien a dire) · "abgelaufen" (le terme est passe) ·
 *  "endet_bald" (il tombe dans les `warnTage` jours qui viennent).
 *  `tage` : le reste en jours, negatif quand c est deja fini. */
export function vertragsHinweis(u, vertraege = null, datum = new Date(),
  warnTage = VERTRAG_WARNUNG_TAGE) {
  const heute = tag(datum);
  const { ende, quelle } = vertragsEndeAm(u, vertraege, heute);
  if (!ende) return { ende: null, quelle, art: null, tage: null };
  const tage = Math.round((new Date(ende + "T00:00:00") - new Date(heute + "T00:00:00")) / 86400000);
  if (tage < 0) return { ende, quelle, art: "abgelaufen", tage };
  // n°255 : la fenêtre vient du réglage — donc elle peut arriver VIDE (règle
  // jamais saisie), à zéro ou illisible. Le défaut de paramètre ne rattrape
  // que `undefined` ; un `null` passerait tel quel et éteindrait l'alerte en
  // silence. Un seul repli, le même que ses deux sœurs.
  const fenster = +warnTage > 0 ? +warnTage : VERTRAG_WARNUNG_TAGE;
  return { ende, quelle, art: tage <= fenster ? "endet_bald" : null, tage };
}

// ============================================================
//  UK-05 · QCM A6 + K17.8 (30.10.2026, Inhaber) — LE LOYER AU JOUR PRÈS,
//  SELON LE CYCLE.
//
//  A6 a) « Au jour près (prorata), même règle partout ». K17.8 a)
//  « convertir en coût mensuel selon le cycle ». Le champ `zyklus` est
//  saisi à l'écran depuis toujours (VERTRAG_ZYKLEN, l.1136) et la fiche
//  l'affiche — mais AUCUN calcul d'argent ne le lisait : un bail à la
//  semaine ou à la nuit était compté comme un loyer mensuel entier, et un
//  mois entamé le 20 coûtait un mois plein.
//
//  UNE SEULE RÈGLE, lue par le Soll du mois (`sollKostenMonat` : paiements,
//  Statistik, Aufteilung, Dokumentation) et par le plan de paiement
//  (`repository.planErzeugen`).
//
//  DEUX VERROUS, parce que c'est de l'argent déjà compté.
//   ① L'INTERRUPTEUR `unterkunft:miete_anteilig`, AUS : éteint, chaque
//      porte rend EXACTEMENT ce qu'elle rend aujourd'hui, au centime.
//   ② LA DATE DE DÉPART `MIETE_ANTEILIG_AB` (ordre du 14.11 : 01.12.2026) :
//      même allumée, la règle ne touche aucun mois d'avant — « le Soll d'un
//      mois clos ne bouge pas en silence » (monatsTore.js).
//
//  `pauschal` et `pro_person` restent le montant ENTIER du mois couvert :
//  le QCM ne les tranche pas, et un forfait ne se découpe pas en jours.
// ============================================================
export const MIETE_ANTEILIG_SCHALTER = "unterkunft:miete_anteilig";
export const MIETE_ANTEILIG_AB = "2026-12";
const TAGE_JE_MONAT = 365 / 12;
const ZYKLUS_GANZ = new Set(["pauschal", "pro_person"]);
const zyklusVon = (v) => clean(v && v.zyklus) || "monatlich";
const tageDesMonats = (monat) => new Date(+String(monat).slice(0, 4), +String(monat).slice(5, 7), 0).getDate();

/** La règle vaut-elle pour ce mois (ou cette date) ? Interrupteur ET date de départ. */
export function mieteAnteiligAn(monatOderDatum) {
  const m = (monatOderDatum instanceof Date ? isoDay(monatOderDatum) : String(monatOderDatum || "")).slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m) || m < MIETE_ANTEILIG_AB) return false;
  try { return schalterAn(MIETE_ANTEILIG_SCHALTER); } catch { return false; }
}

/** K17.8 — le coût MENSUEL d'un contrat selon son cycle
 *  (à la semaine × 365/12/7, à la nuit × 365/12 ; les Nebenkosten sont mensuelles). */
export function vertragMonatsBetrag(v) {
  if (!v) return 0;
  const b = +v.betrag || 0, nk = +v.nebenkosten || 0, z = zyklusVon(v);
  if (z === "woechentlich") return R2(b * TAGE_JE_MONAT / 7 + nk);
  if (z === "pro_nacht") return R2(b * TAGE_JE_MONAT + nk);
  return R2(b + nk);
}

/** A6 — le coût d'UN jour, dans un mois de `tage` jours. */
function tagesKosten(v, tage) {
  const b = +v.betrag || 0, nk = +v.nebenkosten || 0, z = zyklusVon(v);
  if (z === "woechentlich") return b / 7 + nk / tage;
  if (z === "pro_nacht") return b + nk / tage;
  return (b + nk) / tage;
}

/** A6 — le coût d'UN contrat dans le mois « AAAA-MM », jour par jour (bornes incluses). */
export function vertragKostenImMonat(v, monat) {
  if (!v || !monat) return 0;
  const tage = naechteImMonat(v.von, v.bis, String(monat).slice(0, 7));
  if (!tage) return 0;
  if (ZYKLUS_GANZ.has(zyklusVon(v))) return R2((+v.betrag || 0) + (+v.nebenkosten || 0));
  return R2(tagesKosten(v, tageDesMonats(String(monat).slice(0, 7))) * tage);
}

/** A6 + K17.8 — l'échéance d'un contrat pour le plan de paiement : la MÊME règle
 *  que le Soll. Éteinte, ou avant MIETE_ANTEILIG_AB : le montant entier, comme avant. */
export const planSollImMonat = (v, monat) => (mieteAnteiligAn(monat)
  ? vertragKostenImMonat(v, monat)
  : R2((+(v && v.betrag) || 0) + (+(v && v.nebenkosten) || 0)));

/** A6 — le Soll d'un mois d'UNE maison, jour par jour : chaque jour paie le contrat
 *  ACTIF ce jour-là (`vertragAktivAm`, la même porte qu'avant). `tage` = jours couverts.
 *  Un forfait (`pauschal`, `pro_person`) compte UNE fois, même s'il couvre dix jours. */
export function anteiligeMonatsKosten(u, vertraege = [], monat) {
  const m = String(monat || "").slice(0, 7);
  const n = tageDesMonats(m);
  let summe = 0, tage = 0;
  const ganz = new Set();
  for (let d = 1; d <= n; d++) {
    const v = vertragAktivAm(vertraege || [], u && u.id, `${m}-${String(d).padStart(2, "0")}`);
    if (!v) continue;
    tage += 1;
    if (ZYKLUS_GANZ.has(zyklusVon(v))) {
      const k = v.id || v;
      if (!ganz.has(k)) { ganz.add(k); summe += (+v.betrag || 0) + (+v.nebenkosten || 0); }
    } else summe += tagesKosten(v, n);
  }
  return { betrag: R2(summe), tage };
}

export function monatsKostenAm(u, vertraege = null, datum = new Date()) {
  const v = vertragAktivAm(vertraege || [], u && u.id, datum);
  // UK-05 · K17.8 : le cycle fait le coût mensuel — éteint ou avant MIETE_ANTEILIG_AB : comme avant
  if (v) return mieteAnteiligAn(datum) ? vertragMonatsBetrag(v) : R2((+v.betrag || 0) + (+v.nebenkosten || 0));
  // n°150 : le repli legacy ne lisait AUCUNE date. Mesuré au TEST 51 — une
  // Unterkunft dont le contrat court du 2027-02-01 au 2027-03-31 était comptée
  // 900,00 €/Monat le 14.08.2026, cinq mois et demi AVANT son début, et
  // l'écran en tirait « LEERSTAND (BEZAHLT, UNBEWOHNT) » puis
  // « leer — 900,00 €/Monat für niemanden ». Rien n'était payé.
  // `aktivAb` sait depuis toujours quand la maison commence à vivre
  // (vertragsBeginn, sinon la première occupation, sinon le premier
  // paiement) ; on le lit enfin. Hors de sa vie, une maison ne coûte rien —
  // et c'est bien 0 qu'il faut dire, pas un montant qui déclenche une alerte
  // « ça coûte pour rien » sur un engagement qui n'a pas commencé.
  const mois = tag(datum).slice(0, 7);
  // AUDIT 1111 · aup-uk-01 (M1.ba-06) — UN BAIL CLOS NE REND PAS LA MAIN À LA FICHE.
  // Quand TOUS les baux de la maison sont clos (Storniert, ou Beendet avec un terme
  // passé), aucun n'est actif : le repli lisait `u.kostenMonat` (fiche U4, sans terme)
  // et le loyer courait sans fin — fausses dettes, faux Leerstand, Statistik gonflée.
  // Les contrats font foi ; seul un « Beendet » SANS terme (ancien stock) garde le repli.
  {
    const eigene = (vertraege || []).filter((v) => v && v.unterkunftId === (u && u.id));
    const zu = (v) => vertragStorniert(v) || clean(v.status) === "Beendet";
    if (eigene.length && eigene.every(zu) && !eigene.some((v) => !vertragStorniert(v) && !tag(v.bis))) {
      const enden = eigene.filter((v) => !vertragStorniert(v)).map((v) => tag(v.bis));
      if (!enden.length || enden.every((e) => e < tag(datum))) return 0;
    }
  }
  const ab = aktivAb(u);
  if (ab && mois < ab) return 0;
  // n°253 : le TERME vient de la même autorité que le montant.
  const ende = vertragsEndeAm(u, vertraege, datum).ende;
  if (ende && mois > ende.slice(0, 7)) return 0;
  return R2(+(u && u.kostenMonat) || 0);   // repli legacy — compat sans perte
}

/** Coût par occupant et par mois — l'argument massue du repérage. */
export function kostenJeKopf(u, datum, zuordnungen = null, vertraege = null) {
  const n = koepfeAm(u, datum, zuordnungen);
  const k = monatsKostenAm(u, vertraege, datum);
  return n ? R2(k / n) : k;
}

// ============================================================
//  LE REPÉRAGE : ce qui coûte pour rien.
//  `baustellenAktiv` : les noms de chantiers encore actifs au plan — une
//  Unterkunft rattachée à un chantier disparu est « devenue inutile après
//  un changement de planning ».
// ============================================================
import { VERTRAG_WARNUNG_TAGE, NACHFASS_TAGE } from "../../lib/warnFristen1225.js"; export { VERTRAG_WARNUNG_TAGE };
// n°255 : le SECOND seuil du module a droit au même statut que le premier —
// un nom, une valeur par défaut, et un seul endroit où elle est écrite.
// `verschwendung` le tenait en dur (`quote < 0.5`) pendant que le verdict
// `stufe` (l. 924) lisait `regeln.warnAuslastung` : deux réponses possibles à
// « cette maison est-elle sous-occupée ? », sur le même écran.
export const WARN_AUSLASTUNG = 0.5;

export function verschwendung(unterkuenfte, { datum = new Date(), baustellenAktiv = null,
  warnTage = VERTRAG_WARNUNG_TAGE, warnAuslastung = WARN_AUSLASTUNG,
  zuordnungen = null, vertraege = null } = {}) {
  const schwelle = +warnAuslastung > 0 ? +warnAuslastung : WARN_AUSLASTUNG;
  const heute = tag(datum);
  const aktiv = baustellenAktiv ? new Set([...baustellenAktiv].map((x) => clean(x).toLowerCase())) : null;
  const funde = [];
  for (const u of unterkuenfte || []) {
    // n°100 : le contrat actif fait foi ; `kostenMonat` n'est plus qu'un repli.
    const kosten = monatsKostenAm(u, vertraege, heute);
    // AUDIT G05 : les têtes viennent de koepfeAm — Zuordnungen d'abord.
    const belegt = koepfeAm(u, heute, zuordnungen);
    const quote = auslastungAm(u, heute, zuordnungen);
    // ① VIDE : ça coûte, personne n'y dort.
    if (kosten > 0 && belegt === 0)
      funde.push({ typ: "leer", unterkunftId: u.id, name: u.name, kostenMonat: kosten,
        text: `${ukName(u)}: leer — ${euro(kosten)}/Monat für niemanden` });
    // ② SOUS-OCCUPÉE : moins de la moitié des places.
    else if (quote != null && quote < schwelle && belegt > 0) {
      // ============================================================
      //  12.08 · DÉFAUT n°105 — LA VACANCE N'ÉTAIT CHIFFRÉE QUE SI ELLE
      //  ÉTAIT TOTALE.
      //
      //  S-046 demande « la vacance payée VISIBLE » après le raccourcissement
      //  du chantier. Or la branche ① (maison entièrement vide) annonce bien
      //  « leer — 900,00 €/Monat für niemanden », tandis que celle-ci, la
      //  sous-occupation, ne donnait qu'un coût PAR TÊTE.
      //
      //  Mesuré : FINALTEST-UK-01, 12 places, 3 réservées, 3 000 €/mois —
      //  « 3/12 geplant — 1000,00 € je Kopf ». Neuf lits vides à 250 € la
      //  place, soit **2 250 €/mois payés pour rien**, deux fois et demie ce
      //  que la maison entièrement vide annonce à côté. Rien ne le disait.
      //
      //  Le « je Kopf » monte quand la maison se vide — il se lit à l'envers
      //  et ne nomme jamais la perte. On écrit donc les deux : ce que coûte
      //  chaque tête, et ce que coûtent les places que personne n'occupe.
      // ============================================================
      const plaetze = +u.plaetze || 0;
      const leerKosten = plaetze > 0 ? Math.round(kosten * (plaetze - belegt) / plaetze * 100) / 100 : 0;
      funde.push({ typ: "unterbelegt", unterkunftId: u.id, name: u.name,
        belegt, plaetze, kostenJeKopf: kostenJeKopf(u, heute, zuordnungen, vertraege),
        leerePlaetze: Math.max(0, plaetze - belegt), leerKostenMonat: leerKosten,
        // n°97 : `belegt` vient de `koepfeAm` = max(geplant, tatsächlich).
        // Écrire « 3/12 belegt » quand les 3 sont seulement RÉSERVÉES faisait
        // croire à trois personnes sur place — pendant que le panneau voisin
        // annonçait « niemand untergebracht ». On dit ce qu'on compte.
        text: `${ukName(u)}: ${belegt}/${plaetze} ${belegtIstGeplant(u, heute, zuordnungen) ? "geplant" : "belegt"}`
          + ` — ${euro(kostenJeKopf(u, heute, zuordnungen, vertraege))} je Kopf`
          + (leerKosten > 0 ? ` · ${euro(leerKosten)}/Monat für ${plaetze - belegt === 1 ? "1 leeren Platz" : `${Math.max(0, plaetze - belegt)} leere Plätze`}` : "") });
    }
    // ③ SANS BAUSTELLE ACTIVE : son chantier n'existe plus au plan.
    if (aktiv && clean(u.baustelle) && !aktiv.has(clean(u.baustelle).toLowerCase()))
      funde.push({ typ: "unnoetig", unterkunftId: u.id, name: u.name, baustelle: u.baustelle,
        text: `${ukName(u)}: Baustelle „${u.baustelle}" ist nicht mehr im Plan` });
    // ③b Bloc 24 : INUTILE — vide ET sans chantier actif (ou sans chantier
    //     du tout) : elle ne sert à rien ni à personne.
    if (kosten > 0 && belegt === 0
      && (!clean(u.baustelle) || (aktiv && !aktiv.has(clean(u.baustelle).toLowerCase()))))
      funde.push({ typ: "nutzlos", unterkunftId: u.id, name: u.name,
        kostenMonat: kosten,
        text: `${ukName(u)}: nutzlos — leer und ohne aktive Baustelle (${euro(kosten)}/Monat)` });
    // ④ CONTRAT QUI EXPIRE : décider avant l'échéance, pas après.
    // n°253 : le terme sort de l'autorité unique. Quand c'est la COLLECTION
    // qui répond, `vertragsAlarm` (Übersicht) dit déjà l'échéance — on ne la
    // répète pas ici, sinon le même contrat s'annonce deux fois dans le même
    // panneau. Ce bloc reste la voix des maisons SANS contrat saisi.
    const term = vertragsEndeAm(u, vertraege, heute);
    if (term.ende && term.quelle === "fiche") {
      const rest = Math.round((new Date(term.ende + "T00:00:00") - new Date(heute + "T00:00:00")) / 86400000);
      if (rest >= 0 && rest <= (+warnTage > 0 ? +warnTage : VERTRAG_WARNUNG_TAGE))
        funde.push({ typ: "vertrag_endet", unterkunftId: u.id, name: u.name,
          vertragsEnde: term.ende, tage: rest,
          text: `${ukName(u)}: Vertrag endet ${rest === 0 ? "heute" : rest === 1 ? "in 1 Tag" : `in ${rest} Tagen`} (${datumDe(term.ende)})` });   // AUD-D12-005
      else if (rest < 0 && (kosten > 0 || belegt > 0))
        funde.push({ typ: "vertrag_abgelaufen", unterkunftId: u.id, name: u.name,
          vertragsEnde: term.ende, text: `${ukName(u)}: Vertrag ist am ${datumDe(term.ende)} abgelaufen` });
    }
  }
  return funde;
}

// ============================================================
//  05.09.2026 · S53 — LA BANNIÈRE NE VOYAIT QUE CE SOIR.
//
//  Cette fonction ne regardait qu'UN jour : `belegungAm(u, heute)`. Le
//  doublon mesuré en S53 court du 14 au 18.09 ; on l'a créé le 05.09. Neuf
//  jours durant, la bannière « doppelt » de l'Übersicht restait muette sur
//  un doublon DÉJÀ ÉCRIT, et elle ne devait s'allumer que le matin du 14 —
//  quand les deux loyers sont engagés et qu'il est trop tard pour déplacer
//  quelqu'un. Un avertissement qui n'arrive qu'après la dépense n'avertit
//  personne.
//
//  L'horizon est donc une OPTION, et le jour reste la valeur par défaut :
//  aucun appelant d'hier ne change de comportement (`bis` absent = `datum`,
//  exactement l'ancien calcul). L'Übersicht, elle, demande la fenêtre.
//
//  Le rendu grandit sans se renier : `orte` reste la liste de noms que
//  C-10 lit pour retrouver la porte ; `von`/`bis` (les nuits communes) et
//  `kuenftig` s'ajoutent à côté, pour que la ligne puisse DIRE quand.
// ============================================================

/** BUGS-947 · S198-5 — LA CLÉ D'UNE TÊTE, QUE LA SAISIE L'AIT NOMMÉE PAR SON
 *  COMPTE OU PAR SON NOM.
 *
 *  Un `maId` est l'identité sûre ; un nom seul ne l'est pas, mais il désigne
 *  souvent quelqu'un que le parc connaît DÉJÀ sous un compte — c'est la
 *  donnée mixte de production. On résout donc le nom vers ce compte quand il
 *  existe, et on retombe sur le nom normalisé sinon (`namensSchluessel`,
 *  insensible à la casse et aux accents comme `gleicherName`, Wortlaut 169).
 */
function maSchluessel(belegung, unterkuenfte = []) {
  const id = clean(belegung && belegung.maId);
  if (id) return "ma:" + id;
  const name = clean(belegung && belegung.name);
  if (!name) return "";
  for (const u of unterkuenfte || [])
    for (const b of (u && u.belegungen) || [])
      if (b && clean(b.maId) && gleicherName(b.name, name)) return "ma:" + clean(b.maId);
  return "name:" + name.toLowerCase();
}

/** Chevauchement : le même Mitarbeiter dans DEUX logements les mêmes nuits
 *  est une erreur de saisie qui coûte double — signalée, jamais absorbée.
 *  `bis` ouvre la fenêtre au-delà du jour (S53) ; sans lui, le jour seul. */
export function doppelBelegungen(unterkuenfte, datum = new Date(), { bis = "" } = {}) {
  const von = tag(datum);
  const ende = tag(bis) || von;
  const fenster = { von, bis: ende };
  const je = new Map();
  const maName = new Map();
  for (const u of unterkuenfte || [])
    for (const b of (u && u.belegungen) || []) {
      if (!b || !b.von || !belegungenUeberlappen(b, fenster)) continue;
      // BUGS-947 · S198-5 — LE MÊME HOMME DANS DEUX GROUPES. La clé était
      // `maId` SINON le nom : une occupation saisie avec son compte
      // (`{maId:'m1'}`) et une autre saisie à la main (`{name:'Max'}`)
      // tombaient dans deux groupes, et le double loyer n'était pas vu.
      // C'est précisément la donnée MIXTE qu'on trouve en production, où
      // l'import pose des comptes et l'écran des noms.
      //
      // Le nom RÉSOUT vers un compte quand il en existe un dans le parc, et
      // le groupe se fait sur ce compte ; sans compte connu, c'est le nom
      // normalisé qui groupe (`namensSchluessel`, insensible à la casse,
      // la même norme que `gleicherName` — Wortlaut 169).
      const k = maSchluessel(b, unterkuenfte);
      if (!k) continue;
      (je.get(k) || je.set(k, []).get(k)).push({ unterkunft: u.name, belegung: b });
      // `ma` rendu à l'appelant reste ce qu'il a TOUJOURS été : le compte
      // quand on en a un, le nom sinon. La clé technique ne sort pas d'ici.
      if (!maName.has(k) || (clean(b.maId) && maName.get(k) !== clean(b.maId)))
        maName.set(k, clean(b.maId) || clean(b.name));
    }
  const funde = [];
  for (const [ma, liste] of je.entries()) {
    if (liste.length < 2) continue;
    // Deux séjours dans la MÊME maison ne sont pas un doublon de loyer —
    // c'est le lit qui parle alors (`bettKonflikte`), pas la maison.
    const haeuser = [...new Set(liste.map((o) => o.unterkunft))];
    if (haeuser.length < 2) continue;
    // Les nuits réellement communes : la première paire qui se chevauche
    // donne la fenêtre à nommer. On ne promet pas plus que ce qu'on a lu.
    let zeitraum = null;
    for (let i = 0; i < liste.length && !zeitraum; i++)
      for (let j = i + 1; j < liste.length && !zeitraum; j++)
        if (liste[i].unterkunft !== liste[j].unterkunft)
          zeitraum = ueberlappungZeitraum(liste[i].belegung, liste[j].belegung);
    if (!zeitraum) continue;
    funde.push({ ma: maName.get(ma) || ma, orte: haeuser,
      von: zeitraum.von, bis: zeitraum.bis || "",
      kuenftig: zeitraum.von > von });
  }
  return funde;
}

/** L'Unterkunft du CHANTIER qui a encore une place ce jour-là — pour
 *  suggérer l'einquartierung depuis la table.
 *
 *  CORRECTION 08.08 (avant de la brancher) : elle comptait les têtes avec
 *  `belegungAm`, c'est-à-dire l'ANCIEN modèle seul. C'est exactement le
 *  défaut de l'audit G05 — une maison pleine de Zuordnungen paraissait
 *  libre. `koepfeAm` est la source unique depuis : elle lit les Zuordnungen
 *  quand il y en a, les belegungen sinon. Le paramètre est optionnel, donc
 *  les appelants d'hier gardent exactement leur comportement.
 *
 *  Le CONTRAT NE CHANGE PAS : elle rend l'Unterkunft elle-même (un test lit
 *  `.id` dessus). Seul le comptage est corrigé. */
export function unterkunftFuerBaustelle(unterkuenfte, baustelle, datum, zuordnungen = null) {
  const ziel = clean(baustelle).toLowerCase();
  if (!ziel) return null;
  for (const u of unterkuenfte || []) {
    if (clean(u.baustelle).toLowerCase() !== ziel) continue;
    const plaetze = +u.plaetze || 0;
    if (!plaetze || plaetze - koepfeAm(u, datum, zuordnungen) > 0) return u;
  }
  return null;
}

/** Le jour d'avant, en ISO — pour borner une période quand l'homme déménage. */
export function tagVorher(datum) {
  const d = new Date(tag(datum) + "T12:00:00");
  d.setDate(d.getDate() - 1);
  return isoDay(d);
}

// ============================================================
//  LE SUIVI DES PAIEMENTS (Wortlaut 45) — mois par mois, le loyer
//  attendu contre ce qui a été payé. Rien ne se devine : sans
//  kostenMonat, rien n'est « attendu ».
// ============================================================
/** Le premier mois de vie du logement : vertragsBeginn s'il est réglé,
 *  sinon la première occupation, sinon le premier paiement. */
export function aktivAb(u) {
  const vb = tag(u && u.vertragsBeginn); const kandidaten = [   // P029-2 : avec un vertragsBeginn, une occupation antérieure ne fait pas naître de loyer ; un paiement déjà enregistré reste visible
    tag(u && u.vertragsBeginn),
    ...(vb ? [] : ((u && u.belegungen) || []).map((b) => tag(b.von))),
    ...((u && u.zahlungen) || []).map((z) => (z.monat ? z.monat + "-01" : null)),
  ].filter(Boolean).sort();
  return kandidaten.length ? kandidaten[0].slice(0, 7) : null;
}

/** Les mois de vie du logement, du début jusqu'à `bisMonat` (ou au terme
 *  du contrat si plus tôt). */
export function monateVon(u, bisMonat, vertraege = null) {
  const ab = aktivAb(u);
  if (!ab || !bisMonat) return [];
  // n°253 : même autorité que le montant. `planErzeugen` passe déjà un proxy
  // porteur du `bis` du contrat — il tombe sur le repli et ne change pas.
  const e = vertragsEndeAm(u, vertraege, `${bisMonat}-15`).ende;
  const ende = e ? e.slice(0, 7) : null;
  const stop = ende && ende < bisMonat ? ende : bisMonat;
  const out = [];
  let [j, m] = ab.split("-").map(Number);
  for (let i = 0; i < 240; i++) { // borne dure : 20 ans
    const mm = `${j}-${String(m).padStart(2, "0")}`;
    if (mm > stop) break;
    out.push(mm);
    m++; if (m > 12) { m = 1; j++; }
  }
  return out;
}

/** L'état des paiements : par mois, l'attendu contre le payé.
 *  `status` : bezahlt · teilweise · offen.
 *  n°100 : l'attendu vient du CONTRAT quand il y en a un — l'aide de l'écran
 *  le promet mot pour mot (« Sein Betrag macht das Soll des Monats »), et
 *  `kostenMonat` n'est plus renseignable après la création de la maison. */
export function zahlungsStand(u, bisMonat, zahlungen = null, vertraege = null) {
  // n°253 — LE TAUX D'UN SEUL MOIS GOUVERNAIT TOUS LES AUTRES. L'attendu se
  // sondait une fois, au 15 du DERNIER mois demandé, et ce chiffre servait
  // pour chaque ligne. Tant que le loyer ne bougeait jamais, cela passait.
  // Dès que le terme fait foi (ci-dessus), un contrat fini en septembre rend
  // 0 € au sondage de décembre — et TOUTE la dette d'août et septembre
  // disparaissait de l'écran. Une dette ne s'efface pas parce qu'on la
  // regarde plus tard. Chaque mois porte donc son propre Soll, par la même
  // porte que le Statistiker (`sollKostenMonat`), et un mois sans loyer ne
  // fait toujours pas de ligne.
  if (!bisMonat) return { zeilen: [], summeOffen: 0 };
  const je = new Map();
  // AUDIT G05 — LES PAIEMENTS ONT DÉMÉNAGÉ, PAS LE COMPTEUR D'IMPAYÉS.
  // Le §5D range les Zahlungen dans leur PROPRE clé, avec betragSoll /
  // betragIst ; cette fonction ne lisait que l'ancien `u.zahlungen[].betrag`.
  // Résultat : une maison payée rubis sur l'ongle affichait « 6 000 €
  // offen ». Une relance pour une dette qui n'existe pas coûte plus cher
  // qu'un silence. Les deux sources sont lues, la nouvelle d'abord.
  const neue = Array.isArray(zahlungen)
    ? zahlungen.filter((z) => z && z.unterkunftId === (u && u.id)) : [];
  // Les mois que la NOUVELLE source couvre : eux seuls échappent au legacy.
  // (Un versement legacy sur un mois déjà tenu par la clé sœur serait un
  //  doublon ; deux versements legacy du MÊME mois, eux, s'additionnent.)
  const neueMonate = new Set(neue.map((z) => z.monat).filter(Boolean));
  for (const z of neue) {
    if (!z.monat) continue;
    je.set(z.monat, Math.round(((je.get(z.monat) || 0) + (+z.betragIst || 0)) * 100) / 100);
  }
  for (const z of (u && u.zahlungen) || []) {
    if (!z.monat || neueMonate.has(z.monat)) continue;
    je.set(z.monat, Math.round(((je.get(z.monat) || 0) + (+z.betrag || 0)) * 100) / 100);
  }
  // ============================================================
  //  03.09.2026, agents (R13 · batterie V10, axe A2) — UNE ÉCHÉANCE POSÉE
  //  N'ÉTAIT PAS UN MOIS DE VIE.
  //
  //  Les lignes ne venaient QUE de `monateVon`, c'est-à-dire d'`aktivAb` :
  //  la FICHE (`vertragsBeginn`, Belegungen legacy, zahlungen legacy). Or
  //  depuis le n°100 le loyer se saisit par un VERTRAG, et `vertragsBeginn`
  //  est un champ FACULTATIF du formulaire de création (UnterkunftHaeuser
  //  l.90 ; `unterkunftFehler` ne l'exige pas). Une maison créée sans lui,
  //  dont le contrat court et dont le PLAN D'ÉCHÉANCES a été généré par son
  //  bouton, n'avait donc aucun mois de vie.
  //
  //  MESURÉ AU BANC, par les vraies portes — `anlegen` sans vertragsBeginn,
  //  contrat 900,00 + 100,25 au 2026-09-01, `planErzeugen` (l'ACTE), puis
  //  400,10 € encaissés : `zahlungsStand` rendait `{ zeilen: [], summeOffen:
  //  0 }`. La carte de la maison (UnterkunftHaeuser l.238) et le panneau des
  //  impayés (UnterkunftUebersicht l.129) annonçaient « rien d'ouvert » sur
  //  600,15 € dus — pendant que la Statistik comptait, elle, le loyer entier
  //  (sammler.js l.294-296 unit les mois du contrat pour son propre compte).
  //  Un fait, deux autorités : la famille du n°100, du n°253 et du n°327.
  //
  //  CE QUI NE CHANGE PAS, ET C'EST LE n°100 ⑤bis : on n'invente AUCUNE
  //  dette que personne n'a décidée. Sans échéance dans la clé sœur et sans
  //  date de vie legacy, il n'y a toujours aucune ligne. Ce qui entre ici,
  //  c'est le mois d'une échéance QUI EXISTE — un acte, tracé, avec son
  //  `betragSoll`. Et le mois reste filtré par son Soll : un mois hors
  //  contrat vaut 0 et ne se réclame pas.
  // ============================================================
  const geplanteMonate = [...neueMonate].filter((m) => m <= bisMonat);
  const alleMonate = [...new Set([...monateVon(u, bisMonat, vertraege), ...geplanteMonate])].sort();
  const zeilen = alleMonate
    .map((monat) => ({ monat, soll: sollKostenMonat(u, vertraege, monat) }))
    .filter((z) => z.soll > 0)                 // un mois sans loyer ne se réclame pas
    .map(({ monat, soll }) => {
      const ist = je.get(monat) || 0;
      return { monat, soll, ist,
        status: ist >= soll ? "bezahlt" : ist > 0 ? "teilweise" : "offen" };
    });
  const summeOffen = Math.round(zeilen.reduce((s, z) => s + Math.max(0, z.soll - z.ist), 0) * 100) / 100;
  return { zeilen, summeOffen };
}

/** 04.11.2026 · AUD-D12-009 — UNE DETTE, UNE LIGNE.
 *  L'Übersicht listait les échéances ouvertes (une ligne par contrat et par
 *  mois) PUIS, pour la même maison, la ligne « Miete offen » de
 *  `zahlungsStand` sur les MÊMES mois : deux contrats à 98 € donnaient trois
 *  lignes « 98,00 € offen » (294 €) pour 196 € réellement dus en base. Un
 *  mois tenu par une échéance se lit à l'échéance ; la ligne de la maison ne
 *  garde que les mois SANS échéance (le loyer d'une maison sans plan). */
export function rueckstandOhneFaelligkeit(u, bisMonat, zahlungen = null, vertraege = null) {
  const stand = zahlungsStand(u, bisMonat, zahlungen, vertraege);
  const gehalten = new Set((Array.isArray(zahlungen) ? zahlungen : [])
    .filter((z) => z && z.unterkunftId === (u && u.id) && z.monat).map((z) => z.monat));
  const zeilen = stand.zeilen.filter((z) => !gehalten.has(z.monat));
  return { zeilen, summeOffen: R2(zeilen.reduce((s, z) => s + Math.max(0, z.soll - z.ist), 0)) };
}

/** ============================================================
 *  05.09.2026 · S54 (« Teilzahlung, Restsoll und das je Kopf ohne Nenner »)
 *  — LE RESTE D'UN MOIS, UNE SEULE AUTORITÉ.
 *
 *  Le 02.09 la boîte d'encaissement des Verträge a cessé de proposer le
 *  SOLL ENTIER après un acompte : elle lit `zahlungVorgabe`, le RESTE d'une
 *  échéance. La MÊME boîte existe sur la carte de la maison
 *  (UnterkunftHaeuser, « 💶 Zahlung erfassen ») et n'avait jamais appris la
 *  règle : elle proposait `u.kostenMonat`, le loyer ENTIER, quoi qu'on ait
 *  déjà versé — la signature d'échec que S54 nomme mot pour mot (« le
 *  second formulaire repropose 1 600,00 € »).
 *
 *  Ici le reste se calcule pour un MOIS (pas pour une échéance) et par la
 *  seule arithmétique déjà en place : celle de `zahlungsStand`, qui unit le
 *  Soll du contrat et ce qui est encaissé sur ce mois. Sans ligne (mois
 *  hors des mois de vie, maison sans contrat), on retombe sur le Soll du
 *  mois — jamais sur un chiffre inventé. */
export function restMieteFuerMonat(u, monat, zahlungen = null, vertraege = null) {
  if (!u || !monat) return 0;
  const zeile = zahlungsStand(u, monat, zahlungen, vertraege).zeilen.find((z) => z.monat === monat);
  if (!zeile) return Math.max(0, R2(sollKostenMonat(u, vertraege, monat)));
  return Math.max(0, R2(zeile.soll - zeile.ist));
}

/** L'échéance (clé sœur §5D) qui tient un mois donné pour cette maison —
 *  celle par laquelle un versement COMPTE. `zahlungsStand` ignore un
 *  paiement legacy posé sur un mois déjà tenu par une échéance (« ce serait
 *  un doublon ») : un écran qui écrit quand même par la porte legacy
 *  encaisse de l'argent que plus aucun compteur ne lit. */
export function faelligkeitFuerMonat(u, monat, zahlungen = null) {
  if (!u || !monat || !Array.isArray(zahlungen)) return null;
  return zahlungen.find((z) => z && z.unterkunftId === u.id && z.monat === monat) || null;
}

export function unterkunftFehler(u) {
  if (!clean(u && u.name)) return "Name ist Pflicht";
  if (u.plaetze != null && String(u.plaetze) !== "" && !(+u.plaetze > 0)) return "Plätze: positive Zahl";
  if (u.kostenMonat != null && String(u.kostenMonat) !== "" && !(+u.kostenMonat >= 0)) return "Kosten dürfen nicht negativ sein";
  const vb = String(u.vertragsBeginn || "").slice(0, 10), ve = String(u.vertragsEnde || "").slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(vb) && /^\d{4}-\d{2}-\d{2}$/.test(ve) && ve < vb) return "Vertragsende liegt vor dem Beginn"; return null;   // P049-F1
}


// ============================================================
//  n°113 — L'IMPAKT des Unterkünfte : l'optimisation chiffrée.
//  Loyer total/mois, coût des logements VIDES (Leer-Kosten), coût moyen
//  par tête logée, et les contrats qui expirent (auslaufend/abgelaufen).
// ============================================================
export function unterkunftImpakt(unterkuenfte = [], datumIso, zuordnungen = null,
  vertraege = null, warnTage = VERTRAG_WARNUNG_TAGE) {
  const heute = datumIso || heuteIso();
  let gesamtMiete = 0, leerKosten = 0, koepfe = 0;
  const auslaufend = [], abgelaufen = [];
  for (const u of unterkuenfte || []) {
    const miete = monatsKostenAm(u, vertraege, heute);   // n°100 : le contrat fait foi
    // n°256 : le TERME et son problème ne se recalculent plus ici. `vertragsHinweis`
    // (n°254) est l'autorité — même source (Vertrag puis fiche), même arithmétique,
    // même fenêtre réglée. Cette boucle en tenait une COPIE : deux écritures de la
    // même règle, dont une seule était lue. C'est ainsi qu'un KPI et le panneau
    // quinze centimètres plus bas finissent par ne pas dire le même nombre.
    const hinweis = vertragsHinweis(u, vertraege, heute, warnTage);
    if (hinweis.art === "abgelaufen") {
      abgelaufen.push({ id: u.id, name: u.name, ende: hinweis.ende, miete });
      continue; // un contrat fini ne coûte plus — mais il se signale
    }
    gesamtMiete += miete;
    // AUDIT G05 : idem — sinon le cockpit annonce « tout vide » pendant
    // que la ligne du dessus compte onze personnes.
    const belegt = koepfeAm(u, heute, zuordnungen);
    koepfe += belegt;
    if (miete > 0 && belegt === 0) leerKosten += miete;
    // `quelle` voyage avec la ligne : le lecteur sait si c'est le Vertrag ou la
    // fiche qui a répondu, sans refaire le choix pour son compte.
    if (hinweis.art === "endet_bald")
      auslaufend.push({ id: u.id, name: u.name, tage: hinweis.tage,
        ende: hinweis.ende, quelle: hinweis.quelle, miete });
  }
  const r2 = (x) => Math.round(x * 100) / 100;
  return { gesamtMiete: r2(gesamtMiete), leerKosten: r2(leerKosten),
    jeKopf: koepfe > 0 ? r2(gesamtMiete / koepfe) : null, koepfe,
    auslaufend: auslaufend.sort((a, b) => a.tage - b.tage), abgelaufen };
}

// ============================================================
//  n°256 — LE TOTAL DU KPI « Verträge: Frist im Blick », écrit UNE fois.
//
//  Il additionne DEUX faits distincts, et c'est voulu :
//   · les TERMES qui tombent dans la fenêtre — par MAISON, via l'autorité
//     du n°253/254, donc les deux sources (le Vertrag quand il répond, la
//     fiche sinon). C'est `impakt.auslaufend` ;
//   · les DÉLAIS DE RÉSILIATION — par CONTRAT, car c'est le contrat qui
//     porte sa Kündigungsfrist. Une maison peut être dans l'un sans l'autre.
//
//  Le KPI comptait autrefois `vertragsAlarm.length` tout entier : il prenait
//  les termes VUS PAR LA COLLECTION (donc jamais ceux de la fiche) et il
//  aurait compté deux fois une maison présente dans les deux moitiés. Le
//  total vit ici pour qu'aucun écran ne se réinvente sa propre addition.
// ============================================================
export function fristenImBlick(impakt, vertragsAlarm = []) {
  const termine = ((impakt && impakt.auslaufend) || []).length;
  const kuendigungen = (vertragsAlarm || [])
    .filter((a) => a && a.art === "kuendigung").length;
  return termine + kuendigungen;
}


// ════════════════════════════════════════════════════════════
//  KONZEPT 07.08 (docs/KONZEPT-UNTERKUNFT-2026-08-07.md) — LE MODÈLE GLOBAL.
//
//  « Une Unterkunft → une capacité maximale → un nombre de Mitarbeiter
//    hébergés → une ou plusieurs Baustellen → une période → un coût. »
//  Pas de chambres, pas de lits — règle 20 : « pas un système hôtelier ».
//  Tout ce qui suit raisonne en NOMBRES et en PÉRIODES.
//
//  Quatre objets (§5) : Unterkunft · Zuordnung · Vertrag · Zahlung.
//  Les trois derniers vivent dans leurs PROPRES clés (§18) — ce fichier ne
//  connaît que leurs formes et leurs règles, jamais le stockage.
// ════════════════════════════════════════════════════════════

export const UNTERKUNFT_STATUS = ["Aktiv", "Voll", "Nicht verfügbar", "Beendet"];
export const UNTERKUNFT_TYPEN = ["Wohnung", "Haus", "Pension", "Hotel"];
export const ZAHLUNG_STATUS = ["Geplant", "Fällig", "Bezahlt", "Teilbezahlt", "Überfällig", "In Klärung"];
export const VERTRAG_ZYKLEN = ["monatlich", "woechentlich", "pauschal", "pro_person", "pro_nacht"];

/** Règles configurables (rien de codé en dur qui devrait se régler) :
 *  `bedarfAbStufe`  — dès quel éloignement domicile↔Baustelle le besoin est
 *                     probable : "fern" (défaut) ou "mittel".
 *  `warnAuslastung` — sous ce taux, une maison occupée est sous-utilisée.
 *  `vertragWarnTage`— fenêtre d'alerte avant l'échéance du contrat. */
export const REGELN_STANDARD = { bedarfAbStufe: "fern", warnAuslastung: WARN_AUSLASTUNG,
  vertragWarnTage: VERTRAG_WARNUNG_TAGE };
export const regelnMitStandard = (r) => ({ ...REGELN_STANDARD, ...(r || {}) });

const R2 = (x) => Math.round(x * 100) / 100;

/** 04.11.2026 · AUD-D12-005 — une date ISO À L'ÉCRAN : « 2026-11-30 » se lit
 *  « 30.11.2026 », un mois « 2026-11 » se lit « 11.2026 ». Lecture de chaîne,
 *  aucun fuseau (une date de contrat n'a pas d'heure) ; ce qui n'est pas une
 *  date ISO ressort tel quel. Les DONNÉES restent ISO. */
export function datumDe(x) {
  const t = String(x == null ? "" : x).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  m = /^(\d{4})-(\d{2})$/.exec(t);
  if (m) return `${m[2]}.${m[1]}`;
  return t;
}

/** Deux périodes ISO se chevauchent-elles ? Bornes incluses, bis vide = ouvert. */
export function zeitraumUeberlappt(aVon, aBis, bVon, bBis) {
  const av = tag(aVon), ab = tag(aBis), bv = tag(bVon), bb = tag(bBis);
  if (!av || !bv) return false;
  return (!ab || ab >= bv) && (!bb || bb >= av);
}

/** Nuits d'une période DANS un mois "YYYY-MM" (bornes incluses, en jours). */
export function naechteImMonat(von, bis, monat) {
  const v = tag(von); if (!v || !monat) return 0;
  const tageImMonat = new Date(+monat.slice(0, 4), +monat.slice(5, 7), 0).getDate();
  const mStart = `${monat}-01`;
  const mEnde = `${monat}-${String(tageImMonat).padStart(2, "0")}`;
  const b = tag(bis) || mEnde;
  const von2 = v > mStart ? v : mStart;
  const bis2 = b < mEnde ? b : mEnde;
  if (von2 > bis2) return 0;
  return Math.round((new Date(bis2 + "T12:00:00") - new Date(von2 + "T12:00:00")) / 86400000) + 1;
}

// ------------------------------------------------------------
//  §8 — L'OCCUPATION GLOBALE : Kapazität − untergebracht = frei.
// ------------------------------------------------------------
/** Le bilan de capacité d'UNE Unterkunft à une date, à partir des
 *  Zuordnungen. `geplant` et `tatsaechlich` s'additionnent sur toutes les
 *  Zuordnungen couvrant le jour — plusieurs Baustellen peuvent partager le
 *  même toit. Sans Zuordnung, les Belegungen legacy par personne font foi. */
export function kapazitaetsBilanz(u, zuordnungen = [], datum = new Date()) {
  const heute = tag(datum);
  const kapazitaet = +(u && u.plaetze) || 0;
  const aktive = zuordnungenOhneDoppel((zuordnungen || []).filter((z) => z && !z.beendet)).filter((z) =>   // AUD-D12-002 : une copie ne prend pas de place
    z.unterkunftId === (u && u.id) && zeitraumUeberlappt(z.von, z.bis, heute, heute));
  let geplant = 0, tatsaechlich = 0;
  for (const z of aktive) {
    geplant += +z.geplant || 0;
    tatsaechlich += +z.tatsaechlich || 0;
  }
  // R33 · 27.10.2026 : wer heute im Haus schläft, zählt — auch neben einer Zuordnung, die ihn (noch) nicht zählt
  // (Hauskarte « 1/3 belegt », Übersicht « 0/5 » und « KRITISCH LEER … noch niemand eingezogen » für dasselbe Haus).
  tatsaechlich = Math.max(tatsaechlich, belegungAm(u, heute).length);
  const frei = Math.max(0, kapazitaet - Math.max(geplant, tatsaechlich));
  return { kapazitaet, geplant, tatsaechlich, frei,
    ueberplant: kapazitaet > 0 && geplant > kapazitaet,
    ueberbelegt: kapazitaet > 0 && tatsaechlich > kapazitaet,
    nichtGenutzt: Math.max(0, geplant - tatsaechlich),
    zuordnungen: aktive };
}

// ============================================================
//  12.08 · DÉFAUT n°99 — LE QUATRIÈME LECTEUR DU MÊME FAIT.
//
//  Le n°97 avait nommé `geplant` dans le KPI, dans `auslastungsScore` et dans
//  `verschwendung`. La carte de l'onglet « Unterkünfte » ne l'avait pas reçu :
//  elle affichait « 0/12 belegt » et, dix pixels plus bas, « 9 Plätze frei ».
//  Sa pastille était même AMBRE à cause d'un `quote` qui compte
//  max(geplant, tatsächlich) = 3 — la couleur venait d'un nombre que le texte
//  refusait d'écrire.
//
//  C'est la troisième fois que la même correction doit voyager à la main
//  (n°50 → n°96, puis n°97 → ici). Alors on arrête de la recopier : la façon
//  de DIRE une occupation devient une fonction, et les écrans l'appellent.
//  Un écran qui oublie de nommer `geplant` doit désormais être un écran qui
//  n'appelle pas cette fonction — c'est visible à la lecture.
//
//  L'invariant tient en une ligne, et c'est lui que le banc garde :
//      belegt + (geplant − belegt, si réservé) + frei = kapazität
// ============================================================
export function belegungSagen(bilanz, belegtMindestens = 0) {
  const b = bilanz || {};
  const kapazitaet = +b.kapazitaet || 0;
  const geplant = +b.geplant || 0;
  const belegt = Math.max(+belegtMindestens || 0, +b.tatsaechlich || 0);
  return { belegt, kapazitaet, geplant, frei: +b.frei || 0,
    // On ne dit `geplant` que s'il ajoute un fait : sinon c'est du bruit.
    zeigeGeplant: geplant > belegt };
}

// ============================================================
//  R33 · 27.10.2026 — DER KPI ZÄHLTE NUR DIE ZUORDNUNGEN.
//  Rolle Unterkunft, Übersicht « Kapazität gesamt » : « 0/5 », während die
//  Hauskarte « 1/3 belegt » sagte. Die Karte nimmt für « belegt » das Maximum
//  aus Zuordnung (tatsächlich) und den Belegungen des Tages
//  (`belegungsAnzeige(…, belegt.length)`) ; der KPI addierte nur
//  `tatsaechlich` der Zuordnungen. Wer im Haus schläft, ohne dass die
//  Zuordnung ihn zählt, fehlte im KPI. Jetzt dieselbe Regel je Haus, dann die
//  Summe. Die Wurzel lag in `kapazitaetsBilanz` (Belegungen nur ohne aktive
//  Zuordnung) ; sie zählt sie jetzt immer, und diese Summe liest nur sie.
// ============================================================
/** Die Kapazität aller Häuser, die zählen (nicht Beendet / Nicht verfügbar). */
export function kapazitaetGesamt(unterkuenfte = [], zuordnungen = [], datum = new Date()) {
  let kapazitaet = 0, geplant = 0, tatsaechlich = 0, frei = 0, ueber = 0;
  for (const u of unterkuenfte || []) {
    const s = unterkunftStatus(u, zuordnungen, datum);
    if (s === "Beendet" || s === "Nicht verfügbar") continue;
    const b = kapazitaetsBilanz(u, zuordnungen, datum);
    kapazitaet += b.kapazitaet; geplant += b.geplant;
    tatsaechlich += b.tatsaechlich; frei += b.frei;
    // n°106 : l'excédent d'une maison sur-réservée se compte à part.
    ueber += Math.max(0, b.geplant - b.kapazitaet);
  }
  return { kapazitaet, geplant, tatsaechlich, frei, ueber };
}

/** La même chose pour UNE maison, bilan compris. */
export function belegungsAnzeige(u, zuordnungen = [], datum = new Date(), belegtMindestens = 0) {
  return belegungSagen(kapazitaetsBilanz(u, zuordnungen, datum), belegtMindestens);
}

// ============================================================
//  12.08 · DÉFAUT n°101 — LA RÉSERVATION QU'ON ENREGISTRE ET QU'ON NE REVOIT
//  JAMAIS. La table des Zuordnungen n'affichait que celles qui chevauchent
//  AUJOURD'HUI ; une réservation pour le 17.08 disparaissait à la seconde où
//  on l'enregistrait, pendant que le compteur de section les comptait toutes.
//  Ce qui suit rend les deux inséparables : on liste, et on DIT la position
//  de chaque ligne dans le temps.
// ============================================================
export function zuordnungLage(z, datum = new Date()) {
  if (!z) return null;
  if (z.beendet) return "beendet";
  const heute = tag(datum);
  if (zeitraumUeberlappt(z.von, z.bis, heute, heute)) return "laufend";
  return String(tag(z.von) || "") > heute ? "bevorstehend" : "abgelaufen";
}

/** Les Zuordnungen VIVANTES d'une maison, dans l'ordre du temps — la liste
 *  que l'écran doit montrer, et celle que le compteur doit compter. */
export function zuordnungenJeUnterkunft(zuordnungen, unterkunftId) {
  return (zuordnungen || [])
    .filter((z) => z && z.unterkunftId === unterkunftId && !z.beendet)
    .sort((a, b) => String(a.von || "").localeCompare(String(b.von || "")));
}

/** Le statut affiché d'une Unterkunft — le champ `status` saisi prime
 *  (« Nicht verfügbar » et « Beendet » se DÉCIDENT) ; sinon dérivé :
 *  Voll quand plus une place, Beendet après `verfuegbarBis`. */
export function unterkunftStatus(u, zuordnungen = [], datum = new Date()) {
  const gesetzt = clean(u && u.status);
  if (gesetzt && gesetzt !== "Aktiv" && gesetzt !== "Voll") return gesetzt;
  const heute = tag(datum);
  if (u && u.verfuegbarBis && tag(u.verfuegbarBis) < heute) return "Beendet";
  const b = kapazitaetsBilanz(u, zuordnungen, datum);
  if (b.kapazitaet > 0 && b.frei === 0) return "Voll";
  return "Aktiv";
}

// ------------------------------------------------------------
//  §6 — LA DÉTECTION DU BESOIN. Le système AIDE, il ne décide pas.
// ------------------------------------------------------------
/** Le besoin probable d'UN Mitarbeiter pour une Baustelle, fondé sur
 *  l'éloignement domicile↔chantier (naehe : nah/mittel/fern) contre la
 *  règle configurable. Sans adresse connue → "pruefen" : on ne devine pas. */
export function maBedarfStufe(maStart, baustellenAdr, regeln) {
  const R = regelnMitStandard(regeln);
  if (!clean(maStart) || !clean(baustellenAdr)) return "pruefen";
  const n = naehe(maStart, baustellenAdr);
  if (!n.stufe) return "pruefen";
  if (n.stufe === "fern") return "bedarf";
  if (n.stufe === "mittel") return R.bedarfAbStufe === "mittel" ? "bedarf" : "kein";
  return "kein";
}

/** Par Baustelle et période : planifiés · confirmés · besoin probable ·
 *  capacité couverte · non couvert. `eintraege` : [{name, maId?, start?}]
 *  les personnes planifiées (l'appelant les tire du plan) ; `bestaetigt` :
 *  prédicat optionnel — seuls les confirmés fondent le besoin ferme. */
export function bedarfJeBaustelle({ baustelle, von, bis, eintraege = [], baustellenAdr = "",
  zuordnungen = [], unterkuenfte = [], regeln = null, bestaetigt = null } = {}) {
  const personen = eintraege.filter((e) => clean(e && e.name));
  const bestaetigte = bestaetigt ? personen.filter((p) => bestaetigt(p)) : personen;
  const mitBedarf = [], pruefen = [], ohneBedarf = [];
  for (const p of bestaetigte) {
    const stufe = maBedarfStufe(p.start, baustellenAdr, regeln);
    (stufe === "bedarf" ? mitBedarf : stufe === "pruefen" ? pruefen : ohneBedarf).push(p);
  }
  // Capacité DÉJÀ prévue pour cette Baustelle sur la période (Zuordnungen).
  const gedeckt = zuordnungenOhneDoppel((zuordnungen || []).filter((z) => z && !z.beendet))
    .filter((z) => clean(z.baustelle).toLowerCase() === clean(baustelle).toLowerCase()
      && zeitraumUeberlappt(z.von, z.bis, von, bis))
    .reduce((s, z) => s + (+z.geplant || 0), 0);
  // Capacité encore LIBRE toutes maisons non terminées confondues.
  const frei = (unterkuenfte || [])
    .filter((u) => {
      const s = unterkunftStatus(u, zuordnungen, von || new Date());
      return s === "Aktiv" || s === "Voll";
    })
    .reduce((s, u) => s + kapazitaetsBilanz(u, zuordnungen, von || new Date()).frei, 0);
  const fehlt = Math.max(0, mitBedarf.length - gedeckt);
  // ============================================================
  //  12.08 · DÉFAUT n°104 — LA FONCTION SAVAIT DIRE CE QUI MANQUE,
  //  JAMAIS CE QUI EST EN TROP.
  //
  //  S-045 : « le chantier est fortement raccourci → besoin en baisse, maison
  //  sous-occupée, ALERTE ». Mesuré en production : BAU-001 passe de 3 à 1
  //  personne planifiée, et la réservation garde ses **3 places** —
  //  « 3 GEPLANT · 3 RESERVIERT, UNGENUTZT ». Aucune alerte ne bouge : ni le
  //  panneau OPTIMIERUNG, ni UNTERBELEGT, ni la Zuordnung elle-même.
  //
  //  `z.geplant` est saisi à la réservation et n'est **jamais** reconfronté au
  //  plan. Des lits payés pour personne, en silence.
  //
  //  On compare au nombre de personnes PLANIFIÉES sur le chantier, pas au
  //  sous-ensemble « besoin probable » : réserver 3 lits quand le chantier ne
  //  compte plus qu'une personne est un excédent CERTAIN, quelle que soit la
  //  distance de leurs domiciles. Comparer à `mitBedarf` crierait au loup dès
  //  qu'une adresse est encore à vérifier.
  // ============================================================
  const zuviel = Math.max(0, gedeckt - personen.length);
  // A4 23.12 : qui dort DÉJÀ dans une maison de cette Baustelle. Additif : `gedeckt`, `fehlt` et les cloches restent les mêmes.
  const mitBett = von ? bestaetigte.filter((p) => { const h = maUnterkunftAm(unterkuenfte, p.name, tag(von)) || (p.maId ? maUnterkunftAm(unterkuenfte, p.maId, tag(von)) : null); return !!h && unterkunftPasstZuBaustelle(h.unterkunft, baustelle); }) : [];
  return { baustelle, von: tag(von), bis: tag(bis),
    geplant: personen.length, bestaetigt: bestaetigte.length,
    mitBedarf, pruefen, ohneBedarf, gedeckt, freieKapazitaet: frei, fehlt, zuviel, mitBett };
}

/** n°149 — le logement est-il celui de CETTE Baustelle ?
 *
 *  Chaque Unterkunft porte SA Baustelle (`u.baustelle`) ; c'est déjà sur quoi
 *  `unterkunftFuerBaustelle` s'appuie. Mais l'état 🏠 ne la regardait jamais :
 *  dès qu'un Mitarbeiter avait un lit quelque part, l'écran affichait le même
 *  vert « vorhanden », qu'il travaille sur le chantier du logement ou sur un
 *  autre. Mesuré au TEST 50 : même vert sur T12-B, T12-C et T12-D-APRES pour
 *  un logement rattaché à T12-C.
 *
 *  ON NOMME, ON NE CONDAMNE PAS (leçon du n°145). Un logement peut
 *  légitimement servir deux chantiers voisins — c'est même son intérêt. Ce
 *  n'est donc pas une faute, c'est un fait à montrer : la décision reste à la
 *  Verwaltung. Sans l'une des deux Baustellen, rien à comparer : on n'invente
 *  pas un doute. */
export function unterkunftPasstZuBaustelle(unterkunft, baustelle) {
  const sienne = clean(unterkunft && unterkunft.baustelle).toLowerCase();
  const jour = clean(baustelle).toLowerCase();
  if (!sienne || !jour) return true;
  return sienne === jour;
}

// ------------------------------------------------------------
//  01.10.2026 — LE LIT QUI N'EST PAS ICI, DIT UNE FOIS POUR TOUS LES ÉCRANS.
//
//  LE DÉFAUT MESURÉ. `maHausStatus` sépare depuis le n°149 « il a un lit » de
//  « il a un lit, mais pour un AUTRE chantier » — et la colonne 🏠 du
//  Wochenplan le montre en ambre. Deux écrans de la clause 269 ne le
//  séparaient pas : ils prenaient `maUnterkunftAm` nu.
//    · L'onglet Entscheidung (UnterkunftBereich) rendait `stand: "vorhanden"`
//      pour un lit rattaché à un autre chantier : le dossier sortait de la
//      liste, et la comparaison Tankgeld contre Unterkunft — la raison même
//      pour laquelle la clause 269 existe — n'avait jamais lieu pour lui.
//    · La Freigabe Kraftstoff (LeitstandAnfragen) tenait le nom de la
//      Baustelle dans la main (`bs`, deux lignes plus haut) et ne le passait
//      pas. Conséquence pire qu'un silence : elle écrivait « Unterkunft
//      vorhanden (X), trotzdem Tank für n Tage: nur Hin und Zurück wären
//      nötig » sur un homme qui N'A PAS de lit pour ce chantier-là. Un
//      reproche faux, sur une décision d'argent, devant celui qui libère. Et
//      elle éteignait son signal de repos alors qu'il fait bien la route
//      tous les jours.
//
//  LA RÈGLE, ET POURQUOI ELLE NE CONDAMNE PERSONNE (n°145). Un logement qui
//  sert deux chantiers voisins est légitime, c'est même son intérêt. Un lit
//  ailleurs n'est donc pas une faute : c'est un FAIT qui change deux choses,
//  et seulement ces deux-là. ① Il n'éteint pas la question : l'homme fait la
//  route depuis ce lit jusqu'à ce chantier. ② Il déplace son POINT DE DÉPART :
//  la distance se mesure depuis le logement où il dort, pas depuis son
//  domicile — sans quoi la comparaison compare deux routes dont aucune n'est
//  la sienne. C'est le cas « départ depuis une Unterkunft actuelle » que le
//  concept du 30.09 laissait ouvert en §8.
// ------------------------------------------------------------
/**
 * Le lit d'un homme un jour donné, séparé en DEUX faits que rien ne doit
 * confondre : celui qu'il a POUR CETTE Baustelle, et celui qu'il a AILLEURS.
 *
 * @returns {{hier: object|null, andere: object|null, belegung: object|null,
 *            eigeneBaustelle: string}} `hier` éteint la question ; `andere`
 *   ne l'éteint pas et nomme le chantier du logement. Aucun lit du tout : les
 *   deux sont `null` — et `null` n'est pas « pas besoin de lit ».
 */
export function bettFuerBaustelle(unterkuenfte, maIdOderName, datum, baustelle = "") {
  const hat = maUnterkunftAm(unterkuenfte, maIdOderName, datum);
  if (!hat || !hat.unterkunft) return { hier: null, andere: null, belegung: null, eigeneBaustelle: "" };
  if (unterkunftPasstZuBaustelle(hat.unterkunft, baustelle))
    return { hier: hat.unterkunft, andere: null, belegung: hat.belegung || null, eigeneBaustelle: "" };
  return { hier: null, andere: hat.unterkunft, belegung: hat.belegung || null,
    eigeneBaustelle: clean(hat.unterkunft.baustelle) };
}

/** §7 — l'état 🏠 d'un Mitarbeiter pour l'Einsatztabelle. CINQ valeurs
 *  qui ne sont PAS des statuts de Schicht : information Unterkunft.
 *  vorhanden · andere_baustelle · fehlt · pruefung · nicht_notwendig.
 *  `baustelle` est optionnel : sans lui, le comportement d'hier est intact. */
export function maHausStatus({ maStart, baustellenAdr, unterkuenfte = [], maIdOderName,
  datum, baustelle = "", regeln = null } = {}) {
  const hat = maUnterkunftAm(unterkuenfte, maIdOderName, datum);
  if (hat) {
    // n°149 : avoir un lit ne veut pas dire en avoir un ICI.
    if (!unterkunftPasstZuBaustelle(hat.unterkunft, baustelle))
      return { stufe: "andere_baustelle", unterkunft: hat.unterkunft, belegung: hat.belegung,
        eigeneBaustelle: clean(hat.unterkunft && hat.unterkunft.baustelle) };
    return { stufe: "vorhanden", unterkunft: hat.unterkunft, belegung: hat.belegung };
  }
  const bedarf = maBedarfStufe(maStart, baustellenAdr, regeln);
  if (bedarf === "kein") return { stufe: "nicht_notwendig" };
  if (bedarf === "pruefen") return { stufe: "pruefung" };
  return { stufe: "fehlt" };
}

// ------------------------------------------------------------
//  §13 — LES QUATRE VALEURS : Soll · Ist · Genutzt · Leerstand.
// ------------------------------------------------------------
/** Le contrat ACTIF d'une Unterkunft à une date (le plus récent qui couvre). */
export function vertragAktivAm(vertraege = [], unterkunftId, datum = new Date()) {
  const heute = tag(datum);
  // R33 — « Beendet » HEISST « ENDET AM `bis` », NICHT « HAT NIE BESTANDEN ».
  // `beenden` setzt Status UND Terme ; der Filter auf den Status allein
  // löschte das Soll ALLER vergangenen Monate (offene Mieten, Statistik, auch
  // geschlossene Monate), sobald jemand « Vertrag beenden » drückte. Ein
  // beendeter Vertrag mit Terme zählt also bis zu ihm ; nur einer OHNE Terme
  // (Altbestand) bleibt aus.
  return vertraegeImZeitraum(vertraege, unterkunftId, heute, heute)[0] || null;
}

/** 04.11.2026 · AUD-D12-001 — les contrats (non stornés) d'une maison qui
 *  touchent une période, le plus récent d'abord : la règle de `vertragAktivAm`
 *  posée sur une PÉRIODE au lieu d'un jour. */
export function vertraegeImZeitraum(vertraege = [], unterkunftId, von, bis) {
  return (vertraege || []).filter((v) => v && v.unterkunftId === unterkunftId
    && zeitraumUeberlappt(v.von, v.bis, von, bis)
    && (clean(v.status) !== "Beendet" || !!tag(v.bis)) && !vertragStorniert(v))
    .sort((a, b) => String(b.von || "").localeCompare(String(a.von || "")));
}

/** Le Soll d'un MOIS : le contrat actif fait foi ; sans contrat, le champ
 *  legacy `kostenMonat` reste lu — compat sans perte. */
export function sollKostenMonat(u, vertraege = [], monat) {
  // n°100 : une seule lecture du loyer — celle de `monatsKostenAm`. Ce qui
  // était recopié ici l'était aussi ailleurs, et c'est ailleurs que ça a raté.
  //
  // ============================================================
  //  BUGS-947 · S198-1 — LE MOIS SE SONDAIT AU 15, ET AU 15 SEULEMENT.
  //
  //  `monatsKostenAm(u, vertraege, `${monat}-15`)` demande quel contrat est
  //  actif le QUINZE. Un bail qui commence le 20 ou se termine le 10 n'est
  //  donc actif aucun 15 de son premier (ou dernier) mois : le Soll de ce
  //  mois-là retombait sur le `kostenMonat` legacy, sinon sur 0 — alors que
  //  le loyer a bien couru, et que les échéances du plan le réclament.
  //  Dix jours de loyer qui n'existent nulle part dans les coûts.
  //
  //  On sonde donc le 15, PUIS, si le 15 ne trouve rien, le premier et le
  //  dernier jour du mois : un contrat qui couvre un jour quelconque du mois
  //  fait le Soll de ce mois. L'ordre compte — le 15 d'abord, pour qu'un
  //  mois pleinement couvert rende exactement ce qu'il rendait avant, au
  //  centime et par la même porte.
  // ============================================================
  if (!monat) return monatsKostenAm(u, vertraege, new Date());
  // ============================================================
  //  UK-05 · QCM A6 — AU JOUR PRÈS, ET CETTE PORTE D'ABORD.
  //  Allumée, la règle du jour remplace la somme de Q2 ci-dessous : deux
  //  contrats qui se partagent le mois sont comptés POUR LEURS JOURS, pas
  //  deux fois en entier. Les deux décisions se touchent ici — Q2 (04.11)
  //  « compter ce qui est versé », A6 (30.10) « au jour près, même règle
  //  partout » — et c'est pourquoi la porte reste ÉTEINTE au départ :
  //  allumée, c'est A6 qui parle, et le propriétaire seul l'allume.
  //  Aucun jour couvert : le repli d'en dessous, inchangé.
  // ============================================================
  if (mieteAnteiligAn(monat)) {
    const a = anteiligeMonatsKosten(u, vertraege, String(monat).slice(0, 7));
    if (a.tage) return a.betrag;
  }
  // ============================================================
  //  04.11.2026 · AUD-D12-001 / Q2 — DÉCISION DU PROPRIÉTAIRE (04.11, ~06:10) :
  //  « compter ce qui est versé (196 € pour deux contrats sur le mois) ».
  //  Deux contrats (non stornés) de la même maison qui touchent le même mois
  //  — une prolongation, un second bail — sont DEUX loyers : le plan pose une
  //  échéance par contrat (repository.planErzeugen, betrag + nebenkosten) et
  //  le bailleur encaisse les deux. Le Soll du mois est donc leur SOMME, la
  //  même que le plan ; Übersicht (aufteilungJeBaustelle), Statistik
  //  (sammler.kostenAusUnterkunft) et monatsTore lisent tous cette porte.
  //  Un seul contrat dans le mois : la règle d'avant, inchangée au centime.
  // ============================================================
  if (u && u.id) {
    const imMonat = vertraegeImZeitraum(vertraege, u.id, `${monat}-01`, monatsEnde(monat));
    if (imMonat.length > 1)
      return R2(imMonat.reduce((s, v) => s + (+v.betrag || 0) + (+v.nebenkosten || 0), 0));
  }
  const mitte = monatsKostenAm(u, vertraege, `${monat}-15`);
  if (mitte > 0) return mitte;
  for (const tagImMonat of [`${monat}-01`, monatsEnde(monat)]) {
    const k = monatsKostenAm(u, vertraege, tagImMonat);
    if (k > 0) return k;
  }
  // ============================================================
  //  04.11.2026 · AUD-D12-001 — TROIS SONDES NE SONT PAS « UN JOUR
  //  QUELCONQUE DU MOIS ».
  //  Le commentaire ci-dessus promet qu'un contrat qui couvre un jour
  //  quelconque du mois fait le Soll ; les sondes ne regardaient que le 15,
  //  le 1er et le dernier. La Pension de la simulation (contrats 11.–12.11
  //  et 12.–13.11, 98 €) n'est active à AUCUNE des trois : le mois retombait
  //  sur la fiche legacy, sinon sur 0, pendant que les échéances du plan
  //  réclamaient 2 × 98 €. On lit donc enfin la période entière — le contrat
  //  qui la touche (s'il y en a deux, la somme plus haut : décision Q2).
  // ============================================================
  if (u && u.id) {
    const v = vertraegeImZeitraum(vertraege, u.id, `${monat}-01`, monatsEnde(monat))[0];
    if (v) return R2((+v.betrag || 0) + (+v.nebenkosten || 0));
  }
  return mitte;
}

/** 04.11.2026 · AUD-D12-001 — DEUX CONTRATS SUR UN MOIS : L'ÉCART QUI RESTE.
 *  Décision Q2 (04.11) : le Soll du mois est la SOMME des contrats du mois,
 *  comme le plan d'échéances. L'écart « plan 2 loyers / Soll 1 » n'existe
 *  donc plus ; ne sort ici qu'une maison dont le plan posé (`zahlplan`,
 *  échéances modifiées à la main…) diffère encore de ce qui est compté
 *  comme coût (`gezaehlt`), avec ce qui est versé (`bezahlt`). */
export function vertragsUeberschneidungen(unterkuenfte = [], vertraege = [], zahlungen = [], monat) {
  const out = [];
  if (!monat) return out;
  for (const u of unterkuenfte || []) {
    if (!u || !u.id) continue;
    const im = vertraegeImZeitraum(vertraege, u.id, `${monat}-01`, monatsEnde(monat));
    if (im.length < 2) continue;
    const ids = new Set(im.map((v) => v.id));
    const eigene = (zahlungen || []).filter((z) => z && z.unterkunftId === u.id && z.monat === monat
      && (!z.vertragId || ids.has(z.vertragId)));
    const zeile = { unterkunftId: u.id, name: u.name, monat, vertraege: im,
      zahlplan: R2(eigene.reduce((s, z) => s + (+z.betragSoll || 0), 0)),
      bezahlt: R2(eigene.reduce((s, z) => s + (+z.betragIst || 0), 0)),
      gezaehlt: sollKostenMonat(u, vertraege, monat) };
    // Q2 : plan = Soll → plus rien à dire (sans plan posé non plus).
    if (eigene.length && Math.round(zeile.zahlplan * 100) !== Math.round(zeile.gezaehlt * 100)) out.push(zeile);
  }
  return out;
}

// ============================================================
//  ST-14 · 14.11.2026 (proposition g4a) — UNE SEULE RÈGLE POUR LA MAISON VIDE.
//
//  Aujourd'hui elles sont DEUX, et l'écran ne fait que le DIRE : sans
//  Zuordnung ni Belegung, l'Übersicht chiffre la maison 100 % Leerstand
//  (`aufteilungJeBaustelle`, `leerstand.anteil = 1`), tandis que la
//  Statistik pose le loyer ENTIER sur le chantier de rattachement
//  (Wortlaut 45), ou en pauschal sur tous. `leerstandStatistikAbweichung`
//  nomme chaque maison où les deux lectures divergent — un pansement, pas
//  une règle.
//
//  LA RÈGLE UNIQUE : ce que personne n'occupe est du Leerstand, classé
//  Gemeinkosten, jamais réparti (simulation s.164/177, Konzept Statistik
//  §B.4). Elle vit DANS LA STATISTIK (`sammler.kostenAusUnterkunft`,
//  couloir C2a) : ce n'est pas ma moitié, et je n'y touche pas.
//
//  CE QUE FAIT CETTE MOITIÉ-CI : quand la Statistik suit la même règle, il
//  n'y a plus d'écart à nommer, et l'alerte s'en va. Les deux moitiés
//  DOIVENT porter le MÊME interrupteur `leerstand:eine_regel` — allumer
//  celui-ci sans l'autre ferait taire un écart qui existe encore. L'ordre
//  d'allumage : la Statistik d'abord, l'écran ensuite ; ils ne se lisent
//  pas l'un l'autre, c'est la fiche docs/schalter qui le tient.
//
//  AUS (départ) : l'alerte reste, au mot près. Rien d'autre ne change —
//  aucun montant, ni ici ni ailleurs.
// ============================================================
export const LEERSTAND_EINE_REGEL_SCHALTER = "leerstand:eine_regel";
export const leerstandEineRegelAn = () => {
  try { return schalterAn(LEERSTAND_EINE_REGEL_SCHALTER); } catch { return false; }
};

/** 04.11.2026 · AUD-D17-009 — DEUX LECTURES DE LA MÊME MAISON VIDE, DITES.
 *  Sans Zuordnung ni Belegung dans le mois, l'Übersicht compte le loyer 100 %
 *  Leerstand ; la Statistik (Wortlaut 45, « regard historique ») le pose sur le
 *  chantier de rattachement, ou en pauschal sans chantier. Le montant ne bouge
 *  pas ici : chaque maison concernée est NOMMÉE, avec ce que la Statistik en
 *  fait. La règle unique est une proposition à part (vorschlag-g4a-leerstand). */
export function leerstandStatistikAbweichung(unterkuenfte = [], zuordnungen = [], vertraege = [], monat) {
  const out = [];
  if (leerstandEineRegelAn()) return out;   // ST-14 : la Statistik suit la même règle, il n'y a plus d'écart à nommer
  if (!monat) return out;
  for (const u of unterkuenfte || []) {
    if (!u || !u.id) continue;
    const t = aufteilungJeBaustelle({ unterkunft: u, zuordnungen, monat, vertraege });
    if (!(t.betragMonat > 0) || t.teile.length || t.naechtePlaetze) continue;
    out.push({ unterkunftId: u.id, name: u.name, monat, betrag: t.betragMonat,
      statistikBaustelle: clean(u.baustelle) || null });
  }
  return out;
}

/** 04.11.2026 · AUD-D12-003/010 — le statut d'un contrat À UNE DATE. Le
 *  statut stocké reste « Aktiv » après `bis` ; l'Übersicht, elle, compte ce
 *  contrat « ABGELAUFEN ». Un seul mot pour les deux écrans. */
export function vertragStatusAm(v, datum = new Date()) {
  if (!v) return "";
  if (vertragStorniert(v)) return VERTRAG_STORNIERT;
  if (clean(v.status) === "Beendet") return "Beendet";
  const b = tag(v.bis);
  if (b && b < tag(datum)) return "Abgelaufen";
  return clean(v.status) || "Aktiv";
}

/** Le dernier jour d'un mois « AAAA-MM », en clair. */
export function monatsEnde(monat) {
  const [j, m] = String(monat || "").split("-").map(Number);
  if (!(j > 0) || !(m >= 1 && m <= 12)) return `${monat}-28`;
  // Jour 0 du mois suivant = dernier jour de celui-ci ; midi, jamais minuit,
  // pour qu'aucun fuseau ne fasse glisser la date.
  const d = new Date(j, m, 0, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** §13, l'exemple du concept : genutzt/Leerstand par la CAPACITÉ.
 *  Monatskosten 3000 · Kapazität 10 · untergebracht 6 → 60 % / 40 %. */
export function sollIstLeerstand({ soll = 0, ist = null, kapazitaet = 0, tatsaechlich = 0 } = {}) {
  const kosten = ist != null ? +ist : +soll;
  if (!(kapazitaet > 0) || !(kosten > 0))
    return { soll: R2(+soll), ist: ist != null ? R2(+ist) : null,
      genutzt: null, leerstand: null, genutztKosten: null, leerstandKosten: null };
  const quote = Math.min(1, Math.max(0, tatsaechlich / kapazitaet));
  return { soll: R2(+soll), ist: ist != null ? R2(+ist) : null,
    genutzt: R2(quote * 100), leerstand: R2((1 - quote) * 100),
    genutztKosten: R2(kosten * quote), leerstandKosten: R2(kosten * (1 - quote)) };
}

/** « Kosten pro Mitarbeiter und Nacht » — coûts ÷ nuits réelles. */
export function kostenProNacht(kosten, naechte) {
  return naechte > 0 ? R2((+kosten || 0) / naechte) : null;
}

// ------------------------------------------------------------
//  §14 — L'AFFECTATION : une maison, plusieurs Baustellen.
// ------------------------------------------------------------
/** Répartit les coûts d'UN mois entre les Baustellen d'une Unterkunft.
 *  `methode` : "personen" (défaut) · "naechte" · "manuell" (z.anteilProzent).
 *  Rend { betragMonat, teile:[{baustelle, zuordnungId, anteil, betrag}],
 *  leerstand:{anteil, betrag} }. La part suit `zuordnungId` — ids STABLES
 *  en aval, le Leerstand reste VISIBLE et jamais réparti en douce. */
export function aufteilungJeBaustelle({ unterkunft, zuordnungen = [], monat, kosten = null,
  vertraege = [], methode = "personen" } = {}) {
  const uid_ = unterkunft && unterkunft.id;
  const betragMonat = kosten != null ? +kosten : sollKostenMonat(unterkunft, vertraege, monat);
  const kapazitaet = +(unterkunft && unterkunft.plaetze) || 0;
  const naechteMonat = naechteImMonat(`${monat}-01`, `${monat}-31`, monat) || 0;
  // La part réellement UTILISÉE du mois, en NUITS-PLACES (AUDIT G05) — une
  // seule écriture, lue par les deux branches ci-dessous.
  const quoteVon = (nP) => (kapazitaet > 0 && naechteMonat > 0
    ? Math.min(1, nP / (kapazitaet * naechteMonat)) : 1);
  const aktive = zuordnungenOhneDoppel(zuordnungen || []).filter((z) => z && z.unterkunftId === uid_ && zuordnungZaehlt(z)
    && naechteImMonat(z.von, z.bis, monat) > 0);   // AUD-D12-002 : une copie identique ne pèse pas dans la clé
  if (!aktive.length) {
    // ============================================================
    //  22.08 · DÉFAUT n°327 — LA MAISON HABITÉE ÉTAIT DÉCLARÉE VIDE
    //  EN ARGENT.
    //
    //  L'AUDIT G05 a tranché une fois pour toutes qui répond à « combien de
    //  têtes dorment ici » : les Zuordnungen quand il y en a, les Belegungen
    //  legacy sinon (`koepfeAm`, `kapazitaetsBilanz` l. 584). Le modèle §13
    //  des EUROS, lui, n'a jamais reçu ce repli : il ne regardait que les
    //  Zuordnungen, et rendait donc « 100 % leerstand » pour toute maison
    //  habitée par le seul modèle historique.
    //
    //  MESURÉ À L'ÉCRAN (production, chunk index-Bc7UpOiu.js, 22.08.2026,
    //  profil 🏠 Unterkunft) — le même écran, à quinze centimètres :
    //
    //    KAPAZITÄT GESAMT              « 1/16 · 6.25 % genutzt »
    //    LEERSTAND (BEZAHLT, UNBEWOHNT) « 2300,00 € »  ← soit 100 % de
    //    MIETE GESAMT / MONAT           « 2300,00 € »     la location
    //    …et douze lignes plus bas, sur la maison en cause :
    //    « P-TEST51-TEILBELEGT: 1/4 belegt — 1000,00 € je Kopf ·
    //       750,00 €/Monat für 3 leere Plätze »
    //
    //  Le panneau chiffrait la vacance à 750,00 € pendant que le KPI la
    //  chiffrait à 1000,00 € pour la même maison et le même mois. Deux
    //  chiffres d'argent pour la même vacance : exactement ce que le
    //  commentaire du KPI (UnterkunftUebersicht l. 99-103) s'interdisait.
    //
    //  FAMILLE (ii) — une valeur que personne ne lit : les Belegungen sont
    //  lues par l'autorité des têtes et ignorées par celle des euros.
    //  BALAYAGE : `koepfeAm`, `kapazitaetsBilanz`, `auslastungsScore`,
    //  `verschwendung`, `unterkunftImpakt`, `unterkunftZusammenlegung`
    //  passent tous par le repli ; `aufteilungJeBaustelle` était le SEUL
    //  lecteur d'occupation du module à ne pas l'avoir.
    //
    //  CE QUI NE BOUGE PAS, ET C'EST VOULU : `teile` reste vide. Seule une
    //  Zuordnung porte une Baustelle ; une Belegung legacy n'en porte pas,
    //  et on ne répartit pas un euro sur un chantier qu'aucune donnée ne
    //  nomme. `statistik/sammler.js` (l. 336-347) ignore d'ailleurs cette
    //  branche et impute le Soll ENTIER au chantier de la fiche : aucun
    //  euro ne se déplace dans la Statistik.
    // ============================================================
    const naechtePlaetze = ((unterkunft && unterkunft.belegungen) || [])
      .reduce((s, b) => s + naechteImMonat(b && b.von, b && b.bis, monat), 0);
    // Personne, nulle part dans le mois : la vacance reste TOTALE, mot pour
    // mot la réponse d'avant — y compris quand la capacité est inconnue.
    // Q24 (02.09.2026, agents) — `nichtZugeordnet` sort de TOUTES les
    // branches, pour que le lecteur n'ait jamais à tester sa présence. Ici
    // aucune Zuordnung ne nomme de Baustelle : il n'y a pas de clé de
    // répartition à trahir, donc rien à déclarer non imputé.
    if (!naechtePlaetze)
      return { betragMonat: R2(betragMonat), teile: [], naechtePlaetze: 0,
        nichtZugeordnet: { anteil: 0, betrag: 0 },
        leerstand: { anteil: 1, betrag: R2(betragMonat) } };
    const quote = quoteVon(naechtePlaetze);
    const nutzbar = R2(betragMonat * quote);
    return { betragMonat: R2(betragMonat), teile: [], naechtePlaetze,
      nichtZugeordnet: { anteil: 0, betrag: 0 },
      leerstand: { anteil: R2((1 - quote) * 100) / 100, betrag: R2(betragMonat - nutzbar) } };
  }
  const koepfeVon = (z) => Math.max(+z.tatsaechlich || 0, 0) || Math.max(+z.geplant || 0, 0);
  const gewicht = (z) => {
    if (methode === "manuell") return +z.anteilProzent || 0;
    if (methode === "naechte") return koepfeVon(z) * naechteImMonat(z.von, z.bis, monat);
    return koepfeVon(z);                                   // "personen"
  };
  const gewichte = aktive.map(gewicht);
  const summe = gewichte.reduce((s, g) => s + g, 0);
  // Part réellement UTILISÉE du mois : têtes contre capacité (§13).
  //
  // AUDIT G05 — LE TEMPS COMPTE AUTANT QUE LES TÊTES.
  // On additionnait les têtes de TOUTES les périodes du mois sans regarder
  // QUAND. Un chantier en deux phases — 8 personnes du 1 au 10, puis les
  // mêmes 8 du 21 au 31 — donnait 16 têtes sur 10 places, plafonné à 100 %
  // « tout utilisé » : les dix nuits vides du milieu disparaissaient, et
  // avec elles les 1 374 € payés pour une maison fermée. On mesure
  // désormais en NUITS-PLACES : Σ(têtes × nuits) ÷ (capacité × nuits du
  // mois). Le cas plein ne bouge pas (8 × 31 ÷ 10 × 31 = 80 %, l'exemple
  // du concept) ; le trou, lui, se voit enfin.
  const naechtePlaetze = aktive.reduce((s, z) => s + koepfeVon(z) * naechteImMonat(z.von, z.bis, monat), 0);
  const quote = quoteVon(naechtePlaetze);
  const nutzbar = R2(betragMonat * quote);
  // ============================================================
  //  02.09.2026, agents · Q24 — « MANUELL » RENORMALISAIT LES POURCENTAGES
  //  QUE LA VERWALTUNG AVAIT ÉCRITS.
  //
  //  Le poids manuel était bien lu (l. 884), puis repassait par la
  //  normalisation des têtes et des nuits — `gewichte[i] / summe`. Quand la
  //  somme des pourcentages SAISIS ne faisait pas 100, chaque part était
  //  étirée jusqu'à ce qu'elle la fasse : 30 % + 20 % de 1 000,00 € rendaient
  //  600,00 € et 400,00 €. 300,00 € migraient sur un chantier auquel personne
  //  ne les avait mis, et les 500,00 € non imputés ne se lisaient nulle part.
  //  Un pourcentage qu'on renormalise n'est plus un pourcentage.
  //
  //  PROPRIETAIRE A TRANCHÉ (Q24) : `anteilProzent` est un POURCENTAGE ABSOLU du
  //  loyer — personne ne l'étire — et une répartition manuelle dont la somme
  //  des parts ne fait pas 100 est REFUSÉE À L'ÉCRITURE (`anteilSummeFehler`,
  //  appelée par le repository). Ce qui resterait non imputé sur des données
  //  anciennes sort ici sous son propre nom, `nichtZugeordnet` : il ne se
  //  confond pas avec le Leerstand — la vacance, c'est de l'argent payé pour
  //  un lit vide ; ceci, c'est de l'argent qu'aucun chantier n'a reçu — et il
  //  ne se pose sur AUCUNE Baustelle.
  // ============================================================
  const manuell = methode === "manuell";
  const quotient = (i) => (manuell ? gewichte[i] / 100 : (summe > 0 ? gewichte[i] / summe : 0));
  const teile = aktive.map((z, i) => ({
    baustelle: z.baustelle, zuordnungId: z.id,
    anteil: R2(quotient(i) * 100) / 100,
    betrag: R2(nutzbar * quotient(i)),
  }));
  const verteilteCent = () => Math.round(teile.reduce((s, t) => s + t.betrag, 0) * 100);
  // Le reste d'arrondi va à la plus grosse part — comparé en CENTIMES
  // entiers : 1000 − 999.99 vaut 0.00999… en flottant, pas 0.01. En
  // « manuell », ce rattrapage ne vaut que si les parts couvrent bien 100 % :
  // sinon le reste n'est pas un centime d'arrondi mais du loyer non imputé, et
  // le poser sur la plus grosse part serait exactement la migration que Q24
  // ferme.
  const restCent = Math.round(nutzbar * 100) - verteilteCent();
  if (teile.length && restCent !== 0 && (!manuell || Math.round(summe * 100) === 10000)) {
    const gross = teile.reduce((a, b) => (b.betrag > a.betrag ? b : a));
    gross.betrag = R2(gross.betrag + restCent / 100);
  }
  // Ce que personne n'a imputé, rendu LISIBLE (Q24) — 0 par construction pour
  // « personen » et « naechte », dont la clé couvre toute la part utilisée.
  const offenCent = Math.max(0, Math.round(nutzbar * 100) - verteilteCent());
  const nichtZugeordnet = { anteil: nutzbar > 0 ? R2(offenCent / (nutzbar * 100) * 100) / 100 : 0,
    betrag: offenCent / 100 };
  // `naechtePlaetze` sort d'ici (08.08) : les nuits-places du mois étaient
  // calculées puis jetées, et `kostenProNacht` — « Kosten pro Mitarbeiter und
  // Nacht », §13 — n'avait aucune source pour le dénominateur. La recalculer
  // ailleurs aurait fait un second compte des nuits ; on rend celui-ci.
  return { betragMonat: R2(betragMonat), teile, naechtePlaetze, nichtZugeordnet,
    leerstand: { anteil: R2((1 - quote) * 100) / 100, betrag: R2(betragMonat - nutzbar) } };
}

// ------------------------------------------------------------
//  §5D — LES PAIEMENTS : statuts riches, différence explicite.
// ------------------------------------------------------------
/** Le statut d'une Zahlung — le champ saisi prime quand c'est une DÉCISION
 *  (« In Klärung ») ; sinon dérivé de l'échéance et des montants. */
export function zahlungStatus(z, datum = new Date()) {
  if (clean(z && z.status) === "In Klärung") return "In Klärung";
  const soll = +(z && z.betragSoll) || 0;
  const ist = +(z && z.betragIst) || 0;
  if (ist >= soll && soll > 0) return "Bezahlt";
  if (ist > 0) return "Teilbezahlt";
  if (!(soll > 0)) return "Geplant";   // 24.12.2026 (falsche Alarme) : « Miete Überfällig … 0,00 € offen » : ohne Betrag ist nichts überfällig
  const heute = tag(datum), faellig = tag(z && z.faelligAm);
  if (faellig && faellig < heute) return "Überfällig";
  if (faellig && faellig === heute) return "Fällig";
  return "Geplant";
}

export const zahlungDifferenz = (z) => R2((+(z && z.betragSoll) || 0) - (+(z && z.betragIst) || 0));

/** 02.09.2026, agents (R13) — CE QU'UNE BOÎTE D'ENCAISSEMENT DOIT PROPOSER :
 *  le RESTE, et 0 quand il n'y a plus rien à payer. L'écran écrivait
 *  `zahlungDifferenz(z) || z.betragSoll` : un `||` ne distingue pas « rien à
 *  payer » de « pas de valeur », si bien qu'un mois soldé au centime mais mis
 *  « In Klärung » (une DÉCISION, qui prime sur les montants) se voyait
 *  reproposer le loyer ENTIER — que `erfassen` AJOUTE (repository.js : « les
 *  paiements S'AJOUTENT »). Valider la valeur proposée doublait l'encaissement.
 *  Une seule autorité pour ce chiffre, et elle est ici. */
export const zahlungVorgabe = (z) => Math.max(0, zahlungDifferenz(z));

/** LOT 524 (09.10.2026, audit LAUF 3, classe C) : le motif du refus d'un
 *  montant encaisse. Rend "" quand le montant est positif, sinon la phrase
 *  (cle de traduction) que l'ecran montre. La virgule vaut le point. */
export const ZAHLUNG_BETRAG_NICHT_POSITIV =
  "Der Betrag muss größer als 0 sein, nichts wurde gespeichert.";
export const zahlungBetragFehler = (text) => {
  // BUGS-947 · S198-3 — « 1.234,56 » SE FAISAIT REFUSER. Le simple échange de
  // la virgule en rendait « 1.234.56 », donc NaN, donc « le montant doit être
  // supérieur à 0 » sur un montant parfaitement écrit. Aucun chiffre faux
  // n'était enregistré (le refus protégeait), mais l'encaissement ne pouvait
  // pas se saisir comme la maison l'écrit.
  const n = zahlAusDe(text);
  return n != null && n > 0 ? "" : ZAHLUNG_BETRAG_NICHT_POSITIV;
};

/** R33 — LE MONTANT ENREGISTRÉ EST CELUI QUE LA GARDE A LU. La garde lisait
 *  « 1.200 » avec `zahlAusDe` (1 200 €) et l'écran enregistrait
 *  `replace(",", ".")` (1,20 €) ; « 1.234,56 » passait la garde puis partait
 *  en NaN. Une seule lecture : celle-ci. `null` = illisible. */
export const zahlungBetragZahl = (text) => zahlAusDe(text);

/** 24.12.2026 (falsche Alarme) — « Vertrag endet » alors que la suite est déjà signée : un autre contrat vivant de la même maison commence au plus tard
 *  le lendemain de la fin et va plus loin. Il n'y a alors plus rien à décider. Miroir au serveur : uk_fristen_soll. */
export function vertragFortgesetzt(v, vertraege = []) {
  const ende = tag(v && v.bis); if (!ende || !v.unterkunftId) return false;
  const d = new Date(ende + "T12:00:00"); d.setDate(d.getDate() + 1); const danach = isoDay(d);
  return (vertraege || []).some((w) => w && w !== v && w.id !== v.id && w.unterkunftId === v.unterkunftId && clean(w.status) !== "Beendet" && !vertragStorniert(w)
    && tag(w.von) && tag(w.von) <= danach && (!tag(w.bis) || tag(w.bis) > ende));
}

/** La date limite pour résilier : Vertragsende − Kündigungsfrist. */
export function kuendigungsDeadline(v) {
  const ende = tag(v && v.bis);
  const frist = +(v && v.kuendigungsfristTage) || 0;
  if (!ende || !frist) return null;
  const d = new Date(ende + "T12:00:00");
  d.setDate(d.getDate() - frist);
  return isoDay(d);
}

// ------------------------------------------------------------
//  24.09.2026 · n°453 — LE TITRE DE LA CLOCHE DE CONTRAT DIT LA DATE, JAMAIS
//  UN COMPTE À REBOURS.
//
//  CE QUI ÉTAIT MESURÉ DANS LA SOURCE. `UnterkunftUebersicht` composait
//  « Vertrag endet in 28 Tagen: <maison> » et « Kündigungsfrist: 3 Tage
//  (2026-08-16) », où `a.tage` est recalculé à chaque rendu contre le jour
//  courant. Or l'identifiant de cette cloche — `uk-vertrag:<drole>:<art>:<id>`
//  — ne porte AUCUN palier : rien n'absorbait le mouvement. Le titre changeait
//  donc chaque jour pendant toute la fenêtre d'avertissement (60 jours par
//  défaut), `meldungUnveraendert` (notifications/repository.js l.295)
//  répondait « changé », `sendeAlle` réécrivait `state:notifv2` (l.883),
//  l'entrée repartait avec un `created_at` NEUF (l.869) et une ligne
//  `notifications_gesendet` partait au Verlauf (l.889) — au premier
//  chargement du jour nouveau, sans un geste.
//
//  LE TITRE PORTE DÉSORMAIS LA DATE : doctrine R07/A12 du 03.09
//  (verwaltung/repository.js l.2240). Un contrat qui finit le 30.09.2026 le
//  dit tous les jours de la même façon. Les deux clés `tt()` employées ici
//  existent déjà dans les cinq langues (i18n.auto.js) : aucune clé neuve.
//
//  LE PANNEAU, LUI, GARDE SON COMPTE À REBOURS (UnterkunftUebersicht l.695,
//  l.697) : c'est un ÉCRAN, il se recalcule à chaque rendu et n'écrit rien.
//
//  LA RÈGLE VIT ICI, pas dans le JSX, pour la même raison que
//  `AU_MAHN_STUFEN` et `MAHN_STUFEN` : le dépôt n'a ni jsdom ni
//  testing-library, aucun banc ne peut faire partir l'effet de cet écran — et
//  un banc qui recopierait le gabarit resterait vert le jour où l'écran dérive.
//
//  CE QUE CECI NE TRANCHE PAS : l'identifiant reste sans palier, alors que ses
//  trois sœurs en ont un (`fz-tuev:…:<stufe>`, `dok-ablauf:…:<stufe>`,
//  `ks-beleg-mahnung:…:<stufe>`). Conséquence, vérifiée : `prioritaet` bascule
//  UNE fois d'« info » à « wichtig » au 14ᵉ jour, ce qui réécrit la cloche ce
//  jour-là — une fois, pas soixante. Le nombre de marches est une règle de
//  métier, pas une décision de code : la question est posée à Proprietaire, elle
//  n'est pas tranchée ici.
// ------------------------------------------------------------
export function vertragGlockeTitel(a) {
  const alarm = a || {};
  const v = alarm.v || {};
  return alarm.art === "ablauf"
    ? `${tt("Vertrag endet")} ${berlinDatum(v.bis)}: ${alarm.haus ? alarm.haus.name : ""}`
    : `${tt("Kündigungsfrist")}: ${berlinDatum(alarm.deadline)}`;
}

// ============================================================
//  22.08 · DÉFAUT n°328 — LA BOÎTE PROMETTAIT DE NOMMER SA CIBLE ET
//  RÉCITAIT UN UUID.
//
//  MESURÉ À L'ÉCRAN (production, chunk `index-Bc7UpOiu.js`, profil
//  🏠 Unterkunft, 22.08.2026) en jouant le TEST 69 : la boîte du geste
//  « ⏹ Vertrag beenden », relue au DOM, dit mot pour mot :
//
//      🗑 · Vertrag beenden? · 3a50c3f4-b32e-4989-8c41-c8c22f11fd6d ·
//      Der Vertrag bleibt dokumentiert — nur die Laufzeit endet. ·
//      Grund (Pflicht)
//
//  Cinq contrats étaient à l'écran, dont trois portant la même mention
//  « BEENDET · 1,00 €/MONAT » : l'opérateur ne pouvait pas savoir lequel il
//  arrêtait. Le `n°261` a établi qu'une porte doit NOMMER sa cible ; le
//  `n°323` qu'elle doit la nommer comme l'écran la nomme.
//
//  FAMILLE (ii) — l'identité existait à dix lignes de là, dans l'en-tête de
//  la carte (`📄 {haus.name} · {v.partner}`), et personne ne la lisait. Le
//  repli `v.name || v.id` visait un champ `name` qu'un Vertrag N'A PAS : la
//  branche UUID était donc la SEULE atteignable, à chaque fois, depuis
//  toujours.
//
//  BALAYAGE DE LA FAMILLE, même commit — `text: X.name || X.id` dans le
//  dépôt : `UnterkunftZuordnungen.jsx` l. 49 souffre du même mal (une
//  Zuordnung n'a pas de `name` non plus) ; `UnterkunftHaeuser.jsx` l. 367
//  vise une Unterkunft, qui a bien un `name` — il est CORRECT et n'est pas
//  touché. Le défaut n'est pas le repli : c'est le repli sur un type qui ne
//  porte pas le champ.
//
//  Aucun mot nouveau n'est introduit : ces libellés ne sont faits que de
//  données saisies et de séparateurs, donc rien à traduire en six langues.
// ============================================================
/** Le nom lisible d'un Vertrag — celui que la carte affiche déjà. */
export function vertragBezeichnung(v, unterkunft = null) {
  const haus = clean(unterkunft && unterkunft.name) || clean(v && v.unterkunftId);
  return [haus, clean(v && v.partner)].filter(Boolean).join(" · ")
    || String((v && v.id) || "");
}

/** Le nom lisible d'une Zuordnung — la maison, le chantier, la période. */
export function zuordnungBezeichnung(z, unterkunft = null) {
  const haus = clean(unterkunft && unterkunft.name) || clean(z && z.unterkunftId);
  const von = tag(z && z.von), bis = tag(z && z.bis);
  const zeit = von ? (bis ? `${von} → ${bis}` : von) : "";
  return [haus, clean(z && z.baustelle), zeit].filter(Boolean).join(" · ")
    || String((z && z.id) || "");
}

// ------------------------------------------------------------
//  Les gardes de saisie — une liste vide ou une date à l'envers se
//  refuse à l'entrée, elle ne se découvre pas dans la Statistik.
// ------------------------------------------------------------
export function zuordnungFehler(z) {
  if (!clean(z && z.baustelle)) return "Baustelle ist Pflicht";
  if (!tag(z && z.von)) return "Beginn (von) ist Pflicht";
  if (tag(z && z.bis) && tag(z.bis) < tag(z.von)) return "Ende liegt vor dem Beginn";
  if (!(+z.geplant >= 0)) return "Geplante Mitarbeiter: Zahl ≥ 0";
  return null;
}

/** 02.09.2026, agents · Q24 — LA RÈGLE DE PROPRIETAIRE SUR LA RÉPARTITION
 *  « MANUELL » : les parts saisies sont des POURCENTAGES ABSOLUS du loyer, et
 *  une maison dont les parts manuelles ne font pas 100 % ne s'enregistre pas.
 *  Le calcul ne les étire plus (`aufteilungJeBaustelle`) ; c'est donc ICI, à
 *  l'écriture, que la somme se vérifie — sinon la moitié d'un loyer resterait
 *  sur la maison sans que personne l'ait décidé.
 *  Rend le message allemand, ou `null` quand la maison n'a AUCUNE part
 *  manuelle (le cas courant : le champ est vide, la clé est « personen »). */
export function anteilSummeFehler(zuordnungen = [], kandidat = null) {
  const uid = kandidat && kandidat.unterkunftId;
  if (!uid) return null;
  const zaehlt = (z) => !!z && z.unterkunftId === uid && !z.beendet;
  const andere = (zuordnungen || []).filter((z) => zaehlt(z) && z.id !== (kandidat && kandidat.id));
  const alle = zaehlt(kandidat) ? [...andere, kandidat] : andere;
  const mitAnteil = alle.filter((z) => +z.anteilProzent > 0);
  if (!mitAnteil.length) return null;
  const summe = R2(mitAnteil.reduce((s, z) => s + (+z.anteilProzent || 0), 0));
  if (summe === 100) return null;
  return `Manuelle Anteile müssen zusammen 100 % ergeben — aktuell ${summe} %.`;
}

/** R33 · DÉCISION DU 27.10 — « VERTRAG STORNIEREN ». Un contrat qui n'a pas
 *  COMMENCÉ ne peut pas être « beendet » (la fin tomberait avant le début) et
 *  ne se supprime pas (règle 13). Il s'annule : status « Storniert », jamais
 *  de Soll, motif Pflicht, trace au Verlauf. */
export const VERTRAG_STORNIERT = "Storniert";
export const vertragStorniert = (v) => clean(v && v.status) === VERTRAG_STORNIERT;

/** Peut-on annuler ce contrat AUJOURD'HUI ? Le message allemand, ou null.
 *  `heute` = jour ISO de Berlin. */
export function vertragStornoFehler(v, heute, zahlungen = []) {
  if (!v) return "Vertrag nicht gefunden.";
  if (vertragStorniert(v)) return "Vertrag ist bereits storniert.";
  if (clean(v.status) === "Beendet") return "Ein beendeter Vertrag wird nicht storniert.";
  if (!tag(v.von) || !(tag(v.von) > tag(heute)))
    return "Stornieren nur vor Vertragsbeginn — ein laufender Vertrag wird beendet.";
  if ((zahlungen || []).some((z) => z && z.vertragId === v.id && +z.betragIst > 0))
    return "Für diesen Vertrag sind bereits Zahlungen erfasst — erst korrigieren.";
  return null;
}

export function vertragFehler(v) {
  if (!tag(v && v.von)) return "Vertragsbeginn ist Pflicht";
  if (tag(v && v.bis) && tag(v.bis) < tag(v.von)) return "Vertragsende liegt vor dem Beginn";
  if (!(+v.betrag >= 0)) return "Betrag darf nicht negativ sein";
  return null;
}

export function zahlungFehler(z) {
  if (!(+z.betragSoll > 0)) return "Betrag (Soll) muss positiv sein";
  if (!tag(z && z.faelligAm)) return "Fälligkeitsdatum ist Pflicht";
  return null;
}

// ════════════════════════════════════════════════════════════
//  KONZEPT OPTIMIERUNG 08.08 §4.4 — RÉDUIRE LE LEERSTAND ET LES COÛTS
//  INUTILES. Trois services purs : le score d'occupation, le
//  regroupement possible, et la résiliation à ne pas rater.
// ════════════════════════════════════════════════════════════

/** §4.4 — l'Auslastungs-Score : quatre états, calculés sur la capacité,
 *  les têtes prévues et les têtes RÉELLES. Sans capacité renseignée, on
 *  ne juge pas (« unbekannt ») — un score inventé ferait décider faux. */
export function auslastungsScore(u, zuordnungen = [], datum = new Date(), regeln = null) {
  const R = regelnMitStandard(regeln);
  const b = kapazitaetsBilanz(u, zuordnungen, datum);
  if (!(b.kapazitaet > 0))
    return { stufe: "unbekannt", quote: null, ...b, text: "keine Kapazität hinterlegt" };
  const koepfe = Math.max(b.tatsaechlich, 0);
  const quote = Math.round((koepfe / b.kapazitaet) * 100) / 100;
  // ============================================================
  //  12.08 · DÉFAUT n°106 — UNE MAISON SUR-RÉSERVÉE ÉTAIT CLASSÉE
  //  « KRITISCH LEER ».
  //
  //  S-047 : « deux chantiers se disputent la même place — le conflit est
  //  VISIBLE, pas silencieux ». Joué à l'écran : FINALTEST-UK-02, 4 places,
  //  deux Zuordnungen de 3 → **6 réservées**. Résultat affiché :
  //
  //      KRITISCH LEER · FINALTEST-UK-02: 4 Plätze · 6 geplant, …
  //
  //  Le n°97 avait obtenu que les NOMBRES soient nommés — « 4 Plätze ·
  //  6 geplant » est exact. Mais le VERDICT n'avait pas suivi : `stufe` se
  //  calcule sur `tatsaechlich` (personne n'a encore emménagé → 0) et ignorait
  //  `ueberplant`. Une maison en conflit atterrissait donc dans le panneau des
  //  propositions d'optimisation, à côté d'un « kündigen ? » — l'app suggérait
  //  de RÉSILIER une maison dont on manque de places.
  //
  //  `ueberbelegt` = trop de gens SUR PLACE. `ueberplant` = trop de gens
  //  ATTENDUS. Les deux sont rouges, et ce ne sont pas les mêmes faits : le
  //  second se règle avant l'arrivée, le premier est déjà un problème.
  // ============================================================
  const stufe = b.ueberbelegt ? "ueberbelegt"
    : b.ueberplant ? "ueberplant"
      : koepfe === 0 ? "kritisch_leer"
        : quote < (+R.warnAuslastung || WARN_AUSLASTUNG) ? "unterbelegt" : "optimal";
  // ============================================================
  //  12.08 · DÉFAUT n°97 — « NIEMAND UNTERGEBRACHT » SUR UNE MAISON DONT
  //  TROIS PLACES SONT RÉSERVÉES.
  //
  //  `geplant` et `tatsächlich` sont DEUX FAITS DIFFÉRENTS, et le modèle les
  //  garde exprès (`nichtGenutzt = geplant − tatsächlich`). Mais chaque
  //  panneau en choisissait un, sans jamais dire lequel. Mesuré à l'écran sur
  //  FINALTEST-UK-01 (12 places, une Zuordnung de 3 geplant / 0 tatsächlich) :
  //
  //      KPI                  « 0/12 · 9 frei »        ← 0 + 9 ≠ 12
  //      Optimierung          « 12 Plätze, niemand untergebracht »
  //      Kostet für nichts    « 3/12 belegt »          ← dix lignes plus bas
  //
  //  Quatre nombres, un seul écran, et le lecteur ne peut pas savoir ce qui
  //  est vrai. Le pire est « niemand » : trois places SONT engagées, la
  //  capacité est prise, et la phrase invite à croire la maison libre.
  //
  //  On ne fusionne pas les deux — ce serait perdre la distinction que le
  //  module mesure. On les NOMME.
  // ============================================================
  const text = stufe === "ueberbelegt" ? `${koepfe} Personen auf ${b.kapazitaet} Plätzen`
    : stufe === "ueberplant"
      ? `${b.geplant} geplant auf ${b.kapazitaet} Plätzen — ${b.geplant - b.kapazitaet} zu viel`
      + (b.zuordnungen.length > 1 ? ` (${b.zuordnungen.length} Baustellen)` : "")
    : stufe === "kritisch_leer"
      ? (b.geplant > 0
        // Réservée mais personne n'a encore emménagé : ce n'est pas « vide ».
        ? `${b.kapazitaet} ${b.kapazitaet === 1 ? "Platz" : "Plätze"} · ${b.geplant} geplant, noch niemand eingezogen`
        : `${b.kapazitaet} ${b.kapazitaet === 1 ? "Platz" : "Plätze"}, niemand untergebracht`)
      : `${koepfe}/${b.kapazitaet} belegt (${Math.round(quote * 100)} %)`
        + (b.geplant > koepfe ? ` · ${b.geplant} geplant` : "");
  return { stufe, quote, ...b, text };
}

export const AUSLASTUNG_WORT = {
  optimal: "Optimal", unterbelegt: "Unterbelegt",
  kritisch_leer: "Kritisch leer", ueberbelegt: "Überbelegt",
  // n°106 : réservé au-delà de la capacité — le conflit, avant l'arrivée.
  ueberplant: "Überplant", unbekannt: "Unbekannt",
};

/** §4.4 — LE REGROUPEMENT : deux maisons proches dont les occupants
 *  tiendraient sous un seul toit. L'exemple du concept : A 3/10 et B 4/8
 *  à 6 km → regrouper les 7 dans B. La distance vient de l'appelant
 *  (`dist(a,b)` → km|null) ; sans elle, la proximité se juge par les
 *  adresses (règle de lib/geo, jamais recopiée), et si rien ne se sait,
 *  on ne propose RIEN — un déménagement ne se devine pas.
 *  `maxKm` : au-delà, ce n'est plus « proche » (réglable). */
export function unterkunftZusammenlegung(unterkuenfte = [], zuordnungen = [],
  { datum = new Date(), dist = () => null, maxKm = 25, vertraege = [], monat = null, regeln = null } = {}) {
  const aktive = (unterkuenfte || [])
    .filter((u) => {
      const s = unterkunftStatus(u, zuordnungen, datum);
      return s === "Aktiv" || s === "Voll";
    })
    .map((u) => ({ u, score: auslastungsScore(u, zuordnungen, datum, regeln) }))
    .filter((x) => x.score.kapazitaet > 0);
  const out = [];
  for (let i = 0; i < aktive.length; i++) {
    for (let j = 0; j < aktive.length; j++) {
      if (i === j) continue;
      const a = aktive[i], z = aktive[j];       // a = à vider, z = à garder
      const koepfe = a.score.tatsaechlich + z.score.tatsaechlich;
      // Il faut que TOUT le monde tienne chez z, et que a ne soit pas déjà
      // vide (une maison vide relève de la RÉSILIATION, pas du regroupement).
      if (!(a.score.tatsaechlich > 0) || koepfe > z.score.kapazitaet) continue;
      const km = dist(a.u.adresse, z.u.adresse);
      if (km != null && km > maxKm) continue;
      if (km == null) {
        const n = naehe(a.u.adresse, z.u.adresse);
        if (n.stufe !== "nah" && n.stufe !== "mittel") continue;
      }
      const ersparnis = sollKostenMonat(a.u, (vertraege || []).filter((v) => v.unterkunftId === a.u.id), monat);
      out.push({ vonId: a.u.id, vonName: ukName(a.u), nachId: z.u.id, nachName: ukName(z.u),
        koepfe, kapazitaetNach: z.score.kapazitaet, entfernungKm: km,
        ersparnisMonat: ersparnis,
        text: `${ukName(a.u)}: ${a.score.tatsaechlich}/${a.score.kapazitaet} · ${ukName(z.u)}: ${z.score.tatsaechlich}/${z.score.kapazitaet}`
          + (km != null ? ` · ${km} km` : "")
          + (unterkunftPasstZuBaustelle(a.u, z.u.baustelle) ? "" : ` · verschiedene Baustellen: ${clean(a.u.baustelle)}, ${clean(z.u.baustelle)}`)   // A4 23.12 : deux maisons voisines pour deux chantiers — se dit avant de décider
          + ` — ${koepfe} Mitarbeiter passen in ${ukName(z.u)}`
          + (ersparnis > 0 ? ` (spart ${euro(ersparnis)}/Monat)` : "") });
    }
  }
  // le plus gros gain d'abord ; à gain égal, le trajet le plus court
  return out.sort((a, b) => (b.ersparnisMonat - a.ersparnisMonat)
    || ((a.entfernungKm ?? 9e9) - (b.entfernungKm ?? 9e9)));
}

/** §4.4 — LA RÉSILIATION à ne pas rater : le besoin s'arrête (dernière
 *  Zuordnung), le contrat court encore, et la Kündigungsfrist tombe
 *  AVANT. Rend une recommandation seulement quand il y a vraiment une
 *  décision à prendre — jamais un rappel pour rien. */
export function kuendigungsEmpfehlung(u, zuordnungen = [], vertraege = [],
  { datum = new Date(), monat = null } = {}) {
  const heute = tag(datum);
  const eigene = (zuordnungen || []).filter((z) => z && z.unterkunftId === (u && u.id) && !z.beendet);
  // Le besoin finit quand la dernière Zuordnung finit — une seule période
  // OUVERTE suffit à dire « on ne sait pas encore ».
  if (!eigene.length) return null;
  if (eigene.some((z) => !tag(z.bis))) return null;
  const bedarfsEnde = eigene.map((z) => tag(z.bis)).sort().pop();
  if (!bedarfsEnde || bedarfsEnde < heute) return null;   // déjà fini : c'est du Leerstand, pas une résiliation
  const v = vertragAktivAm(vertraege, u && u.id, datum);
  // R33 : un contrat déjà terminé ne se résilie plus — il compte jusqu'à son
  // terme (vertragAktivAm), il n'appelle aucune Kündigung.
  if (!v || clean(v.status) === "Beendet") return null;
  const vertragsEnde = tag(v.bis);
  // Un contrat qui finit AVANT le besoin n'appelle aucune résiliation.
  if (vertragsEnde && vertragsEnde <= bedarfsEnde) return null;
  const deadline = kuendigungsDeadline(v);
  const monatsKosten = sollKostenMonat(u, [v], monat);
  const restTage = vertragsEnde
    ? Math.round((new Date(vertragsEnde + "T12:00:00") - new Date(bedarfsEnde + "T12:00:00")) / 86400000)
    : null;
  const unnoetigKosten = restTage != null && monatsKosten > 0
    ? Math.round((monatsKosten * restTage / 30) * 100) / 100 : null;
  const dringend = !!(deadline && deadline >= heute
    && Math.round((new Date(deadline + "T12:00:00") - new Date(heute + "T12:00:00")) / 86400000) <= 30);
  const verpasst = !!(deadline && deadline < heute);
  return { unterkunftId: u.id, name: u.name, bedarfsEnde, vertragsEnde, deadline,
    monatsKosten, unnoetigKosten, dringend, verpasst,
    text: `${ukName(u)}: wird nach dem ${datumDe(bedarfsEnde)} voraussichtlich nicht mehr gebraucht`   // AUD-D12-005
      + (deadline ? ` · kündbar bis ${datumDe(deadline)}` : "")
      + (unnoetigKosten > 0 ? ` · sonst ${euro(unnoetigKosten)} unnötig` : "")
      + (verpasst ? " — Frist bereits verstrichen" : "") };
}

// ============================================================
//  R34 · U3 (Écran-Test, 27.10) — « 600 €/Monat gespeichert (sichtbar unter
//  „Ändern“), aber NICHT auf der Hauskarte ». La carte lisait le loyer
//  d'AUJOURD'HUI (`monatsKostenAm`, n°150 : hors de sa vie une maison ne
//  coûte rien) : un bail qui commence en novembre valait 0 le 27.10, et la
//  pastille se taisait. Le coût du jour reste 0 — c'est juste pour les
//  alertes — mais la carte DIT le loyer convenu, et depuis quand il court.
// ============================================================
/** `{ betrag, ab }` : le loyer à afficher sur la carte. `ab` = null quand il
 *  court déjà, sinon le premier jour où il courra. `null` sans loyer connu. */
export function mieteAnzeige(u, vertraege = null, datum = new Date()) {
  const heute = tag(datum);
  const jetzt = monatsKostenAm(u, vertraege, heute);
  if (jetzt > 0) return { betrag: jetzt, ab: null };
  const kuenftig = (vertraege || []).filter((v) => v && v.unterkunftId === (u && u.id)
    && !vertragStorniert(v) && tag(v.von) && tag(v.von) > heute)
    .sort((a, b) => tag(a.von).localeCompare(tag(b.von)))[0];
  if (kuenftig) {
    const b = R2((+kuenftig.betrag || 0) + (+kuenftig.nebenkosten || 0));
    if (b > 0) return { betrag: b, ab: tag(kuenftig.von) };
  }
  const legacy = R2(+(u && u.kostenMonat) || 0);
  if (legacy <= 0) return null;
  const ab = tag(u && u.vertragsBeginn) || (aktivAb(u) ? `${aktivAb(u)}-01` : "");
  return { betrag: legacy, ab: ab && ab > heute ? ab : null };
}

// ============================================================
//  R34 · U5 (Écran-Test, 27.10) — « le Mitarbeiter ne voit NULLE PART son
//  logement à venir ». Le profil ne lisait qu'aujourd'hui (`maUnterkunftAm`
//  au jour J), et la carte de la Schicht en KW45 ne disait ni maison, ni
//  adresse, ni contact. La même comparaison que `maUnterkunftAm` (id OU nom)
//  sert les deux lectures ; aucun chiffre d'argent (Konzept 07.08 §10).
// ============================================================
/** Les séjours de la personne qui ne sont PAS ceux d'aujourd'hui et ne sont
 *  pas finis : ceux qui commencent après `heute`, triés par début. */
export function kommendeAufenthalte(unterkuenfte, { maId = "", name = "" } = {}, heute = new Date()) {
  const t = tag(heute);
  const id = clean(maId), nm = clean(name);
  const aus = [];
  for (const u of unterkuenfte || []) {
    for (const b of (u && u.belegungen) || []) {
      if (!b || !b.von) continue;
      const meins = (id && b.maId === id) || (nm && gleicherName(b.name, nm));
      if (meins && tag(b.von) > t) aus.push({ unterkunft: u, belegung: b });
    }
  }
  return aus.sort((a, b) => tag(a.belegung.von).localeCompare(tag(b.belegung.von)));
}

// ============================================================
//  R34 · Unterkunft (Écran-Test, 27.10) — « „+ einquartieren“ ne se voit
//  qu'après rechargement („1 Änderung wartet“) ». L'écran attendait que
//  l'écriture atteigne le serveur. Le séjour se pose d'abord dans la liste en
//  cache, marqué `vorlaeufig`, et l'écran le retire si la porte refuse.
// ============================================================
/** Les maisons avec les séjours provisoires `vorlaeufige` ([{unterkunftId,
 *  belegung}]) que le serveur ne porte pas ENCORE — reconnus par leur clef
 *  de geste (`clientRequestId`). Dès que la lecture les contient, le
 *  provisoire s'efface de lui-même : pas de doublon, pas de nettoyage. */
export function mitVorlaeufigenBelegungen(unterkuenfte, vorlaeufige = []) {
  if (!Array.isArray(unterkuenfte) || !Array.isArray(vorlaeufige) || !vorlaeufige.length) return unterkuenfte;
  return unterkuenfte.map((u) => {
    if (!u) return u;
    const da = new Set((u.belegungen || []).map((b) => b && b.clientRequestId).filter(Boolean));
    const neu = vorlaeufige.filter((v) => v && v.unterkunftId === u.id && v.belegung
      && !(v.belegung.clientRequestId && da.has(v.belegung.clientRequestId)));
    if (!neu.length) return u;
    return { ...u, belegungen: [...(u.belegungen || []), ...neu.map((v) => ({ ...v.belegung,
      id: `vorlaeufig:${v.belegung.clientRequestId}`, vorlaeufig: true }))] };
  });
}

/** Les provisoires encore utiles : ceux que la lecture ne porte pas encore. */
export function offeneVorlaeufige(unterkuenfte, vorlaeufige = []) {
  const da = new Set((unterkuenfte || []).flatMap((u) => ((u && u.belegungen) || [])
    .map((b) => b && b.clientRequestId)).filter(Boolean));
  return (vorlaeufige || []).filter((v) => v && v.belegung && !da.has(v.belegung.clientRequestId));
}
