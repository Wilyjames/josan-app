// ============================================================
//  SIGNALE · ALLE SICHTBAR (fenêtre DOSSIER, 18.12.2026 ; ordre du Chef « tous les Signale visibles », SIGNALE-SICHTBAR §3).
//  Clé concept:v2_signale_alle_1218 (AUS par défaut). Fiche : docs/schalter/concept-v2-signale-alle-1218.md.
//  « Meine Signale » (Mein Zwilling, anbindung.js meinZwillingSignale) listait les signaux par PROFIL du bureau : un signal
//  adressé à un RÔLE (traeger, auftraggeber, jedes, mitarbeiter) n'y figurait chez personne. Clé AN : il figure AUSSI chez le
//  profil BUREAU qui en est le porteur, lu dans le catalogue des Abläufe (le pas du signal) :
//    ① le profil du pas, s'il est du bureau ;  ② sinon le `nachfasser` du signal (le bureau qui relance) ;
//    ③ sinon les profils « auch » du pas, sans GF ni Admin (la GF : seulement sa propre décision) ;
//    ④ un signal sans pas, adressé à chacun pour lui-même (push_fehlt, dauerauftrag, nachricht) : chaque profil du bureau.
//  Un signal de Mitarbeiter sans porteur du bureau dans le catalogue reste où il est (liste SANS_BUERO_TRAEGER, décision).
//  C'est une liste de TYPES (nom, canal, moment) : aucune personne, aucun contenu de cloche, aucun motif d'absence, aucun
//  montant. Lohn : rien de plus (sa seule relance, inchangée). Un Mitarbeiter : rien de plus (Mein Zwilling est du bureau).
//  Table PRÉCALCULÉE (le catalogue n'entre pas dans le bundle) ; le banc prouve qu'elle est égale à la règle sur le catalogue.
//  Clé AUS : signaleFuerProfilAlle rend EXACTEMENT signaleFuerProfil (même tableau).
//  PUR : n'importe que la source unique et la carte des clés (sans import).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { SIGNALE, BUERO, signaleFuerProfil, signalAktiv } from "./signalPlan.js";

export const SIGNALE_ALLE_SCHALTER = "concept:v2_signale_alle_1218";
const OHNE = Object.freeze(["lohn"]);
const JEDES_BUERO = Object.freeze(BUERO.filter((p) => !OHNE.includes(p)));

/** Le porteur du bureau de chaque type adressé à un rôle (règle ①–④ ci-dessus, relue sur le catalogue par le banc). */
export const BUERO_TRAEGER = Object.freeze({
  // ① profil du pas
  unterkunft_freigegeben: ["unterkunft"], aufgabe_faellig: ["teamleiter"], aufgabe_blockiert: ["teamleiter"], aufgabe_info: ["teamleiter"],
  assistent_relais: ["teamleiter"], entscheidung_auftrag: ["einsatzleiter"],
  // ② nachfasser
  tankbeleg_mahnung: ["kraftstoff"], ln_unterschrift_fehlt: ["lnb"], material_rueckgabe_faellig: ["material"],
  // ③ « auch » du pas, sans GF ni Admin
  kraftstoff_entschieden: ["kraftstoff"], tankbeleg_rueckmeldung: ["kraftstoff"], tankbeleg_geprueft: ["kraftstoff"],
  fahrzeug_zuordnung: ["fuhrpark"], bestaetigung_erinnerung: ["einsatzleiter"],
  // ④ chacun pour lui-même, sans pas
  push_fehlt: JEDES_BUERO, dauerauftrag: JEDES_BUERO, nachricht: JEDES_BUERO,
});
/** Les types de Mitarbeiter dont le catalogue ne nomme aucun porteur du bureau : restent hors de Meine Signale (à décider). */
export const SANS_BUERO_TRAEGER = Object.freeze(["schicht_zuweisung", "schicht_aenderung", "schicht_erfasst", "checkin_erinnerung",
  "fahrgemeinschaft_info", "anforderung_erinnerung", "unterweisung_faellig", "psa_ausgabe", "antrag_entschieden", "material_info", "vertretung_meldet"]);

export function signaleAlleAn(an = schalterAn) {
  try { return an(SIGNALE_ALLE_SCHALTER) === true; } catch { return false; }
}

/** signaleFuerProfil + les types « rôle » dont ce profil du bureau est le porteur (clé AN). AUS → signaleFuerProfil tel quel. */
export function signaleFuerProfilAlle(profil, karte, an = schalterAn) {
  const basis = signaleFuerProfil(profil, karte);
  if (!Array.isArray(basis) || !signaleAlleAn(an) || !JEDES_BUERO.includes(profil)) return basis;
  const da = new Set(basis.map((s) => s.typ));
  const plus = SIGNALE.filter((s) => !da.has(s.typ) && signalAktiv(s, karte) && (BUERO_TRAEGER[s.typ] || []).includes(profil));
  return plus.length ? [...basis, ...plus] : basis;
}
