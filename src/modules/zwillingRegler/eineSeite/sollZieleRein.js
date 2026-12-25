// ============================================================
//  Z1 · HF1 · 13.12.2026 — LIGNE 13 : les règles pures du Soll des objectifs de profil et des conditions (sans React,
//  sans réseau, sans import du Leitstand : kette.js et reglerZiele.js les lisent sans cycle).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

/** La même clé que « Profil einstellen » (eineSeite.js, J2) — lue ici sans importer ses portes. */
export function eineSeiteSollAn() {
  try { return schalterAn("zwilling:regler_eine_seite_1213") === true; } catch { return false; }
}

const liste = (v) => (Array.isArray(v) ? v : []);
/** C2-EINSTELLEN W9 (23.12) : une valeur posée comme Standardwert (20261223150300), pas encore choisie par une personne. */
export const istStandard = (s) => !!s && (s.standard === true || !!(s.abgeleitet && s.abgeleitet.standard === true));
/** D'où vient un Soll : « Standardwert » | « von der Leitung » | « Startwert » (rien de posé). */
export const sollHerkunftText = (s) => (!s ? "Startwert" : istStandard(s) ? "Standardwert" : "von der Leitung");

/** Z1 25.12.2026 : deux objectifs ont été séparés en deux (leitstand/ziele.js#GETRENNT) ; la valeur réglée sous l'ancien nom n'agissait plus sur rien. Elle vaut pour les deux, jusqu'à ce que chacun ait la sienne. */
const GETEILT = [["fahrgemeinschaft:fahrt", ["fahrgemeinschaft:fahrt_person", "fahrgemeinschaft:gruppe_fahrer"]], ["material:rueckgabe", ["material:rueckgabe_ende", "material:miete"]]];
/** La lecture des objectifs de profil → Map « profil:ziel » → { wert, stand } (vide si refus ou rien). */
export function profilSollKarte(lesung) {
  const m = new Map();
  if (!lesung || lesung.fehler) return m;
  for (const s of liste(lesung.soll)) if (s && s.profil && s.ziel && Number.isFinite(Number(s.wert))) m.set(`${s.profil}:${s.ziel}`, { wert: Number(s.wert), stand: s.stand || null, ...(istStandard(s) ? { standard: true } : null) });
  for (const [alt, neu] of GETEILT) if (m.has(alt)) for (const k of neu) if (!m.has(k)) m.set(k, m.get(alt));
  return m;
}

/** Le Soll de la Leitung pour chaque condition (lecture zwilling_soll_lesen) → { [key]: { wert, einheit, stand } }. */
export function bedingungSollKarte(lesung) {
  const o = {};
  if (!lesung || lesung.fehler) return o;
  for (const s of liste(lesung.soll)) {
    const m = /^bedingung:([a-z_]+)$/.exec(String((s && s.ziel) || ""));
    if (m && Number.isFinite(Number(s.wert))) o[m[1]] = { wert: Number(s.wert), einheit: s.einheit || "stunden", stand: s.stand || null };
  }
  return o;
}

/** C2-EINSTELLEN (23.12.2026) — le Soll d'un objectif de profil DÉCIDE « erreicht / Abweichung » (clé fix:profilziel_wirkt_1223 ; AUS : il
 *  n'était qu'affiché dans la matrice du Regler, et chaque objectif tombait en « Abweichung » dès le premier cas en retard). */
export const PROFILZIEL_WIRKT = "fix:profilziel_wirkt_1223";
export const profilzielWirktAn = () => { try { return schalterAn(PROFILZIEL_WIRKT) === true; } catch { return false; } };
/** Les cas en retard admis pour cet objectif ; clé AUS, Soll non lu ou rien de réglé : 0 (hier). */
export function profilzielErlaubt(karte, profil, ziel) {
  const s = profilzielWirktAn() && karte instanceof Map ? karte.get(`${profil}:${ziel}`) : null, n = s ? Number(s.wert) : 0;
  return Number.isFinite(n) && n > 0 ? n : 0;
}
/** Une condition qui ne bloque aucune heure (Kraftstoff, System) : son Soll n'agirait sur rien, on le dit au lieu de l'offrir. */
export const BEDINGUNG_OHNE_STUNDEN = "Diese Bedingung blockiert keine Stunden. Ein Ziel würde hier nichts ändern.";

/** Ce qu'un objectif de profil vaut contre son Soll : faelle (null = non mesuré) ≤ Soll → « erreicht ». */
export function profilZielStand(faelle, soll) {
  if (faelle == null || !Number.isFinite(Number(faelle))) return null;
  const s = soll && Number.isFinite(Number(soll.wert)) ? Number(soll.wert) : 0;
  return Number(faelle) <= s ? "erreicht" : "abweichung";
}

