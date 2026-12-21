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
import { freigabeZuruecknehmen, istUnterwegs } from "./vertrauen.js";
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
export async function kontrolleErfassenTuer(dokument, { von = null, schalter = null } = {}, { lies, schreibe, invalidate }) {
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
  // ------------------------------------------------------------
  //  l-revue-b (11.11.2026) — ET LE BOGEN DÉJÀ PARTI.
  //
  //  Cette porte refusait le Bogen SIGNÉ et le Bogen CLOS, et son en-tête
  //  promet : « es braucht eine neue Version ». Elle ne regardait pas le Bogen
  //  PARTI — ni la marque de distribution (`versenden`, `teilen`), ni l'état
  //  `gesendet`, que « Als gesendet markieren » pose pour « ein Dokument, das
  //  außerhalb der App verschickt wurde (E-Mail, Papier) ». La saisie d'un
  //  Bogen envoyé au client et pas encore signé se réécrivait donc EN PLACE,
  //  sous le même numéro de version : la feuille que le client a en main et
  //  celle que la maison garde divergeaient. §6.1 l'interdit mot pour mot, et
  //  c'est la même faute que n°39 corrige dans `korrigieren` — par une AUTRE
  //  porte, d'où la règle à UN corps (`vertrauen.js#istUnterwegs`).
  //
  //  POURQUOI UN REFUS ET PAS UNE VERSION. `korrigieren` sait tirer la version
  //  suivante ; cette porte-ci n'a aucun chemin de version, et lui en
  //  inventer un ferait une porte neuve — ce n'est pas une correction. Elle
  //  refuse donc NOMMÉE, avec la phrase que son en-tête donne déjà aux deux
  //  autres cas, et sous son propre code : le Bogen n'est pas CLOS, il est
  //  PARTI, et l'écran doit envoyer vers une version neuve, pas vers une
  //  autorisation.
  // ------------------------------------------------------------
  if (await strengAktiv({ schalter }) && istUnterwegs(alt)) return { refus: refus("schon_unterwegs", { zustand: alt.zustand, verteilt: !!alt.verteilt }) }; // sous schon_unterwegs_streng (fin de fichier)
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

// ------------------------------------------------------------
//  A.chef-lib, 11.11.2026 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) —
//  le refus `schon_unterwegs` de `kontrolleErfassenTuer` RETIRE un geste que des écrans
//  empruntent : il vit donc sous l'interrupteur commun `schon_unterwegs_streng`,
//  ÉTEINT par défaut (cf. schonUnterwegsStreng.js). Import placé ici (les imports
//  ESM sont remontés : sa place dans le fichier ne change rien à l'ordre de chargement).
// ------------------------------------------------------------
import { strengAktiv } from "./schonUnterwegsStreng.js";
