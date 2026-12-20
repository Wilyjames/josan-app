// ============================================================
//  V2 · GEDÄCHTNIS · lektionPruefung.js (fenêtre V2, Lot R9.3, 18.12.2026) — CONTRÔLER UNE LEÇON AVANT D'Y CROIRE.
//  Concept 15.2 ; étude V2·2 E2-250 à E2-255.
//   · `lastKontrolle` : « Contrôler que les gains apparents ne viennent pas d'une période moins chargée » (E2-254) — la charge
//     de la période devient une condition comparable ; charge non mesurée → la leçon ne peut pas être confirmée.
//   · `KEINE_KONTROLLGRUPPE` / `planPruefen` : « Ne jamais retarder une intervention nécessaire pour créer artificiellement
//     un groupe de comparaison » (E2-255) — règle écrite et appliquée à tout plan d'étude.
//   · `nachtAbfahrtLektion` : la première leçon réelle (E2-253) « départs de nuit : une confirmation de transport plus tôt
//     réduit-elle les réorganisations de dernière minute ? », comparée par plage, type de site et contrainte de transport,
//     EN LECTURE ; sans données de transport → « nicht gelesen », aucune leçon inventée. Le texte dit un lien, jamais un effet.
//  Aucun stockage (décision Chefin, Lot H question 4) : la leçon est recalculée à la lecture. PUR : ./lektion.js et le kern.
// ============================================================
import { lektionAnlegen } from "./lektion.js";
import { berlinTeile } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const mittel = (l) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);
const R1 = (x) => Math.round(x * 10) / 10;

export const KEINE_KONTROLLGRUPPE = "Eine nötige Maßnahme wird nie verzögert, um eine Vergleichsgruppe zu schaffen.";

/** Un plan d'étude est refusé s'il retarde une intervention nécessaire (E2-255). → { ok, grund } */
export function planPruefen(plan = {}) {
  if (istObjekt(plan) && (plan.massnahmeVerzoegert === true || plan.kontrollgruppeKuenstlich === true)) return { ok: false, grund: KEINE_KONTROLLGRUPPE };
  return { ok: true, grund: null };
}

/**
 * @param vorher, nachher  [{ last }] — la charge de chaque cas (ex. Schichten de la semaine) avant / après l'action
 * @param toleranz         écart relatif admis (fixé par l'appelant, ex. 0.1) ; absent → aucune conclusion
 * @returns { zustand: "vergleichbar" | "ruhiger" | "belasteter" | "nicht_gemessen", vorher, nachher, text }
 */
export function lastKontrolle({ vorher = [], nachher = [], toleranz = null } = {}) {
  const l = (x) => (Array.isArray(x) ? x : []).map((f) => (f && Number.isFinite(f.last) ? f.last : null));
  const a = l(vorher), b = l(nachher);
  if (!a.length || !b.length || a.includes(null) || b.includes(null) || !(Number.isFinite(toleranz) && toleranz >= 0)) {
    return { zustand: "nicht_gemessen", vorher: null, nachher: null, text: "Last der Zeiträume nicht gemessen – Lektion nicht bestätigbar" };
  }
  const ma = mittel(a), mb = mittel(b);
  const rel = ma === 0 ? (mb === 0 ? 0 : Infinity) : (mb - ma) / ma;
  if (rel < -toleranz) return { zustand: "ruhiger", vorher: R1(ma), nachher: R1(mb), text: `Nachher weniger Last (${R1(ma)} → ${R1(mb)}): der Gewinn kann aus der ruhigeren Zeit kommen` };
  if (rel > toleranz) return { zustand: "belasteter", vorher: R1(ma), nachher: R1(mb), text: `Nachher mehr Last (${R1(ma)} → ${R1(mb)})` };
  return { zustand: "vergleichbar", vorher: R1(ma), nachher: R1(mb), text: `Last vergleichbar (${R1(ma)} → ${R1(mb)})` };
}

export const NACHT_FRAGE = "Verringert eine frühere Transportbestätigung die Umplanungen in letzter Minute bei Nachtabfahrten?";
const istNacht = (minute) => { const h = berlinTeile(minute).stunde; return h >= 18 || h < 6; };

/**
 * @param abfahrten  [{ id, abfahrt: minute, bestaetigtVorMin: n|null, umgeplant: bool|null, abgeschlossen: bool, ortTyp, transport }]
 *                   null → Transportdaten nicht gelesen
 * @param o.fruehMin  « früh » = confirmé au moins tant de minutes avant le départ (fixé par l'appelant)
 * @param o.verantwortlich, o.revisionAm  (profil, minute)
 * @returns { gelesen, frage, gruppen: [{ gruppe, frueh: lektion, spaet: lektion, text }], text }
 */
export function nachtAbfahrtLektion(abfahrten = null, { fruehMin = null, verantwortlich = "einsatzleiter", revisionAm = null } = {}) {
  if (!Array.isArray(abfahrten)) return { gelesen: false, frage: NACHT_FRAGE, gruppen: [], text: "Transportdaten nicht gelesen – keine Lektion" };
  if (!Number.isInteger(fruehMin) || fruehMin <= 0) return { gelesen: true, frage: NACHT_FRAGE, gruppen: [], text: "Grenze für „früh bestätigt“ nicht festgelegt – keine Lektion" };
  const gruppen = new Map();
  for (const a of abfahrten) {
    if (!istObjekt(a) || !txt(a.id) || !Number.isInteger(a.abfahrt) || !istNacht(a.abfahrt)) continue;
    const g = `${txt(a.ortTyp) || "Ort ?"} · ${txt(a.transport) || "Transport ?"}`;
    if (!gruppen.has(g)) gruppen.set(g, { frueh: [], spaet: [], ohne: [] });
    const fall = { id: txt(a.id), abgeschlossen: a.abgeschlossen === true, guenstig: a.umgeplant === true ? false : a.umgeplant === false ? true : null };
    if (!Number.isFinite(a.bestaetigtVorMin)) gruppen.get(g).ohne.push(fall.id);
    else gruppen.get(g)[a.bestaetigtVorMin >= fruehMin ? "frueh" : "spaet"].push(fall);
  }
  const lekt = (faelle, aktion) => lektionAnlegen({ frage: NACHT_FRAGE, vorfall: "Umplanung in letzter Minute", aktion,
    bedingungen: ["Nachtabfahrt (18–6 Uhr)", "gleicher Ortstyp", "gleiche Transportart"], verantwortlich, revisionAm, faelle });
  const out = [...gruppen].sort((a, b) => a[0].localeCompare(b[0])).map(([gruppe, x]) => {
    const frueh = lekt(x.frueh, `Transport mindestens ${fruehMin} Min. vor Abfahrt bestätigt`);
    const spaet = lekt(x.spaet, `Transport weniger als ${fruehMin} Min. vor Abfahrt bestätigt`);
    const anteil = (l) => (l.auswertbar ? `${l.guenstig} von ${l.auswertbar} ohne Umplanung` : "keine auswertbaren Fälle");
    return { gruppe, frueh, spaet, ohneBestaetigung: x.ohne.sort(),
      text: `${gruppe}: früh bestätigt ${anteil(frueh)} · spät bestätigt ${anteil(spaet)} · Zusammenhang, kein Beleg für eine Wirkung` };
  });
  return { gelesen: true, frage: NACHT_FRAGE, gruppen: out, regel: KEINE_KONTROLLGRUPPE,
    text: out.length ? `${out.length} ${out.length === 1 ? "Vergleichsgruppe" : "Vergleichsgruppen"} (Ort · Transport)` : "Keine Nachtabfahrt gelesen" };
}
