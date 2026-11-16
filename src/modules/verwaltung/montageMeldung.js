// ============================================================
//  H3 · AUDIT PROD (06.11.2026) — L'ABANDON DU MONTAGE SE DIT.
//  Mineur de la relecture adverse : VerwaltungBereich lançait au montage
//  `standardTypenSicherstellen`, `dokumentTypenDublettenZusammenfuehren` et
//  `personalakteTrennen` avec `.catch(() => {})` et jetait leur résultat. Depuis
//  H3, une lecture qui n'est pas sûre les fait renoncer (`abgebrochen`) : rien
//  n'est écrit — juste — mais personne ne le savait. Le premier abandon d'une
//  page le dit, une fois, en allemand, sans alarme : rien n'a été perdu.
//  Fichier neuf : VerwaltungBereich est cité par ligne.
// ============================================================
export const MONTAGE_UNLESBAR = "Verwaltung: Die Daten konnten beim Öffnen nicht sicher gelesen werden — das automatische Aufräumen wurde ausgelassen, es wurde nichts geändert.";
let gemeldet = false;
/** Rend le gestionnaire du résultat d'une migration du montage. */
export function montageMelden(toast, tt = (x) => x) {
  return (r) => {
    if (!r || !r.abgebrochen || gemeldet) return r;
    gemeldet = true;
    try { toast && toast(tt(MONTAGE_UNLESBAR), "warn"); } catch { /* écran parti */ }
    return r;
  };
}
/** Bancs seulement. */
export function _montageMeldungVergessen() { gemeldet = false; }
