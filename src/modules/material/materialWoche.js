// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL (HOTFIX-FLOTTE,
//  complément 2 de Proprietaire 12:15Z, point 4 ; bus …M2-A-o6ki).
//  « Par semaine : matériel sorti, rendu, manquant, loué (Mietmaterial) et
//  coût, par Baustelle. Pour la semaine suivante : le besoin anticipé si le
//  plan le dit. »
//
//  LECTURE ET ANALYSE SEULEMENT. Ce fichier n'écrit rien : aucune porte,
//  aucun `sSet`, aucun calcul de paie. Il COMPOSE ce qui existe déjà au
//  lieu de le refaire :
//   · `materialWochenBericht` (logic.js) donne déjà par Baustelle
//     `ausgegeben` / `zurueck` / `verloren` / `offen` et le détail par
//     article — avec sa règle durement acquise (S175-7 : une perte n'est ni
//     une sortie ni un retour, et le `verbrauch` a sa propre autorité) ;
//   · `planBedarfJeArtikelBaustelle` (logic.js) donne le besoin du plan,
//     avec la hiérarchie `taeglich` (somme) / Vorhaltung (le plus gros jour) ;
//   · `mietTage`, `nebenKosten`, `mieteMengeFaktor` (miete.js, GELÉ : lu,
//     jamais touché) donnent le loyer.
//
//  LE JOUR DE BERLIN, PAS LE `slice` SUR UTC. Un mouvement saisi le lundi à
//  00:30 à Berlin porte le `ts` UTC « dimanche 22:30Z » : borner la semaine
//  en comparant des textes d'instants mettrait ce mouvement dans la semaine
//  d'avant (c'est la leçon de `monatVonBerlin`, repository.js). On range donc
//  chaque mouvement par son JOUR DE BERLIN (`berlinTag`) et on demande si ce
//  jour est l'un des sept. `materialWochenBericht` est alors appelé sur la
//  liste déjà triée, sans ses bornes `vonIso`/`bisIso` — inchangé.
//
//  « MANQUANT » EST DEUX CHOSES, ET ELLES NE SE CONFONDENT PAS :
//   · `verloren` — ce qui a été DÉCLARÉ perdu ou cassé pendant la semaine ;
//   · `nochDraussen` — ce qui, à la FIN de la semaine, est sorti et n'est pas
//     revenu : le cumul depuis le début, pas le solde des sept jours. Une
//     sortie de la semaine 44 encore dehors en semaine 45 manque en 45 aussi.
//  L'écran les montre tous les deux, nommés.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { csvFeld } from "../../lib/export/datev.js";
import { materialWochenBericht, planBedarfJeArtikelBaustelle, mengeZahl } from "./logic.js";
import { artikelFuerName, einheitFamilie, einheitWort } from "./materialName.js";
import { einheitenWort } from "./verfolgungKpis.js";   // §17.18 : le MOT des écrans, une seule autorité
import { mieteTag, mietTage, mieteMengeFaktor, nebenKosten, kaution, istArchiviert, mieteHeute, csvText, tageZwischen } from "./miete.js";
import { mieteEndeLeser, mieteHinweiseVoll } from "./mieteEnde.js";

export const WOCHE_TAGE = 7;
const rund = (x) => Math.round((Number(x) || 0) * 100) / 100;
const BS_LEER = "—";
const bsName = (x) => clean(x) || BS_LEER;

/** Les sept jours de Berlin d'une semaine (« JJJJ-MM-TT »), [] si le lundi
 *  n'est pas un jour. On ne vérifie PAS que c'est un lundi : le plan de la
 *  maison porte `monday`, et un appelant qui donne un mardi obtient les sept
 *  jours à partir de ce mardi — c'est ce qu'il a demandé. */
export function wochenTage(montag) {
  const m = mieteTag(montag);
  return m ? Array.from({ length: WOCHE_TAGE }, (_, i) => berlinTagPlus(m, i)) : [];
}
export function wochenEnde(montag) { const t = wochenTage(montag); return t.length ? t[t.length - 1] : ""; }
export function naechsterMontag(montag) { const m = mieteTag(montag); return m ? berlinTagPlus(m, WOCHE_TAGE) : ""; }

/** La location tourne-t-elle pendant la semaine ? (archivée : non ; ouverte :
 *  oui dès que le Beginn est passé ou tombe dedans). */
