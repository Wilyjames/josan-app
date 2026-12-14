// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — LA RÈGLE DE ② « ERNEUT ERINNERN / FEHLENDE ANMAHNEN » (katalog 790a060994), PURE.
//  Décisions de DOK (14.12, coordination ; ordre de la propriétaire : une seule main, pas de deuxième moteur) :
//   · ① « LN anfordern » (ba5bb34441) RETIRÉ d'ici : la bande du Zwilling (« Handeln », règle ln_fehlt,
//     src/modules/zwillingRegler/verhalten/bandHandlungLn.js, migration 20261213740500) le fait déjà, par la même porte ;
//   · le registre ln_autopilot_vorgaenge (migration 20261214150000) et la carte « LN läuft von allein » RETIRÉS ;
//   · ② GARDÉ, à accrocher à la bande comme 2e action — EN ATTENTE : la bande exige un inverse sûr (ohne_rueckweg) et
//     classe « LN erneut erinnern (Mahnung) » en clic (BAND_HANDELN_NUR_KLICK) ; une relance ne s'annule pas. Ce fichier
//     ne fait donc RIEN partir : il dit seulement QUAND une relance serait due. Aucun React, aucun réseau, aucune écriture.
// ============================================================
export const ERINNERN_TAGE = 3;
export const MAX_MAHNUNGEN = 3;
export const KATALOG_ERINNERN = "790a060994";
const TAG_MS = 86400000;
const zeit = (v) => { const t = v instanceof Date ? v.getTime() : Date.parse(v || ""); return Number.isFinite(t) ? t : null; };

/** La demande ouverte doit-elle être relancée ? → le rang de la relance (1…MAX), sinon 0. `nochOffen(a)` : lnAnfrageNochOffen. */
export function anfrageErinnerungRang(a, jetzt, nochOffen = (x) => x && x.status === "offen") {
  if (!a || !a.id || !nochOffen(a)) return 0;
  const m = Number(a.mahnungen) || 0;
  if (m >= MAX_MAHNUNGEN) return 0;
  const letzte = zeit(a.letzteMahnung) ?? zeit(a.createdAt);
  if (letzte == null || zeit(jetzt) - letzte < ERINNERN_TAGE * TAG_MS) return 0;
  return m + 1;
}
