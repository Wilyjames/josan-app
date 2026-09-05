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
import { antragOffen } from "./logic.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

export const ANTRAG_TIMELINE_WORT = {
  beantragt: "Eingereicht", kollege: "Wartet auf Kollegen", pruefung: "In Prüfung",
  rueckfrage: "Rückfrage", genehmigt: "Genehmigt", abgelehnt: "Abgelehnt",
  abgezogen: "Umgesetzt", umgesetzt: "Im Plan getauscht",
  // 03.09.2026 — le mot de la fin non décidée (voir ANTRAG_STATUS, logic.js).
  entfallen: "Entfallen",
};

/** Le chemin autorisé. « Rückfrage » revient toujours au demandeur, et
 *  seul un décideur peut accorder ou refuser.
 *
 *  11.08 — LE SCHICHTTAUSCH GAGNE SES DEUX ÉTAPES MANQUANTES.
 *
 *  Wilfrid : « lorsque c'est accepté, est-ce que ça se change automatiquement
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
  const r = a.schichtRef;
  if (!r || !r.weekTag || r.block == null || r.tag == null)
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
  // 11.08 : le Tausch et le Vorschuss ne finissent pas au même endroit —
  // l'un est écrit dans le PLAN, l'autre coupé du SALAIRE. Chaque timeline
  // ne montre que les étapes qui la concernent, sinon le demandeur attend
  // une « Umsetzung » qui ne viendra jamais pour lui.
  const istTausch = clean(antrag.typ) === "tausch";
  const schritte = istTausch
    ? ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt", "umgesetzt"]
    : ["beantragt", "pruefung", "rueckfrage", "genehmigt", "abgezogen"];
  const rang = { beantragt: 0, kollege: 1, pruefung: 1, rueckfrage: 1,
    genehmigt: 2, abgezogen: 3, umgesetzt: 3, abgelehnt: 2 };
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
          : abgelehnt ? "entfaellt" : "offen" }));
  if (abgelehnt)
    out.splice(out.findIndex((x) => x.schritt === "genehmigt"), 0,
      { schritt: "abgelehnt", wort: ANTRAG_TIMELINE_WORT.abgelehnt, zustand: "aktuell" });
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
 *  05.09.2026 — DÉCISION 9 DE WILFRID (ENTSCHEIDUNGEN-26-2026-09-05.md,
 *  « Fenêtre anti-doublon des Vorschüsse (S10) : UN PAR JOUR »). La borne
 *  posée par défaut le 05.09 valait dix minutes — le double clic et le retry
 *  réseau, rien de plus — et le correcteur de S10 l'avait rendue à Wilfrid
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

/**
 * 11.08 — ON NE COUPE PAS PLUS QUE LE MOIS NE PORTE.
 *
 * Mesuré à l'écran : 450,12 € retenus sur un mois qui produit 333,28 €, et un
 * versement de **−116,84 €**. Arithmétiquement juste, pratiquement impossible.
 *
 * Décision de Wilfrid : *« refuse la coupe qui dépasse … reporte le reste au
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
  const h = String(heute instanceof Date ? heute.toISOString() : heute).slice(0, 10);
  // n°69 : cette liste aussi vivait en dur, et oubliait les mêmes états. Un
  // Tausch `genehmigt` laissé dix jours ne pouvait PAS dormir — alors que
  // c'est le cas le plus coûteux : la date de la Schicht passe pendant ce
  // temps, et le plan ne l'a jamais su.
  return (antraege || []).filter((a) => a && antragOffen(a.status))
    .map((a) => {
      const seit = String(a.updatedAt || a.createdAt || "").slice(0, 10);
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
