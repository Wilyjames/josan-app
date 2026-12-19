// ============================================================
//  V2 · PILOT · population.js (compte 2, fenêtre C2-POPULATION, lot F31 = audit K3 ; concept 17.3 « Extension » l. 1334)
//  L'ACTIVATION PAR POPULATION : « activation par domaine, geste et population ». Aujourd'hui read_from est global ;
//  C2-PILOT-PROFIL (profilSchalter.js, valeur "pilot") vise des PROFILS. Ici on complète : quels comptes, quels profils,
//  quels sites (Baustellen) ou équipes, une date de début et une date de fin — lu dans la MÊME carte read_from, sans
//  migration ni table :
//   · clé maître          `concept:v2_population_1219` = "an"                 — le mécanisme lui-même (livré AUS) ;
//   · clé d'écran V2      `<clé>` = "population"                              — l'écran ne s'ouvre qu'à sa population ;
//   · clé de population   `concept:v2_population_1219:<clé>` = une chaîne
//       "profile=einsatzleiter,fuhrpark;konten=<id>,<id>;baustellen=<id>;teams=<id>;von=2026-12-21;bis=2026-12-27"
//     (un objet jsonb { profile:[…], konten:[…], baustellen:[…], teams:[…], von, bis } est lu de même).
//  Règles :
//   (1) "an" reste global, "pilot" reste la règle de profilSchalter.js — inchangés ;
//   (2) clé maître AUS → `sichtbarFuerKontext` = `sichtbarFuer` de profilSchalter.js à l'identique (et, clé pilote AUS
//       aussi, = `karte[clé] === "an"` = schalterAn) ;
//   (3) population VIDE = personne : définition absente, illisible, sans aucune liste, sans date de début ET de fin
//       valides, un profil inconnu (A26), ou jour hors [von, bis] → faux. Rien n'est complété ;
//   (4) chaque liste donnée doit correspondre (ET entre listes, OU dans une liste) ; un contexte qui ne porte pas la
//       donnée demandée (« nicht gelesen ») ne correspond pas ;
//   (5) la population N'ÉLARGIT JAMAIS un droit : le profil doit déjà être dans `sieht` de l'écran (plan.js) ; un compte
//       Mitarbeiter (profil hors des 15 profils du bureau) n'entre dans aucune population et ne reçoit jamais un écran
//       Leitung, même listé par son compte, son site ou son équipe ;
//   (6) Lohn / Projekte : manuell, auf Wunsch des Chefs — aucune clé de paie ni de projet n'est pilotable (pilotierbar).
//  PUR : la carte et le jour (« YYYY-MM-DD », date de Berlin) sont PASSÉS ; aucun React, aucune lecture, aucune horloge.
// ============================================================
import { PROFILE, SCHLUESSEL, UMFANG } from "./plan.js";
import { sichtbarFuer, pilotierbar, PILOT_POPULATION } from "./profilSchalter.js";

export const POPULATION_SCHALTER = "concept:v2_population_1219";
export const POPULATION_WERT = "population";
export const LISTEN = Object.freeze(["profile", "konten", "baustellen", "teams"]);
/** La clé de population d'un écran : `concept:v2_population_1219:<clé>`. */
export const populationSchluessel = (key) => `${POPULATION_SCHALTER}:${key}`;

