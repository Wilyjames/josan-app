// ============================================================
//  V2 · R-C — LECTEUR MATERIAL (lecture seule). Le stock de chaque article vient d'`artikelStand` (module Material :
//  bestand, defekt, draußen par Baustelle, imLager) ; les sorties prévues ailleurs viennent de `materialVerlauf`
//  (le plan, jour par jour, jours annulés exclus) et deviennent des réservations datées (le jour local entier).
//  Aucun recalcul du stock ici : les règles restent dans le module Material.
// ============================================================
import { tagSegment } from "../kernBruecke.js";
import { quelleLesen } from "./quelle.js";
import { werkzeugeNehmen } from "./werkzeuge.js"; import { ungelesenAn, gelesenZahl } from "../bestand1219/ungelesen.js"; import { ausBewegungenGilt } from "../bestand1219/ausBewegungen.js";   /* K-BESTAND-BEWEGUNG : fix:bestand_aus_bewegungen_1219 (AUS : rien) */   /* HOTFIX K-BESTAND-NULL : fix:bestand_ungelesen_1219 (AUS : rien) */

const text = (s) => String(s == null ? "" : s).trim();
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const ANNULLIERT = /storn|abgesagt|annull|ausgefallen/i;

/** → { artikel: [{ id, name, imLager, jeBaustelle, defekt, bestand }], reservierungen } */
export function materialAusApp({ inventar = [], bewegungen = [], weeks = [], ohneBaustelle = null } = {}, w = {}) {
  const artikel = (inventar || []).filter((a) => a && a.id).map((a) => {
    const st = typeof w.artikelStand === "function" ? w.artikelStand(a, bewegungen) : null; const ausBew = ausBewegungenGilt({ ungelesenAn: ungelesenAn(), bestandLesbar: gelesenZahl(a.bestand) != null, stand: st, artikelId: a.id, bewegungen });
    return { id: a.id, name: text(a.name), ...(ausBew ? { imLagerQuelle: "bewegungen" } : {}), imLager: (ungelesenAn() && gelesenZahl(a.bestand) == null && !ausBew) ? null : (st ? st.imLager : (ungelesenAn() ? gelesenZahl(a.bestand) : zahl(a.bestand) || 0)),
      jeBaustelle: st ? { ...(st.jeBaustelle || {}) } : {}, defekt: st ? st.defekt : null, bestand: st ? st.bestand : zahl(a.bestand) };
  });
  const verlauf = typeof w.materialVerlauf === "function" ? w.materialVerlauf(weeks, { inventar, bewegungen }) : [];
  const reservierungen = (verlauf || []).filter((v) => v && v.dateIso && v.artikelId && !ANNULLIERT.test(text(v.dayStatus))
    && !(ohneBaustelle && text(v.baustelle).toLowerCase() === text(ohneBaustelle).toLowerCase()))
    .map((v) => ({ artikelId: v.artikelId, menge: zahl(v.menge) || 0, segment: tagSegment(v.dateIso), baustelle: text(v.baustelle),
      engagementId: `plan:${v.wi}:${v.bi}:${v.mi}` }));
  return { artikel, reservierungen };
}

/** `laden` = { inventar, bewegungen, weeks } (fonctions async de l'appelant). */
export async function materialLesen({ laden = {}, werkzeuge = null, ohneBaustelle = null } = {}) {
  const w = werkzeugeNehmen(werkzeuge);
  const [i, b, wk] = await Promise.all([quelleLesen(laden.inventar), quelleLesen(laden.bewegungen), quelleLesen(laden.weeks)]);
  const ok = i.stand === "gelesen" && b.stand === "gelesen";
  const r = ok ? materialAusApp({ inventar: i.daten, bewegungen: b.daten, weeks: wk.daten || [], ohneBaustelle }, w) : null;
  return {
    artikel: r ? r.artikel : null,
    reservierungen: r ? r.reservierungen : [],
    quellen: { artikel: ok ? "gelesen" : "nicht gelesen", plan: wk.stand },
  };
}
