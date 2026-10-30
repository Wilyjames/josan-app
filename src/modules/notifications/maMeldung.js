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
//  30.10.2026 · QCM Q-140 (N1) — UND DER SAKRA. « Urgence sur chantier :
//  prévenir aussi le Sakra » (Entscheid a). Der Notfall — und nur er — geht
//  zusätzlich an den Sakra DERSELBEN Schicht, unter seiner eigenen Adresse
//  `ma:<id>`. Wer das ist, sagt `woche.js#sakraOf` über `notfallSakra.js`;
//  dieses Modul kennt weiterhin kein einziges Profil und keine Funktion.
//  Der Teamleiter bleibt draußen: Q-141 (N2) sagt « Laisser ; vous pouvez
//  rendre le droit à l'écran Droits » — ein Recht, keine Glocke im Code.
//
//  DER TOAST. Er verspricht nur, was geschehen ist: `maMeldungSenden` sagt, ob
//  die Glocke angekommen ist; sonst steht die Meldung nur im Chat.
// ============================================================
import { schreibRollen, schreibRechteAktuell, istProfil } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";

export const MA_MELDUNG_PRAEFIX = "ma-meldung:";

/** Die drei Wege: Glocken-Typ, Priorität und Titel. */
export const MA_MELDUNG_ARTEN = Object.freeze({
  notfall: { typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort", anSakra: true },
  problem: { typ: "ma_problem", prioritaet: "wichtig", titel: "⚠ Problem auf der Baustelle" },
  absage: { typ: "ma_absage", prioritaet: "wichtig", titel: "✋ Absage einer Schicht" },
});

/** Die Profile, die eine Meldung des Mitarbeiters erreicht: wer den
 *  Einsatzplan schreibt. `rechte` = Überschreibung der Stammdaten (optional). */
export function maMeldungEmpfaenger(rechte = schreibRechteAktuell()) {
  return [...new Set(schreibRollen("plan", rechte).filter(istProfil))].sort();
}

/** Die Glocken einer Meldung, eine je Empfänger. Die Id ist abgeleitet
 *  (Meldung × Adresse): ein zweiter Versuch läutet nicht doppelt.
 *  `[]` ohne Art, ohne Meldungs-Id, ohne Text oder ohne Empfänger. */
export function maMeldungNotifs(art, { msgId, text, rollen, sakra } = {}) {
  const a = MA_MELDUNG_ARTEN[art];
  const id = clean(msgId);
  const t = clean(text);
  if (!a || !id || !t) return [];
  const adressen = (rollen || []).filter(Boolean).map((r) => "dispo:" + r);
  // Q-140 (N1) · « Urgence sur chantier : prévenir aussi le Sakra » — und nur
  // sie: Problem und Absage bleiben bei denen, die umplanen. Der Sakra kommt
  // als EIGENE Adresse dazu, mit derselben Id-Regel wie die anderen; ohne
  // ihn ist die Liste Zeile für Zeile die alte.
  const sakraId = a.anSakra ? clean(sakra && sakra.id) : "";
  if (sakraId) adressen.push("ma:" + sakraId);
  return adressen.map((an) => ({
    id: `${MA_MELDUNG_PRAEFIX}${id}:${an}`,
    an,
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
export async function maMeldungSenden(repo, art, { msgId, text, rechte, sakra } = {}) {
  let liste;
  // Q-140 (N1) : wer der Sakra dieser Schicht ist, weiß der Plan, nicht der
  // Knopf. Der Aufrufer darf ihn nennen; nennt er ihn nicht, sucht ihn das
  // Modul selbst (`notfallSakra.js`, best effort — eine Plan-Lesung, die
  // scheitert, hält den Notruf an die Einsatzleitung nicht auf).
  let sak = sakra;
  if (sak === undefined && MA_MELDUNG_ARTEN[art] && MA_MELDUNG_ARTEN[art].anSakra) {
    try {
      const { notfallSakraFinden } = await import("./notfallSakra.js");
      sak = await notfallSakraFinden();
    } catch (e) { console.warn("[ma] Notfall-Sakra", e); sak = null; }
  }
  try { liste = maMeldungNotifs(art, { msgId, text, rollen: maMeldungEmpfaenger(rechte), sakra: sak }); }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
  if (!liste.length || !repo || typeof repo.sendeAlle !== "function") return false;
  try { await repo.sendeAlle(liste); return true; }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
}
