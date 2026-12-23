// ============================================================
//  G 16 · B4.5 (K11, 23.12.2026) — UN GROUPE DE CANDIDATS DEVIENT UN SEUL NACHTRAG. Clé projekte:nachtrag_gruppe_1223 (AUS par défaut).
//  Le Nachtrag garde `refs`, la ref de chaque Schicht : elles ne se proposent plus, et reviennent s'il est abgelehnt (logic.js#nachtragKandidaten).
//  Le Betreff part chez le client : Baustelle, nombre et dates, jamais un nom de personne. PUR.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinDatum } from "../../lib/dates.js";

export const NACHTRAG_GRUPPE_SCHALTER = "projekte:nachtrag_gruppe_1223";
export const nachtragGruppeAn = () => { try { return schalterAn(NACHTRAG_GRUPPE_SCHALTER) === true; } catch { return false; } };

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const WAS = { zeitraum: "außerhalb des vereinbarten Zeitraums", ausfall: "ausgefallen" };

/** Les refs qu'un Nachtrag tient : la sienne et celles de son groupe. */
export const refsVon = (n) => [n && n.ref, ...(n && Array.isArray(n.refs) ? n.refs : [])].filter(Boolean);

/** Ce que projekteRepository.nachtragErfassen reçoit pour un groupe de kandidatenGruppen.js. Les sommes sont celles des candidats. */
export function nachtragAusGruppe(g) {
  const liste = (g && g.liste) || [], refs = liste.map((k) => k.ref).filter(Boolean);
  const zeit = !g.von ? "" : g.von === g.bis ? ` am ${berlinDatum(g.von)}` : ` vom ${berlinDatum(g.von)} bis ${berlinDatum(g.bis)}`;
  return {
    ref: `gr:${g.typ}|${g.baustelle}|${g.von || ""}|${g.bis || ""}`, refs, typ: g.typ,
    betreff: `${g.baustelle}: ${liste.length} Schichten${zeit} ${WAS[g.typ] || ""}`.trim(),
    menge: R2(liste.reduce((s, k) => s + (+k.menge || 0), 0)), einheit: "h", betrag: R2(liste.reduce((s, k) => s + (+k.betrag || 0), 0)),
    ohnePreis: liste.filter((k) => !(+k.betrag > 0)).length,
  };
}
