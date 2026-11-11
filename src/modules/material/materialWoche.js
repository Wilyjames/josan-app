// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL (HOTFIX-FLOTTE,
//  complément 2 de Wilfrid 12:15Z, point 4 ; bus …M2-A-o6ki).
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
import { materialWochenBericht, planBedarfJeArtikelBaustelle, mengeZahl } from "./logic.js";
import { mieteTag, mietTage, mieteMengeFaktor, nebenKosten, kaution, istArchiviert, mieteHeute } from "./miete.js";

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
    g.artikel.push({ name: p.name, artikelId: p.artikelId || null, menge: mengeZahl(p.menge) || 0, taeglich: !!p.taeglich });
  }
  return Object.values(je).map((g) => ({ ...g, artikel: g.artikel.sort((a, b) => b.menge - a.menge || String(a.name).localeCompare(String(b.name))) }))
    .sort((a, b) => b.menge - a.menge || String(a.baustelle).localeCompare(String(b.baustelle)));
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
  const leer = { montag: "", bis: "", zeilen: [], summe: { ausgegeben: 0, zurueck: 0, verloren: 0, nochDraussen: 0, mieten: 0, mietKosten: 0, kaution: 0, transferEin: 0, transferAus: 0 },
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
    transferEin: 0, transferAus: 0, mieten: 0, mietKosten: 0, kaution: 0, posten: [], planNaechste: null });
  for (const z of materialWochenBericht(inventar, derWoche)) Object.assign(hole(bsName(z.baustelle)), z, { baustelle: bsName(z.baustelle) });
  for (const z of materialWochenBericht(inventar, bisEnde)) hole(bsName(z.baustelle)).nochDraussen = z.offen;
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
