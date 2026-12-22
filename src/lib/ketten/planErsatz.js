// ============================================================
//  S3 · 01.10.2026 — LE REMPLACEMENT DANS LA SEMAINE, EN LOGIQUE PURE.
//  (Concept concret v1, §6, étape 1 ; Wortlaut 268 et 274.)
//
//  CE FICHIER NE SAIT PAS ÉCRIRE. Il prend une semaine dépliée, rend une
//  semaine dépliée, et dit ce qu'il a changé. L'écriture reste à la porte du
//  plan (`planungRepository.writeWeekZusammengefuehrt`), qui fusionne avant
//  d'écrire et refuse une page périmée (n°428, clause 241 ②). Une seconde
//  écriture du plan ici ferait un second écrivain, c'est-à-dire la panne
//  d'à côté.
//
//  ────────────────────────────────────────────────────────────────────
//  LA PORTE DE RETOUR EST VÉRIFIÉE AVANT CELLE DE L'ALLER — trois fenêtres
//  l'ont payé le 01.10. `ersatzEinsetzen` rend `vorher`, la valeur EXACTE de
//  la cellule avant le geste ; `ersatzZurueck` la remet. Les deux fonctions
//  sont écrites ensemble, et le banc mesure l'aller-retour sur la même
//  semaine : sans ce couple, l'étape 1 n'aurait pas le droit de se déclarer
//  réversible, et le §10 interdit de proposer une annulation qui n'existe pas.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QU'IL REFUSE, ET POURQUOI CHAQUE REFUS.
//
//   · `zelle_unbekannt` — la position nommée n'existe pas dans cette semaine.
//     Un remplacement posé « à côté » écrirait un nom sur quelqu'un d'autre.
//   · `kein_tag` — la cellule n'est pas un jour de travail (ni horaire, ni
//     client, ni numéro, ni titre) : `weekEinsaetze` ne la lit pas, et y
//     poser un nom ferait un Einsatz invisible.
//   · `anderer_abwesender` — la cellule ne porte PAS la personne annoncée
//     absente. C'est la garde la plus importante du fichier : sans elle, une
//     page périmée remplacerait la personne que le collègue vient d'y mettre.
//   · `abrechnung_vertretung` — refus RETIRÉ le 07.10.2026 (Wortlaut 378) :
//     le remplaçant s'écrit désormais en « abgerechnet als », le champ que
//     `effektiveZelle` fait primer ; le geste se voit donc toujours. Le code
//     reste au catalogue pour les écrans qui relisent une étape ancienne.
//   · `gleiche_person` — le remplaçant est l'absent : il n'y a rien à faire,
//     et ce n'est pas une faute (un rejeu l'atteint légitimement).
// ============================================================

import { tagGeplant } from "../tagMarken.js"; import { planZusammenfuehren } from "../planMerge.js";
const txt = (v) => String(v == null ? "" : v).trim();

export const PLAN_ERSATZ_REFUS = Object.freeze({
  zelle_unbekannt: "Diese Zelle steht nicht in dieser Woche.",
  kein_tag: "An dieser Stelle ist kein Arbeitstag erfasst.",
  anderer_abwesender: "In dieser Zelle steht eine andere Person als die gemeldete Abwesenheit.",
  abrechnung_vertretung: "Diese Zelle trägt schon eine Vertretung in der Abrechnung: ein Plan-Ersatz wäre dort nicht sichtbar.",
  gleiche_person: "Ersatz und abwesende Person sind dieselbe: es gibt nichts zu ersetzen.",
  kein_ersatz: "Ohne benannten Ersatz wird nichts geschrieben.",
});

export const planErsatzRefus = (code, extra) => ({
  refus: { code, text: PLAN_ERSATZ_REFUS[code], ...(extra || null) },
});

/** La cellule visée, ou `null`. `null` n'est pas `{}` : l'appelant doit voir
 *  la différence entre « pas de cellule » et « une cellule vide ». */
