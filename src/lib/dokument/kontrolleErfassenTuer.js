// ============================================================
//  R34 · 27.10.2026 — DIE TÜR `dokumentAblage.kontrolleErfassen`.
//
//  Entscheid Koordinator (27.10.2026, Variante a) : Der Bogen
//  JOS-QM-FB-IBK-001 ist ein QM-Formular, und QM behält seine QM-Aufgaben.
//  Die digitale Erfassung schreibt daher, wer „dateien“ ODER „qm_freigabe“
//  hat — zwei BESTEHENDE Domänen, keine neue Permission. Vorbereiten und
//  Nachführen bleiben bei „dateien“ (unverändert).
//
//  WAS DIE TÜR ÄNDERT, und nur das : die Erfassungsfelder und -tabellen
//  (`lib/kontrolleErfassung.js`) eines Bogens dieser Vorlage. Alles andere
//  bleibt, wie es gespeichert ist — ein Profil, das nur über qm_freigabe
//  schreibt, kann so weder den Plan noch die Kopfangaben überschreiben.
//  Ein unterschriebener oder eingefrorener Bogen wird nicht berührt : es
//  braucht eine neue Version.
//
//  DAS RECHT WIRD HIER GEPRÜFT. Die beiden Wachen des Magasins (die innere
//  und die exportierte, die der Banc vergleicht) nennen die Tür daher in
//  `ohneWache` ; die Prüfung „dateien || qm_freigabe“ steht in dieser Tür,
//  mit derselben Refus-Form und derselben Spur (`zugriffVerweigert`).
// ============================================================
import { normDokument, refus, Z_UNTERSCHRIEBEN, Z_ARCHIVIERT } from "./objekt.js";
import { freigabeZuruecknehmen } from "./vertrauen.js";
import { darfSchreiben, schreibRechteAktuell, istProfil, DROLE_LABEL, SCHREIB_BEREICHE } from "../roles.js";
import { verlaufAkteur, zugriffVerweigert, akteurPerson } from "../verlauf.js";
import { tt } from "../../i18n.js";
import { ERFASSUNG_VORLAGE, erfassungUebernehmen } from "../kontrolleErfassung.js";

export const KONTROLLE_ERFASSEN_BEREICHE = Object.freeze(["dateien", "qm_freigabe"]);

/** `null` wenn die Person schreiben darf, sonst der Refus-Text (mit Spur). */
export function kontrolleErfassenWache() {
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  if (!drole || !istProfil(drole)) return null;      // wie torWache : hors session / kein Profil
  const rechte = schreibRechteAktuell();
  if (KONTROLLE_ERFASSEN_BEREICHE.some((b) => darfSchreiben(b, drole, rechte))) return null;
  const label = KONTROLLE_ERFASSEN_BEREICHE.map((b) => (SCHREIB_BEREICHE[b] && SCHREIB_BEREICHE[b].label) || b).join(" / ");
  const text = tt("Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben")
    .replace("{rolle}", DROLE_LABEL[drole] || drole).replace("{bereich}", label);
  try { zugriffVerweigert({ domaene: KONTROLLE_ERFASSEN_BEREICHE.join("|"), porte: "kontrolleErfassen", rolle: drole, grund: text }); }
  catch { /* une trace qui échoue ne change pas un refus */ }
  return text;
}

/** Die Tür selbst. `intern` : die Werkzeuge des Magasins (lies ; schreibe(liste, neu) = sSet mit nurDok, R3.3 P3 ; invalidate). */
export async function kontrolleErfassenTuer(dokument, { von = null } = {}, { lies, schreibe, invalidate }) {
  const nein = kontrolleErfassenWache();
  if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
  const d = normDokument(dokument);
  if (!d || !d.id) return { refus: refus("unbekanntes_dokument", { id: "" }) };
  const liste = await lies();
  const alt = liste.find((x) => x.id === d.id);
  if (!alt) return { refus: refus("unbekanntes_dokument", { id: d.id }) };
  if (alt.vorlage !== ERFASSUNG_VORLAGE) {
    return { refus: refus("keine_kontrolle", { text: "Diese Erfassung gilt nur für die Baustellenkontrolle." }) };
  }
  if (alt.zustand === Z_UNTERSCHRIEBEN || alt.zustand === Z_ARCHIVIERT) return { refus: refus("eingefroren", { zustand: alt.zustand }) };
  const altNorm = normDokument(alt);
  if (altNorm && altNorm.unterschriften.length) {
    return { refus: refus("inhalt_unterschrieben", { unterschriften: altNorm.unterschriften.length }) };
  }
  // NUR die Erfassung wandert : der gespeicherte Bogen, mit der Erfassung des neuen.
  const teil = erfassungUebernehmen(alt, d);
  const jetzt = new Date().toISOString();
  const kandidat = { ...alt, felder: teil.felder, tabellen: teil.tabellen };
  const zurueck = freigabeZuruecknehmen(kandidat, {
    am: jetzt, von: akteurPerson(von),
    grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
  });
  const neu = { ...(zurueck ? zurueck.dokument : kandidat), geaendertAm: jetzt };
  await schreibe(liste, neu);
  invalidate();
  return { dokument: neu, freigabeZurueckgenommen: zurueck ? zurueck.freigabe : null };
}
