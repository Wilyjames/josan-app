// ============================================================
//  T25 v3 (12.11.2026) — LA RESTAURATION DEMANDE UN OUI QUAND ELLE CHANGERAIT LES VERROUS DE PAIE.
//  Choix du propriétaire (M2 13:56Z) : une photo d'avant une clôture ROUVRIRAIT le Büro-Monat et
//  RETIRERAIT la Lohnfreigabe. Avant toute écriture, l'écran demande au serveur ce qui changerait
//  (`wiederherstellung_pruefen`, lecture seule, 431310 v3) et pose la question en allemand :
//  « Monat » et « MA-Ref » seulement — aucun nom, aucun montant.
//  NON → `null`, rien n'est lancé (DiagnoseView dit alors « es wurde nichts überschrieben »).
//  OUI → la restauration part sur une COPIE de la photo marquée SPERREN_BESTAETIGT (une clé Symbol : ni
//  JSON, ni Object.keys — rien de la marque n'est écrit nulle part) ; lib/backup.js la lit et envoie
//  p_sperren_bestaetigt. Les appels de DiagnoseView restent mot pour mot ceux d'avant (bancs H3, S13).
//  Pas de question : photo sans tables, démo, ou serveur sans la fonction (avant la pose de 431310 v3,
//  comme aujourd'hui). Toute AUTRE erreur arrête : on ne restaure pas à l'aveugle.
//  Fichier neuf : DiagnoseView est cité par ligne (même voie que wiederherstellungRueckfrage.js).
// ============================================================
import { frage } from "../../lib/frage.js";
import { DEMO, istGlobalDemo } from "../../lib/storage.js";

export const SPERREN_BESTAETIGT = Symbol.for("josan.sperrenBestaetigt");
export const SPERREN_FRAGE = "Wiederherstellung ändert Lohn-Sperren — trotzdem wiederherstellen?";
const OHNE_FUNKTION = (e) => !!e && (e.code === "PGRST202" || e.code === "42883" || e.status === 404);

/** Le serveur dit ce que la photo changerait aux verrous ; `null` = pas de question possible. */
export async function sperrenPruefen(sicherungId) {
  if (!sicherungId || DEMO || istGlobalDemo()) return null;
  const { supabase } = await import("../../supabase.js");
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("wiederherstellung_pruefen", { p_sicherung_id: sicherungId });
  if (error) { if (OHNE_FUNKTION(error)) return null; throw error; }
  return data || null;
}

/** Une ligne par changement, en allemand. */
export function sperrenText(p) {
  const l = [];
  for (const m of p.monate_wieder_offen || []) l.push(`Büro-Monat ${m} wird wieder geöffnet`);
  for (const m of p.monate_neu_geschlossen || []) l.push(`Büro-Monat ${m} wird geschlossen`);
  for (const f of p.freigaben_weg || []) l.push(`Lohnfreigabe ${f.monat} · MA-Ref ${f.mitarbeiter_ref} wird zurückgenommen`);
  for (const f of p.freigaben_neu || []) l.push(`Lohnfreigabe ${f.monat} · MA-Ref ${f.mitarbeiter_ref} wird wieder erteilt`);
  return l.join("\n");
}

/** `lauf(photo)` lance la restauration de `photo` ; rend son résultat, ou `null` si la personne dit NON. */
export async function mitSperrenRueckfrage(obj, lauf, { tt = (x) => x, fragen = frage, pruefen = sperrenPruefen } = {}) {
  const id = obj && obj.tabellenSicherungId;
  if (!id) return await lauf(obj);
  let p;
  try { p = await pruefen(id); }
  catch (e) { throw new Error(tt("Lohn-Sperren konnten nicht geprüft werden — es wurde nichts überschrieben") + ": " + String((e && e.message) || e)); }
  if (!p || !p.bestaetigung_noetig) return await lauf(obj);
  const ok = await fragen({ titel: tt(SPERREN_FRAGE), gefahr: true, text: sperrenText(p),
    details: tt("Die Sicherung stammt aus einem anderen Abrechnungsstand. Wird sie wiederhergestellt, ändern sich die oben genannten Monatsabschlüsse und Lohnfreigaben."),
    okLabel: tt("Trotzdem wiederherstellen") });
  if (!ok || (typeof ok === "object" && ok.ok === false)) return null;
  return await lauf({ ...obj, [SPERREN_BESTAETIGT]: true });
}
