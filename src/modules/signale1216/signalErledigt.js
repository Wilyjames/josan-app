// ============================================================
//  UNE SEULE RÈGLE POUR « RÉGLÉ » (C2-STUFE4 avec C2-BLOCKADEN, 23.12.2026, ordre COORD2).
//  Réglé = l'affaire est réglée dans les données. Lire n'est pas régler. PUR : aucun écran, aucun réseau.
//   · Le serveur retire la Meldung quand le fait est réglé (zwilling_meldungen_erledigt, signale_faelle_zu_1223, et le geste de l'app) : elle n'arrive plus ici.
//   · Une Schicht passée : la Meldung qui la préparait n'a plus d'objet (SCHICHT_VORBEI). La page le voit tout de suite, sans attendre le serveur.
//   · Une Auskunft et une « info » : lues, elles ont fait leur travail. Une « info » n'a jamais de Frist.
//   · OHNE_SCHLUSS : aucune donnée de l'app ne dit quand c'est réglé, et la cloche n'offre que « lire » : lue = réglée. Le fait reste dans la Lage.
//   · Un message (chat, équipe, WhatsApp) : l'app le tient pour fini une fois lu (ereignisse.js, chatNachrichtNotifs) ; lu = réglé. Ce qui demande une réponse a sa propre sorte.
//   · Le reste : tant que rien ne l'a réglé, la Meldung reste, même lue. « kritisch » attend l'accusé.
// ============================================================
import { bekannterName, istAuskunft } from "./signalName.js";
import { isoDay, montagVonWeekTag, berlinTag } from "../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v).trim()), woerter = (s) => Object.freeze(s.trim().split(/\s+/));
/** Ce qui prépare UNE Schicht : le lendemain, plus rien à faire. La même liste est sur le serveur, signal_schicht_vorbei_typen (un banc compare). Ni accident, ni Problem, ni Krankmeldung. */
export const SCHICHT_VORBEI = woerter(`bestaetigung_erinnerung bestaetigung_offen bestaetigung_zurueckgenommen schicht_zuweisung schicht_kritisch schicht_abgelehnt_ohne_ersatz
  schicht_ohne_ersatz schicht_ohne_ersatz_eskalation team_posten_ohne_loesung planungsfall_offen verfuegbarkeit_anfrage verfuegbarkeit_beantwortet tausch_umsetzen fahrt_nach_planaenderung
  fahrgemeinschaft_abgelehnt fahrgemeinschaft_adresse_pruefen fahrgemeinschaft_bestaetigung_aufgehoben fahrgemeinschaft_fahrer_ausgefallen fahrgemeinschaft_fahrer_fehlt
  fahrgemeinschaft_fahrzeug_problem fahrgemeinschaft_passagier_offen fahrgemeinschaft_vorschlag material_geplant material_nicht_bereit unterkunft_bedarf_offen unterkunft_suche_offen v2_freigabe_neu_pruefen schicht_entfernt schicht_aenderung baustelle_storniert zuweisung_status`);
/** Rien dans l'app ne ferme ces sortes (relevé A5-CLOCHES-FERMETURE du 23.12.) : lire est le seul geste. Une sorte qui gagne une règle sort d'ici. */
export const OHNE_SCHLUSS = woerter(`adresse_pruefen assistent_wache_eingetreten aufgabe_organisation bericht_gemeldet buero_pruefung kraftstoff_fehlendes_geld kraftstoff_rueckzahlung
  krank_aus_durchfuehrung krank_im_urlaub ln_abgelehnt ln_abgelehnt_eskalation ln_akzeptanz_zurueck ln_akzeptiert ln_entkoppelt ln_eskalation ln_kw_geoeffnet ln_unterwegs_reexamen
  material_baustelle_entfallen material_offen_nach_austritt material_uebergabe_fehlgeschlagen material_verbrauch_abweichend nachtrag_abrechenbar psa_lieferung_storniert
  schicht_nicht_durchgefuehrt schicht_problem tankbeleg_differenz tankbeleg_korrektur urlaub_freigabe whatsapp_rueckmeldung
  chat_nachricht dispo_nachricht team_nachricht nachricht mitteilung whatsapp_eingang`);
