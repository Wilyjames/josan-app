// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — la Schicht de la Mappe qui est celle du héros de Heute.
//  Avant : « même id OU même Baustelle », la première de la liste — deux Schichten le même jour sur la même Baustelle
//  (matin / après-midi, la nuit d'hier encore en cours et celle de ce soir) donnaient l'A-Nr., les documents et le
//  matériel de l'AUTRE. L'id d'abord ; la Baustelle seulement quand aucun id ne correspond (Mappe ancienne, semis).
//  22.12.2026 : ce repli reste le MÊME JOUR. La Mappe ne porte que les Schichten d'aujourd'hui ; « Mein digitaler Zwilling »
//  demande aussi celle de demain, qui recevait alors le Material du jour (banc maHeute/__tests__/material-morgen-1222).
//  Pure. Banc : __tests__/audit1111-zwei-schichten-gleiche-baustelle.test.jsx.
// ============================================================
const andererTag = (a, b) => (a.weekTag != null && b.weekTag != null && String(a.weekTag) !== String(b.weekTag)) || (a.tag != null && b.tag != null && Number(a.tag) !== Number(b.tag));
export function mappeSchichtVon(mappe, s0) {
  if (!s0 || !mappe || !Array.isArray(mappe.schichten)) return null;
  const alle = mappe.schichten.filter((x) => x && x.einsatz);
  return alle.find((x) => s0.id != null && x.einsatz.id === s0.id) || alle.find((x) => x.einsatz.baustelle === s0.baustelle && !andererTag(x.einsatz, s0)) || null;
}
