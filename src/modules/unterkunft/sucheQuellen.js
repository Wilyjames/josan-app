// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L3 — LES SOURCES DE RECHERCHE D'UNTERKUNFT.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Tout vient des
//  lectures que UnterkunftBereich fait déjà (unterkunftRepository,
//  unterkunftZuordnungRepository, unterkunftVertragRepository) : rien de
//  neuf n'est lu, rien n'est écrit.
//    Unterkünfte            → onglet « Unterkünfte », la maison seule (fokusHaus) ;
//    Baustellen-Zuordnungen → onglet « Baustellen », la ligne ;
//    Verträge               → onglet « Verträge & Zahlungen », la carte.
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const zeitraum = (von, bis) => [tagDe(von), tagDe(bis)].filter(Boolean).join(" – ");

/**
 * @param oeffnen (seg, schluessel, hausId) => void
 */
export function unterkunftSuchQuellen({ unterkuenfte, zuordnungen, vertraege, oeffnen } = {}) {
  const haeuser = liste(unterkuenfte).filter((u) => u && s(u.id) && !u.deletedAt);
  const haus = new Map(haeuser.map((u) => [s(u.id), u]));
  const hausName = (id) => s((haus.get(s(id)) || {}).name);
  const geh = (seg, k, hausId = null) => { if (oeffnen) oeffnen(seg, k, hausId); };
  return [
    {
      id: "haus", titel: "Unterkünfte",
      lesen: () => haeuser,
      felder: (u) => [u.name, u.typ, u.adresse, u.baustelle, u.kontakt, u.eigentuemer, u.notiz, ...liste(u.belegungen).map((b) => s(b && b.name))],   // qui y dort (ou y a dormi)
      zeile: (u) => ({ titel: s(u.name), art: s(u.typ), bezug: [s(u.adresse), s(u.baustelle)].filter(Boolean).join(" · ") }),
      schluessel: (u) => "haus:" + s(u.id),
      // La carte ne porte pas d'id (aucune UUID imprimée, banc R13 A9) : la maison s'ouvre SEULE (fokusHaus), sa carte porte « haus:fokus ».
      oeffnen: (u) => geh("haeuser", "haus:fokus", s(u.id)),
    },
    {
      id: "zuordnung", titel: "Baustellen-Zuordnungen",
      lesen: () => liste(zuordnungen).filter((z) => z && s(z.id) && !z.deletedAt && haus.has(s(z.unterkunftId))),
      felder: (z) => [z.baustelle, hausName(z.unterkunftId), z.notiz],
      zeile: (z) => ({ titel: s(z.baustelle), art: hausName(z.unterkunftId), bezug: zeitraum(z.von, z.bis) }),
      schluessel: (z) => "zuordnung:" + s(z.id),
      oeffnen: (z) => geh("zuordnungen", "zuordnung:" + s(z.id)),
    },
    {
      id: "vertrag", titel: "Verträge",
      lesen: () => liste(vertraege).filter((v) => v && s(v.id) && !v.deletedAt && haus.has(s(v.unterkunftId))),
      felder: (v) => [hausName(v.unterkunftId), v.notiz, v.zyklus, (haus.get(s(v.unterkunftId)) || {}).eigentuemer],
      zeile: (v) => ({ titel: hausName(v.unterkunftId), art: "Vertrag", bezug: zeitraum(v.von, v.bis) }),
      schluessel: (v) => "vertrag:" + s(v.id),
      oeffnen: (v) => geh("vertraege", "vertrag:" + s(v.id)),
    },
  ];
}
