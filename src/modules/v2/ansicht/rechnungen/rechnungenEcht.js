// ============================================================
//  V2 · ANSICHT · rechnungen/rechnungenEcht.js (compte 2, I161 ; déplacé I161e depuis gedaechtnis/lesen/ : un moteur L6 n'importe pas propagation/, architektur-16-1-2 règle 5) — LE LECTEUR RÉEL des factures pour R25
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
//  (« ohne bekannte Rechnung »).
//  I161c — ENCAISSEMENTS : la source réelle est le registre « Rechnungsausgang », clé KV `state:rechnreg` (app_state,
//  { stand, rows: [{ nr, brutto, eingB, eingNetto, offen, status }] }), SELECT seul, lisible sous les droits de lecture
//  déjà posés (20261103180000_s1_lesen_schreiben_schliessen.sql:198, dont ln.select). La table rechnung_register_zeilen n'est
//  JAMAIS lue : copie OBSOLÈTE, REVOKE anon/authenticated (20261104100000_audit_q7_tote_kopien_revoke.sql, « nicht lesen.
//  Wahrheit: state:rechnreg (rows) »). Base brute partout (eingB contre brutto) : on ne mélange jamais net et brut.
//  « Pas de double encaissement » mesuré : même facture deux fois « eingegangen » dans le registre ; plus encaissé que
//  facturé ; facture stornée (registre ou rechnungen.storno) avec un encaissement → signal, compté une seule fois.
//  Registre absent, illisible ou sans ligne → « Zahlungen: nicht gelesen », jamais 0 €.
//  Une table illisible OU VIDE → « nicht gelesen » (la RLS `ln.select` rend [] à qui n'a pas le droit : vide ne prouve rien).
//  Montants : profils Geld seulement (sonder.v2_betraege_sehen, comme propagation/geldAuftrag.js). Mitarbeiter et tout
//  autre profil : rien n'est lu. Ce fichier n'importe aucun fichier de paie (banc : graphe d'import parcouru).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js";
import { GELD_PROFILE } from "../../propagation/sichtbarkeit.js";
import { rechnungenAbgleichen } from "../../gedaechtnis/wirtschaft.js";