const VORBEI = new Set(SCHICHT_VORBEI), OHNE = new Set(OHNE_SCHLUSS);

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); if (Number.isNaN(d.getTime())) return null; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagIso = (v) => (/^\d{4}-\d{2}-\d{2}/.exec(txt(v)) || [null])[0];
/** Le jour de la Schicht dont parle la Meldung (semaine « 23.11-29.11.26 » et jour 0 à 6 de son adresse) ; sans le jour, la fin de la semaine ; null si elle n'en dit rien. */
export function einsatzTag(z) {
  if (!z || typeof z !== "object") return null;
  const w = [z.weekTag, z.tag].find((x) => typeof x === "string" && /^\d/.test(x) && x.includes("-")), mo = w ? isoDay(montagVonWeekTag(w)) : tagIso(z.montag), nr = typeof z.tag === "number" ? z.tag : typeof z.d === "number" ? z.d : null;
  return mo ? plus(mo, nr != null && nr >= 0 && nr <= 6 ? nr : 6) : tagIso(z.datum) || null;
}
const prio = (m) => txt(m && m.prioritaet).toLowerCase();
/** Une « info » ne bloque jamais : elle attend d'être lue, sans Frist. */
export const nurInfo = (m) => prio(m) === "info";
/** Le chantier et le jour d'une Absage, écrits par l'app en tête du texte (« ✋ ABSAGE · Chantier · Di 22.12.: … »). La raison n'est jamais lue : elle peut parler de santé. */
export function absageVon(m) {
  const t = txt(m && m.typ) === "ma_absage" && /^✋\s*ABSAGE\s*·\s*(.*?)\s*·\s*[^·:]*?(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?(?=\D|$)/.exec(txt(m.text)); if (!t) return null;
  const d = new Date(m.created_at), da = Number.isNaN(d.getTime()) ? "" : berlinTag(d), z = (n) => String(n).padStart(2, "0"), am = (j) => `${j}-${z(t[3])}-${z(t[2])}`;
  if (!t[4] && !da) return null;
  let tag = t[4] ? am(t[4].length === 2 ? `20${t[4]}` : t[4]) : am(da.slice(0, 4)); if (!t[4] && tag < plus(da, -30)) tag = am(+da.slice(0, 4) + 1);   // envoyée en décembre pour janvier
  return { baustelle: t[1], tag };
}
/** Qui a envoyé un Notfall-Standort : son nom, écrit par l'app en tête du texte. */
export const notfallVon = (m) => (txt(m && m.typ) === "ma_notfall" && (/NOTFALL-STANDORT von (.+?): /.exec(txt(m.text)) || [])[1]) || null;
/** Après 30 jours, ces sortes ne sont plus une tâche en retard mais une Auskunft (COORD2, 23.12.) : le fait reste dans sa maison. */
const NACH_30 = new Set(["ln_unterwegs_reexamen", "ziel_rueckmeldung"]);
export function nurNochAuskunft(m, tag = berlinTag(new Date())) { const d = new Date(m && m.created_at); return NACH_30.has(txt(m && m.typ)) && !Number.isNaN(d.getTime()) && !!tag && berlinTag(d) < plus(tag, -30); }
/** « Daten für die Statistik unvollständig » parce que des Schichten ne sont pas confirmées : combien, et où (« [2026-11] Chantier: Datenqualität … — 5 Schichten nicht bestätigt … »). */
export function unbestaetigtVon(m) {
  const t = txt(m && m.typ) === "statistik_daten_unvollstaendig" ? txt(m.text) : "", n = /(\d+) Schichten nicht bestätigt/.exec(t);
  return n ? { zahl: +n[1], baustelle: (/^(?:\[[^\]]*\]\s*)?(.*?): Datenqualität/.exec(t) || [])[1] || "" } : null;
}
/** La Schicht que la Meldung préparait est passée (`tag` : le jour civil de Berlin). */
export function schichtVorbei(m, tag = berlinTag(new Date())) {
  const t = VORBEI.has(txt(m && m.typ)) ? einsatzTag(m.ziel) : (absageVon(m) || {}).tag;
  return !!t && !!tag && t < tag;
}
/** L'affaire est-elle réglée ? La seule réponse de la maison « Störungen », de la cloche et de la Sammelmeldung. */
export function erledigt(m, { tag } = {}) {
  if (!m) return false;
  if (m.bestaetigt_am || m.zurueckgezogen_am || schichtVorbei(m, tag)) return true;
  if (!m.gelesen_am || prio(m) === "kritisch") return false;
  const t = txt(m.typ);
  return nurInfo(m) || nurNochAuskunft(m, tag) || istAuskunft(t) || OHNE.has(t) || (!bekannterName(t) && prio(m) !== "");
}

// ---- La trace : « erledigt, von selbst, um HH:MM, weil … » ----------------------------------------------------------------------
/** Pourquoi, par sorte ; le mot du serveur (`daten.zurueck_weil`) passe devant. */
const WEIL = Object.freeze({ notenvorschlag_offen: "der Vorschlag entschieden ist", nachweis_eingereicht: "der Nachweis in der Akte liegt", ma_absage: "der Tag vorbei ist" });
const uhr = (v) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? null : new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d); };
/** La phrase d'une Meldung que le serveur a retirée parce que l'affaire est réglée ; null si une personne l'a fait, ou si ce n'était qu'un rangement. */
export function vonSelbstSatz(m) {
  const d = (m && m.daten) || {}, g = txt(d.zurueck_grund);
  if (!m || !m.zurueckgezogen_am || !["erledigt", "vorbei"].includes(g)) return null;
  const um = uhr(m.zurueckgezogen_am), weil = txt(d.zurueck_weil) || WEIL[txt(m.typ)] || (g === "vorbei" ? "der Tag vorbei ist" : "der Fall gelöst ist");
  return `Erledigt, von selbst${um ? `, um ${um} Uhr` : ""}, weil ${weil}`;
}
/** Die Kennung des Antrags, von dem eine Glocke spricht (« antrag:<id> », « antrag:<id>:p:<profil> ») ; eine andere Glocke : "". */
export const antragDerGlocke = (id) => (/^antrag:([^:]+)/.exec(String(id ?? "")) || [])[1] || "";
