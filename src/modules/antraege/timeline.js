// ============================================================
//  ANTRÄGE — Konzept Optimierung 08.08 §7, logique PURE.
//
//  « Timeline : Eingereicht / In Prüfung / Rückfrage / Genehmigt /
//    Abgelehnt / Umgesetzt. »
//
//  Deux étapes manquaient au circuit de l'app : « In Prüfung » (quelqu'un
//  s'en occupe) et « Rückfrage » (on a besoin d'une précision du
//  demandeur). Sans elles, un Antrag reste « beantragt » pendant deux
//  semaines et personne ne sait s'il dort ou s'il avance. Elles
//  s'insèrent dans LA liste de statuts existante — pas dans une seconde.
//
//  Et le §7 pose quatre interdits sur le Vorschuss. Ce ne sont pas des
//  recommandations : chacun touche l'argent de quelqu'un.
//    · JAMAIS de déduction sans approbation
//    · JAMAIS deux fois la même
//    · JAMAIS sur la mauvaise période
//    · JAMAIS de modification silencieuse du montant
// ============================================================
import { clean, euro } from "../../lib/format.js";
// n°69 : une SEULE définition de « ce qui attend encore un geste ».
// 05.09.2026 — et l'autorité du TEMPS DE LA MAISON pour ce module : le jour
// et l'heure de Berlin se lisent là où `abzugFaelligkeit` les lit déjà
// (logic.js), jamais dans une seconde lecture recopiée ici.
import { antragOffen, berlinTag, berlinUhr, schichtBenannt } from "./logic.js"; import { STATUS_WORT_ANTRAG } from "../gemeinsam/statusWort.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

export const ANTRAG_TIMELINE_WORT = {   // T27 (M2 13:00Z) : les mots viennent de LA table statusWort ; ni clé ni mot ne change
  beantragt: STATUS_WORT_ANTRAG.beantragt, kollege: STATUS_WORT_ANTRAG.kollege, pruefung: STATUS_WORT_ANTRAG.pruefung,
  rueckfrage: STATUS_WORT_ANTRAG.rueckfrage, genehmigt: STATUS_WORT_ANTRAG.genehmigt, abgelehnt: STATUS_WORT_ANTRAG.abgelehnt,
  abgezogen: STATUS_WORT_ANTRAG.abgezogen, umgesetzt: STATUS_WORT_ANTRAG.umgesetzt,
  // 03.09.2026 — le mot de la fin non décidée (voir ANTRAG_STATUS, logic.js).
  entfallen: STATUS_WORT_ANTRAG.entfallen,
};

/** Le chemin autorisé. « Rückfrage » revient toujours au demandeur, et
 *  seul un décideur peut accorder ou refuser.
 *
 *  11.08 — LE SCHICHTTAUSCH GAGNE SES DEUX ÉTAPES MANQUANTES.
 *
 *  Proprietaire : « lorsque c'est accepté, est-ce que ça se change automatiquement
 *  dans le tableau ? ou ça émet le Vorschlag et l'Einsatzleiter bestätigt ? »
 *  La réponse mesurée était : **ni l'un ni l'autre**. L'accord changeait un
 *  statut, prévenait le demandeur, et s'arrêtait là — le plan devait être
 *  corrigé de mémoire. Rien ne le rappelait à personne.
 *
 *  Deux étapes s'insèrent dans LA liste existante, jamais dans une seconde :
 *
 *    `kollege`   — on n'échange pas la Schicht de quelqu'un sans son accord.
 *                  Le collègue nommé répond AVANT que l'Einsatzleitung
 *                  tranche. C'est le sens de « les deux confirmations »
 *                  qu'écrit S-016.
 *    `umgesetzt` — l'accord produit un VORSCHLAG ; c'est le clic de
 *                  confirmation qui écrit le plan. Rien ne bouge dans le dos
 *                  de l'Einsatzleitung, et l'échange reste tracé de bout en
 *                  bout.
 *
 *  `abgezogen` reste le terminus du Vorschuss (la coupe au salaire) :
 *  deux fins différentes pour deux objets différents, chacune nommée. */
