// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — LE TEMPS MORT DES MAILLONS (concept §3.7) : l'événement → sa mesure, en heures.
//  4 et 5 : la mesure du Leitstand (conceptReste/totzeit.js). 3 : ici, l'envoi du plan (state:wa) → la réponse de la personne
//  (state:conf2, « bestaetigt »). Une réponse plus vieille que le dernier envoi répond à un envoi écrasé : pas mesurable, pas comptée.
//  2, 6, 7 : l'app ne garde pas l'heure de l'événement. On dit laquelle manque ; jamais une valeur devinée.
//  PUR ; aucun nom ne sort : ni dans le résultat, ni dans un message.
// ============================================================
import { wKeySuchen } from "../../../../bestaetigung/homonymSchluessel.js";
import { quantil } from "../../../../zwillingRegler/conceptReste/totzeit.js";
import { BESTAETIGUNG_FRIST_H } from "../../../../bestaetigung/rueck.js";

export const TOTZEIT_FEHLT = Object.freeze({
  2: "Die App speichert nicht, wann eine Schicht geplant wurde.",
  6: "Die App speichert nicht, wann eine Zeit freigegeben wurde.",
  7: "Der LV-Tracker speichert nur das Datum des Leistungsnachweises, nicht wann er eingetragen wurde.",
});
const ms = (x) => { const t = Date.parse(String(x || "").split("|")[0]); return Number.isFinite(t) ? t : null; };
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const R1 = (x) => Math.round(x * 10) / 10;
const zeitVon = (v) => ms(istObj(v) ? v.am : v);

/** @param einsaetze [{ weekTag, block, tag, pi, name, maId, geplant }] ; conf2, wa : null = pas lu → la même forme que totzeitMessen, ou null. */
export function totzeitBestaetigung(einsaetze = [], { conf2 = null, wa = null, jetzt = new Date() } = {}) {
  if (!istObj(conf2) || !istObj(wa)) return null;
  const j = jetzt.getTime(), je = new Map();
  for (const e of einsaetze) {
    if (!e || !e.name || !e.geplant) continue;
    const kw = wKeySuchen(wa, e.weekTag, e.name, e.maId), gesendet = [e.maId ? wa[`${e.weekTag}#${e.maId}`] : null, kw ? wa[kw] : null].map(zeitVon).filter((t) => t != null);
    if (!gesendet.length) continue;   // jamais envoyé (ou envoi pas écrit) : la boucle n'a pas commencé
    const start = Math.max(...gesendet), kc = wKeySuchen(conf2, e.weekTag, e.name, e.maId);
    const r = kc && istObj(conf2[kc]) && istObj(conf2[kc].schichten) ? conf2[kc].schichten[`b${e.block}:t${e.tag}:p${e.pi}`] : null;
    const p = `${e.weekTag}|${e.maId || e.name}`, x = je.get(p) || { start, antwort: null, offen: false };   // une personne répond pour sa semaine : comptée une fois
    if (r && r.st === "bestaetigt") { const t = ms(r.ts); if (t != null && t >= start) x.antwort = Math.max(x.antwort ?? 0, t); }
    else if (!r || r.st === "pendeln") x.offen = true;
    je.set(p, x);
  }
  const fertig = [], warten = [];
  for (const x of je.values()) { if (x.offen) warten.push((j - x.start) / 3600000); else if (x.antwort != null) fertig.push((x.antwort - x.start) / 3600000); }
  const medianH = quantil(fertig, 0.5), aeltesteWartendH = warten.length ? R1(Math.max(...warten)) : null;
  return { key: "bestaetigung", label: "Plan gesendet → bestätigt", profil: "einsatzleiter", glied: 3, grenzeH: BESTAETIGUNG_FRIST_H, gemessen: fertig.length > 0, n: fertig.length, medianH, p90H: quantil(fertig, 0.9),
    wartend: warten.length, aeltesteWartendH, beobachter: Math.max(medianH ?? 0, aeltesteWartendH ?? 0) > BESTAETIGUNG_FRIST_H };
}

/** Pourquoi le maillon n'a pas de temps mort ; null s'il en a un. */
export function totzeitGrund(nr, totzeit, { gelesen = true } = {}) {
  if (totzeit || nr === 1) return null;
  return TOTZEIT_FEHLT[nr] || (gelesen ? "Noch kein Fall gemessen." : "nicht gelesen");
}
