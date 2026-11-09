// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L6 — LA SOURCE DE RECHERCHE DE LA QM-ÜBERSICHT.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elle lit ce que
//  l'écran range déjà (`qmLage(welt)` : les faits des six espaces, et ceux
//  dont la règle ne nomme aucune phase) : rien de neuf n'est lu, rien n'est
//  écrit. Un fait montré deux fois (en tête de sa phase ET dans son espace)
//  n'est compté qu'une fois ; la cible est sa première ligne.
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

export const qmSchluessel = (e) => "qm:" + s(e && e.id);

/**
 * @param lage     qmLage(welt, { profil }) (ou null : rien lu)
 * @param label    { text(t), raum(w) } — les mots de l'écran
 * @param oeffnen  (schluessel, fakt) => void
 */
export function qmSuchQuellen({ lage, label = {}, oeffnen } = {}) {
  const L = { text: (t) => s(t), raum: (w) => s(w), ...label };
  const faelle = () => {
    if (!lage) return [];
    const gesehen = new Map();
    for (const r of liste(lage.raeume)) for (const e of liste(r && r.fakten)) if (e && s(e.id) && !gesehen.has(s(e.id))) gesehen.set(s(e.id), { e, raum: s(r.wort) });
    for (const e of liste(lage.ohnePhase)) if (e && s(e.id) && !gesehen.has(s(e.id))) gesehen.set(s(e.id), { e, raum: "" });
    return [...gesehen.values()];
  };
  return [{
    id: "fakt", titel: "QM-Fakten",
    lesen: faelle,
    felder: ({ e, raum }) => [L.text(e.text), e.text, e.baustelle, e.person, L.raum(raum)],
    zeile: ({ e, raum }) => ({ titel: L.text(e.text), art: L.raum(raum), bezug: [s(e.baustelle), s(e.person)].filter(Boolean).join(" · ") }),
    schluessel: ({ e }) => qmSchluessel(e),
    oeffnen: ({ e }) => { if (oeffnen) oeffnen(qmSchluessel(e), e); },
  }];
}
