// ============================================================
//  TAGESBERICHT · NETZ — « ENTSCHEIDUNGEN DES MOTORS » : la vue PURE de l'écran de la Leitung (M9, 01.12, lot
//  « netz-leitung-entscheid » ; serveur 20261201004200_netz_leitung_entscheid.sql, clé netz:leitung_entscheid_1201 ; écran
//  components/NetzLeitung.jsx, monté DANS « Vorschläge des Netzes », Leitung seule, clé client netz:leitung_bildschirm_1201).
//
//  Ce que la Leitung décide, geste par geste (jamais en lot, jamais seul) : « Ausführen » (ja ; refusé par le serveur en
//  mode test), « Ablehnen » (nein ; l'étape reste suivie), « Nicht mehr verfolgen » (sur une étape ouverte dont la
//  fermeture a été refusée). Aucun réglage, aucun passage en réel (testmodus / Echtbetrieb) : ce n'est pas l'objet de cet
//  écran (décision écrite de la propriétaire).
//  Personnes : « ich » ou un rôle, jamais un uuid ; les gestes sont désignés par un jeton (« pt_… ») ; toute forme d'uuid
//  qui passerait quand même est masquée (ohneKennung).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge.
// ============================================================
import { berlinTag } from "../../lib/dates.js"; import { duSatz } from "../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x : []);
const UUID_FORM = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/gi;
const JETON = /pt_[0-9a-f]{12}/g;

export const LEITUNG_TEXT = Object.freeze({
  kopf: "Entscheidungen des Motors",
  get hinweis() { return duSatz("Der Motor schlägt nur vor. Jede Entscheidung gilt für genau eine Aktion und wird mit Ihrem Namen als „ich“ vermerkt."); },   // C4 (hotfix:du_std_1216) ; AUS : le texte d'hier
  testmodus: "Testmodus: der Motor führt nichts aus. „Ausführen“ bleibt gesperrt, solange der echte Betrieb nicht freigegeben ist.",
  laedt: "Entscheidungen werden geladen …",
  keine_vorschlaege: "Keine offenen Vorschläge des Motors.",
  keine_schritte: "Keine offenen Schritte mit abgelehntem Schließen.",
  kein_recht: "Keine Berechtigung, oder der Netz-Motor ist ausgeschaltet.",
  aus: "Die Entscheidungen des Motors sind am Server ausgeschaltet.",
  test_refus: "Testmodus: der Motor führt nichts aus.",
  nicht_mehr_offen: "Diese Aktion ist nicht mehr offen — neu geladen.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  bestaetigen: "Wirklich nicht mehr verfolgen? Der Schritt wird geschlossen; offene Erinnerungen entfallen.",
});
export const AKTION_TEXT = Object.freeze({ starten: "Start", schliessen: "Schließen", weitergeben: "Weitergabe", erinnern: "Erinnerung" });
export const PALIER_TEXT = Object.freeze({ 1: "an den Träger", 2: "an die Vertretung", 3: "an die Leitung", 4: "an die Geschäftsführung" });
export const ZUSTAND_TEXT = Object.freeze({ vorgeschlagen: "vorgeschlagen", wartet: "wartet (Einspruch möglich)", ausgefuehrt: "ausgeführt",
  eingespruch: "Einspruch", abgelehnt: "abgelehnt", hinfaellig: "hinfällig", kein_empfaenger: "ohne Empfänger", simuliert: "simuliert" });
export const ENTSCHEIDUNG_OK = Object.freeze({ ja: "Ausgeführt.", nein: "Abgelehnt.", nicht_mehr_verfolgen: "Der Schritt wird nicht mehr verfolgt." });

/** Toute forme d'uuid masquée (défense en profondeur : le serveur n'en rend aucune) ; les jetons « pt_… » aussi. */
export function ohneKennung(s) { return txt(s).replace(UUID_FORM, "…").replace(JETON, "…"); }

/** « ich » / « Motor » / un rôle ; jamais un uuid. */
export function personText(v) {
  const p = txt(v);
  if (!p) return "—";
  if (p === "ich" || p === "motor") return p === "ich" ? "ich" : "Motor";
  if (p === "andere") return "andere Person";
  return ohneKennung(p);
}

