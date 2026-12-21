// ============================================================
//  ADAPT-JUMEAU-2 (16.12.2026), lot 6 — l'App Mitarbeiter et le catalogue tiré du code (clé concept:jumeau_ablaeufe_1216).
//  Pur, chargé À LA DEMANDE (import() de MaJumeauTeil.jsx, clé AN seulement : le catalogue ne pèse pas sur l'App d'hier).
//  maKatalog() :
//   · AUS : null. Le tiroir reste celui d'hier, à l'octet.
//   · AN : { gesten: les Abläufe dont un pas est porté par le profil « mitarbeiter » (nom et titres des pas, dans l'ordre),
//     signale: ceux que la source SIGNALE adresse au Mitarbeiter (sous concept:signale_v2_1216 aussi), sinon null }.
//  Pour CE Mitarbeiter, en lecture : aucune personne, aucun montant, aucune paie (le profil « lohn » n'est jamais lu ici).
// ============================================================
import { jumeauAn, signaleFuer, katalogFuer } from "../../../lib/zwilling/katalogTor.js";

const MA = "mitarbeiter";
const txt = (v) => (v == null ? "" : String(v).trim());

export function maKatalog(an = undefined) {
  try {
    const tor = an === undefined ? [] : [an];
    if (!jumeauAn(...tor)) return null;
    const kat = katalogFuer(...tor).verteilung;
    const gesten = [];
    for (const a of Array.isArray(kat && kat.ablaeufe) ? kat.ablaeufe : []) {
      const schritte = (Array.isArray(a.schritte) ? a.schritte : []).filter((s) => s && s.profil === MA).map((s) => txt(s.titel)).filter(Boolean);
      if (schritte.length) gesten.push({ id: txt(a.id), name: txt(a.name) || txt(a.id), schritte });
    }
    const sig = signaleFuer(MA, ...tor);
    const signale = Array.isArray(sig) ? sig.map((s) => ({ typ: txt(s.typ), name: txt(s.name), wann: txt(s.wann) })) : null;
    return { gesten, signale };
  } catch { return null; }
}
