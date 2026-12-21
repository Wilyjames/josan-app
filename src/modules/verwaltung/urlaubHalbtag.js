// ============================================================
//  11.11.2026 · FIX CONGÉS ② (verwaltung:urlaub_saisie_fest) — LA DEMI-JOURNÉE
//  AU REGISTRE DU COMPTE. Module PUR (aucun import) : logic.js le lit sans
//  dépendre de la carte des interrupteurs. Une entrée `halb: true` n'existe
//  que si l'interrupteur était EIN à la réservation ; sans elle, rien ne
//  change. Voir urlaubSaisieFest.js.
// ============================================================

/** L'identifiant au registre `gebuchteAntraege` d'une demi-journée du
 *  Büro-Kalender : stable, donc la réservation est idempotente et le storno
 *  la retrouve. */
export const halbtagAntragId = (maId, datum) => `buero-halb:${maId}:${String(datum || "").slice(0, 10)}`;

/** ② Les jours qu'une entrée « halb » est SEULE à compter (une entrée
 *  entière qui compte le même jour l'emporte). `wirksam` = la lecture des
 *  jours d'une entrée (`wirksameUrlaubstage` de logic.js, passée en argument :
 *  ce module ne dépend pas de logic.js). Sans entrée « halb » : ensemble vide —
 *  aucune donnée de la prod n'en porte. */
export function halbeUrlaubstage(konto, wirksam) {
  const eintraege = Object.values((konto && konto.gebuchteAntraege) || {});
  if (!eintraege.some((e) => e && e.halb)) return new Set();
  const ganz = new Set();
  for (const e of eintraege) if (e && !e.halb) for (const t of wirksam(e)) ganz.add(t);
  const out = new Set();
  for (const e of eintraege) if (e && e.halb) for (const t of wirksam(e)) if (!ganz.has(t)) out.add(t);
  return out;
}
