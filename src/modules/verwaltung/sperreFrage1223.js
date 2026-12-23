// ============================================================
//  23.12.2026 — OHNE SPERRE KEIN BLOCKIEREN. EINE FRAGE, EINE ANTWORT.
//
//  Ordre du Chef (23.12., 14:00), à propos des Nachweise échus ou absents :
//  « c'est dans le cas où la Sperre est activée. Sans la Sperre il ne doit y
//  avoir aucun blocage. »
//
//  LA question de toute l'app : « est-ce que la Sperre est activée pour ce
//  papier, cette fonction, ce jour ? ». La réponse vient de `maPlanbar`
//  (verwaltung/logic.js) — la porte du plan, donc les cases de l'écran
//  « PLANSPERRE — JE FUNKTION », la Hausregel (`dokumentRegel`) et
//  l'interrupteur général. Ce fichier ne juge rien lui-même : il pose la
//  question et range la réponse. `state:qualis` (les attestations libres) ne
//  porte aucune Sperre : une ligne échue là-bas est un RAPPEL, jamais un refus.
//
//  Un papier non lu, pas encore contrôlé ou sans réponse du serveur n'est ni
//  échu ni absent : il sort dans `offen`, pas dans `gruende`.
// ============================================================
import { maPlanbar, funktionenWirksam } from "./logic.js";
import { funktionsLabel, funktionsCode, mitStandardFunktion } from "../../lib/funktionen.js";
import { plansperreHauptAn } from "./plansperreHaupt1223.js";

export { plansperreHauptAn };

/** Où se règle la Sperre, et qui s'occupe d'un Nachweis (les mots de l'écran). */
export const SPERRE_ORT = "Verwaltung › Dokumente › Plansperre — je Funktion";
export const NACHWEIS_ZUSTAENDIG = "Verwaltung";

const leer = () => ({ gesperrt: false, gruende: [], offen: [] });
/** Ce motif dit-il « échu » ou « absent » ? (`motiv` : la réponse du serveur pour qui ne lit pas les pièces médicales) */
const echuOuAbsent = (g) => !!g && !g.nichtMoeglich && (!!g.fehlt || !!g.ablaufAm || g.motiv === "abgelaufen" || g.motiv === "fehlt");

/**
 *  LA question. `funktionen` : la fonction de la Schicht (et la Zweitfunktion).
 *  Rend `{ gesperrt, gruende, offen }` ; `gesperrt` n'est vrai que si une Sperre
 *  ACTIVÉE ferme une de ces fonctions pour un papier échu ou absent ce jour-là.
 */
export function sperreAktiv({ maId, maDokumente, dokumentTypen, einstellungen = null, funktionen, datum } = {}) {
  const id = String(maId == null ? "" : maId);
  if (!id || !plansperreHauptAn()) return leer();
  const docs = (maDokumente || []).filter((d) => d && String(d.mitarbeiterId) === id);
  const p = maPlanbar(docs, dokumentTypen || [], funktionen, datum || new Date(), einstellungen, { maId: id });
  if (!p || p.planbar) return leer();
  const gruende = p.gruende.filter(echuOuAbsent);
  return { gesperrt: gruende.length > 0, gruende, offen: p.gruende.filter((g) => !echuOuAbsent(g)) };
}

const de = (iso) => { const s = String(iso || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; };

/** « SiPo abgelaufen am 15.12.2026 » · « SiPo fehlt ». */
export function nachweisWort(g) {
  const name = (g && (g.typName || g.name)) || "Nachweis";
  if (g && g.fehlt) return `${name} fehlt`; if (g && g.pruef) return `${name} liegt vor, ${g.pruef === "ungeprueft" ? "noch nicht geprüft" : `Prüfung: ${g.pruef === "ungueltig" ? "ungültig" : g.pruef}`}`;
  const am = de(g && (g.ablaufAm || g.ablauf));
  return am ? `${name} abgelaufen am ${am}` : `${name} abgelaufen`;
}

/** Avec Sperre : la phrase de l'écran, avec l'endroit du réglage. */
export function sperrSatz(g) {
  const fn = ((g && g.funktionen) || []).map((c) => funktionsLabel(c) || c);
  const name = (g && g.typName) || "Nachweis";
  return `${nachweisWort(g)} — gesperrt, weil die Sperre für ${name}${fn.length ? ` (${fn.join(", ")})` : ""} eingeschaltet ist. Einstellung: ${SPERRE_ORT}`;
}

/** Sans Sperre : le rappel. `heute` (ISO) décide entre « läuft ab » et « ist abgelaufen ». */
export function erinnerungSatz({ name = "", ablauf = "", fehlt = false } = {}, heute = "") {
  const n = name ? ` ${name}` : "";
  const am = de(ablauf);
  const kopf = fehlt ? `Nachweis${n} fehlt`
    : !am ? `Nachweis${n} abgelaufen`
      : heute && String(ablauf).slice(0, 10) < heute ? `Nachweis${n} am ${am} abgelaufen` : `Nachweis${n} läuft am ${am} ab`;
  return `${kopf} — ${NACHWEIS_ZUSTAENDIG} kümmert sich, kein Sperrgrund`;
}

/**
 *  La pastille d'une cellule du plan. `abgelaufen` : les noms échus ce jour-là (`expiredCerts`) ; `tuerGruende` : ce que
 *  la porte (`darfEingeplantWerden`) répond pour CETTE Schicht. Rouge seulement si la porte ferme par une Sperre.
 *  Rend `{ gesperrt, klasse, wort, titel }` ou `null` (rien à dire).
 */
export function nachweisMarke(abgelaufen, tuerGruende) {
  const zu = (tuerGruende || []).filter((g) => g && g.code === "dokument" && !g.pruef)
    .map((g) => ({ typName: g.text, fehlt: g.fehlt, ablaufAm: g.ablaufAm, funktionen: g.funktionen }));
  if (zu.length) return { gesperrt: true, klasse: "red", wort: "Nachweis gesperrt", titel: zu.map(sperrSatz).join(" · ") };
  const namen = [...new Set(abgelaufen || [])];
  if (!namen.length) return null;
  return { gesperrt: false, klasse: "amber", wort: "Nachweis abgelaufen", titel: namen.map((name) => erinnerungSatz({ name })).join(" · ") };
}

/** Cette fonction est-elle inscrite chez la personne (Zuordnung de la Verwaltung, sinon la fiche ; sans rien : Helfer) ? */
export function traegtFunktion(ma, maFunktionen, funktion) {
  const c = funktionsCode(funktion);
  return !!c && !!ma && mitStandardFunktion(funktionenWirksam(ma, maFunktionen)).some((f) => funktionsCode(f) === c);
}

/**
 *  Un titre (`qualifikationFuer` / `scheinLage`) écarte-t-il de la fonction ? Un papier échu ou absent n'écarte PAS : c'est
 *  la Sperre qui ferme, et la porte l'a déjà dit. Reste le cas qui n'est pas un papier : ni titre, ni fonction inscrite —
 *  un Helfer ne devient pas Sakra parce qu'aucune Sperre n'est réglée.
 */
export const ohneFunktionUndTitel = (stand, ma, maFunktionen, funktion) =>
  (stand === "fehlt" || stand === "offen") && !traegtFunktion(ma, maFunktionen, funktion);
