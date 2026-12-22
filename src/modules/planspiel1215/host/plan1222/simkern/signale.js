// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES 46 SIGNAUX COMME ÉVÉNEMENTS (concept §6 ; PUR).
//  Chaque code de REGEL_ANKER (zwillingRegler/anker.js) a sa ligne ici (égalité prouvée par le banc) : soit il retire quelque
//  chose à une Schicht et devient un événement calculable, soit il n'en retire rien et on le DIT (« ohne Rechnung »), avec le
//  profil qui agit. Le texte est celui de l'app (lib/entscheidungen.js#regelVon). Lohn : jamais calculé.
//  Forme : [profil, art | null, glied?, bedingung?]
// ============================================================
import { regelVon } from "../../../../../lib/entscheidungen.js";

const OHNE = null;
export const SIGNALE = Object.freeze({
  schicht_problem: ["einsatzleiter", "stunden_offen", 4],
  schicht_unbestaetigt: ["einsatzleiter", "stunden_offen", 3],
  anforderung_ueberfaellig_bestaetigung: ["einsatzleiter", "stunden_offen", 3],
  tausch_offen: ["einsatzleiter", "ausfall"],
  abwesenheit_offen: ["verwaltung", "ausfall"],
  ma_nicht_planbar: ["verwaltung", "ausfall", 3, "person_regel"],
  pflicht_vor_einsatz: ["verwaltung", "ausfall", 3, "person_regel"],
  nachweis_laeuft_ab: ["verwaltung", "nachweis_ab"],
  einweisung_fehlt: ["qm", "stunden_offen", 4, "einweisung"],
  fahrzeug_tuev_laeuft_ab: ["fuhrpark", "tuev_ab"],
  fuehrerschein_laeuft_ab: ["fuhrpark", "fuehrerschein_ab"],
  fahrzeug_bedarf: ["fuhrpark", "stunden_offen", 4, "fahrzeug"],
  fahrt_nach_planaenderung: ["fahrgemeinschaft", "stunden_offen", 4, "fahrt"],
  unterkunft_fehlt: ["unterkunft", "stunden_offen", 4, "unterkunft"],
  material_nicht_bereit: ["material", "material_fehlt"],
  bestand_niedrig: ["material", "material_fehlt"],
  ln_fehlt: ["lnb", "stunden_offen", 5],
  ln_abgelehnt: ["lnb", "ln_abgelehnt", 5],
  ln_scan_ohne_zuordnung: ["lnb", "stunden_offen", 5],
  ln_freigabe_ohne_empfaenger: ["lnb", "stunden_offen", 5],
  ln_unterschrift_fehlt: ["lnb", "stunden_offen", 5],
  ln_ruecklauf_zu_pruefen: ["lnb", "stunden_offen", 5],
  ln_zuordnung_abweichung: ["lnb", "stunden_offen", 5],
  ln_korrektur_angefordert: ["lnb", "stunden_offen", 5],
  anforderung_ueberfaellig_ln: ["lnb", "stunden_offen", 5],
  rechnung_fehlt: ["projektmanager", "stunden_offen", 7],
  lv_alarm: ["projektmanager", OHNE],
  kraftstoff_offen: ["kraftstoff", OHNE], beleg_fehlt: ["kraftstoff", OHNE], anforderung_ueberfaellig_kraftstoff: ["kraftstoff", OHNE],
  aufgabe_ueberfaellig: ["teamleiter", OHNE], aufgabe_blockiert: ["teamleiter", OHNE], kette_schritt_wartet: ["teamleiter", OHNE],
  kontrolle_offen: ["verwaltung", OHNE], dokument_auffaelligkeit: ["verwaltung", OHNE], bericht_kritisch: ["qm", OHNE],
  nk_wirksamkeit_offen: ["qm", OHNE], nk_frist_ueberschritten: ["qm", OHNE], nk_bewertung_offen: ["qm", OHNE],
  material_rueckgabe_ueberfaellig: ["material", OHNE],
  anforderung_ueberfaellig_verfuegbarkeit: ["einsatzleiter", OHNE], anforderung_ueberfaellig_anschlaege: ["einsatzleiter", OHNE], anforderung_ueberfaellig_checkliste: ["einsatzleiter", OHNE],
  lohn_ist_abweichung: ["lohn", OHNE], lohn_abrechnung_ungesehen: ["lohn", OHNE], monat_nicht_abschliessbar: ["lohn", OHNE],
});
const ohneFelder = (o, weg) => Object.fromEntries(Object.entries(o).filter(([k]) => !weg.includes(k)));
const LOHN = new Set(["lohn_ist_abweichung", "lohn_abrechnung_ungesehen", "monat_nicht_abschliessbar"]);
/** Le texte de l'app pour ce signal. */
export const signalTitel = (code) => { try { const r = regelVon(code); return (r && (r.text || r.titel)) || "Offener Fall"; } catch { return "Offener Fall"; } };

/** Un cas qui ne retire rien à une Schicht : dit, jamais chiffré. */
export const ohneRechnung = (profil, titel, lohn = false) => ({ ohneRechnung: true, profil, titel, satz: lohn ? `${titel}. Der Lohn wird hier nie gerechnet.` : profil ? `${titel}. Das kostet keine Schicht, es wartet auf eine Person im Büro.` : `${titel}. Das kostet keine Schicht.` });
/** Une ligne de table → l'événement qu'elle devient. */
export const zeileAlsEreignis = (e, [profil, art, glied, bedingung], titel) => ({ ereignis: { ...ohneFelder(e, ["art", "code"]), art, signal: e.code, signalTitel: titel, ...(glied ? { glied } : {}), ...(bedingung ? { bedingung } : {}), profil } });

/** → null (code inconnu) | { ohneRechnung, titel, satz, profil } | { ereignis } */
export function signalAlsEreignis(e) {
  const z = Object.prototype.hasOwnProperty.call(SIGNALE, String(e && e.code)) ? SIGNALE[e.code] : null;
  if (!z) return null;
  const [profil, art] = z, titel = signalTitel(e.code);
  if (!art) return ohneRechnung(profil, titel, LOHN.has(e.code));
  return zeileAlsEreignis(e, z, titel);
}
