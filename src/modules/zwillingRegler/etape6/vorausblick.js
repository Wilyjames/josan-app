// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — PRÉVOIR ET DÉTECTER : l'observateur relie les briques qui existent, il n'en refait aucune.
//   · abdeckung4Wochen(bedarf)      ← bedarfsprognose() (lib/bedarfsprognose.js) : le déficit par KW sur 4 semaines ;
//   · ablaufGegenPlan(vorschau)     ← ablaufVorschau() (lib/vorschauAblauf.js) : les pièces qui expirent AVANT une Schicht
//                                     déjà planifiée (nombre de Schichten touchées) ;
//   · lvBisEnde(meldungen)          ← lvAlarmeTracker() (modules/projekte/alarmZentrale.js) : les enveloppes LV en alarme ;
//   · ungewoehnlich(punkte)         ← reiheMessen() (lib/assistent/anomalien.js) : ce qui sort de l'habitude, SEULEMENT
//                                     si l'historique suffit ; sinon « zu wenig Verlauf » et RIEN de fragile n'est montré.
//  Règle : une source non lue est dite « nicht gemessen », jamais lue comme zéro.
// ============================================================
import { reiheMessen, MINDEST_PUNKTE } from "../../../lib/assistent/anomalien.js";

export const NICHT_GEMESSEN = "nicht_gemessen";
export const ZU_WENIG_VERLAUF = "zu_wenig_verlauf";

/** Les 4 prochaines KW : besoin, capacité, déficit ; null zeilen → nicht gemessen. */
export function abdeckung4Wochen(bedarf, wochen = 4) {
  if (!bedarf || !Array.isArray(bedarf.zeilen)) return { stand: NICHT_GEMESSEN, wochen: [] };
  const m = new Map();
  for (const z of bedarf.zeilen) {
    const k = `${z.isoJahr || ""}-${String(z.kw).padStart(2, "0")}`;
    if (!m.has(k)) m.set(k, { kw: z.kw, isoJahr: z.isoJahr || null, bedarf: 0, kapazitaet: 0, defizit: 0, funktionen: [], unsicher: 0 });
    const w = m.get(k);
    w.bedarf += Number(z.bedarf) || 0; w.kapazitaet += Number(z.kapazitaet) || 0; w.defizit += Number(z.defizit) || 0;
    if ((Number(z.defizit) || 0) > 0) w.funktionen.push({ funktion: z.funktionKurz || z.funktion, defizit: Number(z.defizit) });
    w.unsicher += Array.isArray(z.unsicher) ? z.unsicher.length : Number(z.unsicher) || 0;
  }
  const liste = [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, wochen).map(([, w]) => ({ ...w,
    funktionen: w.funktionen.sort((a, b) => b.defizit - a.defizit), ton: w.defizit > 0 ? "gefahr" : w.unsicher > 0 ? "warn" : "ok" }));
  const fehlend = bedarf.stand && Array.isArray(bedarf.stand.fehlendeQuellen) ? bedarf.stand.fehlendeQuellen : [];
  return { stand: fehlend.length ? "teilweise" : "gemessen", fehlend, wochen: liste };
}

/** Les pièces qui expirent avant une Schicht planifiée : triées par première Schicht touchée. */
export function ablaufGegenPlan(vorschau) {
  if (!vorschau || !Array.isArray(vorschau.dossiers)) return { stand: NICHT_GEMESSEN, treffer: [] };
  const treffer = vorschau.dossiers.filter((d) => d && (d.anzahl || 0) > 0)
    .map((d) => ({ id: d.id, stueck: d.stueck && d.stueck.name, gueltigBis: d.stueck && d.stueck.gueltigBis, schichten: d.anzahl,
      ersteTag: d.erste && d.erste.tag, funktionen: d.funktionen || [] }))
    .sort((a, b) => String(a.ersteTag || "9").localeCompare(String(b.ersteTag || "9")));
  return { stand: "gemessen", treffer, schichten: treffer.reduce((s, t) => s + t.schichten, 0) };
}

/** Les enveloppes LV en alarme, une par projet/lot (les messages du tracker sont doublés par destinataire). */
export function lvBisEnde(tracker) {
  if (!tracker || !Array.isArray(tracker.meldungen)) return { stand: NICHT_GEMESSEN, alarme: [] };
  const m = new Map();
  for (const x of tracker.meldungen) {
    const k = String(x.id || "").replace(/:[^:]+$/, "");
    if (!m.has(k)) m.set(k, { id: k, titel: x.titel, text: x.text, prioritaet: x.prioritaet });
  }
  return { stand: "gemessen", alarme: [...m.values()] };
}

/** Ce qui sort de l'habitude — seulement si l'historique suffit (MINDEST_PUNKTE), sinon on le dit et on ne montre rien. */
export function ungewoehnlich(punkte, opt = {}) {
  const p = Array.isArray(punkte) ? punkte.filter((x) => x && x.gemessen === true && Number.isFinite(Number(x.wert))) : null;   // un point non mesuré ne compte pas
  if (!p) return { stand: NICHT_GEMESSEN, ausreisser: [] };
  const mindestens = opt.mindestens || MINDEST_PUNKTE;
  if (p.length < mindestens) return { stand: ZU_WENIG_VERLAUF, punkte: p.length, mindestens, ausreisser: [] };
  const r = reiheMessen(p, { mindestens, ...(opt.schwelle ? { schwelle: opt.schwelle } : {}) });
  const aus = r && Array.isArray(r.ausreisser) ? r.ausreisser : [];
  return { stand: "gemessen", punkte: p.length, ausreisser: aus, roh: r };
}
