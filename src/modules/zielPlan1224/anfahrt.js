// ============================================================
//  ZIEL → PLAN · DIE ANFAHRT (ZWILLING-SMART-4, T4, 24.12.2026). PUR.
//  Pour chaque plan : la route des personnes posées jusqu'au chantier, avec LA lecture de distance du Wochenplan
//  (planenSmart/planung/saetze.js#entfernung sur state:distanzmatrix) — remise par l'hôte, jamais un second calcul.
//  Jamais devinée : une route pas calculée, une adresse absente se disent ; zéro n'est jamais une absence.
//  `entf(personId)` → { km, grund } ; absente : la matrice n'est pas lue (« nicht gelesen »).
// ============================================================
import { betragVorschlag } from "../kraftstoff/logic.js";
const L = (x) => (Array.isArray(x) ? x : []);
const zahl = (n) => Math.round(n).toLocaleString("de-DE");

/** @returns { gelesen, km, weiteste, einsaetze, ohne, text } — km : aller simple, sur tous les Einsätze du plan. */
export function anfahrtDesPlans(tage, entf) {
  if (typeof entf !== "function") return { gelesen: false, km: null, weiteste: null, einsaetze: 0, ohne: 0, text: "nicht gelesen" };
  const je = new Map(), gruende = new Map(); let km = 0, weiteste = null, einsaetze = 0;
  for (const t of L(tage)) for (const p of L(t.personen)) {
    if (!p || p.extern || !p.id) continue;
    if (!je.has(p.id)) { const e = (() => { try { return entf(p.id); } catch { return null; } })(); je.set(p.id, e && e.km != null && Number.isFinite(Number(e.km)) ? { km: Number(e.km) } : { km: null, grund: (e && e.grund) || "Diese Strecke ist noch nicht berechnet." }); }
    const e = je.get(p.id); einsaetze++;
    if (e.km == null) continue;
    km += e.km; if (weiteste == null || e.km > weiteste) weiteste = e.km;
  }
  const ohneP = [...je.values()].filter((e) => e.km == null);
  for (const e of ohneP) gruende.set(e.grund, (gruende.get(e.grund) || 0) + 1);
  const grund = [...gruende].sort((a, b) => b[1] - a[1])[0]?.[0] || null, mit = je.size - ohneP.length;
  if (!je.size) return { gelesen: true, km: null, weiteste: null, einsaetze: 0, ohne: 0, text: "keine eigene Person im Plan" };
  if (!mit) return { gelesen: true, km: null, weiteste: null, einsaetze, ohne: ohneP.length, grund, text: String(grund).replace(/\.$/, "") };
  return { gelesen: true, km, weiteste, einsaetze, ohne: ohneP.length, grund,
    text: `${zahl(km)}\u00a0km in der Woche · weiteste ${zahl(weiteste)}\u00a0km${ohneP.length ? ` · ${ohneP.length} ohne Strecke` : ""}` };
}

/**
 * Der Sprit dazu, hin und zurück, mit LA règle du Kraftstoff (betragVorschlag) und Verbrauch und Preis der Stammdaten. Gerechnet, als führe jede Person selbst : wer mitfährt, spart. Nur mit dem Recht auf Beträge rufen.
 * @returns null (keine Strecke) oder { euro, text } ; was fehlt, wird genannt, nie angenommen.
 */
export function spritDesPlans(a, sd) {
  if (!a || !a.gelesen || a.km == null) return null; const v = Number(sd && sd.verbrauch), preis = Number(sd && sd.preis);
  if (!(v > 0) || !(preis > 0)) return { euro: null, text: `Sprit nicht gerechnet: ${!(v > 0) && !(preis > 0) ? "Verbrauch und Preis fehlen" : !(v > 0) ? "Der Verbrauch fehlt" : "Der Preis fehlt"} in den Stammdaten` };
  const euro = betragVorschlag(a.km * 2, v, preis); return { euro, text: `${a.ohne ? "mindestens" : "etwa"} ${zahl(euro)}\u00a0€ Sprit hin und zurück, wenn jeder selbst fährt` };
}

/** L'adresse du chantier : celle dite avec le but, sinon celle d'un Kasten qui porte déjà ce chantier dans les semaines lues. */
export function adresseVon(weeks, baustelle, gesagt = "") {
  const g = String(gesagt || "").trim(); if (g) return g;
  const name = String(baustelle || "").trim();
  for (const w of [...L(weeks)].reverse()) for (const b of L(w && w.blocks)) {
    const titel = L(b && (b.titles || b.t)), addr = String((b && (b.addr || b.a)) || "").trim();
    if (addr && titel.some((t) => String(t || "").trim() === name)) return addr;
  }
  return "";
}
