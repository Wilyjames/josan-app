// ============================================================
//  M3 · AUDIT LN (08.12.2026) — LA CLÉ DES CORRECTIFS VISIBLES : `ln:audit_fix_1208`.
//  AUS par défaut : absente, autre valeur ou carte illisible = l'app d'avant, à l'identique. Seul "an" allume.
//  Fiche : docs/schalter/ln-audit-fix-1208.md (la liste des constats qu'elle porte).
//  Les vrais bugs (C1, C7, C9, C11, C12, C16) passent SANS elle ; C25 (plusieurs projets Büro) vit sous elle.
//
//  CE FICHIER EST PUR, sauf la lecture de la carte : ni React, ni réseau, ni donnée de paie.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_AUDIT_FIX_SCHALTER = "ln:audit_fix_1208";
let ERZWUNGEN;   // undefined = la carte ; true/false = forcé par un banc

/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnAuditFixSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }

/** AN seulement sur "an" ; toute panne de lecture = AUS. */
export function lnAuditFixAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_AUDIT_FIX_SCHALTER) === true; } catch { return false; }
}

// ---------------------------------------------------------------- C5 / C6 : l'archivage du Postfach
export const ARCHIV_BEREICH = "dokument_archivieren";
export const ARCHIV_RECHT_TEXT = "Archivieren dürfen nur Geschäftsführung und Administration (Recht „Leistungsnachweis archivieren“).";
export const ARCHIV_STANDARD_GRUND = "Nach Abschluss und Bearbeitung archiviert";

/** C6 : le droit du bouton « Archivieren » du Postfach. AUS : celui d'hier (`postfachRecht`, domaine du Postfach) ;
 *  AN : en plus le droit étroit `dokument_archivieren` — celui que la porte `dokumentAblage.archivieren` juge. */
export function archivRecht(postfachRecht, drole, schreibRechte = null, { an = lnAuditFixAn(), darf } = {}) {   // `darf` = roles.js#darfSchreiben (passé par l'écran : ce fichier n'importe pas la matrice)
  const basis = postfachRecht || { darf: false, grund: null };
  if (!an || !basis.darf) return basis;
  let ok = false;
  try { ok = typeof darf === "function" && darf(ARCHIV_BEREICH, drole, schreibRechte) === true; } catch { ok = false; }
  return ok ? basis : { ...basis, darf: false, grund: ARCHIV_RECHT_TEXT, bereich: ARCHIV_BEREICH };
}

/** C5 : le geste « Archivieren » du Postfach. AUS : la porte générique `zustand` (domaine « dateien ») d'hier ;
 *  AN : la porte étroite `archivieren` (droit `dokument_archivieren`, motif obligatoire, Verlauf « archiviert »). */
export function archivGeste(ablage, dokumentId, { von = null, grund = ARCHIV_STANDARD_GRUND, zustandArchiviert = "archiviert" } = {}, { an = lnAuditFixAn() } = {}) {
  if (an) return ablage.archivieren(dokumentId, { von, grund });
  return ablage.zustand(dokumentId, zustandArchiviert, { von, grund });
}
