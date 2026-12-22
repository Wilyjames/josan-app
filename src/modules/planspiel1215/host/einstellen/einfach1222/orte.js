// EINSTELLEN EINFACH 1222 — quel lieu de réglage correspond à ce qui est ouvert (PUR). Rien trouvé : [] (aucun bloc, jamais un lieu deviné).
const DIREKT = /^(?:g[1-7]|bed\.[a-z_]+|prof\.[a-z_]+|abl\.[a-z0-9_]+|kat\.[A-Za-z0-9_:.-]+)$/;
// l'intérieur d'un domaine de l'app → le maillon ou la condition qu'il porte ; Lohn : aucun
const DOMAENE = Object.freeze({ wochenplan: "g2", berichte: "g5", projekte: "g7", fuhrpark: "bed.fahrzeug", material: "bed.material", unterkunft: "bed.unterkunft",
  verwaltung: "bed.person_regel", kraftstoff: "bed.kraftstoff", qm: "bed.einweisung" });
const txt = (v) => (v == null ? "" : String(v).trim());

/** `id` : l'élément de la ville ouvert (premier niveau seulement) ; `ergebnis` : ce que l'intérieur a lu ({ domaene, ziel | ref, modell }). */
export function orteInnen(id, ergebnis) {
  const e = ergebnis || {}, m = e.modell || {}, d = txt(e.domaene || m.domaene), z = txt(m.ziel || e.ziel), aus = [];
  if (DIREKT.test(txt(id))) aus.push(txt(id));
  if (d === "baustelle" && z) aus.push(`proj.${z}`);   // le nom du carnet : la clé que l'app compare elle-même
  if (d === "ablauf" && z) aus.push(`abl.${z}`);
  if (d === "profil" && /^[a-z_]+$/.test(z)) aus.push(`prof.${z}`);
  if (DOMAENE[d]) aus.push(DOMAENE[d]);
  return [...new Set(aus)];
}

const WENN = Object.freeze({ person: "prof.einsatzleiter", fahrzeug: "bed.fahrzeug", bett: "bed.unterkunft", nachweis: "bed.person_regel", auftrag: "g2", baustelle: "g2", frist: "g3" });
/** Les lieux d'un résultat « Wenn? », selon les événements joués ; deux au plus. */
export const orteWenn = (ereignisse) => [...new Set((ereignisse || []).map((e) => WENN[e && e.art]).filter(Boolean))].slice(0, 2);
