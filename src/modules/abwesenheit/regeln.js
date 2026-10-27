// ============================================================
//  27.10.2026 · RELEASE 3.2 — LES RÈGLES D'ABSENCE QUE TROIS LECTEURS PARTAGENT.
//
//  Le compte d'Urlaub (verwaltung/logic.js `belegteTageAusFakten`), le Nachweis
//  (lohn/nachweis.js `kategorienAusDaten`) et la suite d'une absence
//  (abwesenheit/wirkung.js) posent les MÊMES questions. Elles sont ici, une
//  fois, et sans import : le Nachweis est lu par abwesenheit/logic.js, une
//  règle qui l'importerait en retour bouclerait.
// ============================================================

const txt = (x) => String(x == null ? "" : x).trim();

/** Une Krankmeldung porte-t-elle son AU (déposée ou nachgereicht) ? */
// R3.3 · F2 (Inhaber via Koordinator) : `auVorhanden` est le FAIT sans la pièce —
// le serveur retire fileId à qui ne lit pas la santé (Lohn), le Boolean reste.
export const krankMitAU = (a) => !!(a && a.typ === "krank" && (txt(a.fileId) || a.auVorhanden === true));

/** Ordre du 27.10 : « Krank im Urlaub → Urlaubstag zurück aufs Konto mit AU »
 *  (§ 9 BUrlG). Un Krank ne reprend un jour d'Urlaub accordé — au compte comme
 *  au Nachweis — que s'il porte son AU. Sans AU, le jour reste un jour
 *  d'Urlaub ; il bascule quand l'AU arrive (AU nachreichen). */
export const krankVerdraengtUrlaub = (krank) => krankMitAU(krank);

/** « Unbezahlt frei » (et ses variantes) : une absence accordée qui ne se paie
 *  pas — ni au compte d'Urlaub payé, ni au Nachweis. Le plan, lui, la voit. */
const UNBEZAHLT = new Set(["unbezahlt frei", "unbezahlt", "unbezahlter urlaub"]);
export const urlaubUnbezahlt = (a) => !!(a && a.typ === "urlaub" && UNBEZAHLT.has(txt(a.art).toLowerCase()));

/** Une absence EN VIGUEUR : accordée, et pas archivée. 27.10.2026 (décision du
 *  coordinateur, F8) — l'archivage au départ (`antraegeArchivieren`, deletedAt)
 *  la retire de tous les lecteurs : plan, compte, Nachweis, planification. */
export const abwesenheitInKraft = (a) => !!(a && a.status === "genehmigt" && !a.deletedAt);
