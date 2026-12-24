// ============================================================
//  T01 · ARBEITSUNFALL MELDEN + VERBANDBUCH (12.11.2026, M1.ba-04, file commune URGENT).
//  Pur : aucune I/O. Le serveur (20261113432240) rejuge tout ; ces règles ne servent
//  qu'à dire le refus À CÔTÉ du champ, avant l'envoi, avec les mêmes mots.
//
//  ART. 9 DSGVO — CE QUI SORT DU REGISTRE. Le Verbandbuch (Hergang, Körperteil,
//  Erste Hilfe, Arbeitsunfähigkeit) ne se lit que par verbandbuch_lesen
//  (lesen.verbandbuch : Verwaltung, Lohn). La cloche et le Verlauf, que
//  d'autres profils lisent, ne portent QUE le fait, le nom, la Baustelle et
//  l'heure : jamais le corps, jamais la Arbeitsunfähigkeit.
// ============================================================
import { berlinTag, berlinUhr } from "../antraege/logic.js";
import { anzeigeTag } from "../../lib/dates.js";
import { schalterAn } from "../../lib/schalterKarte.js";

/** « 12.11.2026 07:40 », heure de Berlin. */
export const wannText = (iso) => { const t = iso ? berlinTag(iso) : null; return t ? `${anzeigeTag(t)} ${berlinUhr(iso)}` : "—"; };

/** read_from["ma:arbeitsunfall"] = "an" (data/backendFlag.js#schalterAn). Absent = AUS. */
export const ARBEITSUNFALL_SCHALTER = "ma:arbeitsunfall";

export const PROBLEM_UNFALL = Object.freeze({ k: "unfall", t: "Arbeitsunfall / Verletzung", s: "an Verwaltung und Einsatzleitung · Verbandbuch" });

export const OHNE_NETZ_TEXT = "Ohne Netz kann die Unfallmeldung nicht gesendet werden — deine Eingabe bleibt stehen. Bitte mit Netz erneut senden. Bei einer schweren Verletzung sofort anrufen.";
export const GESENDET_TEXT = "Arbeitsunfall gemeldet — Verwaltung und Einsatzleitung sind informiert.";
// File hors ligne (warteschlange.js) : ce qui attend sur l'appareil le dit, sans un mot médical.
export const WARTET_UNFALL_TEXT = "Kein Netz: Die Unfallmeldung ist nur auf diesem Gerät gespeichert und wird automatisch gesendet, sobald Netz da ist. Bei einer schweren Verletzung sofort anrufen.";
export const WARTET_PANNE_TEXT = "Der Server antwortet gerade nicht: Die Unfallmeldung ist nur auf diesem Gerät gespeichert und wird automatisch gesendet, sobald er wieder antwortet. Bei einer schweren Verletzung sofort anrufen.";
export const PANNE_TEXT = "Der Server antwortet gerade nicht — deine Eingabe bleibt stehen. Bitte später erneut senden. Bei einer schweren Verletzung sofort anrufen.";
export const FOTO_SPAETER_TEXT = "Das Foto konnte ohne Netz nicht gespeichert werden — die Meldung geht ohne Foto. Bitte das Foto später der Verwaltung geben.";
export const WARTET_LISTE_TEXT = "Wartet auf Netz (nur auf diesem Gerät, nur für dich sichtbar)";
export const AU_HINWEIS = "Du bist arbeitsunfähig: bitte zusätzlich eine Krankmeldung schicken und dort „Arbeitsunfall“ ankreuzen.";

