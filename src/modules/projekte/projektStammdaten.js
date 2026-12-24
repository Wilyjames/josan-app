// ============================================================
//  P1-PROJEKTE (23.12.2026) — LES DONNÉES DE BASE D'UN PROJET SE CORRIGENT.
//  Titre, Kunde, Projekt-Nr., A-Nummern, Share-ID et SAP-Nr. ne se saisissaient qu'à la création : une faute de frappe dans la
//  Projekt-Nr. détachait toutes les Schichten du projet, et la seule issue était de le supprimer avec ses Nachträge.
//  Clé `projekte:stammdaten_bearbeiten_1223` (AUS = rien). PUR : la règle ; l'écriture passe par la porte `aendern` (droit `projekte`).
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js"; import { auftragssumme, auftragssummeAus } from "./auftragssumme1224.js";
export const STAMMDATEN_SCHALTER = "projekte:stammdaten_bearbeiten_1223";
export const stammdatenAn = () => { try { return schalterAn(STAMMDATEN_SCHALTER) === true; } catch { return false; } };
const FELDER = ["titel", "kunde", "pnr", "shareId", "sap"];
/** « A1, a1 , A2 » → ["A1", "A2"] (une A-Nummer une seule fois, casse ignorée comme gehoertZuProjekt). */
export const anrsAusText = (text) => { const da = new Set(); return String(text ?? "").split(",").map(clean).filter((x) => x && !da.has(x.toLowerCase()) && da.add(x.toLowerCase())); };
/** Les valeurs du formulaire telles qu'on les montre. */
export const stammdatenForm = (p) => ({ ...Object.fromEntries(FELDER.map((f) => [f, clean(p && p[f])])), anrs: ((p && p.anrs) || []).join(", "),
  summe: auftragssumme(p) == null ? "" : String(auftragssumme(p)) });   // P1 24.12 : « Auftragssumme (netto) », rangée dans `erloes` (la marge la lit)
/**
 * Le patch d'une saisie : une FONCTION du projet relu (porte `aendern`), qui ne porte que les champs changés depuis
 * l'ouverture : la correction d'un collègue sur un autre champ reste. null = rien n'a changé.
 */
export function stammdatenPatch(start, form) {
  const neu = {};
  for (const f of FELDER) if (clean(form[f]) !== clean(start[f])) neu[f] = clean(form[f]);
  const vor = anrsAusText(start.anrs), jetzt = anrsAusText(form.anrs);
  const anrsNeu = JSON.stringify(vor) !== JSON.stringify(jetzt);
  const summeAlt = auftragssummeAus(start.summe), summeNeu = auftragssummeAus(form.summe);   // illisible : une erreur, dite à l'écran, rien ne part
  if (summeNeu !== summeAlt) neu.erloes = summeNeu === "" ? null : summeNeu;
  if (!Object.keys(neu).length && !anrsNeu) return null;
  return (p) => {
    const aus = { ...neu };
    if (anrsNeu) {   // la différence, posée sur la liste relue : une A-Nummer ajoutée entre-temps par un autre reste
      const klein = (l) => new Set(l.map((x) => x.toLowerCase())); const v = klein(vor), j = klein(jetzt);
      const bleibt = (p.anrs || []).filter((a) => !v.has(clean(a).toLowerCase()) || j.has(clean(a).toLowerCase()));
      aus.anrs = anrsAusText([...bleibt, ...jetzt.filter((a) => !v.has(a.toLowerCase()))].join(","));
    }
    if (!clean("titel" in aus ? aus.titel : p.titel) && !clean("pnr" in aus ? aus.pnr : p.pnr)) throw new Error("Titel oder Projekt-Nr angeben");
    return aus;
  };
}