export const V2_RECHNUNGEN_ECHT = "concept:v2_rechnungen_echt_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const rechnungenEchtAn = () => an(V2_RECHNUNGEN_ECHT) && an(ECHTE_DATEN);
export const darfRechnungen = (profil) => { try { return rechtOderListe1219("sonder.v2_betraege_sehen", String(profil || "").trim(), GELD_PROFILE); } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";
export const KEIN_RECHT = "Keine Berechtigung für Rechnungen: hier wird nichts angezeigt.";
export const ZAHLUNGEN_TEXT = "Zahlungen: nicht gelesen (Rechnungsausgang nicht gelesen) · Erlös eingegangen: nicht gemessen · Doppelt berechneter Einsatz: nicht messbar (Zuordnung je Baustelle)";
export const REGISTER_KEY = "state:rechnreg";
const DOPPELT_EINSATZ = "Doppelt berechneter Einsatz: nicht messbar (Zuordnung je Baustelle)";
const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const cent = (v) => (zahl(v) == null ? null : Math.round(zahl(v) * 100));
const euro = (c) => `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const nrSchluessel = (v) => txt(v).replace(/\s+/g, " ").toUpperCase();

/** PUR : la valeur de `state:rechnreg` (objet ou JSON) → les encaissements mesurés et les signaux de double encaissement.
 *  `storniert` = numéros (rechnungen.storno). → { gelesen:false, text } | { gelesen:true, eingegangen, offen, ohneBetrag, hinweise, text } (centimes → €). */
export function zahlungenAusRegister(wert, { storniert = [] } = {}) {
  let reg = wert;
  if (typeof reg === "string") { try { reg = JSON.parse(reg); } catch { reg = null; } }
  const rows = reg && typeof reg === "object" && Array.isArray(reg.rows) ? reg.rows.filter((r) => r && txt(r.nr)) : [];
  if (!rows.length) return { gelesen: false, text: ZAHLUNGEN_TEXT };
  const storno = new Set(storniert.map(nrSchluessel));
  const jeNr = new Map(), hinweise = [];
  for (const r of rows) {
    const k = nrSchluessel(r.nr);
    (jeNr.get(k) || jeNr.set(k, []).get(k)).push(r);
  }
  let eingegangen = 0, offen = 0, ohneBetrag = 0, offenMessbar = true;
  for (const [k, liste] of jeNr) {
    const bezahlt = liste.map((r) => ({ r, c: cent(r.eingB) })).filter((x) => x.c != null && x.c > 0);
    if (liste.every((r) => cent(r.eingB) == null)) ohneBetrag += 1;
    const o = cent(liste[0].offen); if (o == null) offenMessbar = false; else offen += o;
    if (!bezahlt.length) continue;
    const einmal = Math.max(...bezahlt.map((x) => x.c));
    eingegangen += einmal;
    if (bezahlt.length > 1) hinweise.push({ code: "ZAHLUNG_DOPPELT_EINGEGANGEN", rechnungId: k, text: `Rechnung ${k}: ${bezahlt.length}-mal als eingegangen geführt (${bezahlt.map((x) => euro(x.c)).join(" + ")}): doppelter Zahlungseingang, zu prüfen; einmal gezählt.` });
    const brutto = cent(liste[0].brutto);
    if (brutto != null && einmal > brutto) hinweise.push({ code: "MEHR_EINGEGANGEN_ALS_BERECHNET", rechnungId: k, text: `Rechnung ${k}: ${euro(einmal)} eingegangen, ${euro(brutto)} berechnet: ${euro(einmal - brutto)} zu viel, zu erstatten oder zu klären.` });
    if (storno.has(k) || liste.some((r) => /storn/i.test(txt(r.status)))) hinweise.push({ code: "STORNIERT_UND_BEZAHLT", rechnungId: k, text: `Rechnung ${k}: storniert, aber ${euro(einmal)} eingegangen: doppelte Einnahme möglich, zu prüfen.` });
  }
  const stand = reg && txt(reg.stand) ? ` (Rechnungsausgang, Stand ${txt(reg.stand).slice(0, 10)})` : " (Rechnungsausgang)";
  const text = `Zahlungen${stand}: eingegangen ${euro(eingegangen)} brutto · offen ${offenMessbar ? euro(offen) : "nicht gemessen"} · ${jeNr.size} Rechnung${jeNr.size === 1 ? "" : "en"}`
    + (ohneBetrag ? ` · ${ohneBetrag} ohne Zahlungsbetrag (nicht gemessen)` : "")
    + ` · ${hinweise.length ? `${hinweise.length} Hinweis${hinweise.length === 1 ? "" : "e"} zum doppelten Zahlungseingang` : "kein doppelter Zahlungseingang"} · ${DOPPELT_EINSATZ}`;
  return { gelesen: true, eingegangen: eingegangen / 100, offen: offenMessbar ? offen / 100 : null, ohneBetrag, hinweise, text };
}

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
 *   | { aus: false, recht: true, gelesen: true, quellen, ergebnis, zahlungen: <texte>, zahlungsHinweise: [] }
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
  let reg = null;   // I161c : le registre Rechnungsausgang (app_state, une clé, SELECT seul)
  try {
    const { data, error } = await client.from("app_state").select("value").eq("key", REGISTER_KEY).maybeSingle();
    reg = error || !data ? null : data.value;
  } catch { reg = null; }
  const z = zahlungenAusRegister(reg, { storniert: rechnungen.filter((r) => r && r.storno === true).map((r) => txt(r.nummer) || txt(r.id)) });
  quellen[REGISTER_KEY] = z.gelesen ? "gelesen" : NICHT_GELESEN;
  // une facture lue sans aucune Zuordnung lisible : la facture est connue, ses imputations non
  const ergebnis = rechnungenAbgleichen(abgleichEingabe({ rechnungen, zuordnungen: zuordnungen || [] }));
  return { aus: false, recht: true, gelesen: true, quellen: { ...quellen, ...(zuordnungen ? {} : { rechnung_zuordnungen: NICHT_GELESEN }) }, ergebnis, zahlungen: z.text, zahlungsHinweise: z.gelesen ? z.hinweise : [] };
}
