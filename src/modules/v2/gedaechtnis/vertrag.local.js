// ============================================================
//  V2 · L6 GEDÄCHTNIS · vertrag.local.js (T-D, 16.12.2026) — L'INTERFACE LOCALE DU DOSSIER, EN ATTENDANT T-A.
//  T-A (reprise/v2-t-a-1216, src/modules/v2/dossier/) prépare les identifiants de décision et la trace des opérations.
//  Au 16.12 la branche n'existe pas encore sur origin : on code contre cette forme minimale, à ALIGNER dès qu'elle existe
//  (renommer les champs ici seulement ; les moteurs passent par `normEntscheidung` / `normOperation` / `normBeobachtung`).
//    Entscheidung = { id, dossierId, art: "hebel"|"wirtschaft"|"variante", am: ISO, ziel: { schichten: [id] } }
//    Operation    = { id, entscheidungId, dossierId, geste, modul, am: ISO, anfrageId,
//                     antwort: "angenommen"|"abgelehnt"|"keine"|null, belegtAm: ISO|null }
//                     « attestée » = le module a répondu « angenommen » ET a daté sa réponse (belegtAm) — concept §15.1.
//    Beobachtung  = { id, schicht, minuten, am: ISO, art: "bestaetigt"|"geschlossen"|… }
//  Les ids natifs restent ceux des modules (concept §5.4) ; aucun stockage ici, aucune écriture.
//  PUR.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const iso = (v) => { const s = txt(v); return s && Number.isFinite(Date.parse(s)) ? s : null; };

export function normEntscheidung(e = {}) {
  return {
    id: txt(e.id), dossierId: txt(e.dossierId) || txt(e.id), art: txt(e.art) || "hebel", am: iso(e.am),
    ziel: { schichten: [...new Set((e.ziel && Array.isArray(e.ziel.schichten) ? e.ziel.schichten : []).map(txt).filter(Boolean))] },
  };
}

export function normOperation(o = {}) {
  const antwort = ["angenommen", "abgelehnt", "keine"].includes(o.antwort) ? o.antwort : null;
  return {
    id: txt(o.id), entscheidungId: txt(o.entscheidungId), dossierId: txt(o.dossierId), geste: txt(o.geste), modul: txt(o.modul),
    am: iso(o.am), anfrageId: txt(o.anfrageId) || txt(o.id), antwort, belegtAm: iso(o.belegtAm),
  };
}

/** Une opération est ATTESTÉE quand le module l'a acceptée et a daté sa réponse. Un clic, un envoi sans réponse : non. */
export const istBelegt = (o) => !!o && o.antwort === "angenommen" && !!o.belegtAm;

export function normBeobachtung(b = {}) {
  const m = Number(b.minuten);
  return { id: txt(b.id), schicht: txt(b.schicht), minuten: Number.isFinite(m) && m >= 0 ? m : null, am: iso(b.am), art: txt(b.art) || "bestaetigt" };
}
