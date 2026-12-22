// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES PASTILLES EN ROUTE de la ville (PL.appLeben().zuege), jugées par le modèle. PUR.
//  La ville dessine déjà un petit train devant le profil qui a le pas. Ici on corrige seulement ce qu'il DIT : rouge = bloqué,
//  jaune = en retard, vert = court, avec le motif ; et on ajoute les Ketten du code, que la ville ne montrait pas.
//  Lohn : jamais. Un Vorgang sans bâtiment connu n'est pas posé (il reste dans « Läuft »).
// ============================================================
export const MAX_PASTILLEN = 24;
const FARBE = Object.freeze({ rot: "eng", orange: "zb", gruen: "ok" });

export function pastillen(alt, punkte, hatOrt) {
  if (!alt || !alt.gelesen || !Array.isArray(punkte)) return alt;
  const je = new Map((alt.zuege || []).map((z) => [z.key, z])), haus = (p) => p.find((x) => x !== "lohn" && hatOrt(`prof.${x}`)) || null;
  const zuege = [];
  for (const p of punkte) {
    if (p.lohn || zuege.length >= MAX_PASTILLEN) continue;
    const z = je.get(p.id), von = haus(p.schritt.profile) || (z ? z.von : null);
    if (!von) continue;
    const folgt = p.schritte.slice(p.schritt.position).find((s) => s.stand !== "erledigt");
    zuege.push({ ...(z || { key: p.id, nr: p.schritt.nr, seit: null, name: p.name, nach: folgt ? haus(folgt.profile) : null }),
      von, ort: `prof.${von}`, id: `vorgang.${p.id}`, zustand: FARBE[p.zustand], text: p.motive.length ? p.motive[0].titel : "läuft" });
  }
  return { ...alt, zuege };
}
