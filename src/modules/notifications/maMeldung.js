// ============================================================
//  30.10.2026 · K3-FIX-W1G-NOTFALL (Audit 01-B2) — NOTFALL, PROBLEM UND
//  ABSAGE DES MITARBEITERS LÄUTEN DIE GLOCKE.
//
//  DER BEFUND. Die drei Knöpfe der MA-App („📍 Meinen Standort senden“,
//  „⚠ Problem auf dieser Baustelle melden“, „✋ Kann nicht — Einsatzleitung
//  informieren“) schrieben nur eine Zeile in `state:msgs`. Keine Glocke, kein
//  Push: die Einsatzleitung sah den Notfall erst, wenn sie die Mitteilungen
//  zufällig öffnete. Der Toast sagte trotzdem „Einsatzleitung & Cockpit sind
//  informiert“.
//
//  WER BENACHRICHTIGT WIRD — AUS DEN RECHTEN, NICHT AUS DEM CODE. Die Profile,
//  die den Einsatzplan schreiben dürfen (`schreiben.plan`: `role_permissions`,
//  sonst die Überschreibung der Stammdaten, sonst der Standard des Bereichs).
//  Sie planen um; sie sind die Einsatzleitung. Wird einem Profil das Recht
//  entzogen, schweigt seine Glocke am selben Tag, ohne Änderung am Code.
//
//  PUSH. Jede Zeile der Glocken-Tabelle geht über `push-dispatch` an die
//  Geräte ihres Empfängers; der Notfall mit Dringlichkeit `kritisch` (high).
//
//  DER TOAST. Er verspricht nur, was geschehen ist: `maMeldungSenden` sagt, ob
//  die Glocke angekommen ist; sonst steht die Meldung nur im Chat.
// ============================================================
import { schreibRollen, schreibRechteAktuell, istProfil } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";

export const MA_MELDUNG_PRAEFIX = "ma-meldung:";

/** Die drei Wege: Glocken-Typ, Priorität und Titel. */
export const MA_MELDUNG_ARTEN = Object.freeze({
  notfall: { typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort" },
  problem: { typ: "ma_problem", prioritaet: "wichtig", titel: "⚠ Problem auf der Baustelle" },
  absage: { typ: "ma_absage", prioritaet: "wichtig", titel: "✋ Absage einer Schicht" },
});

/** Die Profile, die eine Meldung des Mitarbeiters erreicht: wer den
 *  Einsatzplan schreibt. `rechte` = Überschreibung der Stammdaten (optional). */
export function maMeldungEmpfaenger(rechte = schreibRechteAktuell()) {
  return [...new Set(schreibRollen("plan", rechte).filter(istProfil))].sort();
}

/** Die Glocken einer Meldung, eine je Profil. Die Id ist abgeleitet
 *  (Meldung × Profil): ein zweiter Versuch läutet nicht doppelt.
 *  `[]` ohne Art, ohne Meldungs-Id, ohne Text oder ohne Empfänger. */
export function maMeldungNotifs(art, { msgId, text, rollen } = {}) {
  const a = MA_MELDUNG_ARTEN[art];
  const id = clean(msgId);
  const t = clean(text);
  if (!a || !id || !t) return [];
  return (rollen || []).filter(Boolean).map((r) => ({
    id: `${MA_MELDUNG_PRAEFIX}${id}:dispo:${r}`,
    an: "dispo:" + r,
    typ: a.typ,
    prioritaet: a.prioritaet,
    titel: a.titel,
    text: t.slice(0, 500),
    ziel: { view: "msgs" },
  }));
}

/** Sendet die Glocken. Rend `true`, wenn sie angekommen sind, sonst `false`
 *  (kein Empfänger, Netz, Server) — nie eine Ausnahme: die Chat-Zeile steht
 *  schon, und der Aufrufer sagt dem Mitarbeiter die Wahrheit. */
export async function maMeldungSenden(repo, art, { msgId, text, rechte } = {}) {
  let liste;
  try { liste = maMeldungNotifs(art, { msgId, text, rollen: maMeldungEmpfaenger(rechte) }); }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
  if (!liste.length || !repo || typeof repo.sendeAlle !== "function") return false;
  try { await repo.sendeAlle(liste); return true; }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
}