export function mieteLaufendInWoche(m, montag) {
  const bis = wochenEnde(montag);
  if (!m || !bis || istArchiviert(m)) return false;
  const beginn = mieteTag(m.beginn);
  if (!beginn || beginn > bis) return false;
  const ende = mieteTag(m.rueckgabeIst);
  return !ende || ende >= mieteTag(montag);
}

/** La part du loyer qui tombe dans un ENSEMBLE de jours — mêmes règles que
 *  `kostenImMonat` (miete.js), transposées du mois à la semaine : le loyer au
 *  jour tombe le jour même ; une semaine de location commencée tombe sur son
 *  premier jour ; le forfait et les frais annexes tombent au jour du Beginn.
 *  La Kaution n'en fait PAS partie (décision n°34 : hors coûts). */
export function mieteKostenInTagen(m, tage, heute = mieteHeute()) {
  const satz = tage instanceof Set ? tage : new Set(tage || []);
  if (!m || !satz.size) return 0;
  const beginn = mieteTag(m.beginn);
  if (!beginn) return 0;
  const n = mietTage(m, heute);
  const preis = Math.max(0, Number(m.preis) || 0) * mieteMengeFaktor(m);
  let summe = satz.has(beginn) ? nebenKosten(m) : 0;
  if (m.preisArt === "pauschal") { if (satz.has(beginn)) summe += preis; }
  else if (m.preisArt === "tag") { for (let i = 0; i < n; i++) if (satz.has(berlinTagPlus(beginn, i))) summe += preis; }
  else if (m.preisArt === "woche") { for (let w = 0; w * 7 < n; w++) if (satz.has(berlinTagPlus(beginn, w * 7))) summe += preis; }
  return rund(summe);
}

/** Le besoin du plan pour UNE semaine, par Baustelle : [{ baustelle,
 *  positionen, menge, artikel: [{ name, menge, taeglich }] }].
 *  `menge` additionne des quantités d'articles différents : c'est un volume
 *  de lignes à préparer, pas une grandeur physique — l'écran l'écrit ainsi. */
/**
 *  L'UNITÉ VOYAGE AVEC LA QUANTITÉ — audit JOSAN-P1-027 · n°109(b)
 *  (`logic.js:340`) : « chaque ligne de matériel porte son UNITÉ à côté de
 *  la Menge et s'affiche PARTOUT où la Menge se montre ». Et l'ordre de
 *  Proprietaire du 16.10 : « 60 Meter ATWS au plan s'abgleicht avec 60 + Meter » —
 *  un désaccord SE DIT, on ne choisit pas pour le lecteur.
 *
 *  MÊME RÈGLE QUE `radarPlan.planListeJeBaustelle`, le second lecteur du même
 *  besoin : l'unité de la FICHE du catalogue fait foi ; si le plan en écrit
 *  une autre, les deux s'affichent (« Meter/Stück ») et `einheitKonflikt` le
 *  dit ; hors catalogue, c'est l'unité que le plan a écrite ; nulle part,
 *  rien — on n'invente pas « Stück ».
 */
function einheitVon(p, inventar) {
  const art = artikelFuerName(p.name, inventar, p.artikelId);
  const fiche = clean(art && art.einheit);
  // `einheitenRoh` porte l'orthographe du plan (« Rolle », « m² ») ;
  // `einheiten` ne sert qu'à COMPARER (il est normalisé).
  const imPlan = [...(p.einheitenRoh && p.einheitenRoh.size ? p.einheitenRoh : (p.einheiten || []))].filter(Boolean);
  //  L'unité se compare par sa FAMILLE (`einheitFamilie`, la table que la
  //  maison a nommée comme l'élargissement de `normEinheit` et que l'alerte
  //  du Lager emploie) : « Rollen » et « Rolle » sont UNE unité, « pcs » et
  //  « Stück » aussi. Comparer les lettres inventait des conflits.
  const familien = [...new Set(imPlan.map((e) => einheitFamilie(e)))];
  const ref = einheitFamilie(fiche);
  const konflikt = familien.length > 1 || (!!fiche && familien.some((f) => f !== ref));
  if (fiche && !konflikt) return { einheit: fiche, einheitKonflikt: false };
  if (!konflikt) return { einheit: imPlan[0] || "", einheitKonflikt: false };
  return { einheit: [...new Set([...(fiche ? [fiche] : []),
    ...familien.filter((f) => f !== ref).map((f) => einheitWort(f))])].join("/"),
  einheitKonflikt: true };
}