export function zelleVon(week, { block, tag, pi } = {}) {
  const bi = Number(block), d = Number(tag), p = Number(pi);
  if (!week || !Array.isArray(week.blocks)) return null;
  if (!Number.isInteger(bi) || !Number.isInteger(d) || !Number.isInteger(p)) return null;
  const b = week.blocks[bi];
  if (!b || !Array.isArray(b.pers)) return null;
  const per = b.pers[p];
  if (!per || !Array.isArray(per.perDay)) return null;
  const pd = per.perDay[d];
  return pd && typeof pd === "object" ? pd : null;
}

/** Ce jour-là est-il un jour de travail dans ce bloc ? Même condition que
 *  `weekEinsaetze` (woche.js) : horaire, client, numéro ou titre. Recopiée ?
 *  Non — elle est RELUE ici sur les mêmes quatre champs, et le banc croise les
 *  deux lectures sur la même semaine pour qu'un remaniement de l'une fasse
 *  rougir l'autre. */
export function istArbeitstag(week, { block, tag } = {}) {
  const bi = Number(block), d = Number(tag);
  if (!week || !Array.isArray(week.blocks)) return false;
  const b = week.blocks[bi];
  if (!b) return false;
  const D = (b.days && b.days[d]) || null;
  if (!D) return false;
  return !!(tagGeplant(D) || (b.titles && b.titles[d]));
}

/** Le `sid` de cette Schicht, ou `null` — l'identité persistante (F1), jamais
 *  dérivée d'une position par ce fichier. */
export function sidVon(week, { block, tag } = {}) {
  const b = week && Array.isArray(week.blocks) ? week.blocks[Number(block)] : null;
  const D = b && b.days ? b.days[Number(tag)] : null;
  return (D && txt(D.sid)) || null;
}

/** Une semaine où UNE cellule a changé, sans toucher à rien d'autre. Les
 *  structures sont recopiées en surface le long du chemin : la semaine rendue
 *  ne partage avec l'ancienne aucun objet modifié, et l'appelant peut comparer
 *  les deux. */
function mitZelle(week, { block, tag, pi }, zelle) {
  const bi = Number(block), d = Number(tag), p = Number(pi);
  const blocks = week.blocks.map((b, i) => {
    if (i !== bi) return b;
    const pers = b.pers.map((per, j) => {
      if (j !== p) return per;
      const perDay = per.perDay.map((pd, k) => (k === d ? zelle : pd));
      return { ...per, perDay };
    });
    return { ...b, pers };
  });
  return { ...week, blocks };
}

/**
 * LE GESTE ALLER — poser le remplaçant à la place de l'absent.
 *
 * Wortlaut 376 et 378 (07.10.2026) : « c est le nom de abgerechnet als qui va
 * au chantier », et la réponse « Dans abgerechnet als » à la question de la
 * colonne du remplaçant. Le remplaçant s'écrit donc en « abgerechnet als » ;
 * « gemeldet als » garde le nom annoncé. L'absent est la personne EFFECTIVE de
 * la cellule (« abgerechnet als », sinon « gemeldet als ») : le refus
 * `abrechnung_vertretung` tombe, puisque remplacer un homme déjà inscrit en
 * « abgerechnet als » est désormais le cas normal, et le geste se voit.
 *
 * → { woche, vorher, nachher, sid } | { refus }
 *   `vorher` est la valeur EXACTE des deux champs touchés avant le geste :
 *   `{ abgerechnet, abMaId }`. La porte de retour en dépend.
 */
