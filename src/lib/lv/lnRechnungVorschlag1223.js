// ============================================================
//  P4-LN-AUTO (23.12.2026) — LE NUMÉRO DE FACTURE D'UN LN NE SE TAPE PAS DEUX FOIS.
//  Le LN-Management confirme la facture au Kasten (state:rechnungzuordnung, clé « <semaine>|<bloc> »). Le LN de projet porte ses
//  Kästen (`baustelle`, `baustellen`), l'Abruf du LV porte son LN (`ausLn.dokId`, sinon la LN-Nr.) : le numéro se déduit.
//  PUR, rien n'est écrit : l'écran PROPOSE, une personne reprend. Plusieurs numéros possibles, ou aucun : pas de proposition.
//  Clé CLIENT `projekte:abruf_rechnung_vorschlag_1223`, AUS par défaut. Fiche : docs/schalter/projekte-abruf-rechnung-vorschlag-1223.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ABRUF_RECHNUNG_SCHALTER = "projekte:abruf_rechnung_vorschlag_1223";
export const abrufRechnungVorschlagAn = () => { try { return schalterAn(ABRUF_RECHNUNG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim());

/** La facture confirmée des Kästen du LN de cet Abruf, ou null (Abruf déjà facturé, LN inconnu, zéro ou plusieurs numéros). */
export function rechnungFuerAbruf(abruf, { dokumente = [], zuordnung = {}, projektId = "" } = {}) {
  if (!abruf || txt(abruf.rechnungNr) || !txt(abruf.ln)) return null;
  const id = txt(abruf.ausLn && abruf.ausLn.dokId);
  const doks = (Array.isArray(dokumente) ? dokumente : []).filter((d) => d && txt(d.lnProjekt) && txt(d.lnProjekt) === txt(projektId)
    && ((id && txt(d.id) === id) || txt(d.lnNummer) === txt(abruf.ln)));
  const kaesten = new Set(doks.flatMap((d) => [d.baustelle, ...(Array.isArray(d.baustellen) ? d.baustellen : [])]).map(txt).filter(Boolean));
  const nummern = new Set();
  for (const k of kaesten) {
    const z = zuordnung && zuordnung[k];
    if (z && z.bestaetigt && !z.abgelehnt && txt(z.nr)) nummern.add(txt(z.nr));
  }
  return nummern.size === 1 ? [...nummern][0] : null;
}

/** L'id du projet qui porte ce Los, ou « » (aucun, ou plusieurs : on ne devine pas). */
export function projektZumLos(projekte, losId) {
  const p = (Array.isArray(projekte) ? projekte : []).filter((x) => x && txt(losId) && (Array.isArray(x.lose) ? x.lose : []).some((l) => l && txt(l.id) === txt(losId)));
  return p.length === 1 ? txt(p[0].id) : "";
}

/** L'updater pour la porte du Los : ne touche que CETTE LN-Nr., et seulement si elle n'a toujours pas de facture. */
export const rechnungUebernehmen = (ln, nr) => (los) => ({ ...los,
  abrufe: (Array.isArray(los && los.abrufe) ? los.abrufe : []).map((a) => (a && txt(a.ln) === txt(ln) && !txt(a.rechnungNr) ? { ...a, rechnungNr: txt(nr) } : a)) });