/** La Baustelle ne revendique une unité que si TOUS ses articles la
 *  partagent : des mètres et des pièces ne s'additionnent jamais (doctrine
 *  de `planBedarf`). Le nombre total reste — il dit le VOLUME du besoin, et
 *  l'écran ne lui colle alors aucune unité. */
function einheitDerBaustelle(artikel) {
  const e = [...new Set((artikel || []).map((a) => clean(a.einheit)))];
  // (une seule famille écrite de deux façons n'existe plus ici : `einheitVon`
  //  rend déjà l'unité de la fiche quand les familles s'accordent.)
  const konflikt = (artikel || []).some((a) => a.einheitKonflikt) || e.filter(Boolean).length > 1;
  return { einheit: !konflikt && e.length === 1 ? e[0] : "", einheitenGemischt: konflikt };
}

export function planBedarfJeBaustelle(weeks, montag, inventar = []) {
  const m = mieteTag(montag);
  const nur = (weeks || []).filter((w) => w && mieteTag(w.monday) === m);
  if (!m || !nur.length) return [];
  const je = {};
  for (const p of Object.values(planBedarfJeArtikelBaustelle(nur, inventar))) {
    const bs = bsName(p.baustelle);
    const g = je[bs] || (je[bs] = { baustelle: bs, positionen: 0, menge: 0, artikel: [] });
    g.positionen += 1;
    g.menge = rund(g.menge + (mengeZahl(p.menge) || 0));
    g.artikel.push({ name: p.name, artikelId: p.artikelId || null, menge: mengeZahl(p.menge) || 0,
      taeglich: !!p.taeglich, ...einheitVon(p, inventar) });
  }
  return Object.values(je).map((g) => ({ ...g, ...einheitDerBaustelle(g.artikel),
    artikel: g.artikel.sort((a, b) => b.menge - a.menge || String(a.name).localeCompare(String(b.name))) }))
    .sort((a, b) => b.menge - a.menge || String(a.baustelle).localeCompare(String(b.baustelle)));
}

/**
 *  CE QUE LE MATÉRIEL PERDU A COÛTÉ — en centimes, par Baustelle.
 *
 *  §6.6 du concept (« ce que le matériel coûte pour rien ») veut cette
 *  somme, et `bestandslage.js#materialAnalyse` sait la calculer — mais rien
 *  ne lui passe jamais une position perdue : le legacy ne donne à
 *  `MaterialLage` que les statuts de `DRAUSSEN_STATUS` et « defekt »
 *  (`App.jsx:15766`), et une perte n'est pas un statut de plan, c'est un
 *  MOUVEMENT (`verlust`, `schaden`). La section est donc structurellement
 *  vide en production ; c'est signalé à A, et la décision ne m'appartient pas.
 *
 *  Ici, la matière est déjà là : `materialWochenBericht` rend le `verloren`
 *  de chaque ARTICLE par Baustelle (règle S175-7 — une perte n'est ni une
 *  sortie ni un retour), et la fiche porte le prix. Le chiffre arrive donc
 *  par le chemin qui est MONTÉ aujourd'hui, et il reste derrière
 *  `mieteGeldSicht` comme tous les montants de cet écran.
 *
 *  Un article inconnu du catalogue ne vaut rien ici — PAS zéro euro par
 *  décision, mais rien à dire : on n'invente pas un prix.
 */
function verlustWert(posten, inventar) {
  const preisCt = new Map((inventar || []).filter((a) => a && a.id != null)
    .map((a) => [a.id, Math.round((Number(a.preis) || 0) * 100)]));
  let ct = 0;
  for (const p of posten || []) {
    const m = mengeZahl(p && p.verloren) || 0;
    if (!(m > 0)) continue;
    ct += Math.round(m * (preisCt.get(p.artikelId) || 0));
  }
  return ct;
}

/**
 *  LE RÉCAPITULATIF. Rend
 *  `{ montag, bis, zeilen, summe, naechste, mieteOhneBaustelle }` où chaque
 *  ligne de `zeilen` est une Baustelle :
 *    `ausgegeben` · `zurueck` · `verloren` · `nochDraussen`
 *    `transferEin` / `transferAus` (les deux jambes d'un transfert portent
 *      `quelle: "transfer"` : elles sont COMPTÉES dans ausgegeben/zurueck,
 *      parce que du point de vue du chantier le matériel est bien arrivé ou
 *      bien reparti, et montrées à part pour que le total ne mente pas)
 *    `mieten` · `mietKosten` · `kaution` · `posten` (le détail par article)
 *    `planNaechste` (le besoin de la semaine suivante pour CETTE Baustelle)
 */
