// ============================================================
//  LA RÉÉVALUATION CIBLÉE, AVEC HISTORIQUE — concept §8.
//
//  LE TEXTE DU CONCEPT, mot pour mot : « Une demande conforme au budget ne
//  relance pas tout le dossier. Une modification importante — chantier,
//  dates, horaires, mobilité, indisponibilité du logement ou dépassement —
//  entraîne une réévaluation ciblée avec historique. »
//
//  C'était la dernière fonction du concept portée « ouvert » dans le document
//  de rapprochement, et Proprietaire l'a redemandée le 01.10 : « il ya bcp de
//  fonction que u n as pas programmer..relis le concept.. corrige ».
//
//  LES TROIS MOTS DE LA PHRASE, ET CHACUN COMPTE.
//
//   · CIBLÉE : on rouvre CE dossier, pas la liste entière. Une décision prise
//     la semaine dernière sur un autre chantier n'a rien à voir.
//   · AVEC HISTORIQUE : l'ancienne décision ne disparaît pas. Elle a été prise
//     sur des prémisses, et ces prémisses se lisent à côté de ce qui a changé ;
//     sans elles, « réévaluer » voudrait dire « recommencer à zéro », et le
//     travail de celui qui avait décidé serait perdu.
//   · UNE DEMANDE CONFORME NE RELANCE RIEN : c'est une interdiction, pas une
//     permission. Un Tank dans le budget ne doit PAS rouvrir le dossier, sinon
//     chaque demande rouvrirait tout et personne ne regarderait plus.
//
//  CE QUI SE COMPARE, ET CE QUI NE SE COMPARE PAS. Une comparaison a besoin
//  des deux côtés : le fait d'aujourd'hui, et le fait DU MOMENT DU CHOIX. La
//  décision garde ses dates, son choix, son budget, son logement et sa
//  prévision ; elle ne gardait NI les horaires NI la mobilité. Ces deux-là
//  s'ajoutent aujourd'hui à ce qui s'enregistre, et pour les décisions
//  d'AVANT elles restent « non comparable » — jamais « inchangé », jamais
//  « changé ». Un inconnu n'est pas un fait (la règle de ce module depuis sa
//  naissance), et surtout : un inconnu ne doit pas rouvrir un dossier.
//
//  CE FICHIER NE DÉCIDE RIEN ET N'ÉCRIT RIEN. Il dit « voilà ce qui a changé
//  depuis que vous avez décidé » ; rouvrir, re-choisir ou laisser tel quel
//  reste un geste d'homme.
// ============================================================
import { clean, euro, gleicherName } from "../../lib/format.js";
import { missionTank } from "./tankgeld.js";
import { istBilanz } from "./erfahrung.js";
import { unterkunftStatus, kapazitaetsBilanz, datumDe } from "./logic.js";

/** Les six modifications que le concept nomme, et leur phrase. */
export const AENDERUNG_TEXT = Object.freeze({
  fall_weg: "Der Einsatz steht nicht mehr im Plan",
  zeitraum: "Zeitraum geändert",
  schichtzeit: "Schichtzeiten geändert (Tag oder Nacht)",
  mobilitaet: "Mobilität geändert (Fahrgemeinschaft)",
  unterkunft_weg: "Die gewählte Unterkunft ist nicht mehr verfügbar",
  budget_ueber: "Tankkosten über dem Budget der Entscheidung",
});

/** Pourquoi un fait ne se compare pas : la décision ne l'avait pas gardé, ou
 *  la source n'a pas été lue. Les deux se disent, et ni l'un ni l'autre ne
 *  rouvre un dossier. */
export const UNVERGLEICHBAR_TEXT = Object.freeze({
  nicht_gespeichert: "von der Entscheidung nicht gespeichert",
  nicht_gelesen: "Quelle nicht gelesen",
  // BUGS-947, 16.10.2026 — la fenêtre ne porte aucune demande, alors que cet
  // homme en a sur ce chantier : la somme ne dit pas « rien dépensé ».
  kein_tank_im_zeitraum: "keine Tank-Anfrage im Zeitraum der Entscheidung — außerhalb liegen welche",
});

const aktiv = (e) => !!e && !e.zurueckgenommen;

