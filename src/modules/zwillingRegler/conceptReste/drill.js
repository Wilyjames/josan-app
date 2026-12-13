// ============================================================
//  Z1 · C16 (13.12.2026) — LE DRILL-DOWN DE LA CHAÎNE JUSQU'AU PROFIL ET À L'ACTION (concept ch. 3 : « On descend d'un
//  clic : écart général, maillon, projet, profil, action » ; ch. 15 Leitstand : « Un clic sur un maillon ouvre ses
//  pertes par projet, par profil, par action » ; clé zwilling:concept_reste_1213).
//
//  Hier le détail d'un maillon s'arrêtait au chantier. Ici, pour (maillon, projet) :
//   · les Schichten perdues à ce maillon, mesurées sur le plan (jour, heures) — le « pourquoi » chiffré de la perte ;
//   · les profils qui peuvent rendre ces heures : le titulaire du maillon (la perte elle-même) et chaque profil qui porte
//     un fait ouvert sur ce projet (son titulaire dans la file, sinon le profil de la condition), avec ses heures en jeu ;
//   · pour chaque profil, ses actions (le fait, l'écran qui l'ouvre), triées par heures débloquées.
//  Pur : ni React, ni réseau, aucune donnée de paie.
// ============================================================
import { GLIEDER, BEDINGUNGEN } from "../stundenKette.js";
import { stundenFuerFakt } from "./effekt.js";

const R1 = (x) => Math.round(x * 10) / 10;
/** L'écran qui agit sur chaque maillon (jamais un écran de paie). */
export const GLIED_VIEW = Object.freeze({ 1: "projekte", 2: "plan", 3: "unbest", 4: "durchfuehrung", 5: "ln" });
export const GLIED_AKTION = Object.freeze({
  1: "Soll und LV des Projekts prüfen", 2: "Ausgefallene Schichten neu besetzen", 3: "Bestätigungen einholen",
  4: "Durchführung feststellen", 5: "Leistungsnachweise einholen und prüfen",
});
const REGEL_PROFIL = Object.freeze(Object.fromEntries(BEDINGUNGEN.flatMap((b) => b.regeln.map((r) => [r, b.profil]))));

/** La Schicht est-elle perdue au maillon `nr` ? (mêmes règles que la mesure de la chaîne : rien n'est recalculé autrement) */
export function verlorenAm(nr, s, { lnGelesen = false } = {}) {
  if (!s) return false;
  if (nr === 2) return !s.geplant;
  if (nr === 3) return s.geplant && !s.bestaetigt;
  if (nr === 4) return s.bestaetigt && !s.durchgefuehrt;
  if (nr === 5) return lnGelesen && s.bestaetigt && !(s.ln && ["akzeptiert", "unterschrieben", "abgeleitet"].includes(s.ln.st));
  return false;
}

/**
 * @param nr        le maillon (1..7)
 * @param projekt   le chantier choisi (titre du bloc)
 * @param ctx       { schichten (planSchichten), faelle (la file), heute, lnGelesen }
 * @returns { glied, projekt, schichten: [{ iso, stunden, name }], verlustPlan, profile: [{ profil, stunden, aktionen: [{ text, view, anker, stunden, art }] }] }
 */
export function drillGlied(nr, projekt, { schichten = [], faelle = [], heute = "", lnGelesen = false } = {}) {
  const g = GLIEDER.find((x) => x.nr === Number(nr));
  if (!g || !projekt) return null;
  const hier = (Array.isArray(schichten) ? schichten : []).filter((s) => s.baustelle === projekt && (!heute || s.iso <= heute));
  const verloren = hier.filter((s) => verlorenAm(g.nr, s, { lnGelesen })).sort((a, b) => String(a.iso).localeCompare(String(b.iso)));
  const verlustPlan = R1(verloren.reduce((a, s) => a + (s.stunden || 0), 0));
  const profile = new Map();
  const add = (profil, aktion) => {
    const p = profile.get(profil) || { profil, stunden: null, aktionen: [] };
    if (aktion.stunden != null) p.stunden = R1((p.stunden || 0) + aktion.stunden);
    p.aktionen.push(aktion);
    profile.set(profil, p);
  };
  if (verloren.length && GLIED_VIEW[g.nr]) add(g.profil, { art: "glied", text: GLIED_AKTION[g.nr], view: GLIED_VIEW[g.nr], anker: null, stunden: verlustPlan });
  for (const f of Array.isArray(faelle) ? faelle : []) {
    if (!f || f.nichtGemessen || f.baustelle !== projekt) continue;
    const profil = f.verantwortlich || f.besitzer || REGEL_PROFIL[f.regel] || null;
    if (!profil) continue;
    const im = stundenFuerFakt(f, schichten, { heute });
    add(profil, { art: "fakt", text: f.text, view: (f.aktion && f.aktion.view) || f.ziel || null, anker: (f.aktion && f.aktion.anker) || f.anker || null,
      stunden: im ? im.h : null, regel: f.regel });
  }
  const liste = [...profile.values()].map((p) => ({ ...p, aktionen: p.aktionen.sort((a, b) => ((b.stunden ?? -1) - (a.stunden ?? -1))) }))
    .sort((a, b) => ((b.stunden ?? -1) - (a.stunden ?? -1)) || String(a.profil).localeCompare(String(b.profil)));
  return { glied: g, projekt, schichten: verloren.map((s) => ({ iso: s.iso, stunden: s.stunden, name: s.name })), verlustPlan, profile: liste };
}