export function materialWocheRecap({ inventar = [], bewegungen = [], miete = [], weeks = [],
  montag, heute = mieteHeute() } = {}) {
  const tage = wochenTage(montag);
  const leer = { montag: "", bis: "", zeilen: [], summe: { ausgegeben: 0, zurueck: 0, verloren: 0, nochDraussen: 0, mieten: 0, mietKosten: 0, kaution: 0, transferEin: 0, transferAus: 0, verlustWertCt: 0, einheiten: EINHEITEN_LEER() },
    naechste: { montag: "", zeilen: [] }, mieteOhneBaustelle: 0 };
  if (!tage.length) return leer;
  const satz = new Set(tage);
  const bis = tage[tage.length - 1];
  const tagVon = (b) => berlinTag(b && b.ts);

  const derWoche = (bewegungen || []).filter((b) => b && satz.has(tagVon(b)));
  // Le cumul jusqu'à la FIN de la semaine : `offen` de ce rapport-là est « ce
  // qui est encore dehors », toutes semaines confondues — pas le solde des sept jours.
  const bisEnde = (bewegungen || []).filter((b) => { const t = tagVon(b); return t && t <= bis; });
  const je = {};
  const hole = (bs) => je[bs] || (je[bs] = { baustelle: bs, ausgegeben: 0, zurueck: 0, verloren: 0, offen: 0, nochDraussen: 0,
    transferEin: 0, transferAus: 0, mieten: 0, mietKosten: 0, kaution: 0, verlustWertCt: 0, posten: [], planNaechste: null,
    einheiten: EINHEITEN_LEER() });   // §17.18 : ce que chaque unité vaut pour elle
  for (const z of materialWochenBericht(inventar, derWoche)) Object.assign(hole(bsName(z.baustelle)), z,
    { baustelle: bsName(z.baustelle), verlustWertCt: verlustWert(z.posten, inventar) });
  for (const z of materialWochenBericht(inventar, bisEnde)) {
    const g = hole(bsName(z.baustelle));
    g.nochDraussen = z.offen;
    // §17.18 : « encore dehors » se dit par unité, comme la colonne du Bericht.
    g.einheiten = { ...EINHEITEN_LEER(), ...(g.einheiten || {}), nochDraussen: (z.einheiten && z.einheiten.offen) || [] };
  }
  for (const b of derWoche) {
    if (b.quelle !== "transfer") continue;
    const g = hole(bsName(b.baustelle));
    const m = mengeZahl(b.menge) || 0;
    if (b.typ === "ausgabe") g.transferEin = rund(g.transferEin + m);
    else if (b.typ === "rueckgabe") g.transferAus = rund(g.transferAus + m);
  }
  let mieteOhneBaustelle = 0;
  for (const m of miete || []) {
    if (!mieteLaufendInWoche(m, montag)) continue;
    if (!clean(m.baustelle)) mieteOhneBaustelle += 1;
    const g = hole(bsName(m.baustelle));
    g.mieten += 1;
    g.mietKosten = rund(g.mietKosten + mieteKostenInTagen(m, satz, heute));
    g.kaution = rund(g.kaution + kaution(m));
  }
  const naechsteMontag = naechsterMontag(montag);
  const plan = planBedarfJeBaustelle(weeks, naechsteMontag, inventar);
  for (const p of plan) hole(p.baustelle).planNaechste = p;

  const zeilen = Object.values(je).map((g) => ({ ...g, posten: g.posten || [] }))
    .sort((a, b) => b.nochDraussen - a.nochDraussen || b.mietKosten - a.mietKosten
      || String(a.baustelle).localeCompare(String(b.baustelle)));
  const summe = zeilen.reduce((s, z) => ({
    ausgegeben: rund(s.ausgegeben + z.ausgegeben), zurueck: rund(s.zurueck + z.zurueck),
    verloren: rund(s.verloren + z.verloren), nochDraussen: rund(s.nochDraussen + z.nochDraussen),
    transferEin: rund(s.transferEin + z.transferEin), transferAus: rund(s.transferAus + z.transferAus),
    mieten: s.mieten + z.mieten, mietKosten: rund(s.mietKosten + z.mietKosten), kaution: rund(s.kaution + z.kaution),
    verlustWertCt: (s.verlustWertCt || 0) + (z.verlustWertCt || 0),
    // §17.18 : la somme des unités se fait PAR FAMILLE — jamais un nombre de plus.
    einheiten: Object.fromEntries(["ausgegeben", "zurueck", "verloren", "offen", "nochDraussen"]
      .map((f) => [f, einheitenSumme([(s.einheiten || {})[f] || [], (z.einheiten || {})[f] || []])])),
  }), leer.summe);
  return { montag: tage[0], bis, zeilen, summe, naechste: { montag: naechsteMontag, zeilen: plan }, mieteOhneBaustelle };
}

