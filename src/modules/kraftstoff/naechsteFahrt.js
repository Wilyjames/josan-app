// ============================================================
//  J2 · 13.12.2026 (Z1, concept Zwilling ch. 6 « Terrain ») — LE KRAFTSTOFF PROPOSÉ D'APRÈS LE TRAJET PLANIFIÉ.
//  La ligne `z` du Mitarbeiter (useMeineWoche → wochenVerbrauch : trajets du plan × véhicule attribué × prix de la
//  maison, Weg-Toleranz comprise — le MÊME fabricant que le Vorschlag de l'Anfrage, `betragVorschlag`) donne déjà
//  chaque Fahrt chiffrée. Ici : la PROCHAINE (aujourd'hui ou après) pour laquelle il n'a pas encore d'Anfrage en
//  cours, avec son montant — ou, s'il manque, le motif tel quel (« Adresse fehlt », « kein Verbrauch »…).
//  Rien n'est recalculé, rien n'est inventé. Pur.
// ============================================================
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
/** Une Anfrage qui ne couvre plus sa Schicht (refusée, annulée) laisse la Fahrt proposable. */
const ERLEDIGT_OHNE_GELD = /abgelehnt|storniert|zurueckgezogen|geloescht/;

/**
 * @param z        la ligne du Mitarbeiter (zeileDesMitarbeiters) ou null
 * @param heute    ISO du jour (Berlin)
 * @param anfragen ses Anfragen (schichtId, status)
 * @returns { datumIso, baustelle, fahrten, km, eur, grund, schichtId } | null
 */
export function naechsteFahrtVorschlag(z, { heute = "", anfragen = [] } = {}) {
  if (!z || !Array.isArray(z.fahrten) || !heute) return null;
  const belegt = new Set((anfragen || []).filter((a) => a && a.schichtId && !a.deletedAt && !ERLEDIGT_OHNE_GELD.test(String(a.status || "").toLowerCase()))
    .map((a) => a.schichtId));
  const offen = z.fahrten.filter((f) => f && f.datumIso && f.datumIso >= heute && !belegt.has(f.schichtId))
    .sort((a, b) => a.datumIso.localeCompare(b.datumIso));
  if (!offen.length) return null;
  const tag = offen[0].datumIso;
  const fs = offen.filter((f) => f.datumIso === tag);
  const km = fs.every((f) => f.km != null) ? r1(fs.reduce((s, f) => s + f.km, 0)) : null;
  const eur = fs.every((f) => f.eur != null) ? r2(fs.reduce((s, f) => s + f.eur, 0)) : null;
  return { datumIso: tag, baustelle: fs[0].baustelle || "", fahrten: fs.length, km, eur,
    grund: eur == null ? ((fs.find((f) => f.grund) || {}).grund || "") : "", schichtId: fs[0].schichtId };
}
