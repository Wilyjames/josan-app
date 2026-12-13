// ============================================================
//  Z1 · Q2 6.V4 (13.12.2026, clé zwilling:q2_konzept_1213) — Notation : « des points objectifs proposés depuis les
//  faits enregistrés ».
//
//  Le barème connaît trois sources objectives (DELTA_STANDARD : ln_verspaetung, tankbeleg_fehlt, dokument_verspaetung)
//  qu'AUCUNE porte ne proposait. Ici, seulement ce que l'app a DÉJÀ enregistré, par personne :
//   · tankbeleg_fehlt     : la réclamation « Tankbeleg fehlt » encore ouverte chez la personne (cloche `beleg-fehlt:<id>`,
//                           posée par Kraftstoff ; jamais son montant) ;
//   · dokument_verspaetung: un Nachweis de la Personalakte planifiable échu et non renouvelé (aucune pièce du même type,
//                           valable ou sans échéance, pour la même personne) ; jamais un type médical (ni nom ni date) ;
//   · ln_verspaetung      : l'app n'enregistre pas de retard de LN PAR PERSONNE → rien n'est proposé, l'écran le dit.
//  Un fait déjà proposé ou déjà compté (quelle + refId) ne revient pas ; une source désactivée ou à 0 point ne propose
//  rien. Ce sont des PROPOSITIONS : la décision reste humaine (décision n°20, `ereignisEntscheiden`). Pur.
// ============================================================
import { deltaFuer } from "../../notation/logic.js";
import { istMedizinisch } from "../../verwaltung/logic.js";

export const FAKT_QUELLEN = Object.freeze(["tankbeleg_fehlt", "dokument_verspaetung"]);
export const NICHT_ERFASST = Object.freeze(["ln_verspaetung"]);

const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? String(v).slice(0, 10) : null);

/**
 * @param {{ maDokumente?:Array, dokumentTypen?:Array, belegGlocken?:Array, heute:string, regeln?:object,
 *           notenVorschlaege?:Array, ereignisse?:Array, mitarbeiter?:Array }} p
 * @returns {Array<{ key, mitarbeiterId, quelle, delta, refTabelle, refId, notiz, seit:string|null }>}
 */
export function faktVorschlaege({ maDokumente = [], dokumentTypen = [], belegGlocken = [], heute = "", regeln = null,
  notenVorschlaege = [], ereignisse = [], mitarbeiter = null } = {}) {
  const h = tag(heute);
  const bekannt = new Set([...(notenVorschlaege || []), ...(ereignisse || [])]
    .filter((x) => x && x.quelle && x.refId).map((x) => `${x.quelle}|${x.refId}`));
  const maOk = Array.isArray(mitarbeiter) ? new Set(mitarbeiter.map((m) => m && m.id).filter(Boolean)) : null;
  const raus = [];
  const nimm = (x) => {
    if (!x.mitarbeiterId || (maOk && !maOk.has(x.mitarbeiterId)) || bekannt.has(`${x.quelle}|${x.refId}`)) return;
    const delta = deltaFuer(x.quelle, regeln);
    if (!delta) return;
    raus.push({ ...x, key: `${x.quelle}|${x.refId}`, delta });
  };
  for (const g of belegGlocken || []) {
    const m = /^ma:(.+)$/.exec(String((g && g.an) || ""));
    if (!g || g.typ !== "tankbeleg_fehlt" || !m || !g.id) continue;
    nimm({ mitarbeiterId: m[1], quelle: "tankbeleg_fehlt", refTabelle: "notifications", refId: g.id,
      notiz: "Tankbeleg fehlt — Erinnerung offen", seit: tag(g.created_at || g.createdAt) });
  }
  if (h) {
    const typen = new Map((dokumentTypen || []).filter(Boolean).map((t) => [t.id, t]));
    const lebend = (maDokumente || []).filter((d) => d && !d.deletedAt && d.mitarbeiterId && d.typId);
    for (const d of lebend) {
      const typ = typen.get(d.typId);
      if (!typ || typ.deletedAt || istMedizinisch(typ.kategorie)) continue;
      const ab = tag(d.ablaufAm);
      if (!ab || ab >= h) continue;
      const erneuert = lebend.some((x) => x !== d && x.mitarbeiterId === d.mitarbeiterId && x.typId === d.typId
        && (!tag(x.ablaufAm) || tag(x.ablaufAm) >= h));
      if (erneuert) continue;
      nimm({ mitarbeiterId: d.mitarbeiterId, quelle: "dokument_verspaetung", refTabelle: "ma_dokumente", refId: d.id,
        notiz: `${typ.name || "Nachweis"} abgelaufen, nicht erneuert`, seit: ab });
    }
  }
  return raus.sort((a, b) => String(a.seit || "").localeCompare(String(b.seit || "")) || a.key.localeCompare(b.key));
}
