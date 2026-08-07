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
import { clean } from "../../lib/format.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

export const ANTRAG_TIMELINE_WORT = {
  beantragt: "Eingereicht", pruefung: "In Prüfung", rueckfrage: "Rückfrage",
  genehmigt: "Genehmigt", abgelehnt: "Abgelehnt", abgezogen: "Umgesetzt",
};

/** Le chemin autorisé. « Rückfrage » revient toujours au demandeur, et
 *  seul un décideur peut accorder ou refuser. */
export const ANTRAG_UEBERGANG = {
  beantragt: ["pruefung", "genehmigt", "abgelehnt"],
  pruefung: ["rueckfrage", "genehmigt", "abgelehnt"],
  rueckfrage: ["pruefung", "abgelehnt"],   // le demandeur répond → retour en Prüfung
  genehmigt: ["abgezogen"],
  abgelehnt: ["pruefung"],                 // une décision se rouvre, elle ne s'efface pas
  abgezogen: [],
};

/** null = le pas est permis, sinon le motif du refus. */
export function antragUebergangFehler(von, nach, { darfEntscheiden = false } = {}) {
  const bekannt = Object.keys(ANTRAG_UEBERGANG);
  if (!bekannt.includes(von)) return "unbekannter Ausgangsstatus";
  if (!bekannt.includes(nach)) return "unbekannter Zielstatus";
  if (von === nach) return null;
  if (!(ANTRAG_UEBERGANG[von] || []).includes(nach))
    return `von „${ANTRAG_TIMELINE_WORT[von]}“ direkt nach „${ANTRAG_TIMELINE_WORT[nach]}“ ist nicht vorgesehen`;
  if ((nach === "genehmigt" || nach === "abgelehnt") && !darfEntscheiden)
    return "nur die zuständige Stelle entscheidet über diesen Antrag";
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
  const schritte = ["beantragt", "pruefung", "rueckfrage", "genehmigt", "abgezogen"];
  const rang = { beantragt: 0, pruefung: 1, rueckfrage: 1, genehmigt: 2, abgezogen: 3, abgelehnt: 2 };
  const jetzt = rang[status] ?? 0;
  const out = schritte
    // la Rückfrage ne s'affiche que si elle a réellement eu lieu
    .filter((s) => s !== "rueckfrage" || status === "rueckfrage" || antrag.rueckfrageAm)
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
    return `bereits im Lohn ${imMonat.monat} abgezogen (${R2(imMonat.betrag)} €)`;

  // ③ jamais la mauvaise période
  const faellig = String(a.abzugFaellig || "").slice(0, 7);
  if (faellig && m < faellig)
    return `fällig erst im Lohn ${faellig} — ein früherer Abzug nimmt Geld, das noch nicht fällig ist`;

  // ④ jamais un montant modifié en silence — et jamais plus que le RESTE
  const { soll, bereits, rest } = vorschussRest(a, schonAbgezogen);
  if (rest <= 0)
    return `nichts mehr offen — ${bereits} € von ${soll} € sind bereits abgezogen`;
  const jetzt = betragJetzt == null ? rest : R2(betragJetzt);
  if (jetzt <= 0) return "Betrag muss größer als 0 sein";
  if (jetzt !== rest && !clean(aenderungsGrund))
    return `Betrag weicht ab (${jetzt} € statt ${rest} €) — ein Grund ist Pflicht`;
  if (jetzt > rest)
    return `mehr abziehen als offen (${jetzt} € statt ${rest} €) geht nicht`;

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
    text: bereits ? `${bereits} € von ${soll} € abgezogen` : `${soll} € offen` };
}

/**
 * §7 — les Anträge qui DORMENT. « Eingereicht » depuis dix jours n'est
 * pas un statut, c'est un oubli. Le décideur doit le voir sans le
 * chercher.
 */
export function liegengebliebene(antraege = [], { heute = new Date(), abTagen = 3 } = {}) {
  const h = String(heute instanceof Date ? heute.toISOString() : heute).slice(0, 10);
  const offen = ["beantragt", "pruefung", "rueckfrage"];
  return (antraege || []).filter((a) => a && offen.includes(a.status))
    .map((a) => {
      const seit = String(a.updatedAt || a.createdAt || "").slice(0, 10);
      const tage = seit
        ? Math.round((new Date(h + "T12:00:00") - new Date(seit + "T12:00:00")) / 86400000) : 0;
      return { ...a, tage, wort: ANTRAG_TIMELINE_WORT[a.status],
        // une Rückfrage attend le DEMANDEUR : ce n'est pas au décideur
        // qu'on la reproche.
        wartetAuf: a.status === "rueckfrage" ? "Mitarbeiter" : "Entscheider",
        text: `${ANTRAG_TIMELINE_WORT[a.status]} seit ${tage} Tag(en)` };
    })
    .filter((a) => a.tage >= abTagen)
    .sort((a, b) => b.tage - a.tage);
}