/** Les lundis que les données connaissent (plan et mouvements), du plus
 *  récent au plus ancien — pour que l'écran propose une semaine sans
 *  demander à App.jsx. */
export function bekannteWochen(weeks = [], bewegungen = [], montagHeute = "") {
  const set = new Set();
  for (const w of weeks || []) { const m = mieteTag(w && w.monday); if (m) set.add(m); }
  for (const b of bewegungen || []) {
    const t = berlinTag(b && b.ts);
    if (!t) continue;
    // le lundi de ce jour : on recule jusqu'à en trouver un connu du plan, sinon
    // on range le jour sous le lundi calculé par le calendrier.
    const d = new Date(`${t}T12:00:00Z`);
    if (isNaN(d)) continue;
    set.add(berlinTagPlus(t, -(((d.getUTCDay() || 7) - 1))));
  }
  if (mieteTag(montagHeute)) set.add(mieteTag(montagHeute));
  return [...set].sort().reverse();
}

/** Vrai si la Baustelle n'a RIEN eu de la semaine (ni mouvement, ni location) :
 *  l'écran la cache par défaut, parce qu'une liste de zéros n'apprend rien. */
export const zeileLeer = (z) => !z || (!z.ausgegeben && !z.zurueck && !z.verloren && !z.nochDraussen && !z.mieten);

// ============================================================
//  L'ANALYSE (second jalon du hotfix : « analyse complète ensuite »).
//  Trois lectures, aucune écriture : la TENDANCE semaine après semaine, les
//  ANOMALIES qui méritent un coup de téléphone, et le CSV de la période.
// ============================================================

/** Les `anzahl` dernières semaines jusqu'à `montag` inclus, de la plus ancienne
 *  à la plus récente, avec l'écart par rapport à la semaine précédente.
 *  `ecart` est null sur la première ligne : on ne compare pas à rien. */
export function materialWocheTrend({ inventar = [], bewegungen = [], miete = [], weeks = [],
  montag, anzahl = 6, heute = mieteHeute() } = {}) {
  const m0 = mieteTag(montag);
  if (!m0 || !(anzahl > 0)) return [];
  const montage = Array.from({ length: anzahl }, (_, i) => berlinTagPlus(m0, -7 * (anzahl - 1 - i)));
  const felder = ["ausgegeben", "zurueck", "verloren", "nochDraussen", "mieten", "mietKosten"];
  let vorher = null;
  return montage.map((mo) => {
    const r = materialWocheRecap({ inventar, bewegungen, miete, weeks, montag: mo, heute });
    const zeile = { montag: mo, bis: r.bis, summe: r.summe, baustellen: r.zeilen.filter((z) => !zeileLeer(z)).length,
      ecart: vorher ? Object.fromEntries(felder.map((f) => [f, rund(r.summe[f] - vorher[f])])) : null,
      // §17.18 : l'écart d'une somme mélangée ne veut rien dire — celui-ci se
      // fait famille par famille, et l'écran ne montre que celui-là.
      einheitenEcart: vorher ? Object.fromEntries(["ausgegeben", "zurueck", "verloren", "nochDraussen"]
        .map((f) => [f, einheitenEcart((r.summe.einheiten || {})[f] || [], (vorher.einheiten || {})[f] || [])])) : null };
    vorher = r.summe;
    return zeile;
  });
}

/** Les mots des anomalies — l'écran les traduit, la logique ne les écrit pas. */
export const WOCHE_ANOMALIE = Object.freeze({
  DRAUSSEN_WAECHST: "draussen_waechst",
  LANGE_DRAUSSEN: "lange_draussen",
  VERLUST_HAEUFT: "verlust_haeuft",
  MIETE_SIGNAL: "miete_signal",
  MIETE_OHNE_BAUSTELLE: "miete_ohne_baustelle",
  AUSGANG_OHNE_PLAN: "ausgang_ohne_plan",
});

