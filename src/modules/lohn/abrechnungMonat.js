// 24.12.2026 — LE MOIS PROPOSÉ AU DÉPÔT DES ABRECHNUNGEN. Le champ proposait le mois en cours : juste après la clôture de
// novembre, les bulletins de novembre partaient sous décembre si personne ne corrigeait. Un bulletin arrive après son mois :
// le mois passé est proposé tant qu'il manque à quelqu'un, ensuite le mois en cours. Ce n'est qu'une proposition, le champ reste libre.

const vormonat = (m) => { const [j, mo] = m.split("-").map(Number); return mo === 1 ? `${j - 1}-12` : `${j}-${String(mo - 1).padStart(2, "0")}`; };
const imDienst = (p, m) => !(String(p.eintritt || "").slice(0, 7) > m) && !(p.austritt && String(p.austritt).slice(0, 7) < m);
export function abrechnungMonat(heuteMonat, abrechnungen, personal) {
  if (!/^\d{4}-\d{2}$/.test(String(heuteMonat || ""))) return heuteMonat;
  const m = vormonat(heuteMonat), da = new Set((Array.isArray(abrechnungen) ? abrechnungen : []).filter((l) => l && l.monat === m).map((l) => l.maId || l.name));
  const fehlt = (Array.isArray(personal) ? personal : []).some((p) => p && !da.has(p.id) && !da.has(p.name) && imDienst(p, m));
  return fehlt ? m : heuteMonat;
}