//
//  03.09.2026 — `entfallen`, LA SORTIE QUE PERSONNE NE DÉCIDE.
//
//  Elle est atteignable depuis TOUT état encore ouvert, parce que le fait qui
//  la produit (la Schicht annulée, la case déjà échangée, le Mitarbeiter
//  parti) ne demande la permission de personne. Elle n'a AUCUNE sortie : une
//  Schicht qui n'a plus lieu ne se rétablit pas dans le dos du demandeur — il
//  redépose, et le circuit recommence proprement, avec sa trace.
export const ANTRAG_UEBERGANG = {
  beantragt: ["kollege", "pruefung", "genehmigt", "abgelehnt", "entfallen"],
  kollege: ["beantragt", "pruefung", "genehmigt", "abgelehnt", "entfallen"],
  pruefung: ["kollege", "rueckfrage", "genehmigt", "abgelehnt", "entfallen"],
  // le demandeur répond → retour en Prüfung
  rueckfrage: ["pruefung", "abgelehnt", "entfallen"],
  genehmigt: ["abgezogen", "umgesetzt", "entfallen"],
  abgelehnt: ["pruefung"],                 // une décision se rouvre, elle ne s'efface pas
  abgezogen: [],
  umgesetzt: [],
  entfallen: [],
};

/** null = le pas est permis, sinon le motif du refus. */
export function antragUebergangFehler(von, nach, { darfEntscheiden = false } = {}) {
  const bekannt = Object.keys(ANTRAG_UEBERGANG);
  if (!bekannt.includes(von)) return "unbekannter Ausgangsstatus";
  if (!bekannt.includes(nach)) return "unbekannter Zielstatus";
  // « Une seconde décision efface la première, et sans droit de décider » —
  // 02.09.2026, agents (R18/A6). `if (von === nach) return null;` rendait le
  // pas permis AVANT le contrôle de droit : un statut re-posé sur lui-même
  // traversait toute la garde. Mesuré : sur un Antrag déjà genehmigt, un
  // appelant qui se déclare EXPLICITEMENT sans droit (darfEntscheiden:false)
  // passait, et le magasin réécrivait bearbeitetVon, la notiz, la trace et
  // renvoyait une seconde notification. Le droit d'accorder ou de refuser se
  // demande donc EN PREMIER — re-signer une décision est encore décider.
  const entscheidung = nach === "genehmigt" || nach === "abgelehnt";
  const ohneRecht = "nur die zuständige Stelle entscheidet über diesen Antrag";
  if (von === nach) return entscheidung && !darfEntscheiden ? ohneRecht : null;
  if (!(ANTRAG_UEBERGANG[von] || []).includes(nach))
    return `von „${ANTRAG_TIMELINE_WORT[von]}“ direkt nach „${ANTRAG_TIMELINE_WORT[nach]}“ ist nicht vorgesehen`;
  if (entscheidung && !darfEntscheiden) return ohneRecht;
  return null;
}

/** 11.08 — ON N'ÉCHANGE PAS LA SCHICHT DE QUELQU'UN SANS SON ACCORD.
 *
 *  Quand un Tausch nomme un collègue (`zielMitarbeiterId`), l'Einsatzleitung
 *  ne peut pas accorder tant que celui-ci n'a pas dit oui. Un « — egal — »
 *  ne vise personne : il n'y a alors personne à consulter, et la règle ne
 *  s'applique pas.
 *
 *  La règle vit ICI, pas dans l'écran : le bouton peut se cacher, le magasin
 *  doit refuser. C'est la leçon de S050. */
export function tauschKollegeFehler(antrag, nach) {
  const a = antrag || {};
  if (a.typ !== "tausch" || nach !== "genehmigt") return null;
  if (!a.zielMitarbeiterId) return null;
  if (a.kollegeAntwort === "ja") return null;
  return a.kollegeAntwort === "nein"
    ? "Der Kollege hat den Tausch abgelehnt — er kann nicht genehmigt werden"
    : "Der Kollege hat noch nicht zugestimmt — ohne seine Zusage kein Tausch";
}