/**
 *  CE QUI MÉRITE UN COUP DE TÉLÉPHONE, pour la semaine de `montag`.
 *  Chaque anomalie porte `art`, `baustelle`, les chiffres qui la fondent, et
 *  RIEN d'autre : pas de phrase, pas de nom de personne. Les seuils sont des
 *  paramètres, pas des constantes cachées — `grenzeDraussen` (quantité encore
 *  dehors à partir de laquelle on le dit), `grenzeTage` (depuis combien de
 *  jours une sortie sans retour est vieille), `grenzeVerlust`.
 *  `stammdaten` est facultatif : sans lui, le signal « Baustelle nicht (mehr)
 *  im Plan » reste celui du plan seul — exactement comme ailleurs dans le
 *  module (la prop manque encore à App.jsx, FAUTE …un5d).
 */
export function materialWocheAnomalien({ inventar = [], bewegungen = [], miete = [], weeks = [], stammdaten = null,
  projekte = null,   // 14.11 · train 42 : la clôture du projet termine la Baustelle (interrupteur AUS ; sans projets, l'app du 11.11)
  montag, heute = mieteHeute(), grenzeDraussen = 1, grenzeTage = 21, grenzeVerlust = 1 } = {}) {
  const tage = wochenTage(montag);
  if (!tage.length) return [];
  const bis = tage[tage.length - 1];
  const r = materialWocheRecap({ inventar, bewegungen, miete, weeks, montag, heute });
  const vor = materialWocheRecap({ inventar, bewegungen, miete, weeks, montag: berlinTagPlus(tage[0], -7), heute });
  const vorJe = new Map(vor.zeilen.map((z) => [z.baustelle, z]));
  const out = [];
  for (const z of r.zeilen) {
    const alt = vorJe.get(z.baustelle);
    // §17.18 — LA COMPARAISON SE FAIT PAR FAMILLE D'UNITÉ. Sur des sommes
    // mélangées elle est fausse dans les deux sens : 50 Meter la semaine
    // dernière, cette semaine 20 Stück + 20 Meter → 40 < 50, aucune alerte,
    // alors que les pièces sont passées de 0 à 20. On compare donc ce qui se
    // compare, et l'anomalie PORTE les familles qui ont grandi.
    const ecartJe = alt ? einheitenEcart((z.einheiten || {}).nochDraussen || [], (alt.einheiten || {}).nochDraussen || []) : [];
    const gewachsen = ecartJe.filter((e) => e.zuwachs > 0 && e.menge >= grenzeDraussen);
    if (alt && gewachsen.length) {
      out.push({ art: WOCHE_ANOMALIE.DRAUSSEN_WAECHST, baustelle: z.baustelle,
        nochDraussen: z.nochDraussen, vorher: alt.nochDraussen, zuwachs: rund(z.nochDraussen - alt.nochDraussen),
        gewachsen, nochDraussenJeEinheit: (z.einheiten || {}).nochDraussen || [] });
    }
    if (z.verloren >= grenzeVerlust) out.push({ art: WOCHE_ANOMALIE.VERLUST_HAEUFT, baustelle: z.baustelle,
      verloren: z.verloren, verlorenJeEinheit: (z.einheiten || {}).verloren || [] });
    if (z.ausgegeben > 0 && z.planNaechste === null && !z.zurueck) {
      out.push({ art: WOCHE_ANOMALIE.AUSGANG_OHNE_PLAN, baustelle: z.baustelle,
        ausgegeben: z.ausgegeben, ausgegebenJeEinheit: (z.einheiten || {}).ausgegeben || [] });
    }
  }
  // Une sortie VIEILLE que rien n'a rendue : on regarde les mouvements eux-mêmes,
  // article par article et chantier par chantier, jusqu'à la fin de la semaine.
  const je = {};
  for (const b of bewegungen || []) {
    const t = berlinTag(b && b.ts);
    if (!t || t > bis) continue;
    const k = `${b.artikelId}\u0000${bsName(b.baustelle)}`;
    const g = je[k] || (je[k] = { artikelId: b.artikelId, baustelle: bsName(b.baustelle), raus: 0, rein: 0, letzteAusgabe: "" });
    const m = mengeZahl(b.menge) || 0;
    if (b.typ === "ausgabe") { g.raus = rund(g.raus + m); if (t > g.letzteAusgabe) g.letzteAusgabe = t; }
    else if (b.typ === "rueckgabe") g.rein = rund(g.rein + m);
    else if (b.typ === "verbrauch" || b.typ === "verlust" || b.typ === "schaden") g.rein = rund(g.rein + m);
  }
  const namen = new Map((inventar || []).map((a) => [a.id, a.name]));
  for (const g of Object.values(je)) {
    const offen = rund(g.raus - g.rein);
    if (offen < grenzeDraussen || !g.letzteAusgabe) continue;
    const alterTage = tageZwischen(g.letzteAusgabe, bis);
    if (alterTage < grenzeTage) continue;
    out.push({ art: WOCHE_ANOMALIE.LANGE_DRAUSSEN, baustelle: g.baustelle, artikelId: g.artikelId,
      artikel: namen.get(g.artikelId) || String(g.artikelId || ""), menge: offen, seitTagen: alterTage, seit: g.letzteAusgabe });
  }
  // Les signaux des locations : on reprend le juge du module, on n'en écrit pas un second.
  const leser = mieteEndeLeser(weeks, stammdaten, bis, projekte);
  for (const m of miete || []) {
    if (!mieteLaufendInWoche(m, montag)) continue;
    if (!clean(m.baustelle)) { out.push({ art: WOCHE_ANOMALIE.MIETE_OHNE_BAUSTELLE, baustelle: BS_LEER, bezeichnung: m.bezeichnung || "" }); continue; }
    for (const h of mieteHinweiseVoll(m, bis, leser)) {
      out.push({ art: WOCHE_ANOMALIE.MIETE_SIGNAL, baustelle: bsName(m.baustelle), bezeichnung: m.bezeichnung || "",
        signal: h.art, tage: h.tage == null ? null : h.tage });
    }
  }
  return out.sort((a, b) => String(a.art).localeCompare(String(b.art)) || String(a.baustelle).localeCompare(String(b.baustelle)));
}

