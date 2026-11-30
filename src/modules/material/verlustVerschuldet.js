// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C14) — UNE PERTE « VERSCHULDET » VA À LA VERWALTUNG, AVEC SON COÛT.
//
//  LE CONSTAT : une perte de matériel se constate (Bestand abgeschrieben, Verlauf, cloche dispo:material)
//  et s'arrête là — personne n'apprend ce qu'elle coûte, ni qu'un porteur pourrait en répondre.
//  La propriétaire a suivi la recommandation du lot : sur une perte que le bureau qualifie de
//  « verschuldet », une cloche à la Verwaltung avec le coût de l'article ; la suite est une DÉCISION
//  HUMAINE (décision n°6 du 05.09 : « la retenue exige un accord écrit hors app »). JAMAIS de Lohnabzug
//  automatique : ce module n'écrit ni dans la paie, ni une dette, ni une retenue.
//
//  INTERRUPTEUR : read_from["material:verlust_verschuldet_1130"] = "an". AUS (absent) : la case n'est pas
//  peinte, rien ne part. Fiche : docs/schalter/material-verlust-verschuldet-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean, euro } from "../../lib/format.js";
import { zahlStreng } from "./logic.js";

export const VERLUST_VERSCHULDET_SCHALTER = "material:verlust_verschuldet_1130";
export function verlustVerschuldetAn(o = {}) {
  if (typeof o.an === "boolean") return o.an;
  try { return schalterAn(VERLUST_VERSCHULDET_SCHALTER) === true; } catch { return false; }
}
export const VERLUST_VERSCHULDET_TYP = "material_verlust_verschuldet";
export const verlustVerschuldetId = (ref) => `mat-verlust-verschuldet:${ref}`;

/** Le coût de la perte : prix de l'article × quantité, ou null si le prix n'est pas lisible. Pur. */
export function verlustWert(artikel, menge) {
  const p = zahlStreng(artikel && artikel.preis);
  const m = zahlStreng(menge);
  if (p == null || !Number.isFinite(p) || p < 0 || m == null || !Number.isFinite(m) || !(m > 0)) return null;
  return Math.round(p * m * 100) / 100;
}

/** LA CLOCHE À LA VERWALTUNG (pure). `ref` = l'id de l'écriture de perte (une perte, une cloche). */
export function verlustVerschuldetMeldung({ ref, artikel, menge, baustelle, traeger, grund, gemeldetVon } = {}) {
  if (!clean(ref) || !artikel || !clean(traeger)) return null;
  const wert = verlustWert(artikel, menge);
  const einheit = clean(artikel.einheit) || "Stück";
  return {
    id: verlustVerschuldetId(clean(ref)), an: "dispo:verwaltung", typ: VERLUST_VERSCHULDET_TYP, prioritaet: "wichtig",
    titel: "Materialverlust — als verschuldet gemeldet",
    text: `${clean(artikel.name) || "Material"} · ${clean(String(menge))} ${einheit}${clean(baustelle) ? " · " + clean(baustelle) : ""}`
      + ` · Wert ${wert == null ? "unbekannt (kein Preis hinterlegt)" : euro(wert)} · Träger: ${clean(traeger)}`
      + (clean(grund) ? ` · Grund: ${clean(grund)}` : "")
      + (clean(gemeldetVon) ? ` · gemeldet von ${clean(gemeldetVon)}` : "")
      + " — Entscheidung der Verwaltung: Ersatz nur mit schriftlicher Vereinbarung, kein automatischer Lohnabzug.",
  };
}

/** Après une perte ÉCRITE : si la case « verschuldet » est cochée (et l'interrupteur AN), la cloche part.
 *  Best-effort — la perte est déjà au Bestand ; un échec de la cloche se dit (false), il ne défait rien.
 *  Rend true si la Verwaltung a été informée. */
export async function verlustVerschuldetMelden({ an, verschuldet = false, ref, artikel, menge, baustelle, traeger, grund, gemeldetVon, glocke } = {}) {
  if (!verlustVerschuldetAn({ an }) || !verschuldet || !clean(traeger) || !glocke) return false;
  const n = verlustVerschuldetMeldung({ ref, artikel, menge, baustelle, traeger, grund, gemeldetVon });
  if (!n) return false;
  try { await glocke.sende(n); return true; } catch (e) { console.warn("[material] Verlust verschuldet", e); return false; }
}
