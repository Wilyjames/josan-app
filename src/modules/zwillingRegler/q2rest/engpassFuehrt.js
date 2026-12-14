// ============================================================
//  Z1 · N3 (13.12.2026) — LIGNE 24 (Q1 #24) : « LE GOULOT COMMANDE, PROTÉGÉ EN PREMIER » — dans le domaine Netz / Abläufe.
//  Clé n3:q2_reste_1213. Accroché au goulot de HF2 (Q1 #47, zwilling:q1_konzept_1213) : le maillon MESURÉ le plus loin sous
//  son Soll, que le Leitstand calcule (ketteMitSollEngpass) et qui réordonne déjà ses Ausnahmen et ses actions (#47), les
//  options y restant classées par leur effet (#48, intouché). Ici, le même goulot commande les trois listes des Abläufe
//  de l'écran Lage : l'Ablauf-Kontrolle (écarts), « Engpass je Träger » (titulaires) et « Vom Ereignis gestartet ».
//  Ce qui sert le goulot passe d'abord, l'ordre d'hier suit (tri stable) ; rien n'est écrit, rien ne part seul, aucune
//  autonomie n'est donnée, aucun Ablauf n'est démarré.
//  JAMAIS la paie ni les absences : le maillon 6 (Freigegeben, profil Lohn) ne commande rien ; un Ablauf d'absence,
//  de paie, de maladie ou d'accident n'est jamais avancé (il garde sa place).
//  AUS (clé n3 éteinte, ou pas de goulot : clé Q1 éteinte, rien sous le Soll, Leitstand non ouvert) : l'ordre d'hier, à l'octet.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { GLIEDER } from "../stundenKette.js";

export const EF_SCHALTER = "n3:q2_reste_1213";
export const engpassFuehrtAn = () => { try { return readFromKarte()[EF_SCHALTER] === "an"; } catch { return false; } };

/** Les maillons qui peuvent commander : 2 à 5 et 7. Le 1 n'est jamais un goulot (#47) ; le 6 est la paie. */
export const FUEHRT_NIE = Object.freeze([1, 6]);
const HEIKEL = /abwesen|urlaub|krank|\bau\b|unfall|gesund|diagnos|lohn|gehalt|zeitbefund|ersatz/i;

/** Le maillon goulot (nr) → { nr, label, profil } ou null (pas de goulot, ou un maillon qui ne commande pas). */
export function fuehrendesGlied(nr) {
  const n = Number(nr);
  if (!Number.isInteger(n) || FUEHRT_NIE.includes(n)) return null;
  const g = GLIEDER.find((x) => x.nr === n);
  return g && g.profil && g.profil !== "lohn" ? { nr: n, label: g.label, profil: g.profil } : null;
}

/** L'événement → le maillon qu'il touche (A5). Ausfall démarre « Abwesenheit · Ersatz » : jamais avancé. */
export const EREIGNIS_GLIED = Object.freeze({ nachweis_ablauf: 2, aufnahme: 2, ln_abgelehnt: 5, baustellenende: 7 });

/** Tri stable : ceux que `vorne(x)` désigne d'abord, chacun marqué `engpass: true` ; les autres dans l'ordre reçu. */
export function zuerst(liste, vorne) {
  const l = Array.isArray(liste) ? liste : [];
  const a = [], b = [];
  for (const x of l) (vorne(x) ? a : b).push(x);
  return a.length ? [...a.map((x) => ({ ...x, engpass: true })), ...b] : l;
}

const heikel = (...t) => t.some((s) => HEIKEL.test(String(s == null ? "" : s)));

/** Ablauf-Kontrolle : les écarts portés par le profil du goulot d'abord (jamais un Ablauf d'absence ou de paie). */
export function befundeNachEngpass(befunde, nr, an = engpassFuehrtAn) {
  const g = an() ? fuehrendesGlied(nr) : null;
  if (!g) return befunde;
  return zuerst(befunde, (b) => !!b && b.traeger && b.traeger.profil === g.profil && !heikel(b.name, b.titel));
}

/** Engpass je Träger : les titulaires du profil du goulot d'abord. */
export function traegerNachEngpass(traeger, nr, an = engpassFuehrtAn) {
  const g = an() ? fuehrendesGlied(nr) : null;
  if (!g) return traeger;
  return zuerst(traeger, (t) => !!t && t.profil === g.profil);
}

/** Vom Ereignis gestartet : les départs dont l'événement touche le goulot d'abord (jamais un Ausfall / une absence). */
export function startsNachEngpass(starts, nr, an = engpassFuehrtAn) {
  const g = an() ? fuehrendesGlied(nr) : null;
  if (!g) return starts;
  return zuerst(starts, (s) => !!s && EREIGNIS_GLIED[s.art] === g.nr && !heikel(s.ablauf, s.anlass));
}

/** La phrase au-dessus d'une liste réordonnée. */
export const vorrangText = (nr) => { const g = fuehrendesGlied(nr); return g ? `Engpass „${g.label}“ zuerst` : ""; };

// ---- le goulot mesuré par le Leitstand, partagé avec les cartes de l'écran -----------------------------------------
let GLIED = null;
const HOERER = new Set();
const melden = (nr) => { const n = Number.isInteger(Number(nr)) && nr != null ? Number(nr) : null; if (n === GLIED) return; GLIED = n; for (const f of HOERER) f(); };
export function _engpassGliedSetzen(nr) { melden(nr); }   // bancs et scènes
const abo = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
const jetzt = () => GLIED;

/** Le goulot publiable : SEULEMENT celui du Soll (HF2 #47 : ketteMitSollEngpass pose engpassLuecke, clé Q1 AN) — jamais
 *  le goulot « par perte » d'hier (clé Q1 AUS). */
export const meldbarerGlied = (kette) => (kette && typeof kette === "object" && "engpassLuecke" in kette && kette.engpass != null ? kette.engpass : null);
/** Le Leitstand publie son goulot (kette.engpass de ketteMitSollEngpass, clé Q1 AN ; sinon null). Clé n3 AUS : rien. */
export function useEngpassMelden(kette, an = engpassFuehrtAn) {
  const ein = an();
  const nr = ein ? meldbarerGlied(kette) : null;
  useEffect(() => { if (ein) melden(nr); }, [ein, nr]);
}
/** Le goulot en cours (nr) pour les cartes, ou null. Clé n3 AUS : null. */
export function useEngpassGlied(an = engpassFuehrtAn) {
  const nr = useSyncExternalStore(abo, jetzt, jetzt);
  return an() ? nr : null;
}