/** 11.08 — LE VORSCHLAG, ET CE QUI LUI MANQUE POUR ÊTRE APPLICABLE.
 *
 *  Un échange ne s'écrit dans le plan que si l'on sait QUELLE case toucher.
 *  Le champ `schichtRef` existait dans le modèle depuis toujours — mais le
 *  formulaire ne le remplissait jamais, et un accord ne pouvait donc rien
 *  produire d'exécutable. On le dit au lieu de laisser un bouton mort. */
export function tauschUmsetzbarFehler(antrag) {
  const a = antrag || {};
  if (a.typ !== "tausch") return "nur ein Schichttausch wird im Plan getauscht";
  // 03.09.2026 — une demande TOMBÉE ne se réveille pas par un second clic sur
  // « im Plan eintragen ». Sans ce mot, elle recevait « erst genehmigen, dann
  // im Plan tauschen » : un motif qui invite à un geste impossible (rien ne
  // ramène `entfallen` vers `genehmigt`) au lieu de dire ce qui s'est passé.
  if (a.status === "entfallen")
    return "Dieser Antrag ist entfallen — er lässt sich nicht mehr eintragen";
  if (a.status !== "genehmigt") return "erst genehmigen, dann im Plan tauschen";
  // 06.09.2026 · décision 37 — la forme de la case visée se lit à UNE seule
  // adresse (`schichtBenannt`, logic.js) : depuis que le dépôt exige la même
  // chose, deux copies de la condition finiraient par ne plus dire pareil.
  if (!schichtBenannt(a.schichtRef))
    return "Ohne benannte Schicht lässt sich der Tausch nicht eintragen";
  if (!a.zielMitarbeiterId) return "Ohne benannten Kollegen lässt sich der Tausch nicht eintragen";
  return null;
}

/**
 * §7 — LA TIMELINE VISIBLE. Chaque étape porte son état : faite, en
 * cours, à venir, ou écartée. Le demandeur doit pouvoir voir OÙ en est sa
 * demande sans appeler quelqu'un.
 */
export function antragTimeline(antrag = {}) {
  const status = clean(antrag.status) || "beantragt";
  const abgelehnt = status === "abgelehnt";
  // A5 (audit komm, repris par M1.ba-09 11.11) : « entfallen » finit la demande comme un refus — sans lui, toutes les
  // étapes sortaient « offen » et la carte montrait une demande en attente.
  const entfallen = status === "entfallen", beendet = abgelehnt || entfallen;
  // 11.08 : le Tausch et le Vorschuss ne finissent pas au même endroit —
  // l'un est écrit dans le PLAN, l'autre coupé du SALAIRE. Chaque timeline
  // ne montre que les étapes qui la concernent, sinon le demandeur attend
  // une « Umsetzung » qui ne viendra jamais pour lui.
  const istTausch = clean(antrag.typ) === "tausch";
  const schritte = istTausch
    ? ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt", "umgesetzt"]
    : ["beantragt", "pruefung", "rueckfrage", "genehmigt", "abgezogen"];
  const rang = { beantragt: 0, kollege: 1, pruefung: 1, rueckfrage: 1,
    genehmigt: 2, abgezogen: 3, umgesetzt: 3, abgelehnt: 2, entfallen: 2 };
  const jetzt = rang[status] ?? 0;
  const out = schritte
    // la Rückfrage ne s'affiche que si elle a réellement eu lieu
    .filter((s) => s !== "rueckfrage" || status === "rueckfrage" || antrag.rueckfrageAm)
    // …et l'étape du collègue seulement si un collègue est nommé : un
    // « — egal — » ne vise personne, il n'y a personne à attendre.
    .filter((s) => s !== "kollege" || !!antrag.zielMitarbeiterId)
    .map((s) => ({ schritt: s, wort: ANTRAG_TIMELINE_WORT[s],
      zustand: s === status ? "aktuell"
        : (rang[s] ?? 9) < jetzt ? "erledigt"
          : beendet ? "entfaellt" : "offen" }));
  if (beendet)
    out.splice(out.findIndex((x) => x.schritt === "genehmigt"), 0,
      { schritt: status, wort: ANTRAG_TIMELINE_WORT[status], zustand: "aktuell" });
  return out;
}

