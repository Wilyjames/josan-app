// AV-23 (TF-185) — LE PALIER J-7 N'EST PAS LE PALIER J-30.
//
// `dokumentAblaufMelden` posait « wichtig » sur toutes les cloches d'échéance
// non échues : J-30 et J-7 avaient la même priorité, le SOLL relève J-7.
// Le palier se lit dans l'id déterministe (`…:<stufe>`), posé par la porte.
// Règle : un palier numérique ≤ 7 monte de « wichtig » à « hoch ». Rien d'autre
// ne change (échu : déjà « hoch » ; J-30, J-14 : « wichtig »).
export const ABLAUF_HOCH_AB_TAGEN = 7;

export function ablaufStufeAusId(id) {
  const s = String(id || "").split(":").pop();
  return /^\d+$/.test(s) ? Number(s) : null;
}

export function ablaufPrioritaetSetzen(lot) {
  if (!Array.isArray(lot)) return lot;
  return lot.map((n) => {
    if (!n || n.typ !== "dokument_ablauf" || n.prioritaet !== "wichtig") return n;
    const st = ablaufStufeAusId(n.id);
    return st != null && st <= ABLAUF_HOCH_AB_TAGEN ? { ...n, prioritaet: "hoch" } : n;
  });
}
