// ============================================================
//  25.12.2026 (COORD : « le calcul doit la retrouver tout seul, même règle que le plan, jamais au hasard ») — im Plan steht eine bekannte Person, nur anders geschrieben.
//  Hier bekommt ihre Schicht den Namen aus dem Personal, VOR jeder Rechnung : Lohn-Monat, Nachweis, DATEV, Statistik und der Server lesen dieselbe Person, in EINER Zeile. Der Plan selbst wird nicht geändert.
//  Zuerst gilt, was ein Mensch gesagt hat : `planNamen` an der Person (« Das ist diese Person », zwilling/loesen/u-lohn-schritte.js). Sonst die Regel des Plans (dispo/wocheErsetzenPlan.js#alleNamenAufloesen) :
//    1. die Nummer in der Zelle gehört zu einer Person (lebend oder ausgetreten) ;
//    2. dieselben Wörter in anderer Ordnung, mit oder ohne Komma, « ü » oder « ue » ;
//    3. ein unvollständiger Name : genau EINE Person trägt alle seine Wörter, eines davon mit vier Buchstaben oder mehr.
//  Sind zwei Personen möglich, oder ist es ein Tippfehler : nichts. Dann bleibt der Name offen und die Statistik sagt es (statistik/namenGrund1225.js). PUR.
// ============================================================
import { clean, namensSchluessel } from "./format.js"; import { austritte } from "./stammdaten.js"; import { istKeinName, istOhneFiche, istOffenBleiben } from "./dispo/wocheErsetzenPlan.js";

export const platt = (s) => String(s == null ? "" : s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const namensTeile = (s) => platt(s).split(/[^a-z0-9]+/).filter(Boolean).sort();
const NIEMAND = Object.freeze({ id: "", name: "" });

/** → (name, maId) => { id, name } der Person im Personal, oder null : bleibt, wie es im Plan steht. */
export function namenFinder(sd) {
  const leben = ((sd && sd.mitarbeiter) || []).filter((m) => m && clean(m.name)), da = new Set(leben.map((m) => namensSchluessel(m.name)));
  const weg = Object.entries(austritte(sd)).filter(([, e]) => e && e.datum && clean(e.name)), jeId = new Map([...weg.map(([id, e]) => [id, { id, name: clean(e.name) }]), ...leben.filter((m) => m.id).map((m) => [String(m.id), { id: String(m.id), name: clean(m.name) }])]);
  const gesagt = new Map(); for (const [id, x] of [...weg, ...leben.map((m) => [String(m.id || ""), m])]) if (id) for (const n of Array.isArray(x.planNamen) ? x.planNamen : []) gesagt.set(namensSchluessel(n), id);
  const bekannt = new Set([...da, ...weg.map(([, e]) => namensSchluessel(e.name))]), merk = new Map(); let alle = null;
  // wer zurückkam, steht zweimal : die lebende Zeile gilt (lohnStamm)
  const leute = () => alle || (alle = [...jeId.values()].filter((p) => leben.some((m) => String(m.id) === p.id) || !da.has(namensSchluessel(p.name))).map((p) => ({ ...p, w: namensTeile(p.name) })));
  const suche = (name) => {
    if (istKeinName(name) || istOhneFiche(name) || istOffenBleiben(name)) return NIEMAND;
    const w = namensTeile(name); if (!w.length) return NIEMAND; const k = w.join(" "), gleich = leute().filter((p) => p.w.join(" ") === k);
    if (gleich.length) return gleich.length === 1 ? gleich[0] : NIEMAND;
    if (!w.some((x) => x.length >= 4)) return NIEMAND;
    const voll = leute().filter((p) => w.every((x) => p.w.includes(x))); return voll.length === 1 ? voll[0] : NIEMAND;
  };
  return (name, maId = "") => {
    const n = clean(name), k = namensSchluessel(n); if (!n || bekannt.has(k)) return null;
    const p = jeId.get(gesagt.get(k)) || jeId.get(clean(maId)); if (p) return p;
    if (clean(maId)) return null;   // eine Nummer, die es nicht mehr gibt : kein Raten über den Namen (einsatzsteuerung/logic.js#personDerZelle)
    if (!merk.has(k)) merk.set(k, suche(n)); const t = merk.get(k); return t.id ? t : null;
  };
}

/** Dieselbe Liste, wenn alle Namen bekannt sind ; sonst eine neue, `planName` = wie es im Plan steht. */
export function mitNamenAusStamm(einsaetze, sd) {
  if (!Array.isArray(einsaetze) || !((sd && sd.mitarbeiter) || []).length) return einsaetze;
  const finde = namenFinder(sd); let neu = null;
  einsaetze.forEach((e, i) => { const p = e && e.name ? finde(e.name, e.maId) : null; if (p) (neu || (neu = einsaetze.slice()))[i] = { ...e, name: p.name, maId: p.id, planName: e.name }; });
  return neu || einsaetze;
}