export function ersatzEinsetzen(week, {
  block, tag, pi, abwesender = "", ersatz = "", ersatzMaId = "",
} = {}) {
  const neu = txt(ersatz);
  if (!neu) return planErsatzRefus("kein_ersatz");
  const pd = zelleVon(week, { block, tag, pi });
  if (!pd) return planErsatzRefus("zelle_unbekannt");
  if (!istArbeitstag(week, { block, tag })) return planErsatzRefus("kein_tag");
  const steht = txt(pd.abgerechnet) || txt(pd.gemeldet);
  const soll = txt(abwesender);
  // LA GARDE : la cellule doit porter la personne annoncée absente. Comparaison
  // sur le texte nettoyé, comme partout ailleurs — la casse d'un nom varie
  // entre les Stammdaten et la cellule (n°321), donc on compare sans elle.
  if (soll && steht.toLowerCase() !== soll.toLowerCase())
    return planErsatzRefus("anderer_abwesender", { steht, erwartet: soll });
  if (steht && neu.toLowerCase() === steht.toLowerCase()) return planErsatzRefus("gleiche_person");
  const vorher = { abgerechnet: pd.abgerechnet === undefined ? null : pd.abgerechnet,
    abMaId: pd.abMaId === undefined ? null : pd.abMaId };
  const zelle = { ...pd, abgerechnet: neu, abMaId: txt(ersatzMaId) };
  return {
    woche: mitZelle(week, { block, tag, pi }, zelle),
    vorher,
    nachher: { abgerechnet: neu, abMaId: txt(ersatzMaId) },
    sid: sidVon(week, { block, tag }),
  };
}

// Une étape enregistrée AVANT le 07.10.2026 porte `{ gemeldet, maId }` : le
// geste aller écrivait alors dans « gemeldet als ». Sa porte de retour doit
// rester jouable, donc la colonne se lit dans l'étape elle-même, jamais
// supposée.
function spaltenVon(vorher, nachher) {
  const alt = (o) => o && typeof o === "object" && ("gemeldet" in o) && !("abgerechnet" in o);
  return (alt(vorher) || alt(nachher))
    ? { name: "gemeldet", id: "maId" }
    : { name: "abgerechnet", id: "abMaId" };
}

/**
 * LA PORTE DE RETOUR — remettre la cellule comme elle était.
 *
 * Elle ne devine rien : `vorher` vient du geste aller, conservé dans le
 * résultat de l'étape. Elle REFUSE si la cellule ne porte plus ce que le geste
 * aller y avait posé (`nachher`) : entre-temps un collègue a pu écrire, et
 * défaire son travail en croyant défaire le nôtre serait pire que ne rien
 * défaire.
 */
export function ersatzZurueck(week, { block, tag, pi, vorher = null, nachher = null } = {}) {
  const pd = zelleVon(week, { block, tag, pi });
  if (!pd) return planErsatzRefus("zelle_unbekannt");
  if (!vorher || typeof vorher !== "object") return planErsatzRefus("kein_ersatz");
  const sp = spaltenVon(vorher, nachher);
  const steht = txt(pd[sp.name]);
  const erwartet = txt(nachher && nachher[sp.name]);
  if (erwartet && steht.toLowerCase() !== erwartet.toLowerCase())
    return planErsatzRefus("anderer_abwesender", { steht, erwartet });
  const zelle = { ...pd };
  if (vorher[sp.name] == null) delete zelle[sp.name]; else zelle[sp.name] = vorher[sp.name];
  if (vorher[sp.id] == null) delete zelle[sp.id]; else zelle[sp.id] = vorher[sp.id];
  return {
    woche: mitZelle(week, { block, tag, pi }, zelle),
    vorher: { [sp.name]: pd[sp.name] === undefined ? null : pd[sp.name],
      [sp.id]: pd[sp.id] === undefined ? null : pd[sp.id] },
    nachher: { [sp.name]: vorher[sp.name], [sp.id]: vorher[sp.id] },
    sid: sidVon(week, { block, tag }),
  };
}

/**
 * La signature de la lage du plan pour cette position — ce que le oui a vu.
 * Elle est NOMMÉE champ par champ (`basisSignatur`, kette.js) : un hash ne
 * dirait pas CE QUI a changé, et l'écran doit pouvoir le nommer.
 */