// ============================================================
//  §7 — LES QUATRE INTERDITS DU VORSCHUSS
// ============================================================
/**
 * Rend null si la déduction est recevable, sinon le motif du refus.
 *  antrag        : { id, typ, status, betrag, abzugFaellig }
 *  monat         : "AAAA-MM" — le mois de paie qu'on est en train de clore
 *  schonAbgezogen: [{ antragId, monat, betrag }] — l'historique des coupes
 *  betragJetzt   : le montant qu'on s'apprête à couper (défaut = celui de
 *                  l'Antrag) — un écart doit être justifié, pas subi
 */
export function vorschussAbzugFehler({ antrag, monat, schonAbgezogen = [],
  betragJetzt = null, aenderungsGrund = "" } = {}) {
  const a = antrag || {};
  if (a.typ !== "vorschuss") return "kein Vorschuss";

  // PR-lohn-c-01 (décision M1 13:10Z) : déjà coupé — le second Lohnbüro (écran
  // périmé) apprend que c'est FAIT, pas un refus de droit (« nicht genehmigt »).
  if (a.status === "abgezogen")
    return `bereits im Lohn ${a.abzugMonat || "?"} abgezogen (${euro(R2(+a.abzugBetrag || +a.betrag || 0))})`;
  // ① jamais sans approbation
  if (a.status !== "genehmigt")
    return `nicht genehmigt (${ANTRAG_TIMELINE_WORT[a.status] || a.status}) — ohne Genehmigung wird nichts abgezogen`;

  const m = String(monat || "").slice(0, 7);
  if (!m) return "Lohnmonat fehlt";

  // ② jamais deux fois LE MÊME MOIS.
  //    « Deux fois » ne veut pas dire « jamais qu'une fois » : un Vorschuss
  //    coupé en plusieurs mensualités reste UN engagement, et la première
  //    tranche ne doit pas effacer le reste. Ce qui est interdit, c'est de
  //    reprendre le même mois — et de prendre plus que ce qui est dû (④).
  const imMonat = (schonAbgezogen || [])
    .find((x) => x && x.antragId === a.id && String(x.monat || "").slice(0, 7) === m);
  if (imMonat)
    return `bereits im Lohn ${imMonat.monat} abgezogen (${euro(R2(imMonat.betrag))})`;

  // ③ jamais la mauvaise période
  const faellig = String(a.abzugFaellig || "").slice(0, 7);
  if (faellig && m < faellig)
    return `fällig erst im Lohn ${faellig} — ein früherer Abzug nimmt Geld, das noch nicht fällig ist`;

  // ④ jamais un montant modifié en silence — et jamais plus que le RESTE
  const { soll, bereits, rest } = vorschussRest(a, schonAbgezogen);
  if (rest <= 0)
    return `nichts mehr offen — ${euro(bereits)} von ${euro(soll)} sind bereits abgezogen`;
  const jetzt = betragJetzt == null ? rest : R2(betragJetzt);
  if (jetzt <= 0) return "Betrag muss größer als 0 sein";
  if (jetzt !== rest && !clean(aenderungsGrund))
    return `Betrag weicht ab (${euro(jetzt)} statt ${euro(rest)}) — ein Grund ist Pflicht`;
  if (jetzt > rest)
    return `mehr abziehen als offen (${euro(jetzt)} statt ${euro(rest)}) geht nicht`;

  return null;
}

/**
 * §7 — ce qu'il reste à couper pour un Vorschuss partiellement remboursé.
 * Un Vorschuss coupé en plusieurs fois reste un seul engagement : le
 * total ne doit jamais dépasser ce qui a été accordé.
 */
