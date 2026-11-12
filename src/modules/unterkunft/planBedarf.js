// ============================================================
//  TRAIN 8 · lot bedarf-vom-plan — LE PLAN DEMANDE LE LOGEMENT.
//
//  le propriétaire, 22.10.2026 à 21 h 00 : « le unterkunft doit etre decider
//  egalement ds le wochenplannung… et quand c est fait le unterkunft manager
//  voit qu il doit chercher le logement ».
//  le propriétaire, 24.10.2026 : « est ce que quand le einsatzleiter coche le
//  unterkunft dans le planning est ce que le unterkunft manager le voit dans
//  la console et cherche le logement etc..? » puis « il doit y avoir la
//  détection automatique des candidats à l'unterkunft et l'affectation
//  manuelle de l'unterkunft dans le wochenplan ».
//
//  CE QUI EXISTAIT : la détection (UnterkunftWaechter, la Prüfung, la console)
//  et l'affectation manuelle (la liste 🏠 du Kasten → `tagSetzen`). CE QUI
//  MANQUAIT : le PRODUCTEUR côté plan. Le panneau « Unterkunft suchen » du
//  manager (SucheAufgabenTafel) ne lit que des dossiers `wahl:"unterkunft"` au
//  pas `bedarf_bestaetigt` (planFreigabe.js), et seul l'onglet Entscheidung
//  en posait. L'Einsatzleiter qui lisait « Unterkunft fehlt » dans son Kasten
//  n'avait aucun geste pour dire « cherchez-lui un lit ».
//
//  CE FICHIER NE FAIT QUE POSER LE DOSSIER A15. Aucun magasin neuf, aucune
//  cloche neuve : la porte `entscheidungFesthalten` émet déjà la sienne, la
//  tâche du manager (`sucheAufgabe`) et l'avis au MA (le veilleur `UnterkunftWaechter`) se
//  DÉDUISENT du dossier. Une seule source, et les lecteurs existants
//  s'allument tout seuls. Pur, sans React : App.jsx peint le bouton, le dépôt
//  arrive en argument (`bedarfMelden({ repo })`), et le banc
//  (t8-bedarf-vom-plan) lit tout cela sans écran.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { niemandVorOrt, effektiveZelle } from "../../lib/woche.js";
import { tageInFolge, istNachtschicht } from "./entscheidung.js";
import { PLAN_FREIGABE_SCHRITT, sucheOffen } from "./planFreigabe.js";

/** Qui signe quand l'écran ne nomme personne — le même repli que
 *  l'affectation manuelle de la cellule 🏠 (`tagSetzen`, App.jsx). */
export const BEDARF_VOM_PLAN_AKTEUR = "Einsatzplanung";

const isoVon = (t) => (t instanceof Date ? isoDay(t) : clean(t).slice(0, 10));

/** LES JOURS DE L'HOMME DANS CE KASTEN, lus comme la Prüfung les lit
 *  (`tageAusPlan`, pruefung.js) : un jour compte s'il porte le chantier, si
 *  quelqu'un est sur place (`niemandVorOrt`) et si une ligne du Kasten nomme
 *  l'homme comme personne EFFECTIVE (`effektiveZelle`). La nuit se lit dans
 *  l'horaire — `null` reste « non dit », jamais « de jour ».
 *  @returns {{ tage: string[], nachtSchicht: boolean|null }} */
export function bedarfTageImKasten({ block = null, monday = null, name = "", baustelle = "" } = {}) {
  const b = block || {};
  const tage = [];
  let nacht = null;
  if (!clean(name)) return { tage, nachtSchicht: nacht };
  for (let d = 0; d < 7; d += 1) {
    const titel = clean(b.titles && b.titles[d]);
    if (!titel || (clean(baustelle) && !gleicherName(titel, baustelle))) continue;
    const tagInfo = (b.days && b.days[d]) || null;
    if (niemandVorOrt((tagInfo && tagInfo.status) || "")) continue;
    const da = (b.pers || []).some((p) => p && p.perDay
      && gleicherName(effektiveZelle(p.perDay[d]).name, name) && !!effektiveZelle(p.perDay[d]).name);
    if (!da) continue;
    const iso = isoVon(dayDate(monday, d));
    if (!iso) continue;
    tage.push(iso);
    const n = istNachtschicht(tagInfo && tagInfo.uhrzeit);
    if (n === true) nacht = true;
    else if (n === false && nacht == null) nacht = false;
  }
  return { tage, nachtSchicht: nacht };
}

/** LE DOSSIER A15, dans la forme que la maison connaît déjà (le banc
 *  sim5-a15-le-plan-decide-le-manager-cherche) : le besoin est confirmé
 *  (`PLAN_FREIGABE_SCHRITT`, le premier pas), le logement est accordé, AUCUNE
 *  offre n'est choisie — le manager cherchera. La période est la suite de
 *  jours qui CONTIENT le jour cliqué : un trou dans la semaine coupe le
 *  séjour, comme `tageInFolge` le coupe pour la Prüfung.
 *  @returns {object|null} `null` quand il manque l'homme, le chantier ou le jour. */