/** La période d'un cas, telle que le dossier jugé la porte. */
function zeitraumVon(fall) {
  const f = fall || {};
  const folge = f.tageInFolge && typeof f.tageInFolge === "object" ? f.tageInFolge : null;
  const tage = Array.isArray(f.tage) ? f.tage : [];
  const von = clean(folge && folge.von) || clean(f.von) || tage[0] || "";
  const bis = clean(folge && folge.bis) || clean(f.bis) || tage[tage.length - 1] || von;
  return { von, bis };
}

/** Le budget de Tank que la décision avait posé, par ses trois postes sinon
 *  par son budget d'ensemble. `null` quand elle n'en portait aucun : sans
 *  budget, « dépassement » n'a pas de sens, et on ne l'invente pas. */
export function tankBudgetVon(entscheidung) {
  const e = entscheidung || {};
  const t = e.tankBudget && typeof e.tankBudget === "object" ? e.tankBudget : null;
  if (t) {
    const teile = [t.anreiseEuro, t.lokaleFahrtenEuro, t.abreiseEuro]
      .filter((x) => x != null && Number.isFinite(Number(x))).map(Number);
    if (teile.length) return Math.round(teile.reduce((a, b) => a + b, 0) * 100) / 100;
  }
  if (e.budgetEuro != null && Number.isFinite(Number(e.budgetEuro))) return Number(e.budgetEuro);
  return null;
}

/** Le logement choisi est-il encore disponible pour la période ?
 *
 *  Ne vaut que pour une maison de JOSAN (`unterkunftId`) : une offre externe
 *  n'est pas dans nos magasins, et son indisponibilité ne se mesure pas d'ici.
 *  Rend `null` quand on ne peut pas juger, et le dit à l'appelant. */
export function unterkunftNochDa({ entscheidung, unterkuenfte, zuordnungen = [], heute = "" } = {}) {
  const e = entscheidung || {};
  if (!clean(e.unterkunftId)) return { pruefbar: false, grund: "keine eigene Unterkunft" };
  if (!Array.isArray(unterkuenfte)) return { pruefbar: false, grund: "nicht_gelesen" };
  const u = unterkuenfte.find((x) => x && x.id === e.unterkunftId);
  if (!u) return { pruefbar: true, da: false, warum: "gelöscht" };
  const tag = clean(heute) ? new Date(`${clean(heute)}T12:00:00`) : new Date();
  // ============================================================
  //  BUGS-947 · S198-7 — ON NE REGARDAIT QUE AUJOURD'HUI.
  //
  //  Cette porte répond « le logement est-il encore disponible POUR LA
  //  PÉRIODE ? », et ne sondait `unterkunftStatus` qu'au jour courant. Une
  //  maison dont le `verfuegbarBis` tombe À L'INTÉRIEUR du séjour rendait
  //  donc `da: true` : la réévaluation ne rouvrait pas le dossier, et
  //  l'homme arrivait sur un logement qui avait fermé entre-temps.
  //
  //  On sonde donc les deux bouts du séjour en plus d'aujourd'hui, et le
  //  premier état décidé qui ferme la porte l'emporte. « Voll » n'en fait
  //  PAS partie, et c'est voulu : une maison pleine n'est pas une maison
  //  perdue — l'homme y a sa place, elle est comptée dans sa capacité (la
  //  phrase est quatre lignes plus bas et ne change pas).
  // ============================================================
  const tage = [tag];
  for (const d of [e.von, e.bis]) {
    if (!clean(d)) continue;
    const t = new Date(`${clean(d).slice(0, 10)}T12:00:00`);
    if (!isNaN(t)) tage.push(t);
  }
  for (const t of tage) {
    const s = unterkunftStatus(u, zuordnungen, t);
    if (["Beendet", "Nicht verfügbar"].includes(s))
      return { pruefbar: true, da: false, warum: s };
  }
  // Une maison PLEINE n'est pas une maison perdue : l'homme y a sa place, elle
  // est comptée dans la capacité. On ne juge donc que la disparition et les
  // deux états que le concept §5A appelle décidés.
  const bilanz = kapazitaetsBilanz(u, zuordnungen, tag);
  return { pruefbar: true, da: true, frei: bilanz.frei, name: clean(u.name) };
}