export function vorschussRest(antrag, schonAbgezogen = []) {
  const soll = R2((antrag || {}).betrag);
  const bereits = R2((schonAbgezogen || [])
    .filter((x) => x && x.antragId === (antrag || {}).id)
    .reduce((s, x) => s + (+x.betrag || 0), 0));
  return { soll, bereits, rest: R2(Math.max(0, soll - bereits)),
    vollstaendig: bereits >= soll,
    text: bereits ? `${euro(bereits)} von ${euro(soll)} abgezogen` : `${euro(soll)} offen` };
}

// ------------------------------------------------------------
//  05.09.2026 · S10 — « UN SEUL ANTRAG DOIT EXISTER ».
//
//  Mesuré à l'écran (Hasan Yilmaz, 300,00 € « Miete », 19:40 puis 19:41) :
//  l'écran a tourné, l'homme a recliqué, et la gestion a reçu DEUX demandes
//  identiques — `Lohn > Abzüge > VORSCHÜSSE` en portait deux lignes
//  `300,00 · WARTET AUF ENTSCHEIDUNG` là où le portail de l'homme n'en
//  montrait qu'une. C'est mot pour mot la signature d'échec du scénario
//  (« deux Anträge »), et l'argent en jeu est double : deux accords, deux
//  coupes possibles, 600,00 € pour une seule dette de loyer.
//
//  La maison avait DÉJÀ tranché ce cas (R18/A6, 02.09 : « la double
//  soumission : UNE demande ») — mais sa garde ne savait reconnaître le
//  rejeu que par l'`id` fourni par l'appelant, et l'écran du Mitarbeiter
//  n'en fournissait aucun. La règle existait sans jamais s'appliquer.
//
//  LA RÈGLE, ICI : deux Vorschüsse du MÊME homme, du MÊME montant, du MÊME
//  motif, tous deux ENCORE À DÉCIDER (`beantragt` — personne n'a rien
//  accordé) et déposés à quelques minutes l'un de l'autre ne sont pas deux
//  besoins : c'est un besoin cliqué deux fois.
//
//  Trois bornes, et chacune protège une demande légitime :
//   · le statut — dès que la première est accordée ou refusée, une seconde
//     demande est un nouveau besoin et passe ;
//   · le motif ET le montant — 300 « Miete » puis 300 « Reifen » passent ;
//   · le temps — la fenêtre est LA JOURNÉE (décision 9 du 05.09 : « un par
//     jour »), pas la vie du mois : le lendemain, un besoin identique passe.
//     Le rejeu tardif d'un même brouillon (file hors-ligne) est couvert
//     autrement, par l'`id` que l'écran porte désormais.
// ------------------------------------------------------------
/** La fenêtre du geste répété.
 *
 *  05.09.2026 — DÉCISION 9 DE PROPRIETAIRE (ENTSCHEIDUNGEN-26-2026-09-05.md,
 *  « Fenêtre anti-doublon des Vorschüsse (S10) : UN PAR JOUR »). La borne
 *  posée par défaut le 05.09 valait dix minutes — le double clic et le retry
 *  réseau, rien de plus — et le correcteur de S10 l'avait rendue à Proprietaire
 *  comme une règle d'ARGENT qu'il n'avait pas écrite (10.fix.json, offen ②).
 *  Il a tranché : la même demande (même homme, même montant, même motif,
 *  encore à décider) déposée DANS LA MÊME JOURNÉE est le même besoin.
 *
 *  Ce qui ne change pas : les trois autres bornes. Dès que la première est
 *  accordée ou refusée, un second besoin passe le jour même ; un autre
 *  montant ou un autre motif passe ; un `id` explicite l'emporte toujours
 *  sur la ressemblance. C'est la FENÊTRE seule qui s'ouvre de dix minutes
 *  à vingt-quatre heures. */
export const VORSCHUSS_WIEDERHOLUNG_MS = 24 * 60 * 60 * 1000;

/** Le Vorschuss déjà déposé que `neu` répète, ou `null`.
 *  Fonction pure : `antraege` est la liste du magasin, `jetzt` l'ISO du
 *  dépôt en cours. Ne juge QUE le Vorschuss — un Tausch a sa propre règle
 *  (une Schicht ne porte qu'un échange en cours). */
