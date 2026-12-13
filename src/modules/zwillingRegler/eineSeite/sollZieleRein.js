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

/** La lecture des objectifs de profil → Map « profil:ziel » → { wert, stand } (vide si refus ou rien). */
export function profilSollKarte(lesung) {
  const m = new Map();
  if (!lesung || lesung.fehler) return m;
  for (const s of liste(lesung.soll)) if (s && s.profil && s.ziel && Number.isFinite(Number(s.wert))) m.set(`${s.profil}:${s.ziel}`, { wert: Number(s.wert), stand: s.stand || null });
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

/** Ce qu'un objectif de profil vaut contre son Soll : faelle (null = non mesuré) ≤ Soll → « erreicht ». */
export function profilZielStand(faelle, soll) {
  if (faelle == null || !Number.isFinite(Number(faelle))) return null;
  const s = soll && Number.isFinite(Number(soll.wert)) ? Number(soll.wert) : 0;
  return Number(faelle) <= s ? "erreicht" : "abweichung";
}