/** Le premier défaut du formulaire, `{ feld, text }`, ou null. Mêmes mots que le serveur. */
export function unfallFehler(f, jetzt = new Date()) {
  const x = f || {};
  const am = x.am ? new Date(x.am) : null;
  if (!am || Number.isNaN(am.getTime())) return { feld: "au-am", text: "Wann ist es passiert? Datum und Uhrzeit fehlen" };
  if (am.getTime() > jetzt.getTime() + 10 * 60e3) return { feld: "au-am", text: "Der Unfall liegt in der Zukunft — bitte Datum und Uhrzeit prüfen" };
  if (!String(x.baustelle || "").trim()) return { feld: "au-bs", text: "Auf welcher Baustelle? Baustelle fehlt" };
  if (!String(x.hergang || "").trim()) return { feld: "au-hg", text: "Was ist passiert? Bitte kurz beschreiben" };
  if (!String(x.koerperteil || "").trim()) return { feld: "au-kt", text: "Welcher Körperteil ist verletzt?" };
  if (typeof x.ersteHilfe !== "boolean") return { feld: "au-eh", text: "Erste Hilfe geleistet? Bitte Ja oder Nein" };
  if (typeof x.arbeitsunfaehig !== "boolean") return { feld: "au-au", text: "Arbeitsunfähig? Bitte Ja oder Nein" };
  return null;
}

