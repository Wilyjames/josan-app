// ============================================================
//  V2 · R-B · lecteur du PLAN (lecture seule) → Bedarf[] et Zuteilung[] au format du CONTRAT §2.
//  Pur : il reçoit des Schichten déjà lues (`wocheLesen.js`) ; il n'écrit rien. Le temps vient du kern (R-A).
//
//  UN ENGAGEMENT = UN KASTEN UN JOUR : `weekTag|bi|tag`, la clé `schichtSchluessel` que Wochenplan et Projektierung
//  utilisent déjà. Deux Kästen parallèles de la même Spur restent deux engagements (règle de
//  `tagesDeckungParallel`, hotfix:rund_um_die_uhr_1215 : des équipes parallèles ne se chevauchent pas).
//  LE BESOIN : la Sollbesetzung du Kasten (`sollNormalisieren`) si elle existe ; sinon les fonctions du plan (postes
//  tenus + postes ouverts sans nom) — étiqueté « Bedarf aus dem Plan » (concept 6.4 : « base planning »).
//  L'ÉQUIPE : le Kasten entier est UNE équipe indivisible (concept ch. 09 ; décision R-B, à confirmer par métier).
//  Les personnes : `maId` si présent, sinon « name:<clé> » (homonymes : jamais fusionnés sur un nom seul quand un
//  identifiant existe).
// ============================================================
import { schichtSegment, tagSegment } from "../../kern/index.js";

/** La Schicht en instants de Berlin (kern) ; heure illisible : la journée de Berlin, signalée. */
function segmentVon(datum, von, bis) {
  try { return { ...schichtSegment(datum, von, bis), zeitGelesen: true }; } catch { /* heure illisible */ }
  try { return { ...tagSegment(datum), zeitGelesen: false }; } catch { return null; }
}

const code = (f) => { const m = /^\s*(\d{3})\b/.exec(String(f || "")); return m ? m[1] : String(f || "").trim(); };
export const personSchluessel = (maId, name) => (maId ? String(maId) : `name:${String(name || "").trim().toLowerCase().replace(/\s+/g, " ")}`);

/**
 * @param {Array} schichten [{ engagementId, baustelle, datum:"AAAA-MM-JJ", von, bis, geschuetzt?, soll:[{funktion,anzahl}]|null,
 *                            personen:[{ maId, name, funktion, zweitfunktion }], offenePosten:[funktion] }]
 * @returns {{ bedarfe, zuteilungen, hinweise }}
 */
export function planLesen(schichten) {
  const bedarfe = [], zuteilungen = [], hinweise = [];
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || !s.engagementId || !s.datum || s.storniert) continue;
    const seg = segmentVon(s.datum, s.von, s.bis);
    if (!seg) continue;
    const segment = { von: seg.von, bis: seg.bis };
    if (!seg.zeitGelesen) hinweise.push({ code: "UHRZEIT_FEHLT", engagementId: s.engagementId, quelle: "Wochenplan", text: "Uhrzeit fehlt: der ganze Tag wurde angenommen." });
    const personen = Array.isArray(s.personen) ? s.personen.filter((p) => p && (p.maId || p.name)) : [];
    let posten;
    if (Array.isArray(s.soll) && s.soll.length) {
      posten = s.soll.map((x) => ({ funktion: code(x.funktion), anzahl: Number(x.anzahl) || 0, pflicht: true }));
    } else {
      const z = new Map();
      for (const p of personen) { const c = code(p.funktion); if (c) z.set(c, (z.get(c) || 0) + 1); if (p.zweitfunktion) { const c2 = code(p.zweitfunktion); if (c2 && c2 !== c) z.set(c2, (z.get(c2) || 0) + 1); } }
      for (const f of Array.isArray(s.offenePosten) ? s.offenePosten : []) { const c = code(f); if (c) z.set(c, (z.get(c) || 0) + 1); }
      posten = [...z].map(([funktion, anzahl]) => ({ funktion, anzahl, pflicht: true }));
      if (posten.length) hinweise.push({ code: "BEDARF_AUS_PLAN", engagementId: s.engagementId, quelle: "Wochenplan", text: "Bedarf aus dem Plan abgeleitet (keine Sollbesetzung hinterlegt)." });
    }
    bedarfe.push({ engagementId: s.engagementId, baustelle: s.baustelle || "—", segment, posten, geschuetzt: s.geschuetzt !== false });
    for (const p of personen) {
      const rid = personSchluessel(p.maId, p.name);
      zuteilungen.push({ ressourceId: rid, engagementId: s.engagementId, segment: { ...segment }, rolle: code(p.funktion) });
      const c2 = p.zweitfunktion ? code(p.zweitfunktion) : "";
      if (c2 && c2 !== code(p.funktion)) zuteilungen.push({ ressourceId: rid, engagementId: s.engagementId, segment: { ...segment }, rolle: c2, zweitfunktion: true });
    }
  }
  return { bedarfe, zuteilungen, hinweise };
}
