// ============================================================
//  Z1 · Konzept Zeile 201 (13.12.2026) — « Büro fehlt » dans le panneau « Was wäre wenn? » de la bande : la vorschau du
//  serveur (zwilling_szenario_vorschau, lecture seule) mise dans la forme commune du simulateur (vorschauZeilen).
//  Refus et erreurs : « nicht gelesen » en allemand (nichtGelesenText), jamais le message brut.
// ============================================================
import { vorschauZeilen } from "../leitstand/simulator.js";
import { VT, nichtGelesenText } from "./wasWaereJeAnsicht.js";

/** La réponse du serveur (« Büro fehlt ») dans la forme commune ; refus ou erreur : « nicht gelesen » en allemand, jamais brut. */
export function vertretungErgebnis(r, abwesend = []) {
  if (!(r && !r.fehler && r.heute && r.simuliert)) return { art: VT, fehler: "nicht_gelesen", zeilen: [], grund: nichtGelesenText(r) };
  const e = vorschauZeilen(VT, r);
  return e.betroffen && e.betroffen.length ? e : { ...e, betroffen: Array.isArray(abwesend) ? [...abwesend] : [] };
}
/** Lit la vorschau « vertretung » (lecture seule) ; une exception devient « nicht gelesen ». */
export async function vertretungRechnen(vorschau, abwesend) {
  let r;
  try { r = await vorschau(VT, { abwesend: Array.isArray(abwesend) ? abwesend : [], vertretung: {} }); } catch { r = { fehler: true, code: "" }; }
  return vertretungErgebnis(r, abwesend);
}