/** La valeur d'un champ datetime-local « maintenant » (heure locale de l'appareil). */
export function jetztLokal(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Les cloches d'une déclaration : Verwaltung et Einsatzleitung, SANS rien de médical.
 *  CIBLES (train 37, M1.ba-19) : chaque `ziel` nomme une vue Disposition qui EXISTE et
 *  que le profil destinataire a dans son allow (roles.js) — banc
 *  interaktion.notif-ziele-existent ② ③.
 *   - Verwaltung → view « medizinisch » : c'est l'écran où le Verbandbuch est rendu
 *     (VerwaltungBereich, case "medizinisch"). Plus de `tab` : « tab » est l'espace
 *     des onglets Mitarbeiter, pas celui de la Disposition.
 *   - Einsatzleitung → view « plan » : « Einsatz prüfen » se fait dans la Planung ;
 *     « dispo » n'est pas une vue, et « plan » est dans STATS_BASE, donc ouvrable. */
export function unfallGlocken(r, opt) {   // opt.q5 (banc) : force la clé zwilling:q5_t7_1213 ; absent = lue
  if (!r || !r.id) return [];
  const wann = r.unfall_am ? wannText(r.unfall_am) : "";
  const text = [r.ma_name || "Ein Mitarbeiter", r.baustelle || "", wann].filter(Boolean).join(" · ");
  return [
    { an: "dispo:verwaltung", typ: "arbeitsunfall", prioritaet: "wichtig", id: `arbeitsunfall:${r.id}:verwaltung`,
      titel: "Arbeitsunfall gemeldet", text: text + " — Eintrag im Verbandbuch", ziel: { view: "medizinisch" } },
    { an: "dispo:einsatzleiter", typ: "arbeitsunfall", prioritaet: "wichtig", id: `arbeitsunfall:${r.id}:einsatzleiter`,
      titel: "Arbeitsunfall gemeldet", text: text + " — bitte Einsatz prüfen", ziel: { view: "plan" } },
    ...(q5UnfallAn(opt) ? unfallGlockenQ5(r) : []),
  ];
}

/** t7 · Q5 (13.12.2026, concept ch. 13, ligne « Arbeitsunfall », tableau 347) — clé zwilling:q5_t7_1213, AUS par défaut.
 *  AN : la QM (cause et mesure → « Abweichungen ») et le Fuhrpark (Verbandbuch, BG-Anzeige, véhicule → « Ereignisse »)
 *  apprennent aussi l'accident. Moins encore que les deux cloches d'hier : la Baustelle et l'heure, SANS nom ni rien de
 *  médical (art. 9 DSGVO) — ni l'un ni l'autre n'en a besoin pour agir. La part Geschäftsführung est au lot F5b. */
export const Q5_T7_SCHALTER = "zwilling:q5_t7_1213";
const q5UnfallAn = (opt) => (opt && typeof opt.q5 === "boolean" ? opt.q5 : (() => { try { return schalterAn(Q5_T7_SCHALTER) === true; } catch { return false; } })());
export function unfallGlockenQ5(r) {
  if (!r || !r.id) return [];
  const text = [r.baustelle || "", r.unfall_am ? wannText(r.unfall_am) : ""].filter(Boolean).join(" · ") || "Arbeitsunfall";
  return [
    { an: "dispo:qm", typ: "arbeitsunfall", prioritaet: "wichtig", id: `arbeitsunfall:${r.id}:qm`,
      titel: "Arbeitsunfall gemeldet", text: text + " — Ursache und Maßnahme festhalten", ziel: { view: "abweichungen" } },
    { an: "dispo:fuhrpark", typ: "arbeitsunfall", prioritaet: "wichtig", id: `arbeitsunfall:${r.id}:fuhrpark`,
      titel: "Arbeitsunfall gemeldet", text: text + " — Fahrzeug beteiligt? Verbandbuch und BG-Anzeige prüfen", ziel: { view: "fzereignis" } },
  ];
}

/** La trace du Verlauf : le fait, sans rien de médical. */
//  audit modA 08.12 : l'id de la trace est celle de la déclaration. Le rejeu (file hors ligne, `online` et l'ouverture
//  de la feuille en même temps, réponse perdue) rend la déclaration DÉJÀ posée (20261113432240 l.163) et rappelait
//  logEreignis : une seconde ligne « arbeitsunfall_gemeldet » pour un seul accident. Le Verlauf est idempotent par id.
export function unfallSpur(r) {
  return { ...(r && r.id ? { id: "arbeitsunfall_gemeldet-" + r.id } : {}), domaene: "arbeitsunfall", aktion: "arbeitsunfall_gemeldet", akteur: (r && r.ma_name) || null, rolle: "mitarbeiter",
    ref: { arbeitsunfallId: r && r.id, mitarbeiterId: r && r.ma_id }, details: r && r.baustelle ? "Baustelle: " + r.baustelle : null };
}

const jaNein = (b) => (b === true ? "ja" : b === false ? "nein" : "—");

/** Les colonnes du Verbandbuch (écran et PDF), dans l'ordre du registre papier. */
export const VERBANDBUCH_KOPF = ["Datum / Uhrzeit", "Name", "Baustelle", "Hergang", "Verletzung", "Zeuge", "Erste Hilfe", "Arbeitsunfähig", "Gemeldet am"];

export function verbandbuchZeilen(liste) {
  return (Array.isArray(liste) ? liste : []).filter((r) => r && !r.archiviert_am).map((r) => [
    wannText(r.unfall_am),
    r.ma_name || r.ma_id || "—", r.baustelle || "—", r.hergang || "—", r.koerperteil || "—", r.zeuge || "—",
    jaNein(r.erste_hilfe), jaNein(r.arbeitsunfaehig),
    wannText(r.gemeldet_am),
  ]);
}

// ============================================================
//  AUDIT L6 (30.11.2026) · C26 — LA SUITE DU VERBANDBUCH (migration 20261130160200).
//  read_from["arbeitsunfall:bearbeitung_1130"] = "an" ; absent = AUS : l'écran d'aujourd'hui.
//  L'état se lit sur la ligne : rien d'inventé pour une déclaration d'hier (« offen »).
//  La BG-Unfallanzeige (§ 193 SGB VII) se décide quand le Mitarbeiter est arbeitsunfähig :
//  erstattet (avec sa date) ou nicht nötig (AU de trois jours ou moins).
// ============================================================
export const BEARBEITUNG_SCHALTER = "arbeitsunfall:bearbeitung_1130";

/** { key: "offen" | "bg_offen" | "erledigt", text } — l'état d'une déclaration du Verbandbuch. */
export function unfallStand(r) {
  const x = r || {};
  const bgFehlt = x.arbeitsunfaehig === true && !x.bg_anzeige;
  if (x.bg_anzeige === "erstattet") return { key: x.bearbeitet_am ? "erledigt" : "offen", text: `BG-Unfallanzeige am ${x.bg_anzeige_am ? anzeigeTag(x.bg_anzeige_am) : "—"}` };
  if (!x.bearbeitet_am) return { key: bgFehlt ? "bg_offen" : "offen", text: bgFehlt ? "Offen · BG-Unfallanzeige prüfen (arbeitsunfähig)" : "Offen" };
  if (bgFehlt) return { key: "bg_offen", text: "Bearbeitet · BG-Unfallanzeige prüfen (arbeitsunfähig)" };
  return { key: "erledigt", text: x.bg_anzeige === "nicht_noetig" ? "Bearbeitet · keine BG-Unfallanzeige nötig" : "Bearbeitet" };
}
