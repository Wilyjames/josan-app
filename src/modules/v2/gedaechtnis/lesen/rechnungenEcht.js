// ============================================================
//  V2 · L6 GEDÄCHTNIS · lesen/rechnungenEcht.js (compte 2, I161, 19.12.2026) — LE LECTEUR RÉEL des factures pour R25
//  (concept §18.2 : « une facture couvre plusieurs vacations, puis un avoir intervient → justification des imputations,
//  traitement de l'avoir, absence de double encaissement »). wirtschaft.js (`rechnungenAbgleichen`) n'avait AUCUN lecteur réel.
//  Clé `concept:v2_rechnungen_echt_1219`, livrée AUS ; agit seulement avec `concept:v2_echte_daten_1217` AN.
//  AUS (l'une des deux) : `rechnungenEchtLesen` rend `{ aus: true }` SANS toucher le client. Aucun fichier de l'app n'importe
//  ce fichier : app identique à l'octet. Fiche docs/schalter/concept-v2-rechnungen-echt-1219.md.
//  Sources (tables existantes, SELECT seul, AUCUNE migration) — 20260717300000_p4_ln_re_tables.sql :
//   · rechnungen (:143) : id, nummer, betrag, storno — ni kunde, ni datum, ni auteur ;
//   · rechnung_zuordnungen (:167) : rechnung_id, baustelle_id, betrag_anteil, bestaetigt_am.
//  Règles (celles de wirtschaft.js) : une imputation n'existe que si une LIGNE CONFIRMÉE la porte (`bestaetigt_am` posé ;
//  un Vorschlag non confirmé n'impute rien) — la granularité réelle est « Baustelle · Rechnung » (pas la vacation : une
//  Baustelle facturée chaque mois n'est pas un doublon ; la double facturation d'une vacation est « nicht messbar ») ; une facture
//  `storno` = un avoir de son montant entier ; une facture de montant négatif = un avoir sans facture d'origine connue
//  (« ohne bekannte Rechnung ») ; il n'existe AUCUNE table des encaissements → « Zahlungen: nicht gelesen », jamais 0 €.
//  Une table illisible OU VIDE → « nicht gelesen » (la RLS `ln.select` rend [] à qui n'a pas le droit : vide ne prouve rien).
//  Montants : profils Geld seulement (sonder.v2_betraege_sehen, comme propagation/geldAuftrag.js). Mitarbeiter et tout
//  autre profil : rien n'est lu. Ce fichier n'importe aucun fichier de paie (banc : graphe d'import parcouru).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js";
import { GELD_PROFILE } from "../../propagation/sichtbarkeit.js";
import { rechnungenAbgleichen } from "../wirtschaft.js";

export const V2_RECHNUNGEN_ECHT = "concept:v2_rechnungen_echt_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const rechnungenEchtAn = () => an(V2_RECHNUNGEN_ECHT) && an(ECHTE_DATEN);
export const darfRechnungen = (profil) => { try { return rechtOderListe1219("sonder.v2_betraege_sehen", String(profil || "").trim(), GELD_PROFILE); } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";
export const KEIN_RECHT = "Keine Berechtigung für Rechnungen: hier wird nichts angezeigt.";
export const ZAHLUNGEN_TEXT = "Zahlungen: nicht gelesen (keine Zahlungstabelle) · Erlös eingegangen: nicht gemessen · Doppelt berechneter Einsatz: nicht messbar (Zuordnung je Baustelle)";
const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/** PUR : les lignes lues → l'entrée de `rechnungenAbgleichen` (zahlungen : aucune table → liste vide, dite non lue). */
export function abgleichEingabe({ rechnungen = [], zuordnungen = [] } = {}) {
  const bestaetigt = new Map();
  for (const z of zuordnungen) {
    if (!z || !txt(z.rechnung_id) || !txt(z.baustelle_id) || !z.bestaetigt_am) continue;
    (bestaetigt.get(txt(z.rechnung_id)) || bestaetigt.set(txt(z.rechnung_id), []).get(txt(z.rechnung_id))).push(z);
  }
  const nr = (r) => txt(r.nummer) || txt(r.id);
  const pos = (r, vorzeichen = 1) => (bestaetigt.get(txt(r.id)) || []).map((z) => ({ dienstId: `Baustelle ${txt(z.baustelle_id)} · Rechnung ${nr(r)}`, betrag: zahl(z.betrag_anteil) == null ? null : vorzeichen * zahl(z.betrag_anteil) }));
  const out = { rechnungen: [], gutschriften: [], zahlungen: [] };
  for (const r of rechnungen) {
    if (!r || !txt(r.id)) continue;
    const b = zahl(r.betrag);
    if (b != null && b < 0) { out.gutschriften.push({ id: nr(r), rechnungId: "", betrag: -b, positionen: pos(r, -1) }); continue; }
    out.rechnungen.push({ id: nr(r), betrag: b, positionen: pos(r) });
    if (r.storno === true) out.gutschriften.push({ id: `Storno ${nr(r)}`, rechnungId: nr(r), betrag: b, positionen: pos(r) });
  }
  return out;
}

/**
 * Lit les deux tables et rapproche. `client` = le client supabase de l'hôte (from().select()). → 
 *   { aus: true } | { aus: false, recht: false, text } | { aus: false, recht: true, gelesen: false, quellen, text }
 *   | { aus: false, recht: true, gelesen: true, quellen, ergebnis, zahlungen: ZAHLUNGEN_TEXT }
 */
export async function rechnungenEchtLesen(client, { profil = "" } = {}) {
  if (!rechnungenEchtAn()) return { aus: true };
  if (!darfRechnungen(profil)) return { aus: false, recht: false, text: KEIN_RECHT };
  const quellen = {};
  const sel = async (tabelle, spalten) => {
    try {
      const { data, error } = await client.from(tabelle).select(spalten);
      if (error || !Array.isArray(data) || data.length === 0) { quellen[tabelle] = NICHT_GELESEN; return null; }
      quellen[tabelle] = "gelesen"; return data;
    } catch { quellen[tabelle] = NICHT_GELESEN; return null; }
  };
  const rechnungen = await sel("rechnungen", "id,nummer,betrag,storno");
  const zuordnungen = rechnungen ? await sel("rechnung_zuordnungen", "rechnung_id,baustelle_id,betrag_anteil,bestaetigt_am") : null;
  if (!rechnungen) return { aus: false, recht: true, gelesen: false, quellen, text: `Rechnungen: ${NICHT_GELESEN}` };
  // une facture lue sans aucune Zuordnung lisible : la facture est connue, ses imputations non
  const ergebnis = rechnungenAbgleichen(abgleichEingabe({ rechnungen, zuordnungen: zuordnungen || [] }));
  return { aus: false, recht: true, gelesen: true, quellen: { ...quellen, ...(zuordnungen ? {} : { rechnung_zuordnungen: NICHT_GELESEN }) }, ergebnis, zahlungen: ZAHLUNGEN_TEXT };
}
