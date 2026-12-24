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
const UNBEZAHLT = new Set(["unbezahlt frei", "unbezahlt", "unbezahlter urlaub", "kurzarbeit", "schlechtwetter"]);
/** 24.12.2026 : « Kurzarbeit » ou « Schlechtwetter », sinon null — pas payé par la firme, compté à part (lohn:ausfall_motive_1224). */
export const ausfallMotiv = (a) => (a && a.typ === "urlaub" ? ["Kurzarbeit", "Schlechtwetter"].find((m) => m.toLowerCase() === txt(a.art).toLowerCase()) || null : null);
export const urlaubUnbezahlt = (a) => !!(a && a.typ === "urlaub" && UNBEZAHLT.has(txt(a.art).toLowerCase()));

/** Une absence EN VIGUEUR : accordée, et pas archivée. 27.10.2026 (décision du
 *  coordinateur, F8) — l'archivage au départ (`antraegeArchivieren`, deletedAt)
 *  la retire de tous les lecteurs : plan, compte, Nachweis, planification. */
export const abwesenheitInKraft = (a) => !!(a && a.status === "genehmigt" && !a.deletedAt);
/** 05.11.2026 · Lot 12 — les deux motifs d'un Antrag : `grund` (celui de la
 *  ligne) et `rueckzug` (celui de la reprise par le Mitarbeiter,
 *  `zurueckGrund`). Repli : un Antrag retiré AVANT le Lot 12 porte le motif
 *  du retrait dans `grund` (sans `zurueckGrund`) — il se lit comme avant,
 *  sans réécrire la donnée. */
// Lot 12 · tour 1 : le retrait n'est lu que s'il est le DERNIER acte — statut
// `storniert`, et (si les deux dates existent) `zurueckgezogenAm` pas antérieur
// à `entschieden` (la date que pose `entscheiden`, qui n'efface ni
// `zurueckgezogenVon` ni `zurueckGrund`). Un Antrag retiré puis rouvert
// (« → offen ») puis décidé garde ses champs, mais se lit par son `grund`.
const zeit = (x) => { const t = Date.parse(txt(x)); return Number.isNaN(t) ? null : t; };
const rueckzugZuletzt = (a) => {
  if (!a || a.status !== "storniert" || !txt(a.zurueckgezogenVon)) return false;
  const am = zeit(a.zurueckgezogenAm), ent = zeit(a.entschieden);
  return am == null || ent == null || am >= ent;
};
export const antragGruende = (a) => {
  if (!a) return { grund: null, rueckzug: null };
  const zuletzt = rueckzugZuletzt(a);
  const altRueckzug = zuletzt && a.zurueckGrund === undefined;
  return { grund: altRueckzug ? null : (txt(a.grund) || null),
    rueckzug: !zuletzt ? null : (txt(a.zurueckGrund) || (altRueckzug ? txt(a.grund) || null : null)) };
};
