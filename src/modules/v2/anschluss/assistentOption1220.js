// ============================================================
//  V2 · ANSCHLUSS · assistentOption1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1163, 15-21) : « Puis-je prendre ce chantier lundi ? »
//  → « coût connu et validité de l'option ». Clé concept:v2_assistent_option_gueltig_1220, AUS par défaut : `mitOption` rend alors
//  la réponse reçue, MÊME OBJET (app identique à l'octet). AN : deux lignes en lecture seule sous la réponse du type
//  « baustelle_annehmen » — le coût de l'option et sa validité — lues sur `welt.option` si l'hôte de l'Assistent la fournit
//  ({ preis, gueltigBis: "AAAA-MM-JJ" }). Aujourd'hui l'hôte ne la fournit pas : « Preis nicht festgelegt » et « nicht gelesen »,
//  jamais un prix ni une date inventés. Aucun montant de paie, aucune écriture, aucun id. PUR (l'heure vient de welt.jetzt).
//  Fiche : docs/schalter/concept-v2-assistent-option-gueltig-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { preisText } from "../ansicht/euro1219.js";

export const OPTION_GUELTIG_SCHALTER = "concept:v2_assistent_option_gueltig_1220";
export const optionGueltigAn = () => { try { return schalterAn(OPTION_GUELTIG_SCHALTER) === true; } catch { return false; } };

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const ttmmjjjj = (iso) => { const m = ISO.exec(String(iso || "").trim()); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };

/** Les deux lignes (coût, validité) à partir de `welt.option` ; jamais de valeur sans source. → { zeilen: [string], fehlend: [string] } */
export function optionZeilen(welt) {
  const o = (welt && welt.option) || null;
  const preis = o && typeof o === "object" ? o.preis : null;
  const bis = o && typeof o === "object" ? ttmmjjjj(o.gueltigBis) : null;
  const preisZeile = preisText(preis);
  const fehlend = [];
  if (preisZeile === "Preis nicht festgelegt") fehlend.push("Preis der Option nicht festgelegt");
  if (!bis) fehlend.push("Gültigkeit der Option nicht gelesen");
  return { zeilen: [`Kosten der Option: ${preisZeile}`, `Gültigkeit der Option: ${bis ? `bis ${bis}` : "nicht gelesen"}`], fehlend };
}

/** La réponse du lecteur V2 (type « baustelle_annehmen ») avec les deux lignes ; clé AUS ou autre type → LA MÊME réponse (même objet). */
export function mitOption(antwort, typ, welt, an = optionGueltigAn) {
  if (!antwort || !typ || typ.typ !== "baustelle_annehmen" || antwort.gemessen !== true) return antwort;
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein) return antwort;
  const { zeilen, fehlend } = optionZeilen(welt);
  const ziel = antwort.ziel;
  const rahmen = antwort.rahmen ? { ...antwort.rahmen, fehlendeDaten: [...(antwort.rahmen.fehlendeDaten || []), ...fehlend] } : antwort.rahmen;
  return { ...antwort, zeilen: [...(antwort.zeilen || []), ...zeilen.map((text) => ({ text, ziel }))], rahmen };
}