export function bedarfDossierVomPlan({ maId = "", name = "", baustelle = "", tag = "",
  tage = [], nachtSchicht = null, akteur = "" } = {}) {
  const wer = clean(name);
  const bs = clean(baustelle);
  const heute = isoVon(tag);
  if (!wer || !bs || !/^\d{4}-\d{2}-\d{2}$/.test(heute)) return null;
  const folge = tageInFolge([...(Array.isArray(tage) ? tage : []), heute]);
  const block = folge.bloecke.find((x) => x.von <= heute && heute <= x.bis) || { von: heute, bis: heute };
  return {
    baustelle: bs,
    mitarbeiterId: clean(maId),
    mitarbeiterName: wer,
    wahl: "unterkunft",
    von: block.von,
    bis: block.bis,
    schritt: PLAN_FREIGABE_SCHRITT,
    entschiedenVon: clean(akteur) || BEDARF_VOM_PLAN_AKTEUR,
    nachtSchicht: nachtSchicht === true ? true : (nachtSchicht === false ? false : null),
  };
}

/** Le même homme ? L'identifiant d'abord quand les DEUX en ont un ; sinon le
 *  nom, comparé par la clé de la maison (`gleicherName`). Un ref nu (« m10 »
 *  ou « Tobias Kern ») vaut pour l'un et pour l'autre. */
export function gleicherMann(e, ref) { // SIM5 t9 : la MEME comparaison sert la case de l'Einsatzleiter (elMarke.js) et sa règle (elPrime.js) — un second comparateur finirait par ne plus dire pareil (n°99)
  const nu = !(ref && typeof ref === "object"); const r = nu ? { maId: ref, name: ref } : ref; // SIM5 t9 : UN REF NU SE SOUVIENT QU'IL EST NU. Le commentaire ci-dessus le promettait — « un ref nu (« m10 » ou « Tobias Kern ») vaut pour l'un et pour l'autre » — et le code ne le tenait pas : en recopiant le ref dans LES DEUX champs, un NOM nu devenait un ref COMPLET, la règle « l'identifiant d'abord quand les DEUX en ont un » s'appliquait, et « Tobias Kern » ne trouvait plus un dossier portant `mitarbeiterId: "m10"`. Mesuré par le banc t9 : l'écran du plan (`hausStufeVon`) ne connaît QUE le nom.
  const idE = clean(e && e.mitarbeiterId);
  const idR = clean(r.maId);
  const nE = clean(e && e.mitarbeiterName);
  const nR = clean(r.name);
  const nameGleich = !!nE && !!nR && gleicherName(nE, nR);
  return nu ? ((!!idE && idE === idR) || nameGleich) : (idE && idR ? idE === idR : nameGleich); // Un ref COMPLET garde sa règle intacte : l'identifiant tranche quand les deux en ont un — c'est lui qui sépare deux homonymes.
}

/** PAS DE DOUBLON : un dossier VIVANT pour le même homme et le même chantier
 *  suffit. « Vivant » est le verdict de `sucheOffen` — la seule autorité de la
 *  tâche du manager : un dossier repris ou réservé (`gebucht`) n'est plus en
 *  recherche.
 *  @returns {object|null} le dossier qui cherche déjà, ou `null`. */
export function bedarfDejaOffen(dossiers, maRef, baustelle) {
  const bs = clean(baustelle);
  if (!bs) return null;
  return (Array.isArray(dossiers) ? dossiers : []).find((e) => e && sucheOffen(e)
    && gleicherName(e.baustelle, bs) && gleicherMann(e, maRef)) || null;
}

/** LE GESTE N'EXISTE QUE LÀ OÙ LE PLAN DIT « Unterkunft fehlt » — la puce
 *  rouge du train 7 (`ukPlanAnzeige` : `!uh && stufe === "fehlt"`) — et
 *  jamais en lecture seule. */
export function bedarfKnopfZeigen({ stufe = null, uh = null, nurLesen = false, name = "", tag = null } = {}) {
  return stufe === "fehlt" && !uh && nurLesen !== true && !!clean(name) && !!tag;
}

/** LE CLIC : regarder d'abord, écrire ensuite, par la porte EXISTANTE.
 *  @returns {Promise<{status:"leer"|"laeuft"|"angelegt", eintrag:object|null}>} */
export async function bedarfMelden({ repo, dossier, akteur = "" } = {}) {
  if (!dossier) return { status: "leer", eintrag: null };
  const alle = await repo.liste();
  const da = bedarfDejaOffen(alle, { maId: dossier.mitarbeiterId, name: dossier.mitarbeiterName }, dossier.baustelle);
  if (da) return { status: "laeuft", eintrag: da };
  const eintrag = await repo.entscheidungFesthalten(dossier, clean(akteur) || dossier.entschiedenVon);
  return { status: "angelegt", eintrag };
}
