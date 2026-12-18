// ============================================================
//  TRAIN 8 · lot bedarf-vom-plan — LE PLAN DEMANDE LE LOGEMENT.
//
//  Proprietaire, 22.10.2026 à 21 h 00 : « le unterkunft doit etre decider
//  egalement ds le wochenplannung… et quand c est fait le unterkunft manager
//  voit qu il doit chercher le logement ».
//  Proprietaire, 24.10.2026 : « est ce que quand le einsatzleiter coche le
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
import { clean, gleicherName } from "../../lib/format.js"; import { pontEnde } from "../../lib/vernetzung/pontHoerer.js";   // LOT 57 : le pont (clé vernetzung:pont_1218, AUS : rien)
import { dayDate, isoDay } from "../../lib/dates.js";
import { niemandVorOrt, effektiveZelle } from "../../lib/woche.js";
import { tageInFolge, istNachtschicht } from "./entscheidung.js";
import { PLAN_FREIGABE_SCHRITT, sucheOffen } from "./planFreigabe.js";
import { planKreisAn } from "./planKreisSchalter.js";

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
export async function bedarfMelden({ repo, dossier, akteur = "", kreis = planKreisAn() } = {}) {
  if (!dossier) return { status: "leer", eintrag: null };
  if (kreis === true) return bedarfMeldenKreis({ repo, dossier, akteur });   // 08.12 · clé unterkunft:plan_kreis_1208 (AUS) — fin du fichier
  const alle = await repo.liste();
  const da = bedarfDejaOffen(alle, { maId: dossier.mitarbeiterId, name: dossier.mitarbeiterName }, dossier.baustelle);
  if (da) return { status: "laeuft", eintrag: da };
  const eintrag = await repo.entscheidungFesthalten(dossier, clean(akteur) || dossier.entschiedenVon); pontEnde("unterkunft.ablauf.wochenplanBedarf", eintrag && eintrag.id, eintrag);
  return { status: "angelegt", eintrag };
}

