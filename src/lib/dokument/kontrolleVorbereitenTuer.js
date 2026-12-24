// FAUTE-A2-partiels-06 (audit 13.11) — LE DROIT C9 « sonder.kontrolle_vorbereiten » POSE SON KONTROLLBOGEN.
// QCM C9 (migration 20261031137000 ; rechteKatalog.js:158) : « … legt ihn ab, auch ohne das Schreibrecht
// „Dateien & Postfach“ » — EL, QM, Projektmanager. La porte `nachfuehren` (ablage.js) était sous
// torWache("dateien") sans exception : QM et PM refusés, le droit était mort (le serveur aussi : 000800).
// INTERRUPTEUR AUS `dokumente:kontrolle_vorbereiten` — le MÊME que la base (000800, forme « schalter » = "ein") ;
// l'écran accepte « an » ET « ein » (comme lnOrdre.js). AUS : rien ne change (la porte juge « dateien » seul).
// Runbook : docs/schalter/dokumente-kontrolle-vorbereiten.md.
import { hatRecht } from "../rechte.js";
import { schalterAn, readFromKarte } from "../../data/backendFlag.js";
import { verlaufAkteur } from "../verlauf.js";
import { darfSchreiben, DROLE_LABEL, schreibRechteAktuell, schreibRollen } from "../roles.js";

export const KONTROLLE_VORBEREITEN_SCHALTER = "dokumente:kontrolle_vorbereiten";
export const KONTROLLBOGEN_VORLAGE = "JOS-QM-FB-IBK-001";   // = lib/kontrolle.js KONTROLLE_VORLAGE_ID (pas d'import : ablage.js le charge tôt)

let ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function kontrolleVorbereitenSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
export function kontrolleVorbereitenAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(KONTROLLE_VORBEREITEN_SCHALTER) === true || readFromKarte()[KONTROLLE_VORBEREITEN_SCHALTER] === "ein"; } catch { return false; }
}

/** Le profil de la session porte-t-il C9, interrupteur AN ? (sans regarder la vorlage) */
export function c9Sitzung() {
  if (!kontrolleVorbereitenAn()) return false;
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  return !!drole && hatRecht("sonder.kontrolle_vorbereiten", drole);
}

/** Ce droit ouvre `nachfuehren` pour le Kontrollbogen seul : vrai = une AUTRE vorlage, par une session qui n'a pas « dateien ». */
export function c9Fremd(vorlage) {
  if (String(vorlage || "") === KONTROLLBOGEN_VORLAGE || !c9Sitzung()) return false;
  return !darfSchreiben("dateien", String(verlaufAkteur().drole).trim(), schreibRechteAktuell());
}

/** Qui peut poser le Kontrollbogen, quand cette session ne le peut pas : les noms des profils. `null` = elle le peut, ou aucune session n'est connue (la porte juge). */
export function bogenAndereLegen() {
  const a = verlaufAkteur(), drole = a && a.drole ? String(a.drole).trim() : "";
  if (!drole || c9Sitzung() || darfSchreiben("dateien", drole, schreibRechteAktuell())) return null;
  return schreibRollen("dateien", schreibRechteAktuell()).filter((r) => r !== drole).map((r) => DROLE_LABEL[r] || r);
}
