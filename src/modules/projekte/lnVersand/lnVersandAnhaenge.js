// ============================================================
//  M3 (12.12.2026) — LES PIÈCES JOINTES D'UN ENVOI LN, UNE SEULE FOIS (clé ln:versand_vorschau_voll_1212).
//  « dans la Vorschau on voit tout ? même les pièces jointes ? » (propriétaire, 12.12).
//  JS pur, sans import : lu par le noyau de l'edge (supabase/functions/ln-mail/kern.js, qui ré-exporte) ET par l'écran.
//  · anhangName  : le nom du fichier joint, tel que l'e-mail le porte (déplacé de kern.js À L'OCTET, ré-exporté là-bas) ;
//  · anhangListe : la liste des pièces d'un envoi préparé (auftrag.lns) — c'est CETTE liste que `versenden` joint
//    (index.ts) et que la Vorschau montre : même fonction, même ordre, mêmes noms, même PDF (file:<datei_id>) ;
//  · vorschauAufteilen : les pièces qui partent, et les LN de la période qui NE partent PAS, avec la raison.
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());

/** La clé (app_config.read_from) : AUS = la réponse « vorschau » de l'edge et l'écran d'hier, à l'octet. */
export const VORSCHAU_VOLL_SCHALTER = "ln:versand_vorschau_voll_1212";

/** Nom de pièce : « F-2026-0001.pdf » (numéro) sinon « LN-<id court>.pdf » ; jamais un nom de personne. */
export function anhangName(ln) {
  const n = txt(ln && ln.nummer);
  if (/^[A-Z]-\d{4}-\d{4,}$/.test(n)) return `${n}.pdf`;
  return `LN-${txt(ln && ln.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 24) || "x"}.pdf`;
}

/** Les pièces jointes d'un envoi, dans l'ordre de l'envoi (auftrag.lns, déjà trié par versandVorbereiten).
 *  → [{ ln_id, version, nummer, datei_id, tag, name }] ; le PDF joint est file:<datei_id> (PDF de la Freigabe). */
export function anhangListe(lns) {
  return (Array.isArray(lns) ? lns : []).filter(Boolean).map((l) => ({
    ln_id: txt(l.id), version: Number(l.version) || 1, nummer: txt(l.nummer) || null,
    datei_id: txt(l.datei_id) || null, tag: txt(l.tag) || null, name: anhangName(l) }));
}

/** Les raisons pour lesquelles un LN de la période ne part pas (ordre = ordre d'affichage : d'abord ce qui bloque l'envoi
 *  et se règle, puis ce qui attend la Freigabe, puis ce qui est déjà parti, puis ce qui n'est pas de ce projet). */
export const NICHT_GRUENDE = Object.freeze(["ohne_nummer", "ohne_signatur", "blockiert", "nicht_freigegeben", "schon_gesendet", "abgewiesen"]);

/** La Vorschau complète d'une période.
 *  lns : les LN de la période (lnsDerPeriode : id, version, nummer, freigegeben, versand, datei_id, tag) ;
 *  auftragLns : v.auftrag.lns si l'envoi est prêt, sinon null ; grund : v.grund (refus global) ;
 *  ohneNummer / ohneSignatur : ids bloquants (règles 1204) ; abgewiesen : [{ id, nummer, grund }] (autre projet / variante).
 *  → { anhaenge: anhangListe(auftragLns), nicht: [{ id, nummer, tag, grund, versand?, detail? }] } */
export function vorschauAufteilen({ lns = [], auftragLns = null, grund = null, ohneNummer = [], ohneSignatur = [], abgewiesen = [] } = {}) {
  const anhaenge = anhangListe(auftragLns || []);
  const geht = new Set(anhaenge.map((a) => a.ln_id));
  const ohneN = new Set((ohneNummer || []).map(txt)); const ohneS = new Set((ohneSignatur || []).map(txt));
  const nicht = [];
  for (const l of Array.isArray(lns) ? lns : []) {
    if (!l) continue;
    const id = txt(l.id);
    if (geht.has(id)) continue;
    const basis = { id, nummer: txt(l.nummer) || null, tag: txt(l.tag) || null };
    if (l.versand) nicht.push({ ...basis, grund: "schon_gesendet", versand: txt(l.versand) });
    else if (l.freigegeben !== true) nicht.push({ ...basis, grund: "nicht_freigegeben" });
    else if (ohneN.has(id)) nicht.push({ ...basis, grund: "ohne_nummer" });
    else if (ohneS.has(id)) nicht.push({ ...basis, grund: "ohne_signatur" });
    else nicht.push({ ...basis, grund: "blockiert", detail: txt(grund) || null });
  }
  for (const a of Array.isArray(abgewiesen) ? abgewiesen : []) {
    if (a) nicht.push({ id: txt(a.id), nummer: txt(a.nummer) || null, tag: null, grund: "abgewiesen", detail: txt(a.grund) || null });
  }
  const rang = (g) => NICHT_GRUENDE.indexOf(g);
  nicht.sort((x, y) => rang(x.grund) - rang(y.grund) || txt(x.nummer || x.id).localeCompare(txt(y.nummer || y.id)));
  return { anhaenge, nicht };
}

/** L'ordre d'un envoi (et donc des pièces) : numéro, sinon id — celui de versandVorbereiten (kern.js), qui l'appelle. */
export function versandReihenfolge(lns) {
  return [...(Array.isArray(lns) ? lns : [])].sort((a, b) => txt(a.nummer || a.id).localeCompare(txt(b.nummer || b.id)));
}