export function wiederholterVorschuss(antraege, neu, jetzt = new Date().toISOString()) {
  if (!neu || neu.typ !== "vorschuss") return null;
  const maId = clean(neu.mitarbeiterId);
  if (!maId) return null;                       // sans homme nommé, on ne rapproche rien
  const betrag = R2(neu.betrag);
  const grund = clean(neu.grund).toLowerCase();
  const t = Date.parse(jetzt);
  return (antraege || []).find((x) => {
    if (!x || x.geloescht || x.typ !== "vorschuss") return false;
    if (x.status !== "beantragt") return false;
    if (clean(x.mitarbeiterId) !== maId) return false;
    if (R2(x.betrag) !== betrag) return false;
    if (clean(x.grund).toLowerCase() !== grund) return false;
    const alt = Date.parse(x.createdAt || "");
    // Une date illisible ne prouve pas la répétition : le doute ne refuse
    // jamais (n°245) — la demande passe.
    if (!Number.isFinite(alt) || !Number.isFinite(t)) return false;
    return t - alt >= 0 && t - alt <= VORSCHUSS_WIEDERHOLUNG_MS;
  }) || null;
}

// ------------------------------------------------------------
//  05.09.2026 — DÉCISION 9, SA PORTÉE RÉELLE : « UN PAR JOUR », À LA PORTE.
//
//  CE QUE LE BILAN DES 100 A MESURÉ (SZENARIEN-100-BILANZ-FINAL, § 5, point
//  6) : la fenêtre ci-dessus ne juge QUE les appelants sans identifiant. Or
//  l'écran du Mitarbeiter en porte un depuis S10 — le brouillon nomme le
//  sien, et il en forge un NEUF après chaque envoi réussi. Depuis cet
//  écran-là, un second Vorschuss déposé deux heures plus tard passait donc
//  encore. La constante disait vingt-quatre heures ; la maison, elle, ne les
//  appliquait à personne. Une règle d'argent qui ne juge pas l'écran par
//  lequel l'argent est demandé n'est pas une règle.
//
//  LA RÈGLE, DÉSORMAIS : « un par jour » se compte par HOMME et par JOUR
//  CIVIL DE BERLIN, quel que soit l'appelant et quel que soit le montant.
//  Tant qu'un Vorschuss du jour attend encore une décision, le second est
//  REFUSÉ — et le refus NOMME le premier (son montant, son heure) et dit
//  quoi faire à la place : le MODIFIER. C'est la seule réponse honnête,
//  parce que « je me suis trompé de montant » est justement le cas d'usage
//  qu'un refus muet transformerait en deux dettes.
//
//  CE QU'ELLE NE PREND PAS — chaque borne protège une demande légitime :
//   · un Vorschuss DÉCIDÉ (`genehmigt`, `abgelehnt`, `abgezogen`) ou tombé
//     (`entfallen`) ne bloque rien : le besoin peut renaître le jour même.
//     C'est aussi pourquoi `antragOffen` ne peut pas servir ici — il compte
//     `genehmigt` comme ouvert (il attend la COUPE, plus la décision) ;
//   · le lendemain à Berlin, tout repart : « un par jour », pas « un par
//     mois » — et le jour est celui de l'entreprise, pas celui de Greenwich
//     (même autorité que l'échéance du 15, logic.js) ;
//   · le rejeu du même brouillon (`id`) est jugé AVANT elle : un double clic
//     n'est pas un second besoin, il doit rendre la demande déjà déposée et
//     surtout pas un refus ;
//   · le doute ne refuse jamais (n°245) : sans homme nommé, sans jour
//     lisible, on ne rapproche rien.
// ------------------------------------------------------------
/** Les statuts d'un Vorschuss que PERSONNE n'a encore tranché.
 *  `pruefung` en est : « quelqu'un le regarde » n'est pas « quelqu'un a
 *  décidé », et deux demandes en examen le même jour sont exactement le
 *  doublon que la décision 9 refuse. */
