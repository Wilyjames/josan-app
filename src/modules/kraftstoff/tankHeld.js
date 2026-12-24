// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LE HÉROS DE L'ONGLET TANK (maquette v22).
//
//  « Erst anfragen, dann tanken. » + trois compteurs : in Prüfung, Belege
//  offen, Mein Konto. Puis la carte groupée « Tankbeleg fehlt (n) », avec
//  l'étage de relance de chaque pièce (MAHN_STUFEN, 3 / 7 / 14 jours).
//  Tout est LU : les règles (belegFehlt, belegFehltSeitTagen, MAHN_STUFEN)
//  restent celles de logic.js ; rien n'est recompté ici autrement.
// ============================================================
import { belegFehlt, belegFehltSeitTagen, MAHN_STUFEN } from "./logic.js";

/** Le mot de relance d'un Beleg manquant depuis `tage` jours. */
export function mahnStufeZu(tage) {
  const n = Number.isFinite(tage) ? tage : 0;
  let stufe = null;
  for (const s of MAHN_STUFEN) if (n >= s.tage) stufe = s;
  if (!stufe) return { tage: 0, titel: "Tankbeleg fehlt", dringend: false };
  return { tage: stufe.tage, titel: stufe.titel, dringend: stufe.tage >= 7 };
}

/** Les compteurs et la liste des Belege manquants, du plus ancien au plus récent. */
export function tankUebersicht({ anfragen = [], saldo = 0, jetzt = new Date() } = {}) {
  const liste = Array.isArray(anfragen) ? anfragen : [];
  const inPruefung = liste.filter((a) => a && a.status === "eingereicht" && !a.offlineWartend).length;
  const fehlt = liste
    .filter((a) => a && belegFehlt(a, jetzt))
    .map((a) => {
      const tage = belegFehltSeitTagen(a, jetzt);
      return { anfrage: a, tage, stufe: mahnStufeZu(tage) };
    })
    .sort((x, y) => (y.tage || 0) - (x.tage || 0));
  const s = Number(saldo);
  return { inPruefung, fehlt, saldo: Number.isFinite(s) ? s : 0 };
}

/** Le titre court d'une Anfrage (Baustelle ou Besonderheit). */
export function anfrageTitel(a) {
  if (!a) return "—";
  if (a.besonderheit) return "Besonderheit" + (a.besonderheitGrund ? " · " + a.besonderheitGrund : "");
  return (a.schichtInfo && a.schichtInfo.baustelle) || "Schicht";
}

/** Le montant envoyé (transaction), sinon le montant freigegeben. */
export function anfrageBetrag(a) {
  if (!a) return null;
  if (a.transaktion && a.transaktion.betrag != null) return +a.transaktion.betrag;
  if (a.betragFreigegeben != null) return +a.betragFreigegeben;
  return null;
}

/** Mène à la pièce dans « Meine Anfragen » (le dépôt du Beleg y vit déjà). */
export function zurAnfrageScrollen(id, doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.querySelector) return false;
  const v = String(id).replace(/["\\]/g, ""), el = doc.querySelector(`[data-anker="mitarbeiter-kraftstoff-beleg"][data-id="${v}"]`) || doc.querySelector(`#tk-liste [data-a="tkDet"][data-v="${v}"]`) || doc.querySelector("#tk-liste");   // corr-g3 2 : la page palette n'a plus l'ancienne ancre → la carte de #tk-liste, sinon la liste
  if (el && el.scrollIntoView) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
  return false;
}

/** La frise d'une Anfrage (maquette v22, détail) : eingereicht → angenommen →
 *  Beleg erhalten → abgeschlossen ; « ausgezahlt » compte comme angenommen ;
 *  refusée : eingereicht → abgelehnt. `aktiv` = index de l'étape atteinte. */
export const FRISE_SCHRITTE = Object.freeze(["eingereicht", "angenommen", "Beleg erhalten", "abgeschlossen"]);
export function anfrageFrise(status) {
  if (status === "abgelehnt") return { abgelehnt: true, schritte: ["eingereicht", "abgelehnt"], aktiv: 1 };
  const i = { eingereicht: 0, angenommen: 1, ausgezahlt: 1, beleg_erhalten: 2, abgeschlossen: 3 }[status];
  return { abgelehnt: false, schritte: [...FRISE_SCHRITTE], aktiv: i == null ? 0 : i };
}