/**
 *  CE QUI A CHANGÉ DEPUIS QUE CETTE DÉCISION A ÉTÉ PRISE.
 *
 *  `fall` est le dossier d'aujourd'hui (celui que la Prüfung rend), ou `null`
 *  quand le plan ne porte plus ce cas.
 */
export function neubewertung({ entscheidung = null, fall = null, unterkuenfte = null,
  zuordnungen = [], anfragen = null, weeks = [], heute = "" } = {}) {
  const e = entscheidung;
  if (!aktiv(e)) return null;

  const aenderungen = [];
  const nichtVergleichbar = [];
  const sage = (art, vorher, nachher) =>
    aenderungen.push({ art, text: AENDERUNG_TEXT[art], vorher, nachher });
  const taub = (art, grund) => nichtVergleichbar.push({ art, text: AENDERUNG_TEXT[art],
    warum: UNVERGLEICHBAR_TEXT[grund] || grund });

  // ① LE CAS N'EST PLUS AU PLAN. La Schicht a été annulée, déplacée, ou son
  // chantier a changé — et un changement de chantier fait un AUTRE cas, donc
  // celui-ci n'a plus d'objet. C'est la modification la plus forte des six.
  if (!fall) {
    sage("fall_weg", `${datumDe(e.von)} → ${datumDe(e.bis) || "offen"}`, null);
  } else {
    // ② LES DATES.
    const z = zeitraumVon(fall);
    const vonAlt = clean(e.von).slice(0, 10);
    const bisAlt = clean(e.bis).slice(0, 10);
    if (z.von && (z.von !== vonAlt || (bisAlt && z.bis !== bisAlt)))
      sage("zeitraum", `${datumDe(vonAlt)} → ${datumDe(bisAlt) || "offen"}`, `${datumDe(z.von)} → ${datumDe(z.bis) || "offen"}`);

    // ③ LES HORAIRES (jour ou nuit). La décision ne les gardait pas avant
    // aujourd'hui : pour celles-là, « non comparable », et rien ne se rouvre.
    if (e.nachtSchicht == null) taub("schichtzeit", "nicht_gespeichert");
    else if (!!e.nachtSchicht !== (fall.nachtSchicht === true))
      sage("schichtzeit", e.nachtSchicht ? "Nacht" : "Tag",
        fall.nachtSchicht === true ? "Nacht" : "Tag");

    // ④ LA MOBILITÉ. Même règle : non gardée avant aujourd'hui, donc muette
    // pour les décisions d'avant. Et une mobilité NON MESURÉE aujourd'hui
    // (les covoiturages pas lus) ne se compare pas davantage : elle dirait
    // « il conduit » faute d'avoir regardé.
    const mobilNeu = fall.fgRolle && fall.fgRolle.gemessen
      ? (fall.fgRolle.nurMitfahrer ? "mitfahrer" : "fahrer") : null;
    if (!clean(e.mobilitaet)) taub("mobilitaet", "nicht_gespeichert");
    else if (!mobilNeu) taub("mobilitaet", "nicht_gelesen");
    else if (clean(e.mobilitaet) !== mobilNeu) sage("mobilitaet", clean(e.mobilitaet), mobilNeu);
  }

  // ⑤ LE LOGEMENT CHOISI N'EST PLUS DISPONIBLE.
  const uk = unterkunftNochDa({ entscheidung: e, unterkuenfte, zuordnungen, heute });
  if (uk.pruefbar && uk.da === false)
    sage("unterkunft_weg", clean(e.angebotName) || clean(e.unterkunftId), uk.warum);
  else if (!uk.pruefbar && uk.grund === "nicht_gelesen") taub("unterkunft_weg", "nicht_gelesen");

  // ⑥ LE DÉPASSEMENT — et SEULEMENT le dépassement. « Une demande conforme au
  // budget ne relance pas tout le dossier » : un Tank dans le budget ne doit
  // donc produire AUCUNE entrée ici, pas même une entrée « conforme ». Sinon
  // chaque demande rouvrirait le dossier et personne ne regarderait plus.
  const budget = tankBudgetVon(e);
  if (budget == null) taub("budget_ueber", "nicht_gespeichert");
  else if (!Array.isArray(anfragen)) taub("budget_ueber", "nicht_gelesen");
  else {
    const b = istBilanz({ entscheidung: e, anfragen, weeks: weeks || [], heute });
    const bezahlt = b && b.tankIstEuro != null ? Number(b.tankIstEuro) : null;
    // ============================================================
    //  BUGS-947, 16.10.2026 — UN ZÉRO NE VALAIT PAS « DANS LE BUDGET ».
    //
    //  `0 > budget` est faux, donc rien ne se disait — ni dépassement, ni
    //  doute. Mais une somme de zéro a deux causes bien différentes : il n'a
    //  rien demandé (tranquille, fréquent, et rien à dire), ou la période que
    //  je contrôle ne contient aucune de ses demandes alors qu'il en a sur ce
    //  chantier (une Schicht déplacée, une mission re-datée). Dans le second
    //  cas, se taire affirme un contrôle qui n'a pas eu lieu.
    //
    //  Cela entre dans `nichtVergleichbar`, pas dans `aenderungen` : la règle
    //  de la maison tient — « une demande conforme au budget ne relance pas
    //  tout le dossier » — et un doute ne doit pas rouvrir un dossier. Il doit
    //  seulement empêcher l'écran de laisser croire que c'est vérifié.
    // ============================================================
    const m = missionTank({ anfragen, weeks, maId: clean(e.mitarbeiterId),
      maName: clean(e.mitarbeiterName), baustelle: clean(e.baustelle),
      entscheidung: { ...e, wahl: "unterkunft" } });
    if (bezahlt == null) taub("budget_ueber", "nicht_gelesen");
    else if (bezahlt > budget) sage("budget_ueber", euro(budget), euro(bezahlt));
    else if (m.fensterLeer) taub("budget_ueber", "kein_tank_im_zeitraum");
  }

  return {
    // « CIBLÉE » : ce verdict ne parle que de CETTE décision.
    id: clean(e.id),
    faellig: aenderungen.length > 0,
    aenderungen,
    nichtVergleichbar,
    // « AVEC HISTORIQUE » : les prémisses du choix, telles qu'elles ont été
    // gardées. Sans elles, réévaluer voudrait dire recommencer à zéro et le
    // travail de celui qui avait décidé serait perdu.
    historie: Object.freeze({
      entschiedenAm: clean(e.entschiedenAm), entschiedenVon: clean(e.entschiedenVon),
      wahl: clean(e.wahl), von: clean(e.von).slice(0, 10), bis: clean(e.bis).slice(0, 10),
      angebotName: clean(e.angebotName), quelle: clean(e.quelle),
      kostenEuro: e.kostenEuro == null ? null : Number(e.kostenEuro),
      budgetEuro: budget, notiz: clean(e.notiz),
      prognose: e.prognose && typeof e.prognose === "object" ? e.prognose : null,
      nachtSchicht: e.nachtSchicht == null ? null : !!e.nachtSchicht,
      mobilitaet: clean(e.mobilitaet) || null,
    }),
  };
}

