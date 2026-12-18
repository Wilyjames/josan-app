// ============================================================
//  V2 · PILOT · profilSchalter.js (compte 2, fenêtre C2-PILOT-PROFIL, lot F10 = R11 pilote ; concept 17.3, 17.4)
//  LA CLÉ PAR PROFIL (décision §H de LISTE-RESTE-V2-1218 : « oui, une clé par profil »).
//  Aujourd'hui une clé V2 est GLOBALE (read_from[clé] = "an" → tous ceux que l'hôte laisse passer). Pour le pilote
//  (17.4 : Disposition, Ressourcen, Entscheider seulement), il faut allumer un écran pour CERTAINS profils.
//  Le mécanisme, sans migration ni table, dans la même carte read_from :
//   · clé maître   `concept:v2_pilot_profil_1219` = "an"           — le mécanisme lui-même (livré AUS) ;
//   · clé de profil `concept:v2_pilot_profil_1219:<profil>` = "an" — ce profil est dans la population du pilote (15 clés) ;
//   · une clé d'écran V2 (liste SCHLUESSEL de plan.js) mise à la valeur "pilot" (au lieu de "an") n'est visible que pour
//     les profils du pilote. Une clé à "pilot" n'est PAS « an » pour `schalterAn` : tous les hôtes actuels la voient
//     éteinte → aucune différence tant qu'un hôte ne passe pas par `sichtbarFuer`.
//  Règles : (1) "an" reste global, comme avant ; (2) clé maître AUS → `sichtbarFuer` = `karte[clé] === "an"`, à l'identique ;
//  (3) la clé par profil N'ÉLARGIT JAMAIS un droit : le profil doit déjà être dans la population de l'écran (`sieht`) ;
//  (4) Lohn / Projekte : manuell, auf Wunsch des Chefs — aucune clé de paie ni de projet n'est pilotable ici.
//  PUR : la carte est PASSÉE ; aucun React, aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { PROFILE, PROFIL_NAME, SCHLUESSEL, UMFANG, PHASEN } from "./plan.js";

export const PROFIL_SCHALTER = "concept:v2_pilot_profil_1219";
export const PILOT_WERT = "pilot";
/** La clé d'un profil : `concept:v2_pilot_profil_1219:<profil>`. Profil inconnu → null. */
export const profilSchluessel = (profil) => (PROFILE.includes(profil) ? `${PROFIL_SCHALTER}:${profil}` : null);
export const ALLE_PROFIL_SCHLUESSEL = Object.freeze(PROFILE.map(profilSchluessel));

const VERBOTEN = /lohn|projekt|auftrag|nachtrag|angebot/i;
const wert = (karte, k) => { try { return karte && typeof karte === "object" ? karte[k] : undefined; } catch { return undefined; } };
const eintrag = (key) => SCHLUESSEL.find((s) => s.key === key) || null;
/** Une clé pilotable par profil : un ÉCRAN V2 de la liste (un moteur n'a pas de population), jamais paie ni projets. */
export const pilotierbar = (key) => { const e = eintrag(key); return !!e && e.sieht.length > 0 && !VERBOTEN.test(key) && key !== PROFIL_SCHALTER; };

/** La clé maître est-elle allumée dans cette carte ? */
export const mechanismusAn = (karte) => wert(karte, PROFIL_SCHALTER) === "an";
/** Ce profil est-il dans la population du pilote ? (clé maître ET clé du profil à "an") */
export const imPilot = (profil, karte) => mechanismusAn(karte) && !!profilSchluessel(profil) && wert(karte, profilSchluessel(profil)) === "an";

/**
 * LA porte : la clé `key` est-elle allumée POUR ce profil ?
 *  · karte[key] === "an"                                          → vrai (global, comme avant) ;
 *  · clé maître AUS                                                → faux (identique à aujourd'hui) ;
 *  · karte[key] === "pilot", clé pilotable, profil dans le pilote,
 *    et profil déjà dans la population de l'écran (`sieht`)        → vrai ;
 *  · tout le reste                                                 → faux.
 */
export function sichtbarFuer(key, profil, karte) {
  const w = wert(karte, key);
  if (w === "an") return true;
  if (!mechanismusAn(karte) || w !== PILOT_WERT || !pilotierbar(key)) return false;
  return imPilot(profil, karte) && eintrag(key).sieht.includes(profil);
}

/**
 * Le stand par profil, lu dans la carte. Carte absente → `gelesen: false`, rien d'inventé (« nicht gelesen »).
 * Pour chaque profil : imPilot, les clés qu'il voit (global ou pilote), celles qu'il voit SEULEMENT grâce au pilote,
 * et celles mises à "pilot" que son droit d'écran ne laisse pas passer (`rechtFehlt` : la clé n'élargit rien).
 */
export function profilStand(karte) {
  const gelesen = !!karte && typeof karte === "object";
  const aufPilot = gelesen ? SCHLUESSEL.filter((s) => wert(karte, s.key) === PILOT_WERT).map((s) => s.key) : [];
  return Object.freeze({
    gelesen, mechanismus: gelesen ? mechanismusAn(karte) : null, aufPilot,
    profile: PROFILE.map((p) => {
      if (!gelesen) return Object.freeze({ profil: p, name: PROFIL_NAME[p], schluessel: profilSchluessel(p), imPilot: null, sieht: null, nurPilot: null, rechtFehlt: null });
      const sieht = SCHLUESSEL.filter((s) => s.sieht.length && sichtbarFuer(s.key, p, karte)).map((s) => s.key);
      const nurPilot = sieht.filter((k) => wert(karte, k) !== "an");
      const rechtFehlt = imPilot(p, karte) ? aufPilot.filter((k) => pilotierbar(k) && !eintrag(k).sieht.includes(p)) : [];
      return Object.freeze({ profil: p, name: PROFIL_NAME[p], schluessel: profilSchluessel(p), imPilot: imPilot(p, karte), sieht, nurPilot, rechtFehlt });
    }),
  });
}

/**
 * Les valeurs par défaut (« eingestellt », ordre du Chef 2bis) : la carte À POSER pour le pilote du concept 17.4,
 * rendue, jamais écrite. Population = UMFANG.kreis (einsatzleiter, fuhrpark, chefin) + master (Fachverantwortlicher,
 * UEBERGANG « fach_validiert », jour 6) ; écrans = ceux des phases « vergleich » et « pilot » (17.3), à "pilot".
 */
/** Ordre d'allumage (LISTE-RESTE-V2-1218, l. 38) : les données réelles seulement après R5 — hors du défaut. */
export const NACH_R5 = Object.freeze(["concept:v2_echte_daten_1217"]);
export const PILOT_POPULATION = Object.freeze([...new Set([...UMFANG.kreis.map((k) => k.profil), "master"])]);
export function pilotVorschlag() {
  const karte = { [PROFIL_SCHALTER]: "an" };
  for (const p of PILOT_POPULATION) karte[profilSchluessel(p)] = "an";
  const phasen = ["vergleich", "pilot"];
  for (const s of SCHLUESSEL) if (phasen.includes(s.phase) && pilotierbar(s.key) && !NACH_R5.includes(s.key)) karte[s.key] = PILOT_WERT;
  return Object.freeze({ karte: Object.freeze(karte), population: PILOT_POPULATION, phasen: phasen.map((k) => PHASEN.find((p) => p.key === k).name), nachR5: NACH_R5,
    rueckweg: `${PROFIL_SCHALTER} entfernen (oder ≠ "an"): jede Pilot-Freigabe erlischt, "an" bleibt global wie vorher.` });
}
