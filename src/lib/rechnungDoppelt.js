// ============================================================
//  11.11.2026 · LOT G 3 (annexe) — LA MÊME FACTURE MANUELLE SAISIE DEUX FOIS.
//
//  La facture saisie à la main sur un chantier (`state:finanzen.rechnungen`,
//  legacy/App.jsx `BstManuell`) porte le numéro TAPÉ par la personne (celui de
//  la vraie facture) et un `id` aléatoire : ce n'est pas un numéro compté, une
//  séquence serveur ne s'y applique pas. Le doublon vient d'ailleurs : la même
//  facture tapée deux fois (deux appareils, ou un second clic) — deux lignes,
//  et le montant compte deux fois dans Kosten & Erlöse.
//
//  Fonction PURE, prête à brancher (App.jsx est réservé à un autre lot) :
//  rend la ligne déjà saisie qui EST cette facture, ou null.
//   · avec numéro : même numéro (casse et espaces ignorés) ET même chantier
//     (nom normalisé) ou même A-Nummer ;
//   · sans numéro : même chantier, même montant, même période, saisie le même
//     jour — le second clic. Un autre jour, c'est une autre facture.
//  BRANCHEMENT, POUR LE LOT QUI TIENT legacy/App.jsx (lot C) — une ligne remplacée, zéro insérée :
//   src/legacy/App.jsx:16980 (BstManuell, `add`), à la FIN de la ligne
//     if(stornoNr&&clean(m.nr)&&stornoNr(m.nr))return toast(…,"err");
//   ajouter sur la même ligne :
//     {const d=rechnungSchonErfasst(F.rechnungen,{nr:m.nr,anr:anrArr[0]||"",baustelle:r.title,betrag:+m.betrag,datum:isoDay(new Date()),von:m.von,bis:m.bis});if(d)return toast(tt(rechnungDoppeltText(d)),"warn");}
//   et l'import, à la fin d'une ligne d'import existante :
//     import { rechnungSchonErfasst, rechnungDoppeltText } from "../lib/rechnungDoppelt.js";
//   Obtenu aujourd'hui : la même facture tapée deux fois = deux lignes, le montant compte deux fois.
//   Attendu : le second enregistrement est refusé avec la phrase ci-dessous, rien n'est écrit.
//  Banc : src/__tests__/lot-g-1111/rechnung-doppelt.test.js
// ============================================================
const nrm = (x) => String(x == null ? "" : x).trim().replace(/\s+/g, " ").toLowerCase();
const cent = (x) => Math.round((Number(x) || 0) * 100);

export function rechnungSchonErfasst(rechnungen, neu) {
  if (!neu) return null;
  const nr = nrm(neu.nr), bst = nrm(neu.baustelle), anr = nrm(neu.anr);
  for (const r of Array.isArray(rechnungen) ? rechnungen : []) {
    if (!r) continue;
    const gleicheBaustelle = (bst && nrm(r.baustelle) === bst) || (anr && nrm(r.anr) === anr);
    if (!gleicheBaustelle) continue;
    if (nr) { if (nrm(r.nr) === nr) return r; continue; }
    if (!nrm(r.nr) && cent(r.betrag) === cent(neu.betrag) && nrm(r.von) === nrm(neu.von) && nrm(r.bis) === nrm(neu.bis) && nrm(r.datum) === nrm(neu.datum)) return r;
  }
  return null;
}

/** La phrase du refus (allemand ; passe par tt() chez l'appelant). */
export const rechnungDoppeltText = (r) => (r && nrm(r.nr)
  ? `Rechnung ${String(r.nr).trim()} ist für diese Baustelle schon erfasst — nicht doppelt gespeichert`
  : "Diese Rechnung ist für diese Baustelle heute schon erfasst — nicht doppelt gespeichert");
