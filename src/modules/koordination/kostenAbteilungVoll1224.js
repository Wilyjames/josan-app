// ============================================================
//  ÜBERWACHUNG · KOSTEN JE ABTEILUNG : ALLE Kosten von Fuhrpark und Material (A4, 24.12.2026). Clé `statistik:kosten_voll_1224`.
//  Mesuré au banc : la ligne Fuhrpark ne portait que les Kfz-Kosten (ni Pannen, ni Versicherungen), la ligne Material que le Mietmaterial.
//  Aucun calcul neuf : les positions de la Statistik (hooks.js, sammler.js), celles qui tombent dans la fenêtre.
//  Une prime étalée par mois compte au jour, comme dans la Rentabilität d'une semaine.
// ============================================================
import { kostenVollAn } from "../statistik/kostenVoll1224.js";
import { kostenAusFuhrpark } from "../statistik/hooks.js";
import { kostenAusEreignissen, kostenAusMaterial } from "../statistik/sammler.js";

export { kostenVollAn };
const tag = (s) => String(s || "").slice(0, 10), zahl = (iso) => Date.parse(`${iso}T00:00:00Z`) / 864e5;
function imFenster(k, p) {
  const ct = Math.round((+k.betrag || 0) * 100);
  if (k.monatsposten && k.von && k.bis) { const a = zahl(tag(k.von)), b = zahl(tag(k.bis)), n = Math.min(b, zahl(p.bis)) - Math.max(a, zahl(p.von)) + 1; return n > 0 ? ct * n / (b - a + 1) : 0; }
  const d = tag(k.datum); return d && d >= p.von && d <= p.bis ? ct : 0;
}
/** Dieselben Positionen, jede mit ihrem Teil in dieser Zeit (abteilungTeile1225.js). */
export const imZeitraum = (l, p) => l.map((k) => ({ k, betrag: imFenster(k, p) / 100 })).filter((x) => Math.round(x.betrag * 100));
export const fuhrparkPositionen = (fp) => [...kostenAusFuhrpark(fp), ...kostenAusEreignissen(fp)], materialPositionen = (m) => kostenAusMaterial(m);
const summe = (l, p) => Math.round(l.reduce((s, k) => s + imFenster(k, p), 0)) / 100;
export const fuhrparkVoll = (fp, p) => summe(fuhrparkPositionen(fp), p);
export const materialVerbrauchVoll = (material, p) => summe(materialPositionen(material), p);
