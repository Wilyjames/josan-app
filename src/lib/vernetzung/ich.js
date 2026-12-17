// ============================================================
//  V9c (17.12.2026, B5) — LA PORTE DE LECTURE DE L'IDENTITÉ DE SESSION (« ich ») POUR LE ZWILLING.
//  Plusieurs portes exigent la personne qui écrit (Projektierung : `{ id, name }` ; Dokumentation : la Rolle ; Kanal :
//  vonName/vonRolle/vonId). Le Zwilling n'en a pas : ces pas restaient à 2 (raison IDENTITAET). `ich()` rend l'acteur
//  de la session ouverte, tel que l'app l'a posé (setVerlaufAkteur, lu par akteurKarte sans tirer le journal) :
//  le Zwilling agit AU NOM de cette personne, avec ses droits (les portes jugent toujours sur la session).
//  Rien n'est inventé : pas de session, pas de nom ou pas de profil → `null`, et le geste refuse (« Keine Sitzung »).
//  Lecture seule. Clé ICH_SCHALTER (AUS, client seulement) : AUS → aucun geste ne la consulte.
// ============================================================
import { verlaufAkteur } from "../akteurKarte.js";

export const ICH_SCHALTER = "vernetzung:ich_1217";
const txt = (v) => (v == null ? "" : String(v).trim());

/** L'identité de la session : { name, drole, droles, email, maId } gelée, ou null. */
export function ich() {
  const a = verlaufAkteur();
  if (!a || !txt(a.name) || !txt(a.drole)) return null;
  return Object.freeze({ name: txt(a.name), drole: txt(a.drole), droles: Object.freeze([...(Array.isArray(a.droles) ? a.droles : [])].map(String)),
    email: txt(a.email), maId: txt(a.maId) });
}
/** Comme `ich()`, mais refuse sans session (un geste n'écrit jamais au nom de personne). */
export function ichPflicht() {
  const i = ich();
  if (!i) throw new Error("Keine Sitzung mit Profil: der Zwilling schreibt nicht im Namen von niemandem");
  return i;
}
