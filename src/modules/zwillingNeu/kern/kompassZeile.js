// A6 · 26.12.2026 — DER KOMPASS SAGT, WAS ER VERSPRICHT : « mit Verantwortlichem, Frist und Abschlussbedingung ». Die drei standen in den Daten, keine Zeile zeigte sie.
// PUR. Nichts wird erfunden : ohne Frist steht « Keine Frist bekannt », ohne Bedingung nichts anderes als dass sie fehlt.
import { abschlussBedingung, OHNE_ABSCHLUSS, OHNE_FRIST, OHNE_VERANTWORTLICHEN } from "../../../lib/kompass.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { VORWARNUNG } from "./worte.js";

const s = (x) => String(x ?? "").trim();
/** Wann die Sache aus der Liste geht. Hier nur, was lib/kompass.js nicht kennt (Ereignisse des Servers, Punkte der Assistenten) oder mit Worten der Technik sagt ; alles andere kommt von dort. */
export const FERTIG = Object.freeze({
  schicht_problem: "Das Problem ist geklärt und die Schicht trägt es nicht mehr.",
  schicht_unbestaetigt: "Die Person hat die Schicht bestätigt oder abgelehnt.",
  dokument_auffaelligkeit: "Die nächste Prüfung der Dokumente findet nichts mehr.",
  kette_schritt_wartet: "Der Schritt ist erledigt.",
  ablauf: "Der Schritt ist erledigt.",
  aufgabe: "Die Aufgabe ist erledigt oder hat eine neue Frist.",
  traeger_ohne_recht: "Die Person hat das Recht, oder der Schritt liegt bei jemand anderem.",
  material_nicht_bereit: "Die Übergabe ist gebucht, oder Lager und Baustelle decken die Menge.",
  schicht_offen: "Die Schicht ist beendet oder als nicht durchgeführt vermerkt.",
  planaenderung: "Fahrt, Unterkunft und Material passen wieder zum Plan.",
  krankmeldung: "Über die Krankmeldung ist entschieden und die Schichten sind versorgt.",
  lv_waechter: "Ein Nachtrag ist erfasst, oder das Los ist wieder im Rahmen.",
  ausfall: "Die Schicht ist wieder besetzt oder abgesagt.",
  panne: "Das Fahrzeug fährt wieder, oder ein Ersatz ist zugeordnet.",
  neuer_auftrag: "Die Baustelle ist für den Start vorbereitet.",
  baustellenende: "Die Baustelle ist abgeschlossen.",
  aufnahme: "Der Einstieg der neuen Person ist vorbereitet.",
  nachweis_ablauf: "Der erneuerte Nachweis ist hinterlegt.",
  sperrpause: "Einsatz, Fahrt und Unterkunft sind angepasst.",
  chat_problem: "Die Meldung ist beantwortet.",
  arbeitsunfall: "Die Unfallanzeige ist erstattet oder als nicht nötig vermerkt.",
  sicherheitsrisiko: "Die Gefahr ist beseitigt und die Meldung geschlossen.",
  auftrag_offen: "Jemand hat den Auftrag übernommen und erledigt.",
  besetzung_abweichung: "Die Besetzung passt zum Auftrag.",
  fahrgemeinschaft_problem: "Die Fahrt ist wieder vollständig geplant.",
  kraftstoff_plausibilitaet: "Der Tankvorgang ist geprüft.",
  ln_pruefscore: "Die Fragen zum Leistungsnachweis sind geklärt.",
  statistik_massnahme: "Die Maßnahme ist erledigt.",
  unterkunft_leerstand: "Die Unterkunft ist belegt oder gekündigt.",
  lohn_pruefung: "Der Punkt ist im Lohn geklärt.",
});
const ANFORDERUNG = /^anforderung_ueberfaellig_/;

/** Die Regel der Sache selbst : eine Vorwarnung spricht von einer anderen Zeile (`vor` = deren Nummer), und so tut es auch ihr Ende. */
const sacheVon = (e) => { const r = s(e.regel), vor = s(e.vor).split(":")[0]; return r === VORWARNUNG && vor ? vor : r; };
export const fertigVon = (e) => { const r = sacheVon(e); return FERTIG[r] || (ANFORDERUNG.test(r) ? "Alle haben geantwortet, oder die Anforderung ist zurückgezogen." : null) || abschlussBedingung(r); };

/** @returns { wer, frist, spaet, fertig } für eine Zeile aus kern/liste.js ; `profil` : wer liest */
export function kompassAngaben(e, profil) {
  const dran = s(e.dran), name = (p) => DROLE_LABEL[p] || p, spaet = !!e.vorbei || (!!e.seit && e.seit === e.tag);
  return {
    wer: !dran ? OHNE_VERANTWORTLICHEN : dran === profil ? `Zuständig: du (${name(dran)})` : `Zuständig: ${name(dran)}${e.vertreten ? `, heute ${name(e.vertreten)}` : ""}`,
    frist: s(e.bis) ? `${spaet ? "überfällig seit" : "bis"} ${s(e.bis)}` : OHNE_FRIST, spaet,
    fertig: fertigVon(e) || OHNE_ABSCHLUSS,
  };
}