/** Le jour de Berlin, « TT.MM.JJJJ ». */
export function tagDe(iso) {
  const t = Date.parse(txt(iso));
  const s = Number.isFinite(t) ? berlinTag(new Date(t)) : /^\d{4}-\d{2}-\d{2}$/.test(txt(iso)) ? txt(iso) : "";
  return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "";
}

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. */
export function leitungFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: LEITUNG_TEXT.kein_recht, gesperrt: true, neuLaden: false };
  if (code === "55000" && /Testmodus/.test(f)) return { text: LEITUNG_TEXT.test_refus, gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: LEITUNG_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023" && /unbekannt|erledigt|entschieden/.test(f)) return { text: LEITUNG_TEXT.nicht_mehr_offen, gesperrt: false, neuLaden: true };
  return { text: ohneKennung(f) || LEITUNG_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

/** Le titre d'un geste ou d'une étape : « Ablauf · Schritt n (titre) ». */
export function schrittTitel(ablaufId, nr, modelle) {
  const m = liste(modelle).find((x) => istObj(x) && x.id === ablaufId);
  const name = m && txt(m.name) ? txt(m.name) : ohneKennung(ablaufId) || "—";
  if (!Number.isInteger(nr)) return name;
  const s = m ? liste(m.schritte).find((x) => istObj(x) && x.nr === nr) : null;
  return `${name} · Schritt ${nr}${s && txt(s.titel) ? ` (${txt(s.titel)})` : ""}`;
}

/** L'Anlass en mots : la sorte seule (« unfall:pt_… » → « unfall ») ; jamais un jeton, jamais un uuid. */
export function anlassKurz(a) {
  const s = txt(a); const i = s.indexOf(":");
  return ohneKennung(i < 0 ? s : s.slice(0, i)).replace(/_/g, " ");
}

/** Les compteurs du dernier passage : vorgeschlagen, würde läuten, Glocken. */
export function zaehlerText(antwort) {
  const r = istObj(antwort) ? antwort : {};
  const z = istObj(r.zaehler) ? r.zaehler : {};
  const n = (x) => (Number.isFinite(Number(x)) && x !== null ? String(Number(x)) : "—");
  const lauf = txt(r.letzter_lauf) ? `${tagDe(r.letzter_lauf)} ${txt(r.letzter_lauf).slice(11, 16)}` : "—";
  return `Letzter Lauf: ${lauf} · vorgeschlagen ${n(z.vorgeschlagen)} · würde läuten ${n(z.wuerde_laeuten)} · Glocken ${n(z.glocken)}`;
}

/** Les propositions ouvertes (vorgeschlagen / wartet). */
export function vorschlagZeilen(antwort, { modelle = [] } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.offen).filter((a) => istObj(a) && /^pt_[0-9a-f]{12}$/.test(txt(a.ref))).map((a) => ({
    ref: a.ref,
    aktion: txt(a.aktion),
    titel: `${AKTION_TEXT[a.aktion] || ohneKennung(a.aktion)}${a.aktion === "erinnern" && PALIER_TEXT[a.palier] ? ` ${PALIER_TEXT[a.palier]}` : ""} · ${schrittTitel(a.ablauf_id, a.nr, modelle)}`,
    anlass: anlassKurz(a.anlass),
    zustand: ZUSTAND_TEXT[a.zustand] || ohneKennung(a.zustand),
    seit: tagDe(a.erstellt_am),
    faellig: a.zustand === "wartet" ? tagDe(a.faellig_ab) : "",
    empfaenger: Number.isInteger(a.empfaenger) ? a.empfaenger : 0,
    schutz: txt(a.schutz) ? ohneKennung(a.schutz) : "",
    grund: txt(a.grund) ? ohneKennung(a.grund).replace(/_/g, " ") : "",
  }));
}

/** Les étapes ouvertes dont une fermeture a été refusée : ici seulement « Nicht mehr verfolgen ». */
export function schrittZeilen(antwort, { modelle = [], funktionen = [] } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.schritte).filter((s) => istObj(s) && /^pt_[0-9a-f]{12}$/.test(txt(s.aktion_ref))).map((s) => {
    const f = liste(funktionen).find((x) => istObj(x) && x.id === s.funktion_id);
    return {
      ref: txt(s.ref),
      aktionRef: s.aktion_ref,
      titel: schrittTitel(s.ablauf_id, s.nr, modelle),
      anlass: anlassKurz(s.anlass),
      funktion: f && txt(f.name) ? txt(f.name) : ohneKennung(s.funktion_id),
      traeger: personText(s.traeger),
      frist: tagDe(s.frist),
      abgelehnt: liste(s.abgelehnt).filter(istObj).map((b) => ({
        text: `${ZUSTAND_TEXT[b.zustand] || ohneKennung(b.zustand)}${txt(b.grund) ? ` (${ohneKennung(b.grund).replace(/_/g, " ")})` : ""}`,
        am: tagDe(b.erledigt_am),
        von: personText(b.von),
        faktWeg: tagDe(b.fakt_weg_am),
      })),
    };
  });
}

/** Les dernières décisions humaines (qui = « ich » ou un rôle). */
export function entschiedenZeilen(antwort, { modelle = [] } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.entschieden).filter(istObj).map((a, i) => ({
    key: txt(a.ref) || String(i),
    text: `${tagDe(a.erledigt_am)} · ${AKTION_TEXT[a.aktion] || ohneKennung(a.aktion)} · ${schrittTitel(a.ablauf_id, a.nr, modelle)} · ${ZUSTAND_TEXT[a.zustand] || ohneKennung(a.zustand)}${txt(a.grund) ? ` (${ohneKennung(a.grund).replace(/_/g, " ")})` : ""}`,
    von: personText(a.von),
  }));
}
