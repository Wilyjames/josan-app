// AUDIT PLANUNG 08.12.2026 (m3/planung-audit-fix-1208) — L'INTERRUPTEUR DES CORRECTIONS VISIBLES.
// read_from["planung:audit_fix_1208"] === "an" allume ; absent, toute autre valeur, carte illisible : AUS,
// l'app d'avant. Fiche : docs/schalter/planung-audit-fix-1208.md.
import { schalterAn } from "../../data/backendFlag.js";

export const AUDIT_FIX_1208 = "planung:audit_fix_1208";
export function auditFix1208An() { try { return schalterAn(AUDIT_FIX_1208) === true; } catch { return false; } }

// #16 — UN SEUL JUGE DU FORMAT D'UHRZEIT : celui du champ (App.jsx, sous le champ « Uhrzeit »). Tiret court ou
// long, marqueur « ohne Pause / P0 » accepté, heures < 24 (fin 24:00 admise), début ≠ fin. Vide : vrai (rien à juger).
const P0 = /[\s(,/]+(?:ohne\s*pause|p(?:ause)?\s*[:=]?\s*0+\s*(?:min\.?|['′])?)\s*\)?\s*$/i;
export function uhrzeitWieFeld(u) {
  const s = String(u == null ? "" : u);
  if (!s.trim()) return true;
  const m = /^\s*(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})\s*$/.exec(s.replace(P0, ""));
  return !!m && +m[1] < 24 && +m[2] < 60 && ((+m[3] < 24 && +m[4] < 60) || (+m[3] === 24 && +m[4] === 0)) && !(+m[1] === +m[3] && +m[2] === +m[4]);
}

// #20 — la case « Unterkunft nötig » : un geste à la fois par (personne, Baustelle). Deux appuis rapides
// lisaient tous deux la case avant la relecture et faisaient partir deux `elMarkeSchalten`.
export const ukElLaeuft = new Set();