/** Le CSV de la semaine : « ; », virgule décimale, CRLF — comme `mieteCsv`.
 *  `geld` false (profil sans `mieteGeldSicht`) : les colonnes d'euros sortent
 *  VIDES, pas à zéro — un zéro serait un montant, et faux. */
export function materialWocheCsv(recap, { geld = true } = {}) {
  const r = recap || { zeilen: [], summe: {}, montag: "", bis: "" };
  const deZahl = (n) => String(Number(n) || 0).replace(".", ",");
  const geldFeld = (n) => (geld ? deZahl(n) : "");
  // §17.18 : les colonnes de nombres restent OÙ ELLES SONT (un lecteur de CSV
  // compte les colonnes) ; quatre colonnes de TEXTE arrivent à la fin et disent
  // ce que chaque unité vaut pour elle. `einheitenWort` est le mot des écrans :
  // une seule autorité pour la forme, ici comme là-bas.
  const kopf = ["Woche ab", "Woche bis", "Baustelle", "ausgegeben", "zurückgegeben", "Verlust", "Wert des Verlusts", "noch draußen",
    "davon Transfer an", "davon Transfer ab", "gemietete Positionen", "Mietkosten der Woche", "Kaution",
    "Plan nächste Woche: Positionen", "Plan nächste Woche: Menge",
    "ausgegeben je Einheit", "zurückgegeben je Einheit", "Verlust je Einheit", "noch draußen je Einheit"];
  const jeEinheit = (x) => ["ausgegeben", "zurueck", "verloren", "nochDraussen"]
    .map((f) => csvFeld(einheitenWort(((x && x.einheiten) || {})[f] || [])));
  const zeilen = [kopf.map((f) => csvFeld(f)).join(";")];
  for (const z of r.zeilen || []) {
    zeilen.push([csvFeld(r.montag), csvFeld(r.bis), csvFeld(csvText(z.baustelle)),
      deZahl(z.ausgegeben), deZahl(z.zurueck), deZahl(z.verloren), deZahl(rund((z.verlustWertCt || 0) / 100)), deZahl(z.nochDraussen),
      deZahl(z.transferEin), deZahl(z.transferAus), String(z.mieten || 0), geldFeld(z.mietKosten), geldFeld(z.kaution),
      String((z.planNaechste && z.planNaechste.positionen) || 0), deZahl(z.planNaechste ? z.planNaechste.menge : 0),
      ...jeEinheit(z)].join(";"));
  }
  const s = r.summe || {};
  zeilen.push([csvFeld(r.montag), csvFeld(r.bis), csvFeld("SUMME"),
    deZahl(s.ausgegeben), deZahl(s.zurueck), deZahl(s.verloren), deZahl(rund((s.verlustWertCt || 0) / 100)), deZahl(s.nochDraussen),
    deZahl(s.transferEin), deZahl(s.transferAus), String(s.mieten || 0), geldFeld(s.mietKosten), geldFeld(s.kaution), "", "",
    ...jeEinheit(s)].join(";"));
  return zeilen.join("\r\n");
}

