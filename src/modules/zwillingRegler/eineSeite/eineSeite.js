// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 213 (mission M4.7 « paramétrage sur une page : profil, titulaire, Vertretung,
//  objectifs, niveau »). Le reste relevé : dans l'Übersicht du Regler, le titulaire et les objectifs étaient en lecture
//  seule, la Vertretung se réglait sur un autre écran (Verteilung). Clé zwilling:regler_eine_seite_1213 :
//  sous la matrice, « Profil einstellen » — un profil choisi, et sur la même page : ses Träger, sa Vertretung, le Soll
//  de chaque objectif, et ses Stufen (résumé + accès direct à l'onglet).
//  Aucune porte neuve : zwilling_profil_traeger_setzen, zwilling_vertretung_setzen, zwilling_regler_soll_setzen, qui
//  gardent leurs propres droits. Ici : seulement les règles pures (qui est candidat, quel Soll est valable).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { traegerLesen, traegerSetzen } from "../traeger.js";
import { vertretungSetzen } from "../laden.js";
import { verteilungAn } from "../stand.js";

export const EINE_SEITE_SCHALTER = "zwilling:regler_eine_seite_1213";
export function eineSeiteAn() {
  try { return schalterAn(EINE_SEITE_SCHALTER) === true; } catch { return false; }
}

/** Les portes réelles ; une scène sans réseau les remplace (eineSeiteToreSetzen), un banc les passe en props. */
// HF1 (13.12, demande Z1) : clé zwilling:katalog_verteilung_1213 éteinte → la porte répond 55000 ; aucun appel ne part (console
// vide), la page montre le même « Die Träger konnten nicht gelesen werden » qu'avant.
export const TORE = { tLesen: (...a) => (verteilungAn() ? traegerLesen(...a) : Promise.resolve({ fehler: true, code: "55000" })), tSetzen: (...a) => traegerSetzen(...a), vSetzen: (...a) => vertretungSetzen(...a) };
export function eineSeiteToreSetzen(t = {}) { Object.assign(TORE, t); }

const liste = (v) => (Array.isArray(v) ? v : []);

/** L'objectif serveur d'un Ablauf (même clé que zwilling_regler_lesen). */
export const objektivVon = (modell) => `ablauf_fristgerecht:${modell}`;

/** Les profils qui peuvent vertreten `profil` : tous les autres profils de la matrice, dans son ordre. */
export function vertretungKandidaten(matrix, profil) {
  return liste(matrix).map((m) => m && m.profil).filter((p) => p && p !== profil);
}

/** Un Soll tapé (« 85 », « 87,5 ») → nombre 0–100, sinon null (rien n'est envoyé). */
export function sollLesen(text) {
  const t = String(text == null ? "" : text).trim().replace(",", ".");
  if (!t || !/^\d{1,3}(\.\d{1,2})?$/.test(t)) return null;
  const n = Number(t);
  return n >= 0 && n <= 100 ? n : null;
}

/** L'état d'un profil sur la page : la ligne de matrice + ses Träger (lecture zwilling_traeger_lesen, ou null). */
export function profilStand(matrix, traeger, profil) {
  const m = liste(matrix).find((x) => x && x.profil === profil);
  if (!m) return null;
  const t = traeger && !traeger.fehler ? liste(traeger.profile).find((x) => x && x.profil === profil) : null;
  const namen = new Map(traeger && !traeger.fehler ? liste(traeger.konten).map((k) => [k.id, k.name || "Konto"]) : []);
  return {
    profil,
    abwesend: !!m.abwesend,
    vertretung: m.vertretung || null,
    konten: Number(m.konten) || 0,
    stufen: m.stufen || {},
    zeilen: Number(m.zeilen) || 0,
    traegerLesbar: !!t,
    traeger: t ? liste(t.konten).map((id) => ({ id, name: namen.get(id) || "Konto" })) : [],
    quelle: t ? t.quelle : null,
    gewaehlt: t ? liste(t.gewaehlt).map((g) => g.konto) : [],
  };
}

/** Tous les comptes que l'on peut choisir comme Träger (ordre de la lecture). */
export function traegerKonten(traeger) {
  return traeger && !traeger.fehler ? liste(traeger.konten).filter((k) => k && k.id) : [];
}