// ============================================================
//  08.12.2026 · M3 · D1 — LE DOSSIER NE COUVRAIT QU'UNE SEMAINE.
//  Clé `unterkunft:plan_kreis_1208` (AUS = tout ce qui précède, à l'octet).
//
//  Mesuré dans le code de la base : le dossier A15 naît des jours du SEUL
//  Kasten cliqué (`bedarfTageImKasten`, une semaine), et le second clic — ou la
//  case de l'Einsatzleiter, déjà cochée pour le couple (personne, chantier)
//  la semaine suivante — tombe sur `bedarfDejaOffen` : « läuft ». La semaine
//  suivante n'arrivait jamais chez le manager.
//
//  SOUS LA CLÉ : un dossier ne « court » que pour les JOURS qu'il couvre. Les
//  jours du séjour qu'aucune décision ne couvre encore partent au manager
//  comme un dossier de SUITE, par la MÊME porte (`entscheidungFesthalten`) —
//  aucune porte d'écriture neuve, l'historique du premier dossier intact, et
//  un dossier déjà réservé (`gebucht`) n'est jamais étiré en silence sur des
//  nuits que la réservation ne couvre pas. Le verrou du mois clos reste celui
//  du dossier neuf (son `von`).
// ============================================================
const tagNachIso = (t) => {
  const d = new Date(`${clean(t).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + 1);
  return isoDay(d);
};
const tagVorIso = (t) => {
  const d = new Date(`${clean(t).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() - 1);
  return isoDay(d);
};

/** LES SÉJOURS D'UN HOMME SUR UN CHANTIER, TOUTES SEMAINES LUES : les jours de
 *  `bedarfTageImKasten` Kasten par Kasten, à partir de `ab`, coupés par
 *  `tageInFolge` (un trou coupe le séjour). La nuit se lit comme dans un
 *  Kasten : `true` si une Schicht l'est, `false` si une est de jour et
 *  aucune de nuit, sinon `null`.
 *  @returns {Array<{von:string,bis:string,tage:string[],nachtSchicht:boolean|null}>} */
export function bedarfAufenthalte({ weeks = [], name = "", baustelle = "", ab = "" } = {}) {
  const tage = new Set();
  const nacht = {};
  for (const w of Array.isArray(weeks) ? weeks : []) {
    for (const b of (w && Array.isArray(w.blocks) ? w.blocks : [])) {
      const r = bedarfTageImKasten({ block: b, monday: w.monday, name, baustelle });
      for (const t of r.tage) {
        if (ab && t < ab) continue;
        tage.add(t);
        if (r.nachtSchicht === true) nacht[t] = true;
        else if (r.nachtSchicht === false && nacht[t] == null) nacht[t] = false;
      }
    }
  }
  return tageInFolge([...tage]).bloecke.map((bl) => {
    const drin = [...tage].filter((t) => bl.von <= t && t <= bl.bis).sort();
    const n = drin.map((t) => nacht[t]);
    return { von: bl.von, bis: bl.bis, tage: drin,
      nachtSchicht: n.includes(true) ? true : (n.includes(false) ? false : null) };
  });
}

/** CE QU'AUCUNE DÉCISION NE COUVRE ENCORE d'un séjour `[von, bis]` : la
 *  première suite de jours libre, en tête du séjour, ou `null` si tout est
 *  couvert. Une décision (même personne — `gleicherMann` —, même chantier)
 *  couvre ses jours `[von, bis]` (`bis` vide = ouverte). `mitZurueckgenommen`
 *  compte aussi les décisions reprises : le veilleur ne repose pas ce qu'une
 *  personne a retiré ; le clic, lui, est un geste neuf et ne les compte pas. */
export function bedarfRest(dossiers, maRef, baustelle, { von = "", bis = "" } = {}, { mitZurueckgenommen = false } = {}) {
  const bs = clean(baustelle);
  let ab = clean(von).slice(0, 10);
  const ende = clean(bis).slice(0, 10) || ab;
  if (!bs || !/^\d{4}-\d{2}-\d{2}$/.test(ab)) return null;
  const da = (Array.isArray(dossiers) ? dossiers : []).filter((e) => e
    && (mitZurueckgenommen || !e.zurueckgenommen)
    && gleicherName(e.baustelle, bs) && gleicherMann(e, maRef)
    && /^\d{4}-\d{2}-\d{2}$/.test(clean(e.von).slice(0, 10)));
  const deckt = (e, t) => clean(e.von).slice(0, 10) <= t && (!clean(e.bis) || clean(e.bis).slice(0, 10) >= t);
  for (let i = 0; i < 400; i += 1) {   // borne : un séjour ne dure pas plus d'un an
    if (ab > ende) return null;
    const d = da.find((e) => deckt(e, ab));
    if (!d) break;
    if (!clean(d.bis)) return null;
    ab = tagNachIso(d.bis);
    if (!ab) return null;
  }
  if (ab > ende) return null;
  const naechster = da.map((e) => clean(e.von).slice(0, 10)).filter((t) => t > ab && t <= ende).sort()[0];
  return { von: ab, bis: naechster ? tagVorIso(naechster) : ende };
}

/** LE CLIC SOUS LA CLÉ : « läuft » seulement si les jours demandés sont déjà
 *  couverts ; sinon le reste part, par la porte existante. */
export async function bedarfMeldenKreis({ repo, dossier, akteur = "" } = {}) {
  if (!dossier) return { status: "leer", eintrag: null };
  const alle = await repo.liste();
  const ref = { maId: dossier.mitarbeiterId, name: dossier.mitarbeiterName };
  const rest = bedarfRest(alle, ref, dossier.baustelle, dossier);
  if (!rest) {
    const da = bedarfDejaOffen(alle, ref, dossier.baustelle);
    return { status: "laeuft", eintrag: da };
  }
  const neu = { ...dossier, von: rest.von, bis: rest.bis };
  const eintrag = await repo.entscheidungFesthalten(neu, clean(akteur) || dossier.entschiedenVon); pontEnde("unterkunft.ablauf.wochenplanBedarf", eintrag && eintrag.id, eintrag);
  return { status: "angelegt", eintrag };
}
