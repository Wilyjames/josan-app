// ============================================================
//  C2-LUECKEN-A · 22.12.2026 — L'IDENTITÉ D'UNE SCHICHT DANS LA VILLE (concept 5.4), sous planspiel:innen_modell_1222. LECTURE SEULE.
//  Les règles sont celles de projekte/identitaet1222.js ; sa clé concept:v2_identitaet_1222 AUS : null, la fiche d'hier.
//  Rendu : { "<Kasten>-<Tag>": { herkunft: { art, datum, baustelle } | null, projekte: null | { anzahl, namen } } }.
//   · herkunft : cette Schicht est une copie, et de laquelle ;
//   · projekte : plusieurs projets la réclament ; les noms seulement pour qui ouvre l'écran Projekte.
// ============================================================
import { aktiveProjekte } from "../../zwillingRegler/leitstand/lvAbrufe.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v).trim());

/** Liste blanche d'un projet : ce qu'il faut pour savoir s'il réclame une Schicht. Jamais un montant ni une position. */
export const projekteZeichen = (projekte) => (Array.isArray(projekte) ? aktiveProjekte(projekte).map((p) => ({ id: p.id, titel: txt(p.titel), pnr: p.pnr, anrs: p.anrs, baustellen: p.baustellen,
  lose: liste(p.lose).filter(istObj).map((l) => ({ id: l.id, projektNr: l.projektNr })) })) : null);

export async function schichtIdentitaet(woche, { weeks = null, projekte = null, rechte = null, laden = () => Promise.all([import("../../projekte/identitaet1222.js"), import("../../projekte/einsatzProjekt.js")]) } = {}) {
  if (!istObj(woche) || !Array.isArray(woche.blocks)) return null;
  try {
    const [I, P] = await laden();
    if (!I.identitaetAn()) return null;
    const alle = liste(projekte), darfNamen = liste(rechte).includes("projekte"), aus = {};
    woche.blocks.forEach((b, bi) => {
      if (!istObj(b)) return;
      for (let d = 0; d < 7; d++) {
        const D = liste(b.days)[d];
        if (!istObj(D) || !txt(liste(b.titles)[d])) continue;
        const e = P.einsatzAusKasten(b, d), r = I.projektUnklar(alle, e) ? P.einsatzProjektLos(e, alle) : null;
        const ids = new Set(liste(r && r.kandidaten).map((k) => k.projektId)), herkunft = I.herkunftVon(D, weeks);
        if (herkunft || ids.size > 1) aus[`${bi}-${d}`] = { herkunft, projekte: ids.size > 1 ? { anzahl: ids.size, namen: darfNamen ? alle.filter((p) => ids.has(p.id)).map((p) => p.titel).filter(Boolean) : [] } : null };
      }
    });
    return aus;
  } catch { return null; }
}