export const VORSCHUSS_UNENTSCHIEDEN = ["beantragt", "pruefung", "rueckfrage"];

/** Le Vorschuss du MÊME homme, du MÊME jour de Berlin, encore à décider —
 *  ou `null`. Fonction pure : `antraege` est la liste du magasin, `jetzt`
 *  l'ISO du dépôt en cours. Ne juge QUE le Vorschuss : un Tausch a sa
 *  propre règle (une Schicht ne porte qu'un échange en cours). */
export function offenerVorschussAmTag(antraege, neu, jetzt = new Date().toISOString()) {
  if (!neu || neu.typ !== "vorschuss") return null;
  const maId = clean(neu.mitarbeiterId);
  if (!maId) return null;                       // sans homme nommé, on ne rapproche rien
  const tag = berlinTag(jetzt);
  if (!tag) return null;                        // sans jour lisible, la demande passe
  return (antraege || []).find((x) => {
    if (!x || x.geloescht || x.typ !== "vorschuss") return false;
    // Le dépôt en cours ne se bloque jamais lui-même : l'appelant peut très
    // bien passer une liste qui le contient déjà (rejeu par `id`).
    if (neu.id && x.id === neu.id) return false;
    if (!VORSCHUSS_UNENTSCHIEDEN.includes(String(x.status || ""))) return false;
    if (clean(x.mitarbeiterId) !== maId) return false;
    // Une date illisible rend `null`, jamais le jour du jour : elle ne prouve
    // rien, donc elle ne refuse rien (n°245).
    return berlinTag(x.createdAt) === tag;
  }) || null;
}

/** Le mot fixe du refus, rendu par `tt()` chez le lecteur. Ce qui NOMME le
 *  premier Vorschuss (montant, heure) se pose à côté par
 *  `vorschussHeuteSchonText` : un gabarit ne se traduit pas. */
export const VORSCHUSS_HEUTE_SCHON =
  "Heute läuft schon ein Vorschuss-Antrag — warte auf die Entscheidung oder schreib der Lohnbuchhaltung";

/** Le refus complet : le mot fixe, puis le premier Vorschuss nommé entre
 *  parenthèses — son montant et son heure de Berlin. La parenthèse survit à
 *  la traduction (`tt`, i18n.js : « TITEL (3) » traduit le titre et garde
 *  l'ajout), et sans elle le Mitarbeiter ne saurait pas QUOI modifier. */
export function vorschussHeuteSchonText(alt) {
  const teile = [];
  if (alt && alt.betrag != null && Number.isFinite(+alt.betrag)) teile.push(euro(alt.betrag));
  const uhr = berlinUhr(alt && alt.createdAt);
  if (uhr) teile.push(`um ${uhr} Uhr`);
  return teile.length ? `${VORSCHUSS_HEUTE_SCHON} (${teile.join(" ")})` : VORSCHUSS_HEUTE_SCHON;
}

/**
 * 11.08 — ON NE COUPE PAS PLUS QUE LE MOIS NE PORTE.
 *
 * Mesuré à l'écran : 450,12 € retenus sur un mois qui produit 333,28 €, et un
 * versement de **−116,84 €**. Arithmétiquement juste, pratiquement impossible.
 *
 * Décision de Proprietaire : *« refuse la coupe qui dépasse … reporte le reste au
 * mois suivant. »* On ne renonce donc à rien — on étale. Le Mitarbeiter doit
 * toujours la somme entière ; simplement, aucun mois ne le met à découvert.
 *
 * `verfuegbar` = ce que CE mois de paie peut encore supporter (son Brutto
 * moins ce qui y est déjà retenu). `null` = l'appelant ne sait pas : on ne
 * plafonne alors rien, car *une ignorance n'est pas une limite* — bloquer sur
 * un chiffre qu'on n'a pas empêcherait de couper là où c'était possible.
 *
 * @returns {{betrag:number, uebertrag:number, gekappt:boolean, grund:string|null}}
 */
