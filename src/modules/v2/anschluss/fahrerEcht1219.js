// ============================================================
//  I160e (C2, 19.12.2026) · R09 — le conducteur quitte le groupe. Clé fix:v2_fahrer_echt_1219 (AUS par défaut).
//  AUS : rien ne change (aucun permis lu par `lauf`, besoin véhicule = Zuordnung d'un membre ce jour-là, à l'octet).
//  AN  : ① le permis entre dans le relais (`fuehrerscheine`, carte { maId: fiche } de lib/befaehigungen.js
//          fuehrerscheineSicht, déposée par zusatz.js) et dans `lauf` ; chaque membre de l'équipe est jugé
//          gueltig / ungueltig / unbekannt (« nicht gelesen ») — JAMAIS le détail (numéro, classe, date) ;
//        ② le besoin véhicule est CONSERVÉ quand la personne de la Zuordnung n'est plus dans aucune Schicht ce jour-là
//          mais était dans le même Kasten de la semaine lue : l'équipe restante garde le véhicule et ses conducteurs
//          sont jugés (FAHRER_FEHLT → tous les passagers, événement fahrer_fehlt).
//  PUR : aucun import, aucune horloge. La clé est lue par fahrerEchtSchalter1219.js (echt.js, zusatz.js) et passée
//  en option à gesamtEcht.weltAusLesung (qui reste sans import hors de la V2).
// ============================================================

const txt = (v) => (v == null ? "" : String(v)).trim();
const kastenVon = (id) => { const s = txt(id); const i = s.lastIndexOf("|"); return i > 0 ? s.slice(0, i) : s; };

/**
 * → (b, wer, tag) => boolean : la Schicht `b` garde le besoin d'un véhicule dont le conducteur est parti.
 * @param o { bedarfe, zuteilungen, zuordnungen (filtrées), tagVon(b) }
 */
export function verwaistePruefung({ bedarfe = [], zuteilungen = [], zuordnungen = [], tagVon }) {
  const teamVon = new Map();
  for (const z of zuteilungen) if (z && !z.zweitfunktion) { if (!teamVon.has(z.engagementId)) teamVon.set(z.engagementId, new Set()); teamVon.get(z.engagementId).add(z.ressourceId); }
  const amTag = new Map();
  const imKasten = new Map();
  for (const b of bedarfe) {
    const t = tagVon(b); const team = teamVon.get(b.engagementId) || new Set(); const k = kastenVon(b.engagementId);
    if (!amTag.has(t)) amTag.set(t, new Set()); for (const id of team) amTag.get(t).add(id);
    if (!imKasten.has(k)) imKasten.set(k, new Set()); for (const id of team) imKasten.get(k).add(id);
  }
  const aktiv = (z, tag) => txt(z.von).slice(0, 10) <= tag && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= tag);
  return (b, wer, tag) => wer.length > 0 && zuordnungen.some((z) => {
    const ma = txt(z.mitarbeiterId);
    return aktiv(z, tag) && !(amTag.get(tag) || new Set()).has(ma) && (imKasten.get(kastenVon(b.engagementId)) || new Set()).has(ma);
  });
}