const wert = (karte, k) => { try { return karte && typeof karte === "object" ? karte[k] : undefined; } catch { return undefined; } };
const eintrag = (key) => SCHLUESSEL.find((s) => s.key === key) || null;
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const tagGueltig = (t) => { if (typeof t !== "string" || !TAG.test(t)) return false; const d = new Date(`${t}T12:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t; };
const liste = (v) => {
  const roh = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  return Object.freeze([...new Set(roh.map((x) => (x == null ? "" : String(x).trim())).filter(Boolean))]);
};

/** La clé maître est-elle allumée dans cette carte ? */
export const populationAn = (karte) => wert(karte, POPULATION_SCHALTER) === "an";

/**
 * Lit une définition (chaîne « a=x,y;b=z » ou objet). Rend { gueltig, profile, konten, baustellen, teams, von, bis,
 * unbekannteProfile, gruende } — `gueltig` faux = population vide = personne, avec chaque raison en allemand.
 */
export function populationLesen(def) {
  let roh = {};
  if (typeof def === "string") {
    for (const teil of def.split(";")) { const i = teil.indexOf("="); if (i > 0) roh[teil.slice(0, i).trim().toLowerCase()] = teil.slice(i + 1); }
  } else if (def && typeof def === "object" && !Array.isArray(def)) roh = def;
  const gruende = [];
  if (def == null || def === "") gruende.push("Keine Population eingetragen");
  const alleProfile = liste(roh.profile);
  const profile = Object.freeze(alleProfile.filter((p) => PROFILE.includes(p)));
  const unbekannteProfile = Object.freeze(alleProfile.filter((p) => !PROFILE.includes(p)));
  // A26 (audit DOSSIER 17.3f, PILOT-COHERENCE E1) : un profil inconnu n'est plus retiré en silence — la population entière
  // devient INVALIDE (« rien n'est complété », l. 1334) ; avant, « profile=mitarbeiter;konten=x » gardait konten seul = plus large.
  if (unbekannteProfile.length) gruende.push(`Unbekanntes Profil: ${unbekannteProfile.join(", ")}`);
  const l = { profile, konten: liste(roh.konten), baustellen: liste(roh.baustellen), teams: liste(roh.teams) };
  if (def != null && def !== "" && LISTEN.every((k) => l[k].length === 0)) gruende.push("Population leer: kein Profil, kein Konto, keine Baustelle, kein Team");
  const von = typeof roh.von === "string" ? roh.von.trim() : null;
  const bis = typeof roh.bis === "string" ? roh.bis.trim() : null;
  if (def != null && def !== "") {
    if (!tagGueltig(von)) gruende.push("Beginn fehlt oder ungültig");
    if (!tagGueltig(bis)) gruende.push("Ende fehlt oder ungültig");
    if (tagGueltig(von) && tagGueltig(bis) && bis < von) gruende.push("Ende liegt vor dem Beginn");
  }
  return Object.freeze({ gueltig: gruende.length === 0, ...l, von, bis, unbekannteProfile, gruende: Object.freeze(gruende) });
}

/**
 * Le contexte (`kontext`) correspond-il à la population, au jour `heute` ? kontext = { profil, konto, baustellen, teams }.
 * Rend { drin, gruende }. Toute donnée absente du contexte = ne correspond pas (« nicht gelesen »).
 */
export function populationTrifft(pop, kontext, heute) {
  const g = [];
  if (!pop || !pop.gueltig) return Object.freeze({ drin: false, gruende: Object.freeze([...(pop ? pop.gruende : ["Keine Population eingetragen"])]) });
  if (!tagGueltig(heute)) g.push("Tag nicht gelesen");
  else if (heute < pop.von) g.push(`Beginnt am ${pop.von}`);
  else if (heute > pop.bis) g.push(`Endete am ${pop.bis}`);
  const k = kontext && typeof kontext === "object" ? kontext : {};
  const profil = typeof k.profil === "string" ? k.profil : null;
  if (!profil || !PROFILE.includes(profil)) g.push("Kein Büro-Profil");
  if (pop.profile.length && !pop.profile.includes(profil)) g.push("Profil nicht in der Population");
  if (pop.konten.length && !(k.konto != null && pop.konten.includes(String(k.konto)))) g.push("Konto nicht in der Population");
  const schnitt = (a, b) => liste(a).some((x) => b.includes(x));
  if (pop.baustellen.length && !schnitt(k.baustellen, pop.baustellen)) g.push("Baustelle nicht in der Population");
  if (pop.teams.length && !schnitt(k.teams, pop.teams)) g.push("Team nicht in der Population");
  return Object.freeze({ drin: g.length === 0, gruende: Object.freeze(g) });
}

/**
 * LA porte d'interrupteur pour un contexte :
 *  · karte[key] === "an"                     → vrai (global, comme avant) ;
 *  · karte[key] === "pilot"                  → la règle de profilSchalter.js (`sichtbarFuer`) ;
 *  · karte[key] === "population", clé maître "an", clé pilotable, profil dans `sieht`, contexte dans la population
 *    du jour                                  → vrai ;
 *  · tout le reste                            → faux.
 */
export function sichtbarFuerKontext(key, kontext, karte, heute) {
  const profil = kontext && typeof kontext === "object" ? kontext.profil : undefined;
  const w = wert(karte, key);
  if (w !== POPULATION_WERT) return sichtbarFuer(key, profil, karte);
  if (!populationAn(karte) || !pilotierbar(key)) return false;
  if (!eintrag(key).sieht.includes(profil)) return false;
  return populationTrifft(populationLesen(wert(karte, populationSchluessel(key))), kontext, heute).drin;
}

/**
 * La porte d'ÉCRAN : l'interrupteur (ci-dessus) ET le droit de l'écran (`sieht`, plan.js). Un écran V2 inconnu de la
 * liste ou un moteur (sieht vide) n'est jamais un écran. Un Mitarbeiter (hors des 15 profils) : toujours faux.
 */
export function bildschirmFuer(key, kontext, karte, heute) {
  const e = eintrag(key);
  const profil = kontext && typeof kontext === "object" ? kontext.profil : undefined;
  if (!e || !e.sieht.length || !PROFILE.includes(profil) || !e.sieht.includes(profil)) return false;
  return sichtbarFuerKontext(key, kontext, karte, heute) === true;
}

/** Le stand : chaque écran mis à "population", sa définition lue, et si elle vaut aujourd'hui. Carte absente → nicht gelesen. */
export function populationStand(karte, heute) {
  const gelesen = !!karte && typeof karte === "object";
  if (!gelesen) return Object.freeze({ gelesen: false, mechanismus: null, eintraege: Object.freeze([]) });
  const eintraege = SCHLUESSEL.filter((s) => wert(karte, s.key) === POPULATION_WERT).map((s) => {
    const pop = populationLesen(wert(karte, populationSchluessel(s.key)));
    const laeuft = pop.gueltig && tagGueltig(heute) && heute >= pop.von && heute <= pop.bis;
    return Object.freeze({ key: s.key, was: s.was, pilotierbar: pilotierbar(s.key), population: pop, laeuft,
      rechtFehlt: Object.freeze(pop.profile.filter((p) => !s.sieht.includes(p))) });
  });
  return Object.freeze({ gelesen: true, mechanismus: populationAn(karte), eintraege: Object.freeze(eintraege) });
}

/** Montag (Berlin-Datum, als Kalendertag) der Woche NACH `heute`. */
function naechsterMontag(heute) {
  const d = new Date(`${heute}T12:00:00Z`);
  const wt = d.getUTCDay();                       // 0 = So … 6 = Sa
  d.setUTCDate(d.getUTCDate() + (wt === 0 ? 1 : 8 - wt));
  return d.toISOString().slice(0, 10);
}
const plusTage = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/**
 * Les valeurs par défaut (« eingestellt », ordre du Chef 2bis) : la population À POSER pour le pilote du concept 17.4,
 * rendue, jamais écrite. Profils = PILOT_POPULATION (UMFANG.kreis + master) ; durée = UMFANG.tage (7) à partir du lundi
 * suivant `heute` ; écrans = ceux que `pilotVorschlag` met à "pilot" (phases Vergleich et Pilot auf Lesen), ici à
 * "population". Baustellen : le concept dit « deux sites » sans les nommer → non posées (choix d'organisation), dit.
 */
export function populationVorschlag(heute, schluessel) {
  if (!tagGueltig(heute)) return null;
  const von = naechsterMontag(heute);
  const bis = plusTage(von, UMFANG.tage - 1);
  const def = `profile=${PILOT_POPULATION.join(",")};von=${von};bis=${bis}`;
  const karte = { [POPULATION_SCHALTER]: "an" };
  for (const k of schluessel || []) if (pilotierbar(k)) { karte[k] = POPULATION_WERT; karte[populationSchluessel(k)] = def; }
  return Object.freeze({ karte: Object.freeze(karte), definition: def, von, bis, profile: PILOT_POPULATION,
    baustellen: `nicht gesetzt: ${UMFANG.baustellen} Baustellen laut concept 17.4, vom Chef zu wählen`,
    rueckweg: `${POPULATION_SCHALTER} entfernen (oder ≠ "an"): jede Populations-Freigabe erlischt, "an" und "pilot" bleiben wie vorher.` });
}
