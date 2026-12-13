// ============================================================
//  Z1 · Q3 (13.12.2026) — G5 (concept ch. 8, Kinaxis) : « un changement de planning met à jour Unterkunft, Material,
//  Fahrgemeinschaft, Fuhrpark et projets ». Clé zwilling:q3_konzept_1213. Pur.
//
//  Quand le plan PART (l'envoi réussi de « Plan an alle senden »), on relit ENSEMBLE, pour les chantiers de la semaine
//  envoyée, ce que les modules en déduisent déjà depuis le plan (le monde mesuré que la coque recalcule à chaque plan et
//  que la bande Zwilling dépose : unterkunftFehlt, fahrtNachPlanaenderung, nichtErhaltenGemeldet / materialNichtBereit,
//  lvAlarm), par le même juge que le classement du Planungsassistent (r36 `ortsLage`). Rien n'est inventé :
//  une source qui n'a pas répondu dit « nicht gemessen », jamais 0 ; le Fuhrpark n'a aucune source liée au plan dans
//  l'app (seulement TÜV / Führerschein, sans chantier) : « nicht gemessen », dit comme tel.
// ============================================================
import { ortsLage } from "../r36/klassement.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les modules tirés par le plan, dans l'ordre du concept, et leur porte (une vue de l'app). */
export const MITZIEHEN = Object.freeze([
  { modul: "unterkunft", achse: "unterkunft", wort: "Unterkunft", view: "unterkunft", offen: "Bett fehlt", offenN: "Betten fehlen" },
  { modul: "material", achse: "material", wort: "Material", view: "material", offen: "Material nicht bereit", offenN: "Material nicht bereit" },
  { modul: "fahrgemeinschaft", achse: "fahrt", wort: "Fahrgemeinschaft", view: "fahrgemeinschaft", offen: "Fahrt neu ordnen", offenN: "Fahrten neu ordnen" },
  { modul: "fuhrpark", achse: null, wort: "Fuhrpark", view: "fuhrpark", offen: "", offenN: "" },
  { modul: "projekte", achse: "lv", wort: "Projekte (LV-Rahmen)", view: "projekte", offen: "LV-Rahmen im Alarm", offenN: "LV-Rahmen im Alarm" },
]);

/** Les chantiers d'un envoi : ceux des Einsätze de la semaine (sans doublon, dans l'ordre). */
export function baustellenDerSendung(einsaetze) {
  const out = [];
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    const b = txt(e && e.baustelle);
    if (b && !out.some((x) => x.toLowerCase() === b.toLowerCase())) out.push(b);
  }
  return out;
}

/**
 * Ce que l'envoi tire dans chaque module.
 * → [{ modul, wort, view, stand: "offen"|"frei"|"ungemessen", zahl, text }] — zahl = null quand rien n'est mesuré.
 */
export function mitziehen(welt, baustellen) {
  const orte = (Array.isArray(baustellen) ? baustellen : []).map(txt).filter(Boolean);
  const lagen = orte.map((b) => ortsLage(welt, b));
  return MITZIEHEN.map((m) => {
    const basis = { modul: m.modul, wort: m.wort, view: m.view };
    if (!m.achse || !orte.length) return { ...basis, stand: "ungemessen", zahl: null, text: m.achse ? "Kein Ort in der Sendung — nicht gemessen" : "Keine Fahrzeugquelle im Plan — nicht gemessen" };
    const teile = lagen.map((l) => l && l[m.achse]).filter(Boolean);
    if (!teile.length || teile.some((t) => t.stand === "ungemessen")) {
      const offen = teile.filter((t) => t.stand === "offen").reduce((s, t) => s + (Number(t.zahl) || 0), 0);
      return offen > 0
        ? { ...basis, stand: "offen", zahl: offen, text: `${offen} ${offen === 1 ? m.offen : m.offenN} — Rest nicht gemessen` }
        : { ...basis, stand: "ungemessen", zahl: null, text: "Nicht gemessen" };
    }
    const offen = teile.filter((t) => t.stand === "offen").reduce((s, t) => s + (Number(t.zahl) || 0), 0);
    return offen > 0 ? { ...basis, stand: "offen", zahl: offen, text: `${offen} ${offen === 1 ? m.offen : m.offenN}` }
      : { ...basis, stand: "frei", zahl: 0, text: "Nichts offen" };
  });
}
