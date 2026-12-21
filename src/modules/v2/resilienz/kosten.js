// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · kosten.js — LE COÛT APRÈS RÉSERVATION (concept 9.5 16 h 25, 9.6, R60 ; CONTRAT §0 « Coûts »).
//   Un montant n'existe que si sa source est citée : { tabelle, spalte } d'une colonne de prix DÉJÀ dans l'app
//   (ex. unterkuenfte.kosten_monat, supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:116),
//   ou « Testdaten » (prix fictifs du ch. 09 fournis en entrée des tests). Sinon : « nicht gemessen », jamais 0.
//   Deux lectures, toujours ensemble (9.6) :
//     · contre la décision initiale : plan révisé − référence ;
//     · coût ÉVITABLE à l'heure de la nouvelle décision : plan révisé − (référence + frais déjà irrécupérables).
//   Si les frais de sortie sont inconnus, le repli est « ab <référence> € + Storno nicht gemessen » et la différence
//   évitable reste « nicht gemessen ».
//  PUR : aucun import.
// ============================================================
import { euroSatz } from "../../../lib/format.js";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** { betrag, quelle } validé, ou null (= nicht gemessen). */
export function betragLesen(p) {
  if (!p || !Number.isFinite(Number(p.betrag))) return null;
  const q = p.quelle;
  if (q === "Testdaten") return { betrag: Number(p.betrag), quelle: "Testdaten" };
  if (q && typeof q === "object" && txt(q.tabelle) && txt(q.spalte)) return { betrag: Number(p.betrag), quelle: `${txt(q.tabelle)}.${txt(q.spalte)}` };
  return null;
}

/** Somme partielle explicite : { bekannt, fehlend[], vollstaendig, text }. */
export function summe(posten = []) {
  let bekannt = 0; const fehlend = [], quellen = new Set();
  for (const p of Array.isArray(posten) ? posten : []) {
    const b = betragLesen(p);
    if (b) { bekannt += b.betrag; quellen.add(b.quelle); } else fehlend.push(txt(p && p.id) || "?");
  }
  return { bekannt, fehlend, vollstaendig: fehlend.length === 0, quellen: [...quellen].sort(),
    text: fehlend.length ? `${fmt(bekannt)} bekannt, ${fehlend.length} ${fehlend.length === 1 ? "Betrag" : "Beträge"} nicht gemessen (Summe unvollständig)` : fmt(bekannt) };
}

const fmt = (n) => euroSatz(n, String(Math.round(n * 100) / 100).replace(".", ","));

/**
 * @param o.plan        posten du plan révisé (ex. P1 avec lit à 70 €)
 * @param o.referenz    posten de la référence sans le nouvel engagement (ex. P0 : 320 €)
 * @param o.storno      frais irrécupérables déjà engagés : [{ id, betrag?, quelle? }] — sans montant = nicht gemessen
 * @param o.mandat      { betrag, quelle } plafond autorisé, facultatif
 * @param o.initial     posten du plan initial (pour la hausse : 480 − 465 = 15)
 */
export function kostenNachBuchung({ plan = [], referenz = [], storno = [], mandat = null, initial = null } = {}) {
  const P = summe(plan), R = summe(referenz), S = summe(storno), I = initial ? summe(initial) : null;
  const m = betragLesen(mandat);
  const ok = P.vollstaendig && R.vollstaendig;
  const repli = R.vollstaendig && S.vollstaendig ? R.bekannt + S.bekannt : null;
  return {
    plan: P, referenz: R, storno: S,
    gegenInitialEntscheidung: ok ? P.bekannt - R.bekannt : null,                  // ex. 480 − 320 = 160
    rueckzugJetzt: repli,                                                         // ex. 320 (gratuit) ou 410 (90 € dus)
    vermeidbarJetzt: P.vollstaendig && repli != null ? P.bekannt - repli : null,  // ex. 160 ou 70
    erhoehung: I && I.vollstaendig && P.vollstaendig ? P.bekannt - I.bekannt : null,
    mandat: m ? { betrag: m.betrag, ueberschritten: P.vollstaendig ? P.bekannt > m.betrag : null, um: P.vollstaendig && P.bekannt > m.betrag ? P.bekannt - m.betrag : 0, neueFreigabeNoetig: P.vollstaendig ? P.bekannt > m.betrag : true } : null,
    text: [
      ok ? `${fmt(P.bekannt)} modellierte Mehrkosten, ${signiert(P.bekannt - R.bekannt)} gegenüber dem Plan ohne das neue Engagement.` : `Plan: ${P.text}.`,
      repli != null ? `Rückzug jetzt: ${fmt(repli)}.` : R.vollstaendig ? `Rückzug jetzt: ab ${fmt(R.bekannt)}, Storno nicht gemessen.` : "Rückzug: nicht gemessen.",
      P.vollstaendig && repli != null ? `Weitermachen kostet jetzt ${signiert(P.bekannt - repli)}.` : "Vermeidbarer Betrag nicht gemessen.",
    ],
  };
}

const signiert = (n) => `${n >= 0 ? "+" : "−"}${fmt(Math.abs(n))}`;
