// ============================================================
//  V2 · ÉCRANS · ergebnis/verlagert1220.js (compte 3, lot c3/v2-verlagert-1220, 20.12.2026) — concept 1.3 : « Le mois suivant, elle peut
//  savoir si les interventions répétées ont amélioré le service ou seulement déplacé les problèmes. » Clé concept:v2_verlagert_1220
//  (livrée AUS). Le jugement existe déjà (versprechen/versprechen.js `verbessertOderVerlagert`, sans appelant) ; ce module le met à
//  la portée de l'écran : deux bilans mensuels de même longueur → un verdict en nombres ET en Std., sans nom.
//  Entrée : { vormonat, folgemonat } = { wochen, probleme: [{ objekt, stunden? }] } (bilans déjà calculés) ; `behandelt` : objets visés.
//  AUS : `verlagertBild` rend null (rien à afficher). Pas de bilan, ou longueurs inégales : « nicht gemessen » / « nicht vergleichbar »,
//  jamais un verdict. Aucun nom d'objet n'est repris dans le texte ; aucun montant : des Std. et des nombres. PUR : aucune horloge.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verbessertOderVerlagert } from "../../versprechen/versprechen.js";

export const V2_VERLAGERT = "concept:v2_verlagert_1220";
export const verlagertAn = () => { try { return schalterAn(V2_VERLAGERT) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);
const de = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const monat = (m) => (m && typeof m === "object" && Array.isArray(m.probleme) ? m : null);

/** Std. des problèmes (sur les objets traités, ou les autres) — null si une valeur manque : jamais 0 inventé. */
function stunden(probleme, b, drin) {
  const l = liste(probleme).filter((e) => b.has(txt(e.objekt)) === drin);
  return l.every((e) => Number.isFinite(e.stunden)) ? Math.round(l.reduce((s, e) => s + e.stunden, 0) * 10) / 10 : null;
}

/**
 * @returns null (clé AUS) ou { urteil, text, zahlen, stunden: { senkung, anstieg } | null, zeilen: [texte] }
 */
export function verlagertBild({ vormonat = null, folgemonat = null, behandelt = [] } = {}, { an = verlagertAn } = {}) {
  if (!an()) return null;
  const v = monat(vormonat), n = monat(folgemonat);
  const r = verbessertOderVerlagert({ vorher: v && v.probleme, nachher: n && n.probleme, behandelt, wochenVorher: v ? v.wochen : null, wochenNachher: n ? n.wochen : null });
  if (!r.zahlen) return Object.freeze({ urteil: r.urteil, text: r.text, zahlen: null, stunden: null, zeilen: [r.text] });
  const b = new Set(liste(behandelt).map(txt));
  const bv = stunden(v.probleme, b, true), bn = stunden(n.probleme, b, true), av = stunden(v.probleme, b, false), an2 = stunden(n.probleme, b, false);
  const std = [bv, bn, av, an2].every((x) => x !== null) ? { senkung: Math.round((bv - bn) * 10) / 10, anstieg: Math.round((an2 - av) * 10) / 10 } : null;
  const zeilen = [r.text, std ? `In Std.: ${de(std.senkung)} Std. weniger an den behandelten Stellen, ${de(std.anstieg)} Std. mehr an anderen` : "Std. nicht für alle Problemstellen gelesen"];
  return Object.freeze({ urteil: r.urteil, text: r.text, zahlen: r.zahlen, stunden: std, zeilen });
}