// ============================================================
//  11.11.2026 · REVUE c-material §17.18 — CE RÉCAPITULATIF EST LE MIEN
//  (§15), ET IL PORTAIT LA MÊME FAUTE QUE LES ÉCRANS QUE JE VENAIS DE
//  CORRIGER : BUGS-947 · S169-4/6, « des unités mélangées ne font pas un
//  nombre ».
//
//  `materialWochenBericht` additionne les quantités de TOUS les articles
//  d'un chantier ; ce rapport-ci les additionne ENCORE, sur tous les
//  chantiers. « 70 ausgegeben » pouvait être 20 Kegel et 50 Meter de câble.
//  Trois tuiles de tête, un tableau par chantier, un tableau de tendance et
//  un CSV le présentaient comme un fait.
//
//  PIRE QU'UNE PRÉSENTATION : UNE COMPARAISON. L'anomalie « draussen_waechst »
//  demandait `nochDraussen > celui de la semaine d'avant`. Sur des sommes
//  mélangées, c'est faux dans les DEUX sens : 50 Meter la semaine dernière,
//  cette semaine 20 Stück + 20 Meter → 40 < 50, aucune alerte, alors que les
//  pièces sont passées de 0 à 20 ; et une baisse des mètres peut masquer une
//  hausse des pièces. L'écart de la tendance avait le même défaut.
//
//  LA RÈGLE QUE JE TIENS : les sommes brutes RESTENT (le tri, les seuils, le
//  CSV machine et les bancs les lisent) ; ce qui est PRÉSENTÉ et ce qui est
//  COMPARÉ se fait par famille d'unité. Le juge est celui du module
//  (`mengenJeEinheit`, logic.js) et le mot est celui des écrans
//  (`einheitenWort`, verfolgungKpis.js) : une seule autorité pour chacun.
// ============================================================

/** Les parts d'unité de plusieurs lignes, fondues par FAMILLE d'unité.
 *  Même forme et même ordre que `mengenJeEinheit` : [{ familie, einheit, menge }]. */
export function einheitenSumme(listen = []) {
  const je = new Map();
  for (const l of listen || []) {
    for (const x of l || []) {
      if (!x || !x.einheit) continue;
      const f = x.familie || x.einheit;
      const v = je.get(f) || { familie: f, einheit: x.einheit, menge: 0 };
      v.menge = rund(v.menge + (Number(x.menge) || 0));
      je.set(f, v);
    }
  }
  return [...je.values()].filter((v) => v.menge !== 0)
    .sort((a, b) => b.menge - a.menge || String(a.einheit).localeCompare(String(b.einheit), "de"));
}

/** Ce qui a changé, FAMILLE PAR FAMILLE — la seule soustraction qui ait un sens.
 *  Rend [{ familie, einheit, menge, vorher, zuwachs }] pour toute famille qui
 *  apparaît dans l'une des deux semaines ; `zuwachs` peut être négatif. */
export function einheitenEcart(jetzt = [], vorher = []) {
  const v = new Map((vorher || []).filter((x) => x && x.einheit).map((x) => [x.familie || x.einheit, x]));
  const out = [];
  for (const x of (jetzt || []).filter((y) => y && y.einheit)) {
    const f = x.familie || x.einheit;
    const alt = v.get(f);
    out.push({ familie: f, einheit: x.einheit, menge: Number(x.menge) || 0,
      vorher: (alt && Number(alt.menge)) || 0, zuwachs: rund((Number(x.menge) || 0) - ((alt && Number(alt.menge)) || 0)) });
    v.delete(f);
  }
  // ce qui a DISPARU : une famille qui était là et n'y est plus a baissé
  for (const alt of v.values())
    out.push({ familie: alt.familie || alt.einheit, einheit: alt.einheit, menge: 0,
      vorher: Number(alt.menge) || 0, zuwachs: rund(-(Number(alt.menge) || 0)) });
  return out.sort((a, b) => b.menge - a.menge || String(a.einheit).localeCompare(String(b.einheit), "de"));
}

/** Les quatre listes d'unités d'une ligne, vides par défaut : un appelant qui
 *  lit `z.einheiten.nochDraussen` ne tombe jamais sur `undefined`. */
export const EINHEITEN_LEER = () => ({ ausgegeben: [], zurueck: [], verloren: [], offen: [], nochDraussen: [] });