/** Les réévaluations dues, pour un lot de décisions et les cas d'aujourd'hui.
 *
 *  L'APPARIEMENT SE FAIT PAR LA PERSONNE ET LE CHANTIER, avec l'autorité de la
 *  maison sur les noms (`gleicherName`) : un homme écrit avec un espace en trop
 *  n'est pas un autre homme, et sa décision ne doit pas se retrouver orpheline
 *  pour une espace. */
export function neubewertungen({ entscheidungen = [], faelle = [], unterkuenfte = null,
  zuordnungen = [], anfragen = null, weeks = [], heute = "" } = {}) {
  const fallFuer = (e) => (faelle || []).find((f) => f
    && gleicherName(f.mitarbeiterName, e.mitarbeiterName)
    && gleicherName(f.baustelle, e.baustelle)) || null;
  return (entscheidungen || []).filter(aktiv)
    .map((e) => neubewertung({ entscheidung: e, fall: fallFuer(e), unterkuenfte, zuordnungen,
      anfragen, weeks, heute }))
    .filter((r) => r && r.faellig);
}

/** Les deux valeurs que la mobilité peut prendre. Une liste, une source : la
 *  porte du dépôt la cite au lieu d'en tenir une seconde. */
export const MOBILITAET = Object.freeze(["fahrer", "mitfahrer"]);
