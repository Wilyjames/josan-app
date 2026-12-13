// ============================================================
//  Z1 · N3 « reste Q2 », A5 = ligne 159 de C (13.12.2026) — CE QUE LES ÉVÉNEMENTS ONT DÉMARRÉ (clé n3:q2_reste_1213).
//  Quand un événement du journal arrive (Neuer Auftrag, Baustellenende, Aufnahme, Nachweis, Schicht ohne Besetzung, LN
//  abgelehnt), la porte serveur pose la proposition de l'Ablauf qui lui correspond (migration 20261213661000) ; le moteur
//  du Netz la démarre seul ou la laisse attendre son Ja selon les niveaux d'autonomie existants (paie : niveau 0, jamais).
//  Ce fichier lit n3_ereignis_starts_lesen (clé AUS ou profil principal hors GF / Administrator / Einsatzleitung : null,
//  aucun appel) et met chaque départ en mots allemands (pur). Aucun nom, aucun motif d'absence : il n'y en a pas.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";

export const ES_SCHALTER = "n3:q2_reste_1213";
export const ereignisStartAn = () => { try { return readFromKarte()[ES_SCHALTER] === "an"; } catch { return false; } };
/** Ceux qui décident des propositions du Netz : Geschäftsführung, Administrator, Einsatzleitung — profil PRINCIPAL. */
export const ES_LESER = Object.freeze(["chefin", "master", "einsatzleiter"]);
export const ereignisStartDarf = (drole) => ES_LESER.includes(String(drole || ""));

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** → null (clé AUS, profil hors liste : aucun appel) | { starts:[…] } | { fehler, code } */
export async function ereignisStartsLesen({ drole = "", rpc = echtesRpc, an = ereignisStartAn } = {}) {
  if (!an() || !ereignisStartDarf(drole)) return null;
  let d;
  try { d = await rpc("n3_ereignis_starts_lesen", {}); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
  if (!d || !Array.isArray(d.starts)) return { fehler: true, code: "" };
  return d;
}

/** L'événement, en allemand (jamais de santé : krankmeldung / arbeitsunfall ne démarrent rien). */
export const EREIGNIS_WORT = Object.freeze({
  neuer_auftrag: "Neuer Auftrag",
  baustellenende: "Baustellenende",
  aufnahme: "Aufnahme",
  nachweis_ablauf: "Nachweis läuft ab",
  ausfall: "Schicht ohne Besetzung",
  ln_abgelehnt: "LN abgelehnt",
});
export const ereignisWort = (art) => EREIGNIS_WORT[art] || "Ereignis";

const kurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}. ${m[4]}:${m[5]}` : ""; };

/** Le stand d'un départ, pour l'écran : { stand (ok|warn|info|offen), wort, satz }. */
export function startStand(s) {
  const x = s || {};
  if (x.gestartet) return { stand: "ok", wort: "Gestartet", satz: "Das Netz hat den ersten Schritt geöffnet — der Träger ist benachrichtigt." };
  if (x.stand === "angenommen") return { stand: "ok", wort: "Mit Ja bestätigt", satz: "Die Leitung hat Ja gesagt." };
  if (x.stand === "verworfen") return { stand: "offen", wort: "Abgelehnt", satz: "Die Leitung hat Nein gesagt — nichts wurde gestartet." };
  if (x.stand === "automatisch") return { stand: "offen", wort: "Vom Netz geschlossen", satz: "Das Ereignis ist erledigt oder nicht mehr da." };
  if (Number(x.stufe) === 0) return { stand: "warn", wort: "Nur mit Ja", satz: "Stufe 0: Lohn und Abwesenheit starten nie von selbst." };
  if (x.tun === "melden") return { stand: "info", wort: "Wartet auf Ja", satz: `Meldung an Schritt ${Number(x.nr) || 1} eines laufenden Ablaufs.` };
  return { stand: "warn", wort: "Wartet auf Ja", satz: "Die Stufe dieses Ablaufs erlaubt den Start ohne Ja noch nicht." };
}

/** La ligne de méta : l'événement · le geste · l'heure. */
export function startMeta(s) {
  const x = s || {};
  const geste = x.tun === "melden" ? `meldet Schritt ${Number(x.nr) || 1}` : "startet den Ablauf";
  return [ereignisWort(x.art), geste, kurz(x.am)].filter(Boolean).join(" · ");
}

/** La phrase de tête. */
export function startSatz(d) {
  const l = d && Array.isArray(d.starts) ? d.starts : [];
  if (!l.length) return "Noch kein Ereignis hat einen Ablauf angestoßen.";
  const gestartet = l.filter((s) => s.gestartet).length;
  const warten = l.filter((s) => !s.gestartet && (s.stand === "offen" || s.stand === "ohne")).length;
  const teile = [`${l.length} ${l.length === 1 ? "Ereignis hat seinen Ablauf" : "Ereignisse haben ihren Ablauf"} angestoßen`];
  if (gestartet) teile.push(`${gestartet} ${gestartet === 1 ? "läuft" : "laufen"}`);
  if (warten) teile.push(`${warten} ${warten === 1 ? "wartet" : "warten"} auf Ja`);
  return `${teile.join(" — ")}.`;
}
