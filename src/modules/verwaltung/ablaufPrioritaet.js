// AV-23 (VW-02, TF-185) — LE PALIER J-7 N'EST PAS LE PALIER J-30.
//
// `dokumentAblaufMelden` pose « wichtig » sur toutes les cloches d'échéance non
// échues : J-30 et J-7 ont la même priorité, alors que le SOLL relève J-7.
// Le palier se lit dans l'id déterministe (`…:<stufe>`), posé par la porte.
// Règle : un palier numérique ≤ 7 monte de « wichtig » à « hoch ». Rien d'autre
// ne change (échu : déjà « hoch » ; J-30, J-14 : « wichtig » ; une cloche d'un
// autre type ou d'une autre priorité n'est pas touchée).
//
// Posé au point d'ENVOI du lot, pas à la pose de chaque cloche, pour ne pas
// heurter les lignes de M1.ba-06 dans repository.js.
//
// Interrupteur AUS par défaut : le lot ressort octet pour octet. Fiche :
// docs/schalter/verwaltung-ablauf-j7-hoch.md
import { schalterAn } from "../../data/backendFlag.js";

export const ABLAUF_J7_HOCH_SCHALTER = "verwaltung:ablauf_j7_hoch";
export const ABLAUF_HOCH_AB_TAGEN = 7;

export function ablaufJ7HochAn() {
  try { return schalterAn(ABLAUF_J7_HOCH_SCHALTER); } catch { return false; }
}

export function ablaufStufeAusId(id) {
  const s = String(id || "").split(":").pop();
  return /^\d+$/.test(s) ? Number(s) : null;
}

export function ablaufPrioritaetSetzen(lot) {
  if (!ablaufJ7HochAn() || !Array.isArray(lot)) return lot;
  return lot.map((n) => {
    if (!n || n.typ !== "dokument_ablauf" || n.prioritaet !== "wichtig") return n;
    const st = ablaufStufeAusId(n.id);
    return st != null && st <= ABLAUF_HOCH_AB_TAGEN ? { ...n, prioritaet: "hoch" } : n;
  });
}