export function planLage(week, { block, tag, pi } = {}) {
  const pd = zelleVon(week, { block, tag, pi });
  if (!pd) return null;
  return {
    sid: sidVon(week, { block, tag }) || "",
    weekTag: txt(week && week.tag),
    block: String(Number(block)),
    tag: String(Number(tag)),
    pi: String(Number(pi)),
    // La personne EFFECTIVE de la cellule et sa fonction : si l'une des deux
    // bouge entre le oui et l'exécution, l'ancien accord ne couvre plus
    // l'étape (§10, « un changement significatif »).
    abwesender: txt(pd.abgerechnet) || txt(pd.gemeldet),
    funktion: txt(pd.funktion),
  };
}

/**
 * M3 audit-fix 08.12 (6) — CE QUE LA CHAÎNE REND À L'ÉCRAN : SA case, rien d'autre.
 *
 * La porte écrit la semaine au serveur, puis rend la semaine fusionnée. L'hôte (App.jsx, Ersatzkette) recopiait
 * TOUS les blocs de cette réponse dans la semaine de l'écran : une saisie locale pas encore partie (un autre Kasten,
 * une autre case) était écrasée, puis la file réécrivait la semaine sans elle. Ici, seule la case `{block,tag,pi}`
 * change, et seulement les champs que le geste a posés (`nachher` : `{ abgerechnet, abMaId }`, ou la colonne d'une
 * ancienne étape) ; sans `nachher`, la case entière de la réponse. Mutation EN PLACE de `w` (le mutateur d'updateWeek).
 * → true si la case a été posée, false sinon (case introuvable d'un côté ou de l'autre : rien ne bouge).
 */
export function ersatzZelleUebernehmen(w, wo, { block, tag, pi } = {}, nachher = null) {
  const quelle = wo ? zelleVon(wo, { block, tag, pi }) : null;
  const ziel = w ? zelleVon(w, { block, tag, pi }) : null;
  if (!quelle || !ziel) return false;
  const felder = nachher && typeof nachher === "object" && Object.keys(nachher).length ? Object.keys(nachher) : Object.keys({ ...ziel, ...quelle });
  for (const k of felder) {
    if (quelle[k] === undefined) delete ziel[k];
    else ziel[k] = JSON.parse(JSON.stringify(quelle[k]));
  }
  return true;
}

/**
 * 22.12.2026 (AU-8.2) — LA FENÊTRE EN RETARD NE DÉFAIT PLUS LE COLLÈGUE.
 *
 * Mesuré sur la version en service (h93, base inventée) : un collègue passe la Schicht de 07:00 à 09:00, la fenêtre ne
 * l'a pas encore reçu, « Ausführen ». La porte fusionne et écrit juste (09:00) ; puis l'hôte ne posait que SA case dans
 * la semaine restée à 07:00, et l'enregistrement différé de l'écran la réécrivait entière, sans un mot. Pareil au
 * « Zurückziehen ». La base de la fusion porte déjà le serveur : l'ancien 07:00 y passait pour une saisie.
 *
 * Donc la semaine de l'écran est REBASÉE sur la réponse, comme après toute écriture (planAntwortUebernehmen.js) : fusion à
 * trois voies (base = `vorher`, la semaine partie avec le geste ; la mienne = l'écran maintenant ; le serveur = la
 * réponse). Une saisie faite entre-temps reste. Sans `vorher`, la case seule, comme avant. Mutation EN PLACE de `w`.
 */
export function ersatzWocheUebernehmen(w, wo, vorher, ort, nachher = null) {
  if (w && wo && vorher) {
    const { ergebnis } = planZusammenfuehren(vorher, JSON.parse(JSON.stringify(w)), wo);
    w.blocks = ergebnis.blocks;
  }
  return ersatzZelleUebernehmen(w, wo, ort, nachher);
}