export function abzugKappung({ rest = 0, verfuegbar = null } = {}) {
  const soll = R2(Math.max(0, +rest || 0));
  if (verfuegbar == null || !Number.isFinite(+verfuegbar))
    return { betrag: soll, uebertrag: 0, gekappt: false, grund: null };
  const platz = R2(Math.max(0, +verfuegbar));
  if (platz >= soll) return { betrag: soll, uebertrag: 0, gekappt: false, grund: null };
  const betrag = platz;
  const uebertrag = R2(soll - platz);
  return { betrag, uebertrag, gekappt: true,
    grund: platz <= 0
      // Rien à prendre ce mois-ci : la coupe est refusée en entier, la dette
      // reste due. Un « 0 € abgezogen » écrit dans le magasin ferait croire à
      // un remboursement qui n'a pas eu lieu.
      ? `Lohn dieses Monats reicht nicht — ${euro(uebertrag)} auf den nächsten Monat verschoben`
      : `Nur ${euro(betrag)} möglich — ${euro(uebertrag)} auf den nächsten Monat verschoben` };
}

/**
 * §7 — les Anträge qui DORMENT. « Eingereicht » depuis dix jours n'est
 * pas un statut, c'est un oubli. Le décideur doit le voir sans le
 * chercher.
 */
export function liegengebliebene(antraege = [], { heute = new Date(), abTagen = 3 } = {}) {
  const h = c3oxPaieTag(heute);   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `heute` (Date ou instant ; un jour seul reste ce jour) (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
  // n°69 : cette liste aussi vivait en dur, et oubliait les mêmes états. Un
  // Tausch `genehmigt` laissé dix jours ne pouvait PAS dormir — alors que
  // c'est le cas le plus coûteux : la date de la Schicht passe pendant ce
  // temps, et le plan ne l'a jamais su.
  return (antraege || []).filter((a) => a && antragOffen(a.status))
    .map((a) => {
      const seit = c3oxPaieTag(a.updatedAt || a.createdAt);   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN du dernier geste, un instant (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
      const tage = seit
        ? Math.round((new Date(h + "T12:00:00") - new Date(seit + "T12:00:00")) / 86400000) : 0;
      return { ...a, tage, wort: ANTRAG_TIMELINE_WORT[a.status],
        // une Rückfrage attend le DEMANDEUR : ce n'est pas au décideur
        // qu'on la reproche.
        // n°69 : et maintenant que `kollege` et `genehmigt` peuvent dormir, il
        // faut nommer QUI — sinon on reproche à l'Entscheider ce qui attend
        // ailleurs, et la relance part au mauvais endroit.
        wartetAuf: a.status === "rueckfrage" ? "Mitarbeiter"
          : a.status === "kollege" ? "Kollege"
            : a.status === "genehmigt" ? (a.typ === "tausch" ? "Einsatzleitung" : "Lohn")
              : "Entscheider",
        text: `${ANTRAG_TIMELINE_WORT[a.status]} seit ${tage} Tag(en)` };
    })
    .filter((a) => a.tage >= abTagen)
    .sort((a, b) => b.tage - a.tage);
}
// M9 c3ox-paie (30.11) : le JOUR DE BERLIN d'un instant (`heute` l.450 et `updatedAt`/`createdAt` l.457, jugés par le `berlinTag` du module, logic.js l.152), modèle `instantTag` (kraftstoff/belegStellvertretend.js). Une Date → son jour de Berlin ; un jour seul (« 2026-11-20 ») reste ce jour ; un instant SANS fuseau se lit en UTC (on ajoute « Z ») ; un instant que le moteur ne sait pas lire garde ses dix premiers caractères (la lecture d'hier) ; un illisible : "".
function c3oxPaieTag(x) { if (x instanceof Date) return Number.isNaN(x.getTime()) ? "" : (berlinTag(x) || ""); const s = String(x == null ? "" : x).trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}.*)$/.exec(s); if (!m) return ""; const iso = m[1] + "T" + m[2]; return berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(iso) ? iso : iso + "Z") || m[1]; }
